import { test, expect } from "@playwright/test";
test.use({ locale: "es-EC", hasTouch: true, isMobile: true, viewport: { width: 390, height: 844 } });
test("academy saves a local topic and resumes its hint after offline restart", async ({
  page: firstPage,
  context,
}) => {
  let page = firstPage;
  const btn = (name: string) => page.getByRole("button", { name, exact: true });
  await page.goto("/#learn");
  await page.getByRole("link", { name: /Academia de ajedrez/ }).tap();
  await page.waitForFunction(() => !!navigator.serviceWorker.controller);
  await page.getByLabel("Tema", { exact: true }).selectOption("sacrifice");
  await expect(page.locator(".academy-item")).toHaveCount(1);
  await expect(page.locator(".academy-open")).toContainText("Entregar la dama para dar mate");
  await page.getByLabel("Buscar lecciones").fill("ningún resultado");
  await expect(page.locator(".academy-item")).toHaveCount(0);
  await page.getByLabel("Tema", { exact: true }).selectOption("tactics");
  await page.getByLabel("Buscar lecciones").fill("amenaza");
  await btn("Guardar · Anticipar la amenaza").tap();
  await page.locator(".academy-open").tap();
  await expect(page.locator(".chess")).toBeInViewport({ ratio: 1 });
  await btn("Pista").tap();
  await expect(page.locator(".work-hint")).toBeVisible();
  await expect(page.locator("main")).toHaveAttribute("aria-busy", "false");
  await context.setOffline(true);
  await page.close();
  page = await context.newPage();
  await page.goto("/");
  await expect(page.locator(".home-meta")).toContainText("Pistas 1");
  await expect(page.locator(".home-copy h2")).toHaveText("Anticipar la amenaza");
  await expect(page.locator(".home-begin")).toHaveAttribute("href", "#academy/local-threat");
  await expect(page.locator(".home-begin")).toBeInViewport({ ratio: 1 });
  await expect(page.locator(".home-position .diagram")).toBeVisible();
  await page.locator(".home-options summary").tap();
  await expect(page.locator(".home-options > button")).toBeVisible();
  await page.locator(".home-options summary").tap();
  await page.getByRole("link", { name: /Continuar lección/ }).tap();
  await page.reload();
  await expect(page.locator(".work-hint")).toBeVisible();
  for (const sq of ["h5", "f7"]) await page.locator('[data-square="' + sq + '"]').tap();
  await btn("Siguiente ejercicio").tap();
  await expect(page.getByText("2 / 2", { exact: true })).toBeVisible();
  await btn("Academia").tap();
  await btn("Lecciones guardadas").tap();
  await expect(page.locator(".academy-item")).toHaveCount(1);
  await expect(page.locator(".academy-item")).toContainText("1 / 2");
  await context.setOffline(false);
});
test("the sacrifice course teaches, checks a legal alternative and resumes both sides offline", async ({
  page,
  context,
}) => {
  const btn = (name: string) => page.getByRole("button", { name, exact: true });
  const move = async (from: string, to: string) => {
    for (const s of [from, to]) await page.locator('[data-square="' + s + '"]').tap();
  };
  const status = page.locator('.academy-instructions [role="status"]');
  await page.goto("/#academy/subject-sacrifice");
  await expect(page.locator(".chess")).toBeInViewport({ ratio: 1 });
  await page.waitForFunction(() => !!navigator.serviceWorker.controller);
  await expect(page.locator(".academy-player")).toContainText("Ejemplo guiado");
  await btn("Demostración").tap();
  for (let n = 0; n < 3; n++) await btn("Siguiente jugada").tap();
  await expect(status).toContainText("El caballo de h6 cubre g8");
  await btn("Volver al ejercicio").tap();
  await move("d5", "d4");
  await expect(status).toContainText("no da jaque");
  await move("d5", "g8");
  await expect(page.locator(".academy-surface small")).toContainText(/xg8/);
  await expect(page.locator("main")).toHaveAttribute("aria-busy", "false");
  await context.setOffline(true);
  await page.reload();
  await expect(page.locator(".academy-surface small")).toContainText(/xg8/);
  await move("h6", "f7");
  await btn("Continuar").tap();
  await expect(page.locator(".academy-player")).toContainText("Juegas con negras");
  await expect(page.locator(".academy-instructions")).not.toContainText(/g1|f2/);
  await expect(btn("Demostración")).toHaveCount(0);
  await move("d4", "g1");
  await expect(page.locator(".academy-surface small")).toContainText(/xg1/);
  await move("h3", "f2");
  await btn("Continuar").tap();
  await move("e5", "b8");
  await expect(page.locator(".academy-surface small")).toContainText(/xb8/);
  await move("a6", "c7");
  await btn("Terminar").tap();
  await expect(page.locator(".academy")).toContainText("3/3");
  await expect(page.locator(".academy")).toContainText("Próximo repaso");
  await expect(page.locator("main")).toHaveAttribute("aria-busy", "false");
  await page.reload();
  await expect(page.locator(".academy")).toContainText("Intentos · 7");
  await context.setOffline(false);
});
