import { expect, test } from "@playwright/test";

test("switching providers restores the matching archive, survives reload and isolates deletion", async ({
  page,
}) => {
  const end = Math.floor(Date.now() / 1000) - 10;
  const chessMonth = "https://api.chess.com/pub/player/alpha/games/2026/04";
  const chess = {
    rules: "chess",
    pgn: '[White "Alpha"]\n[Black "Aster"]\n\n1. f3 e5 2. g4 Qh4# 0-1',
    end_time: end,
    time_control: "600",
    rated: true,
  };
  const lichess = {
    variant: "standard",
    id: "exampleA",
    rated: true,
    status: "resign",
    createdAt: (end - 300) * 1000,
    lastMoveAt: end * 1000,
    pgn: '[White "Beryl"]\n[Black "Beta"]\n\n1. e4 c6 2. d4 d5 3. e5 Bf5 0-1',
  };
  let calls = 0;
  await page.route("**/pub/player/alpha/games/**", (route) => {
    calls++;
    return route.fulfill({
      json: route.request().url().endsWith("archives") ? { archives: [chessMonth] } : { games: [chess] },
    });
  });
  await page.route("**/api/games/user/beta?*", (route) => {
    calls++;
    return route.fulfill({ contentType: "application/x-ndjson", body: `${JSON.stringify(lichess)}\n` });
  });
  const player = page.getByLabel("Public username");
  const button = page.getByRole("button", { name: "Import games", exact: true });
  const game = page.locator(".tf-game-title");
  const links = page.locator(".linked-profiles");
  const expand = async () => {
    if (!(await links.locator("section").first().isVisible())) await links.locator("summary").click();
  };
  await page.goto("/#games");
  await player.fill("Alpha");
  await button.click();
  await expect(game).toContainText("White · vs Aster");
  await page.getByRole("combobox", { name: "Platform" }).selectOption("lichess");
  await player.fill("Beta");
  await button.click();
  await expect(game).toContainText("Black · vs Beryl");
  await expand();
  await expect(links.locator("section")).toHaveCount(2);
  await links.getByRole("button", { name: "Use profile" }).click();
  await expect(player).toHaveValue("alpha");
  await expect(game).toContainText("White · vs Aster");
  await expect(page.locator("main")).toHaveAttribute("aria-busy", "false");
  await page.reload();
  await expect(player).toHaveValue("alpha");
  await expect(game).toContainText("White · vs Aster");
  await expand();
  await links.getByRole("button", { name: "Use profile" }).click();
  await expect(player).toHaveValue("beta");
  await expect(game).toContainText("Black · vs Beryl");
  page.once("dialog", (d) => d.accept());
  await links
    .locator("section")
    .filter({ hasText: "alpha" })
    .getByRole("button", { name: "Delete imports" })
    .click();
  await expect(links.locator("section")).toHaveCount(1);
  await page.getByRole("button", { name: "Disconnect public profile", exact: false }).click();
  await expect(player).toHaveValue("");
  await expect(game).toHaveCount(1);
  await expect(game).toContainText("Black · vs Beryl");
  expect(calls).toBe(3);
});
