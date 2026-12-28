import { it, expect } from "vitest";
import { batchParser } from "../src/domain/pgn";
it("shared transcripts do not share ownership, mutable moves, result or legal start state", () => {
  const read = batchParser();
  const game = '[White "Player"]\n[Black "Guest"]\n\n1. f3 e5 2. g4 Qh4# 0-1';
  const first = read(game, "w");
  first.moves[0] = "e4";
  const other = read(game, "w", "Guest");
  expect(other.moves[0]).toBe("f3");
  expect(other.color).toBe("b");
  expect(() => read(game.replace("0-1", "1-0"), "w")).toThrow();
  expect(() => read('[FEN "7k/8/8/8/8/8/8/K7 w - - 0 1"]\n' + game, "w")).toThrow();
  expect(() => read(game, "w", "unknown")).toThrow("username");
});
