import { once } from "node:events";
import { resolve } from "node:path";
import assert from "node:assert/strict";
import { chromium, webkit } from "@playwright/test";
import { createApp } from "../server/index.mjs";
import { fixture } from "./contests-fixture.mjs";

// Isolated authority and synthetic accounts. The normal server has no fixture switch.
const server = createApp({
  archiveServices: true,
  dataDir: ":memory:",
  competitionPolicy: fixture(),
  dist: resolve(process.env.CONTEST_DIST ?? "dist"),
});
server.listen(0, "127.0.0.1");
await once(server, "listening");
const baseURL = "http://127.0.0.1:" + server.address().port;
try {
  for (const engine of [chromium, webkit]) {
    const browser = await engine.launch();
    try {
      for (const spanish of [true, false]) {
        const username = engine.name() + (spanish ? "es" : "en");
        const context = await browser.newContext({
          baseURL,
          hasTouch: true,
          locale: spanish ? "es-EC" : "en-US",
          viewport: spanish ? { width: 390, height: 844 } : { width: 320, height: 568 },
          colorScheme: spanish ? "dark" : "light",
        });
        const headers = { Origin: baseURL, "X-Tempofoil": "1", "X-Tempofoil-Account": username };
        const post = async (route, data) => {
          const response = await context.request.post("/api/" + route, { headers, data });
          assert.equal(response.status(), 200);
        };
        await post("register", { username, password: "test-only-local-account" });
        await post("social/contests/privacy", { audience: "public" });
        const page = await context.newPage();
        page.setDefaultTimeout(5000);
        const errors = [];
        page.on("pageerror", (e) => errors.push(e.message));
        const snap = async (area) => {
          const stats = await page.evaluate(() => ({
            overflow: document.documentElement.scrollWidth - innerWidth,
            cells: document.querySelectorAll(".tf-contest-game .cell").length,
          }));
          assert.equal(stats.overflow, 0);
          if (area === "board") {
            assert.equal(stats.cells, 64);
            const end = await page
              .locator(".tf-contest-game .primary")
              .evaluate((x) => x.getBoundingClientRect().bottom);
            assert.ok(end <= page.viewportSize().height - 60, "submit button " + end);
          }
          await page.screenshot({ path: "output/leo/contests/" + username + "-" + area + ".png" });
        };
        const button = (es, en) => page.getByRole("button", { name: spanish ? es : en, exact: true }).first();
        if (!spanish) {
          await page.goto("/#settings");
          await page.getByLabel("Theme").first().selectOption("true");
          await page.locator("html[data-theme=light] main[aria-busy=false]").waitFor();
        }
        await page.goto("/#social/contests");
        await button("Inscribirme", "Join").waitFor();
        await snap("menu");
        await button("Inscribirme", "Join").tap();
        await button("Empezar", "Start").tap();
        await page.locator(".tf-contest-game").waitFor();
        await snap("board");
        for (const sq of ["e2", "e4"]) await page.locator('[data-square="' + sq + '"]').tap();
        await button("Enviar respuesta", "Submit answer").tap();
        await page
          .locator(".tf-contests article")
          .filter({ hasText: /28 (puntos|points)/ })
          .first()
          .waitFor();
        await snap("result");
        await button("Tabla", "Standings").tap();
        await page
          .locator(".tf-contests tbody")
          .filter({ hasText: "@" + username })
          .waitFor();
        await snap("rank");
        assert.deepEqual(errors, []);
        console.log(username, "OK");
        await context.close();
      }
    } finally {
      await browser.close();
    }
  }
} finally {
  server.close();
}
