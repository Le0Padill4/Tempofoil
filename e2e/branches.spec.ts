import { expect, type Page, test } from "@playwright/test";
import { Chess, SQUARES } from "chess.js";

test.use({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, locale: "es-EC" });
const button = (page: Page, name: string) => page.getByRole("button", { name, exact: true });
const square = (page: Page, name: string) => page.locator(`.chess [data-square="${name}"]`);

// Independent fixtures. The same third White move leads to different Black replies.
const piano = "e4 e5 Nf3 Nc6 Bc4 Bc5 c3 Nf6 d3 d6 O-O O-O Re1";
const twoKnights = "e4 e5 Nf3 Nc6 Bc4 Nf6 d3 Bc5 O-O d6 c3 O-O Re1";

async function expectBoard(page: Page, chess: Chess) {
  const board = page.locator(".chess");
  await expect(board).toHaveAccessibleName(chess.turn() === "w" ? /Turno de blancas/ : /Turno de negras/);
  const pieces = { p: "peón", r: "torre", n: "caballo", b: "alfil", q: "dama", k: "rey" };
  const expected = SQUARES.map((sq) => {
    const piece = chess.get(sq);
    if (!piece) return [sq, "vacía", null];
    const suffix = ["r", "q"].includes(piece.type) ? "a" : "o";
    return [sq, pieces[piece.type] + (piece.color === "w" ? " blanc" : " negr") + suffix, piece.color];
  });
  await expect
    .poll(() =>
      board
        .locator("[data-square]")
        .evaluateAll((nodes) =>
          nodes.map((node) => [
            node.getAttribute("data-square"),
            node.getAttribute("aria-label")?.split(", ")[1],
            node.querySelector(".piece")?.classList.contains("w")
              ? "w"
              : node.querySelector(".piece.b")
                ? "b"
                : null,
          ]),
        ),
    )
    .toEqual(expected);
}

async function complete(page: Page, sequence: string, immediate = false) {
  const chess = new Chess();
  const moves = sequence.split(" ");
  const second = sequence === twoKnights;
  await expect(
    page.getByRole("heading", { name: second ? "De memoria" : "Lección guiada", exact: true }),
  ).toBeVisible();
  for (const [ply, san] of moves.entries()) {
    if (chess.turn() === "b") {
      chess.move(san, { strict: true });
      await expect(page.locator(".tf-scores [aria-current=step]")).toHaveText(san);
      continue;
    }
    await expectBoard(page, chess);
    await expect(page.locator(".count")).toHaveText(`${1 + ply / 2} / 7`);
    if (second && ply === 6) {
      // Try the previously successful c3 after the new reply …Nf6.
      const response = page.locator(".tf-response");
      const arrows = page.locator(".chess .arrows");
      await expect(page.locator("main")).not.toContainText(/\bd3\b/);
      await expect(arrows).toHaveCount(0);
      const initial = await page.locator(".chess").boundingBox();
      await square(page, "c2").tap();
      await square(page, "c3").tap();
      await expect(response).toContainText("c3 · Vuelve a intentarlo");
      await expect(response).toContainText("La jugada es legal");
      await expect(square(page, "c3")).toHaveAccessibleName(/inténtalo de nuevo/);
      expect(await page.locator(".chess").boundingBox()).toEqual(initial);
      await expect(response.locator(".opening-correction")).not.toContainText("d3");
      await expect(response).toContainText("Repasarás esta posición");
      await expect(arrows).toHaveCount(0);
      await expectBoard(page, chess);
      await button(page, "Ver pista").tap();
      await expect(response).toContainText("Pista");
      await expect(arrows).toHaveCount(0);
      await button(page, "Ver pieza").tap();
      await button(page, "Ver destino").tap();
      await button(page, "Ver jugada").tap();
      await expect(response.locator(".opening-correction")).toContainText("Respuesta de la línea · 4.d3");
      await expect(page.locator(".tf-instruction")).toHaveText("d3");
      await expect(arrows).toBeVisible();
      expect(await page.locator(".chess").boundingBox()).toEqual(initial);
      await expectBoard(page, chess);
    }
    const move = chess.move(san, { strict: true });
    await square(page, move.from).tap();
    await square(page, move.to).tap();
    await expect(page.locator(".tf-response")).toContainText(`${san} · Correcto`);
    await expect(page.locator(".chess .arrows")).toHaveCount(0);
    await expectBoard(page, chess);
    await button(page, ply === moves.length - 1 ? "Terminar" : "Continuar").tap();
  }
  await expect(page.getByRole("heading", { name: "Sesión completada" })).toBeVisible();
  if (second && immediate) {
    // The first three moves and the final transposition to Re1 were just shown.
    await expect(page.locator("main")).toContainText("2 sin ayuda en esta sesión");
    await expect(page.locator("main")).toContainText("Resueltas con ayuda · 4");
    await expect(page.locator("main")).toContainText("Resueltas al reintentar · 1");
    return;
  }
  await expect(page.locator("main")).toContainText(second ? "6 sin ayuda en esta sesión" : "Práctica guiada");
}

for (const immediate of [true, false])
  test(
    "guest completes two Italian variations and recovers from a legal deviation after a changed reply · " +
      (immediate ? "immediate" : "delayed"),
    async ({ page }) => {
      await page.goto("/#today");
      await page.getByRole("link", { name: "Aperturas", exact: true }).tap();
      await page.getByRole("link", { name: "Cursos guiados", exact: true }).tap();
      await page
        .locator(".library")
        .getByRole("button", { name: /Apertura italiana/ })
        .tap();
      await button(page, "Lección guiada").tap();
      await complete(page, piano);
      if (!immediate) await page.clock.setFixedTime(new Date(Date.now() + 11 * 60 * 1000));
      await page.getByRole("link", { name: "Volver", exact: true }).tap();
      await button(page, "Dos caballos").tap();
      await expect(page.getByRole("heading", { name: "Dos caballos" })).toBeVisible();
      await button(page, "De memoria").tap();
      await complete(page, twoKnights, immediate);
      await expect(page.locator("main")).toHaveAttribute("aria-busy", "false");
    },
  );

test("opening filters, exact branch and scroll survive browser navigation", async ({ page }) => {
  await page.goto("/#openings/courses");
  const search = page.getByLabel("Buscar aperturas");
  const side = page.getByLabel("Color", { exact: true });
  const progress = page.getByRole("combobox", { name: "Progreso", exact: true });
  await side.selectOption("b");
  await progress.selectOption("unseen");
  await search.fill("Caro");
  const selected = page.getByRole("button", { name: /Defensa Caro-Kann/ });
  await selected.tap();
  await button(page, "Panov").tap();
  const branch = page.getByRole("heading", { name: "Panov" });
  await expect(branch).toBeVisible();
  await page.goBack();
  await expect(search).toHaveValue("Caro");
  await expect(side).toHaveValue("b");
  await expect(progress).toHaveValue("unseen");
  await expect(selected).toBeFocused();
  await page.goForward();
  await expect(branch).toBeVisible();
  await page.reload();
  await expect(branch).toBeVisible();
  await button(page, "Biblioteca de aperturas").tap();
  await expect(search).toHaveValue("Caro");
  await search.clear();
  await side.selectOption("all");
  await page.evaluate(() => window.scrollTo(0, 500));
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(500);
  const french = page.getByRole("button", { name: /Defensa francesa/ });
  await french.tap();
  await expect(page.locator(".chess")).toBeVisible();
  await page.goBack();
  await expect(french).toBeFocused();
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(500);
});
