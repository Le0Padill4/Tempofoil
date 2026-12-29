// Two clean profiles and a disposable local server. No private PGNs or accounts.

import { once } from "node:events";
import { mkdir, writeFile } from "node:fs/promises";
import { resolve } from "node:path";
import { chromium, expect, webkit } from "@playwright/test";
import { createApp } from "../server/index.mjs";

const before = process.argv[2] === "before";
const label = before ? "before" : "after";
const out = `output/v2/visual-${label}`;
await mkdir(out, { recursive: true });
const server = createApp({
  dist: resolve(before ? "output/v2/base/dist" : (process.env.VISUAL_DIST ?? "dist")),
  dataDir: ":memory:",
});
server.listen(0, "127.0.0.1");
await once(server, "listening");
const baseURL = `http://127.0.0.1:${server.address().port}`;
const pgn =
  '[White "Nube"]\n[Black "Brisa"]\n[WhiteElo "1210"]\n[BlackElo "1229"]\n[TimeControl "600"]\n[Result "1/2-1/2"]\n\n1. e4 e5 2. Bc4 Nc6 3. Qh5 Nf6 4. Qd1 1/2-1/2';
const sizes = [
  [390, 844],
  [375, 667],
  [393, 852],
  [320, 568],
  [430, 932],
  [844, 390],
  [768, 1024],
  [1440, 900],
  [1920, 1080],
];
const cases = [],
  errors = [];
