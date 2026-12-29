import { createApp } from "../server/index.mjs";
import { chromium, webkit } from "playwright";
import { once } from "node:events";
import { mkdirSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
const label = process.argv[2] || "after";
const folder = "output/personal/" + label + "-screens";
mkdirSync(folder, { recursive: true });
const server = createApp({ dist: resolve(process.argv[3] || "dist"), dataDir: ":memory:" });
server.listen(0, "127.0.0.1");
await once(server, "listening");
const baseURL = "http://127.0.0.1:" + server.address().port;
const metrics = [],
  errors = [];
try {
  for (const engine of [chromium, webkit]) {
    const b = await engine.launch();
    try {
      for (const [width, height] of [
        [390, 844],
        [320, 568],
        [430, 932],
        [844, 390],
        [768, 1024],
        [1440, 900],
      ]) {
        const p = await b.newPage({
          baseURL,
          viewport: { width, height },
          hasTouch: width !== 1440,
          isMobile: width !== 1440,
          locale: "es-EC",
          reducedMotion: "reduce",
          serviceWorkers: "block",
        });
        const name = engine.name() + "-" + width;
        p.on("pageerror", (e) => errors.push([name, e.message]));
        for (const dest of [
          "",
          "openings",
          "openings/london",
          "academy",
          "games",
          "progress",
          ...(label === "before" ? [] : ["study/f21db3f039822f3d/w"]),
        ]) {
          const start = performance.now();
          await p.goto("/#" + dest);
          await p.locator("main").first().waitFor();
          if (dest.startsWith("study/")) await p.locator(".ds-board .chess").waitFor();
          if (dest === "openings/london") await p.locator(".ws-board .chess").waitFor();
          if (dest === "academy") {
            await p.locator(".academy-filters").waitFor();
            await p.getByText("Cargando más lecciones…").waitFor({ state: "hidden" });
            if (label !== "before")
              await p
                .getByText("Entregar la dama para dar mate", { exact: false })
                .first()
                .waitFor({ state: "attached" });
          }
          await p.evaluate(() => document.fonts.ready);
          await p.waitForTimeout(300);
          const state = await p.evaluate(() => ({
            title: document.querySelector("h1")?.textContent,
            overflow: document.documentElement.scrollWidth - innerWidth,
            squares: document.querySelectorAll(".chess [data-square]").length,
            load: performance.getEntriesByType("navigation")[0]?.loadEventEnd,
            heap: performance.memory?.usedJSHeapSize,
          }));
          metrics.push({ name, dest, ms: Math.round(performance.now() - start), ...state });
          await p.screenshot({
            path: folder + "/" + name + "-" + (dest || "start").replaceAll("/", "-") + ".png",
            animations: "disabled",
            scale: "css",
          });
        }
        await p.close();
      }
    } finally {
      await b.close();
    }
  }
} finally {
  server.close();
  writeFileSync(folder + "/results.json", JSON.stringify({ metrics, errors }, null, 2));
  if (errors.length || metrics.some((r) => r.overflow > 1)) process.exitCode = 1;
  console.log(
    metrics.length,
    errors,
    metrics.filter((r) => r.overflow > 1),
  );
}
