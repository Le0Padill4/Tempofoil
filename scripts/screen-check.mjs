import { chromium } from "playwright";
import { AxeBuilder } from "@axe-core/playwright";
const origin = process.env.TEMPOFOIL_ORIGIN || "http://127.0.0.1:4173";
const browser = await chromium.launch();
for (const [width, height, locale] of [
  [1440, 940, "en-US"],
  [390, 844, "es-EC"],
]) {
  const context = await browser.newContext({ locale, viewport: { width, height } });
  const p = await context.newPage();
  p.on("pageerror", (e) => console.log(e.message));
  p.on("console", (e) => {
    if (e.type() === "error") console.log(e.text().slice(0, 250));
  });
  await p.goto(origin + "/");
  await p.waitForSelector("h1");
  for (const route of process.argv.slice(2)) {
    await p.goto(origin + "/#" + route);
    await p.waitForTimeout(400);
    await p.evaluate(() => document.fonts.ready);
    await p.screenshot({ path: "/tmp/tf-" + width + "-" + route + ".png" });
    const audit = await new AxeBuilder({ page: p })
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
      .analyze();
    console.log(
      width,
      route,
      await p.locator("h1").allTextContents(),
      await p.evaluate(() => document.body.scrollWidth),
      audit.violations.map((v) => [
        v.id,
        v.nodes[0]?.html.slice(0, 140),
        v.nodes[0]?.failureSummary?.slice(-180),
      ]),
    );
  }
  await context.close();
}
await browser.close();
