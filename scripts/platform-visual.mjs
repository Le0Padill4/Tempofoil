// Matched, guest-only captures. All games are local synthetic examples.
import { chromium, webkit, expect } from "@playwright/test";
import { mkdir, writeFile } from "node:fs/promises";
const baseURL = process.argv[2] || "http://127.0.0.1:4173";
if (new URL(baseURL).hostname !== "127.0.0.1") throw Error("Expected local server");
const folder = "output/platform/visual";
const after = "docs/platform/after";
await Promise.all([folder, after].map((dir) => mkdir(dir, { recursive: true })));
const sizes = [
  [320, 568],
  [375, 667],
  [390, 844],
  [430, 932],
  [768, 1024],
  [1024, 768],
  [1440, 900],
  [1920, 1080],
  [844, 390],
];
const results = [],
  issues = [];
async function check(engine) {
  const browser = await engine.launch();
  try {
    for (const [width, height] of sizes) {
      if (process.env.SAMPLE && !new RegExp(process.env.SAMPLE).test(engine.name() + width)) continue;
      const mobile = width < 900;
      const page = await browser.newPage({
        baseURL,
        locale: "es-EC",
        viewport: { width, height },
        hasTouch: mobile,
        isMobile: mobile,
        reducedMotion: "reduce",
        timezoneId: "America/Guayaquil",
      });
      page.setDefaultTimeout(13000);
      page.on("pageerror", (e) => issues.push([width, e.message]));
      const activate = async (el) => {
        if (mobile) await el.tap();
        else await el.press("Enter");
      };
      const go = async (path) => {
        await page.goto("/#" + path);
        await page
          .locator('main[data-area="' + path + '"] h1')
          .first()
          .waitFor();
      };
      const button = (name) => page.getByRole("button", { name, exact: true }).first();
      let light = false;
      const sample = async (name, board = false) => {
        await page.evaluate(async () => {
          await document.fonts.ready;
          window.scrollTo(0, 0);
        });
        await page.waitForTimeout(140);
        const data = await page.evaluate(() => {
          const el = document.querySelector(".chess");
          const rect = el?.getBoundingClientRect();
          const cells = el
            ? [...el.querySelectorAll(".cell")].filter((c) => {
                const r = c.getBoundingClientRect();
                return c.contains(document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2));
              }).length
            : null;
          const block = document.querySelector(
            ".rv-actions .primary,.taskActions button,.rating .primary,.tf-import .primary",
          );
          const r = block?.getBoundingClientRect();
          const visible = r
            ? r.y >= 0 &&
              r.bottom <= innerHeight &&
              block.contains(document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2))
            : null;
          return {
            overflow: document.documentElement.scrollWidth - innerWidth,
            cells,
            side: el?.querySelector(".cell")?.dataset.square,
            size: rect && Math.round(rect.width),
            action: visible,
          };
        });
        const row = { browser: engine.name(), width, height, light, name, ...data };
        results.push(row);
        if (
          data.overflow > 0 ||
          (board && data.cells !== 64) ||
          (data.action === false && (board || name === "rating"))
        ) {
          issues.push(row);
          console.log("CHECK", row);
        }
        const file = width + "-" + name + ".png";
        const image = await page.screenshot({
          path: folder + "/" + engine.name() + "-" + (light ? "light" : "dark") + "-" + file,
          scale: "css",
          animations: "disabled",
        });
        if (engine === chromium && [390, 1440].includes(width) && (!light || name === "analysis"))
          await writeFile(after + "/" + (light ? "light-" : "") + file, image);
      };
      await page.goto("/");
      await button("1200").waitFor();
      await sample("rating");
      await activate(button("1200"));
      await activate(button("Continuar"));
      await page.locator(".tf-import").waitFor();
      await sample("connect");
      await activate(button("Continuar como invitado"));
      await page.locator(".taskActions").waitFor();
      await sample("today", true);
      await go("welcome");
      await sample("welcome");
      await go("openings");
      await page.locator(".atl-result").first().waitFor();
      await sample("openings");
      await go("games");
      await activate(button("Cargar demo"));
      await activate(page.locator(".tf-game button").first());
      await activate(button("Analizar partida"));
      await button("Reintentar").waitFor({ timeout: 30000 });
      await sample("analysis", true);
      const uri = page.url();
      await activate(page.locator(".rv-navigation > summary"));
      await activate(button("Girar tablero"));
      await sample("analysis-black", true);
      await activate(button("Resumen"));
      await page.locator(".class-count").first().waitFor();
      await sample("summary", true);
      await go("settings");
      await page.getByLabel("Tema").selectOption("true");
      light = true;
      await page.goto(uri);
      await button("Reintentar").waitFor();
      await sample("analysis", true);
      await activate(page.locator(".rv-navigation > summary"));
      await activate(button("Girar tablero"));
      await sample("analysis-black", true);
      await go("today");
      await sample("today", true);
      await go("openings");
      await page.locator(".atl-result").first().waitFor();
      await sample("openings");
      await go("insights");
      await page.locator(".tf-family").first().waitFor();
      await sample("insights");
      console.log(engine.name(), width, "checked");
      await page.close();
    }
  } finally {
    await browser.close();
  }
}
await Promise.all([check(chromium), check(webkit)]);
await writeFile(folder + "/results.json", JSON.stringify({ results, issues }, null, 2));
console.log(results.length, "views", issues.length, "issues");
expect(issues).toEqual([]);
