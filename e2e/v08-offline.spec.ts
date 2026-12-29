import { test, expect } from "@playwright/test";
test("offline inventory distinguishes the engine from the lessons and survives restart", async ({
  page,
  context,
}) => {
  await page.goto("/#settings");
  await page.waitForFunction(() => !!navigator.serviceWorker.controller);
  await page.locator(".install-guide summary").click();
  const resources = page.locator(".resources");
  await expect(resources).toContainText("Lessons and catalog · available");
  await resources.getByRole("button", { name: /Download Stockfish/ }).click();
  await expect(resources).toContainText("Stockfish 19 · available");
  await context.setOffline(true);
  await page.reload();
  await page.locator(".install-guide summary").click();
  await expect(resources).toContainText("Stockfish 19 · available");
  await page.goto("/#practice");
  await page.getByRole("button", { name: "Rehearse an opening" }).click();
  for (const s of ["e2", "e4"]) await page.locator('[data-square="' + s + '"]').click();
  await expect(page.locator(".tf-spar-tools .tf-cue")).toHaveText("Your move", { timeout: 15000 });
  await expect(page.locator(".continue-study")).toContainText("1 / 3");
});
