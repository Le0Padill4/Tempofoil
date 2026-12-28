import { expect, test } from "vitest";
import { Chess } from "chess.js";
import { batches, comparisons, example, strategicNote } from "../src/domain/position-comparisons";
import { positionKey } from "../src/domain/eco";
import { teachingIdea } from "../src/domain/coach-ideas";

test("the two authored batches cover the eight distinct comparison pairs", () => {
  expect(new Set(batches.map((b) => b.id)).size).toBe(batches.length);
  expect(new Set(comparisons.map((c) => c.id)).size).toBeGreaterThanOrEqual(8);
  expect(comparisons.map((c) => c.id)).toEqual(
    expect.arrayContaining(["italian-spanish", "caro", "sicilian", "queens-gambit"]),
  );
});
test.each(comparisons)(
  "both plans in $id diverge at the same position and include a real pawn contact",
  (pair) => {
    const [a, b] = pair.branches.map((branch) => {
      const entry = example(pair, branch);
      for (const key of ["name", "plan", "idea", "goal", "breakIdea"] as const) {
        expect(branch[key].es).not.toBe(branch[key].en);
        expect(branch[key].es.trim()).toBeTruthy();
        expect(branch[key].en.trim()).toBeTruthy();
      }
      expect(branch.goal.es + branch.goal.en).not.toMatch(/[a-h][1-8]/);
      const { strike } = entry;
      const board = new Chess(strike.after);
      expect(board.attackers(branch.target, strike.color)).toContain(strike.to);
      expect(board.get(branch.target)).toEqual({ color: board.turn(), type: "p" });
      expect(strategicNote(strike.before, strike.san)).toBe(branch);
      expect(teachingIdea(strike)).toBeTruthy();
      for (const m of entry.path)
        expect(new Chess(m.before).move(m.san, { strict: true }).after).toBe(m.after);
      return entry;
    });
    expect(a.start).toBe(b.start);
    expect(a.path[0].lan).not.toBe(b.path[0].lan);
    expect(positionKey(a.preview)).not.toBe(positionKey(b.preview));
  },
);
