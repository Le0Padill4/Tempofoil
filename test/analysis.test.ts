import { Chess } from "chess.js";
import { test, expect } from "vitest";
import { assess, accuracy, classify, lossOf, whiteScore, phaseOf, terminal } from "../src/domain/analysis";

test("a player is charged only for a swing against their side", () => {
  const lead = { cp: 190 };
  const equal = { cp: 0 };
  expect(lossOf(lead, equal, "w")).toBe(lossOf({ cp: -190 }, equal, "b"));
  expect(lossOf(lead, equal, "b")).toBe(0);
  expect(whiteScore("b", "cp", -25)).toEqual({ cp: 25 });
  expect(whiteScore("b", "mate", -3)).toEqual({ cp: 10000, mate: 3 });
  expect(lossOf(whiteScore("w", "mate", 2), whiteScore("w", "mate", 7), "w")).toBe(0);
  expect(lossOf(whiteScore("w", "mate", 2), whiteScore("b", "mate", 7), "w")).toBe(100);
  expect([0, 1, 5, 10, 20].map(classify)).toEqual(["optimal", "sound", "slip", "mistake", "major"]);
});
test("only near-equivalent legal top lines receive credit, forced and shallow scores are excluded", () => {
  const move = new Chess().move("f3");
  const root = {
    cp: 30,
    depth: 12,
    lines: [
      { cp: 30, uci: "e2e4", san: "e4", pv: ["e4"] },
      { cp: 20, uci: "d2d4", san: "d4", pv: ["d4"] },
      { cp: -20, uci: "f2f3", san: "f3", pv: ["f3"] },
    ],
  };
  const lapse = assess(move, 1, root, { cp: -20 }, false);
  expect(lapse.solutions).toEqual(["e4", "d4"]);
  expect(lapse.grade).toBe("slip");
  const forced = assess(move, 1, root, { cp: 30 }, true);
  const shallow = assess(move, 1, { ...root, depth: 4 }, { cp: -20 }, false);
  expect(shallow.solutions).toEqual([]);
  expect(accuracy([forced, shallow], "w")).toBeNull();
  expect(accuracy([lapse, forced, shallow], "w")).toBe(accuracy([lapse], "w"));
  expect(accuracy([lapse], "b")).toBeNull();
});
test("phase heuristic and drawn endings", () => {
  expect(phaseOf(new Chess().fen(), 1)).toBe("opening");
  expect(phaseOf(new Chess().fen(), 24)).toBe("middlegame");
  const fen = "7k/8/8/8/8/8/3K4/8 w - - 0 1";
  expect(phaseOf(fen, 1)).toBe("endgame");
  expect(terminal(new Chess(fen))?.terminal).toBe("insufficient");
  expect(terminal(new Chess("7k/8/8/8/8/8/3K4/R7 w - - 100 92"))?.terminal).toBe("fifty");
});
