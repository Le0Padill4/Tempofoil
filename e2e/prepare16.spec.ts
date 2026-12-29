import { test, expect } from "@playwright/test";

test.use({ locale: "es-EC", hasTouch: true, isMobile: true, viewport: { width: 390, height: 844 } });
test("opponent report filters time controls, replays either move order and starts practice with observed moves", async ({
  page,
}) => {
  const games = [
    "1.e4 c6 2.d4 d5 3.e5 Bf5 0-1",
    "1.d4 d5 2.e4 c6 3.e5 Bf5 1-0",
    "1.e4 e5 2.Nf3 Nc6 3.Bc4 1/2-1/2",
  ].map((line, i) => ({
    pgn: '[White "Player' + i + '"]\n[Black "Rival"]\n\n' + line,
    time_control: i === 2 ? "180+2" : "600",
    rules: "chess",
    end_time: 1776510000 + i,
  }));
  await page.route("**/pub/player/rival/games/**", (r) =>
    r.fulfill({
      json: r.request().url().endsWith("archives")
        ? { archives: ["https://api.chess.com/pub/player/rival/games/2026/04"] }
        : { games },
    }),
  );
  await page.goto("/#prepare");
  await page.getByLabel("Usuario público del rival").fill("Rival");
  await page.getByRole("button", { name: "Consultar archivo" }).tap();
  await expect(page.locator(".prep-family")).toContainText("Defensa Caro-Kann (2/3)");
  await page.getByRole("combobox", { name: "Ritmo de juego" }).selectOption("600");
  await expect(page.locator(".prep-family")).toContainText("Defensa Caro-Kann (2/2)");
  const first = page.locator(".prep-choice").filter({ hasText: "Bf5" }).first();
  await first.locator("summary").tap();
  await first.getByRole("button", { name: /e4 c6 d4 d5 e5/ }).tap();
  await expect(page.locator(".observed-board")).toContainText("e4 c6 d4 d5 e5");
  await page.getByRole("button", { name: "Volver al informe" }).tap();
  await page
    .locator(".prep-choice")
    .filter({ hasText: /^e4 c6 ·/ })
    .first()
    .getByRole("button", { name: "Partida de práctica" })
    .tap();
  const spar = page.locator(".tf-spar");
  await expect(spar.locator("[data-square=c6]")).toHaveAttribute("aria-label", /peón negro/);
  await spar.locator("[data-square=d2]").tap();
  await spar.locator("[data-square=d4]").tap();
  await expect(spar.locator(".spar-status")).toContainText("Respuestas observadas · d5 · 1/1");
});
