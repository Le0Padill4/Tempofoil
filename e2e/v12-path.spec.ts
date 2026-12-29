import { expect, test } from "@playwright/test";
test("an independent mastery exam survives reload without instantly granting mastery", async ({ page }) => {
  await page.goto("/#path");
  await page
    .getByRole("button", { name: /Mastery test/ })
    .first()
    .click();
  // Five evenly distributed decisions from the deep Italian package,
  // including development on move 3 and the move 23 middlegame.
  const moves = ["a2a4", "d2e4", "c4d5", "b1d2", "f1c4"];
  for (const [i, uci] of moves.entries()) {
    if (i === 2) await page.reload();
    await expect(page.locator(".tf-board")).toHaveAttribute("data-blind", "true");
    await expect(page.locator(".tf-board .score-meter")).toBeHidden();
    if (i < moves.length - 1) await expect(page.locator(".tf-queue")).not.toContainText(/a4|e4|d5|d2|c4/);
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
  await expect(page.getByLabel("Line mastery")).toHaveAttribute("max", "25");
});

test("a black course opens a scoped review or mastery test without replaying the request on reload", async ({
  page,
}) => {
  for (const action of ["review", "test"]) {
    await page.goto("/#path/f21db3f039822f3d/b/" + action);
    await expect(page).toHaveURL(/#lesson$/);
    await expect(page.locator('[data-square="f8"]')).toHaveAttribute("aria-label", /rook/i);
    await expect(page.locator("main")).toHaveAttribute("aria-busy", "false");
    await page.reload();
    await expect(page.locator('[data-square="f8"]')).toHaveAttribute("aria-label", /rook/i);
    await expect(page.locator(".chess .arrows")).toHaveCount(0);
  }
});
test("the academy advertises actual activity counts and resumes the interrupted course", async ({ page }) => {
  await page.goto("/#academy");
  await expect(
    page.locator(".academy-open").filter({ has: page.locator("strong", { hasText: "Develop with tempo" }) }),
  ).toContainText("0 / 4");
  await page.goto("/#study/f21db3f039822f3d/w/learn");
  for (const square of ["e2", "e4"]) await page.locator('[data-square="' + square + '"]').click();
  await expect(page.locator("main")).toHaveAttribute("aria-busy", "false");
  await page.goto("/#academy");
  await expect(page.locator(".academy-next")).toContainText("Continue learning");
  await page.locator(".academy-next button").click();
  await expect(page).toHaveURL(/#study\/f21db3f039822f3d\/w$/);
  await expect(page.locator('[data-square="e4"]')).toHaveAttribute("aria-label", /pawn/i);
});
