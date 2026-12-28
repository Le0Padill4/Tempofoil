import { Chess } from "chess.js";
import { test, expect } from "vitest";
import { patterns, trustedLines, personalTactics } from "../src/domain/personalTactics";
import { reports } from "../src/domain/learning";
import { parseOne } from "../src/domain/pgn";
import { type Analysis, type Evaluation, ENGINE_VERSION, PRESETS, assess } from "../src/domain/analysis";

const fen = "7k/8/8/5QK1/8/8/8/8 w - - 0 1";
const win: Evaluation = {
  depth: 8,
  cp: 10000,
  mate: 2,
  lines: [
    { cp: 10000, mate: 2, san: "Kg6", uci: "g5g6", pv: ["Kg6", "Kg8", "Qc8#"] },
    { cp: 10000, mate: 3, san: "Kf6", uci: "g5f6", pv: ["Kf6", "Kg8", "Qg6+", "Kh8", "Qg7#"] },
  ],
};
test("verified mates can have distinct lengths, corrupt and undersearched replies are never graded", () => {
  expect(trustedLines(fen, win).map((l) => l.san)).toEqual(["Kg6", "Kf6"]);
  expect(trustedLines(fen, { ...win, depth: 7 })).toEqual([]);
  expect(trustedLines(fen, { ...win, lines: [{ ...win.lines[0], pv: ["Kg6", "Qe1"] }] })).toEqual([]);
  const quiet = win.lines.map((l) => ({ ...l, mate: undefined, cp: 0 }));
  expect(trustedLines(fen, { depth: 11, cp: 0, lines: quiet })).toEqual([]);
});
test("only rechecked mistakes from the current perspective enter the puzzle library", () => {
  const game = parseOne('[FEN "' + fen + '"]\n\n1. Qh7+ Kxh7 1/2-1/2', "w");
  const board = new Chess(fen);
  const m = assess(board.move("Qh7+"), 1, win, { cp: 0 }, false, {
    checked: true,
    playedPV: ["Qh7+", "Kxh7"],
  });
  const draw: Evaluation = { depth: 0, cp: 0, lines: [] };
  const root: Evaluation = { depth: 9, cp: 0, lines: [{ san: "Kxh7", uci: "h8h7", pv: ["Kxh7"], cp: 0 }] };
  const analysis: Analysis = {
    engine: ENGINE_VERSION,
    settings: PRESETS.quick,
    moves: [m, assess(board.move("Kxh7"), 2, root, draw, true)],
    positions: [win, root, draw],
    accuracy: { w: null, b: null },
  };
  const generate = (a: Analysis, source = game) => {
    const analyses = { [source.id]: a };
    const rows = reports([source, source], analyses, [], () => undefined);
    return personalTactics(rows, analyses, []);
  };
  const puzzles = generate(analysis);
  expect(puzzles).toHaveLength(1);
  expect(puzzles[0].tags).toEqual(expect.arrayContaining(["mate", "miss", "blunder", "ending", "loose"]));
  expect(generate(analysis, { ...game, color: "b" })).toEqual([]);
  expect(generate(analysis, { ...game, provider: "demo" })).toEqual([]);
  expect(generate({ ...analysis, moves: [{ ...m, checked: false }, analysis.moves[1]] })).toEqual([]);
});
test("legal lines identify a fork, absolute pin, skewer, discovery, pawn break and exchange", () => {
  const play = (position: string, moves: string[]) => {
    const b = new Chess(position);
    return moves.map((m) => b.move(m));
  };
  const features = (position: string, m: string) => patterns(play(position, [m]), []);
  expect(features("1r3k2/8/8/2N5/8/8/8/4K3 w - - 0 1", "Nd7+")).toContain("fork");
  expect(features("4k3/8/4n3/8/8/8/8/R5K1 w - - 0 1", "Re1")).toContain("pin");
  expect(features("4q3/8/4k3/8/8/8/8/R5K1 w - - 0 1", "Re1+")).toContain("skewer");
  expect(features("4k3/8/8/8/8/4N3/8/4R1K1 w - - 0 1", "Ng4+")).toContain("discovery");
  expect(features("4k3/8/8/3p4/8/8/4P3/4K3 w - - 0 1", "e4")).toContain("break");
  const exchange = "3rk3/8/8/3p4/8/8/8/3Q2K1 w - - 0 1";
  expect(patterns(play(exchange, ["Qe2+"]), play(exchange, ["Qxd5", "Rxd5"]))).toContain("exchange");
});
