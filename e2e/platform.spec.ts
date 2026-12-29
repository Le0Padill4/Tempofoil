import { expect, test } from "@playwright/test";

test.use({
  locale: "es-EC",
  viewport: { width: 390, height: 844 },
  hasTouch: true,
  isMobile: true,
});

const missedMate = `[Event "Control local"]
[White "Nube"]
[Black "Vela"]
[Result "1/2-1/2"]

1. e4 e5 2. Bc4 Nc6 3. Qh5 Nf6 4. Qd1 1/2-1/2`;

test("1200 Elo, PGN, opening practice and persistent retry before the missed mate", async ({ page }) => {
  const button = (name: string) => page.getByRole("button", { name, exact: true });
  const square = (name: string) => page.locator(`[data-square="${name}"]`);
  const play = async (from: string, to: string) => {
    await square(from).tap();
    await square(to).tap();
  };
  const chart = page.locator(".rv-chart input");
  const task = page.locator(".task");
  const saved = () => expect(page.locator("main")).toHaveAttribute("aria-busy", "false");

  await page.goto("/");
  await button("1200").tap();
  await button("Continuar").tap();
  await page.locator(".setup-head summary").click();
  await button("Pegar PGN").tap();
  await page.getByLabel("Texto PGN").fill(missedMate);
  await button("Importar PGN").tap();
  // Wait for the real local engine. This path does not mock any analysis.
  await expect(page.locator(".batch strong")).toHaveText("Análisis completo · 1/1", { timeout: 30000 });
  await page.locator(".custom14 > summary").tap();
  await page.getByLabel("Tus piezas").selectOption("w");
  await page.locator(".setup-plan .primary").tap();
  await expect(task).toContainText("Apertura del alfil");
  await button("Ver pista").tap();
  await button("Ver pieza").tap();
  await button("Ver destino").tap();
  await button("Ver jugada").tap();
  await expect(page.locator(".arrows")).toBeVisible();
  await play("e2", "e4");
  await button("Continuar").tap();
  await play("f1", "c4");
  await button("Terminar").tap();
  await saved();

  await page.goto("/#games");
  await page.locator(".tf-game").filter({ hasText: "Vela" }).getByRole("button").first().tap();
  await page.locator(".rv-sheet > summary").tap();
  await page.locator(".rv-notation button").filter({ hasText: "Qd1" }).tap();
  await expect(chart).toHaveValue("6");
  await expect(page.locator(".rv-coach")).toContainText("Omisión");
  await expect(page.locator(".rv-coach")).not.toContainText("Qxf7#");
  await button("Ver mejor jugada").tap();
  await expect(page.locator(".rv-coach")).toContainText("Qxf7#");
  await button("Antes").tap();
  await expect(square("h5")).toHaveAttribute("aria-label", /dama blanca/);
  await button("Reintentar").tap();
  await expect(task).toBeVisible();
  await expect(square("h5")).toHaveAttribute("aria-label", /dama blanca/);
  await expect(page.locator(".arrows, .chess .board-badge")).toHaveCount(0);
  await expect(task).not.toContainText(/Qxf7|Qd1/);
  await play("h5", "f7");
  await expect(task.locator(".tf-right")).toContainText("Qxf7# · Correcto");
  await expect(task).toContainText("Próximo repaso");
  await saved();
  await page.reload();
  await expect(task.locator(".tf-right")).toContainText("Qxf7# · Correcto");
  await button("Partida de origen").tap();
  await expect(chart).toHaveValue("6");
  await expect(square("h5")).toHaveAttribute("aria-label", /dama blanca/);
});
