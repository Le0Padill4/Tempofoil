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
test("a personalized mode and its seed survive reload and opening rehearsal is capped at twenty decisions", async ({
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
  await page.getByRole("button", { name: "Rehearse an opening" }).click();
  const decisions = page.getByLabel("Decisions to play");
  await expect(decisions.locator("option")).toHaveText(["1", "3", "5", "10", "20"]);
  await expect(decisions.locator('option[value="0"]')).toHaveCount(0);
  await decisions.selectOption("20");
  await expect(page.locator(".continue-study strong")).toContainText("0 / 20");
  // Exercise the same stop condition at its smallest budget. The student's
  // move and the response form a single completed decision.
  await decisions.selectOption("1");
  for (const sq of ["e2", "e4"]) await page.locator(`[data-square="${sq}"]`).click();
  await expect(page.locator(".tf-spar-tools .tf-cue")).toHaveText("Review your plan", { timeout: 15000 });
  await expect(page.locator(".continue-study strong")).toContainText("1 / 1");
  await expect(page.locator(".tf-scores b")).toHaveCount(2);
  await page.getByRole("button", { name: "Review session", exact: true }).click();
  await expect(page.locator(".simulation-review")).toContainText("without a result (*)");
});
