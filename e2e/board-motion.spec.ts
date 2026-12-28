import { expect, test } from "@playwright/test";

test("a captured pawn fades only where it stood, en passant included", async ({ page }) => {
  await page.goto("/#repertoire");
  await page.locator(".chess").first().waitFor();
  await page.evaluate(() => {
    const board = document.querySelector(".chess");
    if (!board) throw Error("missing board");
    new MutationObserver((records) => {
      for (const record of records)
        for (const n of record.addedNodes)
          if (n instanceof HTMLElement && n.dataset.captured)
            board.setAttribute("data-test-victim", n.dataset.captured);
    }).observe(board, { childList: true });
  });
  for (const s of ["e2", "e4", "a7", "a6", "e4", "e5", "d7", "d5", "e5", "d6"])
    await page.locator('[data-square="' + s + '"]').click();
  await expect(page.locator(".chess")).toHaveAttribute("data-test-victim", "d5");
  await expect(page.locator("[data-captured]")).toHaveCount(0);
  await expect(page.locator('[data-square="d6"]')).toHaveAccessibleName(/white pawn/);
  await page.emulateMedia({ reducedMotion: "reduce" });
  for (const s of ["c7", "d6"]) await page.locator('[data-square="' + s + '"]').click();
  await expect(page.locator('[data-square="d6"]')).toHaveAccessibleName(/black pawn/);
  await expect(page.locator(".chess")).toHaveAttribute("data-test-victim", "d5");
});

test("checkmate is announced separately from check in the board and the live region", async ({ page }) => {
  await page.goto("/#workshop");
  for (const s of ["h5", "f7"]) await page.locator('[data-square="' + s + '"]').click();
  await expect(page.locator('[data-square="e8"]')).toHaveAccessibleName(/checkmate/);
  await expect(page.locator(".board-message")).toContainText("Checkmate on e8");
  await expect(page.locator(".check .board-badge")).toHaveText("#");
});
