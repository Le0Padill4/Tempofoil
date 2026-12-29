import { expect, test } from "@playwright/test";
import { readFile } from "node:fs/promises";
test.use({ hasTouch: true, viewport: { width: 390, height: 844 } });
test("Caro-Kann folders, graph and favorite survive PGN round trip with both paths", async ({
  page,
  browser,
}, info) => {
  const button = (name: string) => page.getByRole("button", { name, exact: true });
  await page.goto("/#repertoire");
  await page.locator(".rep-pgn summary").tap();
  await page
    .getByLabel("PGN text")
    .fill('[Event "One"]\n\n1. e4 c6 2.d4 d5 {A} 3.e5 *\n\n[Event "Two"]\n\n1.d4 d5 2.e4 c6 {B} 3.e5 *');
  await button("Import branches").tap();
  await page.locator(".rep-collections > summary").tap();
  await button("Favorite position").tap();
  await button("Prefer e4").tap();
  await button("Save branch").tap();
  await page.getByLabel("Copy all branches to").fill("Club");
  await button("Duplicate repertoire").tap();
  await page.getByLabel("View repertoire").selectOption("Club");
  const dl = page.waitForEvent("download");
  await button("Export repertoire").tap();
  const pgn = await readFile(await (await dl).path(), "utf8");
  expect(pgn).toContain('StudyStars "0"');
  expect(pgn).toContain('StudyPreferred "0"');
  const clean = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  await clean.goto(page.url());
  await clean.locator(".rep-pgn summary").click();
  await clean.getByLabel("PGN text").fill(pgn);
  await clean.getByRole("button", { name: "Import branches" }).click();
  await expect(clean.getByLabel(/Saved branches/).locator("option")).toHaveCount(3);
  await clean.locator(".rep-navigation button").last().click();
  await clean.locator(".branch-map summary").click();
  await expect(clean.locator(".branch-route")).toHaveCount(2);
  await clean.getByRole("button", { name: "Zoom in" }).click();
  await clean.locator(".branch-route").last().locator("button").first().click();
  await expect(clean.getByLabel("Note for this position")).toHaveValue("B");
  await clean.screenshot({ path: info.outputPath("graph.png") });
  await clean.close();
  await page.reload();
  await page.locator(".rep-collections > summary").tap();
  await expect(button("Favorite position")).toHaveAttribute("aria-pressed", "true");
  await expect(page.getByLabel("Repertoire for this branch")).toHaveValue("Club");
  await expect(page.locator("html")).toHaveJSProperty("scrollWidth", 390);
});
