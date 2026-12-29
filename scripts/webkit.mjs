// Run after npm run build. Only the disposable local server is contacted.
import { cp, mkdtemp, rm } from "node:fs/promises";
import { once } from "node:events";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { devices, webkit, expect } from "@playwright/test";
import { createApp } from "../server/index.mjs";

const dist = await mkdtemp(join(tmpdir(), "tempofoil-webkit-"));
let server, browser;
const faults = [],
  issues = [];
const device = devices["iPhone 13"];
const checks = {};
const shot = (p, name) =>
  p.screenshot({ path: `output/playwright/webkit-${name}.png`, scale: "css", animations: "disabled" });
const btn = (p, name) => p.getByRole("button", { name, exact: true });
const square = (p, sq) => p.locator(`[data-square="${sq}"]`);
async function settled(p) {
  await expect(p.locator("main")).toHaveAttribute("aria-busy", "false");
  await expect(p.getByRole("alert")).toHaveCount(0);
}
async function width(p, stage) {
  await p.waitForFunction(
    () =>
      document.querySelector("main")?.dataset.area === location.hash.slice(1).split("/")[0] &&
      !!document.querySelector("main h1"),
  );
  await p.locator("main h1").first().waitFor();
  await p.evaluate(() => document.fonts.ready);
  const bounds = await p.evaluate(() => ({
    window: window.innerWidth,
    document: document.documentElement.scrollWidth,
    controls: [
      ...document.querySelectorAll(
        "main button,main select,main input,main details,main textarea,main .panel,main .chess",
      ),
    ]
      .filter((node) => {
        // The notation strip intentionally scrolls. Require the viewport to contain
        // its scrollport, and verify each offscreen move can be brought into view below.
        const r = (node.closest(".rv-strip,.theory-strip") ?? node).getBoundingClientRect();
        return r.width > 0 && (r.x < -1 || r.right > window.innerWidth + 1);
      })
      .map(
        (node) =>
          `${node.tagName} ${node.className} ${node.parentElement.className} ${node.textContent.slice(0, 30)}`,
      ),
  }));
  checks[stage] = bounds.document;
  if (
    bounds.window !== device.viewport.width ||
    bounds.document > device.viewport.width ||
    bounds.controls.length
  )
    issues.push({ stage, bounds });
}
async function probe(name, fn) {
  try {
    await fn();
    console.log("PASS", name);
  } catch (error) {
    console.error("FAIL", name, error.message);
    faults.push(name);
  }
}
try {
  await cp("dist", dist, { recursive: true });
  server = createApp({
    dist,
    dataDir: ":memory:",
    archiveFetch: async () => {
      throw Error("External archives disabled during QA");
    },
  });
  server.listen(0, "127.0.0.1");
  await once(server, "listening");
  const baseURL = `http://127.0.0.1:${server.address().port}`;
  browser = await webkit.launch();
  console.log("WebKit", browser.version(), device.viewport);
  const fresh = async () => {
    const ctx = await browser.newContext({ ...device, baseURL, locale: "en-US" });
    const p = await ctx.newPage();
    p.setDefaultTimeout(6000);
    p.on("pageerror", (e) => issues.push({ script: e.message, page: p.url() }));
    p.on("console", (m) => {
      if (m.type() === "error") console.warn("console", m.text().slice(0, 200));
    });
    p.on("request", (r) => {
      if (!r.url().startsWith(baseURL) && !r.url().startsWith("data:") && !r.url().startsWith("blob:"))
        issues.push({ external: new URL(r.url()).origin });
    });
    return p;
  };
  const touch = await fresh();
  await probe("touch guest and store next lesson", async () => {
    await touch.goto("/#today");
    await expect(touch.getByRole("heading", { name: "Daily workout" })).toBeVisible();
    console.log(
      "Features",
      await touch.evaluate(() => ({
        touch: navigator.maxTouchPoints,
        serviceWorker: !!navigator.serviceWorker,
        wasm: typeof WebAssembly,
      })),
    );
    await width(touch, "today");
    await shot(touch, "daily");
    await touch.evaluate(() => {
      window.boardInputs = [];
      for (const name of ["touchstart", "pointerdown", "click"]) {
        document.addEventListener(
          name,
          (event) => {
            window.boardInputs.push({
              type: event.type,
              kind: event.pointerType,
              square: event.target.closest("[data-square]")?.dataset.square,
              trusted: event.isTrusted,
            });
          },
          { capture: true, passive: true },
        );
      }
    });
    await square(touch, "f1").tap();
    await expect(square(touch, "c4")).toHaveAttribute("aria-label", /legal/);
    await square(touch, "c4").tap();
    const events = await touch.evaluate(() => window.boardInputs);
    console.log("Board events", events);
    for (const sq of ["f1", "c4"]) {
      expect(events).toContainEqual({ type: "pointerdown", kind: "touch", trusted: true, square: sq });
      expect(events).toContainEqual(
        expect.objectContaining({ type: "touchstart", trusted: true, square: sq }),
      );
    }

    await expect(touch.getByText("Bc4 · Correct")).toBeVisible();
    await btn(touch, "Continue").tap();
    await expect(touch.locator(".count")).toHaveText("2 / 5");
    await settled(touch);
  });
  await probe("offline service worker reload with progress", async () => {
    const ctx = touch.context();
    await touch.waitForFunction(() => !!navigator.serviceWorker?.controller);
    try {
      await ctx.setOffline(true);
      await touch.reload();
      await expect(touch.locator(".count")).toHaveText("2 / 5");
      await touch.goto("/#progress");
      await touch.getByText("Study history", { exact: true }).tap();
      await expect(touch.getByText(/10 XP · 1 day/)).toBeVisible();
      await width(touch, "offline");
      await shot(touch, "offline");
    } finally {
      await ctx.setOffline(false);
    }
  });
  await probe("offline PGN module worker", async () => {
    const ctx = touch.context();
    try {
      await ctx.setOffline(true);
      await touch.goto("/#games");
      await btn(touch, "Paste PGN").tap();
      await touch.getByLabel("PGN text").fill("1. f3 e5 2. g4 Qh4# 0-1");
      await btn(touch, "Import PGN").tap();
      await expect(touch.locator(".tf-game")).toHaveCount(1);
      await settled(touch);
      await width(touch, "offline-import");
    } finally {
      await ctx.setOffline(false);
    }
  });
  const keys = await fresh();
  await probe("Arrow keys and Enter", async () => {
    await keys.goto("/#today");
    await square(keys, "f1").focus();
    await keys.keyboard.press("Enter");
    for (let i = 0; i < 3; i++) {
      await keys.keyboard.press("ArrowUp");
      await keys.keyboard.press("ArrowLeft");
    }
    await expect(square(keys, "c4")).toBeFocused();
    await keys.keyboard.press("Enter");
    await expect(keys.getByText("Bc4 · Correct")).toBeVisible();
    await expect(square(keys, "c4")).toBeFocused();
  });
  const games = await fresh();
  await probe("demo reports, filters and variation", async () => {
    await games.goto("/#games");
    await btn(games, "Load demo").tap();
    await expect(games.locator(".tf-game")).toHaveCount(5);
    await games.locator(".tf-filter summary").tap();
    await width(games, "history-filter");
    await shot(games, "games");
    await games.getByRole("link", { name: "See my report" }).tap();
    await games.locator(".tf-family summary").first().tap();
    await games.locator(".tf-filter summary").tap();
    await width(games, "insights-open");
    await shot(games, "insights");
  });
  await probe("demo game analysis and exercise", async () => {
    await games.goto("/#games");
    await games.locator(".tf-game").first().getByRole("button", { name: "Review" }).tap();
    await btn(games, "Next move").tap();
    await btn(games, "Previous move").tap();
    await btn(games, "Analyze game").tap();
    await games.locator(".rv-precision > summary").tap({ timeout: 20000 });
    await games.locator(".rv-navigation > summary").tap();
    await expect(games.getByText("Move precision", { exact: true })).toBeVisible({ timeout: 20000 });
    await settled(games);
    await width(games, "analysis");
    for (const strip of await games.locator(".rv-strip,.theory-strip").all()) {
      const reachable = await strip.evaluate((list) => {
        const left = list.scrollLeft;
        const bounds = list.getBoundingClientRect();
        const ok = [...list.querySelectorAll("button")].every((b) => {
          list.scrollLeft = b.offsetLeft - (list.clientWidth - b.clientWidth) / 2;
          const r = b.getBoundingClientRect();
          return r.left >= bounds.left - 1 && r.right <= bounds.right + 1;
        });
        list.scrollLeft = left;
        return ok;
      });
      expect(reachable).toBe(true);
    }
    await games.locator("button.rv-pair").first().tap();
    await btn(games, "Retry").tap();
    await expect(games.getByRole("heading", { name: "Find a better move" })).toBeVisible();
    await width(games, "personalized");
    await shot(games, "personalized");
  });
  await probe("offline engine from a new page load", async () => {
    const ctx = games.context();
    await games.waitForFunction(() => !!navigator.serviceWorker?.controller);
    try {
      await ctx.setOffline(true);
      await games.goto("/#practice");
      // Complete the offline navigation before testing a second, cold page load.
      await btn(games, "Rehearse an opening").waitFor();
      await games.reload();
      await btn(games, "Rehearse an opening").tap();
      await square(games, "e2").tap();
      await square(games, "e4").tap();
      await expect(games.getByText("Your move")).toBeVisible();
      await expect(games.locator(".tf-scores b")).toHaveText(["e4", /^[A-Za-z0-9+#=-]+$/]);
      await width(games, "offline-engine");
    } finally {
      await ctx.setOffline(false);
    }
  });
  await probe("Spanish and light theme restored", async () => {
    await games.goto("/#settings");
    await games.getByLabel("Language / Idioma").selectOption("es");
    await games.getByLabel("Tema").selectOption("true");
    await settled(games);
    await games.reload();
    await expect(games.getByLabel("Tema")).toHaveValue("true");
    await expect(games.locator("html")).toHaveAttribute("lang", "es");
    await expect(games.locator("html")).toHaveAttribute("data-theme", "light");
    await width(games, "settings-es");
    console.log(
      "Select height",
      await games.getByLabel("Tema").evaluate((e) => e.getBoundingClientRect().height),
    );
    await shot(games, "settings-es");
    for (const [route, title] of Object.entries({
      today: "Hoy",
      home: "Hoy",
      learn: "Aprender",
      openings: "Aperturas",
      practice: "Práctica",
      progress: "Progreso",
      repertoire: "Repertorio",
      games: "Partidas",
      puzzles: "Ejercicios",
      insights: "Tendencias",
    })) {
      await games.goto(`/#${route}`);
      await expect(games).toHaveTitle("Tempofoil · " + title);
      await width(games, `${route}-es`);
    }
    await games.locator(".tf-filter summary").tap();
    await games.locator(".tf-family summary").first().tap();
    await width(games, "insights-open-es");
    await shot(games, "insights-es");
  });
  console.log(JSON.stringify({ checks, issues, faults }));
  expect([...issues, ...faults]).toEqual([]);
} finally {
  await browser?.close();
  server?.close();
  await rm(dist, { recursive: true, force: true });
}