try {
  for (const type of [chromium, webkit]) {
    if (process.env.VISUAL_ENGINE && process.env.VISUAL_ENGINE !== type.name()) continue;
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
        console.log(type.name(), name);
        await page.evaluate(() => document.fonts.ready);
        for (const [width, height] of all ? sizes : [sizes[0]]) {
          await page.setViewportSize({ width, height });
          if (selector === ".coach-answer" || (!before && selector === ".coach-questions")) {
            await page.locator(selector).evaluate((el) => {
              const board = document.querySelector(".rv-board");
              const portrait = board && innerWidth < 760 && innerWidth < innerHeight;
              const offset = portrait ? board.getBoundingClientRect().height + 12 : 60;
              const start =
                portrait && el.classList.contains("coach-questions") && innerHeight > 800
                  ? el.closest(".v2-coach")
                  : el;
              window.scrollTo({
                top: scrollY + start.getBoundingClientRect().top - offset,
                behavior: "instant",
              });
            });
          } else if (selector)
            await page
              .locator(selector)
              .first()
              .evaluate((el) => el.scrollIntoView({ block: "center", behavior: "instant" }));
          else await page.evaluate(() => scrollTo(0, 0));
          await page.waitForTimeout(100);
          const info = await page.evaluate(() => ({
            overflow: document.documentElement.scrollWidth - innerWidth,
            board: document.querySelector(".chess")?.getBoundingClientRect().width,
            boardBounds: document.querySelector(".chess")?.getBoundingClientRect().toJSON(),
            tooSmall: [
              ...document.querySelectorAll(
                ".latest-game button,.rv button:not(.cell),.refresh-card button,.taskActions button,.position-coach summary,.position-coach select,.rv-chart input",
              ),
            ].flatMap((el) => {
              const { width, height } = el.getBoundingClientRect();
              if (width < 1 || height < 1 || (width >= 43.5 && height >= 43.5)) return [];
              return [
                [
                  el.textContent.slice(0, 40) || el.getAttribute("aria-label"),
                  Math.round(width),
                  Math.round(height),
                ],
              ];
            }),
          }));
          cases.push({ browser: type.name(), name, width, height, ...info });
          await page.screenshot({
            path: `${out}/${type.name()}-${width}-${name}.png`,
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
      await page.locator(".tf-game").first().waitFor();
      await shot("history", ".tf-game");
      await btn(before ? "Actualizar ahora" : "Acabo de jugar una partida").tap();
      await expect(page.locator(".refresh-card")).toContainText(
        before ? "todavía no ha publicado" : "Esperando actualización del proveedor",
      );
      await shot("waiting", ".refresh-card");
      if (!before) await btn("Dejar de buscar").tap();
      await page.locator(".tf-game").filter({ hasText: "Brisa" }).getByRole("button").first().tap();
      await btn("Comenzar revisión").waitFor();
      await shot("report");
      await shot("graph", ".rv-chart");
      const slider = page.locator(".rv-chart input");
      await slider.press("ArrowRight");
      await expect(slider).toHaveValue("1");
      await expect(page.locator('.rv-board [data-square="e4"]')).toHaveAttribute("aria-label", /peón blanco/);
      await slider.press("ArrowLeft");
      await expect(slider).toHaveValue("0");
      await shot("classes", ".rv-stats");
      await shot("performance", ".tf-relative");
      const reportURL = page.url();
      const study = page.locator(".rv-study-lesson .tf-study-link").first();
      await expect(study).toHaveAttribute("href", /^#study\/[^/]+\/w/);
      await study.tap();
      await expect(page.locator(".ds [data-square]")).toHaveCount(64, { timeout: 30000 });
      await shot("opening");
      await page.goto(reportURL);
      await btn("Resumen").tap();
      await btn("Comenzar revisión").tap();
      await expect(page.locator(".rv-message")).toContainText("Qd1");
      await shot("decision");
      const slot = page.locator(".position-coach");
      await expect(slot).not.toContainText("xf7");
      await slot.locator("summary").first().tap();
      await shot("coach", ".coach-questions");
      await btn("¿Por qué esta jugada es mejor?").tap();
      await expect(slot.locator(".coach-answer p").first()).toContainText("mate");
      if (!before) {
        await page.locator('[data-question="defense"]').tap();
        await expect(slot.locator(".coach-answer")).toContainText("c4");
        await expect(page.locator('.rv-board .guide-ray[data-role="defense"]')).toHaveCount(1);
        await expect(page.locator('.rv-board .guide-ray[data-role="threat"]')).toHaveCount(1);
        await expect(page.locator('.rv-board [data-square="f7"]')).toHaveAttribute(
          "aria-label",
          /dama blanca/,
        );
      }
      await shot("tactics", ".coach-answer");
      if (!before) {
        const defenseArrow = page.locator('.rv-board [data-role="defense"] .arrows');
        await expect(defenseArrow).toHaveCSS("animation-name", "none");
        await page.emulateMedia({ reducedMotion: "no-preference" });
        await expect(defenseArrow).toHaveCSS("animation-name", "v2-enter");
        await expect(defenseArrow).toHaveCSS("animation-duration", "0.18s");
        await page.emulateMedia({ reducedMotion: "reduce" });
        await expect(defenseArrow).toHaveCSS("animation-name", "none");
        // Rotating a defended line must mirror both SVG endpoints about the board centre.
        const coordinates = () =>
          page
            .locator('.rv-board .guide-ray[data-role="defense"] line')
            .first()
            .evaluate((line) => ["x1", "y1", "x2", "y2"].map((a) => Number(line.getAttribute(a))));
        const original = await coordinates();
        const controls = page.locator(".rv-navigation > summary");
        await controls.tap();
        await btn("Girar tablero").tap();
        const rotated = await coordinates();
        for (const [i, n] of rotated.entries()) expect(n + original[i]).toBeCloseTo(8, 4);
        await btn("Girar tablero").tap();
        await expect.poll(coordinates).toEqual(original);
        await controls.tap();
      }
      await slot.locator("summary").first().tap();
      await expect(page.locator('.rv-board [data-square="h5"]')).toHaveAttribute("aria-label", /dama blanca/);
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
      await expect(page.locator(".task")).not.toContainText(/f7|[QD]d1/);
      for (const square of ["h5", "f7"]) await page.locator(`[data-square="${square}"]`).tap();
      await expect(page.locator(".task")).toContainText("no se puede bloquear");
    } finally {
      await b.close();
    }
  }
} finally {
  server.close();
  await writeFile(`${out}/results.json`, JSON.stringify({ cases, errors }, null, 2));
  const overflow = cases.filter((c) => c.overflow > 1);
  console.log(cases.length, errors, overflow);
  if (overflow.length || errors.length) process.exitCode = 1;
}
