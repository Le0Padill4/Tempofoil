import { Chess } from "chess.js";
import { expect, test } from "vitest";
import { retryLesson, mateClosure } from "../src/domain/retry-teacher";
import { freshAttempt, submitMove } from "../src/application/practice";
import { book } from "../src/domain/courses";

function position(moves: string) {
  const board = new Chess();
  for (const san of moves.split(" ")) board.move(san, { strict: true });
  return board.fen();
}
const missed = position("e4 e5 Bc4 Nc6 Qh5 Nf6");
test("the question and first three hints cannot name the move or destination", () => {
  const lesson = retryLesson(missed, "Qxf7#", "es");
  expect(lesson.question).toBe(
    "El caballo está atacando tu dama. ¿Existe una jugada más fuerte que retirarla?",
  );
  expect([lesson.question, ...lesson.hints].join(" ")).not.toMatch(/f7|d1/);
  expect(lesson.hints[0]).not.toMatch(/dama|h5/);
  expect(lesson.hints[1]).toContain("la dama");
  expect(lesson.support).toContain("c4");
  expect(lesson.hints[1]).not.toContain("h5");
  expect(lesson.hints[2]).toContain("h5");
  expect(lesson.why).toMatch(
    /caballo de f6.*mate de inmediato.*alfil.*c4–d5–e6–f7.*rey.*no puede capturar la dama.*no se puede bloquear.*casilla de escape/,
  );
  expect(mateClosure(new Chess(missed).move("Qd1"), "es")).toBeUndefined();
});
test("different geometry and black to play give a different explanation", () => {
  const fen = position("f3 e5 g4");
  const lesson = retryLesson(fen, "Qh4#", "en");
  expect(lesson.from).toBe("d8");
  expect(lesson.question).toContain("e1");
  expect(lesson.why).toContain("no escape");
  expect(lesson.why).not.toMatch(/adjacent|f7|f6/);
  expect(() => retryLesson(fen, "Qxf7#", "en")).toThrow();
});
test("retries after an incorrect first answer cannot grade that decision a second time", () => {
  const q = { ...book[0], kind: "game" as const, fen: missed, solutions: ["Qxf7#"] };
  const first = submitMove(q, "daily", freshAttempt(), "Qd1");
  expect(first).toMatchObject({ record: true, correct: false });
  expect(submitMove(q, "daily", { ...first.attempt, answer: "", hint: 2 }, "Qxf7#")).toMatchObject({
    record: false,
    correct: true,
    assisted: true,
    attempt: { wins: 0 },
  });
});

test("prompts and three graduated hints hide destinations across both sides of the starter curriculum", () => {
  const sides = new Set<string>();
  for (const { fen, solutions } of book) {
    for (const san of solutions) {
      const move = new Chess(fen).move(san, { strict: true });
      sides.add(move.color);
      for (const lang of ["en", "es"] as const) {
        const lesson = retryLesson(fen, san, lang);
        expect([lesson.question, ...lesson.hints].join(" ")).not.toContain(move.to);
        expect([lesson.question, ...lesson.hints.slice(0, 2)].join(" ")).not.toContain(move.from);
        expect(lesson.from).toBe(move.from);
        expect(lesson.why.length).toBeGreaterThan(5);
      }
    }
  }
  expect(sides.size).toBe(2);
});
