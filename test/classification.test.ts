import { Chess } from "chess.js";
import { test, expect } from "vitest";
import {
  comparisonScores,
  equivalent,
  expectedLoss,
  expectedScore,
  ordinary,
  outcomeNote,
} from "../src/domain/classification";
import { assess, terminal, type Evaluation, type Score } from "../src/domain/analysis";
import { compareIterations } from "../src/domain/review-search";
import { immediateContrast } from "../src/domain/review-facts";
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

test("a terminal draw stays at 50 and keeps the engine scale of the comparison", () => {
  const draw = terminal(new Chess("7k/5K2/6Q1/8/8/8/8/8 b - - 0 1"));
  if (!draw) throw Error("Expected stalemate");
  const winning: Score = { cp: 130, wdl: [780, 200, 20] };
  expect(comparisonScores(winning, draw, "w")).toEqual({ best: 0.88, played: 0.5 });
  expect(expectedLoss(winning, draw, "w")).toBe(0.38);
  expect(comparisonScores(winning, { cp: 130 }, "b").played).toEqual(
    comparisonScores(winning, { cp: 130 }, "b").best,
  );
});

test("an exchange still in progress is not evidence of missed material", () => {
  const fen = "3qk3/8/8/3p4/8/8/8/3QK3 w - - 0 1";
  const move = new Chess(fen).move("Kf2");
  const pv = ["Qe2+", "Qe7", "Qxe7+"];
  const board = new Chess(fen);
  for (const san of pv) board.move(san, { strict: true });
  expect(board.moves()).toContain("Kxe7");
  const root: Evaluation = { cp: 700, depth: 18, lines: [{ cp: 700, san: pv[0], uci: "d1e2", pv }] };
  expect(assess(move, 1, root, { cp: 0 }, false, { checked: true }).classification).toBe("blunder");
});

test("a newly isolated top line needs corroboration even if both evaluations give the move zero loss", () => {
  const best = { cp: 0, san: "e4", uci: "e2e4", pv: ["e4"] };
  const sample = (cp: number) => ({
    root: { depth: 18, cp: 0, lines: [best, { cp, san: "d4", uci: "d2d4", pv: ["d4"] }] },
    played: best,
  });
  expect(compareIterations(sample(-3), sample(-200), "w")).toEqual({
    stability: "changed",
    uncertain: false,
  });
  expect(compareIterations(sample(-3), sample(-4), "w")).toEqual({
    stability: "consistent",
    uncertain: false,
  });
  // The quick pass may have one PV plus a separate score for the played move.
  const quick = sample(0);
  quick.root.lines.shift();
  expect(compareIterations(quick, sample(-200), "w")).toEqual({
    stability: "changed",
    uncertain: false,
  });
});

test("a substantial change across each loss threshold is symmetric for both players", () => {
  for (const color of ["w", "b"] as const) {
    const sample = (points: number) => {
      const losses = points * 20;
      const wdl: [number, number, number] =
        color === "w" ? [0, 1000 - losses, losses] : [losses, 1000 - losses, 0];
      const root: Evaluation = { cp: 0, depth: 14, lines: [], wdl: [0, 1000, 0] };
      return { root, played: { cp: 0, wdl } };
    };
    const compare = (a: number, b: number) => compareIterations(sample(a), sample(b), color);
    expect(compare(4, 6)).toEqual({ stability: "consistent", uncertain: false });
    expect(compare(2, 5)).toEqual({ stability: "changed", uncertain: true });
    expect(compare(12, 7)).toEqual({ stability: "changed", uncertain: true });
    expect(compare(12, 20)).toEqual({ stability: "changed", uncertain: false });
  }
});

test("the reply preview proves mate on the played board and checks that the alternative prevents it", () => {
  const board = new Chess();
  board.move("f3");
  board.move("e5");
  const play = board.move("g4");
  const root: Evaluation = {
    cp: -60,
    depth: 16,
    lines: [{ cp: -60, san: "e4", uci: "e2e4", pv: ["e4"] }],
  };
  const move = assess(play, 3, root, { cp: -10000, mate: -1 }, false, { checked: true });
  const proof = immediateContrast(move, root);
  expect(proof?.reply.san).toBe("Qh4#");
  expect(proof?.question.es).not.toContain("Qh4");
  expect(proof?.solution.es).toContain("e4");
  expect(new Chess(proof?.reply.after).isCheckmate()).toBe(true);
  expect(immediateContrast({ ...move, uci: "g2g3" }, root)).toBeUndefined();
});

test("a short PV can still prove an immediate hanging piece without mislabelling a trade", () => {
  const board = new Chess();
  for (const san of "e4 e5 Nf3 Nc6 Bc4 Bc5 c3 Nf6 d4 exd4 cxd4 Bb4+ Bd2 Bxd2+ Nbxd2 d5 exd5 Nxd5 O-O O-O Re1 Be6 Ne4 h6 Nc5 Bc8 Ne5 Nxe5 dxe5 c6".split(
    " ",
  ))
    board.move(san);
  const play = board.move("Qg4");
  const root: Evaluation = { cp: 61, depth: 18, lines: [{ cp: 61, san: "Rc1", uci: "a1c1", pv: ["Rc1"] }] };
  const bad = assess(play, 31, root, { cp: -752 }, false, { checked: true });
  const proof = immediateContrast(bad, root);
  expect(proof?.reply.san).toBe("Bxg4");
  expect(proof?.effect.es).toContain("la dama");
  expect(immediateContrast({ ...bad, grade: "uncertain" }, root)).toBeUndefined();
  expect(immediateContrast({ ...bad, playedPV: ["Qg4", "Bf5"] }, root)).toBeUndefined();
  const trade = new Chess("3qk3/8/8/8/8/8/8/3QK3 w - - 0 1").move("Qxd8+");
  const avoid: Evaluation = {
    cp: 200,
    depth: 18,
    lines: [{ cp: 200, san: "Qa4+", uci: "d1a4", pv: ["Qa4+"] }],
  };
  expect(immediateContrast(assess(trade, 1, avoid, { cp: -200 }, false), avoid)).toBeUndefined();
});

test("saturated scores distinguish a slower mate from throwing away the win", () => {
  const move = new Chess().move("d4");
  const root: Evaluation = {
    cp: 10000,
    mate: 3,
    depth: 16,
    lines: [{ cp: 10000, mate: 3, san: "e4", uci: "e2e4", pv: ["e4"] }],
  };
  const slower = assess(move, 1, root, { cp: 10000, mate: 7 }, false);
  expect(slower.loss).toBe(0);
  expect(outcomeNote(slower, root)?.es).toMatch(/mate en 7.*en 3/);
  expect(outcomeNote({ ...slower, grade: "uncertain" }, root)).toBeUndefined();
  expect(outcomeNote(assess(move, 1, root, { cp: 0 }, false), root)).toBeUndefined();
});
