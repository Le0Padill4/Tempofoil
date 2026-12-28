// Same input and viewport for the local 1.3 reference and 1.4 candidate.
import { chromium, webkit, expect } from "@playwright/test";
import { AxeBuilder } from "@axe-core/playwright";
import { once } from "node:events";
import { mkdir, writeFile } from "node:fs/promises";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";

const base = resolve(process.env.TEMPO_BUILD ?? ".");
const before = process.argv.includes("--before");
const { createApp } = await import(pathToFileURL(resolve(base, "server/index.mjs")).href);
const app = createApp({ dataDir: ":memory:", dist: resolve(base, "dist") });
app.listen(0, "127.0.0.1");
await once(app, "listening");
const out = "output/v14/analytics";
const tag = before ? "reference" : "after";
await mkdir(out, { recursive: true });
const samples = [],
  problems = [];
const pgn = ["Ada", "Sol"]
  .map(
    (r, i) =>
      `[White "Tempo"]\n[Black "${r}"]\n[UTCDate "2026.12.2${i}"]\n[UTCTime "16:00:00"]\n[UTCEndDate "2026.12.2${i}"]\n[UTCEndTime "16:05:00"]\n[Result "1/2-1/2"]\n\n1. e4 e5 2. Bc4 Nc6 3. Qh5 Nf6 4. Qd1 1/2-1/2`,
  )
  .join("\n\n");
const sizes = [
  [390, 844],
  [320, 568],
  [375, 667],
  [393, 852],
  [430, 932],
  [844, 390],
  [768, 1024],
  [1024, 768],
  [1440, 900],
  [1920, 1080],
];
async function run(engine) {
  const b = await engine.launch();
  try {
    for (const lang of before ? ["es"] : ["es", "en"]) {
      const es = lang === "es";
      const c = await b.newContext({
        locale: es ? "es-EC" : "en-US",
        viewport: { width: 390, height: 844 },
        hasTouch: true,
        isMobile: true,
        baseURL: "http://127.0.0.1:" + app.address().port,
      });
      const p = await c.newPage();
      p.on("pageerror", (e) => problems.push(e.message));
      p.setDefaultTimeout(12000);
      await p.goto("/#games");
      const btn = (name) => p.getByRole("button", { name, exact: true }).first();
      await btn(es ? "Pegar PGN" : "Paste PGN").tap();
      await p.getByLabel(es ? "Texto PGN" : "PGN text").fill(pgn);
      await btn(es ? "Importar PGN" : "Import PGN").tap();
      await expect(p.locator(".batch strong")).toContainText("2/2", { timeout: 35000 });
      const titles = before
        ? ["Lo que juegas", "Lo que te juegan", "Errores repetidos", "Próxima práctica"]
        : es
          ? ["Lo que juego", "Lo que me juegan", "Errores frecuentes", "Práctica recomendada"]
          : ["What I play", "What I face", "Frequent mistakes", "Recommended practice"];
      for (const light of before ? [false] : [false, true]) {
        if (light) {
          await p.goto("/#settings");
          await p.getByRole("combobox", { name: es ? "Tema" : "Theme", exact: true }).selectOption("true");
        }
        await p.goto("/#insights");
        await p.locator(".tf-insights").waitFor();
        await p.getByText(titles[0], { exact: true }).first().waitFor();
        await p.evaluate(async () => await document.fonts.ready);
        const code = engine.name() + "-" + lang + "-" + (light ? "light" : "dark");
        for (const [width, height] of before ? sizes.slice(0, 1) : sizes) {
          await p.setViewportSize({ width, height });
          await p.evaluate(
            () => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => r()))),
          );
          const result = await p.evaluate((names) => {
            const visible = (e) => e.checkVisibility?.() ?? !!e.getClientRects().length;
            const nodes = [
              ...document.querySelectorAll(".tf-insights h2,.tf-insights h3,.tf-insights summary strong"),
            ];
            const y = names.map((text) => {
              const el = nodes.find((n) => n.textContent === text && visible(n));
              return el ? Math.round(el.getBoundingClientRect().top + scrollY) : null;
            });
            const controls = [...document.querySelectorAll("main button,main summary,main a")].filter(
              (e) => visible(e) && e.getBoundingClientRect().bottom <= innerHeight,
            ).length;
            return {
              y,
              controls,
              top: scrollY,
              documentHeight: document.documentElement.scrollHeight,
              overflow: document.documentElement.scrollWidth - innerWidth,
            };
          }, titles);
          samples.push({ code, width, height, ...result });
          if (result.overflow > 0 || result.y.includes(null)) problems.push({ code, width, result });
          if (width === 390) {
            if (!before) {
              for (const title of titles)
                await expect(p.getByText(title, { exact: true }).first()).toBeInViewport({ ratio: 1 });
              await expect(p.locator(".tf-next .primary")).toBeInViewport({ ratio: 1 });
            }
            console.log(code, result);
            await p.screenshot({ path: `${out}/${tag}-${code}.png` });
            if (es && !light) await p.screenshot({ path: `${out}/${tag}-${code}-full.png`, fullPage: true });
          }
        }
        if (!before) {
          await p.setViewportSize({ width: 390, height: 844 });
          await p.locator(".os-errors > summary").tap();
          await p.locator(".os-occurrence .os-more > summary").first().tap();
          await p.locator(".os-head > summary").first().tap();
          await p.locator(".os-choice > summary").first().tap();
          if (engine === chromium) {
            const { violations } = await new AxeBuilder({ page: p })
              .withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"])
              .analyze();
            for (const v of violations) problems.push({ code, rule: v.id, target: v.nodes[0].target });
          }
          await p.setViewportSize({ width: 320, height: 568 });
          await p.addStyleTag({ content: "html{font-size:125% !important}", type: "text/css" });
          if (await p.evaluate(() => document.documentElement.scrollWidth > innerWidth))
            problems.push({ code, largeText: true });
          await p.reload();
          await p.locator(".tf-insights").waitFor();
          await p.setViewportSize({ width: 390, height: 844 });
        }
      }
      await c.close();
    }
  } finally {
    await b.close();
  }
}
try {
  for (const engine of [chromium, webkit]) await run(engine);
} finally {
  app.close();
  await writeFile(`${out}/${tag}.json`, JSON.stringify({ samples, problems }, null, 2));
  if (problems.length) {
    console.error(problems);
    process.exitCode = 1;
  }
}
