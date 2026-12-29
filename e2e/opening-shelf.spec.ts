import { expect, test } from "@playwright/test";

test.use({ locale: "es-EC", viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });

test("lesson shelf changes color, restores favorites and links searches to the deep course", async ({
  page,
}) => {
  await page.goto("/#openings");
  await expect(page.getByRole("heading", { name: "Aprende aperturas" })).toBeVisible();
  const grid = page.locator(".shelf-grid");
  const cards = grid.locator(".shelf-lesson");
  await expect(cards).toHaveCount(10);
  expect(await grid.evaluate((el) => getComputedStyle(el).gridTemplateColumns.split(" ").length)).toEqual(2);
  await expect(cards.first()).toHaveAttribute("href", "#study/f21db3f039822f3d/w");
  await expect(cards.first().locator(".diagram [data-trace]")).toHaveCount(2);
  await page.getByRole("button", { name: "Negras", exact: true }).tap();
  await expect(cards.first()).toHaveAttribute("href", "#study/f21db3f039822f3d/b");
  await grid.getByRole("button", { name: /Favorita · Gambito Evans/ }).tap();
  const choose = page.getByLabel("Filtrar lecciones");
  await choose.selectOption("favorites");
  await expect(cards).toHaveCount(1);
  await expect(cards.first()).toHaveAttribute("href", "#study/e87a31e81dd63667/b");
  await page.reload();
  await expect(choose).toHaveValue("favorites");
  await expect(cards.first()).toContainText("Gambito Evans");
  await choose.selectOption("personal");
  await expect(page.locator(".shelf-empty")).toContainText("Importar partidas");
  await choose.selectOption("all");
  for (const query of ["Italian Game", "Apertura italiana"]) {
    await page.getByLabel("Buscar aperturas").fill(query);
    await expect(cards.first()).toHaveAttribute("href", "#study/f21db3f039822f3d/b");
  }
  await page.getByLabel("Buscar aperturas").fill("Defensa berlinesa");
  await expect(cards.first()).toContainText("Defensa berlinesa");
  await cards.first().tap();
  await expect(page).toHaveURL(/#study\/b412f59896861d17\/b$/);
  await expect(page.locator(".chess .cell").first()).toHaveAttribute("data-square", "h1");
});
