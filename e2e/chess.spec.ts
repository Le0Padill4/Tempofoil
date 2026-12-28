import { test, expect, type Page } from "@playwright/test";
import { readFile } from "node:fs/promises";
import { Chess } from "chess.js";
import { analysisSchema } from "../src/domain/analysis";

test.use({
  locale: "en-US",
  ...(process.env.CHESS_MOBILE === "1"
    ? { isMobile: true, hasTouch: true, viewport: { width: 390, height: 844 } }
    : {}),
});
function button(page: Page, name: string | RegExp) {
  return page.getByRole("button", { name, exact: typeof name === "string" });
}
async function move(page: Page, uci: string) {
  await page.locator(`[data-square="${uci.slice(0, 2)}"]`).click();
  await page.locator(`[data-square="${uci.slice(2, 4)}"]`).click();
}
async function capture(page: Page, name: string) {
  await expect(page.locator("main")).toBeVisible();
  expect(await page.locator("body").evaluate((node) => node.scrollWidth <= node.clientWidth + 1)).toBe(true);
  const path = test.info().outputPath(`${name}.png`);
  if (process.env.CHESS_MOBILE === "1") {
    const section = name === "review" ? ".rv-board" : "main";
    await page.locator(section).evaluate((node) => node.scrollIntoView({ block: "start" }));
  }
  await page.screenshot({ path, fullPage: process.env.CHESS_MOBILE !== "1" });
  await test.info().attach(name, { path, contentType: "image/png" });
}

