import { Chess } from "chess.js";
import { test, expect } from "vitest";
import { equivalent, expectedLoss, expectedScore, ordinary } from "../src/domain/classification";
import { assess, type Evaluation, type Score } from "../src/domain/analysis";
import { parseInfo } from "../src/infrastructure/engine";

test("UCI score, distributions and expected points use the mover's perspective", () => {
  const raw = "info depth 9 seldepth 15 multipv 1 score cp 160 wdl 890 100 10 nodes 2000 pv e7e5";
  const white = parseInfo(raw, "w")?.line;
  const black = parseInfo(raw, "b")?.line;
  expect(white?.wdl).toEqual([890, 100, 10]);
  if (!black) throw Error("Missing WDL");
  expect(black.wdl).toEqual([10, 100, 890]);
  expect(expectedScore(black, "b")).toBe(0.94);
  expect(expectedScore(black, "w")).toBe(0.06);
  expect(expectedScore({ cp: 0, wdl: [10, 4, 2] }, "w")).toBe(0.75);
  expect(parseInfo(raw.replace("890", "9999"), "w")?.line.wdl).toBeUndefined();
  expect(expectedScore({ cp: 10000, mate: 1, wdl: [0, 1000, 0] }, "b")).toBe(0);
});

test("ordinary classifications use unrounded fractional expected losses", () => {
  const best: Score = { cp: 0, wdl: [500, 0, 500] };
  const samples = [
    [0, "excellent"],
    [19, "excellent"],
    [20, "good"],
    [49, "good"],
    [50, "inaccuracy"],
    [99, "inaccuracy"],
    [100, "mistake"],
    [199, "mistake"],
    [200, "blunder"],
  ] as const;
  for (const [points, category] of samples) {
    const loss = expectedLoss(best, { cp: -80, wdl: [500 - points, 0, 500 + points] }, "w");
    expect(ordinary(loss, false)).toBe(category);
  }
  expect(ordinary(0, true)).toBe("best");
  expect(equivalent({ cp: 850 }, { cp: 550 }, "w")).toBe(false);
  expect(equivalent({ cp: 10000, mate: 9 }, { cp: 10000, mate: 1 }, "b")).toBe(false);
});

test("a practical fork requires an independently scored defensive gap", () => {
  // Synthetic evaluations isolate the rule. Both branches and both replies are legal.
  const game = new Chess("r3k3/8/8/1N6/8/8/8/4K3 w - - 0 1");
  const m = game.move("Nc7+");
  const root: Evaluation = {
    cp: 0,
    depth: 10,
    lines: [{ cp: 0, wdl: [0, 1000, 0], san: "Nd6+", uci: "b5d6", pv: ["Nd6+"] }],
  };
  const played: Score = { cp: -40, wdl: [0, 920, 80] };
  const defense: Evaluation = {
    cp: -40,
    depth: 10,
    lines: [
      { cp: -40, wdl: [0, 920, 80], san: "Kd7", uci: "e8d7", pv: ["Kd7"] },
      { cp: 130, wdl: [520, 480, 0], san: "Kf7", uci: "e8f7", pv: ["Kf7"] },
    ],
  };
  expect(game.moves()).toEqual(expect.arrayContaining(["Kd7", "Kf7"]));
  expect(assess(m, 1, root, played, false, { checked: true }).classification).toBe("good");
  const tricky = assess(m, 1, root, played, false, { checked: true, defense });
  expect(tricky.classification).toBe("tricky");
  expect(tricky.tactical?.es).toContain("a8");
  expect(tricky.tactical?.es).toContain("e8");
  expect(
    assess(m, 1, root, played, false, { checked: true, defense: { ...defense, depth: 6 } }).classification,
  ).toBe("good");
});

test("book status coexists with a loss, ordinary errors are not all misses", () => {
  const m = new Chess().move("f3");
  const root: Evaluation = {
    cp: 0,
    depth: 10,
    lines: [{ cp: 0, wdl: [0, 1000, 0], san: "e4", uci: "e2e4", pv: ["e4"] }],
  };
  const played: Score = { cp: -130, wdl: [0, 500, 500] };
  const report = assess(m, 1, root, played, false, { checked: true, book: true });
  expect(report).toMatchObject({ classification: "blunder", book: true, cpLoss: 130, loss: 25 });
  const weak = assess(m, 1, root, played, false, { inconclusive: true });
  expect(weak.classification).toBeUndefined();
  expect(weak.solutions).toEqual([]);
});
