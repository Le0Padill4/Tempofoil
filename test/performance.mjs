// Run separately from the parallel Vitest workers to reduce timing noise.
// node test/performance.mjs
import assert from "node:assert/strict";
import { once } from "node:events";
import { mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { chromium } from "@playwright/test";
import { Chess } from "chess.js";
import { build } from "vite";
import { createApp } from "../server/index.mjs";

function archive(count) {
  // Ten deterministic, legal, 60-ply paths. Distinct synthetic player labels.
  const paths = [];
  for (let seed = 1; paths.length < 10; seed++) {
    const board = new Chess();
    let state = seed;
    for (const move of ["e4", "e5", "Nf3", "Nc6", "Bc4", "Bc5"]) board.move(move);
    for (let ply = 6; ply < 60 && !board.isGameOver(); ply++) {
      const legal = board.moves();
      state = (Math.imul(1664525, state) + 1013904223) >>> 0;
      board.move(legal[state % legal.length]);
    }
    if (!board.isGameOver()) paths.push(board.history().join(" "));
  }
  return Array.from(
    { length: count },
    (_, i) =>
      `[Event "Synthetic ${i}"]\n[White "Benchmark"]\n[Black "Fixture${i}"]\n[Date "2026.05.15"]\n[Result "1/2-1/2"]\n\n${paths[i % paths.length]} 1/2-1/2`,
  ).join("\n\n");
}

const dist = await mkdtemp(join(tmpdir(), "tempofoil-perf-"));
const server = createApp({ dist, dataDir: ":memory:" });
let browser;
try {
  await build({
    configFile: false,
    logLevel: "error",
    build: {
      outDir: dist,
      emptyOutDir: false,
      target: "es2022",
      lib: { entry: "test/performance-entry.ts", formats: ["es"] },
      rolldownOptions: { output: { entryFileNames: "perf.js" } },
    },
    define: { "process.env.NODE_ENV": '"production"' },
  });
  await writeFile(
    join(dist, "index.html"),
    '<!doctype html><html lang="en"><meta charset="utf-8"><title>Component benchmark</title><output></output><script type="module" src="/perf.js"></script></html>',
  );
  server.listen(0, "127.0.0.1");
  await once(server, "listening");
  const url = `http://127.0.0.1:${server.address().port}`;
  browser = await chromium.launch();
  for (const [count, rate] of [
    [100, 1],
    [500, 1],
    [100, 4],
  ]) {
    await writeFile(join(dist, "archive.pgn.txt"), archive(count));
    const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
    const errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    const session = await page.context().newCDPSession(page);
    await session.send("Emulation.setCPUThrottlingRate", { rate });
    await session.send("Performance.enable");
    await page.goto(url);
    await page.locator("output:not(:empty)").waitFor({ timeout: 120000 });
    const data = JSON.parse(await page.locator("output").textContent());
    const { metrics } = await session.send("Performance.getMetrics");
    const pageHeapMiB = Math.round(metrics.find((v) => v.name === "JSHeapUsedSize").value / 1048576);
    console.log(JSON.stringify({ browser: browser.version(), rate, pageHeapMiB, ...data }));
    assert.deepEqual(errors, []);
    assert.equal(data.error, undefined);
    const m = data.measure;
    assert.equal(m.count, count);
    assert.equal(m.plies, 60 * count);
    assert.equal(m.recovered, count);
    assert.equal(m.distinct, count);
    assert.equal(m.xp, 10);
    assert.equal(m.reviewed, 2);
    assert.equal(m.unique, 1);
    assert.equal(m.retryXP, 10);
    assert.equal(data.conflict, true);
    assert.equal(data.cancelled, true);
    assert.equal(m.postCancelLines, 2);
    assert(m.depth >= 5 && m.loss >= 24);
    await page.close();
  }
} finally {
  await browser?.close();
  server.close();
  await rm(dist, { recursive: true, force: true });
}
