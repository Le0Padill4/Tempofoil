import { expect, it } from "vitest";
import { Chess } from "chess.js";
import { atlas, exact, through, lessonLine, totals } from "../src/infrastructure/eco";
import { familyOf, whitePlans } from "../src/application/whiteCurriculum";
import { blackPlans } from "../src/application/blackCurriculum";
import { annotate, consequence } from "../src/domain/dossier-annotation";
import { coachingBand, teachingBands } from "../src/domain/dossier";
import { familyIndex } from "../src/domain/dossier-family";
import { series } from "../src/domain/dossier-editorial";

const { groups, dossierFor } = familyIndex(atlas, {
  family: familyOf,
  through,
  white: whitePlans,
  black: blackPlans,
});
const find = (moves: string) => {
  const match = atlas.find((line) => line.moves.join(" ") === moves);
  if (!match) throw Error(moves);
  return match;
};
it("chooses exactly eight instructional bands without gating a variant", () => {
  for (const [i, band] of teachingBands.entries()) {
    expect(coachingBand(band.min)).toBe(band);
    if (i) expect(coachingBand(band.min - 1)).toBe(teachingBands[i - 1]);
  }
  const piano = exact("e4 e5 Nf3 Nc6 Bc4 Bc5 c3 Nf6 d4 exd4 cxd4".split(" "))[0];
  const notes = teachingBands.map((band) => annotate(piano, 2, "es", band.min));
  expect(new Set(notes.map((a) => a.task)).size).toBe(8);
  expect(notes[0].why).toContain("g1 a f3");
  expect(notes[3].why).toContain("e5");
  expect(notes[3].why).toContain("Cc6");
  expect(notes[3].why).toContain("Ac4");
  expect(notes[3].provenance).toBe("editorial-1.1");
  for (const note of notes) {
    expect(note.choices).toHaveLength(note.band.candidates);
    expect(note.focus.length).toBeLessThanOrEqual(note.band.marks);
    const board = new Chess(piano.fens[3]);
    for (const move of note.sequence) board.move(move, { strict: true });
    expect(note.sequence).toHaveLength(note.band.depth);
  }
});
it("uses all literal source families, including London aliases, with legal course links", () => {
  expect(groups.size).toBe(totals.families);
  expect(series.filter((s) => !s.edition)).toHaveLength(19);
  expect(series.filter((s) => s.edition === "1.4")).toHaveLength(12);
  for (const rows of groups.values()) {
    const d = dossierFor(rows[0], "en", 1200);
    expect(lessonLine(d.white.id)).toBeDefined();
    expect(lessonLine(d.black.id)?.moves.length).toBeGreaterThan(1);
    expect(d.count).toBe(rows.length);
    expect(d.codes).toContain(rows[0].eco);
    expect(d.transition).toBeTruthy();
  }
});
it("distinguishes a historical blunder from a legal alternative and stops at mate", () => {
  const game = find("f3 e5 g4 Qh4#");
  const miss = annotate(game, 2, "en", 1200);
  expect(miss.provenance).toBe("engine-warning");
  expect(miss.sequence).toEqual([]);
  expect(miss.choices[0]).toBe(game.warnings[2]?.[0]);
  expect(miss.effect).toContain("Qh4#");
  const mate = annotate(game, 3, "es", 2000);
  expect(mate.sequence).toEqual([]);
  expect(mate.effect).toContain("mate");
  const ordinary = consequence(new Chess().move("e4"), "en");
  expect(ordinary).not.toMatch(/loses|mistake|blunder/);
});
it("checks related lines against the normalized final board without confusing an extension with a transposition", () => {
  const line = atlas.find((row) =>
    through(row.fen).some((l) => l.keys.indexOf(row.keys.at(-1) ?? "") > 0 && l.moves[0] !== row.moves[0]),
  );
  if (!line) throw Error("missing transposition");
  const d = dossierFor(line, "es", 1200);
  expect(d.transpositions.length).toBeGreaterThan(0);
  for (const other of d.transpositions) {
    const i = other.keys.indexOf(line.keys.at(-1) ?? "");
    expect(i).toBeGreaterThan(0);
    expect(other.moves.slice(0, i)).not.toEqual(line.moves);
  }
});
