import { expect, test } from "vitest";
import {
  makeLine,
  indexBranch,
  importBranches,
  exportBranches,
  extend,
  replay,
  mergeBranches,
  annotate,
  type BranchGraph,
} from "../src/domain/repertoire";
import { positionKey } from "../src/domain/eco";
import { copyCollection, togglePosition } from "../src/application/collections";
import { migrate, initial } from "../src/application/profile";

test("both Caro-Kann orders and separate annotations survive PGN, backup, duplication and merge", () => {
  const originals = [
    ["e4", "c6", "d4", "d5", "e5"],
    ["d4", "d5", "e4", "c6", "e5"],
  ].map((moves, i) => {
    const l = annotate(makeLine("Orden " + i, "w", moves), { note: "orden " + i, ply: 4, arrows: ["e4e5"] });
    return togglePosition(togglePosition(l, "stars", 5), "preferred", 4);
  });
  const book = copyCollection(originals, "Torneo de verano");
  const imported = importBranches(exportBranches(book), "b", "Test");
  const graph: BranchGraph = new Map();
  for (const [i, l] of imported.entries()) {
    expect({ ...l, id: book[i].id }).toEqual(book[i]);
    indexBranch(graph, l);
  }
  const key = positionKey(replay(originals[0].moves)[5].fen);
  expect(graph.get(key)?.map((r) => r.line.name)).toEqual(["Orden 0", "Orden 1"]);
  const lines = mergeBranches(originals, imported);
  expect(mergeBranches(lines, imported)).toHaveLength(4);
  expect(migrate({ ...initial("es"), lines }).lines).toEqual(lines);
  expect(extend(book[1], 2, "c4").stars).toEqual([]);
});
test("repeated positions have distinct route offsets, invalid favorites rejected", () => {
  const loop = makeLine("Loop", "b", ["Nf3", "Nf6", "Ng1", "Ng8", "Nf3"]);
  const graph: BranchGraph = new Map();
  indexBranch(graph, loop);
  expect(graph.get(positionKey(replay([])[0].fen))?.map((r) => r.ply)).toEqual([0, 4]);
  expect(() => importBranches('[StudyStars "500"]\n\n1. e4 *', "w", "Bad")).toThrow();
});
