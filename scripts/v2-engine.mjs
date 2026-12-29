// Run from the project root. Optionally pass the checkout of the previous release.
import { Worker } from "node:worker_threads";
import { resolve } from "node:path";
import { Chess } from "chess.js";
import { createServer } from "vite";

const directory = resolve(process.argv[2] ?? ".");
const server = await createServer({
  root: directory,
  server: { middlewareMode: true, watch: null, hmr: false },
  appType: "custom",
  configFile: false,
});
function factory() {
  const native = new Worker(
    `
  const {parentPort}=require('node:worker_threads')
  const sf=require('stockfish')('lite-single')
  sf.listener=line=>parentPort.postMessage(line)
  parentPort.on('message',msg=>sf.processCommand(msg))
  `,
    { eval: true },
  );
  const worker = {
    onmessage: null,
    onerror: null,
    postMessage: (m) => native.postMessage(m),
    terminate: () => native.terminate(),
  };
  native.on("message", (data) => worker.onmessage?.({ data }));
  native.on("error", (e) => worker.onerror?.(e));
  return worker;
}
function fixture(plies) {
  if (plies === 7) return ["e4", "e5", "Bc4", "Nc6", "Qh5", "Nf6", "Qd1"];
  // Synthetic histories, not master games. Start from a normal Italian tabiya.
  for (let seed = plies; seed < plies + 100; seed++) {
    let state = seed;
    const board = new Chess();
    for (const san of "e4 e5 Nf3 Nc6 Bc4 Bc5 c3 Nf6 d4 exd4 cxd4 Bb4+ Bd2 Bxd2+ Nbxd2 d5 exd5 Nxd5 O-O O-O".split(
      " ",
    ))
      board.move(san);
    for (let i = 20; i < plies && !board.isGameOver(); i++) {
      state = (1664525 * state + 1013904223) >>> 0;
      const pool = board.moves();
      board.move(pool[state % pool.length]);
    }
    if (board.history().length === plies) return board.history();
  }
  throw Error("Synthetic sequence ended early");
}
try {
  const { Engine } = await server.ssrLoadModule("/src/infrastructure/engine.ts");
  const { analysisSchema } = await server.ssrLoadModule("/src/domain/analysis.ts");
  const fen = new Chess().fen();
  for (const plies of [7, 70, 140, 200]) {
    if (process.argv.length > 3 && !process.argv.slice(3).includes(String(plies))) continue;
    const moves = fixture(plies);
    const engine = new Engine(factory);
    let report;
    try {
      for (const pass of ["preview", "standard", "critical"]) {
        const before = performance.now();
        const updated = [];
        report = await engine.automatic(
          fen,
          moves,
          report,
          (_n, _total, _score, i) => {
            if (i !== undefined && i < plies) updated.push(i);
          },
          new AbortController().signal,
          new Map(),
        );
        const ms = Math.round(performance.now() - before);
        analysisSchema.parse(report);
        const depths = updated.map((i) => report.moves[i].depth);
        console.log(
          JSON.stringify({
            plies,
            pass,
            ms,
            decisions: depths.length,
            min: Math.min(...depths),
            max: Math.max(...depths),
            stage: report.pipeline.stage,
            verified: report.pipeline.verified.length,
            rssMiB: Math.round(process.memoryUsage().rss / 1048576),
          }),
        );
      }
    } finally {
      engine.dispose();
    }
  }
} finally {
  await server.close();
}
