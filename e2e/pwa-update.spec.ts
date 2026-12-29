import { once } from "node:events";
import { readdirSync, readFileSync } from "node:fs";
import { createServer } from "node:http";
import { extname, join } from "node:path";
import { expect, test as base } from "@playwright/test";

// Two releases on the same origin, with real registrations, Cache Storage
// and IndexedDB. Never change dist or the server used by other test suites.
type Site = {
  origin: string;
  current: string;
  next: string;
  publish: () => void;
  incomplete: boolean;
  inventoryGate?: Promise<void>;
};
const mime: Record<string, string> = {
  ".html": "text/html",
  ".js": "text/javascript",
  ".css": "text/css",
  ".webmanifest": "application/manifest+json",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".woff2": "font/woff2",
  ".wasm": "application/wasm",
  ".txt": "text/plain",
};

function release(dir: string) {
  const files = new Map<string, Buffer>();
  for (const file of readdirSync(dir, { recursive: true, encoding: "utf8" })) {
    if (mime[extname(file)]) files.set(`/${file.replaceAll("\\", "/")}`, readFileSync(join(dir, file)));
  }
  const id = files
    .get("/sw.js")
    ?.toString()
    .match(/tempofoil-[a-f0-9]{14}/)?.[0];
  if (!id || !files.get("/index.html")?.toString().includes(id))
    throw Error("The production service worker and page need the same release id");
  return { files, id };
}

const test = base.extend<{ site: Site }>({
  site: async ({ page }, use) => {
    const errors: string[] = [];
    page.on("pageerror", (error) => errors.push(error.message));
    // Use a previous trusted production build when available. The default
    // remains reproducible in CI with one dist and a distinct cache id.
    const previous = process.env.PWA_PREVIOUS_DIST;
    const first = release(previous || "dist");
    let files = first.files;
    const current = first.id;
    const candidate = previous ? release("dist") : null;
    const next = candidate?.id ?? current.replace(/-[\da-f]/, (digit) => (digit === "-0" ? "-1" : "-0"));
    if (next === current) throw Error("The two releases must be distinct");
    const publish = () => {
      if (candidate) {
        files = candidate.files;
        return;
      }
      for (const key of ["/sw.js", "/index.html"]) {
        const source = files.get(key)?.toString();
        if (!source?.includes(current)) throw Error(`Missing release id in ${key}`);
        files.set(key, Buffer.from(source.replaceAll(current, next)));
      }
    };
    const site: Site = { origin: "", current, next, publish, incomplete: false };
    const server = createServer(async (req, res) => {
      const path = req.url?.split("?")[0] || "/";
      const key = path === "/" ? "/index.html" : path;
      if (key === "/offline-inventory.txt") await site.inventoryGate;
      if (site.incomplete && key === "/licenses.txt")
        return res.writeHead(503, { "Cache-Control": "no-store" }).end();
      const content = files.get(key);
      if (!content) return res.writeHead(404).end();
      res.writeHead(200, { "Content-Type": mime[extname(key)], "Cache-Control": "no-cache" });
      res.end(content);
    });
    server.listen(0, "127.0.0.1");
    await once(server, "listening");
    try {
      const address = server.address();
      if (!address || typeof address === "string") throw Error("Missing loopback address");
      site.origin = `http://127.0.0.1:${address.port}`;
      await use(site);
      expect(errors).toEqual([]);
    } finally {
      server.close();
      server.closeAllConnections();
    }
  },
});
test.use({
  locale: "es-EC",
  viewport: { width: 390, height: 844 },
  isMobile: true,
  hasTouch: true,
  serviceWorkers: "allow",
});
const meta = 'meta[name="tempofoil-version"]';

// Bypass HTTP cache, so offline success requires the active service worker.
async function engineBytes() {
  return Promise.all(
    ["js", "wasm"].map(async (ext) => {
      const response = await fetch(`/engine/stockfish-19-lite-single.${ext}`, { cache: "no-store" });
      if (!response.ok) throw Error(`Unavailable engine asset ${ext}`);
      const bytes = await response.arrayBuffer();
      return Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256", bytes)));
    }),
  );
}

