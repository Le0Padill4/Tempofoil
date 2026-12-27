import { it, expect } from "vitest";
import { makeLine } from "../src/domain/repertoire";
import { personalDrills } from "../src/domain/learning";
import { corrections } from "../src/application/repertoireReview";
import { atlas } from "../src/infrastructure/eco";
import { Chess } from "chess.js";

it("does not teach a preventable mate from a manually saved repertoire", () => {
  const items = personalDrills(makeLine("Review", "w", ["f3", "e5", "g4"]));
  const protect = corrections([], {});
  expect(protect(items[0])).toBe(items[0]);
  const alternative = protect(items[1]);
  expect(alternative.solutions).not.toContain("g4");
  expect(items[1].solutions).toEqual(["g4"]);
  expect(alternative.solutions.length).toBeGreaterThan(0);
  for (const san of alternative.solutions) {
    const position = new Chess(alternative.fen);
    position.move(san);
    expect(position.moves().some((m) => m.endsWith("#"))).toBe(false);
  }
});
it("also uses verified catalog corrections on a privately saved source line", () => {
  const line = atlas.find((row) => row.warnings.some(Boolean));
  if (!line) throw Error("Missing catalog warning");
  const ply = line.warnings.findIndex(Boolean);
  const q = personalDrills(makeLine("Study", ply % 2 ? "b" : "w", line.moves)).find((i) => i.ply === ply);
  if (!q) throw Error("Missing source decision");
  expect(corrections(atlas, {})(q).solutions).toEqual([line.warnings[ply]?.[0]]);
  expect(q.solutions).toEqual([line.moves[ply]]);
});
