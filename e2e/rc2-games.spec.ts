import { expect, test } from "@playwright/test";
test("the same public game switches sides on a second import and after reload", async ({ page }) => {
  const pgn = '[White "Ana"]\n[Black "Bea"]\n[Result "0-1"]\n\n1. f3 e5 2. g4 Qh4# 0-1';
  await page.route("**/pub/player/**", (route) => {
    const url = route.request().url();
    const archive =
      "https://api.chess.com" + url.slice(url.indexOf("/pub/player/")).replace(/archives$/, "2026/03");
    return route.fulfill({
      json: url.endsWith("archives")
        ? { archives: [archive] }
        : { games: [{ rules: "chess", pgn, end_time: Date.UTC(2026, 2, 8) / 1000 }] },
    });
  });
  await page.goto("/#games");
  const item = page.locator(".tf-game");
  const load = async (name: string, color: string, opponent: string, result: string) => {
    await page.getByLabel("Public username").fill(name);
    await page.getByRole("button", { name: "Import games", exact: true }).click();
    await expect(item).toHaveCount(1);
    await expect(item).toContainText(color + " · vs " + opponent);
    await expect(item.locator(".tf-outcome")).toContainText(result);
    await expect(page.locator("main")).toHaveAttribute("aria-busy", "false");
  };
  await load("Ana", "White", "Bea", "Loss");
  await load("Bea", "Black", "Ana", "Win");
  await page.reload();
  await expect(item).toContainText("Black · vs Ana");
  await load("Ana", "White", "Bea", "Loss");
  await page.getByRole("button", { name: /Disconnect public profile/ }).click();
  await expect(item).toContainText("White · vs Bea");
});
test("uncertain start evidence never enters the verified transfer cohort", async ({ page }) => {
  await page.clock.install({ time: new Date("2026-05-12T09:00:00Z") });
  await page.goto("/#today");
  for (const square of ["f1", "c4"]) await page.locator('[data-square="' + square + '"]').click();
  await expect(page.locator(".tf-response")).toContainText("Correct");
  await page.clock.fastForward(7200000);
  await page.goto("/#games");
  await page.getByRole("button", { name: "Paste PGN" }).click();
  await page
    .getByLabel("PGN text")
    .fill(
      ["08:00:00", "", "09:30:00"]
        .map(
          (start, i) =>
            '[Event "Timing"]\n[White "Ana"]\n[Black "Bea' +
            i +
            '"]\n[Date "2026.05.12"]\n' +
            (start ? '[StartTime "' + start + '"]\n' : "") +
            '[EndDate "2026.05.12"]\n[EndTime "10:00:00"]\n[Timezone "UTC"]\n\n1. e4 e5 2. Nf3 Nc6 3. Bc4 Nf6 1/2-1/2',
        )
        .join("\n\n"),
    );
  await page.getByRole("button", { name: "Import PGN" }).click();
  await expect(page.locator(".tf-game")).toHaveCount(3);
  await page.goto("/#transfer");
  await expect(page.locator(".transfer")).toContainText("unknown start (1)");
  await expect(page.locator(".transfer")).toContainText("already in play or equal time (1)");
  await expect(page.locator(".transfer .profile-summary")).toContainText("1 / 1");
  await expect(page.locator(".transfer thead th").last()).toContainText("After1");
});
