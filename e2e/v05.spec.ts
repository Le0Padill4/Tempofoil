import { test, expect, type Page } from "@playwright/test";
const button = (p: Page, name: string) => p.getByRole("button", { name, exact: true });
test("select an unprepared reply, add a branch, restore the tree and revisit its source decision", async ({
  page,
}) => {
  await page.goto("/#games");
  await button(page, "Paste PGN").click();
  await page
    .getByLabel("PGN text")
    .fill('[White "W"]\n[Black "B"]\n[Result "1-0"]\n\n1. e4 c6 2. d4 d5 3. e5 1-0');
  await button(page, "Import PGN").click();
  await expect(page.locator(".tf-game")).toHaveCount(1);
  await page.goto("/#repertoire");
  await button(page, "Gaps").click();
  const lab = page.locator(".rl-response");
  await expect(lab.locator("h2")).toContainText("White · c6");
  await lab.locator('[data-square="d2"]').click();
  await lab.locator('[data-square="d4"]').click();
  await button(page, "Add response · d4").click();
  await expect(lab.getByRole("status")).toContainText("Saved as a separate branch");
  await expect(page.locator(".rl-metrics")).toContainText("2/3");
  const origin = await lab.getByRole("link", { name: "Review source game" }).getAttribute("href");
  expect(origin).toMatch(/^#analysis\/[^/]+\/2$/);
  await expect(page.locator("main")).toHaveAttribute("aria-busy", "false");
  await expect(page.getByRole("alert")).toHaveCount(0);
  await page.reload();
  await expect(page.locator(".rep-select")).toContainText("Saved branches · 1");
  await button(page, "Tree").click();
  for (const move of ["1.e4", "1…c6", "2.d4"])
    await page.locator(".rl-tree summary").filter({ hasText: move }).last().click({ timeout: 3500 });
  await expect(button(page, "Train branch")).toBeVisible();
  await button(page, "Gaps").click();
  await expect(lab.locator("h2")).toContainText("White · d5");
  await page.goto("/#games");
  await expect(page.locator(".tf-game")).toHaveCount(1);
  await page.goto("/" + origin?.replace("analysis", "repertoire"));
  await expect(lab.locator("h2")).toContainText("White · c6");
  await lab.locator('[data-square="d2"]').click();
  await lab.locator('[data-square="d4"]').click();
  await button(page, "Add response · d4").click();
  await expect(lab.getByRole("status")).toContainText("already saved");
});
