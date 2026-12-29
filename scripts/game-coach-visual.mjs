// Two clean profiles and a disposable local server. No private PGNs or accounts.
import { chromium, webkit, expect } from "@playwright/test";
import { mkdir, writeFile } from "node:fs/promises";
import { once } from "node:events";
import { resolve } from "node:path";
import { createApp } from "../server/index.mjs";
const before = process.argv[2] === "before";
const label = before ? "before" : "after";
const out = "output/review/visual-" + label;
await mkdir(out, { recursive: true });
const server = createApp({ dist: resolve(before ? "output/review/before" : "dist"), dataDir: ":memory:" });
server.listen(0, "127.0.0.1");
await once(server, "listening");
const baseURL = "http://127.0.0.1:" + server.address().port;
const pgn =
  '[White "Nube"]\n[Black "Brisa"]\n[WhiteElo "1210"]\n[BlackElo "1229"]\n[TimeControl "600"]\n[Result "1/2-1/2"]\n\n1. e4 e5 2. Bc4 Nc6 3. Qh5 Nf6 4. Qd1 1/2-1/2';
const sizes = [
  [390, 844],
  [320, 568],
  [430, 932],
  [844, 390],
  [768, 1024],
  [1440, 900],
];
const cases = [],
  errors = [];
try {
  for (const type of [chromium, webkit]) {
    const b = await type.launch();
    try {
      const page = await b.newPage({
        baseURL,
        locale: "es-EC",
        viewport: { width: 390, height: 844 },
        isMobile: true,
        hasTouch: true,
        serviceWorkers: "block",
        reducedMotion: "reduce",
      });
      page.setDefaultTimeout(15000);
      page.on("pageerror", (e) => errors.push([type.name(), e.message]));
      const btn = (name) => page.getByRole("button", { name, exact: true }).first();
      const shot = async (name, selector, all = true) => {
        await page.evaluate(() => document.fonts.ready);
        for (const [width, height] of all ? sizes : [sizes[0]]) {
          await page.setViewportSize({ width, height });
          if (selector)
            await page
              .locator(selector)
              .first()
              .evaluate((el) => el.scrollIntoView({ block: "center", behavior: "instant" }));
          else await page.evaluate(() => scrollTo(0, 0));
          await page.waitForTimeout(100);
          const info = await page.evaluate(() => ({
            overflow: document.documentElement.scrollWidth - innerWidth,
            board: document.querySelector(".chess")?.getBoundingClientRect().width,
          }));
          cases.push({ browser: type.name(), name, width, height, ...info });
          await page.screenshot({
            path: out + "/" + type.name() + "-" + width + "-" + name + ".png",
            animations: "disabled",
            scale: "css",
          });
        }
        await page.setViewportSize({ width: 390, height: 844 });
      };
      const archive = "https://api.chess.com/pub/player/nube/games/2026/09";
      await page.route("**/pub/player/**", (r) =>
        r.fulfill({
          json: r.request().url().endsWith("archives")
            ? { archives: [archive] }
            : {
                games: [
                  {
                    rules: "chess",
                    end_time: Date.UTC(2026, 8, 2) / 1000,
                    pgn,
                    time_class: "rapid",
                    time_control: "600",
                    rated: true,
                    url: "https://www.chess.com/game/live/23456789",
                    accuracies: { white: 62, black: 76 },
                  },
                ],
              },
        }),
      );
      await page.goto("/#games");
      await page.getByLabel("Usuario público").fill("nube");
      await shot("sync", null);
      await page.getByLabel("Usuario público").fill("nube");
      await page.getByLabel("Usuario público").press("Enter");
      await page
        .locator(".batch strong")
        .waitFor()
        .catch(async (e) => {
          console.log((await page.locator("main").innerText()).slice(-570));
          throw e;
        });
      await shot("progress", ".batch", false);
      await expect(page.locator(".batch strong")).toContainText("1/1", { timeout: 70000 });
      await page.goto("/#home");
      await page.locator(".home14").waitFor();
      await shot("home");
      await shot("exercises", ".home-board");
      await page.goto("/#progress");
      await page.locator("main h1").first().waitFor();
      await shot("dashboard");
      await page.goto("/#games");
      await page.locator(".tf-game").filter({ hasText: "Brisa" }).getByRole("button").first().tap();
      await btn("Comenzar revisión").waitFor();
      await shot("report");
      await shot("graph", ".rv-chart");
      await shot("classes", ".rv-stats");
      await shot("performance", before ? ".rv-precision" : ".tf-relative");
      await btn("Comenzar revisión").tap();
      await expect(page.locator(".rv-message")).toContainText("Qd1");
      await shot("decision");
      await btn("¿Por qué?").tap();
      await shot("why", ".rv-insight");
      await btn("Comparar variantes").tap();
      await btn("Avanzar en la línea").tap();
      await shot("comparison");
      await btn("Volver a la decisión").tap();
      await btn("Reintentar").tap();
      await page.locator(".task").waitFor();
      await page.locator(".chess").first().waitFor();
      await shot("retry");
    } finally {
      await b.close();
    }
  }
} finally {
  server.close();
  await writeFile(out + "/results.json", JSON.stringify({ cases, errors }, null, 2));
  const overflow = cases.filter((c) => c.overflow > 1);
  console.log(cases.length, errors, overflow);
  if (overflow.length || errors.length) process.exitCode = 1;
}
