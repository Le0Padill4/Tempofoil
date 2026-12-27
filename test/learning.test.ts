import { expect, test } from "vitest";
import { book, puzzles, exerciseKey } from "../src/domain/courses";
import { review, progress, rank, workout, dueList, reports } from "../src/domain/learning";
import { parseOne } from "../src/infrastructure/import";
import { identify } from "../src/infrastructure/eco";
const state = { memory: {}, history: [] },
  now = 1800000000000;
test("FSRS separates misses, aided recall and due XP, serialized dates stay stable", () => {
  const q = puzzles[0],
    key = exerciseKey(q);
  const a = review(state, q, false, false, now);
  expect(+a.memory[key].card.dueAt).toBe(now + 60000);
  expect(dueList(a.memory, now)).toHaveLength(0);
  expect(workout(a.memory, [], 5, now + 60000)[0]).toEqual(q);
  const b = review(a, q, true, false, now + 61000);
  expect(+b.memory[key].card.dueAt).toBeGreaterThan(now + 61000);
  const c = review(b, q, true, false, now + 62000);
  expect(c.memory[key].card).toEqual(b.memory[key].card);
  expect(progress(c.history, now + 62000)).toMatchObject({ xp: 10, streak: 1, today: 1 });
  expect(review(state, q, true, true, now).history[0].xp).toBe(0);
  expect(progress(c.history, now + 86400000 * 2).streak).toBe(0);
});
test("time budgets yield distinct cards and avoid root-only drilling", () => {
  for (const count of [5, 10, 15, 30]) {
    const cards = workout({}, [], count, now);
    expect(new Set(cards.map(exerciseKey)).size).toBe(count);
    expect(cards[0]).toEqual(book[2]);
  }
});
test("departures and rank use recurrence and review progress, never raw win rate", () => {
  const a = parseOne("1. e4 e5 2. Nf3 Nc6 3. Bb5 a6 1-0", "w");
  const b = parseOne("1. e4 c5 2. Nf3 d6 0-1", "w");
  const rows = reports([a, { ...a, id: "second" }, b], {}, [], identify);
  expect(rows[0].departure?.solutions).toContain("Bc4");
  const ranked = rank(rows, {}, now);
  expect(ranked[0].count).toBe(2);
  const s = review(state, ranked[0].exercise, true, false, now);
  expect(rank(rows, s.memory, now)[0].count).toEqual(1);
});
test("a correct guided repeat preserves due and future cards, attempts and source", () => {
  const q = book[0],
    key = exerciseKey(q);
  const learned = review(state, q, true, false, now);
  const due = +learned.memory[key].card.dueAt;
  for (const at of [now + 5000, due + 1000]) {
    const guided = review(learned, { ...q, line: "different" }, true, true, at);
    expect(guided.memory[key]).toEqual(learned.memory[key]);
    expect(guided.history.at(-1)).toMatchObject({ xp: 0, assisted: true });
  }
});
