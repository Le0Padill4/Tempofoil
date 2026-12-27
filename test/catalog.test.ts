import { Chess, DEFAULT_POSITION } from "chess.js";
import { expect, test } from "vitest";
import {
  atlas,
  byId,
  continuations,
  exact,
  through,
  totals,
  isBookMove,
  searchCatalog,
} from "../src/infrastructure/eco";
import { lesson, teach, overview } from "../src/domain/education";
import { positionKey } from "../src/domain/eco";

function find(name: string) {
  const line = atlas.find((l) => l.name === name);
  if (!line) throw Error(name);
  return line;
}

test("Distinct source labels, suffixes, both histories and legal position graph", () => {
  expect(atlas.length).toEqual(totals.rows);
  expect(byId.size).toEqual(atlas.length);
  expect(new Set(atlas.map((line) => line.name)).size).toEqual(totals.names);
  const a = find("Caro-Kann Defense: Advance Variation");
  expect(exact(a.moves)).toContain(a);
  const b = new Chess();
  for (const san of ["d4", "d5", "e4", "c6", "e5"]) b.move(san);
  expect(positionKey(b.fen())).toBe(a.keys.at(-1));
  expect(through(b.fen())).toContain(a);
  expect(exact(b.history())).not.toContain(a);
  expect(isBookMove(b.fen(), "Bf5")).toBe(true);
  expect(continuations(DEFAULT_POSITION)).toHaveLength(20);
  expect(searchCatalog("Caro-Kann Variante del avance")).toContain(a);
  expect(overview(a, "es").structure).toContain("d4–e5");
  expect(teach(a, 4, "en")).toContain("f6");
});

test("Record source blunder, train prevention, retain mate on the other side", () => {
  const line = find("Barnes Opening: Fool's Mate");
  expect(line.moves[2]).toBe("g4");
  expect(overview(line, "es").risk).toContain("Qh4#");
  for (const mode of ["guided", "recall", "puzzle"] as const) {
    const last = lesson(line, "w", mode).at(-1);
    expect(last?.fen).toBe(line.fens[2]);
    expect(last?.solutions).not.toContain("g4");
    expect(lesson(line, "b", mode).at(-1)?.solutions).toContain("Qh4#");
  }
});

test("No black answer invented after a one-ply line, no extension after mate", () => {
  const line = find("Amar Opening");
  expect(lesson(line, "b", "puzzle")).toEqual([]);
  expect(lesson(line, "w", "puzzle")).toHaveLength(1);
  const mate = find("Scotch Game: Sea-Cadet Mate");
  expect(lesson(mate, "w", "puzzle", 1900).at(-1)?.solutions).toContain("Nd5#");
  expect(lesson(mate, "b", "guided").at(-1)?.ply).toBe(mate.moves.length - 2);
});

test("Najdorf identifies the b5 restraint and adapts the puzzle length", () => {
  const n = find("Sicilian Defense: Najdorf Variation");
  expect(overview(n, "es").purpose).toContain("b5");
  expect(lesson(n, "b", "puzzle", 600)).toHaveLength(1);
  expect(lesson(n, "b", "puzzle", 1900)).toHaveLength(3);
  expect(new Chess(n.fen).moves()).toContain(n.principal[0]);
});

test("Spanish branches translate generic terms while preserving player names and SAN", () => {
  const untranslated =
    /\b(Opening|Defense|Game|Variation|Trap|Kingside|Queenside|Attack|Countergambit|Gambit|System|Pawns?|Indian|Exchange|Accepted|Declined|Closed|Open|Queen|King|Rook|Knights?|Bishop|Siberian|Beginner|Classical|Reversed|Delayed)\b/i;
  expect(atlas.filter((l) => untranslated.test(l.nameEs)).map((l) => l.nameEs)).toEqual([]);
  expect(atlas.some((l) => l.nameEs.includes("Variante Bernstein cerrada"))).toBe(true);
  expect(atlas.some((l) => l.nameEs.includes("con Defensa Max Lange"))).toBe(true);
  expect(atlas.some((l) => l.nameEs.includes("Invitación al gambito de dama"))).toBe(true);
  expect(atlas.some((l) => l.nameEs.includes("Variante Short"))).toBe(true);
});

test("Blind prompts mask disambiguated SAN and pawn captures", () => {
  const labels = atlas.filter((l) => /\b(?:Nge2|dxc4)\b/.test(l.name));
  expect(labels.length).toBeGreaterThanOrEqual(4);
  for (const line of labels)
    for (const mode of ["recall", "puzzle"] as const)
      for (const q of lesson(line, "w", mode)) expect(q.title).toEqual({ en: line.eco, es: line.eco });
});

test("The Bongcloud warns against giving up castling and named traps reach their defining move", () => {
  const b = find("Bongcloud Attack");
  expect(overview(b, "es").risk).toContain("enroque");
  expect(teach(b, 2, "en")).toContain("castling rights");
  for (const suffix of ["Lasker Trap", "Monticelli Trap"]) {
    const line = atlas.find((l) => l.name.endsWith(suffix));
    if (!line) throw Error(suffix);
    for (const color of ["w", "b"] as const) {
      const decision = lesson(line, color, "puzzle").at(-1);
      expect(decision?.ply).toBeGreaterThanOrEqual(line.moves.length - 2);
    }
  }
});
