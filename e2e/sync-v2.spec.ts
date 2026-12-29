import { test, expect, type Page } from "@playwright/test";
import type { Profile } from "../src/application/profile";

test.use({
  locale: "es-EC",
  serviceWorkers: "block",
  viewport: { width: 390, height: 844 },
  isMobile: true,
  hasTouch: true,
});
const button = (p: Page, name: string) => p.getByRole("button", { name, exact: true });
const status = (p: Page) => p.locator(".refresh-card");
const pgn = (id: number, white: string, black: string, moves = "1.e4 e5 0-1") =>
  `[White "${white}"]\n[Black "${black}"]\n[Link "https://www.chess.com/game/live/${id}"]\n\n${moves}`;
const now = Date.UTC(2026, 11, 11, 9);
const row = (id: number, pgn: string) => ({
  pgn,
  url: "https://www.chess.com/game/live/" + id,
  rules: "chess",
  end_time: now / 1000 + id,
});
async function fixture(page: Page, games: ReturnType<typeof row>[] = []) {
  const archive = "https://api.chess.com/pub/player/nube/games/2026/12";
  const data = { games, queries: 0 };
  await page.route(/\/pub\/player\/|\/api\/archive\?/, (r) => {
    const listing = decodeURIComponent(r.request().url()).endsWith("archives");
    if (listing) data.queries++;
    return r.fulfill({
      headers: { "Cache-Control": "no-store" },
      json: listing ? { archives: [archive] } : { games: data.games },
    });
  });
  await page.goto("/#games");
  await page.getByLabel("Usuario público").fill(" Nube ");
  await button(page, "Importar partidas").tap();
  await expect(status(page)).toContainText("@nube");
  return data;
}
async function snapshot(page: Page) {
  return page.evaluate(async () => {
    const db = await new Promise<IDBDatabase>((resolve) => {
      const req = indexedDB.open("tempofoil");
      req.onsuccess = () => resolve(req.result);
    });
    try {
      return await new Promise<Profile>((resolve) => {
        const req = db.transaction("profiles").objectStore("profiles").get("local");
        req.onsuccess = () => resolve(req.result.data);
      });
    } finally {
      db.close();
    }
  });
}
test("40 public games, post-game waiting, Black PGN first, prior work resumes, enrichment preserves it", async ({
  page,
}, info) => {
  test.setTimeout(95000);
  await page.clock.setFixedTime(now + 100000);
  const data = await fixture(
    page,
    Array.from({ length: 40 }, (_, i) => row(i, pgn(i, "Nube", "Brisa" + i))),
  );
  await button(page, "Pausar lote").tap();
  await expect(page.locator(".batch strong")).toContainText("En pausa");
  await expect(status(page)).toContainText("Brisa39");
  await button(page, "Acabo de jugar una partida").tap();
  await expect.poll(() => data.queries).toBe(2);
  await expect(status(page)).toContainText("Esperando actualización del proveedor");
  await expect(status(page)).toContainText("Próxima consulta");
  await page.screenshot({ path: info.outputPath("waiting-for-game.png") });
  await button(page, "Pegar").tap();
  const original = pgn(90, "Cielo", "  NuBe  ", "1.f3 e5 2.g4 Qh4# 0-1");
  await page.getByLabel("Texto PGN").fill(original.replace("f3", "f3 {nota personal}"));
  await button(page, "Importar PGN").tap();
  await expect(page.locator(".batch strong")).toContainText("En pausa · 0/41");
  await expect(button(page, "Acabo de jugar una partida")).toBeEnabled();
  await expect(page.locator("main")).toHaveAttribute("aria-busy", "false");
  const saved = await snapshot(page);
  const local = saved.games.find((g) => g.white === "Cielo");
  if (!local) throw Error("missing PGN");
  expect(local.color).toBe("b");
  expect(saved.batch?.ids[0]).toBe(local.id);
  expect(saved.batch?.ids).toHaveLength(41);
  await button(page, "Reanudar lote").tap();
  await expect(page.locator(".batch")).toHaveAttribute("data-game-id", local.id);
  await expect(page.locator(".batch strong")).toContainText("41/41", { timeout: 60000 });
  const completed = await snapshot(page);
  expect(Object.keys(completed.analyses)).toHaveLength(41);
  data.games.push(row(90, original));
  await button(page, "Actualizar ahora").tap();
  await expect(status(page)).toContainText("Datos actualizados");
  await expect(status(page)).toContainText("Cielo");
  await expect(status(page)).toContainText("Análisis disponible");
  const updated = await snapshot(page);
  expect(updated.games).toHaveLength(41);
  expect(updated.games.find((g) => g.id === local.id)).toMatchObject({
    provider: "chess.com",
    color: "b",
    pgn: local.pgn,
  });
  expect(updated.analyses[local.id]).toEqual(completed.analyses[local.id]);
  expect(updated.study).toEqual(completed.study);
  await page.reload();
  await expect(page.locator(".batch strong")).toContainText("41/41");
});

