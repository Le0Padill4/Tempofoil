import { expect, test } from "@playwright/test";

test.use({ locale: "es-EC", viewport: { width: 390, height: 844 }, hasTouch: true });

for (const localized of [false, true]) {
  test(
    "daily prompt, history, correction and forcing replies share " +
      (localized ? "Spanish" : "international") +
      " notation",
    async ({ page }) => {
      if (localized) {
        await page.goto("/#settings");
        await page.getByLabel("Notación de revisión").selectOption("es");
        await expect(page.locator("main")).toHaveAttribute("aria-busy", "false");
      }
      await page.goto("/#today");
      const bishop = localized ? "A" : "B";
      const knight = localized ? "C" : "N";
      const move = async (from: string, to: string) => {
        for (const square of [from, to]) await page.locator('[data-square="' + square + '"]').tap();
      };
      await expect(page.locator(".tf-scores [aria-current=step]")).toHaveText(knight + "c6");
      await move("f1", "b5");
      const correction = page.locator(".opening-correction");
      await expect(page.locator(".tf-cue")).toContainText(bishop + "b5");
      await expect(correction).toContainText("3." + bishop + "b5");
      await expect(correction).not.toContainText("c4");
      for (const name of ["Ver pista", "Ver pieza", "Ver destino", "Ver jugada"])
        await page.getByRole("button", { name, exact: true }).tap();
      await expect(correction).toContainText("que con " + bishop + "c4.");
      await expect(correction).toContainText("Respuesta de la línea · 3." + bishop + "c4");
      await correction.getByRole("button", { name: "Reintentar", exact: true }).tap();
      await move("f3", "e5");
      await correction.getByText("¿Qué puede hacer el rival?").tap();
      await expect(correction.locator(".line-contrast p")).toContainText(knight + "xe5");
      await move("f1", "c4");
      await expect(page.locator(".tf-cue")).toContainText(bishop + "c4 · Correcto");
    },
  );
}
