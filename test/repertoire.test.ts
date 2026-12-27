import { Chess } from "chess.js";
import { describe, expect, it } from "vitest";
import { positionKey } from "../src/domain/eco";
import {
  annotate,
  type BranchGraph,
  exportBranches,
  extend,
  importBranches,
  indexBranch,
  lineSchema,
  makeLine,
  maxPgnBytes,
  mergeBranches,
  replay,
  saveBranch,
} from "../src/domain/repertoire";

describe("study graph", () => {
  it("groups legal transpositions and retains route-specific continuations", () => {
    const a = makeLine("A", "b", ["Nf3", "d5", "d4", "Nf6", "c4"]);
    const b = makeLine("B", "b", ["d4", "Nf6", "Nf3", "d5", "Bf4"]);
    const graph: BranchGraph = new Map();
    for (const l of [a, b]) indexBranch(graph, l);
    const key = positionKey(replay(a.moves)[4].fen);
    expect(graph.get(key)?.map(({ line, ply }) => line.moves[ply])).toEqual(["c4", "Bf4"]);
    expect(replay(a.moves).at(-1)?.last).toBe("c2c4");
  });
  it("does not overwrite a branch or move late notes to other positions", () => {
    const a = annotate(makeLine("A", "w", ["e4", "e5"]), { ply: 2, note: "Italian", arrows: ["g1f3"] });
    const next = extend(a, 1, "c5");
    expect(next.id).not.toBe(a.id);
    expect(next.marks).toEqual([]);
    expect(saveBranch([a], next)).toEqual([next, a]);
    expect(a.moves).toEqual(["e4", "e5"]);
    expect(extend(a, 1, "e5")).toBe(a);
  });
  it("detects conflicting versions", () => {
    const a = makeLine("A", "b", ["d4", "d5"]);
    const saved = saveBranch([a], extend(a, 2, "c4"));
    expect(saved[0].version).toBe(2);
    expect(() => saveBranch(saved, a)).toThrow("conflict");
  });
  it("rejects untrusted remote lines with illegal SAN and invalid marks", () => {
    const base = makeLine("A", "b", ["d4", "d5"]);
    for (const moves of [["d4", "d5", "Nd7"], ["--"], ["d4+"], ["d2d4"], []])
      expect(lineSchema.safeParse({ ...base, moves }).success).toBe(false);
    for (const mark of [
      { ply: 3, note: "ok", arrows: [] },
      { ply: 1, note: "bad", arrows: ["d4d4"] },
    ])
      expect(lineSchema.safeParse({ ...base, marks: [mark] }).success).toBe(false);
  });
});

describe("study PGN", () => {
  it("expands recursive sibling variations and allows * only in the editor", () => {
    const pgn = "1.e4 {center} e5 (1...c5 2.Nf3 (2.c3) d6) (1...e6) 2.Nf3! Nc6 $1 3.Bc4 *";
    const lines = importBranches(pgn, "b", "Responses");
    expect(lines.map((l) => l.moves.join(" "))).toEqual([
      "e4 c5 c3",
      "e4 c5 Nf3 d6",
      "e4 e6",
      "e4 e5 Nf3 Nc6 Bc4",
    ]);
    expect(
      lines.every((l) => l.marks[0]?.note === "center" && l.color === "b" && lineSchema.safeParse(l).success),
    ).toBe(true);
    const all = mergeBranches(lines, importBranches(pgn, "b", "Also"));
    expect(all).toEqual(lines);
  });
  it("imports multi-game PGN with arrows and round-trips side and quoted names", () => {
    const lines = importBranches(
      '[Event "X"]\n\n{start}1. d4 d5 {Be ready [%cal Gc2c4,Rg1f3]} *\n1.e4 e5 2.Nf3 Nc6 3.Bb5 a6 4.Ba4 Nf6 5.0-0 1-0',
      "b",
      "Study",
    );
    lines[0].name = 'A "quote" and \\';
    const exported = exportBranches(lines);
    const roundtrip = importBranches(exported, "w", "fallback");
    expect(roundtrip[0].name).toBe(lines[0].name.replaceAll('"', "’"));
    lines[0].name = roundtrip[0].name;
    expect(roundtrip.map((l) => ({ ...l, id: null }))).toEqual(lines.map((l) => ({ ...l, id: null })));
    expect(lines[0].marks[1].arrows).toEqual(["c2c4", "g1f3"]);
    for (const l of lines) {
      const b = new Chess();
      b.loadPgn(exportBranches([l]), { strict: true });
      expect(b.history()).toEqual(l.moves);
    }
  });
  it("constrains notes in exported comments without mutating originals", () => {
    const note = "} *\n[%cal Gg2g4] {";
    const l = annotate(makeLine("line", "w", ["c4"]), { ply: 1, note, arrows: [] });
    const after = importBranches(exportBranches([l]), "w", "A");
    expect(after[0].marks[0].arrows).toEqual([]);
    expect(l.marks[0].note).toBe(note);
  });
  it("rejects malformed, non-standard, illegal and oversized studies atomically", () => {
    for (const pgn of [
      "1.e4 e5 (1...e7)",
      "1.e4 (1.d4",
      "1.e4 ( )",
      "1.e4 )",
      "1.e4 {x",
      "1. --",
      "1.e4 {[%cal Gz1d4]}",
      '[FEN "xyz"]\n1.e4',
      '[Variant "Crazyhouse"]\n1.e4',
      "1.e4 * 1.d2d4 *",
      "a".repeat(maxPgnBytes + 1),
      "1.e4 * ".repeat(201),
      "",
    ]) {
      expect(() => importBranches(pgn, "w", "A")).toThrow();
    }
  });
});
