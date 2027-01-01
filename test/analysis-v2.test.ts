import { Chess } from "chess.js";
import { expect, test, vi } from "vitest";
import { initial, migrate } from "../src/application/profile";
import { commitResult, queueFor } from "../src/application/batch";
import { parseOne } from "../src/domain/pgn";
import {
  type Analysis,
  type Evaluation,
  type Line,
  ENGINE_VERSION,
  CLASSIFIER_VERSION,
  PRESETS,
  accuracy,
  assess,
  strongerReport,
  analysisSchema,
} from "../src/domain/analysis";
import { classificationReason, verifiedLine } from "../src/domain/classification";
import { insufficientIndices, mergeAnalysis, summarizeAnalysis } from "../src/domain/review-merge";
import { Engine } from "../src/infrastructure/engine";
import {
  saveReview,
  pausedReview,
  removeReview,
  recoverReview,
} from "../src/infrastructure/review-checkpoint";

const game = parseOne("1. e4 e5 1/2-1/2", "w");
function fixture(depths: number[], secondLoss = false) {
  const board = new Chess(game.fen);
  const positions: Evaluation[] = [];
  const moves = game.moves.map((san, i) => {
    const fen = board.fen();
    const m = board.move(san, { strict: true });
    const other = i === 0 ? "d4" : "c5";
    const order = secondLoss && i === 1 ? [other, san] : [san, other];
    const lines: Line[] = order.map((s, j) => ({
      san: s,
      uci: new Chess(fen).move(s, { strict: true }).lan,
      pv: [s],
      cp: secondLoss && i === 1 && j === 1 ? 300 : 0,
    }));
    const root = { lines, depth: depths[i], cp: 0 };
    positions.push(root);
    const actual = lines.find((l) => l.san === san);
    if (!actual) throw Error("Missing played line");
    return assess(m, i + 1, root, actual, false, { playedPV: [san], checked: true, stability: "consistent" });
  });
  positions.push({ lines: [], depth: 14, cp: 0 });
  return {
    engine: ENGINE_VERSION,
    classifier: CLASSIFIER_VERSION,
    settings: PRESETS.deep,
    moves,
    positions,
    accuracy: { w: 0, b: 0 },
  } satisfies Analysis;
}

test("a deeper second decision survives a shallower first one with its own loss, root and graph", () => {
  const old = fixture([20, 14]),
    next = fixture([18, 18], true);
  expect(strongerReport(old, next)).toBe(true);
  const combined = mergeAnalysis(old, next, game);
  if (!combined) throw Error("Missing merge");
  expect(combined.moves.map((m) => m.depth)).toEqual([20, 18]);
  expect(combined.positions[0]).toBe(old.positions[0]);
  expect(combined.positions[1]).toBe(next.positions[1]);
  expect(combined.moves[1]).toMatchObject({ best: "c5", classification: "blunder", color: "b", cpLoss: 300 });
  expect(combined.accuracy).toEqual({ w: 100, b: accuracy(combined.moves, "b") });
  expect(combined.pipeline).toEqual({ version: 1, stage: "verified", critical: [1], verified: [1] });
  expect(analysisSchema.safeParse(combined).success).toBe(true);
  expect(mergeAnalysis(combined, fixture([6, 6]), game)).toBeUndefined();
  const p = { ...initial("es"), games: [game], batch: queueFor([game]), analyses: { [game.id]: old } };
  const profile = migrate({ ...p, ...commitResult(p, game, next, 123) });
  expect(profile.analyses[game.id].moves.map((m) => m.depth)).toEqual([20, 18]);
  expect(profile.analyses[game.id].previousReports?.[0].accuracy).toEqual(old.accuracy);
  expect(profile.study.history).toEqual([]);
});

test("a focused improvement cannot demote an existing standard pass because of an unrelated shallow move", () => {
  const previous = summarizeAnalysis(fixture([11, 14]), "standard");
  const deeper = fixture([11, 18]);
  const updated = summarizeAnalysis({ ...previous, moves: deeper.moves, positions: deeper.positions });
  expect(updated.pipeline?.stage).toBe("standard");
  expect(mergeAnalysis(previous, updated, game)?.pipeline?.stage).toBe("standard");
});

test("mixed roots, histories, game lengths, engines and stale move order are rejected", () => {
  const old = fixture([20, 14]),
    next = fixture([18, 18]);
  expect(mergeAnalysis(old, next, { ...game, moves: ["d4", "d5"] })).toBeUndefined();
  expect(mergeAnalysis(old, next, { ...game, moves: ["e4"] })).toBeUndefined();
  expect(mergeAnalysis(old, { ...next, engine: "untrusted" } as unknown as Analysis, game)).toBeUndefined();
  const corrupted = structuredClone(next);
  corrupted.positions[1].cp = 90;
  expect(mergeAnalysis(old, corrupted, game)).toBeUndefined();
  corrupted.positions[1].cp = 0;
  corrupted.moves[1].fen = game.fen;
  expect(mergeAnalysis(old, corrupted, game)).toBeUndefined();
  expect(mergeAnalysis(undefined, corrupted, game)).toBeUndefined();
});

