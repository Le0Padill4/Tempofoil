import { expect, test } from "@playwright/test";

test.use({ locale: "es-EC", viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });

test("el entrenador conserva las tablas y oculta el mate hasta resolver o pedir la jugada", async ({
  page,
}, info) => {
  const button = (name: string) => page.getByRole("button", { name, exact: true });
  const square = (name: string) => page.locator('[data-square="' + name + '"]');
  const pgn =
    '[White "Río"]\n[Black "Brisa"]\n[Result "1/2-1/2"]\n\n1. e4 e5 2. Bc4 Nc6 3. Qh5 Nf6 4. Qd1 1/2-1/2';
  const question = "El caballo está atacando tu dama. ¿Existe una jugada más fuerte que retirarla?";
  await page.goto("/");
  await button("1200").tap();
  await button("Continuar").tap();
  await page.locator(".setup-head summary").tap();
  await button("Pegar PGN").tap();
  await page.getByLabel("Texto PGN").fill(pgn);
  await button("Importar PGN").tap();
  await expect(page.locator(".batch strong")).toContainText("1/1", { timeout: 30000 });
  await page.goto("/#games");
  await page.locator(".tf-game").filter({ hasText: "Brisa" }).getByRole("button").first().tap();
  await expect(page.locator(".rv-summary")).toContainText("1/2-1/2");
  await button("Comenzar revisión").tap();
  await expect(page.locator(".rv-message")).toContainText(question);
  await button("Reintentar").tap();
  const task = page.locator(".task");
  const blind = async () => {
    await expect(square("h5")).toHaveAttribute("aria-label", /dama blanca/);
    await expect(page.locator(".arrows,.chess .board-badge,.workout .move-badge")).toHaveCount(0);
    await expect(page.locator(".workout .score-meter")).toBeHidden();
    await expect(task).not.toContainText(/f7|[QD]d1/);
    expect(await page.locator(".workout").ariaSnapshot()).not.toMatch(/[QD]xf7|[QD]d1/);
  };
  await expect(task).toContainText(question);
  await blind();
  await page.screenshot({ path: info.outputPath("retry.png") });
  await square("h5").tap();
  await square("d1").tap();
  await expect(task).toContainText("Vuelve a intentarlo");
  await button("Reintentar").tap();
  await blind();
  for (const [name, text] of [
    ["Ver pista", "escapatoria"],
    ["Ver pieza", "la dama"],
    ["Ver origen", "Empieza en h5"],
  ]) {
    await button(name).tap();
    await expect(task).toContainText(text);
    await blind();
  }
  await square("h5").tap();
  await square("f7").tap();
  await expect(task.locator(".tf-response")).toContainText(
    /Qxf7#.*caballo de f6.*mate de inmediato.*alfil.*c4–d5–e6–f7.*no puede capturar la dama.*no se puede bloquear.*casilla de escape/,
  );
  await expect(square("f7")).toHaveAttribute("aria-label", /dama blanca/);
  await page.locator(".chess").evaluate(async (board) => {
    await Promise.allSettled(
      board
        .getAnimations({ subtree: true })
        .filter((animation) => animation.effect?.getTiming().iterations !== Infinity)
        .map((animation) => animation.finished),
    );
  });
  await page.screenshot({ path: info.outputPath("mate.png") });
  await expect(page.locator("main")).toHaveAttribute("aria-busy", "false");
  await page.reload();
  await expect(task).toContainText("Qxf7# · Correcto");
  await button("Partida de origen").tap();
  await expect(page.locator(".rv-chart input")).toHaveValue("6");
  await button("Resumen").tap();
  await expect(page.locator(".rv-summary")).toContainText("1/2-1/2");
});
