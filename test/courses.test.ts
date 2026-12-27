import { Chess } from "chess.js";
import { it, expect } from "vitest";
import { courses, puzzles, book, replay, exerciseKey } from "../src/domain/courses";
import { identify } from "../src/infrastructure/eco";
it("counts and validates every opening, transposition and exercise", () => {
  expect(new Chess().perft(3)).toBe(8902);
  for (const line of courses) {
    const moves = replay(line.moves);
    expect(moves.map((m) => m.san)).toEqual(line.moves);
    expect(identify(moves.map((m) => m.after))).toBeTruthy();
  }
  for (const q of puzzles)
    for (const san of q.solutions) {
      const c = new Chess(q.fen);
      expect(c.move(san, { strict: true }).san).toBe(san);
      expect(c.isCheckmate()).toBe(true);
    }
  console.log({ lines: courses.length, positions: new Set(book.map(exerciseKey)).size, drills: book.length });
});
