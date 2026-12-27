import { expect, test } from "@playwright/test";

test.use({
  locale: "es-EC",
  viewport: { width: 390, height: 844 },
  isMobile: true,
  hasTouch: true,
  reducedMotion: "reduce",
});

test("a guided Caro-Kann replies automatically, cancels a pending reply and restores the final turn", async ({
  page,
}) => {
  const button = (name: string) => page.getByRole("button", { name, exact: true });
  const square = (name: string) => page.locator(`[data-square="${name}"]`);
  const play = async (from: string, to: string) => {
    await square(from).tap();
    await square(to).tap();
  };
  const automatic = page.getByRole("checkbox", { name: /Respuesta automática/ });
  const cue = page.locator(".task .tf-cue");
  const count = page.locator(".tf-step .count");
  await page.goto("/#openings");
  await page.getByLabel("Buscar aperturas").fill("1.e4 c6 2.d4 d5 3.e5");
  await page.locator(".atl-result").filter({ hasText: "Variante del avance" }).first().tap();
  await expect(page.locator("main h1")).toHaveText("Defensa Caro-Kann: Variante del avance");
  await page.getByLabel("Entrenar con").selectOption("w");
  await button("Lección guiada").tap();

  await expect(count).toHaveText("1 / 3");
  await expect(automatic).toBeChecked();
  await play("e2", "e4");
  await expect(cue).toHaveText("e4 · Correcto");
  await expect(automatic).toHaveAccessibleName(/Respuesta automática · c6/);
  await expect(square("c7")).toHaveAttribute("aria-label", /peón negro/);
  // Let the real guided delay expire without pressing Continue.
  await expect(count).toHaveText("2 / 3", { timeout: 12000 });
  await expect(square("c6")).toHaveAttribute("aria-label", /peón negro, última jugada/);
  await expect(square("e4")).toHaveAttribute("aria-label", /peón blanco/);
  await expect(cue).toHaveText("Juega d4");

  // Advance beyond the pending timer to verify that turning it off actually cancels it.
  await page.clock.install();
  await play("d2", "d4");
  await expect(automatic).toHaveAccessibleName(/Respuesta automática · d5/);
  await page.locator("label.auto-reply").tap({ timeout: 4000 });
  await expect(automatic).not.toBeChecked();
  await page.clock.fastForward(6000);
  await expect(count).toHaveText("2 / 3");
  await expect(cue).toHaveText("d4 · Correcto");
  await expect(square("d7")).toHaveAttribute("aria-label", /peón negro/);
  await button("Continuar").tap();
  await expect(count).toHaveText("3 / 3");
  await expect(square("d5")).toHaveAttribute("aria-label", /peón negro, última jugada/);
  await expect(page.locator("main")).toHaveAttribute("aria-busy", "false");

  await page.reload();
  await expect(count).toHaveText("3 / 3");
  await expect(automatic).toHaveCount(0);
  await expect(cue).toHaveText("Juega e5");
  await expect(square("d5")).toHaveAttribute("aria-label", /peón negro, última jugada/);
  await play("e4", "e5");
  await expect(cue).toHaveText("e5 · Correcto");
  await button("Terminar").tap();
  await expect(page.getByRole("heading", { name: "Sesión completada" })).toBeVisible();
  await expect(page.locator(".tf-finish")).toContainText("Práctica guiada · 3 posiciones");
});
