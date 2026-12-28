import type { PersonalLine } from "../domain/repertoire";
import type { Attempt, Study } from "../domain/learning";
import { migrate, type Profile } from "./profile";

// Compare parsed snapshots by value, including dates, without relying on property order.
function value(data: unknown) {
  return JSON.stringify(data, (_, v) =>
    v && typeof v === "object" && !Array.isArray(v)
      ? Object.fromEntries(
          Object.keys(v)
            .sort()
            .map((k) => [k, v[k]]),
        )
      : v,
  );
}
const equal = (a: unknown, b: unknown) => value(a) === value(b);
function conflict(code = "diverged"): never {
  throw Error(code);
}

function indexAttempts(history: Attempt[]) {
  const byKey = new Map<string, Attempt[]>();
  for (const event of history) {
    const entries = byKey.get(event.key) ?? [];
    entries.push(event);
    byKey.set(event.key, entries);
  }
  return byKey;
}

// Each decision has its own chronology. A strict extension already includes its
// prefix's XP and FSRS state. Divergent reviews must not be counted twice.
function combineStudy(a: Study, b: Study): Study {
  const left = indexAttempts(a.history),
    right = indexAttempts(b.history);
  const history: Attempt[] = [];
  const leftCards = new Map(Object.entries(a.memory)),
    rightCards = new Map(Object.entries(b.memory));
  const memory = new Map<string, Study["memory"][string]>();
  const keys = new Set([...left.keys(), ...right.keys(), ...leftCards.keys(), ...rightCards.keys()]);
  for (const key of keys) {
    const x = left.get(key) ?? [],
      y = right.get(key) ?? [];
    const first = x.length >= y.length;
    const longer = first ? x : y,
      shorter = first ? y : x;
    if (!shorter.every((event, i) => equal(event, longer[i]))) conflict("reviewConflict");
    for (const event of longer) history.push(event);
    const card = first ? leftCards.get(key) : rightCards.get(key),
      prior = first ? rightCards.get(key) : leftCards.get(key);
    if (card && prior && x.length === y.length && !equal(card, prior)) conflict("reviewConflict");
    if (!card && prior && longer.length !== shorter.length) conflict("reviewConflict");
    const finalCard = card ?? prior;
    if (finalCard) memory.set(key, finalCard);
  }
  return { memory: Object.fromEntries(memory), history: history.sort((l, r) => l.at - r.at) };
}

function combineLines(a: PersonalLine[], b: PersonalLine[]) {
  const lines = new Map(a.map((line) => [line.id, line]));
  for (const line of b) {
    const before = lines.get(line.id);
    if (!before) {
      lines.set(line.id, line);
      continue;
    }
    if (equal(before, line)) continue;
    const { marks: old, version: left, ...identity } = before;
    const { marks: incoming, version: right, ...candidate } = line;
    if (!equal(identity, candidate)) conflict("lineConflict");
    const marks = new Map(old.map((mark) => [mark.ply, mark]));
    for (const mark of incoming) {
      const saved = marks.get(mark.ply);
      if (saved && !equal(saved, mark)) conflict("lineConflict");
      marks.set(mark.ply, mark);
    }
    lines.set(line.id, {
      ...identity,
      marks: [...marks.values()].sort((x, y) => x.ply - y.ply),
      version: Math.max(left, right),
    });
  }
  return [...lines.values()];
}

function combine<T>(left: Record<string, T>, right: Record<string, T>, resolve: (a: T, b: T) => T) {
  const result = new Map(Object.entries(left));
  for (const [id, entry] of Object.entries(right)) {
    const prior = result.get(id);
    result.set(id, prior === undefined || equal(prior, entry) ? entry : resolve(prior, entry));
  }
  return Object.fromEntries(result);
}
const union = <T>(a: T[] = [], b: T[] = []) => [...new Set([...a, ...b])];
export type SettingsSource = "device" | "server";

// This is explicit additive reconciliation, never implicit deletion propagation.
// The selected snapshot owns scalar preferences and in-progress session controls.
export function mergeProfiles(device: Profile, server: unknown, prefer: SettingsSource): Profile {
  const local = migrate(device),
    remote = migrate(server);
  // A newer client may have stored fields unknown to this build. Do not silently
  // strip them by serializing a partial parse back to the account.
  const original = server as Profile;
  const comparable = remote.games.map((game, i) =>
    original.games[i].completedAt === undefined ? { ...game, completedAt: undefined } : game,
  );
  if (!equal(server, { ...remote, games: comparable })) conflict("corrupt");
  const [chosen, extra] = prefer === "device" ? [local, remote] : [remote, local];
  const games = new Map(chosen.games.map((g) => [g.id, g]));
  for (const g of extra.games) {
    const prior = games.get(g.id);
    if (prior) {
      const completedAt = prior.completedAt ?? g.completedAt;
      if (
        (prior.completedAt && g.completedAt && prior.completedAt !== g.completedAt) ||
        !equal({ ...prior, completedAt }, { ...g, completedAt })
      )
        conflict();
      games.set(g.id, { ...g, completedAt });
    } else games.set(g.id, g);
  }
  const saved = new Map([...chosen.saved, ...extra.saved].map((q) => [value(q), q]));
  return migrate({
    ...chosen,
    games: [...games.values()].sort((a, b) => b.date - a.date),
    lines: combineLines(chosen.lines, extra.lines),
    favorites: union(chosen.favorites, extra.favorites),
    recent: union(chosen.recent, extra.recent).slice(0, 100),
    analyses: combine(chosen.analyses, extra.analyses, () => conflict()),
    bookmarks: combine(chosen.bookmarks, extra.bookmarks, union),
    study: combineStudy(chosen.study, extra.study),
    saved: [...saved.values()],
    session: chosen.session ?? extra.session,
    drill: chosen.drill ?? extra.drill,
  });
}

function changed<T>(before: Record<string, T>, after: Record<string, T>) {
  return Object.fromEntries(Object.entries(after).filter(([k, v]) => !equal(v, before[k])));
}

// Sparse uploads for existing accounts. Never send an entire engine analysis
// when only a setting or a newly studied decision changed.
export function syncPatch(before: Profile, after: Profile) {
  const { study, analyses, bookmarks, ...rest } = after;
  const set = changed<unknown>(before, rest);
  const maps = ["study", "analyses", "bookmarks"];
  const unset = Object.keys(before).filter(
    (k) => !maps.includes(k) && (!Object.hasOwn(rest, k) || rest[k as keyof typeof rest] === undefined),
  );
  const extendsHistory = before.study.history.every((a, i) => equal(a, study.history[i]));
  return {
    set,
    unset,
    memory: changed(before.study.memory, study.memory),
    analyses: changed(before.analyses, analyses),
    bookmarks: changed(before.bookmarks, bookmarks),
    ...(extendsHistory
      ? { append: study.history.slice(before.study.history.length) }
      : { history: study.history }),
  };
}
