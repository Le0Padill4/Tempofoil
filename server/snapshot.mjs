import { AccountError } from "./http-error.mjs";

const object = (value) => !!value && typeof value === "object" && !Array.isArray(value);
const reserved = new Set([
  "version",
  "study",
  "bookmarks",
  "analyses",
  "__proto__",
  "constructor",
  "prototype",
]);
const invalid = () => {
  throw new AccountError(400, "invalid");
};

// The request parser has already rejected dangerous object keys, excess
// nesting and oversized input. Apply only explicitly supported operations.
// No user-supplied JSON paths or dynamic SQL are evaluated.
export function applyPatch(before, patch) {
  if (!object(before) || before.version !== 2 || !object(before.study) || !object(patch)) invalid();
  const { set, unset, memory, bookmarks, analyses, history, append, rekey = {} } = patch;
  if (
    ![set, memory, rekey, bookmarks, analyses, before.study.memory, before.analyses, before.bookmarks].every(
      object,
    ) ||
    !Array.isArray(before.study.history) ||
    !Array.isArray(unset) ||
    Object.keys(set).some((k) => reserved.has(k)) ||
    unset.some((k) => typeof k !== "string" || reserved.has(k) || Object.hasOwn(set, k)) ||
    (history === undefined ? !Array.isArray(append) : !Array.isArray(history) || append !== undefined)
  )
    invalid();
  const result = {
    ...before,
    ...set,
    study: {
      ...before.study,
      memory: { ...before.study.memory, ...memory },
      history: history ?? before.study.history.concat(append),
    },
    bookmarks: { ...before.bookmarks, ...bookmarks },
    analyses: { ...before.analyses, ...analyses },
  };
  // Upgrade an RC1 card only when its replacement arrives in this same
  // revision. The patch cannot delete an arbitrary current learning card.
  const targets = new Set();
  for (const [from, to] of Object.entries(rekey)) {
    if (
      from.startsWith("fsrs:") ||
      !Object.hasOwn(before.study.memory, from) ||
      typeof to !== "string" ||
      !to.startsWith("fsrs:2:") ||
      !Object.hasOwn(memory, to) ||
      !object(memory[to]) ||
      targets.has(to)
    )
      invalid();
    targets.add(to);
    delete result.study.memory[from];
  }
  for (const key of unset) delete result[key];
  return result;
}
