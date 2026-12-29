import { expect, test } from "@playwright/test";
test.use({ locale: "es-EC", viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
test("before, played, solution and retry stay synchronized at the missed mate", async ({ page }, info) => {
  const button = (name: string) => page.getByRole("button", { name, exact: true });
  const sq = (s: string) => page.locator(`[data-square="${s}"]`);
  const stage = (s: string) => page.locator(`[data-stage="${s}"]`);
  const chart = page.locator(".rv-chart input");
  await page.goto("/");
  await button("1200").tap();
  await button("Continuar").tap();
  await page.locator(".setup-head summary").tap();
  await button("Pegar PGN").tap();
  await page
    .getByLabel("Texto PGN")
    .fill(
      '[White "Nube"]\n[Black "Sol"]\n[Result "1/2-1/2"]\n\n1. e4 e5 2. Bc4 Nc6 3. Qh5 Nf6 4. Qd1 1/2-1/2',
    );
  await button("Importar PGN").tap();
  await expect(page.locator(".batch strong")).toHaveText("Análisis completo · 1/1", { timeout: 30000 });
  await page.goto("/#games");
  await page.locator(".tf-game").filter({ hasText: "Sol" }).getByRole("button").first().tap();
  await page.locator(".rv-sheet > summary").tap();
  await page.locator(".rv-notation button").filter({ hasText: "Qd1" }).tap();
  await stage("before").tap();
  await expect(chart).toHaveValue("6");
  await expect(sq("h5")).toHaveAttribute("aria-label", /dama blanca/);
  await expect(page.locator(".rv-board .arrows,.chess .move-badge")).toHaveCount(0);
  await expect(page.locator(".rv-coach")).not.toContainText("Qxf7#", { useInnerText: true });
  await stage("played").tap();
  await expect(chart).toHaveValue("7");
  await expect(sq("d1")).toHaveAttribute("aria-label", /dama blanca/);
  await expect(sq("d1").locator(".move-badge")).toHaveAttribute("aria-label", "Omisión");
  await stage("solution").tap();
  await expect(sq("f7")).toHaveAttribute("aria-label", /dama blanca/);
  await expect(page.locator(".rv-board .score-meter")).toHaveAttribute("aria-label", /Jaque mate/);
  await expect(chart).toHaveValue("7");
  await expect(page.locator(".rv-notation [aria-pressed=true]")).toContainText("Qxf7#");
  await expect(page.locator(".rv-coach")).toContainText("Qxf7#");
  await expect(page.locator(".rv-coach")).toContainText("Qd1");
  await page.screenshot({ path: `output/playwright/v04-${info.project.name}-mobile.png` });
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.screenshot({ path: `output/playwright/v04-${info.project.name}-desktop.png` });
  await button("Reintentar").tap();
  await expect(sq("h5")).toHaveAttribute("aria-label", /dama blanca/);
  await expect(page.locator(".task")).not.toContainText(/Qxf7|Qd1/);
  await expect(page.locator(".task .arrows,.task .move-badge")).toHaveCount(0);
  await expect(page.locator(".task .score-meter")).toBeHidden();
  await button("Ver pista").tap();
  await expect(page.locator(".task")).not.toContainText(/Qxf7|Qd1/);
  await sq("h5").tap();
  await sq("f7").tap();
  await expect(page.locator(".lesson-report")).toContainText("Qd1");
  await expect(page.locator(".lesson-report")).toContainText("Tu reintento · Qxf7#");
});
