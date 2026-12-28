import { test, expect } from "@playwright/test";
test("a missing lazy chunk allows backup and route recovery", async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, locale: "en-US", serviceWorkers: "block" });
  try {
    const page = await context.newPage();
    await page.route(/\/assets\/Explorer-[^/]+\.js$/, (r) => r.abort());
    await page.goto("/#today");
    await expect(page.locator(".chess")).toBeVisible();
    await page.goto("/#openings");
    const alert = page.getByRole("alert");
    await expect(alert).toContainText("This screen could not load");
    const download = page.waitForEvent("download");
    await alert.getByText("Export JSON backup").click();
    expect((await download).suggestedFilename()).toMatch(/\.json$/);
    await alert.getByText("Back to today").click();
    await expect(page.locator(".chess")).toBeVisible();
  } finally {
    await context.close();
  }
});
