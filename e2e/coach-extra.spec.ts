import { expect, test, type Page } from "@playwright/test";

test.use({ locale: "es-EC", isMobile: true, hasTouch: true, viewport: { width: 390, height: 844 } });
const caro = "/#study/5d2a5d448cc921a3/b";
const btn = (page: Page, name: string) => page.getByRole("button", { name, exact: true });
const square = (page: Page, name: string) => page.locator(`.ds [data-square="${name}"]`);
async function move(page: Page, from: string, to: string) {
  await square(page, from).tap();
  await square(page, to).tap();
}
async function restore(page: Page, mode: string, ply: number) {
  await expect(page.locator("main")).toHaveAttribute("aria-busy", "false");
  await page.reload();
  await expect(page.locator(".ds")).toHaveAttribute("data-mode", mode);
  await expect(page.locator(".ds")).toHaveAttribute("data-ply", String(ply));
}

test("Black Caro-Kann challenges preserve the block, color, position and incremental hints", async ({
  page,
}) => {
  await page.goto("/#openings");
  await btn(page, "Negras").tap();
  await page.locator(".shelf-lesson").filter({ hasText: "Caro-Kann" }).first().tap();
  await expect(page).toHaveURL(new RegExp(`${caro}$`));
  await btn(page, "Retos guiados").tap();
  const ds = page.locator(".ds");
  await expect(ds).toHaveAttribute("data-ply", "1");
  await expect(ds.locator(".cell").first()).toHaveAttribute("data-square", "h1");
  await expect(square(page, "e4")).toHaveAccessibleName(/peón blanco/i);
  const blocks = ds.locator(".ds-list button");
  await expect(blocks).toHaveText(["Bloque 1 · 10", "Bloque 2 · 10", "Bloque 3 · 5"]);
  await expect(ds.locator(".ds-why")).toContainText("d5");
  for (let i = 0; i < 3; i++) {
    await btn(page, "Pista").tap();
    await expect(ds.locator(".arrows,.score-meter")).toHaveCount(0);
    await expect(square(page, "c6")).toHaveAccessibleName("c6, vacía");
    expect(await ds.locator(".ds-lead").ariaSnapshot()).not.toMatch(/\bc6\b/i);
  }
  await restore(page, "challenge", 1);
  await expect(ds.locator(".ds-why")).toContainText("c7");
  await move(page, "c7", "c6");
  await expect(ds.locator(".ds-status")).toContainText("Correcto");
  await expect(ds.locator(".ds-why")).toContainText("d5");
  await btn(page, "Siguiente").tap();
  await expect(ds).toHaveAttribute("data-ply", "3");
  await expect(square(page, "d4")).toHaveAccessibleName(/peón blanco/i);
  await blocks.nth(1).tap();
  await restore(page, "challenge", 21);
  await expect(blocks.nth(1)).toHaveAttribute("aria-current", "step");
  await expect(ds.locator(".score-meter,.arrows")).toHaveCount(0);
});

test("Black thematic break, explicit educational example and follow-up decisions from the same position", async ({
  page,
}) => {
  await page.goto(caro);
  const ds = page.locator(".ds");
  await btn(page, "Táctica temática").tap();
  await expect(ds).toHaveAttribute("data-mode", "tactics");
  await expect(ds.locator(".ds-why")).toContainText("Ruptura central");
  await expect(ds.locator(".ds-lead")).not.toContainText("d5");
  await move(page, "d7", "d5");
  await expect(ds.locator(".ds-status")).toContainText("Correcto");
  await expect(ds.locator(".ds-why")).toContainText(/Stockfish.*profundidad/);
  await btn(page, "Ver el plan").tap();
  await btn(page, "Pausa").tap();
  await btn(page, "Paso siguiente").tap();
  await expect(ds.locator(".ds-plan .ds-status")).toContainText("2 /");
  await btn(page, "Volver a mi posición").tap();
  await expect(square(page, "d5")).toHaveAccessibleName(/peón negro/i);
  await btn(page, "Partida modelo").tap();
  await expect(ds).toHaveAttribute("data-mode", "model");
  await expect(ds).toContainText(/ejemplo educativo/i);
  await expect(ds.getByRole("link", { name: /Importar una partida terminada/ })).toHaveAttribute(
    "href",
    "#games",
  );
  await expect(ds.locator(".score-meter,.arrows")).toHaveCount(0);
  await move(page, "d7", "d5");
  await expect(ds.locator(".ds-status")).toContainText("Correcto");
  await btn(page, "Siguiente").tap();
  await restore(page, "model", 5);
  await expect(ds.locator(".ds-status")).toContainText("Tu turno");
  await expect(ds.locator(".score-meter,.arrows")).toHaveCount(0);
});

test("leaving Black practice and opening a variation preserves the guided reading position", async ({
  page,
}) => {
  await page.goto(`${caro}/at-3`);
  await btn(page, "Practicar aquí").tap();
  await move(page, "g8", "f6");
  await expect(page.locator(".ds-why")).toContainText("Masi");
  await expect(page.locator(".ds .arrows,.ds .score-meter")).toHaveCount(0);
  await btn(page, "Pista").tap();
  await move(page, "d7", "d5");
  await btn(page, "Volver a mi posición").tap();
  await restore(page, "learn", 3);
  await expect(btn(page, "Reproducción automática")).toBeVisible();
  await btn(page, "Variantes").tap();
  await page.locator('.study-branches a[href*="/from-"]').first().tap();
  await page.getByRole("link", { name: "Volver a mi lección" }).tap();
  await expect(page.locator(".ds")).toHaveAttribute("data-ply", "3");
  await btn(page, "Volver a mi posición").tap();
  await restore(page, "learn", 3);
  await expect(btn(page, "Reproducción automática")).toBeVisible();
  await expect(square(page, "d7")).toHaveAccessibleName(/peón negro/i);
});

test("thematic hints demonstrate the pawn break while the equivalent knight move remains accepted", async ({
  page,
}) => {
  const url = "/#study/845f76970deed137/w/tactics";
  await page.goto(url);
  const ds = page.locator(".ds");
  await expect(ds).toHaveAttribute("data-ply", "4");
  await expect(ds.locator(".ds-why")).toContainText("Ruptura central");
  await btn(page, "Pista").tap();
  await btn(page, "Pista").tap();
  await expect(ds.locator(".ds-why")).toContainText("peón");
  await btn(page, "Pista").tap();
  await expect(ds.locator(".ds-why")).toContainText("d2");
  await btn(page, "Solución").tap();
  await expect(ds.locator(".ds-status")).toContainText("d4");
  await move(page, "d2", "d4");
  await expect(ds.locator(".ds-status")).toContainText("Correcto");
  await btn(page, "Reiniciar").tap();
  await move(page, "b1", "c3");
  await expect(ds.locator(".ds-status")).toContainText("Correcto");
  await expect(ds.locator(".ds-status")).toContainText("Cc3");
});
