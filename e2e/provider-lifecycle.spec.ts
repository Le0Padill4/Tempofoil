import { type BrowserContext, chromium, expect, type Page, test, webkit } from "@playwright/test";

// The two public-archive shapes are deliberately synthetic. No Chess.com account
// or external network is needed. All reads go through the real app and relay URL.
function entry(index: number, name = "Nube", seconds = Math.floor(Date.now() / 1000) - 1000 + index) {
  const url = `https://www.chess.com/game/live/${32000000 + index}`;
  return {
    url,
    rules: "chess",
    end_time: seconds,
    rated: true,
    time_control: "600",
    time_class: "rapid",
    pgn: `[Event "Fixture"]\n[White "${name}"]\n[Black "Brisa${index}"]\n[Link "${url}"]\n[Result "0-1"]\n\n1. f3 e5 2. g4 Qh4# 0-1`,
  };
}

async function mock(context: BrowserContext, revalidate = false) {
  // Playwright WebKit rejects route.fulfill for all 3xx responses. Supply
  // the same empty 304 at the Fetch boundary only for a matching validator.
  const emulate304 = revalidate && context.browser()?.browserType().name() === "webkit";
  if (emulate304)
    await context.addInitScript(() => {
      const request = window.fetch.bind(window);
      window.fetch = async (input, init) => {
        const response = await request(input, init);
        return response.headers.has("x-fixture-revalidate")
          ? new Response(null, { status: 304, headers: response.headers })
          : response;
      };
    });
  const initial = entry(0);
  const state = {
    items: [initial],
    queries: 0,
    months: 0,
    rate: false,
    revalidated: 0,
    hold: Promise.resolve(),
  };
  await context.route(/\/pub\/player\/|\/api\/archive\?/, async (route) => {
    const url = decodeURIComponent(route.request().url());
    const player = url.match(/\/player\/([a-z0-9_-]+)\/games\//i)?.[1];
    if (!player) throw Error(`Unexpected endpoint ${url}`);
    const prefix = `https://api.chess.com/pub/player/${player}/games/`;
    const month = (item: typeof initial) =>
      new Date(1000 * item.end_time).toISOString().slice(0, 7).replace("-", "/");
    const items = state.items.filter((g) => g.pgn.toLowerCase().includes(`[white "${player}"]`));
    const list = url.endsWith("archives");
    if (list) state.queries++;
    else state.months++;
    const json = list
      ? { archives: [...new Set(items.map((item) => prefix + month(item)))].sort() }
      : { games: items.filter((item) => url.endsWith(month(item))) };
    await state.hold;
    if (state.rate) return route.fulfill({ status: 429, headers: { "Retry-After": "120" } });
    const etag = list ? '"list"' : '"games"';
    const headers = { "Cache-Control": "no-cache", ETag: etag };
    if (revalidate && route.request().headers()["if-none-match"] === etag) {
      state.revalidated++;
      if (emulate304)
        return route.fulfill({ status: 200, headers: { ...headers, "x-fixture-revalidate": "1" } });
      return route.fulfill({ status: 304, headers });
    }
    await route.fulfill({ headers: revalidate ? headers : { "Cache-Control": "no-store" }, json });
  });
  return state;
}

const automatic = "Actualizar mis partidas automáticamente al volver";
const status = (page: Page) => page.locator(".refresh-card");
const button = (page: Page, name: string) => page.getByRole("button", { name, exact: true });
async function open(page: Page, auto = true) {
  await page.goto("/#games");
  await page.getByLabel("Usuario público").fill("Nube");
  const check = page.getByLabel(automatic);
  await expect(check).not.toBeChecked();
  if (auto) await check.check();
  await button(page, "Importar partidas").click();
  await expect(status(page)).toContainText("@nube");
  await expect(page.locator(".tf-game")).toHaveCount(1);
  await expect(page.locator("main")).toHaveAttribute("aria-busy", "false");
}
async function library(page: Page) {
  return page.evaluate(async () => {
    const db = await new Promise<IDBDatabase>((resolve, reject) => {
      const request = indexedDB.open("tempofoil");
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
    try {
      const req = db.transaction("profiles").objectStore("profiles").get("local");
      return await new Promise<{
        ids: string[];
        sync: { at: number; incomplete: boolean; auto: boolean };
        count: number;
        pgn: string;
      }>((resolve, reject) => {
        req.onsuccess = () => {
          const { games, sync, analyses } = req.result.data;
          resolve({
            ids: games.map((g: { id: string }) => g.id),
            sync,
            count: Object.keys(analyses).length,
            pgn: games[0]?.pgn,
          });
        };
        req.onerror = () => reject(req.error);
      });
    } finally {
      db.close();
    }
  });
}
async function foreground(page: Page) {
  await page.evaluate(() => {
    for (let i = 0; i < 8; i++) {
      document.dispatchEvent(new Event("visibilitychange"));
      window.dispatchEvent(new Event("pageshow"));
      window.dispatchEvent(new Event("focus"));
    }
  });
}

for (const browserType of [chromium, webkit]) {
  test(
    browserType.name() +
      " · una sola vinculación, publicación tardía, reconexión, reanudación y baja voluntaria",
    async ({ baseURL }, info) => {
      test.setTimeout(120000);
      const browser = await browserType.launch();
      try {
        const ctx = await browser.newContext({
          serviceWorkers: "block",
          baseURL,
          locale: "es-EC",
          viewport: { width: 390, height: 844 },
          isMobile: true,
          hasTouch: true,
        });
        const provider = await mock(ctx);
        const page = await ctx.newPage();
        const errors: string[] = [];
        page.on("pageerror", (e) => errors.push(e.message));
        await open(page);
        await expect(page.locator(".batch strong")).toContainText("1/1", { timeout: 35000 });
        expect(provider.queries).toBe(1);
        await page.reload();
        await expect(status(page)).toContainText("Sin partidas nuevas");
        await expect(status(page)).not.toContainText("todavía no ha publicado");
        await expect(button(page, "Abrir y analizar PGN")).toBeVisible();
        await expect(button(page, "Acabo de jugar una partida")).toBeEnabled();
        await expect(status(page).getByLabel(automatic)).toBeChecked();
        await expect(page.getByLabel("Usuario público")).toHaveValue("nube");
        expect(provider.queries).toBe(2);
        await page.screenshot({ path: info.outputPath("waiting.png") });
        await ctx.setOffline(true);
        await expect(status(page)).toContainText("Sin conexión");
        await foreground(page);
        expect(provider.queries).toBe(2);
        provider.items.push(entry(1));
        await ctx.setOffline(false);
        await expect(page.locator(".tf-game")).toHaveCount(2);
        await expect(status(page)).toContainText("Nueva partida encontrada");
        await expect(page.locator(".tf-game").first()).toContainText("Brisa1");
        await expect(page.locator(".batch strong")).toContainText("2/2", { timeout: 35000 });
        expect(provider.queries).toBe(3);
        const saved = await library(page);
        expect(saved.count).toBe(2);
        expect(new Set(saved.ids).size).toBe(2);
        provider.items.push(entry(2));
        // Emulate the visibility events of a suspended PWA. Playwright does
        // not expose the system app switcher in both browser engines.
        await page.evaluate(() => {
          Object.defineProperty(document, "hidden", { configurable: true, value: true });
          document.dispatchEvent(new Event("visibilitychange"));
        });
        await page.waitForTimeout(1650);
        await foreground(page);
        await page.waitForTimeout(500);
        expect(provider.queries).toBe(3);
        await page.evaluate(() => {
          Reflect.deleteProperty(document, "hidden");
        });
        await foreground(page);
        await expect(page.locator(".tf-game")).toHaveCount(3);
        await expect(page.locator(".tf-game").first()).toContainText("Brisa2");
        await expect(status(page)).toContainText("Última sincronización correcta");
        await expect(page.locator(".batch strong")).toContainText("3/3", { timeout: 35000 });
        expect(provider.queries).toBe(4);
        await page.screenshot({ path: info.outputPath("new-game.png") });
        await status(page).getByLabel(automatic).uncheck();
        await expect.poll(async () => (await library(page)).sync.auto).toBe(false);
        await page.reload();
        await expect(status(page).getByLabel(automatic)).not.toBeChecked();
        await foreground(page);
        await page.waitForTimeout(600);
        expect(provider.queries).toBe(4);
        await button(page, "Actualizar ahora").click();
        await expect(status(page)).toContainText("Sin partidas nuevas");
        expect(provider.queries).toBe(5);
        expect((await library(page)).ids).toHaveLength(3);
        expect(errors).toEqual([]);
      } finally {
        await browser.close();
      }
    },
  );
}

test.use({ serviceWorkers: "block", locale: "es-EC" });

test("105 partidas pendientes, fechas empatadas y recarga sin repetir historias", async ({
  page,
  context,
}) => {
  const provider = await mock(context);
  const second = provider.items[0].end_time;
  await open(page, false);
  await expect(page.locator(".batch strong")).toContainText("1/1", { timeout: 35000 });
  const first = await library(page);
  provider.items.push(...Array.from({ length: 105 }, (_, i) => entry(i + 1, "Nube", second + 1000)));
  await button(page, "Actualizar ahora").click();
  await expect(status(page)).toContainText("105 partidas nuevas", { timeout: 30000 });
  const imported = await library(page);
  expect(imported.sync.at).toBeGreaterThan(first.sync.at);
  expect(imported.sync.incomplete).toBe(false);
  expect(imported.ids).toHaveLength(106);
  expect(new Set(imported.ids).size).toBe(106);
  expect(imported.ids).toContain(first.ids[0]);
  expect(provider.queries).toBe(3);
  await button(page, "Pausar lote").click();
  await expect(page.locator("main")).toHaveAttribute("aria-busy", "false");
  await page.reload();
  await expect(status(page).getByLabel(automatic)).not.toBeChecked();
  await button(page, "Actualizar ahora").click();
  await expect(status(page)).toContainText("Sin partidas nuevas", { timeout: 30000 });
  expect((await library(page)).ids).toEqual(imported.ids);
  await expect(page.locator(".batch strong")).toContainText("En pausa");
});

test("dos pestañas comparten una misma consulta en vuelo y conservan una sola copia", async ({
  page,
  context,
}) => {
  const provider = await mock(context);
  await open(page, true);
  await expect(page.locator(".batch strong")).toContainText("1/1", { timeout: 35000 });
  const other = await context.newPage();
  let resume = () => {};
  provider.hold = new Promise<void>((resolve) => {
    resume = resolve;
  });
  provider.items.push(entry(1));
  await other.goto("/#games");
  await expect(status(other)).toContainText("Consultando partidas");
  await foreground(page);
  await page.waitForTimeout(650);
  expect(provider.queries).toBe(2);
  resume();
  await expect(page.locator(".tf-game")).toHaveCount(2);
  await expect(other.locator(".tf-game")).toHaveCount(2);
  expect((await library(other)).ids).toHaveLength(2);
  for (const tab of [other, page]) {
    await expect
      .poll(
        async () =>
          tab.evaluate(() => {
            const error = document.querySelector("main .panel.negative[role=alert]");
            const state = document.querySelector(".batch strong")?.textContent;
            return error?.textContent || state;
          }),
        { timeout: 35000 },
      )
      .toContain("2/2");
  }
  expect(provider.queries).toBe(2);
  await status(other).getByLabel(automatic).uncheck();
  await expect(status(page).getByLabel(automatic)).not.toBeChecked();
});

test("un PGN guardado antes de la publicación conserva su id, sus notas y su análisis", async ({
  page,
  context,
}) => {
  const provider = await mock(context);
  const pgn = provider.items[0].pgn.replace("1. f3", "1. f3 {Mi anotación}");
  await page.goto("/#games");
  await button(page, "Pegar PGN").click();
  await page.getByLabel("Texto PGN").fill(pgn);
  await button(page, "Importar PGN").click();
  await expect(page.locator(".batch strong")).toContainText("1/1", { timeout: 35000 });
  const prior = await library(page);
  await button(page, "Perfil público").click();
  await page.getByLabel("Usuario público").fill("nube");
  await button(page, "Importar partidas").click();
  await expect(status(page)).toContainText("@nube");
  const after = await library(page);
  expect(after.ids).toEqual(prior.ids);
  expect(after.pgn).toContain("Mi anotación");
  expect(after.count).toBe(1);
  await page.reload();
  await expect(page.locator(".tf-game")).toHaveCount(1);
  await expect(status(page).getByLabel(automatic)).not.toBeChecked();
});

test("cambiar de cuenta no traspasa el permiso ni borra el nombre en edición", async ({ page, context }) => {
  const provider = await mock(context);
  await open(page);
  await expect(page.locator(".batch strong")).toContainText("1/1", { timeout: 35000 });
  const username = page.getByLabel("Usuario público");
  await username.fill("Lago");
  const permission = page.locator(".tf-import").getByLabel(automatic);
  await expect(permission).not.toBeChecked();
  await page.waitForTimeout(1650);
  await foreground(page);
  await expect(status(page)).toContainText("Sin partidas nuevas");
  await expect(username).toHaveValue("Lago");
  provider.items.push(entry(10, "Lago"));
  await button(page, "Importar partidas").click();
  await expect(status(page)).toContainText("@lago");
  await expect(status(page).getByLabel(automatic)).not.toBeChecked();
  await expect(page.locator(".tf-game")).toHaveCount(1);
  await expect(page.locator(".tf-game")).toContainText("Brisa10");
  await expect.poll(async () => (await library(page)).ids.length).toBe(2);
  await page.reload();
  await expect(username).toHaveValue("lago");
  await expect(page.locator(".tf-game")).toContainText("Brisa10");
});

test("un 304 reutiliza los datos locales y el límite 429 sobrevive al reinicio", async ({
  page,
  context,
}) => {
  const provider = await mock(context, true);
  await open(page, false);
  await expect(page.locator(".batch strong")).toContainText("1/1", { timeout: 35000 });
  await button(page, "Actualizar ahora").click();
  await expect(status(page)).toContainText("Sin partidas nuevas");
  expect(provider.revalidated).toBe(2);
  const saved = await library(page);
  provider.rate = true;
  await button(page, "Actualizar ahora").click();
  await expect(status(page)).toContainText("Límite de consultas");
  await expect(page.locator("main")).toHaveAttribute("aria-busy", "false");
  expect(provider.queries).toBe(3);
  await page.reload();
  await button(page, "Actualizar ahora").click();
  await expect(status(page)).toContainText("Límite de consultas");
  expect(provider.queries).toBe(3);
  const restored = await library(page);
  expect(restored.ids).toEqual(saved.ids);
  expect(restored.sync.at).toBe(saved.sync.at);
});

test("cancelar conserva el punto de control y permite reconciliar otro mes UTC", async ({
  page,
  context,
}) => {
  const provider = await mock(context);
  await open(page, false);
  await expect(page.locator(".batch strong")).toContainText("1/1", { timeout: 35000 });
  const saved = await library(page);
  const now = new Date();
  const lastMonth = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1) / 1000 - 1;
  provider.items.push(entry(1, "Nube", lastMonth), entry(2, "Nube", Math.floor(Date.now() / 1000)));
  let resume = () => {};
  provider.hold = new Promise<void>((resolve) => {
    resume = resolve;
  });
  await button(page, "Actualizar ahora").click();
  await expect.poll(() => provider.queries).toBe(2);
  await status(page).getByRole("button", { name: "Cancelar" }).click();
  await expect(button(page, "Actualizar ahora")).toBeVisible();
  resume();
  expect((await library(page)).sync.at).toBe(saved.sync.at);
  await expect(page.locator(".tf-game")).toHaveCount(1);
  await button(page, "Actualizar ahora").click();
  await expect(status(page)).toContainText("2 partidas nuevas");
  expect(provider.months).toBe(3);
  await expect(page.locator(".tf-game")).toHaveCount(3);
  expect((await library(page)).ids).toHaveLength(3);
});

test("el archivo rápido identifica al jugador con negras y conserva solo cambios de rating explícitos", async ({
  page,
  context,
}) => {
  const provider = await mock(context);
  provider.items = [];
  await page.goto("/#games");
  await page.getByLabel("Usuario público").fill("Nube");
  await button(page, "Importar partidas").click();
  await expect(status(page)).toContainText("Sin partidas nuevas");
  const text =
    '[White "Cielo"]\n[Black "Nube"]\n[WhiteElo "1180"]\n[BlackElo "1200"]\n[WhiteRatingDiff "+1"]\n[BlackRatingDiff "-1"]\n[TimeControl "180+2"]\n[Result "1/2-1/2"]\n\n1.e4 c6 2.d4 d5 3.e5 Bf5 1/2-1/2';
  const pick = page.waitForEvent("filechooser");
  await button(page, "Abrir y analizar PGN").click();
  await (await pick).setFiles({
    name: "Caro.pgn",
    mimeType: "application/x-chess-pgn",
    buffer: Buffer.from(text),
  });
  await expect(page.locator(".tf-game")).toHaveCount(1);
  await expect(page.locator(".batch strong")).toContainText("1/1", { timeout: 55000 });
  await page.goto("/#home");
  await expect(page.locator(".latest-game")).toContainText("Negras");
  await expect(page.locator(".latest-game")).toContainText("Caro-Kann");
  await button(page, "Revisar mi última partida").click();
  await expect(page.locator(".rv-summary")).toContainText("Cielo +1 · Nube -1");
});
