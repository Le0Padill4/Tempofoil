// Isolated mobile browsers, a synthetic published archive and real packaged
// Stockfish WASM. Separate the server's publication delay (not measured) from
// the browser's receipt, durable writes and actual search passes.
import { strict as assert } from "node:assert";
import { once } from "node:events";
import { mkdir, writeFile } from "node:fs/promises";
import { resolve } from "node:path";
import { chromium, webkit, expect } from "@playwright/test";
import { createApp } from "../server/index.mjs";

const output = "output/engine23";
const game = {
  rules: "chess",
  rated: true,
  time_control: "600",
  time_class: "rapid",
  pgn: '[White "Nube"]\n[Black "Sol"]\n[Result "1/2-1/2"]\n\n1.e4 e5 2.Bc4 Nc6 3.Qh5 Nf6 4.Qd1 1/2-1/2',
  end_time: Math.floor(Date.now() / 1000) - 120,
};
const month = new Date(game.end_time * 1000).toISOString().slice(0, 7).replace("-", "/");
const url = "https://api.chess.com/pub/player/nube/games/" + month;
const viewport = { width: 390, height: 844 };
const dist = resolve(process.argv[2] ?? "dist");
const results = [];
await mkdir(output, { recursive: true });
function monitor() {
  const stamp = () => Date.now();
  const data = { times: {}, frames: [], depths: {}, requests: [] };
  window.measures = data;
  let last;
  function frame() {
    const t = performance.now();
    if (data.times.stored && last) data.frames.push(t - last);
    last = t;
    if (data.frames.length < 10000) requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
  const put = IDBObjectStore.prototype.put;
  IDBObjectStore.prototype.put = function (...args) {
    if (this.name === "profiles" && args[1] === "local") {
      const profile = args[0]?.data;
      const first = profile?.games?.[0];
      if (first) {
        const a = profile.analyses[first.id];
        const stage = a?.pipeline?.stage ?? "stored";
        this.transaction.addEventListener(
          "complete",
          () => {
            data.times[stage] ??= stamp();
            if (a) {
              data.depths[stage] = a.moves.map((m) => m.depth);
              if (stage === "verified" || stage === "insufficient") {
                data.critical = a.pipeline.critical;
                data.verified = a.pipeline.verified;
                data.best = a.moves[6].best;
              }
            }
          },
          { once: true },
        );
      }
    }
    return put.apply(this, args);
  };
}
async function run(type) {
  let available;
  const app = createApp({
    dist,
    dataDir: ":memory:",
    archiveFetch: async (endpoint) => {
      if (endpoint.endsWith("/archives")) return Response.json({ archives: [url] });
      if (endpoint !== url) return Response.json({ games: [] });
      available ??= Date.now();
      return Response.json({ games: [game] });
    },
  });
  app.listen(0, "127.0.0.1");
  await once(app, "listening");
  const origin = "http://127.0.0.1:" + app.address().port;
  const browser = await type.launch();
  try {
    const context = await browser.newContext({ viewport, isMobile: true, hasTouch: true, locale: "es-EC" });
    await context.addInitScript(monitor);
    const page = await context.newPage();
    const errors = [];
    page.on("pageerror", (error) => errors.push(error.message));
    const cdp = type === chromium ? await context.newCDPSession(page) : undefined;
    await page.goto(origin);
    const release = await page.locator('meta[name="tempofoil-version"]').getAttribute("content");
    const hit = (name) => page.getByRole("button", { name, exact: true }).first().tap();
    await hit("1200");
    await hit("Continuar");
    await hit("Importar desde Chess.com");
    await page.getByLabel("Usuario público").fill("Nube");
    await hit("Importar partidas");
    await page.waitForFunction(
      () => !!(window.measures.times.verified || window.measures.times.insufficient),
      undefined,
      { timeout: 45000 },
    );
    const data = await page.evaluate(() => window.measures);
    assert(available);
    const { times, frames } = data;
    const finish = times.verified ?? times.insufficient;
    assert(
      times.stored <= times.preliminary && times.preliminary <= times.standard && times.standard <= finish,
    );
    assert.equal(data.best, "Qxf7#");
    frames.sort((a, b) => a - b);
    const heapBytes = cdp ? (await cdp.send("Runtime.getHeapUsage")).usedSize : null;
    await page.waitForFunction(() => !!navigator.serviceWorker?.controller);
    await context.setOffline(true);
    const before = performance.now();
    await page.reload({ waitUntil: "commit" });
    await expect(page.locator(".batch strong")).toContainText("1/1");
    const offlineMs = Math.round(performance.now() - before);
    assert.deepEqual(errors, []);
    return {
      browser: type.name(),
      version: browser.version(),
      release,
      viewport,
      source: "synthetic archive",
      engine: "bundled WASM",
      importMs: Math.round(times.stored - available),
      previewMs: Math.round(times.preliminary - times.stored),
      standardMs: Math.round(times.standard - times.preliminary),
      criticalMs: Math.round(finish - times.standard),
      totalMs: Math.round(finish - available),
      status: times.verified ? "verified" : "insufficient",
      depths: data.depths,
      critical: data.critical,
      verified: data.verified,
      heapBytes,
      frames: frames.length,
      p95FrameGapMs: Math.round(frames[Math.floor(frames.length * 0.95)]),
      maxFrameGapMs: Math.round(frames.at(-1)),
      offlineMs,
    };
  } finally {
    await browser.close();
    app.close();
  }
}
for (const type of [chromium, webkit]) {
  const row = await run(type);
  console.log(row);
  results.push(row);
  await writeFile(output + "/measure.json", JSON.stringify(results, null, 2) + "\n");
}
