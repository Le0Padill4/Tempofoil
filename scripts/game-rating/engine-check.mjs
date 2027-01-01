// A small reproducible implementation check, separate from held-out validation.
// Keep only aggregate results. Local search timeouts can vary across machines.
import { DEFAULT_POSITION } from "chess.js";
import { createServer } from "vite";
import { stockfishWorker } from "../stockfish-worker.mjs";
import { sample, blocks } from "./sample.mjs";
import { predict } from "../../src/domain/rating-quality.ts";
import models from "../../src/domain/strength-coefficients.json" with { type: "json" };

export function comparison(row, report, gameRating) {
  const game = {
    provider: "lichess",
    color: row.side ? "b" : "w",
    fen: DEFAULT_POSITION,
    moves: row.san,
    timeControl: row.control,
    clockCs: row.readings.every((t) => t != null) ? row.readings.map((t) => t * 100) : undefined,
    pgn: "",
  };
  const result = gameRating(game, report);
  if (result.elo === undefined) return { skipped: result.status };
  const model = models[row.speed];
  const reference =
    result.timed && row.timed ? predict(model.timed, row.timed) : predict(model, row.features);
  return {
    archive: Math.abs(reference - row.rating),
    local: Math.abs(result.elo - row.rating),
    drift: Math.abs(reference - result.elo),
    difference: result.elo - reference,
  };
}

export function summarize(rows) {
  const ready = rows.filter((r) => !r.skipped);
  const mean = (key) =>
    ready.length ? Math.round((100 * ready.reduce((sum, r) => sum + r[key], 0)) / ready.length) / 100 : null;
  return {
    total: rows.length,
    estimated: ready.length,
    skipped: Object.fromEntries(
      ["unstable", "pending", "evidence"].map((status) => [
        status,
        rows.filter((r) => r.skipped === status).length,
      ]),
    ),
    archiveMAE: mean("archive"),
    localMAE: mean("local"),
    meanAbsoluteChange: mean("drift"),
    signedChange: mean("difference"),
  };
}

// Compare only the same decisions at a strictly deeper, completed horizon.
// A change of principal move need not imply a change of expected score.
export function searchCounts(manual, report) {
  const moves = report.moves;
  const comparable = moves
    .map((last, i) => ({ first: manual.moves[i], last }))
    .filter(
      ({ first, last }) =>
        first.san === last.san &&
        first.fen === last.fen &&
        first.depth < last.depth &&
        [first, last].every((m) => m.grade !== "forced" && m.grade !== "uncertain"),
    );
  return {
    plies: moves.length,
    atLeast12: moves.filter((m) => m.depth >= 12).length,
    critical: report.pipeline?.critical.length ?? 0,
    verified: report.pipeline?.verified.length ?? 0,
    inconclusive: moves.filter((m) => m.grade === "uncertain").length,
    comparable: comparable.length,
    newBest: comparable.filter(({ first, last }) => first.best !== last.best).length,
    crossedFive: comparable.filter(({ first, last }) => first.loss >= 5 !== last.loss >= 5).length,
  };
}

// The same path as upgrading an earlier manual report in the app: complete
// the standard pass if necessary, then verify the critical decisions.
export async function finish(row, initial, modules) {
  const { Engine, PRESETS, reportStage, mergeAnalysis } = modules;
  const game = { fen: DEFAULT_POSITION, moves: row.san };
  const engine = new Engine(stockfishWorker);
  const signal = new AbortController().signal;
  const progress = () => {};
  try {
    const manual =
      initial ?? (await engine.analyze(game.fen, game.moves, PRESETS.standard, progress, signal));
    let report = manual;
    for (const stage of ["preliminary", "standard"]) {
      if (reportStage(report) !== stage) continue;
      const next = await engine.automatic(game.fen, game.moves, report, progress, signal, new Map());
      report = mergeAnalysis(report, next, game) ?? report;
    }
    return { manual, report };
  } finally {
    engine.dispose();
  }
}

export async function check(run, workers = 1, { block = blocks[9], limit = 60 } = {}) {
  const server = await createServer({
    configFile: false,
    server: { middlewareMode: true, watch: null, hmr: false },
    appType: "custom",
    optimizeDeps: { noDiscovery: true },
  });
  try {
    const { gameRating } = await server.ssrLoadModule("/src/domain/game-rating.ts");
    const { Engine } = await server.ssrLoadModule("/src/infrastructure/engine.ts");
    const { PRESETS, reportStage } = await server.ssrLoadModule("/src/domain/analysis.ts");
    const { mergeAnalysis, summarizeAnalysis } = await server.ssrLoadModule("/src/domain/review-merge.ts");
    const { rows } = await sample(block, limit, true);
    let i = 0;
    const before = [],
      direct = [],
      after = [],
      searches = {};
    async function consume() {
      while (i < rows.length) {
        const index = i++,
          row = rows[index];
        const { manual, report } = await run(row, { Engine, PRESETS, mergeAnalysis, reportStage }, index);
        before.push(comparison(row, manual, gameRating));
        // Same first search, published through the direct Elo action.
        // Individual decisions still have to pass the reliability checks.
        direct.push(comparison(row, summarizeAnalysis(manual, "standard"), gameRating));
        after.push(comparison(row, report, gameRating));
        for (const [name, value] of Object.entries(searchCounts(manual, report)))
          searches[name] = (searches[name] ?? 0) + value;
      }
    }
    await Promise.all(Array.from({ length: workers }, consume));
    console.log({
      initial: summarize(before),
      direct: summarize(direct),
      reviewed: summarize(after),
      searches,
    });
  } finally {
    await server.close();
  }
}

if (import.meta.main) {
  // Short device audit on the calibration month, independent of model selection.
  const subset = process.argv.includes("--short") ? { block: blocks[6], limit: 12 } : undefined;
  await check((row, modules) => finish(row, undefined, modules), 1, subset);
}
