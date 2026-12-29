import { test, expect } from "@playwright/test";

// Run separately with PUBLIC_SMOKE=1. Results depend on current public archives.
// No mock routes, provider logins, real account credentials or permanent data.
if (process.env.PUBLIC_SMOKE === "1") {
  for (const [provider, name] of [
    ["chess.com", "erik"],
    ["lichess", "thibault"],
  ] as const) {
    test(`public ${provider} completed history and live review`, async ({ page }) => {
      test.setTimeout(150000);
      const errors: string[] = [];
      page.on("pageerror", (error) => errors.push(error.message));
      const prefix = `output/playwright/live-${provider}`;
      if (provider === "lichess") await page.setViewportSize({ width: 390, height: 844 });
      await page.goto("/#games");
      await page.getByLabel("Platform").selectOption(provider);
      await page.getByLabel("Public username").fill(name);
      await page.getByLabel("Games to import").selectOption("20");
      const start = Date.now();
      await page.getByRole("button", { name: "Import games", exact: true }).click();
      const list = page.locator(".tf-game");
      await expect(list.first()).toBeVisible({ timeout: 65000 });
      await expect(page.locator('.tf-games [role="status"]')).toContainText(/\d+ added/);
      const count = await list.count();
      console.log({ provider, count, importMs: Date.now() - start });
      expect(count).toBeGreaterThan(0);
      expect(count).toBeLessThanOrEqual(20);
      await expect(list.first()).toContainText(provider === "chess.com" ? "Chess.com" : "Lichess");
      await page.screenshot({ path: `${prefix}-history.png` });
      await page.getByRole("link", { name: "See my report" }).click();
      await expect(page.getByRole("heading", { name: "Opening insights" })).toBeVisible();
      await expect(page.locator(".tf-family").first()).toBeVisible();
      await page.screenshot({ path: `${prefix}-insights.png` });
      await page.getByRole("link", { name: "My games", exact: true }).click();
      for (let index = 0; index < Math.min(3, count); index++) {
        await list
          .nth(index)
          .getByRole("button", { name: /Review/ })
          .click();
        const review = Date.now();
        const run = page.getByRole("button", { name: "Analyze game", exact: true });
        await run.or(page.locator(".rv-precision")).first().waitFor({ timeout: 70000 });
        if (await run.isVisible()) await run.click();
        await page.locator(".rv-precision").waitFor({ timeout: 70000 });
        if (await page.locator(".rv-precision:not([open]) > summary").isVisible())
          await page.locator(".rv-precision > summary").click();
        await expect(page.getByText("Move precision", { exact: true })).toBeVisible({ timeout: 70000 });
        const turns = page.locator("button.rv-pair");
        console.log({ provider, index, analysisMs: Date.now() - review, turns: await turns.count() });
        if (await turns.count()) {
          await turns.first().click();
          await page.screenshot({ path: `${prefix}-review.png` });
          await page.getByRole("button", { name: "Retry" }).click();
          await expect(page.getByRole("heading", { name: "Find a better move" })).toBeVisible();
          await expect(page.getByRole("button", { name: "Source game" })).toBeVisible();
          await page.screenshot({ path: `${prefix}-lesson.png` });
          await page.getByRole("button", { name: "Source game" }).click();
          await page.locator(".rv-precision").waitFor({ timeout: 70000 });
          if (await page.locator(".rv-precision:not([open]) > summary").isVisible())
            await page.locator(".rv-precision > summary").click();
          await expect(page.getByText("Move precision", { exact: true })).toBeVisible();
          expect(errors).toEqual([]);
          return;
        }
        await page.getByRole("link", { name: "My games", exact: true }).click();
      }
      throw Error("No engine-confirmed turning point in current public sample");
    });
  }
}
