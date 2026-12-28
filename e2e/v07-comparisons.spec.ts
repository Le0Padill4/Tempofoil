import { test, expect } from "@playwright/test";

test.use({ locale: "es-EC", viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
test("compare two positions and replay the contrasting pawn breaks", async ({ page }, info) => {
  await page.goto("/#plans");
  await page.getByRole("button", { name: "Comparar posiciones de apertura" }).tap();
  const q = page.locator(".compare-quiz");
  await expect(q.locator(".diagram")).toHaveCount(2);
  await expect(q).toContainText("Atacar f7");
  await expect(q).not.toContainText("Italiana");
  await q.locator('[data-choice="B"]').tap();
  await expect(q.locator(".comparison-answer")).toContainText("Observa la posición · A");
  await expect(q).toContainText("El peón de d4 ataca e5");
  await q.locator(".comparison-path button").last().tap();
  await expect(q.locator('[data-choice="A"]')).toContainText("5.d4");
  await page.screenshot({ path: `output/playwright/comparisons-${info.project.name}.png` });
  await q.locator('[data-choice="B"]').tap();
  await expect(q).toContainText("caballo de c6");
  await q.getByRole("button", { name: "Siguiente comparación" }).tap();
  await expect(q).toContainText("Panov");
  await q.locator('[data-choice="B"]').tap();
  await expect(q).toContainText("Correcto · B");
  for (const width of [320, 375, 390, 768, 1440]) {
    await page.setViewportSize({ width, height: 844 });
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  }
});
