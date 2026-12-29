import { expect, test } from "@playwright/test";

test.use({ locale: "en-US", viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });

test("summary, private decision path, solution replay and deep MultiPV stay tied to the same PGN", async ({
  page,
}) => {
  const button = (name: string) => page.getByRole("button", { name, exact: true });
  const chart = page.locator(".rv-chart input");
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  const pgn =
    '[White "Aster"]\n[WhiteElo "1200"]\n[Black "Flora"]\n[BlackElo "1380"]\n[TimeControl "300+2"]\n[Result "1/2-1/2"]\n\n1. e4 e5 2. Bc4 Nc6 3. Qh5 Nf6 4. Qd1 1/2-1/2';
  await page.goto("/");
  await button("1200").tap();
  await button("Continue").tap();
  await page.locator(".setup-head summary").click();
  await button("Paste PGN").tap();
  await page.getByLabel("PGN text").fill(pgn);
  await button("Import PGN").tap();
  await expect(page.locator(".batch strong")).toContainText("1/1", { timeout: 30000 });
  await page.goto("/#games");
  await page.locator(".tf-game").filter({ hasText: "Flora" }).getByRole("button").first().tap();
  const summary = page.locator(".rv-summary");
  for (const word of ["Aster 1200", "Flora 1380", "300+2", "1/2-1/2", "C23"])
    await expect(summary).toContainText(word);
  await expect(button("My moves")).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator(".rv-precision .rv-two b")).toHaveCount(2);
  await expect(page.locator(".class-count")).toHaveCount(13);
  await expect(page.locator(".rv-chart")).toBeVisible();
  await button("Start review").tap();
  await expect(chart).toHaveValue("6");
  await expect(page.locator(".rv-coach")).not.toContainText("Qxf7#");
  await expect(page.locator(".rv-chart")).toBeHidden();
  await expect(page.locator(".rv-notation")).toBeHidden();
  for (const target of [
    page.locator(".chess"),
    page.locator(".rv-message"),
    button("Retry"),
    button("Show best move"),
  ]) {
    await expect(target).toBeInViewport({ ratio: 1 });
    expect(
      await target.evaluate((e) => {
        const r = e.getBoundingClientRect();
        return e.contains(document.elementFromPoint(r.left + r.width / 2, r.bottom - 2));
      }),
    ).toBe(true);
  }
  await button("Previous decision").tap();
  await expect(chart).toHaveValue("4");
  await button("Both players").tap();
  await button("Next decision").tap();
  await expect(chart).toHaveValue("5");
  await button("My moves").tap();
  await expect(chart).toHaveValue("6");
  await button("Your move").tap();
  await expect(page.locator('[data-square="d1"]')).toHaveAttribute("aria-label", /queen/i);
  const origin = page.locator('[data-square="h5"]');
  await page.evaluate(() => {
    const board = document.querySelector(".rv-board");
    if (!board) throw Error("No board");
    new MutationObserver(() => {
      const queen = board.querySelector("[data-square=h5][data-key-square]");
      if (queen && board.querySelector(".arrows")) board.setAttribute("data-arrow-seen", "true");
    }).observe(board, {
      subtree: true,
      childList: true,
      attributes: true,
      attributeFilter: ["data-key-square"],
    });
  });
  await button("Show best move").tap();
  await expect(page.locator(".rv-board")).toHaveAttribute("data-arrow-seen", "true");
  await expect(page.locator(".rv-comparison-scores")).toContainText("Qxf7#");
  await expect(page.locator('[data-line="record"] button')).toHaveText(["Qd1"]);
  await expect(page.locator('[data-line="best"] button')).toHaveText(["Qxf7#"]);
  await button("Back to game").tap();
  await expect(page.locator('[data-square="d1"]')).toHaveAttribute("aria-label", /queen/i);
  await button("Before").tap();
  await expect(origin).toHaveAttribute("aria-label", /queen/i);
  await button("Previous decision").tap();
  await page.locator(".rv-more summary").tap();
  await button("Search deeper · up to 3 lines").tap();
  const candidates = page.locator(".rv-pvs button");
  await expect(candidates).toHaveCount(3, { timeout: 15000 });
  await expect(candidates.nth(1)).toContainText("pp");
  await expect(candidates.nth(1).locator("small").last()).not.toBeEmpty();
  await candidates.nth(1).tap();
  await expect(page.locator(".rv-coach")).toHaveCount(0);
  await button("Game line").tap();
  await expect(chart).toHaveValue("4");
  await page.locator(".rv-sheet > summary").tap();
  await expect(page.locator(".rv-notation button").last()).toContainText("Qd1");
  expect(errors).toEqual([]);
});
