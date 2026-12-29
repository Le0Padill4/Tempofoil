import { expect, test } from "@playwright/test";
test.use({ locale: "es-EC", viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
test("asking about a move keeps the game intact and drops stale marks on navigation", async ({
  page,
}, info) => {
  const btn = (name: string) => page.getByRole("button", { name, exact: true });
  const slot = page.locator(".position-coach");
  const at = (s: string) => page.locator('.rv-board [data-square="' + s + '"]');
  await page.goto("/#games");
  await btn("Pegar PGN").tap();
  await page
    .getByLabel("Texto PGN")
    .fill(
      '[White "Aster"]\n[Black "Clara"]\n[Result "1/2-1/2"]\n\n1. e4 e5 2. Bc4 Nc6 3. Qh5 Nf6 4. Qd1 1/2-1/2',
    );
  await btn("Importar PGN").tap();
  await expect(page.locator(".batch strong")).toContainText("1/1", { timeout: 30000 });
  await page.locator(".tf-game").first().getByRole("button").first().tap();
  await btn("Comenzar revisión").tap();
  await expect(slot).not.toContainText("xf7");
  await slot.locator("summary").first().tap();
  await expect(slot.locator(".coach-questions button")).toHaveCount(6);
  await btn("¿Por qué esta jugada es mejor?").tap();
  await expect(slot.locator(".coach-answer p").first()).toContainText("mate");
  await expect(at("f7")).toHaveAttribute("data-key-square", "true");
  await btn("¿Qué pasa si juego esta otra?").tap();
  await at("h5").tap();
  await at("d1").tap();
  await expect(slot.locator(".coach-answer strong").first()).toContainText("d1");
  await expect(at("h5")).toHaveAttribute("aria-label", /dama/);
  await btn("Comparar con Stockfish").tap();
  await expect(slot.locator(".coach-pv")).toHaveCount(3, { timeout: 15000 });
  await expect(slot.locator(".coach-pv").first()).toContainText("xf7#");
  await page.screenshot({ path: info.outputPath("coach.png"), fullPage: true });
  await btn("Decisión anterior").tap();
  await expect(slot.locator(".coach-answer")).toHaveCount(0);
  await expect(page.locator(".rv-board [data-key-square]")).toHaveCount(0);
  await page.locator(".rv-sheet > summary").tap();
  await expect(page.locator(".rv-notation button").last()).toContainText("Qd1");
});
