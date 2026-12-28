import { expect, test } from "@playwright/test";
test("seeded practice repeats the opponent's response and labels the empty sample", async ({ page }) => {
  await page.goto("/#openings/shuffle/w:c10facbb8c987e48");
  await page.locator(".opponent-settings summary").click();
  const mode = page.getByLabel("Reply strategy");
  await expect(mode.locator("option")).toHaveCount(7);
  await mode.selectOption("common");
  await page.getByLabel("Optional seed").fill("217");
  const run = async () => {
    await page.getByRole("button", { name: "Restart with seed" }).click();
    for (const sq of ["d2", "d4"]) await page.locator(`[data-square="${sq}"]`).click();
    await expect(page.locator(".opponent-proof")).toContainText("No personal sample");
    return page.locator(".variation-strip [aria-current]").innerText();
  };
  const first = await run();
  expect(await run()).toBe(first);
  await mode.selectOption("repertoire");
  await expect(page.getByRole("link", { name: "Save a line for this side" })).toHaveAttribute(
    "href",
    "#repertoire",
  );
});
