import { createElement } from "react";
import { test, expect } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { indexBranch, makeLine, replay, type BranchGraph } from "../src/domain/repertoire";
import BranchMap from "../src/ui/BranchMap";

test("map distinguishes transpositions, repeated visits and limits the active window", () => {
  const graph: BranchGraph = new Map();
  const a = makeLine("Primera", "b", ["Nf3", "d5", "d4", "Nf6", "c4"]);
  const b = makeLine("Segunda", "b", ["d4", "Nf6", "Nf3", "d5", "Bf4"]);
  const c = makeLine("Ciclo", "b", ["Nf3", "Nf6", "Ng1", "Ng8"]);
  for (const line of [a, b, c]) indexBranch(graph, line);
  const view = (ply: number) =>
    renderToStaticMarkup(
      createElement(BranchMap, { graph, fen: replay(a.moves)[ply].fen, lang: "es", select: () => {} }),
    );
  const both = view(4);
  expect(both).toContain("Siguiente · c4 · Primera · Cf3 d5 d4 Cf6");
  expect(both).toContain("Siguiente · Af4 · Segunda · d4 Cf6 Cf3 d5");
  const start = view(0);
  expect(start).toContain("Ciclo · Inicio");
  expect(start).toContain("Ciclo · Cf3 Cf6 Cg1 Cg8");
  for (let i = 0; i < 16; i++) indexBranch(graph, makeLine(String(i), "b", ["e4"]));
  expect(view(0).match(/class="branch-route"/g)).toHaveLength(8);
});
