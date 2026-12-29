import { test, expect, type Page } from "@playwright/test";
import { Chess } from "chess.js";

const button = (p: Page, name: string) => p.getByRole("button", { name, exact: true });
const sq = (p: Page, key: string) => p.locator('[data-square="' + key + '"]');
async function tap(p: Page, from: string, to: string) {
  await sq(p, from).tap();
  await sq(p, to).tap();
}
async function stored(p: Page) {
  await expect(p.locator("main")).toHaveAttribute("aria-busy", "false");
  await expect(p.getByRole("alert")).toHaveCount(0);
}
async function assertBoard(p: Page, sans: string, black: boolean) {
  const position = new Chess();
  for (const step of sans.split(" ").filter(Boolean)) position.move(step);
  const pieces = { q: "queen", k: "king", b: "bishop", n: "knight", r: "rook", p: "pawn" };
  const labels = position
    .board()
    .flatMap((row, r) =>
      row.map(
        (piece, c) =>
          String.fromCharCode(97 + c) +
          (8 - r) +
          ", " +
          (piece ? (piece.color === "w" ? "white " : "black ") + pieces[piece.type] : "empty"),
      ),
    );
  await expect
    .poll(() =>
      p
        .locator(".chess .cell")
        .evaluateAll((cells) =>
          cells.map((c) => c.getAttribute("aria-label")?.split(", ").slice(0, 2).join(", ")),
        ),
    )
    .toEqual(black ? labels.reverse() : labels);
}
const blackPGN =
  '[White "Visitor"]\n[Black "Student"]\n[Date "2026.01.02"]\n[TimeControl "600"]\n[Result "1-0"]\n\n1. e4 e5 2. Qh5 Nc6 3. Bc4 Nf6 4. Qxf7# 1-0';
const prefix = "e4 e5 Qh5 Nc6 Bc4";

test.use({
  viewport: { width: 390, height: 844 },
  isMobile: true,
  hasTouch: true,
  locale: "en-US",
  reducedMotion: "reduce",
});

test("Home opens a due queue in one tap and preserves a solved, flipped attempt across rotation and reload", async ({
  page,
}) => {
  await page.clock.install({ time: new Date("2026-12-27T12:00:00Z") });
  await page.goto("/#today");
  await tap(page, "f1", "b5");
  await tap(page, "f1", "c4");
  await stored(page);
  await page.clock.fastForward(70000);
  await page.reload();
  await page.locator(".tf-due").tap();
  await assertBoard(page, "e4 e5 Nf3 Nc6", false);
  await button(page, "Flip board").tap();
  await page.setViewportSize({ width: 844, height: 390 });
  await assertBoard(page, "e4 e5 Nf3 Nc6", true);
  await stored(page);
  await page.reload();
  await assertBoard(page, "e4 e5 Nf3 Nc6", true);
  await page.goto("/#today");
  await page.getByRole("link", { name: /Resume/ }).tap();
  await assertBoard(page, "e4 e5 Nf3 Nc6", true);
  await tap(page, "f1", "c4");
  await stored(page);
  await page.setViewportSize({ width: 390, height: 844 });
  await page.reload();
  await assertBoard(page, "e4 e5 Nf3 Nc6 Bc4", true);
  await button(page, "Finish").tap();
  await button(page, "View progress").tap();
  await page.locator("summary").filter({ hasText: "Study history" }).click();
  await expect(page.getByText(/2 attempts · 10 XP/)).toBeVisible();
});

