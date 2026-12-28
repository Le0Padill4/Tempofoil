import { Chess } from "chess.js";
import { expect, test } from "vitest";
import { reviewFrame } from "../src/application/game-review";
import { gamesAt, theory } from "../src/application/theory";
import { assess } from "../src/domain/analysis";
import { replay } from "../src/domain/courses";
import { notationText } from "../src/domain/notation";
import { parseOne } from "../src/domain/pgn";
import { moveFacts, reviewAdvice } from "../src/domain/review-facts";
import { lookup, continuations } from "../src/infrastructure/eco";

test("review skips the solution on inconclusive evidence", () => {
  const move = new Chess().move("f3");
  const root = { cp: 20, depth: 4, lines: [{ cp: 20, san: "e4", uci: "e2e4", pv: ["e4"] }] };
  const uncertain = assess(move, 1, root, { cp: -70 }, false);
  expect(reviewFrame(uncertain, root, "before")?.fen).toBe(move.before);
  expect(reviewFrame(uncertain, root, "played")?.fen).toBe(move.after);
  expect(reviewFrame(uncertain, root, "solution")).toBeUndefined();
});

test("transposed history uses exact cursor paths and first observed equivalent FEN, with one count per game", () => {
  const a = parseOne("1. e4 c6 2. d4 d5 3. e5 1-0", "w");
  const b = parseOne("1. d4 d5 2. e4 c6 3. e5 0-1", "b");
  const c = parseOne("1. Nf3 Nf6 2. Ng1 Ng8 3. e4 c6 4. d4 d5 5. e5 1-0", "w");
  const history = replay(b.moves);
  expect(gamesAt([a, b, b, c], b.fen, history, "exact")).toEqual([{ game: b, ply: 5 }]);
  expect(gamesAt([a, b, b, c], b.fen, history, "position")).toEqual([
    { game: a, ply: 5 },
    { game: b, ply: 5 },
    { game: c, ply: 9 },
  ]);
  const rec = theory(history, b.fen, { lookup, continuations });
  expect(rec.returnedAt).toBe(4);
  expect(rec.lastBook).toBe(5);
  expect(rec.bookEnd).toBe(3);
  expect(rec.departure?.move.color).toBe("b");
});

test("SAN tokens in prose preserve human words and translate promotion suffixes", () => {
  const words = "Qd1 permite Qxf7#. Nf6, Bxc4 y e8=Q+. Resultado.";
  expect(notationText(words, "en")).toEqual(words);
  expect(notationText(words, "es")).toEqual("Dd1 permite Dxf7#. Cf6, Axc4 y e8=D+. Resultado.");
});
test.each([
  ["n6k/8/8/8/8/8/8/R6K", "Rxa8+", "hanging"],
  ["4k3/8/2n5/8/8/8/8/4KB2", "Bb5", "pin"],
  ["8/3q4/2k5/8/8/8/8/4KB2", "Bb5+", "skewer"],
  ["4q1k1/8/8/8/8/8/4B3/4R2K", "Bd3", "discovery"],
  ["4k3/3n1n2/8/8/8/8/8/3R1R1K", "Rxd7 Kxd7 Rxf7+", "overload"],
  ["6k1/5ppp/8/8/8/8/8/R6K", "Ra8#", "back-rank"],
  ["r3k3/8/8/1N6/8/8/8/4K3", "Nc7+", "fork"],
])("facts require a legal continuation on %s", (pieces, moves, motif) => {
  const fen = pieces + " w - - 0 1";
  expect(moveFacts(fen, moves.split(" ")).map((f) => f.motif)).toContain(motif);
  expect(moveFacts(fen, [...moves.split(" "), "Qz9"])).toEqual([]);
});

test.each([
  ["e4 Nf6", "Qh5", "d4", "queen"],
  ["e4 d5", "exd5", "Nc3", "pawns"],
  ["e4 e5", "a3", "d4", "break"],
  ["e4 e5", "h3", "Nf3", "strategy"],
])("strategy notes for %s %s compare factual board differences", (earlier, san, solution, motif) => {
  const board = new Chess();
  for (const s of earlier.split(" ")) board.move(s);
  const alt = new Chess(board.fen()).move(solution);
  const m = board.move(san);
  // Synthetic estimates isolate motif recognition, not the actual quality of these moves.
  const root = { cp: 25, depth: 9, lines: [{ cp: 25, san: alt.san, uci: alt.lan, pv: [alt.san] }] };
  const result = reviewAdvice(assess(m, 3, root, { cp: -100 }, false), root);
  expect([...(result?.consequences ?? []), ...(result?.better ?? [])].map((f) => f.motif)).toContain(motif);
});
