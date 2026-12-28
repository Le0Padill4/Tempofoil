import { it, expect } from "vitest";
import { Chess, DEFAULT_POSITION } from "chess.js";
import { practicalFeedback, plans } from "../src/domain/middlegame";
it("compares a genuine pawn break, legal castling and a king in check", () => {
  const board = new Chess();
  for (const san of ["e4", "e5", "Nf3", "Nc6", "Bc4", "Bc5"]) board.move(san);
  const facts = plans(board.fen(), "es").join(" ");
  expect(facts).toContain("O-O");
  expect(facts).toContain("d4");
  board.move("d4");
  board.move("Bb4+");
  expect(plans(board.fen(), "en")[0]).toContain("check");
});
it("uses the actual side's latest decision and proves a possible mate in one", () => {
  const moves = ["f3", "e5", "g4"];
  expect(practicalFeedback(DEFAULT_POSITION, moves, "w", "es")).toMatchObject({
    count: 2,
    san: "g4",
    reply: "Qh4#",
  });
  expect(practicalFeedback(DEFAULT_POSITION, moves, "b", "es")).toMatchObject({ count: 1, san: "e5" });
});
