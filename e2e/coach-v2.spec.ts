import { expect, test, type Page } from "@playwright/test";
test.use({ locale: "es-EC", isMobile: true, hasTouch: true, viewport: { width: 390, height: 844 } });
const button = (page: Page, name: string) => page.getByRole("button", { name, exact: true }).first();
const at = (page: Page, name: string) => page.locator('[data-square="' + name + '"]');
async function review(page: Page, pgn: string) {
  await page.goto("/#games");
  await button(page, "Pegar PGN").tap();
  await page.getByLabel("Texto PGN").fill(pgn);
  await button(page, "Importar PGN").tap();
  await expect(page.locator(".batch strong")).toContainText("1/1", { timeout: 55000 });
  await page.locator(".tf-game").first().getByRole("button").first().tap();
  await button(page, "Comenzar revisión").tap();
}
test("all four mates can be submitted from one real review and share one FSRS question", async ({ page }) => {
  test.setTimeout(100000);
  await review(
    page,
    '[White "Nube"]\n[Black "Mar"]\n[SetUp "1"]\n[FEN "7k/5K2/6Q1/8/8/8/8/8 w - - 0 1"]\n[Result "1-0"]\n\n1. Qh5# 1-0',
  );
  for (const dest of ["g7", "g8", "h6", "h5"]) {
    await button(page, "Reintentar").tap();
    await at(page, "g6").tap();
    await at(page, dest).tap();
    await expect(page.locator(".tf-response")).toContainText("Correcto");
    await expect(at(page, dest)).toHaveAccessibleName(/dama blanca/);
    await button(page, "Partida de origen").tap();
  }
  await expect(page.locator("main")).toHaveAttribute("aria-busy", "false");
  const memory = await page.evaluate(
    () =>
      new Promise<number>((resolve, reject) => {
        const request = indexedDB.open("tempofoil");
        request.onerror = () => reject(request.error);
        request.onsuccess = () => {
          const db = request.result;
          const stored = db.transaction("profiles").objectStore("profiles").get("local");
          stored.onsuccess = () => resolve(Object.keys(stored.result.data.study.memory).length);
          db.close();
        };
      }),
  );
  expect(memory).toBe(1);
});
test("coach explains the contact mate on the right board and navigates a new line without altering the game", async ({
  page,
}) => {
  test.setTimeout(110000);
  await review(
    page,
    '[White "Nube"]\n[Black "Mar"]\n[Result "1/2-1/2"]\n\n1.e4 e5 2.Bc4 Nc6 3.Qh5 Nf6 4.Qd1 1/2-1/2',
  );
  const coach = page.locator(".v2-coach");
  await expect(coach).not.toContainText(/xf7/);
  await coach.locator("summary").first().tap();
  await coach.locator("select").selectOption("intermediate");
  await coach.locator('[data-question="defense"]').tap();
  await expect(page.locator('.rv-board [data-role="defense"]')).toHaveCount(1);
  await expect(page.locator('.rv-board [data-role="threat"]')).toHaveCount(1);
  await expect(at(page, "f7")).toHaveAccessibleName(/dama blanca/);
  await expect(coach.locator(".coach-answer")).toContainText(/c4/);
  await button(page, "Volver a mi partida").tap();
  await expect(at(page, "h5")).toHaveAccessibleName(/dama blanca/);
  await coach.locator('[data-question="try"]').tap();
  await at(page, "h5").tap();
  await at(page, "h4").tap();
  await expect(coach.locator(".v2-compare")).toContainText("Qh4", { timeout: 35000 });
  await coach.getByRole("button", { name: /Respuesta del rival/ }).tap();
  await expect(page.locator(".rv-walk")).toContainText("Hipótesis");
  await button(page, "Reiniciar variante").tap();
  await button(page, "Lento").tap();
  await button(page, "Reproducir").tap();
  await button(page, "Pausar").tap();
  await button(page, "Volver a la decisión").tap();
  await expect(page.locator(".rv-chart input")).toHaveValue("6");
  await button(page, "Resumen").tap();
  await expect(page.locator(".rv-summary")).toContainText("1/2-1/2");
});