test("PGN failure and recovery, filtered opening, exact pre-error position, blind retry, saved drill and source", async ({
  page,
}) => {
  await page.goto("/#games");
  await button(page, "Paste PGN").tap();
  const text = page.getByLabel("PGN text");
  await text.fill("1. e4 e5 *");
  await button(page, "Import PGN").tap();
  await expect(page.getByRole("status")).toContainText("1 skipped");
  await page.locator("form").getByLabel("Your color").selectOption("b");
  await text.fill(blackPGN);
  await button(page, "Import PGN").tap();
  await expect(page.getByRole("status")).toContainText("1 added");
  await expect(page.locator(".batch")).toContainText("Analysis complete", { timeout: 25000 });
  await page.goto("/#insights");
  await page.locator(".tf-filter summary").tap();
  await page.getByLabel("Your color").selectOption("b");
  await page.getByLabel("Time control").selectOption("rapid");
  await page.locator(".tf-family summary").first().tap();
  const review = page.locator(".tf-branch button").first();
  await review.scrollIntoViewIfNeeded();
  const before = await page.evaluate(() => scrollY);
  await review.tap();
  await page.locator(".mode-review .rv-precision > summary").tap({ timeout: 20000 });
  await expect(page.getByText("Move precision", { exact: true })).toBeVisible({ timeout: 20000 });
  await page.locator("button.rv-pair").filter({ hasText: "Nf6" }).first().tap();
  await assertBoard(page, prefix, true);
  await expect(page.locator(".rv-chart input")).toHaveValue("5");
  await expect(page.locator(".rv-coach")).toContainText("Nf6");
  await button(page, "Save for practice").tap();
  await expect(button(page, "Saved for practice")).toBeDisabled();
  await button(page, "Retry").tap();
  await assertBoard(page, prefix, true);
  await expect(page.locator(".arrows")).toHaveCount(0);
  await expect(page.locator(".task")).not.toContainText("g6");
  await tap(page, "g8", "f6");
  await expect(page.locator(".tf-instruction")).toContainText("scored lower");
  await expect(page.locator(".task")).not.toContainText("g6");
  await assertBoard(page, prefix, true);
  await tap(page, "g7", "g6");
  await expect(page.getByText("g6 · Correct")).toBeVisible();
  await button(page, "Source game").tap();
  await assertBoard(page, prefix, true);
  await page.locator(".review-heading button").tap();
  await expect(page.getByLabel("Your color")).toHaveValue("b");
  await expect(page.getByLabel("Time control")).toHaveValue("rapid");
  await expect(page.locator(".tf-family[open]")).toHaveCount(1);
  await expect.poll(() => page.evaluate(() => scrollY)).toBeCloseTo(before, 0);
  await page.goto("/#practice");
  await page.locator(".saved-exercises button").first().tap();
  await assertBoard(page, prefix, true);
  await button(page, "Flip board").tap();
  await assertBoard(page, prefix, false);
});

test("Analysis navigation wins over an in-flight whole game and a cancelled variation search", async ({
  page,
}) => {
  await page.goto("/#games");
  await button(page, "Load demo").tap();
  await page.locator(".tf-game").filter({ hasText: "Maple" }).getByRole("button").first().tap();
  await button(page, "Analyze game").tap();
  await button(page, "Next move").tap();
  await button(page, "Next move").tap();
  await button(page, "First position").tap();
  await tap(page, "d2", "d4");
  await button(page, "Flip board").tap();
  await expect(page.getByText("Move precision", { exact: true })).toBeVisible({ timeout: 20000 });
  await assertBoard(page, "d4", false);
  await expect(page.locator(".rv-chart")).toHaveCount(0);
  await expect(page.locator(".rv-coach")).toHaveCount(0);
  await page.getByText(/^Search ·/).tap();
  await button(page, "Deep").tap();
  await button(page, "Evaluate line").tap();
  await button(page, "Game line").tap();
  await assertBoard(page, "", false);
  await page.locator(".rv-navigation > summary").tap();
  const chart = page.locator(".rv-chart input");
  const bounds = await chart.boundingBox();
  if (!bounds) throw Error("No chart");
  await chart.tap({ position: { x: Math.round(bounds.width * 0.72), y: 16 } });
  await expect(chart).toHaveValue("5");
  await assertBoard(page, prefix, false);
  await chart.focus();
  await page.keyboard.press("End");
  await expect(chart).toHaveValue("7");
  await page.keyboard.press("ArrowLeft");
  await page.keyboard.press("ArrowLeft");
  await expect(chart).toHaveValue("5");
  await expect(page.locator(".rv-strip [aria-current]")).toContainText("Nf6");
  await expect(page.locator(".rv-notation [aria-pressed=true]")).toContainText("Nf6");
  await expect(page.locator(".rv-coach")).toContainText("Nf6");
  await assertBoard(page, prefix, false);
  await page.locator(".rv-more summary").tap();
  await page.locator(".rv-pvs button").first().tap();
  await assertBoard(page, prefix + " g6", false);
  await button(page, "Game line").tap();
  await assertBoard(page, prefix, false);
  await expect(chart).toHaveValue("5");
  await expect(page.locator(".rv-coach")).toContainText("Nf6");
  await expect(page.locator(".rv-board .arrows")).toHaveCount(1);
});

