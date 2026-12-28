import { expect, test } from "@playwright/test";

test.use({ locale: "es-EC", viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
test("coach cites three playable priorities from the latest 100 synthetic archive games", async ({
  page,
}) => {
  test.setTimeout(120000);
  const archive = "https://api.chess.com/pub/player/demoana/games/2026/04";
  const now = Math.floor(Date.now() / 1000) - 600;
  const games = Array.from({ length: 102 }, (_, i) => ({
    rules: "chess",
    end_time: now + i,
    start_time: now + i - 300,
    time_control: "600",
    pgn:
      '[White "DemoAna"]\n[Black "Rival' +
      i +
      '"]\n[Result "1/2-1/2"]\n\n' +
      (i > 99
        ? "1.e4 e5 2.Bc4 Nc6 3.Qh5 Nf6 4.Qd1"
        : i % 2
          ? "1.e4 c6 2.d4 d5 3.e5 Bf5 4.Nf3 e6"
          : "1.d4 d5 2.Bf4 Nf6 3.e3 c5 4.c3 Nc6") +
      " 1/2-1/2",
  }));
  await page.route("**/pub/player/demoana/games/**", (route) =>
    route.fulfill({ json: route.request().url().endsWith("archives") ? { archives: [archive] } : { games } }),
  );
  await page.goto("/");
  const button = (name: string) => page.getByRole("button", { name, exact: true });
  await button("1200").tap();
  await button("Continuar").tap();
  await button("Importar desde Chess.com").tap();
  await page.getByLabel("Usuario público").fill("DemoAna");
  await button("Importar partidas").tap();
  await page.locator(".custom14 > summary").tap();
  const coach = page.locator(".coach-report");
  await expect(coach).toContainText("100 partidas");
  await expect(coach.locator(".coach-launch")).toHaveCount(3);
  await expect(page.locator(".batch strong")).toContainText("100/100", { timeout: 90000 });
  await page.goto("/#insights");
  await expect(coach).toContainText("100 analizadas");
  await expect(coach.locator(".coach-launch")).toHaveCount(3);
  await button("24 h").tap();
  await coach.locator("summary").tap();
  await expect(coach.locator("dl")).toContainText("Recordados al repasar");
  for (const width of [320, 390, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    expect(await coach.evaluate((node) => node.scrollWidth <= node.clientWidth + 1)).toBe(true);
    await coach.screenshot({ path: "output/playwright/coach-" + width + ".png" });
  }
  const mate = coach.locator("li").filter({ hasText: "Encuentra el mate" });
  await expect(mate).toContainText("2/100");
  await mate.locator(".coach-source").tap();
  await expect(page.locator(".rv-chart input")).toHaveValue("6");
  await page.goto("/#insights");
  await mate.locator(".coach-launch").tap();
  await expect(page.locator(".task")).toBeVisible();
  await page.locator('[data-square="h5"]').tap();
  await page.locator('[data-square="f7"]').tap();
  await expect(page.locator(".task")).toContainText("Correcto");
});
