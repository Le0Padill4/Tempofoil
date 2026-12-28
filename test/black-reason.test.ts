import { Chess, type Square } from "chess.js";
import { expect, test } from "vitest";
import { blackReason } from "../src/domain/blackReason";
import { atlas, exact } from "../src/infrastructure/eco";

function explain(prefix: string, lang: "es" | "en" = "es", after = false) {
  const moves = prefix.split(" ");
  const line = exact(moves)[0];
  if (!line) throw new Error(`No catalog line for ${prefix}`);
  return blackReason(line, moves.length - 1, lang, 1200, after);
}

test.each([
  ["e4", /blancas.*d5.*f1/],
  ["d4", /blancas.*e5.*c1.*d1/],
  ["Nf3", /caballo blanco.*e5.*d4/],
  ["b4", /blancas.*b2.*sin defender/],
  ["e4 Nf6", /Atacas.*e4.*tu caballo/],
  ["d4 Nf6", /controlas e4.*peones/],
  ["e4 c6", /Tu peón.*d5.*c8/],
  ["e4 c6 d4 d5 Nd2 dxe4 Nxe4 Bf5", /caballo de e4.*e6.*alfil/],
  ["e4 e6 d4 d5 e5 c5 c3 Nc6 Nf3 Qb6", /b2.*c5.*d4/],
  ["d4 Nf6 c4 g6 Nc3 d5", /g7.*c4.*f6/],
  ["e4 e6", /d5.*f8.*c8/],
  ["e4 e6 d4 d5 e5", /blanco.*f6.*d4/],
  ["e4 c5 Nf3 d6 d4 cxd4", /Cambias.*peón central blanco.*tus torres/],
  ["d4 d5 Nf3 Nf6 Bf4", /e5.*b2.*tu dama/],
  ["d4 d5 c4 dxc4", /Aceptas.*c4.*e4/],
  ["d4 Nf6 c4 e6 Nc3 Bb4", /clava.*c3.*rey de e1/],
  ["e4 e5 Nf3 Nf6 Nxe5 d6", /caballo.*e5.*tu caballo de f6.*e4/],
])("Teaching Black explains %s in the learner’s perspective", (line, text) => {
  expect(explain(line).why).toMatch(text);
});

test("White's attack on f7 changes the explanation of Black's pawn break", () => {
  const italian = "e4 e5 Nf3 Nc6 Bc4";
  expect(explain(italian)).toMatchObject({ arrows: ["c4f7"], why: expect.stringContaining("tu peón de f7") });
  const attack = `${italian} Nf6 Ng5`;
  expect(explain(attack, "en").why).toMatch(/f7 twice.*your king/);
  expect(explain(`${attack} d5`)).toMatchObject({
    arrows: ["d5c4"],
    why: expect.stringMatching(/cortas.*c4.*f7.*e4/),
  });
  expect(explain("d4 d5").why).not.toMatch(/f7/);
});

test("A historical slip distinguishes the player at fault and keeps a mating solution hidden until played", () => {
  expect(explain("g4").why).toContain("Las blancas pierden terreno");
  expect(explain("d4 g5").why).toMatch(/Las negras.*Stockfish prefiere Cf6/);
  expect(explain("d4 g5", "en").why).toMatch(/Black.*Stockfish prefers Nf6/);
  const error = explain("f3 e5 g4");
  expect(error.why).toContain("tienes mate");
  expect(JSON.stringify(error)).not.toContain("h4");
  expect(explain("f3 e5 g4 Qh4#").why).toMatch(/h4.*mate/);
});

test("Every first move and response has bilingual teaching notes and board-backed arrows", () => {
  const seen = new Set<string>();
  for (const line of atlas) {
    for (const [ply, uci] of line.uci.slice(0, 2).entries()) {
      const key = line.uci.slice(0, ply + 1).join(" ");
      if (seen.has(key)) continue;
      seen.add(key);
      for (const after of [false, true]) {
        const es = blackReason(line, ply, "es", 1200, after);
        const en = blackReason(line, ply, "en", 1200, after);
        expect(es.why).not.toEqual(en.why);
        expect(es.why + en.why).not.toMatch(/undefined|NaN|null/);
        expect(es.marks.length).toBeGreaterThan(0);
        expect(es.marks.every((s) => /^[a-h][1-8]$/.test(s))).toBe(true);
        expect(en.marks).toEqual(es.marks);
        expect(en.arrows).toEqual(es.arrows);
        for (const arrow of es.arrows ?? []) {
          const board = new Chess(line.fens[ply + 1]);
          const target = arrow.slice(2) as Square;
          const source = arrow.slice(0, 2);
          expect(source).toBe(uci.slice(2, 4));
          expect(board.get(target)?.color).toBe(board.turn());
          expect(board.attackers(target, board.turn() === "w" ? "b" : "w")).toContain(source);
        }
      }
    }
  }
  expect(explain("e4 c5", "es", true).why).not.toBe(explain("e4 c5").why);
});
