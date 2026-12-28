import { Chess } from "chess.js";
import { expect, test } from "vitest";
import { openingFeedback, contrastMoves } from "../src/domain/openingFeedback";
import { queueDemonstration, missedOpenings, nextMistake } from "../src/application/openingReview";
import { initial, migrate, exerciseSchema } from "../src/application/profile";
import { practiceFor } from "../src/infrastructure/variationPractice";
import { review } from "../src/domain/learning";
import { copy, type Exercise } from "../src/domain/courses";

function position(moves: string[]) {
  const b = new Chess();
  for (const san of moves) b.move(san);
  return b.fen();
}

test("the tactical explanation checks both positions, including immediate mates", () => {
  const before = position(["f3", "e5"]);
  expect(contrastMoves(before, "g4", "e4", "es")).toContain("Dh4#");
  expect(contrastMoves(before, "g4", "e4", "en")).toContain("Qh4#");
  expect(openingFeedback(before, "g4", "e4", "es", "en").why).toContain("con Qh4#");
  expect(openingFeedback(before, "g4", "e4", "en", "es").why).toContain("play Dh4#");
  const scholar = position(["e4", "e5", "Bc4", "Nc6", "Qh5", "Nf6"]);
  expect(contrastMoves(scholar, "Qd1", "Qxf7#", "es")).toContain("mate en una");
  expect(contrastMoves(scholar, "Qxf7#", "Qd1", "en")).toContain("checkmate");
  expect(contrastMoves(position(["e4", "e5"]), "Qh5", "Nf3", "en")).not.toContain("blunder");
  expect(contrastMoves(position(["e4", "e5"]), "Qh5", "Nf3", "es")).not.toContain("grave");
  expect(contrastMoves(position(["e4", "e5"]), "Ba6", "Nf3", "es")).toMatch(/[Cb]xa6.*alfil/);
  expect(contrastMoves(position(["d4", "d5", "Nf3", "Nf6"]), "e3", "Bf4", "es")).toContain(
    "diagonal entre c1 y f4",
  );
  const reason = openingFeedback(position(["e4"]), "e5", "c6", "es");
  expect(reason.why).toMatch(/d5|c6/);
  expect(reason.idea.length).toBeGreaterThan(18);
});

test.each([
  ["w", "c10facbb8c987e48", []],
  ["w", "c10facbb8c987e48", ["d4", "d5"]],
  ["b", "5d2a5d448cc921a3", ["e4"]],
] as const)("review restores only the precise order and side for %s %s %j", (color, id, line) => {
  const practice = practiceFor(id, color);
  if (!practice) throw Error("Missing course");
  const { root } = practice;
  const order = [...line];
  const title = copy("Review", "Repaso");
  const q: Exercise = {
    kind: "opening",
    line: "shuffle-" + root.line.id,
    fen: position(order),
    ply: order.length,
    order,
    solutions: [color === "b" ? "c6" : order.length ? "Nf3" : "d4"],
    title,
    detail: title,
    hint: title,
  };
  const p = initial("es"),
    now = Date.now();
  p.study = review(p.study, q, false, false, now);
  const saved = migrate(JSON.parse(JSON.stringify(p)));
  const pending = missedOpenings(saved.study);
  expect(nextMistake(pending, root, color)).toEqual(order);
  expect(nextMistake(pending, root, color === "b" ? "w" : "b")).toBeUndefined();
  expect(exerciseSchema.safeParse({ ...q, order: ["a3"], ply: 1 }).success).toBe(false);
  const helped = review(saved.study, q, true, true, now + 1000);
  expect(missedOpenings(helped)).toHaveLength(1);
  const again = review(helped, q, false, false, now + 2000);
  expect(missedOpenings(again)).toHaveLength(1);
  const done = review(again, q, true, false, now + 3000);
  expect(missedOpenings(done)).toHaveLength(0);
  expect(done.history.at(-1)?.xp).toBe(0);
});

test("a missed demonstration queues one blind prompt, without inventing a grade", () => {
  const p = initial("es"),
    now = Date.now();
  const title = copy("London", "Londres");
  const q: Exercise = {
    kind: "opening",
    title,
    hint: title,
    detail: title,
    fen: position([]),
    line: "eco-london",
    ply: 0,
    solutions: ["d4"],
  };
  p.study = queueDemonstration(p.study, q, now);
  const restored = migrate(JSON.parse(JSON.stringify(p)));
  const queued = queueDemonstration(restored.study, q, now + 1);
  expect(queued.history).toHaveLength(0);
  expect(missedOpenings(queued)).toEqual([q]);
  const guided = review(queued, q, true, true, now + 2);
  expect(missedOpenings(guided)).toEqual([q]);
  const clean = review(guided, q, true, false, now + 3);
  expect(missedOpenings(clean)).toEqual([]);
  const fresh = queueDemonstration(clean, q, now + 4);
  expect(missedOpenings(fresh)).toEqual([q]);
  const early = review(fresh, q, true, false, now + 5);
  expect(missedOpenings(early)).toEqual([]);
  expect(early.history.at(-1)?.xp).toBe(0);
});
