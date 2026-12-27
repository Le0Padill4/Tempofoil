import { expect, test, type Page } from "@playwright/test";

test.use({
  viewport: { width: 390, height: 844 },
  locale: "es-EC",
  hasTouch: true,
  isMobile: true,
  reducedMotion: "reduce",
});

const button = (page: Page, name: string) => page.getByRole("button", { name, exact: true });
async function play(page: Page, from: string, to: string) {
  for (const square of [from, to]) await page.locator('[data-square="' + square + '"]').tap();
}

test("Explorer keeps a selected line on return, filters favorites and trains the chosen color", async ({
  page,
}) => {
  await page.goto("/#openings");
  const query = page.getByLabel("Buscar aperturas");
  await query.fill("1.e4 c5 2.Cf3 d6 3.d4 cxd4 4.Cxd4 Cf6 5.Cc3 a6");
  const najdorf = page.locator(".atl-result").filter({ hasText: "Najdorf" }).first();
  await expect(najdorf).toBeVisible();
  await button(page, "Filtros").tap();
  await page.getByRole("combobox", { name: "Color", exact: true }).selectOption("b");
  await najdorf.tap();
  await expect(page.getByLabel("Entrenar con")).toHaveValue("b");
  const selected = page.locator(".atl-return .atl-star");
  await selected.tap();
  await expect(selected).toHaveAttribute("aria-pressed", "true");
  await button(page, "Añadir a mi repertorio").tap();
  await expect(page.getByText("Guardada en tu repertorio")).toBeVisible();
  await button(page, "Biblioteca").tap();
  await expect(query).toHaveValue(/Cf3/);
  await query.clear();
  await page.getByLabel("Colección").selectOption("favorites");
  await expect(page.locator(".atl-result")).toHaveCount(1);
  await page.reload();
  await expect(page.getByLabel("Colección")).toHaveValue("favorites");
  await najdorf.tap();
  await expect(page.locator(".chess .cell").first()).toHaveAttribute("data-square", "h1");
  await button(page, "Practicar").tap();
  await expect(page.locator("main")).toHaveAttribute("data-area", "lesson");
  await play(page, "c7", "c5");
  await expect(button(page, "Continuar")).toBeVisible();
});

test("Explorer follows the actual move order through a transposition, then restores the source", async ({
  page,
}) => {
  await page.goto("/#openings");
  await page.getByLabel("Buscar aperturas").fill("Apertura italiana");
  await page.locator(".atl-result").filter({ hasText: "Apertura italiana" }).first().tap();
  const source = await page.locator("main h1").innerText();
  await button(page, "Primera posición").tap();
  for (const move of ["d2d4", "d7d5", "e2e4", "c7c6", "e4e5"])
    await play(page, move.slice(0, 2), move.slice(2));
  await expect(page.locator(".atl-current")).toHaveText(/Transposición .*Caro-Kann.*avance/i);
  await expect(page.locator(".atl-notation button").first()).toHaveText("1.d4");
  await expect(page.locator(".atl-edge").first()).toBeVisible();
  await page.locator(".atl-edge summary").first().tap();
  await expect(page.locator(".atl-edge .atl-branches button").first()).toBeVisible();
  await button(page, "Volver a la línea original").tap();
  await expect(page.locator("main h1")).toHaveText(source);
  await button(page, "Ejercicios").tap();
  await expect(page.locator("main")).toHaveAttribute("data-area", "lesson");
  await expect(page.locator(".chess .cell")).toHaveCount(64);
});
