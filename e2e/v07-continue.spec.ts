import { test, expect } from "@playwright/test";
test("carry a plan forward, receive move-specific feedback and undo the reply", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/#practice");
  await page.getByRole("button", { name: "Rehearse an opening" }).click();
  const session = page.locator(".continue-study");
  await expect(session.locator("[aria-current=step]")).toHaveText("Continue");
  for (const s of ["d2", "d4"]) await page.locator('[data-square="' + s + '"]').click();
  await expect(session).toContainText("d4");
  await expect(page.locator(".tf-spar-tools .tf-cue")).toHaveText("Your move", { timeout: 15000 });
  await expect(session).toContainText("1 / 3");
  await page.getByRole("button", { name: "Take back" }).click();
  await expect(session).toContainText("0 / 3");
  await expect(page.locator('[data-square="d2"]')).toHaveAttribute("aria-label", /pawn/);
});
