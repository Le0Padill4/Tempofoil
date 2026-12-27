import { expect, test } from "vitest";
import { initial, migrate } from "../src/application/profile";
import { freshAttempt, submitMove } from "../src/application/practice";
import { checkpoint, type Workout } from "../src/application/training";
import { book, exerciseKey } from "../src/domain/courses";
import { day } from "../src/domain/learning";
import { mergeLibrary } from "../src/application/learner";
const at = Date.UTC(2026, 11, 27, 16);
const q = book[2];
const first = { exercise: q, assisted: false, correct: true };
const answer = submitMove(q, "daily", freshAttempt(), q.solutions[0]).attempt;
test("existing v2 daily queues survive an independent branch and saved hint", () => {
  const session = { day: day(at), index: 1, items: book.slice(0, 5) };
  const old = migrate({ ...initial("es"), session });
  const branch: Workout = { items: [q], mode: "recall" };
  const result = checkpoint(old, branch, at, 0, { ...freshAttempt(), hint: 1, flip: true });
  const next = migrate(JSON.parse(JSON.stringify({ ...old, ...result })));
  expect(next.session).toEqual(session);
  expect(next.drill?.attempt).toMatchObject({ hint: 1, flip: true, answer: "" });
  expect(mergeLibrary(next, [], undefined).drill).toEqual(next.drill);
  expect(next.study.history).toHaveLength(0);
});
test("the first submission, score and queue commit together, and replays do not regrade", () => {
  const daily: Workout = { items: [q], mode: "daily" };
  const p = initial("en");
  const next = migrate({ ...p, ...checkpoint(p, daily, at, 0, answer, first) });
  const active = { ...daily, items: next.session?.items ?? [] };
  expect(next.study.history).toHaveLength(1);
  expect(next.study.history[0].xp).toBe(10);
  expect(next.session?.attempt).toEqual(answer);
  expect(next.study.memory[exerciseKey(q)].card.reps).toBe(1);
  expect(checkpoint(next, active, at + 1, 0, answer, first)).toEqual({});
  expect(() =>
    migrate({ ...next, session: { ...next.session, attempt: { ...answer, answer: "O-O-O#" } } }),
  ).toThrow();
  expect(() => migrate({ ...next, session: { ...next.session, index: 2 } })).toThrow();
});
