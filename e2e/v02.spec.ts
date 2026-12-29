import { test, expect, type Page } from "@playwright/test";

const button = (page: Page, name: string) => page.getByRole("button", { name, exact: true });

test("1200 Rapid guest can set a custom session independently of the active time budget", async ({
  page,
}) => {
  await page.goto("/");
  await page.locator(".setup-extra summary").click();
  await button(page, "Rapid").click();
  await button(page, "1200").click();
  await button(page, "Continue").click();
  await button(page, "Continue as a guest").click();
  await expect(page.locator(".chess")).toBeVisible();
  await page.goto("/#practice");
  const controls = page.locator(".session-settings");
  const count = controls.getByLabel("Decisions");
  await expect(count.locator("option")).toHaveText(["3", "5", "10", "15", "Custom"]);
  await count.selectOption("custom");
  await controls.getByLabel("Count").fill("7");
  await controls.getByLabel("Active time").selectOption("60");
  await expect(controls).toContainText("2:55");
  await expect(page.locator("main")).toHaveAttribute("aria-busy", "false");
  await page.reload();
  await expect(controls.getByLabel("Count")).toHaveValue("7");
  await expect(controls.getByLabel("Active time")).toHaveValue("60");
  await page.goto("/#today");
  await expect(page.locator(".count")).toHaveText("1 / 7");
});

test("active clock excludes inactivity, hidden tabs and pauses, then allows finishing the current decision", async ({
  page,
}) => {
  await page.clock.install({ time: new Date("2026-12-27T13:00:00Z") });
  await page.goto("/#practice");
  const controls = page.locator(".session-settings");
  await controls.getByLabel("Active time").selectOption("60");
  await page.goto("/#today");
  await expect(page.locator(".count")).toHaveText("1 / 5");
  const clock = page.locator(".study-clock");
  await expect(clock).toBeVisible();
  await page.clock.fastForward(70000);
  await expect(clock).toContainText("0:30");
  await page.getByRole("button", { name: /^Pause/ }).click();
  const suspended = await page.getByRole("heading", { name: /Paused/ }).innerText();
  await page.clock.fastForward(90000);
  await expect(page.getByRole("heading", { name: /Paused/ })).toHaveText(suspended);
  await button(page, "Resume").click();
  const hidden = (value: boolean) =>
    page.evaluate((value) => {
      Object.defineProperty(document, "hidden", { configurable: true, value });
      document.dispatchEvent(new Event("visibilitychange"));
    }, value);
  await hidden(true);
  await page.clock.fastForward(90000);
  await hidden(false);
  await expect(clock).toContainText("0:30");
  await page.keyboard.press("Shift");
  await page.clock.fastForward(32000);
  await expect(page.getByText("Time reached. Finish this position.")).toBeVisible();
  await expect(page.locator(".count")).toHaveText("1 / 5");
  await page.locator('[data-square="f1"]').click();
  await page.locator('[data-square="c4"]').click();
  await expect(page.getByText("Bc4 · Correct")).toBeVisible();
  await page.getByRole("button", { name: /^(Finish|Continue)$/ }).click();
  await expect(page.getByRole("heading", { name: "Session complete" })).toBeVisible();
  await expect(page.locator(".count")).toHaveCount(0);
  await expect(page.locator(".tf-finish")).toContainText("1 unassisted in this session · 1 position");
});

test("three Caro-Kann Advance games count by side, exclude duplicates and separate starter coverage", async ({
  page,
}) => {
  const games = ["A", "B", "C"].map(
    (opponent, i) =>
      '[Event "Caro ' +
      opponent +
      '"]\n[White "' +
      (i === 2 ? opponent : "Learner") +
      '"]\n[Black "' +
      (i === 2 ? "Learner" : opponent) +
      '"]\n[Result "0-1"]\n\n1. e4 c6 2. d4 d5 3. e5 ' +
      ["Bf5", "c5", "e6"][i] +
      " 0-1",
  );
  await page.goto("/#games");
  await button(page, "Paste PGN").click();
  await page.getByLabel("PGN text").fill([...games, games[0]].join("\n\n"));
  await page.getByLabel("Match player instead").fill("Learner");
  await button(page, "Import PGN").click();
  await expect(page.locator(".tf-game")).toHaveCount(3);
  await page.goto("/#training");
  const panel = page.locator(".setup-plan");
  await panel.locator(".custom14 > summary").click();
  const summary = panel.locator("p[aria-live]");
  await expect(summary).toHaveText(/3 games .*1 W \/ 0 D \/ 2 L/);
  await panel.getByLabel("Your pieces").selectOption("w");
  await expect(summary).toHaveText(/2 games .*0 W \/ 0 D \/ 2 L/);
  await panel.getByLabel("Your pieces").selectOption("b");
  await expect(summary).toHaveText(/1 game .*1 W \/ 0 D \/ 0 L/);
  await page.goto("/#insights");
  await expect(page.locator(".tf-coverage")).toContainText("0/9");
  await expect(page.getByText(/Starter course coverage/)).toContainText("9/9");
});
