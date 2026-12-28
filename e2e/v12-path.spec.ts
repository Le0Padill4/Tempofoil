import { expect, test } from "@playwright/test";
test("an independent mastery exam survives reload without instantly granting mastery", async ({ page }) => {
  await page.goto("/#path");
  await page
    .getByRole("button", { name: /Mastery test/ })
    .first()
    .click();
  const moves = ["d2d3", "b1d2", "c1d2", "c3d4", "d2d4"];
  for (const [i, uci] of moves.entries()) {
    if (i === 2) await page.reload();
    for (const sq of [uci.slice(0, 2), uci.slice(2)])
      await page.locator('[data-square="' + sq + '"]').click();
    await expect(page.locator(".tf-cue")).toContainText("Correct");
    await expect(page.locator("main")).toHaveAttribute("aria-busy", "false");
    await page.getByRole("button", { name: i === 4 ? "Finish" : "Continue", exact: true }).click();
    await expect(page.locator("main")).toHaveAttribute("aria-busy", "false");
  }
  await page.getByRole("button", { name: "View progress" }).click();
  await expect(page).toHaveURL(/#path$/);
  await expect(page.getByLabel("Line mastery")).toHaveAttribute("value", "0");
});
