import { exerciseKey, type Exercise } from "../domain/courses";
import { migrate, type Profile } from "./profile";
import { mergeProfiles, syncPatch, snapshotValue } from "./sync";

// The last successful sync stores comparison evidence only. Do not keep a
// second copy of engine payloads, PGNs or the session cookie in this journal.
export type Baseline = Record<string, Record<string, string>>;
export type SyncCheckpoint = {
  version: 1;
  username: string;
  token: string;
  last?: number;
  local?: number;
  remote?: number;
  baseline?: Baseline;
};
type Entries = Record<string, unknown>;
const arrays = ["lines", "games", "saved", "favorites", "recent", "linkedProfiles"];
const ordinary = ["analyses", "bookmarks"];
function entries(p: Profile): Record<string, Entries> {
  const { study, ...fields } = p;
  const result: Record<string, Entries> = {
    preferences: {},
    memory: { ...study.memory },
    order: {},
    marks: {},
    events: { history: study.history },
  };
  for (const [key, item] of Object.entries(fields)) {
    if (item === undefined) continue;
    if (arrays.includes(key)) {
      result[key] = Object.fromEntries(
        (item as unknown[]).map((v) => {
          if (key === "lines") {
            const line = v as Profile["lines"][number];
            for (const mark of line.marks) result.marks[line.id + "@" + mark.ply] = [line.id, mark];
            return [line.id, { ...line, marks: [] }];
          }
          if (key === "saved") {
            const q = v as Exercise;
            return [JSON.stringify([exerciseKey(q), q.source, q.ply]), q];
          }
          if (key === "linkedProfiles") {
            const who = v as { provider: string; username: string };
            return [who.provider + "/" + who.username.toLowerCase(), v];
          }
          return [typeof v === "string" ? v : (v as { id: string }).id, v];
        }),
      );
      if (key === "saved" && Object.keys(result[key]).length !== (item as unknown[]).length)
        throw Error("diverged");
      result.order[key] = Object.keys(result[key]);
    } else if (ordinary.includes(key)) result[key] = { ...(item as Entries) };
    else result.preferences[key] = item;
  }
  return result;
}
const encoder = new TextEncoder();
async function fingerprint(v: unknown) {
  const bytes = await crypto.subtle.digest("SHA-256", encoder.encode(snapshotValue(v)));
  return Array.from(new Uint8Array(bytes), (c) => c.toString(16).padStart(2, "0")).join("");
}
async function manifest(parts: Record<string, Entries>): Promise<Baseline> {
  const result: Baseline = {};
  for (const [name, values] of Object.entries(parts)) {
    const keys = Object.keys(values);
    const hashes = new Map<string, string>();
    for (let i = 0; i < keys.length; i += 128)
      await Promise.all(keys.slice(i, i + 128).map(async (k) => hashes.set(k, await fingerprint(values[k]))));
    result[name] = Object.fromEntries(hashes);
  }
  return result;
}
const read = (values: Record<string, string>, key: string) =>
  Object.hasOwn(values, key) ? values[key] : undefined;
function reconstruct(parts: Record<string, Entries>) {
  const result: Entries = {
    ...parts.preferences,
    study: { memory: parts.memory, history: parts.events.history },
  };
  for (const k of arrays)
    if (parts[k]) {
      const order = (parts.order[k] ?? []) as string[];
      const keys = new Set([...order, ...Object.keys(parts[k])]);
      result[k] = [...keys].filter((key) => Object.hasOwn(parts[k], key)).map((key) => parts[k][key]);
    }
  const lines = (result.lines as Profile["lines"]).map((l) => ({
    ...l,
    marks: [] as Profile["lines"][number]["marks"],
  }));
  const index = new Map(lines.map((l) => [l.id, l]));
  for (const item of Object.values(parts.marks)) {
    const [id, mark] = item as [string, Profile["lines"][number]["marks"][number]];
    const line = index.get(id);
    if (!line) throw Error("diverged");
    line.marks.push(mark);
  }
  for (const line of lines) line.marks.sort((a, b) => a.ply - b.ply);
  result.lines = lines;
  for (const k of ordinary) result[k] = parts[k];
  return migrate(result);
}

// A single-sided edit, including an explicit deletion, wins over its unchanged
// ancestor. Two incompatible writes pause automatic sync for manual review.
// Specialized FSRS/line/game resolvers still check concurrent additive edits.
async function threeWay(device: Profile, server: Profile, base: Baseline) {
  const left = entries(device),
    right = entries(server);
  const [l, r] = await Promise.all([manifest(left), manifest(right)]);
  for (const group of new Set([...Object.keys(l), ...Object.keys(r), ...Object.keys(base)])) {
    const av = l[group] ?? {},
      bv = r[group] ?? {},
      prior = base[group] ?? {};
    left[group] ??= {};
    right[group] ??= {};
    const a = left[group],
      b = right[group];
    for (const key of new Set([...Object.keys(av), ...Object.keys(bv), ...Object.keys(prior)])) {
      const x = read(av, key),
        y = read(bv, key),
        old = read(prior, key);
      if (x === y) continue;
      if (["__proto__", "constructor", "prototype"].includes(key)) throw Error("corrupt");
      // Lists concurrently extended on both devices use a common stable order.
      if (group === "order" && x !== old && y !== old) {
        const first = JSON.stringify(a[key] ?? []) < JSON.stringify(b[key] ?? []) ? a : b;
        const second = first === a ? b : a;
        const order = [...((first[key] ?? []) as string[]), ...((second[key] ?? []) as string[])];
        a[key] = order;
        b[key] = order;
        continue;
      }
      if (x === old) {
        if (y === undefined) delete a[key];
        else a[key] = b[key];
      } else if (y === old) {
        if (x === undefined) delete b[key];
        else b[key] = a[key];
      } else if (
        x === undefined ||
        y === undefined ||
        !["events", "memory", "lines", "games"].includes(group)
      )
        throw Error("diverged");
    }
  }
  return mergeProfiles(reconstruct(left), reconstruct(right), "device");
}
function removals(before: Entries, after: Entries) {
  return Object.keys(before).filter((key) => !Object.hasOwn(after, key));
}
export async function automaticPlan(device: Profile, server: Profile | null, base?: Baseline) {
  const local = migrate(device);
  const remote = server
    ? migrate(server, (p) => {
        if (snapshotValue(p) !== snapshotValue(server)) throw Error("corrupt");
      })
    : undefined;
  if (!remote && base) throw Error("diverged");
  const same = remote && snapshotValue(local) === snapshotValue(remote);
  const merged =
    !remote || same
      ? local
      : base
        ? await threeWay(local, remote, base)
        : mergeProfiles(local, server, "server");
  const patch = syncPatch(server ?? merged, merged);
  const remove = server
    ? {
        memory: removals(server.study.memory, merged.study.memory).filter(
          (key) => !Object.hasOwn(patch.rekey ?? {}, key),
        ),
        analyses: removals(server.analyses, merged.analyses),
        bookmarks: removals(server.bookmarks, merged.bookmarks),
      }
    : undefined;
  const automatic = {
    baseline: await manifest(entries(merged)),
    deviceChanged: snapshotValue(merged) !== snapshotValue(local),
    serverChanged: snapshotValue(merged) !== snapshotValue(server),
  };
  return {
    merged,
    automatic,
    patch: remove && Object.values(remove).some((a) => a.length) ? { ...patch, remove } : patch,
  };
}
