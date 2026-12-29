import { expect, test } from "@playwright/test";
test.use({ locale: "es-EC", viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });

test("the saved Italian and the played Spanish are compared on the same decision in a finished PGN", async ({
  page,
}, info) => {
  const button = (name: string) => page.getByRole("button", { name, exact: true }).first();
  const id = "f21db3f039822f3d";
  await page.goto("/#study/" + id + "/w/at-4");
  for (const square of ["f1", "c4"]) await page.locator('.ds [data-square="' + square + '"]').tap();
  await expect(page.locator(".ds-status")).toContainText("Correcto");
  await expect(page.locator("main")).toHaveAttribute("aria-busy", "false");
  await page.goto("/#games");
  await button("Pegar PGN").tap();
  await page
    .getByLabel("Texto PGN")
    .fill('[White "Sol"]\n[Black "Río"]\n[Result "1/2-1/2"]\n\n1.e4 e5 2.Nf3 Nc6 3.Bb5 a6 1/2-1/2');
  await button("Importar PGN").tap();
  await expect(page.locator(".batch strong")).toContainText("1/1", { timeout: 30000 });
  await page.goto("/#games");
  await page.locator(".tf-game").filter({ hasText: "Río" }).getByRole("button").first().tap();
  const lesson = page.locator(".rv-study-lesson");
  await expect(lesson).toContainText("Primera diferencia con lo estudiado");
  await lesson.locator("summary").tap();
  await expect(lesson).toContainText("Otra continuación puede ser igual de buena.");
  await expect(lesson.locator("details a")).toHaveAttribute("href", "#study/" + id + "/w");
  await expect(lesson.locator("a").first()).not.toHaveAttribute("href", "#study/" + id + "/w");
  await lesson.scrollIntoViewIfNeeded();
  await page.screenshot({ path: info.outputPath("game-lesson.png") });
  await lesson.getByRole("button", { name: /Lección · [AB]c4/ }).tap();
  await expect(page.locator('.rv-board [data-square="c4"]')).toHaveAttribute("aria-label", /alfil blanco/);
  await button("Partida").tap();
  await button("Resumen").tap();
  await lesson.locator("summary").tap();
  await lesson.getByRole("button", { name: /Partida · [AB]b5/ }).tap();
  await expect(page.locator('.rv-board [data-square="b5"]')).toHaveAttribute("aria-label", /alfil blanco/);
});
