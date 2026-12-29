import { expect, test } from "vitest";
import { opponentProfile, opponentArchive, frequencyRange } from "../src/application/opponent-profile";
import { parseOne } from "../src/domain/pgn";
import { identify, lookup } from "../src/infrastructure/eco";
import { positionKey } from "../src/domain/eco";
import { Chess } from "chess.js";
const games = [
  "1.e4 c6 2.d4 d5 3.e5 Bf5 0-1",
  "1.d4 d5 2.e4 c6 3.e5 Bf5 1-0",
  "1.e4 e5 2.Nf3 Nc6 3.Bc4 1/2-1/2",
].map((line, i) =>
  parseOne(
    '[White "Player' +
      i +
      '"]\n[Black "Rival"]\n[TimeControl "' +
      (i === 2 ? "180+2" : "600") +
      '"]\n\n' +
      line,
    "b",
  ),
);

test("one opening and result per game, distinct histories and denominators for the opponent's actual decisions", () => {
  const { eligible, controls } = opponentArchive([
    ...games,
    games[0],
    { ...games[0], id: "test", provider: "demo" },
  ]);
  expect(eligible).toHaveLength(3);
  expect(controls).toEqual([
    ["600", 2],
    ["180+2", 1],
  ]);
  const [w, b] = opponentProfile(eligible, new Map(), lookup, identify, Date.now());
  expect(w.sample).toBe(0);
  expect(b.results).toMatchObject({ wins: 1, draws: 1, losses: 1 });
  expect(b.families[0]).toMatchObject({ name: "Caro-Kann Defense", count: 2, wins: 1, draws: 0, losses: 1 });
  const bishop = b.ranked.find((q) => q.san === "Bf5");
  expect(bishop?.routes.size).toBe(2);
  expect(bishop?.opportunities).toBe(2);
  expect(b.ranked.find((q) => q.san === "e5")).toMatchObject({ count: 1, opportunities: 2 });
  for (const q of b.ranked) {
    const board = new Chess();
    for (const move of q.at) board.move(move);
    expect(q.fen).toBe(board.fen());
    board.undo();
    expect(q.opportunities).toBe(b.model.get(positionKey(board.fen()))?.length);
  }
  const facts = JSON.stringify(b.facts());
  expect(facts).not.toMatch(/Rival|Player|pgn|username|White|Black/);
});
test("Wilson ranges stay bounded and reveal uncertainty with a small sample", () => {
  expect(frequencyRange(0, 0)).toBeUndefined();
  expect(frequencyRange(2, 1)).toBeUndefined();
  expect(frequencyRange(0, 1)).toEqual([0, 79]);
  expect(frequencyRange(1, 1)).toEqual([21, 100]);
  expect(frequencyRange(50, 100)).toEqual([40, 60]);
});
