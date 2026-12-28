import { expect, it } from "vitest";
import { initial, migrate } from "../src/application/profile";
import { checkpoint } from "../src/application/training";
import { freshAttempt, submitMove } from "../src/application/practice";
import { mergeProfiles, syncPatch } from "../src/application/sync";
import { catalogIndex, masteryIndex } from "../src/application/explorer";
import { book, exerciseKey, puzzles, questionKey, replay } from "../src/domain/courses";
import { courseProgress } from "../src/application/whiteCurriculum";
import { lesson } from "../src/domain/education";
import { personalDrills, review, progress, dueList } from "../src/domain/learning";
import { makeLine } from "../src/domain/repertoire";
import { positionKey } from "../src/domain/eco";
import { atlas } from "../src/infrastructure/eco";
import { applyPatch } from "../server/snapshot.mjs";

const at = Date.UTC(2026, 11, 20);
const wire = (p) => JSON.parse(JSON.stringify(p));
const white = (name, moves) => makeLine(name, "w", moves);
const e4 = white("King", ["e4"]),
  d4 = white("Queen", ["d4"]);
const first = personalDrills(e4)[0],
  second = personalDrills(d4)[0];
function profile(q) {
  const p = initial("es");
  p.lines = [e4, d4];
  p.study = review(p.study, q, true, false, at);
  return p;
}
it("schedules e4 and d4 separately at the same root, including after JSON and device merge", () => {
  const p = profile(first);
  p.study = review(p.study, second, true, false, at + 200);
  const restored = migrate(wire(p));
  expect(Object.keys(restored.study.memory)).toHaveLength(2);
  const due = dueList(restored.study.memory, at + 86400000 * 90);
  expect(due.map((q) => q.solutions[0]).sort()).toEqual(["d4", "e4"]);
  const merged = mergeProfiles(profile(first), wire(profile(second)), "device");
  expect(Object.keys(merged.study.memory)).toHaveLength(2);
  expect(progress(merged.study.history, at + 500).xp).toBe(20);
});
it("separates personal Sicilian lines from one another and tactical objectives", () => {
  const a = personalDrills(white("Open", ["e4", "c5", "Nf3"]));
  const b = personalDrills(white("Alapin", ["e4", "c5", "c3"]));
  expect(exerciseKey(a[1])).not.toBe(exerciseKey(b[1]));
  expect(exerciseKey(a[0])).not.toBe(exerciseKey(b[0]));
  expect(exerciseKey(a[1])).not.toBe(exerciseKey({ ...a[1], kind: "game", source: "sample" }));
});
it("shares equivalent tactical answers across transposed games and move clocks only", () => {
  const decision = {
    ...puzzles[0],
    kind: "game",
    fen: replay(["e4", "c6", "d4", "d5"]).at(-1).after,
    solutions: ["e5", "Nc3"],
    source: "a",
  };
  const other = {
    ...decision,
    fen: replay(["d4", "d5", "e4", "c6"]).at(-1).after,
    source: "b",
    solutions: ["Nc3", "e5", "e5"],
  };
  expect(exerciseKey(decision)).toBe(exerciseKey(other));
  expect(exerciseKey(decision)).not.toBe(exerciseKey({ ...other, solutions: ["e5"] }));
  expect(exerciseKey(decision)).not.toBe(exerciseKey({ ...other, objective: "exact" }));
});
it("preserves per-line ECO identity and counts a ply at most once across objectives", () => {
  const seed = atlas.find((l) => l.moves.join(" ") === "e4");
  const q = lesson(seed, "w", "guided")[0],
    r = lesson(seed, "w", "puzzle")[0];
  const s = { ...r, line: "eco-another" };
  expect(exerciseKey(q)).not.toBe(exerciseKey(r));
  expect(exerciseKey(r)).not.toBe(exerciseKey(s));
  expect(questionKey(r)).toBe(questionKey(s));
  const study = review(review(initial("en").study, q, true, true, at), r, true, false, at + 3);
  expect(masteryIndex(catalogIndex([seed]), study, at + 100)(seed, "w").attempted).toBe(1);
});
function legacy() {
  const p = profile(first);
  const root = positionKey(first.fen);
  const card = Object.values(p.study.memory)[0];
  // RC1 could only retain one card, even with evidence for two different answers.
  p.study.memory = { [root]: card };
  const other = profile(second).study.history[0];
  p.study.history = [
    { ...p.study.history[0], key: root },
    { ...other, key: root, xp: 0, at: at + 200, due: false },
  ];
  return wire(p);
}
it("rekeys RC1 evidence without cloning a single mixed schedule or inventing XP", () => {
  const old = legacy();
  const p = migrate(old);
  expect(new Set(p.study.history.map((a) => a.key)).size).toBe(2);
  expect(p.study.history.map((a) => a.key)).toEqual([exerciseKey(first), exerciseKey(second)]);
  expect(Object.keys(p.study.memory)).toEqual([exerciseKey(first)]);
  expect(progress(p.study.history, at + 300).xp).toBe(10);
  expect(migrate(wire(p))).toEqual(p);
  const merged = mergeProfiles(p, old, "device");
  expect(merged.study).toEqual(p.study);
  const stored = applyPatch(old, wire(syncPatch(old, merged)));
  expect(stored).toEqual(wire(merged));
  expect(mergeProfiles(p, stored, "device").study).toEqual(p.study);
});
function attempts() {
  const p = initial("en"),
    q = book[0],
    session = { items: [q], mode: "daily" };
  const miss = submitMove(q, "daily", freshAttempt(), "d4");
  const old = {
    ...p,
    ...checkpoint(p, session, at, 0, miss.attempt, { exercise: q, correct: false, assisted: false }),
  };
  const retry = submitMove(q, "daily", { ...miss.attempt, answer: "" }, "e4");
  return { old, now: { ...old, ...checkpoint(old, session, at + 1000, 0, retry.attempt) } };
}
it("reconciles a real successful retry in both directions, patches the server snapshot and is idempotent", () => {
  const { old, now } = attempts();
  for (const [a, b] of [
    [now, old],
    [old, now],
  ]) {
    const merged = mergeProfiles(a, wire(b), "device");
    expect(merged.study.history).toHaveLength(1);
    expect(merged.study.history[0]).toMatchObject({
      correct: false,
      xp: 0,
      decision: { completed: at + 1000 },
    });
    expect(merged.study.memory).toEqual(old.study.memory);
    const saved = applyPatch(wire(b), wire(syncPatch(b, merged)));
    expect(saved).toEqual(wire(merged));
    expect(mergeProfiles(a, saved, "device").study).toEqual(now.study);
  }
});
it("preserves retry evidence across a longer history while rejecting independent grade changes", () => {
  const { old, now } = attempts();
  old.study = review(old.study, book[0], true, false, at + 80000);
  const merged = mergeProfiles(old, wire(now), "device");
  expect(merged.study.history[0].decision.completed).toBe(at + 1000);
  expect(merged.study.memory).toEqual(old.study.memory);
  expect(merged.study.history).toHaveLength(2);
  const divergence = wire(now);
  divergence.study.history[0].assisted = true;
  expect(() => mergeProfiles(now, divergence, "device")).toThrow("reviewConflict");
});
it("keeps evidence without an attributable decision, and refuses ambiguous or incomplete rekeys", () => {
  const old = legacy();
  delete old.study.history[1].decision;
  const upgraded = migrate(old);
  expect(upgraded.study.history[1]).toEqual(old.study.history[1]);
  expect(upgraded.study.history[0].key).toBe(exerciseKey(first));
  const patch = wire(syncPatch(old, upgraded));
  expect(() => applyPatch(old, { ...patch, memory: {} })).toThrow();
  const modern = wire(upgraded);
  expect(() =>
    applyPatch(modern, { ...patch, rekey: { [exerciseKey(first)]: exerciseKey(first) } }),
  ).toThrow();
  const duplicate = wire(old);
  Object.assign(duplicate.study.memory, patch.memory);
  expect(() => migrate(duplicate)).toThrow("memory");
});
it("converges concurrent completions on the earliest retry, rejecting changes to grade, XP or elapsed time", () => {
  const { old, now } = attempts();
  const later = wire(now);
  later.study.history[0].decision.completed = at + 2000;
  for (const [a, b] of [
    [later, now],
    [now, later],
  ]) {
    const merged = mergeProfiles(a, b, "server");
    expect(merged.study).toEqual(now.study);
    expect(mergeProfiles(merged, wire(old), "device").study).toEqual(now.study);
  }
  for (const changes of [{ xp: 10 }, { correct: true }, { activeSeconds: 35 }, { at: at + 1 }]) {
    const other = wire(later);
    Object.assign(other.study.history[0], changes);
    expect(() => mergeProfiles(now, other, "device")).toThrow("reviewConflict");
  }
});
it("preserves the only known line and ply of an older ECO event without inventing a schedule", () => {
  const seed = atlas.find((l) => l.moves.join(" ") === "e4");
  const q = lesson(seed, "w", "recall")[0];
  const p = initial("es");
  const event = review(p.study, q, true, false, at).history[0];
  p.study.history = [{ ...event, decision: undefined, key: "eco-" + seed.id + "@0@" + positionKey(q.fen) }];
  const restored = migrate(wire(p));
  expect(courseProgress(restored.study, "w")(seed)).toEqual({ count: 1, total: 1 });
  expect(restored.study.memory).toEqual({});
});
it("keeps the shared schedule if its original game is deleted but a matching verified tactic remains", async () => {
  const { Chess } = await import("chess.js");
  const { assess, PRESETS, ENGINE_VERSION } = await import("../src/domain/analysis");
  const { parseOne } = await import("../src/domain/pgn");
  const { applyReview, mergeLibrary } = await import("../src/application/learner");
  const games = ["A", "B"].map((player) =>
    parseOne('[White "' + player + '"]\n[Black "Test"]\n\n1. f3 0-1', "w"),
  );
  expect(games[0].id).not.toEqual(games[1].id);
  const position = { depth: 7, cp: 5, lines: [{ cp: 5, uci: "e2e4", san: "e4", pv: ["e4"] }] };
  const loss = assess(new Chess().move("f3"), 1, position, { cp: -220 }, false);
  const analysis = {
    engine: ENGINE_VERSION,
    settings: PRESETS.quick,
    moves: [loss],
    positions: [position, { depth: 7, cp: -220, lines: [] }],
    accuracy: { w: 10, b: null },
  };
  let p = { ...initial("es"), games };
  for (const g of games) p = { ...p, ...applyReview(p, g, analysis, at) };
  const [q] = dueList(p.study.memory, at);
  expect(q.source).toBe(games[0].id);
  p.study = review(p.study, q, true, false, at + 1);
  const reduced = migrate(wire({ ...p, ...mergeLibrary(p, [games[1]], undefined) }));
  const card = reduced.study.memory[exerciseKey(q)];
  expect(card?.exercise.source).toBe(games[1].id);
  expect(card?.card).toEqual(p.study.memory[exerciseKey(q)].card);
  expect(reduced.study.history[0].decision).toBeUndefined();
  expect(reduced.study.history[0].xp).toBe(10);
  expect(mergeLibrary(reduced, [], undefined).study.memory).toEqual({});
});
