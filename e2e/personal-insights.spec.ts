import { expect, test, type Page } from "@playwright/test";
import type { Profile } from "../src/application/profile";

const inputs = ["Ada", "Sol"].map(
  (r, i) =>
    `[White "Tempo"]\n[Black "${r}"]\n[UTCDate "2026.12.2${i}"]\n[UTCTime "16:00:00"]\n[UTCEndDate "2026.12.2${i}"]\n[UTCEndTime "16:05:00"]\n[Result "1/2-1/2"]\n\n1. e4 e5 2. Bc4 Nc6 3. Qh5 Nf6 4. Qd1 1/2-1/2`,
);
const saved = (page: Page) =>
  page.evaluate(async () => {
    return new Promise<{ pgn: string; final?: string; best: string; check?: boolean }[]>(
      (resolve, reject) => {
        const db = indexedDB.open("tempofoil");
        db.onerror = () => reject(db.error);
        db.onsuccess = () => {
          const request = db.result.transaction("profiles", "readonly").objectStore("profiles").get("local");
          request.onerror = () => reject(request.error);
          request.onsuccess = () => {
            const p: Profile = request.result.data;
            resolve(
              p.games
                .map((g) => ({
                  pgn: g.pgn.trim(),
                  final: g.moves.at(-1),
                  best: p.analyses[g.id]?.moves[6]?.best,
                  check: p.analyses[g.id]?.moves[6]?.checked,
                }))
                .sort((a, b) => a.pgn.localeCompare(b.pgn)),
            );
            db.result.close();
          };
        };
      },
    );
  });
test.use({ locale: "es-EC", hasTouch: true, isMobile: true, viewport: { width: 390, height: 844 } });
test("two completed games, one repeated mate, blind retry and explicit solution from the report", async ({
  page,
}) => {
  const button = (name: string) => page.getByRole("button", { name, exact: true }).first();
  await page.goto("/#games");
  await button("Pegar PGN").tap();
  await page.getByLabel("Texto PGN").fill(inputs.join("\n\n"));
  await button("Importar PGN").tap();
  await expect(page.locator(".batch strong")).toContainText("2/2", { timeout: 30000 });
  const expected = inputs.map((pgn) => ({ pgn, final: "Qd1", best: "Qxf7#", check: true }));
  await expect.poll(() => saved(page)).toEqual(expected);
  await page.goto("/#insights");
  await page.locator(".tf-insights").waitFor();
  await page.evaluate(() => document.fonts.ready.then(() => true));
  for (const title of ["Lo que juego", "Lo que me juegan", "Errores frecuentes", "Práctica recomendada"]) {
    await expect(page.getByText(title, { exact: true })).toBeInViewport({ ratio: 1 });
  }
  await expect(page.locator(".tf-next .primary")).toBeInViewport({ ratio: 1 });
  const section = page.locator(".os-errors");
  await expect(section.locator(":scope > summary")).toContainText("Omites mate en una2/2");
  await section.locator(":scope > summary").tap();
  const example = section.locator(".os-occurrence").first();
  await expect(example).toContainText("2/2 partidas analizadas");
  await expect(example.locator(".os-example")).toHaveCount(2);
  await example.locator(".os-retry").tap();
  await expect(page.locator(".task")).toBeVisible();
  const square = (name: string) => page.locator(`.chess [data-square="${name}"]`);
  await expect(square("h5")).toHaveAttribute("aria-label", /dama/i);
  await expect(square("f7")).toHaveAttribute("aria-label", /peón/i);
  await expect(page.locator("body")).not.toContainText(/[QD]xf7#/);
  await expect(page.locator(".chess .arrows")).toHaveCount(0);
  await square("h5").tap();
  await square("f7").tap();
  await expect(page.locator(".task")).toContainText("Correcto");
  await page.goto("/#insights");
  await expect(example.locator(".os-solution")).toBeVisible();
  await example.locator(".os-solution").tap();
  await expect(page.locator(".rv-coach [data-stage=solution][aria-pressed=true]")).toBeVisible();
  await expect(page.locator(".rv-coach [data-line=best]")).toContainText("Qxf7#");
  await expect(square("f7")).toHaveAttribute("aria-label", /dama/i);
  await expect(page).toHaveURL(/#analysis\/[^/]+\/6$/);
  await page.reload();
  await expect(square("h5")).toHaveAttribute("aria-label", /dama/i);
  await expect(page.locator(".rv-coach [data-stage=solution][aria-pressed=true]")).toHaveCount(0);
  await expect.poll(() => saved(page)).toEqual(expected);
});
