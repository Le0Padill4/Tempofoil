import { test, expect } from "vitest";
import { atlas, byId } from "../src/infrastructure/eco";
import { lesson } from "../src/domain/education";
import { questionKey, exerciseKey, playableLine } from "../src/domain/courses";
import { blend } from "../src/application/plan";
import { estimateSeconds, activeDelta } from "../src/application/duration";
import { initial, migrate } from "../src/application/profile";
import { checkpoint } from "../src/application/training";
import { freshAttempt } from "../src/application/practice";
const grob = atlas.filter((l) => l.name.startsWith("Grob Opening")).slice(0, 5);
const items = lesson(grob[0], "w", "recall");
test("Grob keeps five source cards, offers the two actual distinct decisions and halts incompatible play", () => {
  const deck = blend({ ids: grob.map((l) => l.id), color: "w" }, 5, 1200, (id, c) =>
    lesson(byId.get(id) ?? grob[0], c, "puzzle", 1200),
  );
  expect(deck).toHaveLength(2);
  expect(new Set(deck.map(questionKey)).size).toBe(2);
  expect(new Set(grob.map((l) => exerciseKey(lesson(l, "w", "recall")[0]))).size).toBe(5);
  for (const l of grob) {
    const line = lesson(l, "w", "guided");
    expect(playableLine(line)).toHaveLength(1);
    expect(line[0].solutions).toEqual(["e4"]);
    expect(l.moves[0]).toBe("g4");
  }
});
test("solution order and move clocks are irrelevant, recall context is retained", () => {
  const q = { ...items[0], solutions: ["d4", "e4"] };
  expect(questionKey(q)).toBe(
    questionKey({ ...q, solutions: ["e4", "d4", "d4"], fen: q.fen.replace("0 1", "4 3") }),
  );
  expect(questionKey(q)).not.toBe(questionKey({ ...q, line: "another" }));
  expect(questionKey({ ...q, objective: "decision" })).toBe(
    questionKey({ ...q, objective: "decision", line: "another" }),
  );
});
test("foreground clock, first attempt accounting across hints and legacy profiles", () => {
  expect(activeDelta(10, 90000, 0, true)).toBe(29990);
  expect(activeDelta(0, 9000, 0, false)).toBe(0);
  let p = migrate(initial("es"));
  expect(estimateSeconds(p)).toBe(25);
  const a = freshAttempt();
  const session = { items, mode: "daily" as const, elapsed: 8 };
  p = { ...p, ...checkpoint(p, session, 10, 0, { ...a, hint: 1 }) };
  const result = checkpoint(
    p,
    { ...session, elapsed: 13 },
    20,
    0,
    { ...a, answer: "e4" },
    { exercise: items[0], assisted: true, correct: true },
  );
  expect(estimateSeconds(migrate({ ...p, ...result }))).toBe(13);
});
