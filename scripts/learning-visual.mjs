// npm run build && node scripts/learning-visual.mjs dist v11
import { resolve } from "node:path";
import { once } from "node:events";
import { writeFile, mkdir } from "node:fs/promises";
import { chromium, webkit, expect } from "@playwright/test";
import { AxeBuilder } from "@axe-core/playwright";
import { createApp } from "../server/index.mjs";
const label = process.argv[3] ?? "v14";
if (!/^v1[1234]$/.test(label)) throw Error("Choose v11, v12, v13 or v14");
const folder = "output/learning/" + label;
await mkdir(folder, { recursive: true });
const server = createApp({ dataDir: ":memory:", dist: resolve(process.argv[2] ?? "dist") });
server.listen(0, "127.0.0.1");
await once(server, "listening");
const baseURL = "http://127.0.0.1:" + server.address().port;
const problems = [],
  checks = [];
async function check(engine, width) {
  const browser = await engine.launch();
  const id = engine.name() + "-" + width;
  try {
    const context = await browser.newContext({
      baseURL,
      locale: "es-EC",
      viewport: { width, height: width === 1440 ? 900 : 844 },
      reducedMotion: "reduce",
      hasTouch: width < 768,
    });
    const page = await context.newPage();
    page.setDefaultTimeout(10000);
    page.on("pageerror", (err) => problems.push({ id, error: err.message }));
    async function snap(name, selector) {
      const target = page.locator(selector).first();
      await target.waitFor();
      await page.evaluate(() => document.fonts.ready);
      await target.evaluate((el) => el.scrollIntoView({ block: "center" }));
      await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
      await page.screenshot({
        path: folder + "/" + id + "-" + name + ".png",
        scale: "css",
        animations: "disabled",
      });
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
      const issues =
        engine === chromium
          ? (
              await new AxeBuilder({ page })
                .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
                .analyze()
            ).violations.map((v) => [v.id, v.nodes[0].target, v.nodes[0].failureSummary])
          : [];
      if (overflow > 1 || issues.length) problems.push({ id, name, overflow, issues });
      checks.push([id, name]);
    }
    await page.goto("/#workshop");
    await snap("workshop", ".work-instructions");
    await page.goto("/#openings/eco/c10facbb8c987e48");
    await page.locator(".dossier summary").first().click();
    await snap("dossier", ".dossier h3");
    await page.goto("/#today");
    for (const square of ["f1", "b5"]) await page.locator('[data-square="' + square + '"]').click();
    if (
      label === "v14" ||
      (await page.getByRole("button", { name: "Ver pieza", exact: true }).count()) ||
      (await page.getByText("¿Qué puede hacer el rival?", { exact: true }).count())
    ) {
      for (const name of ["Ver pista", "Ver pieza", "Ver destino", "Ver jugada"])
        await page.getByRole("button", { name, exact: true }).click();
      await page.getByText("¿Qué puede hacer el rival?", { exact: true }).click();
    }
    await expect(page.locator(".engine-reply")).toContainText("Stockfish", { timeout: 25000 });
    await page.getByText("Comparar variantes", { exact: true }).first().click();
    await snap("compare", ".line-contrast .diagram");
    const routes =
      label === "v11"
        ? []
        : label === "v12"
          ? ["path", "tactics"]
          : ["path", "tactics", "trends", "prepare", "share", "demo"];
    if (label === "v14") routes.push("home", "learn");
    for (const route of routes) {
      await page.goto("/#" + route);
      await snap(route, 'main[data-area="' + route + '"] h1');
    }
  } catch (e) {
    problems.push({ id, error: e.message });
  } finally {
    await browser.close();
  }
}
try {
  await Promise.all([check(chromium, 390), check(chromium, 1440), check(webkit, 390)]);
  await writeFile(folder + "/checks.json", JSON.stringify({ checks, problems }, null, 2));
  console.log(checks.length + " screens", JSON.stringify(problems));
  if (problems.length) process.exitCode = 1;
} finally {
  server.close();
}