test("opening lessons, band statistics and a guided Italian recall", async ({ page }) => {
  await page.goto("/#openings/courses");
  await expect(page.getByRole("heading", { name: "Opening library" })).toBeVisible();
  await capture(page, "library");
  await button(page, /Italian Game/).click();
  await expect(page.getByRole("heading", { name: "Giuoco Piano" })).toBeVisible();
  await page.getByLabel("Lichess rating band").selectOption("1");
  await expect(page.getByText(/rated games following/)).toBeVisible();
  await expect(page.getByRole("link", { name: /Sample game/ })).toHaveAttribute(
    "href",
    /^https:\/\/lichess\.org\/[a-zA-Z0-9]{8}$/,
  );
  await button(page, "Two Knights").click();
  await expect(page.getByRole("heading", { name: "Two Knights" })).toBeVisible();
  await capture(page, "italian");
  await button(page, "Guided lesson").click();
  await move(page, "e2e4");
  await expect(page.getByText(/e4 · Correct/)).toBeVisible();
  await button(page, "Continue").click();
  await move(page, "g1f3");
  await expect(page.getByText(/Nf3 · Correct/)).toBeVisible();
});
test("Caro-Kann branches, recognition and searchable ECO practice", async ({ page }) => {
  await page.goto("/#openings/courses");
  await button(page, /Caro-Kann Defense/).click();
  await button(page, "Practice branches").click();
  await expect(page.locator(".count")).toHaveText(/1\s*\/\s*7/);
  await button(page, "Get a hint").click();
  await button(page, "Show piece").click();
  await button(page, "Show square").click();
  await button(page, "Show move").click();
  await expect(page.locator(".chess .arrows")).toBeVisible();
  await page.getByRole("link", { name: "Learn", exact: true }).click();
  await page.getByRole("link", { name: /^Openings / }).click();
  await page.getByRole("link", { name: "Guided courses", exact: true }).click();
  await button(page, "Recognition quiz").click();
  await page.locator(".panel button").first().click();
  await button(page, "Next position").click();
  await button(page, "Library").click();
  await button(page, /^ECO/).click();
  await page.getByLabel("Search openings").fill("B12");
  await page.locator(".lib-entry").first().click();
  await page.getByLabel("Train as").selectOption("b");
  await button(page, "Timed drill").click();
  await expect(page.getByRole("heading", { name: "Timed drill" })).toBeVisible();
  await expect(page.getByText("Black to move")).toBeVisible();
});
test("save a lesson, edit arrows and notes, fork and export both branches", async ({ page }) => {
  await page.goto("/#openings/courses");
  await button(page, /Italian Game/).click();
  await button(page, "Add to repertoire").click();
  await expect(page.getByText("Saved in your repertoire")).toBeVisible();
  await page.goto("/#repertoire");
  await expect(page.getByLabel("Branch name")).toHaveValue(/Italian Game/);
  await button(page, "Draw arrows").click();
  await move(page, "e2e4");
  await button(page, "Finish arrows").click();
  await page.getByLabel("Note for this position").fill("Build a central pawn duo");
  await button(page, "Save branch").click();
  await expect(page.getByText("Branch saved.")).toBeVisible();
  await expect(page.getByLabel("Note for this position")).toHaveValue("Build a central pawn duo");
  await expect(button(page, "Remove arrow e2e4")).toBeVisible();
  await expect(page.getByRole("alert")).toHaveCount(0);
  await expect(page.locator("main")).toHaveAttribute("aria-busy", "false");
  await page.reload();
  await expect(page.getByLabel("Note for this position")).toHaveValue("Build a central pawn duo");
  await expect(button(page, "Remove arrow e2e4")).toBeVisible();
  await move(page, "d2d4");
  await page.getByLabel("Branch name").fill("An alternative");
  await button(page, "Save branch").click();
  await expect(page.getByLabel(/Saved branches/).locator("option")).toHaveCount(3);
  await capture(page, "repertoire");
  await page.getByText("Import or export PGN").click();
  const file = page.waitForEvent("download");
  await button(page, "Export this side").click();
  const pgn = await readFile(await (await file).path(), "utf8");
  expect(pgn).toContain("d4");
  expect(pgn).toContain("Build a central pawn duo");
  expect(pgn).toContain("e2e4");
});
test("completed demo game, real worker lifecycle, generated exercise and source link", async ({ page }) => {
  await page.goto("/#games");
  await button(page, "Load demo").click();
  await button(page, "Review").first().click();
  await expect(page.locator(".rv-players b")).toHaveText([/Juniper/, /Demo/]);
  await page.getByText(/^Search ·/).click();
  await button(page, "Deep").click();
  await button(page, "Analyze game").click();
  await button(page, "Pause").click();
  await button(page, "Resume").click();
  await button(page, "Cancel").click();
  await page.getByText(/^Search ·/).click();
  await button(page, "Quick").click();
  await button(page, "Analyze game").click();
  await expect(button(page, "Retry")).toBeVisible({ timeout: 30000 });
  await page.locator(".rv-navigation > summary").click();
  await button(page, "Bookmark position").click();
  await expect(button(page, "Bookmark position")).toHaveAttribute("aria-pressed", "true");
  await page.keyboard.press("ArrowRight");
  await expect(button(page, "Bookmark position")).toHaveAttribute("aria-pressed", "false");
  await page.keyboard.press("ArrowLeft");
  await expect(button(page, "Bookmark position")).toHaveAttribute("aria-pressed", "true");
  await capture(page, "review");
  const file = page.waitForEvent("download");
  await page.locator(".rv-sheet > summary").click();
  await button(page, "JSON").click();
  const analysis = analysisSchema.parse(
    JSON.parse(await readFile(await (await file).path(), "utf8")).analysis,
  );
  const lapse = analysis.moves
    .filter((m) => m.color === "w" && m.solutions.length > 0 && m.grade !== "forced")
    .sort((a, b) => b.loss - a.loss)[0];
  expect(lapse.loss).toBeGreaterThanOrEqual(4);
  expect(lapse.solutions).not.toContain(lapse.san);
  const solution = new Chess(lapse.fen).move(lapse.solutions[0]).lan;
  await button(page, "Retry").click();
  await expect(button(page, "Source game")).toBeVisible();
  await move(page, solution);
  await expect(page.getByText(/· Correct/)).toBeVisible();
  await capture(page, "exercise");
  await button(page, "Source game").click();
  await page.locator(".rv-navigation > summary").click();
  await expect(button(page, "Bookmark position")).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator("main")).toHaveAttribute("aria-busy", "false");
  await page.reload();
  await expect(button(page, "Retry")).toBeVisible();
  await page.locator(".rv-navigation > summary").click();
  await expect(button(page, "Bookmark position")).toHaveAttribute("aria-pressed", "true");
});
