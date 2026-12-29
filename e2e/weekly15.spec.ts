import { expect, test } from "@playwright/test";

test.use({ locale: "es-EC", hasTouch: true, isMobile: true, viewport: { width: 390, height: 844 } });
test("comparison uses rolling periods, all practice attempts and completed games matching the filters", async ({
  page,
}) => {
  await page.goto("/?tour=1#trends");
  const results = page.getByRole("region", { name: "Resumen de progreso" });
  const analyzed = results
    .getByRole("row", { name: /Partidas analizadas/ })
    .getByRole("cell")
    .last();
  await expect(analyzed).toHaveText(/^[0-6]\/6$/);
  await expect(results.getByText("Aplicadas en partida")).toBeInViewport();
  await expect(results).toContainText("2/6 cada una");
  await expect(results.getByRole("button")).toHaveCount(0);
  await page.getByRole("button", { name: "30 días" }).tap();
  await expect(analyzed).toHaveText(/^[0-7]\/7$/);
  await page.getByRole("button", { name: "90 días" }).tap();
  await expect(analyzed).toHaveText(/^[0-8]\/8$/);
  await page.getByRole("combobox", { name: "Color" }).selectOption("b");
  await expect(analyzed).toHaveText(/^[0-2]\/2$/);
  await expect(results).toContainText("4/5");
});
test("empty report describes missing data and links to training", async ({ page }) => {
  await page.goto("/#trends");
  await expect(page.locator(".roll-summary")).toContainText("Sin partidas fechadas");
  await page.locator(".roll-summary a").tap();
  await expect(page).toHaveURL(/#home$/);
});
