import assert from "node:assert/strict";
import { once } from "node:events";
import { mkdirSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { chromium, webkit, expect } from "@playwright/test";
import { createApp } from "../server/index.mjs";

const dir = "output/coach22/visual";
mkdirSync(dir, { recursive: true });
const server = createApp({ dist: resolve("dist"), dataDir: ":memory:" });
server.listen(0, "127.0.0.1");
await once(server, "listening");
const baseURL = "http://127.0.0.1:" + server.address().port;
const cases = [],
  errors = [];
try {
  for (const engine of [chromium, webkit]) {
    const browser = await engine.launch();
    try {
      for (const [width, height] of [
        [320, 568],
        [390, 844],
        [430, 932],
        [844, 390],
        [768, 1024],
        [1440, 900],
      ]) {
        const page = await browser.newPage({
          baseURL,
          locale: "es-EC",
          isMobile: width !== 1440,
          hasTouch: true,
          viewport: { width, height },
          reducedMotion: "reduce",
        });
        page.setDefaultTimeout(12000);
        const btn = (name) => page.getByRole("button", { name, exact: true });
        const label = engine.name() + "-" + width;
        page.on("pageerror", (e) => errors.push([label, e.message]));
        async function shot(name) {
          await page.evaluate(() => document.fonts.ready);
          await page.evaluate(() => scrollTo(0, 0));
          await page.waitForTimeout(100);
          const info = await page.evaluate(() => {
            const rect = (selector) => document.querySelector(selector)?.getBoundingClientRect();
            const b = rect(".ds .chess"),
              cta = rect(".ds-actions .primary"),
              nav = rect(".top nav");
            return {
              overflow: document.documentElement.scrollWidth - innerWidth,
              board: b?.width,
              action: cta?.bottom,
              limit: nav && nav.width > innerWidth * 0.8 ? nav.top : innerHeight,
            };
          });
          cases.push({ label, name, ...info });
          await page.screenshot({ path: dir + "/" + label + "-" + name + ".png", animations: "disabled" });
        }
        await page.goto("/#openings");
        await page.locator(".shelf-lesson").first().waitFor();
        await shot("library");
        await page.goto("/#study/f21db3f039822f3d/w/at-6");
        await btn("Practicar aquí").waitFor();
        await shot("coach");
        await btn("Practicar aquí").tap();
        await shot("ask");
        for (const s of ["c2", "c3"]) await page.locator('[data-square="' + s + '"]').tap();
        await expect(page.locator(".ds-status")).toContainText("Correcto");
        await btn("Ver el plan").tap();
        await btn("Pausa").tap();
        for (let i = 0; i < 4; i++) await btn("Paso siguiente").tap();
        await expect(page.locator(".ds-plan")).toContainText("Ab4+");
        await shot("plan");
        await page.goto("/#settings");
        await page.getByLabel("Tema").selectOption("true");
        await page.goto("/#study/5d2a5d448cc921a3/b/at-1");
        await expect(page.locator(".ds .cell").first()).toHaveAttribute("data-square", "h1");
        await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
        await shot("black");
        await page.close();
      }
    } finally {
      await browser.close();
    }
  }
} finally {
  server.close();
  writeFileSync(dir + "/screens.json", JSON.stringify({ cases, errors }, null, 2));
}
console.log(
  cases.length,
  errors,
  cases.filter((c) => c.overflow > 1 || c.action > c.limit + 1),
);
assert.equal(errors.length, 0);
assert.equal(cases.length, 60);
assert.equal(cases.filter((c) => c.overflow > 1 || c.action > c.limit + 1).length, 0);
