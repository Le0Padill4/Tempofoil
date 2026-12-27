// Component benchmark. Deliberately no UI bundle, telemetry or provider traffic.
import { initial, migrate } from "../src/application/profile";
import { PRESETS } from "../src/domain/analysis";
import { exerciseKey } from "../src/domain/courses";
import { dueList, rank, reports, review, workout } from "../src/domain/learning";
import { identify } from "../src/infrastructure/eco";
import { Engine } from "../src/infrastructure/engine";
import { type ImportResult, mergeGames, parseOne } from "../src/infrastructure/import";
import { localStore } from "../src/infrastructure/storage";

function workerImport(pgn: string): Promise<ImportResult> {
  return new Promise((resolve, reject) => {
    const worker = new Worker(new URL("../src/infrastructure/import.worker.ts", import.meta.url), {
      type: "module",
    });
    worker.onmessage = (e) => {
      worker.terminate();
      if (e.data.error) reject(Error(e.data.error));
      else resolve(e.data.report);
    };
    worker.onerror = (e) => {
      worker.terminate();
      reject(Error(e.message));
    };
    worker.postMessage({ pgn, color: "w" });
  });
}

async function bench() {
  const measure: Record<string, number> = {};
  const sample = async <T>(key: string, run: () => Promise<T> | T) => {
    const start = performance.now();
    const value = await run();
    measure[key] = Math.round(performance.now() - start);
    return value;
  };
  const response = await fetch("/archive.pgn.txt");
  if (!response.ok) throw Error("Missing benchmark corpus");
  const pgn = await response.text();
  measure.bytes = new TextEncoder().encode(pgn).length;
  const report = await sample("parseWorkerMs", () => workerImport(pgn));
  measure.count = report.games.length;
  measure.plies = report.games.reduce((n, g) => n + g.moves.length, 0);
  const merged = await sample("mergeMs", () => mergeGames(report.games, report.games));
  measure.distinct = merged.length;
  const first = await localStore("en"),
    stale = await localStore("en");
  const before = initial("en");
  const now = Date.now();
  const suggestions = await sample("rankMs", () => rank(reports(merged, {}, [], identify), {}, now));
  const items = workout({}, suggestions, 10, now);
  const study = review(before.study, items[0], true, false, now);
  const profile = { ...before, study, games: merged };
  await sample("writeMs", () => first.save(profile));
  let conflict = false;
  try {
    await stale.save(before);
  } catch (e) {
    conflict = e instanceof Error && e.message === "conflict";
  }
  first.close();
  stale.close();
  const after = await sample("reopenMs", () => localStore("es"));
  measure.recovered = after.profile.games.length;
  measure.xp = after.profile.study.history[0]?.xp ?? 0;
  after.close();
  const engine = new Engine();
  let cancelled = false;
  try {
    const game = parseOne("1.f3 e5 2.g4 Qh4# 0-1", "w");
    const run = () => engine.analyze(game.fen, game.moves, PRESETS.quick, () => {});
    const result = await sample("quickMs", run);
    measure.depth = result.moves[2].depth;
    measure.loss = result.moves[2].loss;
    const warm = await sample("cachedMs", run);
    if (JSON.stringify(warm) !== JSON.stringify(result)) throw Error("Non-identical engine cache");
    // Follow an actual WASM finding through source linkage, FSRS and migration.
    const analyses = { [game.id]: result };
    const opportunities = rank(reports([game], analyses, [], identify), {}, now);
    const q = opportunities[0]?.exercise;
    if (q?.kind !== "game" || q.source !== game.id || q.ply !== 2 || q.solutions.includes("g4"))
      throw Error("Invalid generated lesson");
    const missed = review(before.study, q, false, false, now);
    const restored = migrate(
      JSON.parse(JSON.stringify({ ...before, games: [game], analyses, study: missed, saved: [q] })),
    );
    const due = dueList(restored.study.memory, now + 61000);
    if (due.length !== 1 || due[0].source !== game.id) throw Error("Missed position did not return");
    const correct = review(restored.study, due[0], true, false, now + 61000);
    measure.reviewed = correct.memory[exerciseKey(q)].card.reps;
    measure.unique = Object.keys(correct.memory).length;
    measure.retryXP = correct.history[1].xp;
    const controller = new AbortController();
    const pending = engine.analyze(merged[0].fen, merged[0].moves, PRESETS.deep, () => {}, controller.signal);
    await new Promise((resolve) => setTimeout(resolve, 60));
    await sample("abortMs", async () => {
      controller.abort();
      try {
        await pending;
      } catch (e) {
        cancelled = e instanceof DOMException && e.name === "AbortError";
      }
    });
    const restarted = await sample("restartMs", () =>
      engine.position(game.fen, { ...PRESETS.quick, multiPV: 2 }),
    );
    measure.postCancelLines = restarted.lines.length;
  } finally {
    engine.dispose();
  }
  return { measure, conflict, cancelled };
}

const output = document.querySelector("output");
if (output)
  bench()
    .then((result) => {
      output.textContent = JSON.stringify(result);
    })
    .catch((e) => {
      output.textContent = JSON.stringify({ error: String(e) });
    });