test("clipboard, file, mixed seats and explicit corrections never assign ambiguous usernames", async ({
  page,
}) => {
  const clipboard = pgn(91, "Sol", "NuBe");
  await page.addInitScript(
    (text) => Object.defineProperty(navigator, "clipboard", { value: { readText: async () => text } }),
    clipboard,
  );
  await fixture(page);
  await button(page, "Pegar").tap();
  await button(page, "Pegar y analizar").tap();
  await expect.poll(async () => (await snapshot(page)).games[0]?.color).toBe("b");
  await button(page, "Pausar lote").tap();
  const file = [
    pgn(92, "NUBE", "Río"),
    pgn(93, "Noche", "Nube"),
    pgn(94, "Río", "Sol"),
    pgn(95, "Nube", "Nube"),
    pgn(92, "NUBE", "Río"),
  ].join("\n\n");
  await page
    .getByLabel("Archivo PGN")
    .setInputFiles({ name: "partidas.pgn", mimeType: "application/x-chess-pgn", buffer: Buffer.from(file) });
  await button(page, "Importar PGN").tap();
  const options = page.locator(".pgn-seats select");
  await expect(options).toHaveCount(2);
  expect((await snapshot(page)).games).toHaveLength(1);
  await options.first().selectOption("b");
  await options.last().selectOption("w");
  await button(page, "Importar PGN").tap();
  await expect.poll(async () => (await snapshot(page)).games.length).toBe(5);
  const result = await snapshot(page);
  expect(result.games.find((g) => g.white === "Noche")?.color).toBe("b");
  expect(result.games.find((g) => g.black === "Río")?.color).toBe("w");
  expect(result.games.filter((g) => g.localSide)).toHaveLength(2);
  await page.locator("form").getByLabel("Tu color").selectOption("w");
  await page.getByLabel("Texto PGN").fill(clipboard);
  await button(page, "Importar PGN").tap();
  await expect.poll(async () => (await snapshot(page)).games.find((g) => g.white === "Sol")?.color).toBe("w");
  expect((await snapshot(page)).games).toHaveLength(5);
});

test("explicit post-game recheck pauses while hidden, stops on success, never changes opt-in", async ({
  page,
}) => {
  await page.clock.install({ time: now + 100000 });
  const data = await fixture(page);
  await expect(status(page)).toContainText("Sin partidas nuevas");
  await button(page, "Acabo de jugar una partida").tap();
  await expect.poll(() => data.queries).toBe(2);
  await expect(status(page)).toContainText("Próxima consulta");
  await page.evaluate(() => {
    Object.defineProperty(document, "hidden", { configurable: true, value: true });
    document.dispatchEvent(new Event("visibilitychange"));
  });
  await page.clock.fastForward(16000);
  expect(data.queries).toBe(2);
  data.games.push(row(1, pgn(1, "Nube", "Río")));
  await page.evaluate(() => {
    Reflect.deleteProperty(document, "hidden");
    document.dispatchEvent(new Event("visibilitychange"));
  });
  await expect(status(page)).toContainText("Nueva partida encontrada");
  await expect(button(page, "Acabo de jugar una partida")).toBeEnabled();
  await page.clock.fastForward(240000);
  expect(data.queries).toBe(3);
  expect((await snapshot(page)).sync?.auto).toBe(false);
});
