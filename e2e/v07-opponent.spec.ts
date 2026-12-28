import { expect, test } from "@playwright/test";
test("seeded practice repeats the opponent's response and labels the empty sample", async ({ page }) => {
  await page.goto("/#openings/shuffle/w:c10facbb8c987e48");
  await page.locator(".opponent-settings summary").click();
  const mode = page.getByLabel("Reply strategy");
  await expect(mode.locator("option")).toHaveCount(12);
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
test("a personalized mode and its seed survive reload and can move into an open-ended game", async ({
  page,
}) => {
  await page.goto("/#openings/shuffle/w:c10facbb8c987e48");
  const details = page.locator(".opponent-settings summary");
  await details.click();
  const mode = page.getByLabel("Reply strategy");
  await mode.selectOption("adaptive");
  await page.getByLabel("Optional seed").fill("9102");
  await page.reload();
  await details.click();
  await expect(mode).toHaveValue("adaptive");
  await expect(page.getByLabel("Optional seed")).toHaveValue("9102");
  await page.goto("/#practice");
  await page.getByRole("button", { name: "Play the computer" }).click();
  await page.getByLabel("Decisions to play").selectOption("0");
  await expect(page.locator(".continue-study strong")).toContainText("Full game");
});
