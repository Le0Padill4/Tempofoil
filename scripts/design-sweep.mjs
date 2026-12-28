// From the repository root with a production server. Use disposable browser contexts.
import { chromium, webkit, expect } from "@playwright/test";
import { mkdir, writeFile } from "node:fs/promises";
const baseURL = process.argv[2] || "http://127.0.0.1:4261";
if (!["127.0.0.1", "localhost"].includes(new URL(baseURL).hostname)) throw Error("Local builds only");
const dir = "output/playwright/design-matrix";
await mkdir(dir, { recursive: true });
const sizes = [
  [320, 568],
  [375, 667],
  [390, 844],
  [430, 932],
  [768, 1024],
  [1024, 768],
  [1366, 768],
  [1440, 900],
  [844, 390],
  [568, 320],
];
const rows = [];
const failures = [];
async function sweep(engine) {
  const browser = await engine.launch();
  try {
    for (const [i, [width, height]] of sizes.entries()) {
      const name = engine.name() + "-" + width;
      if (process.env.SAMPLE && !new RegExp(process.env.SAMPLE).test(name)) continue;
      const isMobile = width < 960;
      const es = (i % 2 === 0) === (engine === chromium);
      const p = await browser.newPage({
        baseURL,
        viewport: { width, height },
        locale: es ? "es-EC" : "en-US",
        hasTouch: isMobile,
        isMobile,
        reducedMotion: "reduce",
      });
      p.setDefaultTimeout(7000);
      p.on("pageerror", (e) => failures.push([name, e.message]));
      const go = async (route) => {
        await p.goto("/#" + route);
        await p
          .locator('main[data-area="' + route + '"] h1')
          .first()
          .waitFor({ state: "visible" });
        await p.evaluate(async () => {
          await document.fonts.ready;
          scrollTo(0, 0);
          await new Promise(requestAnimationFrame);
        });
      };
      const button = (n) => p.getByRole("button", { name: n, exact: true });
      const activate = async (target) => {
        if (isMobile) await target.tap();
        else if (engine === webkit) await target.press("Enter");
        else await target.click();
      };
      const snap = async (state, selector, required = true) => {
        await p.evaluate(async () => {
          await document.fonts.ready;
          scrollTo(0, 0);
          await new Promise(requestAnimationFrame);
        });
        const result = await p.evaluate((sel) => {
          const board = document.querySelector(".chess");
          const grid = board?.getBoundingClientRect();
          const action = document.querySelector(sel)?.getBoundingClientRect();
          const nav = document.querySelector("nav").getBoundingClientRect();
          const bottom = nav.width > innerWidth * 0.8 && nav.top > innerHeight * 0.5 ? nav.top : innerHeight;
          const cells = board
            ? [...board.querySelectorAll(".cell")].filter((cell) => {
                const r = cell.getBoundingClientRect();
                return cell.contains(document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2));
              }).length
            : undefined;
          return {
            locale: document.documentElement.lang,
            theme: document.documentElement.dataset.theme,
            overflow: document.documentElement.scrollWidth - innerWidth,
            strip: Math.round(bottom),
            cells,
            size: grid ? Math.round(grid.width) : null,
            square: grid ? Math.abs(grid.height - grid.width) < 1 : true,
            boardVisible: grid ? grid.top >= -1 && grid.bottom <= bottom + 1 : true,
            actionBottom: action ? Math.round(action.bottom) : null,
            actionVisible: !!action && action.height > 0 && action.top >= -1 && action.bottom <= bottom + 1,
          };
        }, selector);
        const row = { name, width, height, state, ...result };
        rows.push(row);
        if (
          result.overflow > 0 ||
          !result.square ||
          !result.boardVisible ||
          (result.cells !== undefined && result.cells !== 64) ||
          (required && !result.actionVisible)
        ) {
          failures.push(row);
          console.log("CHECK", JSON.stringify(row));
        }
        if ([0, 2, 4, 7, 8].includes(i) || !result.actionVisible)
          await p.screenshot({
            path: dir + "/" + name + "-" + state + ".png",
            animations: "disabled",
            scale: "css",
          });
      };
      await go("settings");
      if ((i % 3 === 0) === (engine === chromium))
        await p.getByLabel(es ? "Tema" : "Theme").selectOption("true");
      await go("today");
      await snap("start", ".taskActions");
      for (const sq of ["f1", "b5"]) await activate(p.locator('[data-square="' + sq + '"]'));
      await p.locator(".task .negative").waitFor();
      await snap("miss", ".taskActions");
      await activate(button(es ? "Ver pista" : "Get a hint"));
      await snap("hint", ".taskActions");
      for (const sq of ["f1", "c4"]) await activate(p.locator('[data-square="' + sq + '"]'));
      await button(es ? "Continuar" : "Continue").waitFor();
      await snap("retry", ".taskActions");
      await go("games");
      await activate(button(es ? "Cargar demo" : "Load demo"));
      await activate(p.locator(".tf-game").filter({ hasText: "Maple" }).getByRole("button").first());
      await activate(button(es ? "Analizar partida" : "Analyze game"));
      await button(es ? "Reintentar" : "Retry").waitFor({ timeout: 25000 });
      await snap("review", ".rv-actions .primary");
      await activate(p.locator(".rv-navigation > summary"));
      await snap("review-nav", ".rv-nav");
      for (const section of [
        "repertoire",
        "plans",
        "puzzles",
        "settings",
        "insights",
        "openings",
        "welcome",
        "progress",
        "practice",
      ]) {
        await go(section);
        await snap(section, "main h1", false);
      }
      console.log(name, "complete");
      await p.close();
    }
  } finally {
    await browser.close();
  }
}
await Promise.all([sweep(webkit), sweep(chromium)]);
rows.sort((a, b) => a.name.localeCompare(b.name) || a.state.localeCompare(b.state));
await writeFile(dir + "/measurements.json", JSON.stringify({ rows, failures }, null, 2));
console.log(rows.length, "samples", failures.length, "issues");
expect(failures).toEqual([]);
