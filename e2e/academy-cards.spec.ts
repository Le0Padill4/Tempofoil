import { expect, test } from "@playwright/test";
test.use({ locale: "es-EC", viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
test("review a hanging queen, then attempt to give it away again", async ({ page }, info) => {
  const button = (name: string) => page.getByRole("button", { name, exact: true });
  const sq = (s: string) => page.locator('[data-square="' + s + '"]');
  await page.goto("/");
  await button("1200").tap();
  await button("Continuar").tap();
  await page.locator(".setup-head summary").tap();
  await button("Pegar PGN").tap();
  await page
    .getByLabel("Texto PGN")
    .fill('[White "Nube"]\n[Black "Sol"]\n[Result "0-1"]\n\n1. e4 e5 2. Qh5 Nc6 3. Qxe5+ Nxe5 0-1');
  await button("Importar PGN").tap();
  await expect(page.locator(".batch strong")).toHaveText("Análisis completo · 1/1", { timeout: 30000 });
  await page.goto("/#games");
  await page.locator(".tf-game").filter({ hasText: "Sol" }).getByRole("button").first().tap();
  await page.locator(".rv-sheet > summary").tap();
  await page.locator(".rv-notation button").filter({ hasText: "Qxe5+" }).tap();
  await expect(page.locator(".rv-message")).toContainText("Error grave");
  await button("Reintentar").tap();
  await sq("h5").tap();
  await sq("e5").tap();
  await expect(page.locator(".tf-cue")).toContainText("Qxe5+");
  await expect(page.locator("main")).toHaveAttribute("aria-busy", "false");
  await page.screenshot({ path: info.outputPath("retry.png") });
  await expect(page.locator(".tf-cue")).toContainText("Vuelve a intentarlo");
  await expect(page.locator(".tf-cue")).not.toContainText("Alternativa válida", { timeout: 2000 });
});
test("a saved branch leads to a related lesson and back to the student's decision", async ({
  page,
}, info) => {
  await page.goto("/#repertoire");
  for (const square of ["d2", "d4", "d7", "d5", "c1", "f4"])
    await page.locator('[data-square="' + square + '"]').tap();
  await page.getByRole("button", { name: "Guardar variante", exact: true }).tap();
  await page.locator(".rep-related summary").tap();
  await page.locator('.rep-related a[href="#academy/subject-position"]').tap();
  await expect(page.locator(".academy-player")).toContainText("Un alfil fuera de la cadena");
  await page.goto("/#academy");
  await page.getByText("Lecciones vinculadas a tu juego", { exact: true }).tap();
  const lessons = page.locator(".academy-related");
  await expect(lessons).toContainText("Un alfil fuera de la cadena");
  await lessons
    .getByRole("button", { name: /Practicar tu repertorio/ })
    .first()
    .tap();
  await expect(page.locator('.chess [data-square="c1"]')).toHaveAttribute("aria-label", /alfil/);
  await expect(page.locator('.chess [data-square="d5"]')).toHaveAttribute("aria-label", /peón/);
  await expect(page.locator(".chess .arrows")).toHaveCount(0);
  await page.screenshot({ path: info.outputPath("personal.png") });
  for (const square of ["c1", "f4"]) await page.locator('.chess [data-square="' + square + '"]').tap();
  await expect(page.locator(".tf-cue")).toContainText("Correcto");
});

test("from a missed mate to a lesson and back to the exact hidden retry", async ({ page }) => {
  const btn = (name: string) => page.getByRole("button", { name, exact: true }).first();
  await page.goto("/#games");
  await btn("Pegar PGN").tap();
  await page
    .getByLabel("Texto PGN")
    .fill('[White "Nube"]\n[Black "Sol"]\n[Result "1/2-1/2"]\n\n1.e4 e5 2.Bc4 Nc6 3.Qh5 Nf6 4.Qd1 1/2-1/2');
  await btn("Importar PGN").tap();
  await expect(page.locator(".batch strong")).toContainText("1/1", { timeout: 30000 });
  await page.goto("/#insights");
  await page.getByText("Tus decisiones por fase y tiempo", { exact: true }).tap();
  await page
    .locator("details > summary")
    .filter({ hasText: /Revisa tu error|Errores por pérdida de puntos/ })
    .first()
    .tap();
  await page.locator('a.train-report[href="#academy/subject-visualization"]').first().tap();
  await expect(page.locator(".academy-player")).toContainText("Ejemplo guiado");
  await page.goto("/#academy");
  await page.getByText("Lecciones vinculadas a tu juego", { exact: true }).tap();
  const link = page
    .locator(".academy-related section")
    .filter({ has: page.locator('a[href="#academy/subject-visualization"]') });
  await link.getByRole("button", { name: /Reintentar una decisión de tus partidas/ }).tap();
  await expect(page.locator(".task")).not.toContainText(/Qxf7|Qd1/);
  await expect(page.locator('.chess [data-square="h5"]')).toHaveAttribute("aria-label", /dama/);
  for (const square of ["h5", "f7"]) await page.locator('.chess [data-square="' + square + '"]').tap();
  await expect(page.locator(".tf-cue")).toContainText("Correcto");
});

test("a key square alternative, an automatic king move and underpromotion without revealing the mate", async ({
  page,
}) => {
  const btn = (name: string) => page.getByRole("button", { name, exact: true });
  const play = async (from: string, to: string) => {
    for (const square of [from, to]) await page.locator('.chess [data-square="' + square + '"]').tap();
  };
  await page.goto("/#academy/subject-endgame");
  await play("e4", "d5");
  await btn("Continuar").tap();
  await play("e7", "e8");
  await expect(page.locator(".academy-surface small")).toContainText("d6");
  await play("e8", "d8");
  await btn("Continuar").tap();
  await play("c7", "c8");
  await page.getByRole("button", { name: /c8=Q/ }).tap();
  await expect(page.locator('.academy-instructions [role="status"]')).toContainText("ahogado");
  await play("c7", "c8");
  await page.getByRole("button", { name: /c8=R/ }).tap();
  await expect(page.locator(".academy-surface small")).toContainText("a6");
  await page.locator(".academy-instructions summary").tap();
  await expect(page.locator(".academy-instructions")).not.toContainText(/a8/);
  await play("c8", "a8");
  await btn("Terminar").tap();
  await expect(page.locator(".academy")).toContainText("3/3");
});
