import { test, expect } from "vitest";
import { initial, migrate, type Profile } from "../src/application/profile";
import { mergeProfiles } from "../src/application/sync";
import { academyResume, activities, keepDrill, parked } from "../src/application/activities";
import { checkpoint } from "../src/application/training";
import { mergeLibrary } from "../src/application/learner";
import { freshAttempt } from "../src/application/practice";
import { book } from "../src/domain/courses";
import { review } from "../src/domain/learning";
import { parseOne } from "../src/infrastructure/import";

const base = initial("es");
const first: NonNullable<Profile["drill"]> = {
  mode: "recall",
  origin: "openings",
  day: 42,
  items: [book[2], book[3]],
  index: 1,
  elapsed: 31,
  paused: true,
  attempt: { ...freshAttempt(), hint: 2 },
  evidence: { 0: 100 },
};
const next = { ...first, items: [book[4]], index: 0, elapsed: 4, paused: false, evidence: undefined };
const daily = { day: 42, items: [book[1]], index: 0, budget: 300, elapsed: 11 };
test("switching activities preserves distinct clocks, hints and progress after save and restore", () => {
  const p = migrate({ ...base, drill: first, session: daily, lastWorkout: "daily" });
  expect(activities(p).map((a) => a.route)).toEqual(["today", "lesson"]);
  const paused = migrate({ ...p, ...keepDrill(p, next) });
  expect(activities(paused).map((a) => a.saved)).toEqual([next, daily, first]);
  const resumed = migrate({ ...paused, ...keepDrill(paused, first) });
  expect(activities(resumed).map((a) => a.saved)).toEqual([first, daily, next]);
  expect(resumed.study).toEqual(base.study);
  expect(
    activities({ ...resumed, session: undefined, drill: { ...first, index: 2 } }).map((a) => a.saved),
  ).toEqual([next]);
});
test("sync deduplicates identical checkpoints without losing another unfinished drill", () => {
  const a = migrate({ ...base, drill: first });
  const b = migrate({ ...base, drill: next, pausedDrills: [first] });
  const result = mergeProfiles(a, b, "device");
  expect(result.drill).toEqual(first);
  expect(result.pausedDrills).toEqual([next]);
  expect(mergeProfiles(result, b, "device").pausedDrills).toEqual([next]);
  expect(parked(first, [{ ...first, index: 2 }, { ...first, elapsed: 33 }, first])).toEqual([
    { ...first, elapsed: 33 },
  ]);
});
test("source removal clears only paused activities that used the removed game", () => {
  const game = parseOne('[White "A"]\n[Black "B"]\n[Result "1-0"]\n\n1. e4 c5 1-0', "w");
  const linked = {
    ...next,
    items: [{ ...book[0], fen: game.fen, solutions: ["e4"], source: game.id, ply: 0 }],
  };
  const p = migrate({ ...base, games: [game], pausedDrills: [first, linked] });
  expect(mergeLibrary(p, [], undefined).pausedDrills).toEqual([first]);
  expect(() => migrate({ ...base, pausedDrills: [linked] })).toThrow();
});
test("resuming an older mistake after another attempt on the same question credits only its original event", () => {
  const q = book[2];
  const study = review(review(base.study, q, false, false, 100), q, false, false, 300);
  const prior = { ...next, items: [q], evidence: { 0: 100 } };
  const result = checkpoint({ ...base, study, drill: prior }, prior, 400, 0, {
    ...freshAttempt(),
    tries: 1,
    answer: q.solutions[0],
  });
  expect(result.study?.history.map((event) => event.decision?.completed)).toEqual([400, undefined]);
  expect(result.study?.history.map((event) => event.xp)).toEqual([0, 0]);
  expect(result.study?.memory).toEqual(study.memory);
});

test("the latest active academy lesson takes priority without displacing parked drills", () => {
  const lesson = {
    id: "local-threat",
    title: "Anticipar la amenaza",
    version: "1",
    at: 1,
    concepts: [],
    index: 0,
    moves: [],
    hints: 1,
    attempts: [],
    completed: [],
  };
  const academy = { active: lesson.id, sessions: [lesson], saved: [] };
  const p = migrate({ ...base, academy, drill: first, session: daily, lastWorkout: "academy" });
  expect(academyResume(p)).toEqual({ lesson, primary: true });
  expect(activities(p).map((a) => a.saved)).toEqual([first, daily]);
  expect(academyResume({ ...p, ...keepDrill(p, next) })?.primary).toBe(false);
  expect(academyResume({ ...p, lastWorkout: "daily" })?.primary).toBe(false);
  expect(academyResume({ ...base, academy })?.primary).toBe(true);
  expect(
    academyResume({ ...p, academy: { ...academy, sessions: [{ ...lesson, done: true }] } }),
  ).toBeUndefined();
});
