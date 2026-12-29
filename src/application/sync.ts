import { mergeAcademy } from "./academy";
import { snapshotValue as value } from "./snapshot-value";
import { parked } from "./activities";
import { combineGame, forProfile } from "../domain/game";
import { exerciseKey, legacyExerciseKey } from "../domain/courses";
import type { PersonalLine } from "../domain/repertoire";
import type { Attempt, Study } from "../domain/learning";
import { migrate, type Profile } from "./profile";

export const snapshotValue = value;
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

// The first submission is immutable. A retry only supplies a success time.
// Two devices may solve the same missed event. The earliest completion is
// the first known success. Never replay a grade or repair competing attempts.
function reconcileEvent(a: Attempt, b: Attempt): Attempt {
  if (equal(a, b)) return a;
  if (!a.decision || !b.decision || a.correct || b.correct) conflict("reviewConflict");
  const { completed: x, ...left } = a.decision;
  const { completed: y, ...right } = b.decision;
  if (
    !equal({ ...a, decision: left }, { ...b, decision: right }) ||
    (x !== undefined && x < a.at) ||
    (y !== undefined && y < b.at)
  )
    conflict("reviewConflict");
  return {
    ...a,
    decision: { ...left, completed: x === undefined ? y : y === undefined ? x : Math.min(x, y) },
  };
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
    for (const [i, event] of longer.entries())
      history.push(i < shorter.length ? reconcileEvent(event, shorter[i]) : event);
    const card = first ? leftCards.get(key) : rightCards.get(key),
      prior = first ? rightCards.get(key) : leftCards.get(key);
    if (card && prior && x.length === y.length && !equal(card, prior)) conflict("reviewConflict");
    if (!card && prior && longer.length !== shorter.length) conflict("reviewConflict");
    const finalCard = card ?? prior;
    if (finalCard) memory.set(key, finalCard);
  }
  return {
    memory: Object.fromEntries(memory),
    history: history.sort((l, r) => l.at - r.at || (l.key < r.key ? -1 : l.key > r.key ? 1 : 0)),
  };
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
  const local = migrate(device);
  // Compare before migrations, so authorized re-keying and timestamp recovery
  // cannot hide fields introduced by a newer client.
  const remote = migrate(server, (parsed) => {
    if (!equal(server, parsed)) conflict("corrupt");
  });
  const [chosen, extra] = prefer === "device" ? [local, remote] : [remote, local];
  const games = new Map(chosen.games.map((g) => [g.id, g]));
  for (const g of extra.games) {
    const prior = games.get(g.id);
    games.set(g.id, prior ? combineGame(g, prior, true) : g);
  }
  const saved = new Map([...chosen.saved, ...extra.saved].map((q) => [value(q), q]));
  const linkedProfiles = new Map<string, NonNullable<Profile["linkedProfiles"]>[number]>();
  for (const who of [...(chosen.linkedProfiles ?? []), ...(extra.linkedProfiles ?? [])]) {
    const key = who.provider + "/" + who.username.toLowerCase();
    if ((linkedProfiles.get(key)?.at ?? -1) < who.at) linkedProfiles.set(key, who);
  }
  const drill = chosen.drill ?? extra.drill;
  const pausedDrills = parked(drill, [
    ...(chosen.pausedDrills ?? []),
    extra.drill,
    ...(extra.pausedDrills ?? []),
  ]);
  return migrate({
    ...chosen,
    academy: mergeAcademy(chosen.academy, extra.academy),
    ...(linkedProfiles.size ? { linkedProfiles: [...linkedProfiles.values()] } : {}),
    games: [...games.values()].map((g) => forProfile(g, chosen.sync)).sort((a, b) => b.date - a.date),
    lines: combineLines(chosen.lines, extra.lines),
    favorites: union(chosen.favorites, extra.favorites),
    recent: union(chosen.recent, extra.recent).slice(0, 100),
    analyses: combine(chosen.analyses, extra.analyses, () => conflict()),
    bookmarks: combine(chosen.bookmarks, extra.bookmarks, union),
    study: combineStudy(chosen.study, extra.study),
    saved: [...saved.values()],
    session: chosen.session ?? extra.session,
    drill,
    pausedDrills,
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
  const rekey: Record<string, string> = {};
  for (const [key, { exercise }] of Object.entries(before.study.memory)) {
    if (Object.hasOwn(study.memory, key)) continue;
    const next = exerciseKey(exercise);
    if (key === legacyExerciseKey(exercise) && Object.hasOwn(study.memory, next)) rekey[key] = next;
  }
  const extendsHistory = before.study.history.every((a, i) => equal(a, study.history[i]));
  return {
    set,
    unset,
    memory: changed(before.study.memory, study.memory),
    ...(Object.keys(rekey).length ? { rekey } : {}),
    analyses: changed(before.analyses, analyses),
    bookmarks: changed(before.bookmarks, bookmarks),
    ...(extendsHistory
      ? { append: study.history.slice(before.study.history.length) }
      : { history: study.history }),
  };
}
