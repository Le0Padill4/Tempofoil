import { expect, test } from "vitest";
import { Chess } from "chess.js";
import { selectReply, transcript } from "../src/application/simulation";
import { gameSchema } from "../src/domain/game";
const fen = new Chess().fen();
test("weighted replies filter illegal moves and prefer the real opponent over samples", () => {
  const options = ["Na9", "e4", "e4", "d4"];
  expect(selectReply(fen, "human", options, [["Nf3", 700]], [], () => 0.65)).toEqual({
    san: "e4",
    count: 2,
    total: 3,
    source: "observed",
  });
  expect(selectReply(fen, "human", options, [], [], () => 0.67)?.san).toBe("d4");
  expect(selectReply(fen, "human", ["Qh8"], [["d4", 56]], [])?.source).toBe("sample");
  expect(selectReply(fen, "engine", options, [], [])).toBeUndefined();
  expect(selectReply(fen, "book", options, [], [])).toBeUndefined();
});
test("ending a drill never invents results, even for an arbitrary black-to-move start", () => {
  const start = new Chess().move("e4").after;
  const game = transcript(start, ["c6", "d4", "d5", "e5"], "b", "es", 15, false);
  expect(game.result).toBe("*");
  const replay = new Chess();
  replay.loadPgn(game.pgn);
  expect(replay.history()).toEqual(game.moves);
  expect(replay.getHeaders().FEN).toBe(start);
  expect(gameSchema.safeParse(game).success).toBe(false);
  const mate = transcript(fen, ["f3", "e5", "g4", "Qh4#"], "w", "es", 0, false);
  expect(mate.result).toBe("0-1");
  expect(gameSchema.safeParse(mate).success).toBe(false);
  expect(
    transcript(fen, ["Nf3", "Nf6", "Ng1", "Ng8", "Nf3", "Nf6", "Ng1", "Ng8"], "w", "es", 0, false).result,
  ).toBe("1/2-1/2");
});
