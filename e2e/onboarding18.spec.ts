import { test, expect, type Page } from "@playwright/test";
test.use({ locale: "es-EC", hasTouch: true, isMobile: true, viewport: { width: 390, height: 844 } });
const tap = (p: Page, name: string) => p.getByRole("button", { name, exact: true }).tap();
const saved = (p: Page) => expect(p.locator("main")).toHaveAttribute("aria-busy", "false");
test("interrupted level and personalization survive reopening, Back and explicit deep links", async ({
  page,
  context,
}) => {
  await page.goto("/");
  await tap(page, "1200");
  await tap(page, "Continuar");
  await expect(page.locator(".setup-head")).toBeVisible();
  await saved(page);
  await page.close();
  const p = await context.newPage();
  await p.goto("/");
  await expect(p.locator(".setup-head")).toBeVisible();
  await p.goBack();
  await expect(p.getByLabel("Elo exacto")).toHaveValue("1200");
  await tap(p, "Continuar");
  await tap(p, "Importar desde Chess.com");
  await expect(p.getByLabel("Usuario público")).toBeVisible();
  await p.goBack();
  await expect(p.locator(".setup-head")).toBeVisible();
  await p.goto("/#openings");
  await expect(p.locator("main")).toHaveAttribute("data-area", "openings");
  await p.goto("/");
  await tap(p, "Empezar sin cuenta");
  await expect(p.locator(".task")).toContainText("f7");
  await saved(p);
  await p.goBack();
  await expect(p.locator("main")).toHaveAttribute("data-area", "home");
});
test("unknown rating begins with an explanation at the starting position", async ({ page }) => {
  await page.goto("/");
  await tap(page, "No sé mi Elo");
  await tap(page, "Empezar sin cuenta");
  await expect(page.locator("[data-square=e2] .piece")).toBeVisible();
  await expect(page.locator(".task")).toContainText(/peón|centro/i);
});
test("empty public history offers an immediate exercise and no invented result", async ({ page }) => {
  await page.route("**/pub/player/nube/games/**", (r) => r.fulfill({ json: { archives: [] } }));
  await page.goto("/");
  await tap(page, "1200");
  await tap(page, "Continuar");
  await tap(page, "Importar desde Chess.com");
  await page.getByLabel("Usuario público").fill("Nube");
  await tap(page, "Importar partidas");
  await expect(page.getByText(/No encontramos partidas terminadas/)).toBeVisible();
  await tap(page, "Empezar sin cuenta");
  await expect(page.locator(".chess")).toBeVisible();
});
