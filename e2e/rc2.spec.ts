import { test, expect } from "@playwright/test";
test("actual final move stays separate from Stockfish lines", async ({ page }) => {
  const button = (name: string) => page.getByRole("button", { name, exact: true }).first();
  await page.goto("/");
  await button("1200").click();
  await button("Continue").click();
  await page.locator(".setup-head summary").click();
  await button("Paste PGN").click();
  await page
    .getByLabel("PGN text")
    .fill(
      '[White "Demo"]\n[Black "Test"]\n[Result "1/2-1/2"]\n\n1. e4 e5 2. Bc4 Nc6 3. Qh5 Nf6 4. Qd1 1/2-1/2',
    );
  await button("Import PGN").click();
  await expect(page.locator(".batch strong")).toContainText("1/1", { timeout: 30000 });
  await page.goto("/#games");
  await page.locator(".tf-game button").first().click();
  await page.locator(".rv-sheet > summary").click();
  await page.locator(".rv-notation button").filter({ hasText: "Qd1" }).click();
  await page.locator('[data-stage="solution"]').click();
  const compare = page.locator(".rv-comparison");

  await expect(compare.locator('[data-line="record"] button')).toHaveText(["Qd1"]);
  await expect(compare.locator('[data-line="best"]')).toContainText("Qxf7#");
  await compare.locator('[data-line="best"] button').first().click();
  await expect(page.locator('[data-square="f7"]')).toHaveAttribute("aria-label", /queen/i);
  await button("Game line").click();
  await expect(page.locator(".rv-strip [aria-current]")).toContainText("Qd1");
});
test("transfer returns to Bc4 before Nf6, with a route back", async ({ page }) => {
  await page.clock.install({ time: new Date("2026-05-12T09:00:00Z") });
  await page.goto("/#today");
  for (const sq of ["f1", "c4"]) await page.locator('[data-square="' + sq + '"]').click();
  await expect(page.locator(".tf-response")).toContainText("Correct");
  await page.clock.fastForward(7200000);
  await page.goto("/#games");
  await page.getByRole("button", { name: "Paste PGN" }).click();
  await page
    .getByLabel("PGN text")
    .fill(
      '[White "A"]\n[Black "Test"]\n[Date "2026.05.12"]\n[StartTime "09:40:00"]\n[UTCDate "2026.05.12"]\n[UTCTime "09:40:00"]\n[EndDate "2026.05.12"]\n[EndTime "10:00:00"]\n[Timezone "UTC"]\n\n1. e4 e5 2. Nf3 Nc6 3. Bc4 Nf6 1/2-1/2',
    );
  await page.getByRole("button", { name: "Import PGN" }).click();
  await expect(page.locator(".tf-game")).toHaveCount(1);
  await page.goto("/#transfer");
  await page.locator(".transfer-pair button").filter({ hasText: "Bc4" }).click();
  await expect(page.locator(".rv-strip [aria-current]")).toContainText("Bc4");
  await expect(page).toHaveURL(/\/4$/);
  await page.reload();
  await page.getByRole("button", { name: "Applied in your games", exact: true }).click();
  await expect(page.locator(".transfer-pair")).toContainText("Bc4");
});
test("pause, elapsed and hint survive a reload together", async ({ page }) => {
  await page.clock.install({ time: new Date("2026-05-12T09:00:00Z") });
  await page.goto("/#practice");
  await page.locator(".session-settings").getByLabel("Active time").selectOption("60");
  await page.goto("/#today");
  const clock = page.locator(".study-clock");
  await expect(clock).toContainText("/ 1:00");
  await page.clock.fastForward(20000);
  await page.keyboard.press("Shift");
  await page.clock.fastForward(20000);
  await page.getByRole("button", { name: "Get a hint", exact: true }).click();
  await clock.click();
  const heading = page.getByRole("heading", { name: /Paused/ });
  await expect(heading).toHaveText(/0:4/);
  const before = await heading.innerText();
  await expect(page.locator("main")).toHaveAttribute("aria-busy", "false");
  await page.reload();
  await page.clock.fastForward(90000);
  await expect(heading).toHaveText(before);
  await page.getByRole("button", { name: "Resume", exact: true }).click();
  await expect(clock).toContainText("0:4");
  await expect(page.getByRole("button", { name: "Get a hint", exact: true })).toHaveCount(0);
  await page.clock.fastForward(21000);
  await expect(page.getByText("Time reached. Finish this position.")).toBeVisible();
  await expect(page.locator("main")).toHaveAttribute("aria-busy", "false");
  await page.reload();
  await expect(page.getByText("Time reached. Finish this position.")).toBeVisible();
});
