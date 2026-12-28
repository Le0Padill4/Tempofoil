import { test, expect } from "@playwright/test";

test("only games completed after the lesson transfer, even on reimport and reload", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.clock.install({ time: new Date("2026-05-12T09:00:00Z") });
  await page.goto("/#today");
  const button = (name: string) => page.getByRole("button", { name, exact: true });
  for (const square of ["f1", "c4"]) await page.locator('[data-square="' + square + '"]').click();
  await expect(page.locator(".tf-response")).toContainText("Correct");
  await expect(page.locator("main")).toHaveAttribute("aria-busy", "false");
  await page.clock.fastForward(2 * 3600000);
  await page.goto("/#games");
  await button("Paste PGN").click();
  const chunk = (hour: string) =>
    '[Event "Transfer"]\n[White "Test"]\n[Black "Case ' +
    hour +
    '"]\n[Date "2026.05.12"]\n[StartTime "' +
    (hour === "08" ? "07:30:00" : "09:30:00") +
    '"]\n[EndDate "2026.05.12"]\n[EndTime "' +
    hour +
    ':00:00"]\n[Timezone "UTC"]\n\n1. e4 e5 2. Nf3 Nc6 3. Bc4 Nf6 1/2-1/2';
  await page.getByLabel("PGN text").fill(["08", "10", "10"].map(chunk).join("\n\n"));
  await button("Import PGN").click();
  await expect(page.getByRole("status")).toContainText("2 added");
  await page.goto("/#insights");
  await button("Applied in your games").click();
  const panel = page.locator(".transfer");
  await expect(panel.locator(".profile-summary")).toContainText("1 / 1");
  await expect(panel.locator(".transfer-pair")).toContainText("Bc4");
  await page.reload();
  await expect(panel.locator(".profile-summary")).toContainText("1 / 1");
  await page.locator(".transfer select").first().selectOption("0");
  await page.locator(".transfer input").first().fill("2026-05-14");
  await expect(panel.locator(".transfer-pair")).toHaveCount(0);
});
