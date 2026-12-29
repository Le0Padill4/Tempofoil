// Local release build only. All names and PGN are synthetic. No service or user account is connected.
import { chromium, webkit, expect } from "@playwright/test";
import { mkdir, writeFile } from "node:fs/promises";
import { once } from "node:events";
import { createApp } from "../server/index.mjs";

const out = "output/v14/review";
const sizes = [
  [320, 568],
  [375, 667],
  [390, 844],
  [393, 852],
  [430, 932],
  [844, 390],
  [768, 1024],
  [1024, 768],
  [1440, 900],
  [1920, 1080],
];
const app = createApp({ dataDir: ":memory:" });
app.listen(0, "127.0.0.1");
await once(app, "listening");
const baseURL = "http://127.0.0.1:" + app.address().port;
const rows = [],
  issues = [];
const pgn =
  '[White "Nube"]\n[Black "Sol"]\n[WhiteElo "1200"]\n[BlackElo "1300"]\n[TimeControl "300+2"]\n[Result "1/2-1/2"]\n\n1. e4 e5 2. Bc4 Nc6 3. Qh5 Nf6 4. Qd1 1/2-1/2';
await mkdir(out, { recursive: true });
async function run(engine) {
  const browser = await engine.launch();
  try {
    for (const lang of ["es", "en"]) {
      const en = lang === "en";
      const page = await browser.newPage({
        baseURL,
        locale: en ? "en-US" : "es-EC",
        hasTouch: true,
        isMobile: true,
        viewport: { width: 390, height: 844 },
        reducedMotion: en ? "reduce" : "no-preference",
      });
      const button = (name) => page.getByRole("button", { name, exact: true }).first();
      page.on("pageerror", (error) => issues.push({ engine: engine.name(), error: error.message }));
      await page.goto("/");
      await button("1200").tap();
      await button(en ? "Continue" : "Continuar").tap();
      await page.locator(".setup-head summary").tap();
      await button(en ? "Paste PGN" : "Pegar PGN").tap();
      await page.getByLabel(en ? "PGN text" : "Texto PGN").fill(pgn);
      await button(en ? "Import PGN" : "Importar PGN").tap();
      await expect(page.locator(".batch strong")).toContainText("1/1", { timeout: 30000 });
      await page.goto("/#games");
      await page.locator(".tf-game").first().waitFor();
      for (const light of [false, true]) {
        await page.goto("/#settings");
        await page
          .getByRole("combobox", { name: en ? "Theme" : "Tema", exact: true })
          .selectOption(String(light));
        await page.goto("/#games");
        await page.locator(".tf-game").filter({ hasText: "Sol" }).getByRole("button").first().tap();
        await button(en ? "Start review" : "Comenzar revisión").tap();
        await expect(page.locator(".rv-message")).toContainText("Qd1");
        await page.evaluate(() => document.fonts.ready);
        for (const flipped of [false, true]) {
          if (flipped) {
            await page.locator(".rv-navigation > summary").tap();
            await button(en ? "Flip board" : "Girar tablero").tap();
            await page.locator(".rv-navigation > summary").tap();
          }
          for (const [width, height] of sizes) {
            await page.setViewportSize({ width, height });
            for (const zoom of width <= 390 ? [100, 150] : [100]) {
              await page.evaluate((size) => {
                document.documentElement.style.fontSize = size + "%";
                window.scrollTo(0, 0);
              }, zoom);
              await page.evaluate(
                () => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(() => done()))),
              );
              const sample = await page.evaluate(() => {
                const rect = (selector) => document.querySelector(selector).getBoundingClientRect();
                const grid = rect(".chess"),
                  message = rect(".rv-message"),
                  actions = rect(".rv-actions");
                const centered = (selector) => {
                  const e = document.querySelector(selector);
                  const r = e.getBoundingClientRect();
                  return e.contains(document.elementFromPoint(r.left + r.width / 2, r.bottom - 1));
                };
                return {
                  overflow: document.documentElement.scrollWidth - innerWidth,
                  board: grid.width,
                  boardStart: grid.top,
                  boardEnd: grid.bottom,
                  copyStart: message.top,
                  copyEnd: message.bottom,
                  actionStart: actions.top,
                  actionEnd: actions.bottom,
                  reachable: [".chess", ".rv-message", ".rv-actions .primary", "[data-stage=solution]"].every(
                    centered,
                  ),
                };
              });
              const row = { engine: engine.name(), lang, light, flipped, width, height, zoom, ...sample };
              rows.push(row);
              if (
                sample.overflow > 1 ||
                sample.copyEnd > sample.actionStart + 1 ||
                (width === 390 &&
                  zoom === 100 &&
                  (!sample.reachable || sample.boardStart < 0 || sample.boardEnd >= height))
              )
                issues.push(row);
              if (zoom === 100 && [320, 390, 844, 1440].includes(width) && !flipped && !en)
                await page.screenshot({
                  path: out + "/" + engine.name() + "-" + (light ? "light" : "dark") + "-" + width + ".png",
                });
            }
          }
        }
      }
      await page.close();
    }
  } finally {
    await browser.close();
  }
}
try {
  await run(chromium);
  await run(webkit);
} finally {
  app.close();
  await writeFile(out + "/matrix.json", JSON.stringify({ rows, issues }, null, 2));
}
console.log(rows.length, "measurements", issues.length, "issues", issues.slice(0, 2));
if (issues.length) process.exitCode = 1;