test("Updating from Settings reloads once, keeps saved training and works offline", async ({
  page,
  context,
  site,
}) => {
  await page.goto(`${site.origin}/#openings/london`);
  await page.waitForFunction(() => !!navigator.serviceWorker.controller);
  const engine = await page.evaluate(engineBytes);
  await page.getByRole("button", { name: "De memoria", exact: true }).tap();
  for (const square of ["d2", "d4"]) await page.locator(`[data-square="${square}"]`).tap();
  await page.getByRole("button", { name: "Continuar", exact: true }).tap();
  await expect(page.locator(".tf-step .count")).toHaveText("2 / 6");
  await page.getByRole("link", { name: "Ajustes", exact: true }).tap();
  const update = page.locator(".app-update");
  const button = update.getByRole("button");
  const elo = page.getByLabel("Elo estimado");
  await elo.fill("1463");
  await elo.blur();
  await expect(page.locator("main")).toHaveAttribute("aria-busy", "false");
  await expect(page.locator(meta)).toHaveAttribute("content", site.current);
  await expect(update).toContainText(site.current.split("-")[1].slice(0, 7));

  let reloads = 0;
  page.on("load", () => reloads++);
  site.publish();
  await button.tap();
  await expect(page.locator(meta)).toHaveAttribute("content", site.next, { timeout: 20000 });
  await expect(update).toContainText(site.next.split("-")[1].slice(0, 7));
  await expect(elo).toHaveValue("1463");
  await expect(update.getByRole("status")).toHaveText("Tempofoil se actualizó correctamente.");
  await expect(page).toHaveURL(`${site.origin}/#settings`);
  await button.tap();
  await expect(update.getByRole("status")).toHaveText("Ya tienes la última versión.");
  await expect(button).toBeEnabled();
  expect(reloads).toBe(1);

  await context.setOffline(true);
  await expect(page.locator(".offline")).toBeVisible();
  if (await button.isEnabled()) await button.tap();
  await expect(update).toContainText(/sin conexión|conéctate|internet/i);
  expect(reloads).toBe(1);
  await page.reload();
  await expect(page.locator(meta)).toHaveAttribute("content", site.next);
  await expect(elo).toHaveValue("1463");
  expect(await page.evaluate(engineBytes)).toEqual(engine);
  await page.goto(`${site.origin}/#lesson`);
  await expect(page.locator(".tf-step .count")).toHaveText("2 / 6");
  await expect(page.locator('[data-square="d5"]')).toHaveAccessibleName(/peón negro, última jugada/);
});

test("A downloaded update waits for a tap and activates without closing the app", async ({ page, site }) => {
  await page.goto(`${site.origin}/#settings`);
  await page.waitForFunction(() => !!navigator.serviceWorker.controller);
  site.publish();
  await page.evaluate(async () => {
    await (await navigator.serviceWorker.ready).update();
  });
  await page.waitForFunction(async () => !!(await navigator.serviceWorker.ready).waiting, undefined, {
    timeout: 15000,
  });
  await expect(page.locator(meta)).toHaveAttribute("content", site.current);
  await expect(page.locator(".app-update")).toContainText("Hay una actualización lista");
  await page.locator(".app-update").getByRole("button").tap();
  await expect(page.locator(meta)).toHaveAttribute("content", site.next, { timeout: 15000 });
  await expect(page.locator(".app-update")).toBeVisible();
  expect(await page.evaluate(async () => !!(await navigator.serviceWorker.ready).waiting)).toBe(false);
});

test("An incomplete download keeps the installed version usable and can be retried", async ({
  page,
  site,
}) => {
  await page.goto(`${site.origin}/#settings`);
  await page.waitForFunction(() => !!navigator.serviceWorker.controller);
  const update = page.locator(".app-update");
  const button = update.getByRole("button");
  site.incomplete = true;
  site.publish();
  await button.tap();
  await expect(update.getByRole("status")).toHaveText(
    "No se pudo actualizar. Revisa la conexión y vuelve a intentarlo.",
    { timeout: 15000 },
  );
  await expect(page.locator(meta)).toHaveAttribute("content", site.current);
  expect(await page.evaluate(async () => (await fetch("/licenses.txt", { cache: "no-store" })).ok)).toBe(
    true,
  );
  site.incomplete = false;
  await button.tap();
  await expect(page.locator(meta)).toHaveAttribute("content", site.next, { timeout: 20000 });
  await expect(update.getByRole("status")).toHaveText("Tempofoil se actualizó correctamente.");
});

test("Settings refreshes the offline inventory when the first installation takes control", async ({
  page,
  site,
}) => {
  let release!: () => void;
  site.inventoryGate = new Promise<void>((resolve) => {
    release = resolve;
  });
  const inventory = page.locator(".install-guide .resources");
  try {
    await page.goto(site.origin + "/#settings");
    await page.locator(".install-guide summary").click();
    await expect(inventory).toContainText("Lecciones y catálogo · sin confirmar");
    await expect(inventory).toContainText("Stockfish 19 · sin confirmar");
  } finally {
    release();
  }
  await page.waitForFunction(() => !!navigator.serviceWorker.controller);
  await expect(inventory).toContainText("Lecciones y catálogo · disponible");
  await expect(inventory).toContainText("Stockfish 19 · sin confirmar");
});

