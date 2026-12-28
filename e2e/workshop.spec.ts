import { expect, test } from "@playwright/test";
test("the workshop keeps alternatives separate, replays a legal response and opens recall", async ({
  page,
}) => {
  await page.goto("/#workshop");
  const mode = page.getByLabel("Training mode");
  await expect(mode.locator("option")).toHaveCount(15);
  await mode.selectOption("opening");
  for (const s of ["f1", "b5"]) await page.locator('[data-square="' + s + '"]').click();
  const status = page.locator(".work-feedback");
  await expect(status).toContainText("Ruy Lopez");
  await expect(page.locator('[data-square="f1"]')).toHaveAttribute("aria-label", /bishop/i);
  for (const s of ["f1", "c4"]) await page.locator('[data-square="' + s + '"]').click();
  await expect(status).toContainText("Correct");
  await page.locator(".work-preview").getByText("Bc5", { exact: true }).click();
  await expect(page.locator('[data-square="c5"]')).toHaveAttribute("aria-label", /black bishop/i);
  await page.getByRole("button", { name: "Memory practice", exact: true }).click();
  await expect(page).toHaveURL(/#lesson/);
  await expect(page.locator('[data-square="f1"]')).toHaveAttribute("aria-label", /bishop/i);
});

test("personal retry uses a genuine missed decision and does not invent a guest history", async ({
  page,
}) => {
  await page.goto("/#workshop");
  await page.getByLabel("Training mode").selectOption("retry");
  await expect(page.getByText("No personal mistakes yet")).toBeVisible();
  await page.goto("/#today");
  for (const s of ["f1", "b5"]) await page.locator('[data-square="' + s + '"]').click();
  await expect(page.locator(".tf-response")).toBeVisible();
  await expect(page.locator("main")).toHaveAttribute("aria-busy", "false");
  await page.goto("/#workshop");
  await page.getByLabel("Training mode").selectOption("retry");
  await page.getByRole("button", { name: "Retry this position" }).click();
  await expect(page.locator('[data-square="f1"]')).toHaveAttribute("aria-label", /bishop/i);
  await expect(page.locator('[data-square="c6"]')).toHaveAttribute("aria-label", /black knight/i);
});

test.describe("Spanish workshop", () => {
  test.use({ locale: "es-EC", hasTouch: true, viewport: { width: 390, height: 844 } });
  test("progressive hints, automatic forced king reply and second move of a mate", async ({ page }) => {
    await page.goto("/#workshop");
    await page.getByLabel("Modo de práctica").selectOption("tactics");
    const btn = (name: string) => page.getByRole("button", { name, exact: true });
    const touch = async (...squares: string[]) => {
      for (const s of squares) await page.locator('[data-square="' + s + '"]').tap();
    };
    await btn("Pista").tap();
    await expect(page.locator(".work-hint")).toContainText("jaque");
    await expect(page.locator("[data-key-square]")).toHaveCount(0);
    await btn("Ver pieza").tap();
    await expect(page.locator("[data-key-square]")).toHaveCount(1);
    await btn("Ver destino").tap();
    await expect(page.locator(".chess .arrows")).toHaveCount(0);
    await btn("Ver flecha").tap();
    await expect(page.locator("[data-key-square]")).toHaveCount(3);
    await touch("c4", "f7");
    await expect(page.locator('[data-square="e7"]')).toHaveAttribute("aria-label", /rey negro/);
    await touch("c3", "d5");
    await expect(page.locator(".work-feedback")).toContainText("Correcto");
    await expect(page.locator(".work-board")).toContainText("Jaque mate");
    await expect(page.locator(".work-preview [aria-current]")).toHaveText("Cd5#");
  });
  test("navigation cancels the rival response and the two move orders can be compared", async ({ page }) => {
    await page.goto("/#workshop");
    const menu = page.getByLabel("Modo de práctica");
    await menu.selectOption("tactics");
    for (const s of ["c4", "f7"]) await page.locator('[data-square="' + s + '"]').tap();
    await menu.selectOption("transpose");
    await page.locator(".work-compare button").last().tap();
    await page.getByRole("button", { name: "Misma posición" }).tap();
    await expect(page.locator(".work-feedback")).toContainText("Correcto");
    await page.getByRole("button", { name: "Siguiente ejercicio" }).tap();
    await page.getByRole("button", { name: "Posiciones distintas" }).tap();
    await expect(page.locator(".work-feedback")).toContainText("Correcto");
    await expect(page.locator(".work-preview [aria-current]")).toHaveText("Inicio");
  });
});
