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
  const { set, unset, memory, bookmarks, analyses, history, append } = patch;
  if (
    ![set, memory, bookmarks, analyses, before.study.memory, before.analyses, before.bookmarks].every(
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
  for (const key of unset) delete result[key];
  return result;
}
