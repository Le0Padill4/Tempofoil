import { expect, test } from "vitest";
import { Chess } from "chess.js";
import {
  alternative,
  applyLine,
  bookEstimate,
  guidedFrom,
  tacticalFeedback,
} from "../src/application/lessonPath";
import { checkpoint } from "../src/application/training";
import { initial, migrate } from "../src/application/profile";
import { freshAttempt } from "../src/application/practice";
import { lesson } from "../src/domain/education";
import { book, exerciseKey } from "../src/domain/courses";
import { exact } from "../src/infrastructure/eco";

function line(path: string) {
  const moves = path.split(" ");
  const row = exact(moves).find((row) => row.moves.length === moves.length);
  if (!row) throw Error("Missing fixture");
  return row;
}
const italian = line("e4 e5 Nf3 Nc6 Bc4");
const piano = line("e4 e5 Nf3 Nc6 Bc4 Bc5");

test("Daily Italian links to the exact introductory line and a named Vienna alternative", () => {
  const guided = guidedFrom(book[2], undefined, exact, lesson, 1200);
  expect(guided.map((q) => q.solutions[0])).toEqual(["e4", "Nf3", "Bc4"]);
  expect(guided[0].line).toBe("eco-" + italian.id);
  expect(alternative(guided[1], italian, "Nc3", "es", exact)).toContain("vienesa");
  expect(alternative(guided[1], italian, "Nc3", "en", exact)).toContain("Vienna");
  expect(alternative(guided[1], italian, "Ke2", "en", exact)).not.toMatch(/blunder/i);
});

test("A fresh, adjacent decision after a changed opponent reply preserves color and includes Stockfish's candidate", () => {
  const recall = lesson(piano, "w", "recall", 1200);
  const [task] = applyLine(recall, piano, exact, lesson, 1200);
  expect(task.detail.es).toBe("Antes Bc5 · Ahora Nf6");
  expect(task.fen).toBe(line("e4 e5 Nf3 Nc6 Bc4 Nf6").fen);
  expect(task.solutions).toEqual(["d3", "Nc3"]);
  expect(recall.some((item) => item.fen === task.fen)).toBe(false);
  expect(exerciseKey(task)).not.toBe(exerciseKey({ ...task, applied: false }));
  expect(new Chess(task.fen).turn()).toBe("w");
  const caro = line("e4 c6 d4 d5 e5");
  const [black] = applyLine(lesson(caro, "b", "recall"), caro, exact, lesson, 1200);
  expect(black.detail.en).toBe("Previously e5 · Now exd5");
  expect(black.solutions[0]).toBe("cxd5");
  expect(new Chess(black.fen).turn()).toBe("b");
});

test("Only the current session contributes misses and a secondary solution survives reloading the summary", () => {
  const [task] = applyLine(lesson(piano, "w", "recall"), piano, exact, lesson, 1200);
  const items = [task];
  const session = { items, mode: "mixed" as const };
  const p = initial("es");
  const result = checkpoint(
    p,
    session,
    Date.now(),
    0,
    { ...freshAttempt(), answer: "c3", tries: 1 },
    { exercise: task, correct: false, assisted: false },
  );
  expect(result.drill?.missed).toEqual([0]);
  const after = { ...p, ...result };
  const end = checkpoint(
    after,
    { ...session, missed: [0], attempt: { ...freshAttempt(), answer: "Nc3", tries: 1 } },
    Date.now(),
    1,
    freshAttempt(),
  );
  expect(migrate(JSON.parse(JSON.stringify({ ...after, ...end }))).drill).toMatchObject({
    missed: [0],
    lastSolution: "Nc3",
  });
  expect(checkpoint(after, session, Date.now(), 0, freshAttempt()).drill?.missed).toBeUndefined();
});

test("Score signs follow White for every turn. A different board is never assigned a stale estimate", () => {
  for (const [ply, fen] of italian.fens.entries()) {
    const score = italian.recommendations[ply][0];
    expect(bookEstimate(fen, italian)).toBe(ply % 2 ? -score : score);
  }
  expect(bookEstimate(new Chess().move("d4").after, italian)).toBeUndefined();
});

test("An actual immediate mate takes precedence over a book label", () => {
  const q = lesson(line("f3 e5 g4 Qh4#"), "w", "recall")[1];
  expect(tacticalFeedback(q, "g4", "es")).toContain("mate con Qh4#");
  expect(tacticalFeedback(q, q.solutions[0], "es")).toBeUndefined();
});
