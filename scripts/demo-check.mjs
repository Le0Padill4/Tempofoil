// Use a disposable browser context. No real player or account requests.
import { chromium } from "playwright";
import { AxeBuilder } from "@axe-core/playwright";
import { strict as assert } from "node:assert";
const browser = await chromium.launch();
try {
  const context = await browser.newContext({
    locale: "es-EC",
    hasTouch: true,
    isMobile: true,
    viewport: { width: 390, height: 844 },
  });
  const page = await context.newPage();
  const issues = [];
  page.on("pageerror", (e) => issues.push(e.message));
  const origin = process.env.DEMO_ORIGIN || "http://127.0.0.1:4173";
  const button = (name) => page.getByRole("button", { name, exact: true });
  async function check(phase, selector) {
    await page.evaluate(() => document.fonts.ready);
    if (selector)
      await page
        .locator(selector)
        .first()
        .evaluate((n) => n.scrollIntoView({ block: "start" }));
    await page.waitForTimeout(250);
    const audit = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
      .analyze();
    const problems = audit.violations.map((v) => [
      v.id,
      v.nodes[0].html.slice(0, 100),
      v.nodes[0].failureSummary.slice(-140),
    ]);
    console.log(phase, JSON.stringify(problems));
    issues.push(...problems);
    if (process.env.SHOTS) await page.screenshot({ path: process.env.SHOTS + "/es-" + phase + ".png" });
  }
  await page.goto(origin + "/#games");
  await button("Cargar demo").tap();
  await button("Analizar").first().tap();
  await button("Analizar partida").tap();
  await button("Reintentar").waitFor();
  await check("review", ".rv-board");
  await button("Reintentar").tap();
  await page.getByText("Busca una mejora").first().waitFor();
  await check("lesson", "main");
  for (const sq of ["c4", "f7"]) await page.locator('[data-square="' + sq + '"]').tap();
  await page
    .getByText(/Bxf7\+ · Correcto/)
    .first()
    .waitFor();
  await check("solved", "main");
  await page.getByRole("link", { name: "Volver", exact: true }).tap();
  await page.getByRole("link", { name: "Partidas", exact: true }).tap();
  await page.getByRole("link", { name: "Ver mi informe" }).tap();
  await page.getByText("Práctica recomendada").first().waitFor();
  await check("insights");
  await page
    .getByRole("link", { name: /Progreso/ })
    .first()
    .tap();
  await page
    .getByText(/10 XP ·/)
    .first()
    .waitFor();
  await page.reload();
  await page
    .getByText(/10 XP ·/)
    .first()
    .waitFor();
  await check("progress");
  assert.deepEqual(issues, []);
  console.log("Spanish Chromium touch demo, move 5.Bxf7+, insights, 10 XP after reload and axe passed.");
} finally {
  await browser.close();
}