test("a populated installation preserves games, reviews, XP, bookmarks, repertoire and an unfinished lesson offline", async ({
  page,
  context,
  site,
}) => {
  test.setTimeout(110_000);
  const button = (name: string) => page.getByRole("button", { name, exact: true });
  const committed = () => expect(page.locator("main")).toHaveAttribute("aria-busy", "false");
  const snapshot = () =>
    page.evaluate(async () => {
      const data = await new Promise<import("../src/application/profile").Profile>((resolve, reject) => {
        const db = indexedDB.open("tempofoil");
        db.onerror = () => reject(db.error);
        db.onsuccess = () => {
          const result = db.result.transaction("profiles").objectStore("profiles").get("local");
          result.onsuccess = () => resolve(result.result.data);
          result.onerror = () => reject(result.error);
          db.result.close();
        };
      });
      const { games, analyses, bookmarks, study, drill, lines, lang, elo, settings } = data;
      return { games, analyses, bookmarks, study, drill, lines, lang, elo, settings };
    });
  await page.goto(site.origin + "/#games");
  await page.waitForFunction(() => !!navigator.serviceWorker.controller);
  await button("Pegar PGN").tap();
  await page
    .getByLabel("Texto PGN")
    .fill(
      '[White "Nube"]\n[Black "Sol"]\n[Result "1/2-1/2"]\n\n1. e4 e5 2. Bc4 Nc6 3. Qh5 Nf6 4. Qd1 1/2-1/2',
    );
  await button("Importar PGN").tap();
  await expect(page.locator(".batch strong")).toContainText("1/1", { timeout: 30000 });
  await page.locator(".tf-game").filter({ hasText: "Sol" }).getByRole("button").first().tap();
  // Wait for the lazy review before distinguishing the 1.3 and 1.4 layouts.
  await page.locator(".rv-notation button").first().waitFor({ state: "attached" });
  if (await page.locator(".rv-sheet > summary").count()) await page.locator(".rv-sheet > summary").tap();
  await page.locator(".rv-notation button").filter({ hasText: "Qd1" }).tap();
  if (await page.locator(".rv-navigation > summary").count())
    await page.locator(".rv-navigation > summary").tap();
  await button("Marcar posición").tap();
  await expect(button("Marcar posición")).toHaveAttribute("aria-pressed", "true");
  await committed();

  await page.goto(site.origin + "/#openings/courses");
  await page
    .getByRole("button", { name: /Apertura italiana/i })
    .first()
    .tap();
  await button("Añadir al repertorio").tap();
  await expect(page.getByText("Guardada en tu repertorio").first()).toBeVisible();
  await committed();
  await page.goto(site.origin + "/#openings/london");
  await button("De memoria").tap();
  for (const square of ["d2", "d4"]) await page.locator('[data-square="' + square + '"]').tap();
  await button("Continuar").tap();
  await expect(page.locator(".tf-step .count")).toHaveText("2 / 6");
  await button("Ver pista").tap();
  await page.getByRole("link", { name: "Ajustes", exact: true }).tap();
  const elo = page.getByLabel("Elo estimado");
  await elo.fill("1375");
  await elo.blur();
  await committed();
  await expect(page.locator(meta)).toHaveAttribute("content", site.current);
  const before = await snapshot();
  expect(before.games).toHaveLength(1);
  expect(before.lines).toHaveLength(1);
  const source = before.games[0].id;
  expect(before.bookmarks[source]).toHaveLength(1);
  expect(before.analyses[source].moves.at(-1)?.san).toBe("Qd1");
  expect(before.study.history.map((a) => a.xp)).toEqual([10]);
  expect(before.drill).toMatchObject({ index: 1, attempt: { hint: 1 } });
  expect(before.elo).toBe(1375);

  site.publish();
  await page.locator(".app-update button").tap();
  await expect(page.locator(meta)).toHaveAttribute("content", site.next, { timeout: 20000 });
  await expect(elo).toHaveValue("1375");
  await context.setOffline(true);
  // Force a post-migration profile write rather than comparing an untouched old snapshot.
  await elo.fill("1376");
  await elo.blur();
  await committed();
  await page.reload();
  await expect(elo).toHaveValue("1376");
  expect(await snapshot()).toEqual({ ...before, elo: 1376 });
  await page.goto(site.origin + "/#lesson");
  await expect(page.locator(".tf-step .count")).toHaveText("2 / 6");
  await expect(button("Ver pieza")).toBeVisible();
  await expect(page.locator('[data-square="d5"]')).toHaveAccessibleName(/peón negro, última jugada/);
});
