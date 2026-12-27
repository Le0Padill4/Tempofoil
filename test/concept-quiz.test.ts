import { Chess, type Square } from "chess.js";
import { expect, test } from "vitest";
import { catalogIndex, conceptQuestions, title } from "../src/application/explorer";
import { atlas } from "../src/infrastructure/eco";
const index = catalogIndex(atlas);
const line = atlas.find((l) => l.name === "Sicilian Defense: Najdorf Variation");
if (!line) throw Error("Missing fixture");

test("Recognition can target any option, hides ambiguous labels and retains official move order", () => {
  for (const lang of ["es", "en"] as const) {
    const rounds = Array.from({ length: 18 }, (_, i) => conceptQuestions(index, line, lang, 1200, i)[0]);
    expect(new Set(rounds.map((q) => q.answer)).size).toBe(3);
    expect(new Set(rounds.map((q) => q.choices.indexOf(q.answer))).size).toBe(3);
    for (const q of rounds) {
      expect(q.choices).toHaveLength(3);
      expect(new Set(q.choices).size).toBe(3);
      expect(q.answer).toBe(title(q.line, lang));
      expect(q.explanation).toContain(q.answer);
    }
  }
  expect(conceptQuestions(catalogIndex([line]), line, "es", 1200, 0)).toEqual([]);
  expect(
    conceptQuestions(
      catalogIndex([line, { ...line, id: "alias" }, ...atlas.slice(0, 4)]),
      line,
      "es",
      1200,
      0,
    ),
  ).toEqual([]);
});

test("Control questions have exactly one valid target even in castling and checkmate positions", () => {
  const rows = [
    line,
    ...atlas.filter((l, i) => !(i % 73) || l.moves.at(-1)?.endsWith("#") || l.moves.at(-1) === "O-O"),
  ];
  for (const [i, current] of rows.entries()) {
    const [recognition, control] = conceptQuestions(index, current, i % 2 ? "en" : "es", 1400, i);
    expect(recognition.choices).toContain(recognition.answer);
    const board = new Chess(current.fen);
    const from = current.uci.at(-1)?.slice(2, 4) as Square;
    const unit = board.get(from);
    if (!unit) throw Error(current.id);
    expect(control.choices.filter((sq) => board.attackers(sq as Square, unit.color).includes(from))).toEqual([
      control.answer,
    ]);
    expect(control.arrow).toBe(from + control.answer);
  }
});
