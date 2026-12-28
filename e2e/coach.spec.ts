import { expect, test, type Page } from "@playwright/test";

test.use({
  locale: "es-EC",
  hasTouch: true,
  isMobile: true,
  viewport: { width: 390, height: 844 },
  reducedMotion: "reduce",
});
const btn = (p: Page, name: string) => p.getByRole("button", { name, exact: true });
const sq = (p: Page, name: string) => p.locator('[data-square="' + name + '"]');
const play = async (p: Page, from: string, to: string) => {
  await sq(p, from).tap();
  await sq(p, to).tap();
};
const saved = async (p: Page) => {
  await expect(p.locator("main")).toHaveAttribute("aria-busy", "false");
};
const shape = async (p: Page) => {
  const rect = await p.locator(".chess").boundingBox();
  expect(rect?.width).toBeGreaterThan((p.viewportSize()?.width ?? 0) * 0.76);
  expect(rect?.height).toBeCloseTo(rect?.width ?? 0, 0);
  expect(await p.locator(".score-meter").evaluate((el) => el.clientHeight)).toBeCloseTo(rect?.height ?? 0, 0);
};
test("Daily lesson, a recall detour, incremental hints, question and one new decision", async ({ page }) => {
  const requests: string[] = [];
  page.on("request", (req) => requests.push(req.url()));
  await page.goto("/#today");
  await expect(page.locator("html")).toHaveAttribute("data-board", "linen");
  const bar = page.locator(".score-meter");
  await expect(bar).toHaveAccessibleName(/Evaluación · Ventaja de las blancas/);
  await shape(page);
  const before = await bar.getAttribute("aria-label");
  await btn(page, "Girar tablero").tap();
  await expect(bar).toHaveAttribute("data-orientation", "b");
  await expect(bar).toHaveAttribute("aria-label", before ?? "");
  await expect(bar).toHaveAttribute("data-edge", "top");
  await page.waitForLoadState("networkidle");
  expect(requests.filter((url) => url.includes("/engine/"))).toHaveLength(0);
  await btn(page, "Aprender esta apertura").tap();
  await expect(page.locator(".lesson-stages [aria-current]")).toHaveText("Aprende");
  await shape(page);
  await expect(page.locator(".tf-cue")).toHaveText("Juega e4");
  await play(page, "e2", "e4");
  await expect(page.locator(".tf-instruction")).toContainText("alfil de f1");
  await btn(page, "Continuar").tap();
  await play(page, "g1", "f3");
  await btn(page, "Continuar").tap();
  await play(page, "f1", "c4");
  await expect(sq(page, "f7")).toHaveAttribute("data-key-square", "true");
  await expect(sq(page, "d5")).toHaveAttribute("data-key-square", "true");
  await btn(page, "Terminar").tap();
  await expect(page.locator(".lesson-check")).toContainText("¿Qué peón");
  await btn(page, "e5").tap();
  await expect(page.locator(".lesson-check [role=status]")).toContainText("Inténtalo");
  await btn(page, "f7").tap();
  await expect(page.locator(".lesson-check [role=status]")).toContainText("c4–d5");
  await btn(page, "Repetir sin pistas").tap();
  await expect(page.locator(".lesson-stages [aria-current]")).toHaveText("Recuerda");
  await expect(page.locator(".tf-response")).not.toContainText("e4");
  await play(page, "e2", "e4");
  await btn(page, "Continuar").tap();
  await play(page, "b1", "c3");
  await expect(page.locator(".opening-correction")).toContainText("vienesa");
  await expect(page.locator(".opening-correction")).not.toContainText("Cf3");
  await expect(sq(page, "b1")).toHaveAccessibleName(/caballo blanco/);
  await btn(page, "Ver pista").tap();
  await btn(page, "Ver pieza").tap();
  await expect(page.locator(".tf-instruction")).toContainText("g1");
  await expect(page.locator(".tf-instruction")).not.toContainText("f3");
  await expect(page.locator(".arrows")).toHaveCount(0);
  await saved(page);
  await page.reload();
  await expect(sq(page, "g1")).toHaveAttribute("data-key-square", "true");
  await btn(page, "Ver destino").tap();
  await btn(page, "Ver jugada").tap();
  await expect(page.locator(".opening-correction")).toContainText("Respuesta de la línea · 2.Cf3");
  await expect(page.locator(".arrows")).toBeVisible();
  await play(page, "g1", "f3");
  await btn(page, "Continuar").tap();
  await play(page, "f1", "c4");
  await btn(page, "Terminar").tap();
  await expect(page.locator(".tf-finish")).toContainText("Practicar posiciones falladas · 1");
  await btn(page, "Aplicar lo aprendido").tap();
  await expect(page.locator(".lesson-stages [aria-current]")).toHaveText("Aplica");
  await expect(page.locator(".tf-chapter")).toContainText("El rival jugó Bc5");
  await expect(page.locator(".tf-response")).not.toContainText("c3");
  await play(page, "c2", "c3");
  await expect(page.locator(".tf-instruction")).toContainText("d4");
  await expect(page.locator(".change-of-plan")).toContainText("f2");
  await btn(page, "Terminar").tap();
  await expect(page.locator(".tf-finish")).not.toContainText("posiciones falladas");
  await btn(page, "Aprender esta variante").tap();
  await expect(page.locator(".tf-cue")).toHaveText("Juega e4");
});

test("Changed Italian reply accepts another verified solution and the recap follows it after reload", async ({
  page,
}) => {
  await page.goto("/#openings/eco/bd1d1cda2b40da6a");
  await page.getByLabel("Entrenar con").selectOption("w");
  await btn(page, "Practicar").tap();
  for (const [from, to] of [
    ["e2", "e4"],
    ["g1", "f3"],
    ["f1", "c4"],
  ]) {
    await play(page, from, to);
    await btn(page, to === "c4" ? "Terminar" : "Continuar").tap();
  }
  await btn(page, "Aplicar lo aprendido").tap();
  await expect(page.locator(".tf-chapter")).toContainText("Antes Bc5 · Ahora Nf6");
  await play(page, "b1", "c3");
  await expect(page.locator(".tf-cue")).toContainText("Nc3 · Correcto");
  await btn(page, "Terminar").tap();
  await saved(page);
  await page.reload();
  await expect(page.locator(".lesson-check")).toContainText("Después de Nc3");
  await expect(sq(page, "c3")).toHaveAccessibleName(/caballo blanco/);
  await expect(sq(page, "d2")).toHaveAccessibleName(/peón blanco/);
  await expect(page.locator(".lesson-finish h2")).toContainText("cuatro caballos");
  await btn(page, "Aprender esta variante").tap();
  await expect(page.locator(".tf-chapter h2")).toContainText("cuatro caballos");
});
