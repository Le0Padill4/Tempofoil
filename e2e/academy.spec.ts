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
