import { expect, test } from "@playwright/test";
test.use({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
test("a real Stockfish mate-in-two follows the chosen line, persists retries and opens the game", async ({
  page,
}) => {
  const button = (name: string) => page.getByRole("button", { name, exact: true });
  const move = async (from: string, to: string) => {
    for (const sq of [from, to]) await page.locator('[data-square="' + sq + '"]').tap();
  };
  await page.goto("/#games");
  await button("Paste PGN").tap();
  await page
    .getByLabel("PGN text")
    .fill(
      '[White "Local"]\n[Black "Guest"]\n[SetUp "1"]\n[FEN "7k/8/8/5QK1/8/8/8/8 w - - 0 1"]\n[Result "1/2-1/2"]\n\n1. Qh7+ Kxh7 1/2-1/2',
    );
  await button("Import PGN").tap();
  await expect(page.locator(".batch strong")).toContainText("Analysis complete", { timeout: 20000 });
  await page.goto("/#tactics");
  const panel = page.locator(".personal-tactics");
  await panel.getByLabel("Theme").selectOption("mate");
  await panel.getByRole("button", { name: /Start puzzles/ }).tap();
  await button("Add to collection").tap();
  await move("f5", "h7");
  await expect(panel).toContainText("Outside the verified lines");
  await move("g5", "g6");
  await expect(panel).toContainText("Decision 2", { timeout: 15000 });
  await expect(panel).toContainText("Kg6 Kg8");
  await page.screenshot({ path: "output/playwright/tactics.png" });
  await move("f5", "c8");
  await expect(panel).toContainText("Solved");
  await expect(panel).toContainText("0 XP");
  await expect(page.locator("main")).toHaveAttribute("aria-busy", "false");
  await button("Source game").tap();
  await expect(page.locator(".rv-chart input")).toHaveValue("0");
  await page.goto("/#tactics");
  await page.reload();
  await button("My collection").tap();
  await expect(panel).toContainText("0/1");
  await expect(panel).toContainText("1 position");
});
