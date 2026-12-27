import { Chess } from "chess.js";
import { expect, test } from "vitest";
import { positionKey } from "../src/domain/eco";
import { catalog, lookup, identify } from "../src/infrastructure/eco";

test("legal en passant, side and castling rights differentiate positions, clocks do not", () => {
  const board = new Chess();
  const first = board.fen();
  expect(positionKey(first)).toEqual(positionKey(first.replace("0 1", "4 3")));
  expect(positionKey(first)).not.toEqual(positionKey(first.replace(" KQkq ", " Kk ")));
  expect(positionKey(first)).not.toEqual(positionKey(first.replace(" w ", " b ")));
  board.move("e4");
  expect(positionKey(board.fen())).toEqual(positionKey(board.fen().replace(" - ", " e3 ")));
  for (const move of ["a6", "e5", "d5"]) board.move(move);
  expect(positionKey(board.fen())).not.toEqual(positionKey(board.fen().replace(" d6 ", " - ")));
});
test("CC0 catalog has one reliable match per unique key, known transpositions and deepest history", () => {
  expect(new Set(catalog.map((row) => positionKey(row.fen))).size).toBe(3865);
  const board = new Chess();
  const history = ["d4", "e6", "c4", "d5"].map((move) => board.move(move).after);
  const transposed = lookup(board.fen());
  expect(transposed?.family).toBe("Queen's Gambit Declined");
  expect(identify([...history, history[0]])).toEqual(transposed);
  expect(identify([new Chess().fen()])).toBeUndefined();
});
test("reference move generator", () => {
  expect(new Chess().perft(3)).toBe(8902);
});
