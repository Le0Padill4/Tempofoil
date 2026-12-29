import { expect, test } from "@playwright/test";

test.use({ locale: "es-EC", viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
const id = "f21db3f039822f3d";
const common =
  "1.e4 e5 2.Nf3 Nc6 3.Bc4 Bc5 4.c3 Nf6 5.d4 exd4 6.cxd4 Bb4+ 7.Bd2 Bxd2+ 8.Nbxd2 d5 9.exd5 Nxd5 10.Qb3 Na5 11.Qa4+ Nc6 12.O-O O-O 13.Bxd5 Qxd5 14.Rfc1 Be6 15.Rc5 Qd8 16.h3 a6";

for (const side of ["w", "b"]) {
  test(
    "full course, imported PGN deviating on move 17 and progress (" + side + ")",
    async ({ page }, info) => {
      test.setTimeout(90000);
      const button = (name: string) => page.getByRole("button", { name, exact: true }).first();
      const url = "#study/" + id + "/" + side;
      const ply = side === "w" ? "32" : "33";
      const ending = side === "w" ? "17.Rc3" : "17.Re1 Rb8";
      const lesson = page.locator(".ds");
      await page.goto("/" + url);
      const size = Number(await page.locator(".ds-lead progress").getAttribute("max"));
      expect(size).toBeGreaterThanOrEqual(40);
      for (let i = 0; i < size; i++) {
        await expect(lesson).toHaveAttribute("data-ply", String(i));
        await lesson.getByRole("button", { name: "Siguiente", exact: true }).click();
      }
      await expect(page.locator(".ds-status")).toContainText("Línea terminada");
      await expect(page.locator("main")).toHaveAttribute("aria-busy", "false");
      await page.goto("/#games");
      await button("Pegar PGN").tap();
      await page
        .getByLabel("Texto PGN")
        .fill('[White "Sol"]\n[Black "Río"]\n[Result "1/2-1/2"]\n\n' + common + " " + ending + " 1/2-1/2");
      await button(side === "w" ? "Importar PGN" : "Importar con negras").tap();
      const game = page
        .locator(".tf-game")
        .filter({ hasText: side === "w" ? "Río" : "Sol" })
        .first();
      await expect(game).toBeVisible();
      await page.goto("/#progress");
      const progress = page.locator(".opening-transfer");
      await expect(progress).toContainText("Primera diferencia con lo estudiado · 17");
      await expect(progress).toContainText(side === "w" ? "Blancas" : "Negras");
      await expect(progress.getByRole("link", { name: /Estudiar desde esta posición/ })).toHaveAttribute(
        "href",
        url + "/review-" + ply,
      );
      await progress.scrollIntoViewIfNeeded();
      await page.screenshot({ path: info.outputPath("progress-" + side + ".png") });
      await page.goto("/#games");
      // Opening evidence is already visible above. Wait for the real preview
      // before entering the game summary, otherwise it opens the live board.
      await expect(page.locator(".batch")).toHaveAttribute(
        "data-analysis-state",
        /standard|verifying|complete|insufficient/,
        { timeout: 30000 },
      );
      await game.getByRole("button").first().tap();
      const review = page.locator(".rv-study-lesson");
      await expect(review).toContainText("Primera diferencia con lo estudiado · 17", { timeout: 35000 });
      const link = review.getByRole("link", { name: "Practicar la apertura completa" });
      await expect(link).toHaveAttribute("href", url + "/practice-" + ply);
      await link.scrollIntoViewIfNeeded();
      await page.screenshot({ path: info.outputPath("review-" + side + ".png") });
      await link.tap();
      await expect(lesson).toHaveAttribute("data-mode", "recall");
      await expect(lesson).toHaveAttribute("data-ply", ply);
      await expect(page.locator(".ds-lead progress")).toHaveAttribute("max", String(size));
      await expect(page.locator(".ds-status")).toContainText("Tu turno");
      await expect(page.locator("main")).toHaveAttribute("aria-busy", "false");
      await page.reload();
      await expect(lesson).toHaveAttribute("data-ply", ply);
      for (const square of side === "w" ? ["a1", "e1"] : ["h7", "h6"]) {
        await lesson.locator('[data-square="' + square + '"]').tap();
      }
      await expect(page.locator(".ds-status")).toContainText("Correcto");
      await expect(page.locator("main")).toHaveAttribute("aria-busy", "false");
      await page.reload();
      await expect(page.locator(".ds-status")).toContainText("Correcto");
      const grades = await page.evaluate(async () => {
        const db = await new Promise<IDBDatabase>((resolve, reject) => {
          const open = indexedDB.open("tempofoil");
          open.onsuccess = () => resolve(open.result);
          open.onerror = () => reject(open.error);
        });
        try {
          return await new Promise<unknown[]>((resolve, reject) => {
            const read = db.transaction("profiles").objectStore("profiles").get("local");
            read.onsuccess = () => resolve(read.result.data.study.history);
            read.onerror = () => reject(read.error);
          });
        } finally {
          db.close();
        }
      });
      expect(grades).toEqual([expect.objectContaining({ correct: true, assisted: true, xp: 0 })]);
      await button("Volver a mi posición").tap();
      await expect(page.locator(".ds-status")).toContainText("Línea terminada");
      await expect(lesson).toHaveAttribute("data-ply", String(size));
    },
  );
}
