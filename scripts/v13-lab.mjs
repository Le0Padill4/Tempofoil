// Local navigation, synthetic guest only. The longest observed event is not field INP.
import { chromium, webkit, firefox, expect } from "@playwright/test";
import { once } from "node:events";
import { resolve } from "node:path";
import { createApp } from "../server/index.mjs";
const server = createApp({ dist: resolve(process.argv[2] ?? "dist"), dataDir: ":memory:" });
server.listen(0, "127.0.0.1");
await once(server, "listening");
const baseURL = "http://127.0.0.1:" + server.address().port;
try {
  for (const engine of [chromium, webkit, firefox]) {
    const browser = await engine.launch();
    try {
      for (const width of [390, 1440]) {
        const page = await browser.newPage({
          baseURL,
          locale: "es-EC",
          viewport: { width, height: width === 390 ? 844 : 900 },
          reducedMotion: "reduce",
          serviceWorkers: "block",
        });
        const errors = [];
        page.on("pageerror", (e) => errors.push(e.message));
        await page.addInitScript(() => {
          const lab = {};
          window.lab = lab;
          for (const [type, name] of [
            ["largest-contentful-paint", "lcpMs"],
            ["layout-shift", "cls"],
            ["event", "longestEventMs"],
            ["longtask", "longestTaskMs"],
          ]) {
            if (!PerformanceObserver.supportedEntryTypes.includes(type)) continue;
            lab[name] = 0;
            new PerformanceObserver((entries) => {
              for (const e of entries.getEntries()) {
                if (type === "layout-shift") {
                  if (!e.hadRecentInput) lab.cls += e.value;
                } else if (type !== "event" || e.interactionId)
                  lab[name] = Math.max(
                    lab[name],
                    type === "largest-contentful-paint" ? e.startTime : e.duration,
                  );
              }
            }).observe({ type, buffered: true, ...(type === "event" ? { durationThreshold: 16 } : {}) });
          }
        });
        await page.goto("/");
        const btn = (name) => page.getByRole("button", { name, exact: true }).first();
        await btn("1200").waitFor();
        await page.evaluate(() => document.fonts.ready);
        await page.waitForTimeout(300);
        for (const label of ["1200", "Continuar", "Continuar como invitado"])
          await (label === "Continuar como invitado"
            ? page.getByRole("button", { name: /^(Continuar como invitado|Empezar sin cuenta)$/ })
            : btn(label)
          ).press("Enter");
        await expect(page.locator(".chess [data-square]")).toHaveCount(64);
        await page.keyboard.press("Tab");
        await page.waitForTimeout(400);
        const metrics = await page.evaluate(() => ({
          ...window.lab,
          overflow: document.documentElement.scrollWidth - innerWidth,
          jsBytes: performance
            .getEntriesByType("resource")
            .filter((e) => e.name.endsWith(".js"))
            .reduce((a, r) => a + r.encodedBodySize, 0),
        }));
        console.log(JSON.stringify({ engine: engine.name(), width, ...metrics, errors }));
        expect(errors).toEqual([]);
        expect(metrics.overflow).toBeLessThanOrEqual(1);
        await page.close();
      }
    } finally {
      await browser.close();
    }
  }
} finally {
  server.close();
}
