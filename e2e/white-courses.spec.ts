import { test, expect, type Page } from "@playwright/test";

test.use({
  locale: "es-EC",
  hasTouch: true,
  isMobile: true,
  viewport: { width: 390, height: 844 },
  reducedMotion: "reduce",
});
const button = (page: Page, name: string) => page.getByRole("button", { name, exact: true });
async function play(page: Page, uci: string) {
  for (const square of [uci.slice(0, 2), uci.slice(2)])
    await page.locator('[data-square="' + square + '"]').tap();
}

test("Italian course from the first move, blind recall, plan check and a new White decision", async ({
  page,
}) => {
  await page.goto("/#openings");
  await page.getByRole("link", { name: /Aprende con blancas/ }).tap();
  await page.getByLabel("Primera jugada de blancas").selectOption("e4");
  await page.getByLabel("Buscar curso").fill("Italiana");
  const card = page.locator(".ws-shelf a").filter({ hasText: "Apertura italiana" });
  await expect(card).toHaveCount(1);
  await expect(card).toHaveAttribute("href", /^#study\/[^/]+\/w$/);
  await page.locator(".ws-shelf .ws-long").first().tap();
  await expect(page.locator(".ws-plan")).toContainText("f7");
  await expect(page.locator(".ws-moment")).toContainText("alfil de f1");
  const white = ["e2e4", "g1f3", "f1c4", "c2c3", "d2d4", "c3d4"];
  const black = ["e7e5", "b8c6", "f8c5", "g8f6", "e5d4"];
  const square = (s: string) => page.locator('[data-square="' + s + '"]');
  for (const [i, uci] of white.entries()) {
    await play(page, uci);
    if (!black[i]) break;
    await expect(square(black[i].slice(0, 2))).toHaveAccessibleName(/negro/);
    await button(page, "Continuar").tap();
    await expect(square(black[i].slice(2))).toHaveAccessibleName(/negro, última jugada/);
    await expect(page.locator(".ws-reply p")).not.toBeEmpty();
  }
  await button(page, "Practicar la línea").tap();
  await expect(page.locator(".workout")).toHaveAttribute("data-lesson", "recall");
  for (const [i, uci] of white.entries()) {
    await expect(page.locator(".score-meter")).toHaveAttribute("data-orientation", "w");
    await expect(page.locator(".coach-message")).not.toContainText(uci.slice(2));
    await expect(page.locator(".arrows")).toHaveCount(0);
    await play(page, uci);
    await expect(page.locator(".tf-cue")).toContainText("Correcto");
    await button(page, black[i] ? "Continuar" : "Terminar").tap();
    if (i === 2) {
      await expect(page.locator("main")).toHaveAttribute("aria-busy", "false");
      await page.reload();
      await expect(page.locator(".tf-step .count")).toHaveText("4 / 6");
    }
  }
  await expect(page.locator(".lesson-check")).toContainText("¿Por qué preparar d4 con c3");
  await button(page, "Para bloquear al alfil de c4").tap();
  await expect(page.locator(".lesson-check [role=status]")).toContainText("Inténtalo");
  await button(page, "Para recapturar atacando al alfil").tap();
  await expect(page.locator(".lesson-check [role=status]")).toContainText("c5");
  await expect(page.locator(".lesson-stages [aria-current]")).toHaveText("Variantes");
  await page.locator(".ws-toggle").tap();
  await page.getByLabel("Buscar variante").fill("Evans");
  await expect(page.locator(".ws-other a").first()).toContainText("Evans");
  await page.locator(".lesson-branches a").first().tap();
  await expect(page.locator(".ws-plan")).toContainText("4.d3 en lugar de c3");
  await expect(square("e2")).toHaveAccessibleName(/peón blanco/);
  await button(page, "Lección guiada").tap();
  await expect(page.locator(".tf-cue")).toHaveText("Juega e4");
  await play(page, "e2e4");
  await button(page, "Continuar").tap();
  await expect(page.locator(".lesson-purpose")).toContainText("Negras · e5");
  await expect(page.locator(".tf-cue")).toHaveText("Juega Cf3");
});

test("The last black reply is visible without inventing another white decision", async ({ page }) => {
  await page.goto("/#openings/learn/e3a0ba24f855d474");
  await button(page, "De memoria").tap();
  await play(page, "e2e4");
  await button(page, "Continuar").tap();
  await expect(page.locator('.workout [data-square="f5"]')).toHaveAccessibleName(/peón negro/);
  await expect(page.locator(".tf-cue")).toContainText("Negras · f5");
  await expect(page.locator(".tf-instruction")).toContainText("Stockfish");
  await button(page, "Terminar").tap();
  await expect(page.locator(".lesson-check")).toContainText("¿Qué debilidad");
  await expect(page.locator(".lesson-branches h3")).toContainText("Una sola línea");
});

test("A historical White error is not a required answer", async ({ page }) => {
  await page.goto("/#openings/learn/1c98dd354bfeb24b");
  await button(page, "4.Cxe5").tap();
  await expect(page.locator(".ws-moment")).toContainText("Stockfish");
  await expect(page.locator(".ws-moment")).not.toContainText("Nxe5");
  await button(page, "Lección guiada").tap();
  for (const uci of ["e2e4", "g1f3", "c2c4"]) {
    await play(page, uci);
    await button(page, "Continuar").tap();
  }
  await expect(page.locator(".tf-cue")).not.toContainText("Cxe5");
  await play(page, "f3e5");
  await expect(page.locator(".tf-cue")).toContainText("Vuelve a intentarlo");
  await expect(page.locator('[data-square="f3"]')).toHaveAccessibleName(/caballo blanco/);
});
