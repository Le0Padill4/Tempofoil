import { expect, test } from "@playwright/test";

test.use({ locale: "es-EC", viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });

test("the clock report opens a blind retry at the actual missed mate, even after reloading", async ({
  page,
}, info) => {
  const button = (name: string) => page.getByRole("button", { name, exact: true });
  const pgn =
    '[White "Río"]\n[Black "Brisa"]\n[TimeControl "300+2"]\n[Result "1/2-1/2"]\n\n1. e4 {[%clk 0:04:58]} e5 2. Bc4 {[%clk 0:04:50]} Nc6 3. Qh5 {[%clk 0:00:12]} Nf6 4. Qd1 {[%clk 0:00:10]} 1/2-1/2';
  await page.goto("/");
  await button("1200").tap();
  await button("Continuar").tap();
  await page.locator(".setup-head summary").tap();
  await button("Pegar PGN").tap();
  await page.getByLabel("Texto PGN").fill(pgn);
  await button("Importar PGN").tap();
  await expect(page.locator(".batch strong")).toContainText("1/1", { timeout: 30000 });
  await page.goto("/#insights");
  const report = page.locator("summary").filter({ hasText: "Tus decisiones por fase y tiempo" });
  await report.tap();
  await page.locator("summary").filter({ hasText: "Decisiones con reloj" }).tap();
  const practice = button("Practicar · Con poco tiempo");
  await expect(practice).toBeVisible();
  await page.reload();
  await report.tap();
  await page.locator("summary").filter({ hasText: "Decisiones con reloj" }).tap();
  await expect(practice).toBeVisible();
  await practice.scrollIntoViewIfNeeded();
  await expect(page.locator("body")).toHaveJSProperty("scrollWidth", 390);
  await page.screenshot({ path: info.outputPath("pressure-report.png") });
  await practice.tap();
  await expect(page.locator('.workout [data-square="h5"]')).toHaveAttribute("aria-label", /dama blanca/);
  await expect(page.locator(".workout")).not.toContainText(/Qxf7|Qd1/);
  await expect(page.locator(".workout .arrows,.workout .move-badge")).toHaveCount(0);
  await expect(page.locator(".workout [aria-label*='Qxf7']")).toHaveCount(0);
  await page.screenshot({ path: info.outputPath("pressure-retry.png") });
  await page.locator('.workout [data-square="h5"]').tap();
  await page.locator('.workout [data-square="f7"]').tap();
  await expect(page.locator('.workout [data-square="f7"]')).toHaveAttribute("aria-label", /dama blanca/);
});
