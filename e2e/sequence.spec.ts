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
  await expect(automatic).not.toBeChecked();
  await page.locator("label.auto-reply").tap();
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

test("London teaches the idea first, waits for Continue, then tests the same line and offers only white chapters", async ({
  page,
}) => {
  const button = (name: string) => page.getByRole("button", { name, exact: true });
  const square = (name: string) => page.locator('[data-square="' + name + '"]');
  const play = async (uci: string) => {
    await square(uci.slice(0, 2)).tap();
    await square(uci.slice(2)).tap();
  };
  const white = ["d2d4", "g1f3", "c1f4", "e2e3", "b1d2", "c2c3"];
  const black = ["d7d5", "g8f6", "c7c5", "b8c6", "e7e6"];
  await page.goto("/#openings");
  await page.getByRole("link", { name: /Sistema Londres con blancas/ }).tap();
  await expect(page.locator(".ws-plan")).toContainText("triángulo");
  await expect(page.locator(".ws-moment")).toContainText("alfil de c1");
  await play("b2b4");
  await expect(page.locator(".ws-moment")).toContainText("Polaca");
  await expect(square("b2")).toHaveAccessibleName(/peón blanco/);
  for (const [i, move] of white.entries()) {
    await play(move);
    if (!black[i]) break;
    if (!i) {
      await expect(square("e5")).toHaveAttribute("data-key-square", "true");
      await page.reload();
      await expect(square("d4")).toHaveAccessibleName(/peón blanco/);
    }
    await expect(square(black[i].slice(0, 2))).toHaveAccessibleName(/negro/);
    await button("Continuar").tap();
    await expect(square(black[i].slice(2))).toHaveAccessibleName(/negro, última jugada/);
  }
  await expect(page.locator(".ws-moment")).toContainText("triángulo");
  await button("Practicar la línea").tap();
  await expect(page.locator(".workout")).toHaveAttribute("data-lesson", "recall");
  await expect(page.locator(".tf-response")).not.toContainText("d4");
  for (const [i, move] of white.entries()) {
    await expect(page.locator(".arrows")).toHaveCount(0);
    await expect(page.locator(".score-meter")).toHaveAttribute("data-orientation", "w");
    await play(move);
    await expect(page.locator(".tf-cue")).toContainText("Correcto");
    await button(black[i] ? "Continuar" : "Terminar").tap();
  }
  await button("Para que el peón no lo bloquee").tap();
  await expect(page.locator(".lesson-answers [data-correct=true]")).toHaveCount(1);
  const options = page.locator(".lesson-branches a");
  await expect(options).toHaveCount(4);
  await options.first().tap();
  await expect(page.locator(".ws-plan")).toContainText("2.Af4 en lugar de Cf3");
  await button("De memoria").tap();
  await expect(page.locator(".tf-chapter")).toContainText("Londres acelerado");
  await play("d2d4");
  await button("Continuar").tap();
  await play("g1f3");
  await expect(page.locator(".tf-response")).toContainText("orden clásico");
  await play("c1f4");
  await expect(page.locator(".tf-cue")).toContainText("Af4 · Correcto");
});

test("White and Black slide through the board on separate taps and neither replays on reload", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/#openings/london");
  await page.getByRole("button", { name: "Lección guiada", exact: true }).tap();
  await page.locator(".workout .chess").waitFor();
  // Observe the genuine rendered SVG at intermediate positions. The same
  // board node must survive the change from the player's turn to the reply.
  const seen = await page.locator(".chess").evaluateHandle((board) => {
    const observed = new Set<string>();
    const check = () => {
      if (!board.isConnected) return;
      for (const square of ["d4", "d5"]) {
        const target = board.querySelector('[data-square="' + square + '"]');
        const pawn = target?.querySelector(".piece");
        if (!target || !pawn) continue;
        const r = target.getBoundingClientRect();
        const y = pawn.getBoundingClientRect();
        const step = (y.top + y.height / 2 - (r.top + r.height / 2)) / r.height;
        const distance = step * (square === "d4" ? 1 : -1);
        if (distance > 0.1 && distance < 1.9) observed.add(square);
      }
      if (observed.size < 2) requestAnimationFrame(check);
    };
    requestAnimationFrame(check);
    return observed;
  });
  for (const square of ["d2", "d4"]) await page.locator('[data-square="' + square + '"]').tap();
  await expect.poll(() => seen.evaluate((s) => s.has("d4"))).toBeTruthy();
  await page.getByRole("button", { name: "Continuar", exact: true }).tap();
  await expect.poll(() => seen.evaluate((s) => s.has("d5"))).toBeTruthy();
  await seen.dispose();
  await expect(page.locator("main")).toHaveAttribute("aria-busy", "false");
  await page.reload();
  await expect(page.locator(".tf-cue")).toHaveText("Juega Cf3");
  expect(
    await page.locator(".chess .piece").evaluateAll((els) => els.flatMap((el) => el.getAnimations()).length),
  ).toBe(0);
});
