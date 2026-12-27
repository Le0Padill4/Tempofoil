import { Chess } from "chess.js";
import { expect, test } from "vitest";
import { book, exerciseKey } from "../src/domain/courses";
import { rank, reports } from "../src/domain/learning";
import { parseOne } from "../src/infrastructure/import";
import { planDeck, planQuestion } from "../src/domain/plans";

test("every course decision offers three distinct legal plans, with only one in the repertoire", () => {
  for (const exercise of book) {
    const question = planQuestion(exercise);
    const label = `${exercise.line}@${exercise.ply}`;
    expect(question, label).toBeDefined();
    if (!question) throw Error(label);
    const { answer, choices } = question;
    expect(answer.san).toBe(exercise.solutions[0]);
    expect(choices).toHaveLength(3);
    expect(new Set(choices.map((o) => o.text.en)).size).toBe(3);
    expect(new Set(choices.map((o) => o.text.es)).size).toBe(3);
    const accepted = book.filter((q) => exerciseKey(q) === exerciseKey(exercise)).flatMap((q) => q.solutions);
    expect(choices.filter((o) => accepted.includes(o.san))).toEqual([answer]);
    for (const goal of choices) {
      const board = new Chess(exercise.fen);
      const move = board.move(goal.san, { strict: true });
      for (const square of goal.targets) expect(board.attackers(square, move.color)).toContain(move.to);
    }
  }
});

test("prioritize a completed game departure and retain its ply, source and solutions", () => {
  const game = parseOne("1. e4 c5 2. Nf3 d6 3. d4 cxd4 4. Nxd4 Nf6 1/2-1/2", "w");
  const suggestions = rank(
    reports([game], {}, [], () => undefined),
    {},
    1,
  );
  const [first] = planDeck(suggestions);
  expect(first.q.source).toBe(game.id);
  expect(first.q.ply).toBe(2);
  expect(first.q.solutions).toEqual(["c3"]);
  expect(first.answer.san).toBe("c3");
  // A move recommended by an engine cannot authorize a different course move.
  expect(planQuestion({ ...first.q, kind: "game", solutions: ["Nf3"] })).toBeUndefined();
});

test("the fallback includes both colors, with no duplicate positions", () => {
  const deck = planDeck([]);
  expect(deck.length).toBeGreaterThanOrEqual(10);
  expect(new Set(deck.map((item) => exerciseKey(item.q))).size).toBe(deck.length);
  expect(new Set(deck.map((item) => new Chess(item.q.fen).turn())).size).toBe(2);
});