test("a focused upgrade can finish the pipeline and only deficient decisions are retried", async () => {
  const partial = summarizeAnalysis(fixture([20, 14], true), "finished");
  expect(partial.pipeline?.stage).toBe("insufficient");
  expect(insufficientIndices(partial)).toEqual([1]);
  const next = fixture([18, 18], true);
  const row = { root: next.positions[1], assessment: next.moves[1] };
  const engine = new Engine(() => {
    throw Error("Unexpected search");
  });
  const sequence: number[] = [];
  try {
    const saved = await engine.refine(
      game.fen,
      game.moves,
      partial,
      (_n, _total, _root, index) => {
        if (index !== undefined) sequence.push(index);
      },
      new AbortController().signal,
      new Map([[1, row]]),
    );
    expect(sequence).toEqual([1]);
    expect(saved.positions[0]).toBe(partial.positions[0]);
    expect(saved.pipeline?.stage).toBe("verified");
    expect(insufficientIndices(saved)).toEqual([]);
    expect(mergeAnalysis(partial, saved, game)?.pipeline?.stage).toBe("verified");
  } finally {
    engine.dispose();
  }
});

test("depth ties prefer stable evidence, preserve mate distance and explain the mover's loss", () => {
  const old = fixture([20, 14]),
    newer = fixture([20, 18], true);
  newer.moves[0].stability = "changed";
  const mate = { cp: 10000, mate: 3 };
  Object.assign(old.positions[0], mate);
  Object.assign(old.positions[0].lines[0], mate);
  old.moves[0].played = mate;
  const report = mergeAnalysis(old, newer, game);
  expect(report?.positions[0]).toMatchObject(mate);
  expect(report?.moves[0].stability).toBe("consistent");
  expect(classificationReason(newer.moves[1], newer.positions[1]).es).toContain("D18");
  const board = new Chess();
  for (const san of ["f3", "e5", "g4"]) board.move(san);
  expect(verifiedLine(board.fen(), ["Qh4#", "h3"]).map((m) => m.san)).toEqual(["Qh4#"]);
  expect(verifiedLine(board.fen(), ["Qh9"])).toEqual([]);
});

test("corrupt, stale, cross-game and temporary snapshots never replace valid work", async () => {
  const report = fixture([20, 14]);
  const map = new Map([[0, { assessment: report.moves[0], root: report.positions[0] }]]);
  let value = "";
  vi.stubGlobal("sessionStorage", {
    setItem: (_k: string, v: string) => {
      value = v;
    },
    getItem: () => value,
    removeItem: () => {
      value = "";
    },
  });
  try {
    await saveReview({ ...game, provider: "demo" }, PRESETS.deep, map);
    expect(value).toBe("");
    await saveReview(game, PRESETS.deep, map);
    const json = JSON.parse(value);
    expect(pausedReview(game)?.completed.size).toBe(1);
    expect(pausedReview(game)?.purpose).toBe("game");
    value = JSON.stringify({ ...json, purpose: undefined, retryLimited: true });
    expect(pausedReview(game)?.purpose).toBe("limited");
    await saveReview(game, PRESETS.standard, map, undefined, "rating");
    expect(pausedReview(game)?.purpose).toBe("rating");
    value = JSON.stringify({ ...json, purpose: "unknown" });
    expect(pausedReview(game)).toBeUndefined();
    value = JSON.stringify(json);
    expect(pausedReview({ ...game, id: "other" })).toBeUndefined();
    value = JSON.stringify({ ...json, at: 0 });
    expect(pausedReview(game)).toBeUndefined();
    json.rows[0].root.cp = 500;
    value = JSON.stringify(json);
    expect(pausedReview(game)).toBeUndefined();
    value = "missing";
    expect(pausedReview(game)).toBeUndefined();
    vi.stubGlobal("sessionStorage", {
      setItem: () => {
        throw Error("quota");
      },
      getItem: () => {
        throw Error("disabled");
      },
    });
    await saveReview(game, PRESETS.deep, map);
    expect(pausedReview(game)).toBeUndefined();
    expect(await recoverReview(game)).toBeUndefined();
    await removeReview(game);
    expect(map.size).toBe(1);
  } finally {
    vi.unstubAllGlobals();
  }
});

test("an interrupted deletion cannot resurrect a cancelled review; a later pass still recovers", async () => {
  const report = fixture([20, 14]);
  const rows = new Map([[0, { assessment: report.moves[0], root: report.positions[0] }]]);
  const data = new Map<string, string>();
  const store = {
    setItem: (k: string, v: string) => data.set(k, v),
    getItem: (k: string) => data.get(k) ?? null,
    removeItem: (k: string) => data.delete(k),
  };
  vi.stubGlobal("sessionStorage", store);
  vi.stubGlobal("localStorage", store);
  try {
    await saveReview(game, PRESETS.deep, rows);
    const [slot, interrupted] = [...data.entries()][0];
    expect(pausedReview(game)?.completed.size).toBe(1);
    const cancelling = removeReview(game);
    data.set(slot, interrupted);
    expect(pausedReview(game)).toBeUndefined();
    await cancelling;
    await removeReview({ ...game, id: "different" });
    expect(pausedReview(game)).toBeUndefined();
    await saveReview(game, PRESETS.deep, rows);
    expect(pausedReview(game)?.completed.size).toBe(1);
    data.set(slot, interrupted);
    expect(pausedReview(game)).toBeUndefined();
  } finally {
    vi.unstubAllGlobals();
  }
});
