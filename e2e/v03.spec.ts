import { test, expect } from "@playwright/test";
test.use({ viewport: { width: 390, height: 844 }, locale: "es-ES", isMobile: true, hasTouch: true });

test("board theme preview, clock placement and existing preferences survive navigation", async ({ page }) => {
  await page.goto("/#today");
  await expect(page.locator("html")).toHaveAttribute("data-palette", "olive");
  const board = page.locator(".chess");
  await expect(board).toBeVisible();
  const box = await board.boundingBox();
  expect(box?.width).toBeGreaterThan(325);
  expect((await page.locator(".study-clock").boundingBox())?.y).toBeLessThan(box?.y ?? 0);
  await page.goto("/#settings");
  for (const [name, pale, dark] of [
    ["linen", "rgb(240, 231, 207)", "rgb(121, 150, 96)"],
    ["classic", "rgb(243, 239, 214)", "rgb(119, 155, 85)"],
    ["blue", "rgb(243, 235, 221)", "rgb(139, 169, 192)"],
    ["jade", "rgb(241, 234, 216)", "rgb(135, 167, 152)"],
    ["sage", "rgb(239, 228, 202)", "rgb(138, 171, 142)"],
    ["walnut", "rgb(247, 232, 207)", "rgb(185, 138, 110)"],
    ["navy", "rgb(165, 183, 202)", "rgb(66, 92, 122)"],
  ]) {
    await page.getByLabel("Colores del tablero").selectOption(name);
    await expect(page.locator(".board-sample > span").first()).toHaveCSS("background-color", pale);
    await expect(page.locator(".board-sample > .deep")).toHaveCSS("background-color", dark);
  }
  await page.getByLabel("Tema").selectOption("true");
  await page.getByLabel("Colores de la app").selectOption("ocean");
  await expect(page.locator("html")).toHaveAttribute("data-palette", "ocean");
  await page.getByLabel("Colores de la app").selectOption("classic");
  await page.getByLabel("Ritmo preferido").selectOption("blitz");
  await expect(page.locator("main")).toHaveAttribute("aria-busy", "false");
  await page.reload();
  await expect(page.getByLabel("Ritmo preferido")).toHaveValue("blitz");
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
  await expect(page.locator("html")).toHaveAttribute("data-palette", "classic");
  await page.goto("/#today");
  await expect(board.locator(".cell.deep:not(.moved)").first()).toHaveCSS(
    "background-color",
    "rgb(66, 92, 122)",
  );
  await expect(board.locator(".cell")).toHaveCount(64);
});

test("history sorting and progress reflect the visible games and persist across analysis", async ({
  page,
}) => {
  await page.goto("/#games");
  await page.getByRole("button", { name: "Cargar demo" }).tap();
  const sort = page.getByLabel("Ordenar partidas");
  const rows = page.locator(".tf-game");
  await expect(rows).toHaveCount(5);
  await expect(page.getByRole("progressbar", { name: "Progreso de análisis" })).toHaveAttribute("max", "5");
  const first = await rows.first().locator("strong").innerText();
  await sort.selectOption("earliest");
  await expect(rows.last().locator("strong")).toHaveText(first);
  await rows.first().getByRole("button").tap();
  await expect(page.locator(".review-page")).toBeVisible();
  await page.locator(".review-heading").getByRole("button").first().tap();
  await expect(sort).toHaveValue("earliest");
  await expect(rows.last().locator("strong")).toHaveText(first);
});

test("returning from a keyboard review restores the same game after the first import", async ({ page }) => {
  await page.goto("/#games");
  await page.getByRole("button", { name: "Cargar demo" }).tap();
  const review = page.locator(".tf-game").first().getByRole("button");
  await review.focus();
  await review.press("Enter");
  await page.locator(".review-heading").getByRole("button").first().tap();
  await expect(review).toBeFocused();
});

test("a hidden guided lesson cancels the automatic reply and resumes with a full delay", async ({ page }) => {
  await page.clock.install();
  await page.goto("/#openings");
  await page.getByLabel("Buscar aperturas").fill("1.e4 c6 2.d4 d5 3.e5");
  await page.locator(".atl-result").filter({ hasText: "Variante del avance" }).first().tap();
  await page.getByLabel("Entrenar con").selectOption("w");
  await page.getByRole("button", { name: "Lección guiada", exact: true }).tap();
  await page.locator("label.auto-reply").tap();
  const cell = (square: string) => page.locator('[data-square="' + square + '"]');
  await cell("e2").tap();
  await cell("e4").tap();
  await expect(cell("e4")).toHaveAccessibleName(/peón blanco/);
  const hide = (hidden: boolean) =>
    page.evaluate((value) => {
      Object.defineProperty(document, "hidden", { value, configurable: true });
      document.dispatchEvent(new Event("visibilitychange"));
    }, hidden);
  await hide(true);
  await page.clock.fastForward(10000);
  await expect(cell("c7")).toHaveAccessibleName(/peón negro/);
  await hide(false);
  await page.clock.fastForward(500);
  await expect(cell("c7")).toHaveAccessibleName(/peón negro/);
  await page.clock.fastForward(5500);
  await expect(cell("c6")).toHaveAccessibleName(/peón negro/);
});
