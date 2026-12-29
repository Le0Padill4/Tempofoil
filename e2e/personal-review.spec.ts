import { expect, test, type Page } from "@playwright/test";
test.use({ locale: "es-EC", viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });

async function reviewed(page: Page) {
  const button = (name: string) => page.getByRole("button", { name, exact: true });
  const pgn =
    '[White "Río"]\n[Black "Brisa"]\n[Result "1/2-1/2"]\n\n1. e4 e5 2. Bc4 Nc6 3. Qh5 Nf6 4. Qd1 1/2-1/2';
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
  const lesson = page.locator(".rv-study-lesson");
  await expect(lesson).toContainText("Última jugada del catálogo");
  await expect(lesson).toContainText("Primera pérdida clara");
  await expect(lesson.locator("a").first()).toHaveAttribute("href", /^#study\/[a-z0-9-]+\/w$/);
  await button("Comenzar revisión").tap();
  await expect(page.locator(".rv-chart input")).toHaveValue("6");
  return button;
}

test("personal review teaches a missed mate, steps through legal branches and saves only the analysis", async ({
  page,
}, info) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  const button = await reviewed(page);
  const queen = (sq: string) => page.locator(`[data-square="${sq}"]`);
  const coach = page.locator(".rv-coach");
  await expect(coach).not.toContainText("Qxf7#");
  await expect(page.locator(".rv-message")).toContainText("Qd1");
  await page.screenshot({ path: info.outputPath("decision.png") });
  await button("¿Por qué?").tap();
  const detail = page.locator(".rv-insight");
  await expect(detail).toContainText(/h5.*d1.*dama.*f6/);
  await expect(detail).toContainText(/Qxf7#.*alfil.*c4–d5–e6–f7.*rey.*e8.*capturar la dama.*jaque/);
  await expect(detail).toContainText("No hay respuesta registrada.");
  await detail.scrollIntoViewIfNeeded();
  await page.screenshot({ path: info.outputPath("explanation.png") });
  await button("Comparar variantes").tap();
  const line = page.locator(".rv-walk");
  await expect(queen("h5")).toHaveAttribute("aria-label", /dama blanca/);
  await button("Avanzar en la línea").tap();
  await expect(queen("f7")).toHaveAttribute("aria-label", /dama blanca/);
  await expect(page.locator(".rv-board .score-meter")).toHaveAttribute("aria-label", /Jaque mate/);
  await page.locator(".chess").evaluate(async (board) => {
    await Promise.allSettled(
      board
        .getAnimations({ subtree: true })
        .filter((animation) => animation.effect?.getTiming().iterations !== Infinity)
        .map((animation) => animation.finished),
    );
  });
  await page.screenshot({ path: info.outputPath("lines.png") });
  await line.getByRole("button", { name: /Partida registrada.*Qd1/ }).tap();
  await expect(queen("d1")).toHaveAttribute("aria-label", /dama blanca/);
  await button("Retroceder en la línea").tap();
  await expect(queen("h5")).toHaveAttribute("aria-label", /dama blanca/);
  await line.getByRole("button", { name: /Respuesta del motor/ }).tap();
  await page.keyboard.press("ArrowRight");
  await expect(queen("d1")).toHaveAttribute("aria-label", /dama blanca/);
  await button("Avanzar en la línea").tap();
  await expect(line.locator(".rv-steps")).toContainText("2/");
  await line.getByRole("button", { name: "Volver a la decisión" }).tap();
  await button("Profundizar análisis").tap();
  const focused = page.locator(".rv-focused");
  await expect(focused).toContainText("Qxf7#", { timeout: 30000 });
  await expect(focused.locator(".rv-pvs button")).toHaveCount(3);
  await focused.locator(".rv-pvs button").nth(1).tap();
  await expect(line).toContainText("Hipótesis");
  await line.getByRole("button", { name: "Volver a la decisión" }).tap();
  await button("Guardar evaluación más profunda").tap();
  await expect(focused).toHaveCount(0);
  await page.reload();
  await expect(page.locator(".rv-message")).toContainText("Qd1");
  await button("Reintentar").tap();
  await expect(queen("h5")).toHaveAttribute("aria-label", /dama blanca/);
  await expect(page.locator(".task")).not.toContainText(/Qxf7|Qd1/);
  await expect(page.locator(".task .arrows,.task .move-badge")).toHaveCount(0);
  await expect(page.locator(".task .score-meter")).toBeHidden();
  expect(errors).toEqual([]);
});

test("a paused manual review persists within its tab and can be cancelled", async ({ page }) => {
  const button = await reviewed(page);
  await page.locator(".rv-run summary").tap();
  await button("Profundo").tap();
  await button("Volver a analizar").tap();
  const progress = page.locator(".rv-run progress");
  await expect
    .poll(() => progress.evaluate((node: HTMLProgressElement) => node.value), { timeout: 30000 })
    .toBeGreaterThan(0);
  await button("Pausar").tap();
  await expect(button("Reanudar")).toBeVisible();
  const paused = await progress.getAttribute("value");
  await page.reload();
  await expect(button("Reanudar")).toBeVisible();
  await expect(progress).toHaveAttribute("value", String(paused));
  await button("Reanudar").tap();
  await expect(button("Pausar")).toBeVisible();
  await page.locator(".rv-run").getByRole("button", { name: "Cancelar" }).tap();
  await page.reload();
  await expect(button("Volver a analizar")).toBeVisible();
  await expect(button("Reanudar")).toHaveCount(0);
});
