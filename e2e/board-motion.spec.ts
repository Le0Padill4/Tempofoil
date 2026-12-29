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

test("the king and rook land together, and turning motion off prevents later flights", async ({ page }) => {
  await page.goto("/#repertoire");
  await page.locator(".chess").first().waitFor();
  await page
    .locator(".chess")
    .first()
    .evaluate((root) => {
      // Observe the real animations at commit time, independent of machine speed.
      new MutationObserver(() => {
        for (const piece of root.querySelectorAll<SVGElement>(".cell .piece")) {
          const square = piece.parentElement?.dataset.square;
          const effect = piece.getAnimations()[0]?.effect;
          if (square && effect instanceof KeyframeEffect) {
            const path = effect.getKeyframes()[0].transform;
            if (path) root.setAttribute("data-motion-" + square, `${effect.getTiming().duration}|${path}`);
          }
        }
      }).observe(root, { childList: true, subtree: true });
    });
  for (const move of ["e2e4", "e7e5", "g1f3", "b8c6", "f1c4", "g8f6", "e1g1"]) {
    for (const square of [move.slice(0, 2), move.slice(2)])
      await page.locator(`[data-square="${square}"]`).click();
  }
  const board = page.locator(".chess").first();
  await expect(board).toHaveAttribute("data-motion-g1", /195\|translate.*-/);
  await expect(board).toHaveAttribute("data-motion-f1", /195\|translate[^-]*$/);
  await page.emulateMedia({ reducedMotion: "reduce" });
  for (const square of ["d7", "d6"]) await page.locator(`[data-square="${square}"]`).click();
  await expect(page.locator('[data-square="d6"]')).toHaveAccessibleName(/black pawn/);
  await expect(board).not.toHaveAttribute("data-motion-d6", /./);
});

test("a promoting pawn reaches the last rank before the chosen piece appears", async ({ page }) => {
  await page.goto("/#repertoire");
  for (const move of ["h2h4", "a7a5", "h4h5", "a5a4", "h5h6", "a4a3", "h6g7", "a3b2", "g7h8"]) {
    for (const square of [move.slice(0, 2), move.slice(2)])
      await page.locator(`[data-square="${square}"]`).click();
  }
  const board = page.locator(".chess").first();
  await board.evaluate((root) => {
    new MutationObserver(() => {
      const pawn = root.querySelector("[data-promoting]");
      if (!pawn) return;
      const chosen = root.querySelector('[data-square="h8"] .piece');
      const effect = chosen?.getAnimations()[0]?.effect;
      if (effect instanceof KeyframeEffect) {
        root.setAttribute(
          "data-test-promotion",
          [
            pawn.getAttribute("data-promoting"),
            getComputedStyle(pawn).animationName,
            effect.getKeyframes()[0].opacity,
            effect.getTiming().duration,
          ].join("|"),
        );
      }
    }).observe(root, { childList: true });
  });
  await page
    .getByRole("dialog")
    .getByRole("button", { name: /knight/ })
    .click();
  await expect(board).toHaveAttribute("data-test-promotion", "h8|promote-after-travel|0|195");
  await expect(page.locator("[data-promoting], [data-captured]")).toHaveCount(0);
  await expect(page.locator('[data-square="h8"]')).toHaveAccessibleName(/white knight/);
});

test("teaching arrows emerge at the origin and respect reduced motion", async ({ page }) => {
  await page.goto("/#study/f21db3f039822f3d/w");
  const arrow = page.locator(".chess .arrows > g").first();
  await expect(arrow).toHaveCSS("animation-name", "teach-arrow");
  await expect(arrow).toHaveAttribute("style", /56.25% 81.25%/);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(arrow).toHaveCSS("animation-name", "none");
});
