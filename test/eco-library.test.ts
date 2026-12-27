import { Chess } from "chess.js";
import { test, expect } from "vitest";
import { courses, exerciseKey } from "../src/domain/courses";
import { branchDrills } from "../src/ui/Library";

test("each curriculum branch supplies a distinct legal decision beyond the shared prefix", () => {
  for (const family of new Set(courses.map((line) => line.title.en))) {
    const lines = courses.filter((line) => line.title.en === family);
    const drills = branchDrills(lines);
    expect(
      drills.map((d) => d.line),
      family,
    ).toEqual(lines.map((l) => l.id));
    expect(new Set(drills.map(exerciseKey)).size, family).toBe(lines.length);
    for (const drill of drills) expect(new Chess(drill.fen).moves()).toContain(drill.solutions[0]);
  }
});
