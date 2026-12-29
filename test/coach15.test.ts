import { test, expect } from "vitest";
import { Chess } from "chess.js";
import { positionFacts } from "../src/ui/learning/coach-position";
const before = new Chess();
for (const move of ["e4", "e5", "Bc4", "Nc6", "Qh5", "Nf6"]) before.move(move);
const data = { lang: "es", fen: before.fen(), color: "w", move: "Qd1" } as const;
test("a comparison references legal coordinates only", () => {
  expect(positionFacts(data, "threat").marks).toContain("h5");
  expect(positionFacts(data, "try", "Qxf7#").summary).toMatch(/Dxf7#.*mate/);
  expect(positionFacts(data, "try", "Qxf7#").arrows).toEqual(["h5f7"]);
  expect(positionFacts(data, "try", "Qh1").arrows).toHaveLength(0);
  expect(positionFacts(data, "why").summary).not.toContain("mate");
});
