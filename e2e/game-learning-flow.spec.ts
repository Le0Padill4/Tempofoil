import { expect, test, type Page } from "@playwright/test";
import type { Profile } from "../src/application/profile";

test.use({
  locale: "es-EC",
  serviceWorkers: "block",
  viewport: { width: 390, height: 844 },
  isMobile: true,
  hasTouch: true,
});

async function evidence(page: Page) {
  return page.evaluate(async () => {
    const db = await new Promise<IDBDatabase>((resolve, reject) => {
      const req = indexedDB.open("tempofoil");
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
    try {
      const p = await new Promise<Profile>((resolve, reject) => {
        const req = db.transaction("profiles").objectStore("profiles").get("local");
        req.onsuccess = () => resolve(req.result.data);
        req.onerror = () => reject(req.error);
      });
      const id = p.games.find((g) => g.black === "Brisa")?.id;
      const report = id ? p.analyses[id] : undefined;
      const target = (q: { source?: string; ply?: number }) => q.source === id && q.ply === 6;
      const memory = Object.entries(p.study.memory).filter(([, m]) => target(m.exercise));
      return {
        games: new Set(p.games.map((g) => g.id)).size,
        reports: Object.keys(p.analyses).length,
        moves: report?.moves.length,
        mate: report?.moves[6]?.best,
        depth: report?.moves[6]?.depth,
        stage: report?.pipeline?.stage,
        saved: p.saved.filter(target).length,
        cards: memory.map(([, m]) => ({ reps: m.card.reps, due: new Date(m.card.dueAt).getTime() })),
        attempts: p.study.history
          .filter((a) => memory.some(([key]) => key === a.key))
          .map((a) => ({ assisted: a.assisted, correct: a.correct })),
      };
    } finally {
      db.close();
    }
  });
}

test("desde una nueva partida pública hasta el repaso personal sin duplicar el progreso", async ({
  page,
  context,
}, info) => {
  test.setTimeout(105000);
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  const button = (name: string) => page.getByRole("button", { name, exact: true });
  const square = (name: string) => page.locator('[data-square="' + name + '"]');
  const persist = () => expect(page.locator("main")).toHaveAttribute("aria-busy", "false");
  const now = Math.floor(Date.now() / 1000) - 30;
  const month = new Date(now * 1000).toISOString().slice(0, 7).replace("-", "/");
  const base = "https://api.chess.com/pub/player/nube/games/";
  let published = false;
  let queries = 0;
  function entry(index: number, black: string, moves: string, result: string) {
    const url = "https://www.chess.com/game/live/" + (32107200 + index);
    return {
      url,
      end_time: now + index,
      rated: true,
      rules: "chess",
      time_class: "rapid",
      time_control: "600",
      pgn:
        '[White "Nube"]\n[Black "' +
        black +
        '"]\n[Result "' +
        result +
        '"]\n[Link "' +
        url +
        '"]\n\n' +
        moves +
        " " +
        result,
    };
  }
  // Only the public archive is simulated. Stockfish and IndexedDB are real.
  await context.route(/\/pub\/player\/|\/api\/archive\?/, async (route) => {
    const url = decodeURIComponent(route.request().url());
    const list = url.endsWith("archives");
    if (list) queries++;
    const games = [entry(0, "Sol", "1. f3 e5 2. g4 Qh4#", "0-1")];
    if (published) games.push(entry(1, "Brisa", "1. e4 e5 2. Bc4 Nc6 3. Qh5 Nf6 4. Qd1", "1/2-1/2"));
    await route.fulfill({
      headers: { "Cache-Control": "no-store" },
      json: list ? { archives: [base + month] } : { games },
    });
  });
  await page.goto("/#games");
  await page.getByLabel("Usuario público").fill("Nube");
  await page.getByLabel("Actualizar mis partidas automáticamente al volver").check();
  await button("Importar partidas").click();
  await expect(page.locator(".batch strong")).toContainText("1/1", { timeout: 35000 });
  await persist();
  expect(queries).toBe(1);
  await page.evaluate(() => {
    Object.defineProperty(document, "hidden", { configurable: true, value: true });
    document.dispatchEvent(new Event("visibilitychange"));
  });
  published = true;
  await page.evaluate(() => {
    Reflect.deleteProperty(document, "hidden");
    for (let i = 0; i < 4; i++) {
      document.dispatchEvent(new Event("visibilitychange"));
      window.dispatchEvent(new Event("focus"));
      window.dispatchEvent(new Event("pageshow"));
    }
  });
  await expect(page.locator(".tf-game")).toHaveCount(2);
  await expect(page.locator(".tf-game").first()).toContainText("Brisa");
  await expect(page.locator(".batch strong")).toContainText("2/2", { timeout: 40000 });
  await persist();
  expect(queries).toBe(2);
  const report = await evidence(page);
  expect(report).toMatchObject({ games: 2, reports: 2, moves: 7, mate: "Qxf7#" });
  expect(report.depth).toBeGreaterThanOrEqual(14);
  await page.goto("/#home");
  await expect(page.locator(".latest-game")).toContainText("Brisa");
  await page.screenshot({ path: info.outputPath("latest-game.png") });
  await button("Revisar mi última partida").tap();
  await expect(page.locator(".rv-summary")).toContainText("1/2-1/2");
  await expect(button("Repasar errores de esta apertura")).toBeVisible();
  const graph = page.locator(".rv-chart input");
  await graph.fill("6");
  await expect(graph).toHaveValue("6");
  await button("Revisión").tap();
  await expect(page.locator(".rv-message")).toContainText("El caballo está atacando tu dama.");
  await button("Reintentar").tap();
  await expect(square("h5")).toHaveAttribute("aria-label", /dama blanca/);
  await button("Ver pista").tap();
  await expect(page.locator(".task")).toContainText("escapatoria");
  await expect(page.locator(".task")).not.toContainText(/f7|[QD]d1/);
  await square("h5").tap();
  await square("f7").tap();
  await expect(page.locator(".task")).toContainText("Próximo repaso");
  await expect(page.locator(".task")).toContainText("no se puede bloquear");
  await persist();
  await button("Partida de origen").tap();
  await expect(graph).toHaveValue("6");
  await button("Comparar variantes").tap();
  await button("Avanzar en la línea").tap();
  await expect(square("f7")).toHaveAttribute("aria-label", /dama blanca/);
  await page
    .locator(".rv-walk")
    .getByRole("button", { name: /Partida registrada.*Qd1/ })
    .tap();
  await expect(square("d1")).toHaveAttribute("aria-label", /dama blanca/);
  await button("Volver a la decisión").tap();
  await expect(graph).toHaveValue("6");
  await persist();
  // Replaying a demonstrated answer still counts as assistance. Only a later
  // independent decision should grade the original card.
  const guided = await evidence(page);
  expect(guided).toMatchObject({
    saved: 1,
    cards: [{ reps: 0 }],
    attempts: [{ assisted: true, correct: true }],
  });
  await button("Reintentar").tap();
  await expect(square("h5")).toHaveAttribute("aria-label", /dama blanca/);
  await square("h5").tap();
  await square("f7").tap();
  await expect(page.locator(".task")).toContainText("Próximo repaso");
  await persist();
  const copied = await evidence(page);
  expect(copied).toMatchObject({
    saved: 1,
    cards: [{ reps: 0 }],
    attempts: [
      { assisted: true, correct: true },
      { assisted: true, correct: true },
    ],
  });
  expect(copied.cards[0].due).toBe(guided.cards[0].due);
  await button("Partida de origen").tap();
  await expect(graph).toHaveValue("6");
  await page.clock.setFixedTime(new Date(Date.now() + 11 * 60 * 1000));
  await button("Reintentar").tap();
  await square("h5").tap();
  await square("f7").tap();
  await expect(page.locator(".task")).toContainText("Próximo repaso");
  await persist();
  const progress = await evidence(page);
  expect(progress).toMatchObject({
    saved: 1,
    cards: [{ reps: 1 }],
    attempts: [
      { assisted: true, correct: true },
      { assisted: true, correct: true },
      { assisted: false, correct: true },
    ],
  });
  expect(progress.cards[0].due).toBeGreaterThan(guided.cards[0].due);
  await button("Partida de origen").tap();
  await expect(graph).toHaveValue("6");
  await persist();
  await page.reload();
  await expect(graph).toHaveValue("6");
  await page.goto("/#games");
  await expect(page.locator(".refresh-card")).toContainText("@nube");
  await expect(page.locator(".tf-game")).toHaveCount(2);
  await persist();
  expect(await evidence(page)).toEqual(progress);
  expect(errors).toEqual([]);
});
