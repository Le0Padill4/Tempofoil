import { expect, test } from "@playwright/test";
import { Chess } from "chess.js";

test.use({ locale: "es-EC", hasTouch: true, isMobile: true, viewport: { width: 390, height: 844 } });
test("public opponent simulation auto-plays observed replies without changing the player's archive", async ({
  page,
}) => {
  const games = [
    '[White "Example"]\n[Black "Alpha"]\n\n1.e4 c6 2.d4 d5 3.e5 Bf5 1-0',
    '[White "Beta"]\n[Black "Example"]\n\n1.d4 d5 2.Bf4 Nf6 3.e3 e6 1/2-1/2',
  ].map((pgn, i) => ({ pgn, rules: "chess", end_time: 1776510000 + i }));
  await page.route("**/pub/player/example/games/**", (route) =>
    route.fulfill({
      json: route.request().url().endsWith("archives")
        ? { archives: ["https://api.chess.com/pub/player/example/games/2026/04"] }
        : { games },
    }),
  );
  await page.goto("/#prepare");
  await page.getByLabel("Usuario público del rival").fill("Example");
  await page.getByRole("button", { name: "Consultar archivo" }).tap();
  const white = page.locator(".prep-columns section").first();
  await expect(white).toContainText("Rival con blancas · 1");
  await expect(page.locator(".prep-columns section").last()).toContainText("Rival con negras · 1");
  await page.screenshot({ path: "output/playwright/prepare.png" });
  await white.getByRole("button", { name: "Simular desde el inicio" }).tap();
  const simulation = page.locator(".observed-board");
  await expect(simulation).toContainText("e4");
  await page.locator('[data-square="c7"]').tap();
  await page.locator('[data-square="c6"]').tap();
  await expect(simulation).toContainText("e4 c6 d4");
  await page.screenshot({ path: "output/playwright/simulation.png" });
  await page.goto("/#games");
  await expect(page.locator(".tf-game")).toHaveCount(0);
  await expect(page.getByLabel("Usuario público")).toHaveValue("");
});
test("move-order comparison and filters stay local until the user chooses a public query", async ({
  page,
  context,
}) => {
  const board = new Chess();
  for (const san of ["e4", "c6", "d4", "d5", "e5"]) board.move(san);
  const seen: string[] = [];
  await page.route("**/api/explorer?*", (route) => {
    seen.push(route.request().url());
    const counts = { white: 5, draws: 3, black: 2 };
    return route.fulfill({ json: { ...counts, moves: [{ ...counts, san: "Bf5", uci: "c8f5" }] } });
  });
  await page.goto("/#explore");
  await page.getByLabel("Apertura, ECO o FEN").fill(board.fen());
  await page.locator(".advanced-explore form button").tap();
  await expect(page.locator(".advanced-explore h2")).toContainText("Caro");
  const graph = page.locator(".observed-graph");
  await expect(graph).toContainText("e4 c6 d4 d5 e5");
  await expect(graph).toContainText("d4 d5 e4 c6 e5");
  await graph.getByRole("button", { name: "d4 d5 e4 c6 e5", exact: true }).tap();
  await page.getByText("Filtros de partidas", { exact: true }).tap();
  await page.getByLabel("Mi Elo").selectOption("1200");
  await page.getByRole("combobox", { name: "Ritmo" }).selectOption("rapid");
  await page.getByText(/Lichess · partidas públicas/).tap();
  expect(seen).toHaveLength(0);
  await page.getByRole("button", { name: "Consultar Lichess" }).tap();
  await expect(page.locator(".advanced-explore")).toContainText("5 / 3 / 2 · n=10");
  expect(seen).toHaveLength(1);
  expect(new URL(seen[0]).searchParams.get("ratings")).toBe("1200");
  expect(new URL(seen[0]).searchParams.get("speeds")).toBe("rapid");
  for (const width of [320, 390, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1)).toBe(
      true,
    );
    await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
    await page.screenshot({ path: `output/playwright/explore-${width}.png`, fullPage: true });
  }
  await context.setOffline(true);
  await page.locator(".observed-tree .observed-edge").filter({ hasText: "Bf5" }).tap();
  await expect(page.locator(".advanced-explore code")).toContainText(" w ");
  await expect(page.locator(".advanced-explore")).not.toContainText("5 / 3 / 2 · n=10");
  await page.getByLabel("Apertura, ECO o FEN").fill(board.fen().replace(/ 3$/, " 17"));
  await page.locator(".advanced-explore form button").tap();
  await page.locator(".observed-tree .observed-edge").filter({ hasText: "Bf5" }).tap();
  await expect(page.getByRole("button", { name: "17…Bf5" })).toBeVisible();
});
