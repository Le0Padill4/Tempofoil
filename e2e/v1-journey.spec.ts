import { test, expect } from "@playwright/test";
import { execFileSync } from "node:child_process";

test("the downloadable demo replays both transpositions and both tactics without an account", async ({
  page,
}) => {
  execFileSync(process.execPath, ["scripts/demo-v1.mjs"]);
  await page.goto("/#games");
  await page.getByRole("button", { name: "Paste PGN" }).click();
  await page.getByLabel("PGN file").setInputFiles("output/demo-v1/partidas.pgn");
  await expect(page.getByLabel("PGN text")).toHaveValue(/Jade/);
  await page.getByRole("button", { name: "Import PGN" }).click();
  const list = page.locator(".tf-game");
  await expect(list).toHaveCount(4);
  for (const opponent of ["Jade", "Cobre", "Sol", "Luna"])
    await expect(list.filter({ hasText: opponent })).toHaveCount(1);
  await expect(page.locator("main")).toHaveAttribute("aria-busy", "false");
  await page.reload();
  await expect(list).toHaveCount(4);
});
test.describe("Spanish import", () => {
  test.use({ locale: "es-EC" });
  test("Spanish 1200 guest pauses and resumes the newest 100 eligible archived games", async ({ page }) => {
    test.setTimeout(150000);
    const archive =
      "https://api.chess.com/pub/player/nube/games/" + new Date().toISOString().slice(0, 7).replace("-", "/");
    const games = Array.from({ length: 101 }, (_, i) => ({
      rules: "chess",
      pgn: `[White "Nube"]\n[Black "Fixture${i}"]\n[Result "0-1"]\n\n1. f3 e5 2. g4 Qh4# 0-1`,
      rated: true,
      time_control: "600",
      end_time: Math.floor(Date.now() / 1000) - 200 + i,
    }));
    await page.route("**/pub/player/**", (route) =>
      route.fulfill({
        json: route.request().url().endsWith("archives")
          ? { archives: [archive] }
          : { games: [...games, { ...games[100], rules: "bughouse" }] },
      }),
    );
    await page.goto("/");
    const click = (name: string) => page.getByRole("button", { name, exact: true }).first().click();
    await click("1200");
    await click("Continuar");
    await click("Importar desde Chess.com");
    await page.getByLabel("Usuario público").fill("Nube");
    await click("Importar partidas");
    const status = page.locator(".batch strong");
    await expect(status).toContainText("/100");
    await click("Pausar lote");
    await expect(status).toHaveText(/En pausa · \d+\/100/);
    await page.reload();
    await expect(status).toHaveText(/En pausa · \d+\/100/);
    await click("Reanudar lote");
    await expect(status).toHaveText("Análisis completo · 100/100", { timeout: 110000 });
    await expect(page.locator(".batch")).toContainText("/ 400 jugadas clasificadas");
    await page.reload();
    await expect(status).toHaveText("Análisis completo · 100/100");
    await page.goto("/#games");
    await expect(page.locator(".tf-game").first()).toContainText("Fixture100");
  });
});
