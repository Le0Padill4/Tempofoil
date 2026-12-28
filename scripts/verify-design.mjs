// Run after npm run build. Uses only a temporary account database and local browser contexts.
import { mkdir, writeFile } from "node:fs/promises";
import { once } from "node:events";
import { chromium, webkit } from "playwright";
import { AxeBuilder } from "@axe-core/playwright";
import { createApp } from "../server/index.mjs";
const out = "output/v13/design";
await mkdir(out, { recursive: true });
const server = createApp({ dataDir: ":memory:" });
server.listen(0, "127.0.0.1");
await once(server, "listening");
const baseURL = "http://127.0.0.1:" + server.address().port;
const rows = [];
const errors = [];
const palettes = [];
const record = (name, condition) => {
  if (!condition) errors.push(name);
};
try {
  for (const [engine, width, height] of [
    [chromium, 320, 568],
    [webkit, 390, 844],
    [chromium, 1440, 900],
  ]) {
    const browser = await engine.launch();
    try {
      const context = await browser.newContext({
        baseURL,
        viewport: { width, height },
        locale: "es-EC",
        hasTouch: width < 800,
        serviceWorkers: "block",
      });
      const page = await context.newPage();
      page.on("pageerror", (e) => errors.push(String(e)));
      for (const route of ["rating", "today", "workshop"]) {
        const root =
          route === "rating" ? ".rating" : route === "today" ? ".workout .chess" : ".workshop .chess";
        await page.goto("/#" + route);
        await page.locator(root).first().waitFor();
        await page.evaluate(() => document.fonts.ready);
        for (const theme of ["dark", "light"]) {
          const name = engine.name() + "-" + width + "-" + theme + "-" + route;
          // Exercise the same CSS tokens as the saved profile, without overwriting a real profile.
          await page.evaluate((theme) => {
            document.documentElement.dataset.theme = theme;
          }, theme);
          await page.emulateMedia({ reducedMotion: theme === "light" ? "reduce" : "no-preference" });
          await page.evaluate(
            () => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))),
          );
          // Analyze the settled theme, not interpolated colors midway through a theme switch.
          await page.evaluate(() =>
            Promise.allSettled(
              document
                .getAnimations()
                .filter((a) => a.effect?.getComputedTiming().iterations !== Infinity)
                .map((a) => a.finished),
            ),
          );
          const row = await page.evaluate(() => {
            const board = document.querySelector("fieldset.chess");
            const b = board?.getBoundingClientRect();
            const cells = board?.querySelectorAll("button.cell").length;
            const nav = document.querySelector(".top nav")?.getBoundingClientRect();
            const lowerBound = nav && nav.width >= innerWidth * 0.8 && nav.top > 0 ? nav.top : innerHeight;
            const controls = document.querySelector(".workout .taskActions")?.getBoundingClientRect().bottom;
            return {
              lowerBound,
              controls,
              scroll: document.documentElement.scrollWidth - innerWidth,
              board: b?.width,
              top: b?.top,
              bottom: b?.bottom,
              cells,
              reduced: matchMedia("(prefers-reduced-motion: reduce)").matches,
            };
          });
          record(name + " overflow", row.scroll <= 1);
          if (route !== "rating") {
            record(name + " square count", row.cells === 64);
            record(name + " board width", row.board >= Math.min(520, width * 0.83));
            record(name + " board visible", row.top >= 0 && row.bottom <= row.lowerBound);
          }
          if (route === "today")
            record(name + " training controls", row.controls !== undefined && row.controls <= row.lowerBound);
          const violations =
            engine === chromium
              ? (
                  await new AxeBuilder({ page })
                    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
                    .analyze()
                ).violations.map((v) => [v.id, v.nodes.map((n) => n.target)])
              : undefined;
          if (violations?.length) errors.push([name, violations]);
          rows.push({ name, ...row, violations });
          await page.screenshot({ path: out + "/" + name + ".png", animations: "disabled" });
        }
      }
      if (engine === chromium && width === 1440) {
        for (const board of ["classic", "sage", "walnut", "navy", "blue", "jade"]) {
          const result = await page.evaluate((board) => {
            const root = document.documentElement;
            root.dataset.board = board;
            function luminance(color) {
              const rgb = color
                .match(/\d+/g)
                .slice(0, 3)
                .map((n) => Number(n) / 255)
                .map((s) => (s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4));
              return 0.2126 * rgb[0] + 0.7152 * rgb[1] + 0.0722 * rgb[2];
            }
            const levels = ["pale", "deep"].map((square) => {
              const cell = document.querySelector(
                ".chess .cell." + square + ":not(.moved,.chosen,.check):has(.rank)",
              );
              const foreground = getComputedStyle(cell.querySelector(".rank")).color;
              const background = getComputedStyle(cell).backgroundColor;
              const a = luminance(foreground),
                b = luminance(background);
              return {
                square,
                foreground,
                background,
                ratio: (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05),
              };
            });
            return { board, levels };
          }, board);
          palettes.push(result);
          record(
            "coordinate contrast " + board,
            result.levels.every((l) => l.ratio >= 4.5),
          );
        }
      }
    } finally {
      await browser.close();
    }
  }
} finally {
  server.close();
  await writeFile(out + "/report.json", JSON.stringify({ rows, palettes, errors }, null, 2) + "\n");
}
console.log(JSON.stringify({ screens: rows.length, errors, boards: palettes.length }));
if (errors.length) process.exitCode = 1;
