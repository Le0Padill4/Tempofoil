// Measure real browser saves and engine passes with a synthetic public archive.
// No connections to external accounts, no changes to app storage outside this browser.
import assert from "node:assert/strict";
import { once } from "node:events";
import { resolve } from "node:path";
import { Chess } from "chess.js";
import { chromium, webkit, expect } from "@playwright/test";
import { createApp } from "../server/index.mjs";

const dist = resolve(process.argv[2] ?? "dist");
const type = process.argv[3] === "webkit" ? webkit : chromium;
const baseline = process.argv.includes("--baseline");
const archive = "https://api.chess.com/pub/player/nube/games/2026/01";
const synthetic = [];
for (const first of ["e4", "d4", "c4", "Nf3", "g3"]) {
  const game = new Chess();
  game.move(first);
  for (const second of game.moves()) synthetic.push(`1.${first} ${second}`);
}
synthetic[99] = "1.e4 e5 2.Bc4 Nc6 3.Qh5 Nf6 4.Qd1";
assert.equal(new Set(synthetic).size, 100);
const games = synthetic.map((moves, i) => {
  const url = `https://www.chess.com/game/live/${10001 + i}`;
  return {
    url,
    rules: "chess",
    time_class: "rapid",
    time_control: "600",
    end_time: Date.UTC(2026, 0, 10, 12) / 1000 + i,
    pgn:
      '[White "Nube"]\n[Black "Brisa' +
      i +
      '"]\n[Link "' +
      url +
      '"]\n[Result "1/2-1/2"]\n\n' +
      moves +
      " 1/2-1/2",
  };
});

// Timestamps correspond to completed transactions, rather than UI submission.
function watchProfile() {
  const data = { times: {}, writes: 0, done: 0 };
  window.batchMeasurement = data;
  const put = IDBObjectStore.prototype.put;
  IDBObjectStore.prototype.put = function (...args) {
    if (this.name === "profiles" && args[1] === "local") {
      const profile = args[0]?.data;
      if (profile?.batch?.ids.length === 100) {
        this.transaction.addEventListener(
          "complete",
          () => {
            data.writes++;
            data.times.persisted ??= Date.now();
            const [head] = profile.batch.ids;
            const reports = Object.entries(profile.analyses);
            if (reports.length === 1) data.firstOnly = head === reports[0][0];
            data.first = profile.games.find((g) => g.id === head)?.black;
            const stage = profile.analyses[head]?.pipeline?.stage;
            if (stage) data.times[stage] ??= Date.now();
            const completed = reports.filter(([, a]) =>
              ["verified", "insufficient"].includes(a.pipeline.stage),
            );
            data.done = completed.length;
            if (data.done === 100 && !data.times.end) {
              data.times.end = Date.now();
              data.unique = new Set(profile.batch.ids).size;
              data.depths = {};
              data.verified = 0;
              for (const [, a] of completed) {
                if (a.pipeline.stage === "verified") data.verified++;
                for (const m of a.moves) data.depths[m.depth] = (data.depths[m.depth] ?? 0) + 1;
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

let available;
const app = createApp({
  dist,
  dataDir: ":memory:",
  archiveFetch: async (endpoint) => {
    if (endpoint.endsWith("/archives")) return Response.json({ archives: [archive] });
    if (endpoint !== archive) return Response.json({ games: [] });
    available ??= Date.now();
    return Response.json({ games });
  },
});
app.listen(0, "127.0.0.1");
await once(app, "listening");
const origin = `http://127.0.0.1:${app.address().port}`;
let browser;
try {
  browser = await type.launch();
  const context = await browser.newContext({
    viewport: { width: 390, height: 844 },
    isMobile: true,
    hasTouch: true,
    locale: "es-EC",
  });
  await context.addInitScript(watchProfile);
  const page = await context.newPage();
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  const hit = (name) => page.getByRole("button", { name, exact: true }).first().tap();
  await page.goto(`${origin}/#games`);
  const release = await page.locator('meta[name="tempofoil-version"]').getAttribute("content");
  await page.getByLabel("Usuario público").fill("Nube");
  await hit("Importar partidas");
  await page.waitForFunction(() => window.batchMeasurement.times.preliminary, undefined, { timeout: 45000 });
  assert(available);
  let data = await page.evaluate(() => window.batchMeasurement);
  assert.equal(data.first, "Brisa99");
  assert(data.firstOnly);
  const importMs = data.times.persisted - available;
  const previewMs = data.times.preliminary - data.times.persisted;
  console.log({ release, browser: type.name(), importMs, previewMs });
  await page.waitForFunction(() => window.batchMeasurement.times.end, undefined, { timeout: 450000 });
  await expect(page.locator(".batch strong")).toContainText("100/100");
  data = await page.evaluate(() => window.batchMeasurement);
  assert.equal(data.unique, 100);
  assert.equal(
    Object.values(data.depths).reduce((a, b) => a + b, 0),
    205,
  );
  const totalMs = data.times.end - available;
  console.log({ totalMs, writes: data.writes, verified: data.verified, depths: data.depths });
  const alternatives = [];
  if (!baseline) {
    await page.locator(".tf-game").filter({ hasText: "Brisa99" }).first().getByRole("button").first().tap();
    await hit("Comenzar revisión");
    const coach = page.locator(".v2-coach");
    await coach.locator("summary").first().tap();
    const square = (s) => page.locator(`[data-square="${s}"]`);
    for (const dest of ["h4", "h3", "g5", "h4", "h3", "g5"]) {
      await coach.locator('[data-question="try"]').tap();
      await expect(coach.locator(".v2-compare")).toHaveCount(0);
      await square("h5").tap();
      const start = performance.now();
      await square(dest).tap();
      await expect(coach.locator(".v2-compare")).toContainText(`Q${dest}`, { timeout: 35000 });
      const elapsedMs = Math.round(performance.now() - start);
      const depth = Number((await coach.innerText()).match(/Stockfish D(\d+)/)?.[1]);
      assert(depth > 0);
      alternatives.push({ dest, elapsedMs, depth });
      await hit("Volver a mi partida");
      await expect(square("h5")).toHaveAccessibleName(/dama blanca/);
    }
    await hit("Resumen");
    await expect(page.locator(".rv-summary")).toContainText("1/2-1/2");
  }
  assert.deepEqual(errors, []);
  console.log(
    JSON.stringify({
      release,
      browser: type.name(),
      version: browser.version(),
      importMs,
      previewMs,
      totalMs,
      verified: data.verified,
      depths: data.depths,
      writes: data.writes,
      alternatives,
    }),
  );
} finally {
  await browser?.close();
  app.close();
}
