import { expect, test, type Page } from "@playwright/test";

test.use({
  locale: "es-EC",
  hasTouch: true,
  isMobile: true,
  viewport: { width: 390, height: 844 },
  reducedMotion: "reduce",
});
const button = (page: Page, name: string) => page.getByRole("button", { name, exact: true });
const square = (page: Page, sq: string) => page.locator('.chess [data-square="' + sq + '"]');
const play = async (page: Page, from: string, to: string) => {
  await square(page, from).tap();
  await square(page, to).tap();
};
const noSolution = async (page: Page) => {
  // Include closed <details> and accessible labels. Natural board coordinates
  // remain available to screen readers.
  const text = await page
    .locator(".workout")
    .evaluate((el) =>
      [
        el.textContent,
        ...Array.from(el.querySelectorAll("[aria-label], [title], [alt]"), (n) =>
          [n.getAttribute("aria-label"), n.getAttribute("title"), n.getAttribute("alt")].join(" "),
        ).filter((label) => !/^c4[, ]/.test(label)),
      ].join(" "),
    );
  expect(text).not.toMatch(/c4/i);
  await expect(page.locator(".chess .arrows,.engine-reply,.diagram")).toHaveCount(0);
};

test("Italian bishop objective accepts a retry after the Spanish alternative without giving away the answer", async ({
  page,
}) => {
  await page.goto("/#today");
  await expect(page.locator(".tf-instruction")).toContainText(
    "¿Cómo desarrollarías el alfil para presionar el punto débil f7?",
  );
  await noSolution(page);
  const rect = await page.locator(".chess").boundingBox();
  await play(page, "f1", "b5");
  await expect(page.locator(".tf-cue")).toHaveText("Bb5 · Alternativa válida");
  await expect(page.locator(".tf-instruction")).toContainText(/Española.*c6.*f7/);
  await expect(page.locator(".tf-response .negative,.tf-response .engine-reply")).toHaveCount(0);
  await expect(page.locator(".tf-response")).not.toContainText(/Error grave|Mala jugada/);
  await expect(square(page, "f1")).toHaveAccessibleName(/alfil/);
  await noSolution(page);
  expect(await page.locator(".chess").boundingBox()).toEqual(rect);
  await play(page, "f1", "c4");
  await expect(page.locator(".tf-cue")).toHaveText("Bc4 · Correcto");
  await expect(page.locator(".tf-instruction")).toContainText(/c4–d5–e6–f7.*Solo el rey/);
  for (const sq of ["c4", "d5", "e6", "f7"])
    await expect(square(page, sq)).toHaveAttribute("data-key-square", "true");
  await expect(button(page, "Continuar")).toBeInViewport({ ratio: 1 });
  await button(page, "Continuar").tap();
  await expect(page.locator(".count")).toHaveText(/2\s*\//);
});

test("four levels of help preserve the timer, position, and current hint through an offline pause and reload", async ({
  page,
  context,
}) => {
  await page.goto("/#today");
  await page.waitForFunction(() => navigator.serviceWorker.controller);
  await button(page, "Ver pista").tap();
  await expect(page.locator(".tf-instruction")).toContainText("casilla inicial");
  await expect(page.locator("[data-key-square]")).toHaveCount(0);
  await noSolution(page);
  await button(page, "Ver pieza").tap();
  await expect(square(page, "f1")).toHaveAttribute("data-key-square", "true");
  await noSolution(page);
  await expect(page.locator(".study-clock")).not.toContainText("0:00");
  await page.locator(".study-clock").tap();
  const paused = page.getByRole("heading", { name: /En pausa/ });
  const clock = await paused.innerText();
  await expect(page.locator("main")).toHaveAttribute("aria-busy", "false");
  await context.setOffline(true);
  await page.reload();
  await expect(paused).toHaveText(clock);
  await button(page, "Reanudar").tap();
  await expect(square(page, "f1")).toHaveAttribute("data-key-square", "true");
  await expect(square(page, "c6")).toHaveAccessibleName(/caballo negro/);
  await noSolution(page);
  await button(page, "Ver destino").tap();
  await expect(square(page, "c4")).toHaveAttribute("data-key-square", "true");
  await expect(page.locator(".chess .arrows")).toHaveCount(0);
  await expect(page.locator(".tf-response")).not.toContainText(/(A|B)c4/);
  await button(page, "Ver jugada").tap();
  await expect(page.locator(".tf-instruction")).toHaveText("Bc4");
  await expect(page.locator(".tf-response")).toContainText("c4–d5–e6–f7");
  await expect(page.locator(".chess .arrows")).toHaveCount(1);
  await expect(page.locator("main")).toHaveAttribute("aria-busy", "false");
  await page.reload();
  await expect(page.locator(".tf-instruction")).toHaveText("Bc4");
  await play(page, "f1", "c4");
  await expect(page.locator(".tf-cue")).toContainText("Correcto");
});
