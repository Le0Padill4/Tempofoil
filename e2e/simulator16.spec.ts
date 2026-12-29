import { expect, test } from "@playwright/test";
test.use({ locale: "en-US", isMobile: true, hasTouch: true, viewport: { width: 390, height: 844 } });
test("human samples, bounded decision time and isolated review of unscored practice", async ({
  page,
}, info) => {
  const button = (name: string) => page.getByRole("button", { name, exact: true });
  await page.goto("/#practice");
  await button("Rehearse an opening").tap();
  await page.getByRole("combobox", { name: "Replies", exact: true }).selectOption("human");
  for (const s of ["e2", "e4"]) await page.locator('[data-square="' + s + '"]').tap();
  await expect(page.locator(".spar-status")).toContainText("Lichess sample");
  await page.getByRole("combobox", { name: "Per move", exact: true }).selectOption("15");
  await expect(page.getByRole("timer")).toBeVisible();
  await page.screenshot({ path: info.outputPath("spar.png") });
  await button("End and review").tap();
  await expect(page.locator(".simulation-review")).toContainText("without a result (*)");
  await button("Analyze game").tap();
  await expect(page.locator(".rv-status")).toContainText("Analysis complete", { timeout: 20000 });
  await expect(page.locator(".rv-add")).toHaveCount(0);
  await page.locator(".rv-sheet > summary").tap();
  const download = page.waitForEvent("download");
  await button("Original PGN").tap();
  const file = await download;
  const text = await import("node:fs/promises").then(async (fs) => fs.readFile(await file.path(), "utf8"));
  expect(text).toMatch(/\[Result "\*"\]/);
  expect(text).toMatch(/1\. e4 .+ \*/);
  await page.screenshot({ path: info.outputPath("summary.png"), fullPage: true });
  await page.goto("/#games");
  await expect(page.locator(".tf-game")).toHaveCount(0);
});
test("time out ends the exercise and restart opens a fresh clock", async ({ page }) => {
  await page.clock.install();
  await page.goto("/#practice");
  await page.getByRole("button", { name: "Rehearse an opening" }).tap();
  await page.getByRole("combobox", { name: "Per move", exact: true }).selectOption("15");
  await page.clock.fastForward(16000);
  await expect(page.locator(".tf-spar-tools .tf-cue")).toHaveText("Time is up");
  await page.getByRole("button", { name: "Restart", exact: true }).tap();
  await expect(page.getByRole("timer")).toHaveText("15 s");
});
