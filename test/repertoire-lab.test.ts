import { it, expect } from "vitest";
import { parseOne } from "../src/domain/pgn";
import { makeLine, replay } from "../src/domain/repertoire";
import { reports, review, personalDrills } from "../src/domain/learning";
import { positionKey } from "../src/domain/eco";
import { identify, through } from "../src/infrastructure/eco";
import { preparation, recommend, prefixTree, addReply } from "../src/domain/repertoire-lab";

const white = makeLine("Advance", "w", ["e4", "c6", "d4", "d5", "e5"]);
const alternate = makeLine("Develop", "w", ["e4", "c6", "d4", "d5", "Nc3"]);
const black = makeLine("Defend", "b", [...white.moves, "Bf5"]);
const games = [
  parseOne("1. e4 c6 2. d4 d5 3. e5 Bf5 4. Nf3 e6 5. Bd3 1-0", "w"),
  parseOne("1. e4 c6 2. d4 d5 3. Nc3 1/2-1/2", "w"),
  parseOne("1. d4 d5 2. e4 c6 3. e5 Bf5 4. Nf3 0-1", "b"),
  parseOne("1. e4 c6 2. d4 d5 3. e5 Bf5 4. h4 0-1", "w"),
].map((game, i) => ({ ...game, date: Date.UTC(2026, 0, i + 1) }));
const lines = [white, alternate, black];
const rows = reports(games, {}, lines, identify);

it("counts only the first uncovered reply per game and accepts multiple saved responses", () => {
  const a = preparation([...rows, rows[0]], lines);
  expect(a.games).toBe(4);
  expect(a.total).toBe(15);
  expect(a.prepared).toBe(10);
  expect(a.adherent).toBe(10);
  expect(a.gaps[0]).toMatchObject({
    move: "Bf5",
    ply: 6,
    count: 2,
    side: "w",
    last: games[3].date,
    wins: 1,
    losses: 1,
    draws: 0,
  });
  expect(a.gaps.find((g) => g.move === "e6")).toBeUndefined();
  expect(a.deviations).toHaveLength(0);
  expect(a.transpositions.some((t) => t.game.id === games[2].id && t.ply === 5)).toBe(true);
});

it("does not assume a memory lapse from a deviation in an unreviewed game", () => {
  const uncovered = preparation([rows[1]], [white]);
  expect(uncovered.gaps).toHaveLength(0);
  expect(uncovered.deviations[0]).toMatchObject({
    ply: 4,
    played: "Nc3",
    replies: ["e5"],
    mistake: false,
    failed: false,
  });
  const decision = personalDrills(white).at(-1);
  if (!decision) throw Error("missing fixture");
  const study = review({ memory: {}, history: [] }, decision, false, false, Date.UTC(2026, 0, 1));
  expect(preparation([rows[1]], [white], study).deviations[0].failed).toBe(true);
});

it("adds only the chosen reply from the actual game and never overwrites a saved branch", () => {
  const additions = addReply(lines, games[0], 6, "Nf3", "Short castle");
  expect(lines.length).toBe(3);
  expect(additions).toHaveLength(4);
  expect(additions[3].moves).toEqual(games[0].moves.slice(0, 7));
  expect(addReply(additions, games[0], 6, "Nf3", "Already there")).toHaveLength(4);
  expect(() => addReply(lines, games[0], 5, "Bf5", "Wrong side")).toThrow();
  expect(() => addReply(lines, games[0], 6, "Qh7", "Illegal")).toThrow();
  const updated = preparation([rows[0]], additions);
  expect(updated.gaps[0].move).toBe("e6");
});

it("retains exact move orders while marking equivalent positions", () => {
  const other = makeLine("Alternative", "w", ["d4", "d5", "e4", "c6", "e5"]);
  const tree = prefixTree([white, other], "w");
  expect(tree.children.size).toBe(2);
  let n = tree;
  for (const move of white.moves) n = n.children.get(move) ?? tree;
  expect(n.transposed).toBe(true);
  expect(n.key).toBe(positionKey(replay(other.moves)[5].fen));
});

it("recommends legal catalog options without modifying the user's repertoire", () => {
  const data = preparation(rows, []);
  expect(data.prepared).toBe(0);
  const gap = data.gaps.find((g) => g.move === "c6");
  if (!gap) throw Error("missing fixture");
  const choices = recommend(gap, through(gap.fen), 1200, lines);
  expect(choices.length).toBeGreaterThan(0);
  for (const choice of choices) {
    const index = choice.line.keys.indexOf(positionKey(gap.fen));
    expect(choice.line.moves[index]).toBe(choice.san);
    expect(choice.line.warnings[index]).toBeFalsy();
  }
});
