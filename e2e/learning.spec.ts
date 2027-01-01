import { expect, test, type Page } from "@playwright/test";
import { AxeBuilder } from "@axe-core/playwright";
import { readFile } from "node:fs/promises";
import { randomUUID } from "node:crypto";
const btn = (page: Page, name: string) => page.getByRole("button", { name, exact: true });
const saved = async (page: Page) => {
  await expect(page.locator("main")).toHaveAttribute("aria-busy", "false");
  await expect(page.getByRole("alert")).toHaveCount(0);
};
const square = (page: Page, sq: string) => page.locator('[data-square="' + sq + '"]');
const move = async (page: Page, from: string, to: string) => {
  await square(page, from).click();
  await square(page, to).click();
};
async function audit(page: Page) {
  const result = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
    .analyze();
  expect(result.violations.map((v) => [v.id, v.nodes[0]?.target, v.nodes[0]?.failureSummary])).toEqual([]);
}
test("guest, keyboard bishop move, FSRS score, offline cold reload and next lesson", async ({
  page,
  context,
}) => {
  await page.goto("/#today");
  await expect(page.getByRole("heading", { name: "Daily workout" })).toBeVisible();
  await page.evaluate(() => navigator.serviceWorker.ready.then(() => true));
  await page.waitForFunction(() => !!navigator.serviceWorker.controller);
  await page.screenshot({ path: "output/playwright/desktop.png" });
  await audit(page);
  await square(page, "f1").focus();
  await page.keyboard.press("Enter");
  for (let i = 0; i < 3; i++) {
    await page.keyboard.press("ArrowUp");
    await page.keyboard.press("ArrowLeft");
  }
  await expect(square(page, "c4")).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page.getByText("Bc4 · Correct")).toBeVisible();
  await expect(square(page, "c4")).toBeFocused();
  await btn(page, "Continue").click();
  await expect(page.locator(".count")).toHaveText("2 / 5");
  await saved(page);
  await context.setOffline(true);
  await page.reload();
  await expect(page.locator(".count")).toHaveText("2 / 5");
  await page.goto("/#progress");
  await page.locator("summary").filter({ hasText: "Study history" }).click();
  await expect(page.getByText(/10 XP · 1 day/)).toBeVisible();
  await page.goto("/#openings/courses");
  await btn(page, "Recognition quiz").click();
  await expect(page.locator(".chess")).toBeVisible();
  await context.setOffline(false);
});
test("a miss schedules a due review, hints prevent XP", async ({ page }) => {
  await page.clock.install({ time: new Date("2026-12-27T13:00:00Z") });
  await page.goto("/#today");
  await move(page, "f1", "b5");
  await expect(page.locator(".tf-cue")).toContainText(/Valid alternative/i);
  await expect(page.locator(".tf-response .negative")).toHaveCount(0);
  await move(page, "f1", "c4");
  await expect(page.getByText(/Next review/)).toBeVisible();
  await page.clock.fastForward(70000);
  await page.goto("/#practice");
  await btn(page, "Review due positions").click();
  await btn(page, "Get a hint").click();
  await move(page, "f1", "c4");
  await btn(page, "Finish").click();
  await btn(page, "View progress").click();
  await page.locator("summary").filter({ hasText: "Study history" }).click();
  await expect(page.getByText(/(?:0|2) attempts · 0 XP/)).toBeVisible();
});
test("paste and file PGN, reject unfinished, duplicate, review, saved mistake, offline engine", async ({
  page,
  context,
}) => {
  await page.goto("/#games");
  await page.waitForFunction(() => !!navigator.serviceWorker.controller);
  await btn(page, "Paste PGN").click();
  await page.getByLabel("PGN text").fill("1. f3 e5 *");
  await btn(page, "Import PGN").click();
  await expect(page.getByRole("status")).toContainText("1 skipped");
  const pgn = '[White "Learner"]\n[Black "Guest"]\n[Result "0-1"]\n\n1. f3 e5 2. g4 Qh4# 0-1';
  await page.getByLabel("PGN text").fill(pgn);
  await btn(page, "Import PGN").click();
  await expect(page.getByRole("status")).toContainText("1 added");
  await page
    .getByLabel("PGN file")
    .setInputFiles({ name: "game.pgn", buffer: Buffer.from(pgn), mimeType: "application/x-chess-pgn" });
  await btn(page, "Import PGN").click();
  await expect(page.getByRole("status")).toContainText("1 already saved");
  await expect(page.locator(".tf-game")).toHaveCount(1);
  await expect(page.locator(".batch")).toContainText("Analysis complete", { timeout: 25000 });
  await page.locator(".tf-game").getByRole("button", { name: "Review", exact: true }).click();
  // The engine can update the solutions auto-scheduled for this new game.
  page.once("dialog", async (dialog) => {
    expect(dialog.type()).toBe("confirm");
    expect(dialog.message()).toContain("Replace the analysis");
    await dialog.accept();
  });
  await btn(page, "Analyze again").click();
  await expect(btn(page, "Retry")).toBeVisible({ timeout: 25000 });
  await saved(page);
  await audit(page);
  await page.screenshot({ path: "output/playwright/analysis.png", fullPage: true });
  await btn(page, "Retry").click();
  await expect(btn(page, "Source game")).toBeVisible();
  await saved(page);
  await context.setOffline(true);
  await page.goto("/#practice");
  await page.reload();
  await page.getByRole("button", { name: /Train game positions/ }).click();
  await btn(page, "Source game").click();
  await page.locator(".mode-review .rv-precision > summary").click({ timeout: 70000 });
  await expect(page.getByText("Move precision", { exact: true })).toBeVisible();
  await page.goto("/#practice");
  await btn(page, "Rehearse an opening").click();
  await move(page, "e2", "e4");
  await expect(page.getByText("Your move")).toBeVisible();
  await expect(page.locator(".tf-scores b")).toHaveText(["e4", /^[A-Za-z0-9+#=-]+$/]);
  await context.setOffline(false);
});
test("account snapshot, transfer, stale conflict, export, server deletion and browser erasure", async ({
  page,
  browser,
}) => {
  const username = "tester_" + randomUUID().slice(0, 7);
  const password = randomUUID();
  const login = async (p: Page, register = false) => {
    await p.goto("/#settings");
    if (register) await btn(p, "Register").click();
    await p.getByLabel("Tempofoil username").fill(username);
    await p.getByLabel("Tempofoil password").fill(password);
    await btn(p, register ? "Create account" : "Sign in").click();
    await expect(p.getByText("@" + username, { exact: false })).toBeVisible();
  };
  page.on("dialog", (d) => d.accept());
  await login(page, true);
  await page.getByLabel("Estimated Elo").fill("1250");
  await page.getByLabel("Daily goal").selectOption("10");
  await saved(page);
  await btn(page, "Upload").click();
  await expect(page.getByText("Uploaded", { exact: true })).toBeVisible();
  const other = await browser.newPage({ locale: "en-US", baseURL: test.info().project.use.baseURL });
  other.on("dialog", (d) => d.accept());
  await login(other);
  await btn(other, "Download").click();
  await expect(other.getByLabel("Estimated Elo")).toHaveValue("1250");
  await expect(other.getByLabel("Daily goal")).toHaveValue("10");
  await btn(other, "Upload").click();
  await expect(other.getByText("Uploaded", { exact: true })).toBeVisible();
  await btn(page, "Upload").click();
  await expect(page.getByText(/Another device changed/)).toBeVisible();
  const file = page.waitForEvent("download");
  await btn(page, "Export all data").click();
  const json = JSON.parse(await readFile(await (await file).path(), "utf8"));
  expect(json.elo).toBe(1250);
  expect(JSON.stringify(json)).not.toContain(password);
  await page.getByText("Delete server account").click();
  await page.getByLabel("Confirm password").fill(password);
  await btn(page, "Delete account").click();
  await expect(page.getByText("Account deleted")).toBeVisible();
  await btn(page, "Erase local data").click();
  await expect(page.getByText("Local data cleared")).toBeVisible();
  await page.reload();
  await expect(page.getByLabel("Estimated Elo")).toHaveValue("1200");
  await other.reload();
  await expect(btn(other, "Register")).toBeVisible();
  await other.close();
});
test("mobile onboarding, Spanish, theme, responsive pages, touch, accessible labels", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/#settings");
  await page.getByLabel("Language / Idioma").selectOption("es");
  await page.getByLabel("Tema").selectOption("true");
  await page.getByLabel("Tablero de alto contraste").check();
  await saved(page);
  await page.reload();
  await expect(page.getByLabel("Tema")).toHaveValue("true");
  await btn(page, "Vincular perfil público").click();
  await expect(page.getByLabel("Usuario público")).toBeVisible();
  for (const route of [
    "today",
    "openings",
    "practice",
    "progress",
    "repertoire",
    "games",
    "puzzles",
    "insights",
    "settings",
  ]) {
    await page.goto("/#" + route);
    await page.locator("main h1").waitFor();
    await page.evaluate(() => document.fonts.ready);
    expect(await page.evaluate(() => document.documentElement.scrollWidth), route).toBeLessThanOrEqual(390);
    await audit(page);
  }
  await page.getByLabel("Tema").selectOption("false");
  await page.getByLabel("Tablero de alto contraste").uncheck();
  await page.goto("/#today");
  await expect(btn(page, "Ver pista")).toBeInViewport({ ratio: 1 });
  await page.screenshot({ path: "output/playwright/mobile.png" });
  await move(page, "f1", "c4");
  await expect(page.getByText(/Bc4 · Correcto/)).toBeVisible();
});
test("public profile UI, documented fixtures and failure recovery, independent of live network", async ({
  page,
}) => {
  const pgn = '[White "Learner"]\n[Black "Fixture"]\n[Result "0-1"]\n\n1. f3 e5 2. g4 Qh4# 0-1';
  const base = "https://api.chess.com/pub/player/learner/games/";
  const month = new Date().toISOString().slice(0, 7).replace("-", "/");
  let missing = true;
  await page.route("**/pub/player/**", async (route) => {
    const archives = route.request().url().endsWith("archives");
    if (missing) return route.fulfill({ status: 404 });
    return route.fulfill({
      json: archives
        ? { archives: [base + month] }
        : {
            games: [
              {
                rules: "chess",
                pgn,
                end_time: Math.floor(Date.now() / 1000) - 10,
                rated: true,
                time_control: "600",
              },
            ],
          },
    });
  });
  await page.goto("/#games");
  await page.getByLabel("Public username").fill("Learner");
  await btn(page, "Import games").click();
  await expect(page.getByRole("status")).toContainText(/No public profile found/i);
  missing = false;
  await btn(page, "Import games").click();
  await expect(page.getByRole("status")).toContainText("1 added");
  await btn(page, "Sync games").click();
  await expect(page.getByRole("status")).toContainText("1 already saved");
  await page.locator(".tf-filter summary").click();
  await page.getByLabel("Your color").selectOption("b");
  await expect(page.locator(".tf-game")).toHaveCount(0);
  await page.getByLabel("Your color").selectOption("w");
  await expect(page.locator(".tf-game")).toHaveCount(1);
});
test("profile setup, choosing a plan, promotion and endgame alternatives", async ({ page }) => {
  await page.goto("/#today");
  await page.getByRole("link", { name: "Your profile" }).click();
  await page.getByLabel("Time per day").selectOption("15");
  await expect(page.getByRole("combobox", { name: "Decisions", exact: true })).toHaveValue("5");
  await page.getByRole("combobox", { name: "Decisions", exact: true }).selectOption("15");
  await btn(page, "Start training").click();
  await expect(page.locator(".count")).toHaveText("1 / 15");
  await page.goto("/#practice");
  await btn(page, "Choose the plan").click();
  await expect(page.locator("section.panel button")).toHaveCount(3);
  await page.locator("section.panel button").first().click();
  await btn(page, "Play the move").click();
  await expect(page.locator(".chess")).toBeVisible();
  await page.goto("/#puzzles");
  await btn(page, "Promote with check").click();
  await move(page, "a7", "a8");
  await btn(page, "rook · a8=R#").click();
  await expect(page.getByText("a8=R# · Correct")).toBeVisible();
  await page.goto("/#puzzles");
  await btn(page, "Key squares").click();
  await move(page, "e4", "f5");
  await expect(page.getByText("Kf5 · Correct")).toBeVisible();
});
test("narrow phone, tablet, landscape, desktop, reduced motion", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/#today");
  for (const [width, height] of [
    [320, 670],
    [375, 812],
    [768, 1024],
    [844, 390],
    [1024, 768],
    [1366, 768],
  ]) {
    await page.setViewportSize({ width, height });
    for (const r of [
      "today",
      "welcome",
      "openings",
      "games",
      "practice",
      "plans",
      "progress",
      "repertoire",
      "insights",
      "puzzles",
      "settings",
    ]) {
      await page.goto("/#" + r);
      const expected = r === "welcome" ? "Profile" : r[0].toUpperCase() + r.slice(1);
      await expect(page).toHaveTitle("Tempofoil · " + expected);
      await page.locator("main h1").first().waitFor();
      await page.evaluate(() => document.fonts.ready);
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth),
        "layout " + width + " " + r,
      ).toBeLessThanOrEqual(width);
    }
  }
});
