import { Chess, type Square } from "chess.js";
import { expect, test } from "vitest";
import { whiteReason } from "../src/domain/whiteReason";
import { atlas, exact } from "../src/infrastructure/eco";
import { whitePlans } from "../src/application/whiteCurriculum";

function explain(prefix: string) {
  const moves = prefix.split(" ");
  const row = exact(moves)[0];
  if (!row) throw new Error(`No catalog row for ${prefix}`);
  return whiteReason(row, moves.length - 1, "es", 1200);
}

test("Attacking arrows and explanations distinguish Italian development, Spanish pressure and genuine pins", () => {
  const position = "e4 e5 Nf3 Nc6 ";
  expect(explain(`${position}Bc4`)).toMatchObject({
    why: expect.stringMatching(/f7.*d5.*e6/),
    arrows: ["c4f7"],
  });
  expect(explain(`${position}Bb5`)).toMatchObject({
    why: expect.stringMatching(/caballo de c6.*e5/),
    arrows: ["b5c6"],
  });
  expect(explain("d4 Nf6 c4 e6 Nc3 Bb4").why).toMatch(/clava.*c3.*rey de e1/);
  expect(explain("d4 d5 c4 e6 Nc3 Nf6 Bg5").why).toMatch(/clava.*f6.*dama de d8/);
});

test.each([
  ["c4 c5 Nc3", /caballo.*peón de c4.*d5/],
  ["b4", /c5.*b2.*sin defensa/],
  ["d4 d5 c4", /d5.*e4/],
  ["d4 d5 c4 dxc4", /d5.*e4/],
  ["e4 e5 f4 exf4 Nf3", /h4.*e1/],
  ["e4 e6 d4 d5 e5 c5", /d4.*e5.*base/],
  ["e4 c5 Nf3 d6 d4 cxd4", /negras.*central.*columna c/],
  ["e4 c6 d4 d5", /e4.*d5.*dama/],
  ["e4 d5 exd5 Qxd5", /dama.*caballo de b1.*amenaza/],
  ["d4 Nf6 c4 g6 Nc3 Bg7", /gran diagonal.*f6/],
])("Explains the strategic effect of %s in White's course", (moves, expected) => {
  expect(explain(moves).why).toMatch(expected);
});

test("Black remains the opponent. Warning text distinguishes a mistake from the mating reply", () => {
  expect(explain("e4 e5").why).toMatch(/Las negras.*d4/);
  expect(explain("e4 f5").why).toMatch(/negras.*Stockfish/);
  expect(explain("g4").why).toContain("Stockfish");
  const error = explain("f3 e5 g4");
  expect(error.why).toContain("permite mate");
  expect(error.why).not.toMatch(/h4/);
  expect(explain("f3 e5 g4 Qh4#").why).toMatch(/h4.*mate/);
});

test("All first moves and every editorial line have bilingual reasons with consistent, board-backed visual cues", () => {
  const chosen = new Set(Object.values(whitePlans).map(([id]) => id));
  const sample = atlas.filter((line) => chosen.has(line.id) || line.moves.length === 1);
  expect(new Set(sample.map((line) => line.family))).toEqual(new Set(atlas.map((line) => line.family)));
  expect(new Set(sample.map((line) => line.moves[0]))).toEqual(new Set(atlas.map((line) => line.moves[0])));
  for (const line of sample) {
    for (const [i, move] of line.uci.entries()) {
      const es = whiteReason(line, i, "es", 1200);
      const en = whiteReason(line, i, "en", 1200);
      expect(es.why).not.toEqual(en.why);
      expect(es.why + en.why).not.toMatch(/undefined|NaN|null/);
      expect(es.marks.length).toBeGreaterThan(0);
      expect(es.marks.every((s) => /^[a-h][1-8]$/.test(s))).toBe(true);
      expect(en.marks).toEqual(es.marks);
      expect(en.arrows).toEqual(es.arrows);
      for (const arrow of es.arrows ?? []) {
        const board = new Chess(line.fens[i + 1]);
        const from = arrow.slice(0, 2);
        const target = arrow.slice(2) as Square;
        expect(from).toBe(move.slice(2, 4));
        expect(board.get(target)?.color).toBe(board.turn());
        expect(board.attackers(target, board.turn() === "w" ? "b" : "w")).toContain(from);
      }
    }
  }
});