test("A keyboard-only solution survives language, contrast and theme changes and offline reopening", async ({
  page,
  context,
}) => {
  await page.goto("/#today");
  await page.waitForFunction(() => !!navigator.serviceWorker.controller);
  await sq(page, "f1").focus();
  await page.keyboard.press("Enter");
  for (let i = 0; i < 3; i++) {
    await page.keyboard.press("ArrowUp");
    await page.keyboard.press("ArrowLeft");
  }
  await page.keyboard.press("Enter");
  await expect(page.getByText("Bc4 · Correct")).toBeVisible();
  await button(page, "Continue").press("Enter");
  await page.goto("/#settings");
  await page.getByLabel("Language / Idioma").selectOption("es");
  await page.getByLabel("Tema").selectOption("true");
  await page.getByLabel("Tablero de alto contraste").check();
  await stored(page);
  await page.goto("/#today");
  await expect(page.locator(".count")).toContainText("2 / 5");
  const squares = await page
    .locator(".chess .cell")
    .evaluateAll((c) => c.map((el) => el.getAttribute("aria-label")));
  await context.setOffline(true);
  await page.reload();
  await expect(page.locator(".offline")).toContainText("Sin conexión");
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
  await expect(page.locator("html")).toHaveAttribute("lang", "es");
  await expect(page.locator(".count")).toContainText("2 / 5");
  expect(
    await page.locator(".chess .cell").evaluateAll((c) => c.map((el) => el.getAttribute("aria-label"))),
  ).toEqual(squares);
  await context.setOffline(false);
});

test("Next key moment and cancellation on switching games stay scoped to the active score sheet", async ({
  page,
}) => {
  const requests: string[] = [];
  page.on("request", (req) => requests.push(req.url()));
  await page.goto("/#today");
  await button(page, "Get a hint").waitFor();
  expect(requests.some((url) => url.includes("/engine/"))).toBe(false);
  await page.goto("/#games");
  await button(page, "Load demo").tap();
  const review = (name: string) =>
    page.locator(".tf-game").filter({ hasText: name }).getByRole("button").first().tap();
  await review("Juniper");
  await page.getByText(/^Search ·/).tap();
  await button(page, "Deep").tap();
  await button(page, "Analyze game").tap();
  await button(page, "Pause").waitFor();
  await page.goBack();
  await review("Maple");
  await button(page, "Analyze game").tap();
  const chart = page.locator(".rv-chart input");
  await page.locator(".rv-status").waitFor({ timeout: 20000 });
  await page.locator(".rv-navigation > summary").tap();
  await expect(chart).toBeVisible({ timeout: 20000 });
  await button(page, "First position").tap();
  const jump = page.getByRole("button", { name: /Next key moment/ });
  await jump.tap();
  const ply = Number(await chart.inputValue());
  expect(ply).toBeGreaterThan(0);
  expect(ply % 2).toBe(1);
  await assertBoard(page, (prefix + " Nf6 Qxf7#").split(" ").slice(0, ply).join(" "), true);
  await expect(page.locator(".rv-players").first()).toContainText("Maple");
  await expect(page.locator(".rv-coach")).toContainText("You played");
  await page.goBack();
  await expect(page.locator(".tf-game").filter({ hasText: "Juniper" }).getByTitle("Analyzed")).toHaveCount(0);
});
