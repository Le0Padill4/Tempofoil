// npm run build && node scripts/v14-visual.mjs
// For one scenario, set VISUAL_ONLY=webkit-review. Optional VISUAL_DIST
// selects a separate build. A focused run writes report-sample.json.
// All provider responses are isolated fixtures. Stockfish, the
// import worker, offline cache and IndexedDB run against the production build.
import assert from "node:assert/strict";
import { mkdir, writeFile } from "node:fs/promises";
import { resolve } from "node:path";
import { AxeBuilder } from "@axe-core/playwright";
import { chromium, webkit } from "playwright";
import { createApp } from "../server/index.mjs";

const sizes = [
  [390, 844],
  [320, 568],
  [375, 667],
  [393, 852],
  [430, 932],
  [844, 390],
  [768, 1024],
  [1024, 768],
  [1440, 900],
  [1920, 1080],
];
const out = process.env.VISUAL_OUT ?? "output/v14/visual";
const dist = resolve(process.env.VISUAL_DIST ?? "dist");
const selected = new RegExp(process.env.VISUAL_ONLY ?? ".");
const server = createApp({ dataDir: ":memory:", dist });
await mkdir(out, { recursive: true });
await new Promise((done) => server.listen(0, "127.0.0.1", done));
const baseURL = "http://127.0.0.1:" + server.address().port;
const issues = [],
  rows = [];

async function inspect(page, name, id, { target, center, axe = false, shot = false, required = [] } = {}) {
  const { width, height } = page.viewportSize();
  if (target) await page.locator(target).first().waitFor();
  if (process.env.VISUAL_DEBUG) console.log(id, name, width);
  const row = await page.evaluate(
    async ({ center, required }) => {
      await document.fonts.ready;
      if (center) document.querySelector(center)?.scrollIntoView({ block: "center", behavior: "instant" });
      else scrollTo({ top: 0, behavior: "instant" });
      await new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done)));
      // Do not sample colors during short button transitions. A paused
      // animation (including icons outside the viewport) need never finish.
      const transitions = document
        .getAnimations()
        .filter((a) => a.playState === "running" && a.effect?.getComputedTiming().endTime < 900);
      if (transitions.length)
        await Promise.race([
          Promise.allSettled(transitions.map((a) => a.finished)),
          new Promise((done) => setTimeout(done, 350)),
        ]);
      const root = document.documentElement;
      const visible = (el) => {
        const r = el.getBoundingClientRect();
        return (
          r.width > 0 &&
          r.height > 0 &&
          r.top >= -1 &&
          r.bottom <= innerHeight + 1 &&
          r.left >= -1 &&
          r.right <= innerWidth + 1 &&
          el.contains(document.elementFromPoint(r.x + r.width / 2, Math.min(r.bottom - 2, innerHeight - 1)))
        );
      };
      const actions = [
        ...document.querySelectorAll("main :is(button:not(.cell),a,summary,select,input:not([type=hidden]))"),
      ];
      const cut = actions
        .filter(
          (e) =>
            e.clientWidth &&
            e.scrollWidth > e.clientWidth + 3 &&
            getComputedStyle(e).overflowX === "hidden" &&
            getComputedStyle(e).textOverflow !== "ellipsis",
        )
        .map((e) => e.textContent.slice(0, 40));
      const board = [...document.querySelectorAll(".chess")].find((el) => el.clientWidth);
      const r = board?.getBoundingClientRect();
      const squares =
        board &&
        [...board.querySelectorAll(".cell")].filter((cell) => {
          const q = cell.getBoundingClientRect();
          return (
            q.width > 0 &&
            q.height > 0 &&
            q.left >= r.left - 1 &&
            q.right <= r.right + 1 &&
            q.top >= r.top - 1 &&
            q.bottom <= r.bottom + 1
          );
        }).length;
      return {
        lang: root.lang,
        theme: root.dataset.theme,
        reduced: matchMedia("(prefers-reduced-motion: reduce)").matches,
        overflow: root.scrollWidth - root.clientWidth,
        scroll: Math.round(scrollY),
        height: root.scrollHeight,
        actions: actions.filter(visible).length,
        primary: actions
          .filter((el) => el.classList.contains("primary") && visible(el))
          .map((el) => Math.round(el.getBoundingClientRect().height)),
        cut,
        board: r && {
          size: Math.round(r.width),
          top: Math.round(r.top),
          bottom: Math.round(r.bottom),
          squares,
          visible: visible(board),
        },
        obscured: required.filter((s) => ![...document.querySelectorAll(s)].some(visible)),
      };
    },
    { center, required },
  );
  const data = { id, name, viewport: [width, height], ...row };
  if (axe) {
    const scan = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
      .analyze();
    data.violations = scan.violations.map((v) => ({
      rule: v.id,
      count: v.nodes.length,
      selector: v.nodes[0].target,
      reason: v.nodes[0].failureSummary,
    }));
  }
  const fail =
    row.overflow > 1 ||
    row.cut.length ||
    row.obscured.length ||
    (row.board && row.board.squares !== 64) ||
    data.violations?.length;
  if (shot || fail) {
    data.file = id + "-" + width + "-" + name + ".png";
    await page.screenshot({ path: out + "/" + data.file, animations: "disabled", scale: "css" });
  }
  rows.push(data);
  if (fail) {
    issues.push(data);
    console.warn("Issue", id, width, name, JSON.stringify(data).slice(0, 470));
  }
}
async function run(browser, id, options, scenario) {
  if (!selected.test(id)) return;
  const context = await browser.newContext({
    baseURL,
    viewport: { width: 390, height: 844 },
    locale: "es-EC",
    hasTouch: true,
    isMobile: true,
    ...options,
  });
  const page = await context.newPage();
  page.setDefaultTimeout(8000);
  page.on("pageerror", (e) => issues.push({ id, error: e.message }));
  const btn = (name) => page.getByRole("button", { name, exact: true }).first();
  const tap = async (name) => btn(name).tap();
  const move = async (a, b) => {
    for (const square of [a, b])
      await page
        .locator('[data-square="' + square + '"]')
        .first()
        .tap();
  };
  const snap = (name, target, extra = {}) =>
    inspect(page, name, id, { target, shot: true, axe: browser.browserType() === chromium, ...extra });
  const go = async (path) => {
    await page.goto("/#" + path);
    await page.locator('main[data-area="' + path + '"]').waitFor();
  };
  try {
    await scenario({ context, page, btn, tap, move, snap, go, id });
    console.log("OK", id);
  } catch (e) {
    const msg = e.stack?.slice(0, 580) ?? e.message;
    const tail = await page
      .locator("main")
      .innerText({ timeout: 800 })
      .catch(() => "");
    console.error(id, msg, tail.slice(0, 320));
    issues.push({ id, error: msg, screen: tail.slice(0, 320) });
    await page.screenshot({ path: out + "/" + id + "-failure.png" }).catch(() => {});
  } finally {
    await context.close();
  }
}
async function guest({ page, context, tap, move, snap }) {
  await page.goto("/");
  await snap("first-launch", ".rating");
  await tap("1200");
  await snap("rating-selected", ".rating button[aria-pressed=true]");
  await tap("Continuar");
  await snap("connection", ".setup-head");
  await tap("Empezar sin cuenta");
  await snap("daily", ".tf-instruction", { required: [".chess", ".tf-instruction", ".taskActions button"] });
  await move("f1", "b5");
  await snap("alternative", '.tf-cue:text("Alternativa válida")');
  assert.doesNotMatch(await page.locator(".tf-response").innerText(), /c4/i);
  await move("f1", "c4");
  await snap("correct", "[data-square=f7][data-key-square]");
  await tap("Continuar");
  await page
    .locator(".count")
    .filter({ hasText: /2\s*\// })
    .waitFor();
  await tap("Ver pista");
  await snap("hint", ".taskActions");
  await page.locator(".study-clock").tap();
  const paused = page.getByRole("heading", { name: /En pausa/ });
  const clock = await paused.innerText();
  await page.locator("main[aria-busy=false]").waitFor();
  await page.waitForFunction(() => navigator.serviceWorker.controller !== null);
  await context.setOffline(true);
  await page.reload();
  assert.equal(await paused.innerText(), clock);
  await tap("Reanudar");
  await snap("offline", ".offline", { axe: false });
  await context.setOffline(false);
  await page.locator(".offline").waitFor({ state: "hidden" });
  await page.goto("/");
  await snap("resume", ".home-begin");
  await tap("Continuar entrenamiento");
  await page
    .locator(".count")
    .filter({ hasText: /2\s*\// })
    .waitFor();
  for (const name of ["Ver pieza", "Ver destino", "Ver jugada"]) await tap(name);
  await snap("solution", ".chess .arrows");
}
async function lesson({ page, tap, move, snap, go }) {
  await go("today");
  await tap("Aprender esta apertura");
  await snap("guided", '.workout[data-lesson="guided"] .tf-cue');
  for (const [a, b] of [
    ["e2", "e4"],
    ["g1", "f3"],
    ["f1", "c4"],
  ]) {
    await move(a, b);
    await tap(b === "c4" ? "Terminar" : "Continuar");
  }
  await snap("completion", ".session-takeaways");
  await tap("f7");
  await tap("Repetir sin pistas");
  await page.locator('.workout[data-lesson="recall"]').waitFor();
  await move("g2", "g4");
  await snap("incorrect", ".tf-response");
}
async function review({ page, btn, tap, snap, go }) {
  const now = Math.floor(Date.now() / 1000) - 420;
  const games = ["Sol", "Luna"].map((r, i) => ({
    end_time: now + i,
    start_time: now + i - 300,
    time_control: "300+2",
    rules: "chess",
    pgn:
      '[White "Aster"]\n[Black "' +
      r +
      '"]\n[WhiteElo "1200"]\n[BlackElo "1380"]\n[TimeControl "300+2"]\n[Result "1/2-1/2"]\n\n1. e4 e5 2. Bc4 Nc6 3. Qh5 Nf6 4. Qd1 1/2-1/2',
  }));
  const archive =
    "https://api.chess.com/pub/player/aster/games/" + new Date().toISOString().slice(0, 7).replace("-", "/");
  const gate = Promise.withResolvers();
  let reads = 0;
  // WebKit cannot intercept requests taken over by a service worker.
  // Block it only in this synthetic provider scenario. The separate guest
  // profile installs it, disconnects the network and reloads with it active.
  await page.route(
    (url) => decodeURIComponent(url.href).includes("/pub/player/aster/games/"),
    async (route) => {
      reads++;
      const archives = route.request().url().endsWith("archives");
      if (!archives) await gate.promise;
      await route.fulfill({ json: archives ? { archives: [archive] } : { games } });
    },
  );
  await page.goto("/");
  await tap("1200");
  await tap("Continuar");
  await tap("Importar desde Chess.com");
  await page.getByLabel("Usuario público").fill("Aster");
  await snap("chess-import", ".tf-import");
  await tap("Importar partidas");
  try {
    await snap("import-progress", ".tf-import [role=status]:not(:empty)");
  } finally {
    gate.resolve();
  }
  await page.locator(".batch strong").filter({ hasText: "2/2" }).waitFor({ timeout: 35000 });
  assert.equal(reads, 2, "Both archive requests intercepted");
  await snap("training-plan", ".plan-overview");
  await go("home");
  await snap("personalized-home", ".home-begin");
  await go("insights");
  await snap("opening-statistics", ".tf-next .primary", {
    required: [".tf-next .primary", ".os-errors > summary"],
  });
  await page.locator(".os-errors > summary").tap();
  await snap("recurring", ".os-occurrence", { center: ".os-occurrence" });
  await go("games");
  await page.locator(".tf-game").filter({ hasText: "Luna" }).getByRole("button").first().tap();
  await snap("game-summary", ".rv-summary");
  await tap("Comenzar revisión");
  await snap("review", ".rv-coach .rv-message", { required: [".rv-message", ".chess", ".rv-coach button"] });
  for (const name of ["Ver mejor jugada", "Reintentar"]) {
    assert(
      await btn(name).evaluate((e) => {
        const r = e.getBoundingClientRect();
        return (
          r.top >= 0 &&
          r.bottom <= innerHeight &&
          e.contains(document.elementFromPoint(r.left + r.width / 2, r.bottom - 2))
        );
      }),
      name + " hidden at 390 × 844",
    );
  }
  // Smaller screens can scroll. Verify the actual targets are reachable
  // at a larger root font size, including where the fixed nav could cover one.
  for (const [width, height] of sizes.slice(1)) {
    await page.setViewportSize({ width, height });
    await snap("review-size", ".rv-message", {
      axe: false,
      required: [".chess"],
      shot: [320, 844, 1440].includes(width),
    });
  }
  await page.setViewportSize({ width: 320, height: 568 });
  await page.evaluate(() => {
    document.documentElement.style.fontSize = "150%";
  });
  await snap("review-large-text", ".rv-message", { axe: false, center: ".rv-actions" });
  assert(await btn("Siguiente decisión").isDisabled(), "The last recorded move has no next decision");
  for (const name of ["Reintentar", "Ver mejor jugada", "Decisión anterior"]) {
    await btn(name).tap({ trial: true });
  }
  await page.evaluate(() => {
    document.documentElement.style.removeProperty("font-size");
  });
  await page.setViewportSize({ width: 390, height: 844 });
  await tap("Ver mejor jugada");
  await page.locator("[data-line=best]").filter({ hasText: "Qxf7#" }).first().waitFor();
  await snap("best-move", ".rv-comparison-scores");
  await tap("Volver a la partida");
  await tap("Decisión anterior");
  await page.locator(".rv-more summary").first().tap();
  await tap("Profundizar · hasta 3 líneas");
  await page.locator(".rv-pvs button").nth(2).waitFor({ timeout: 30000 });
  await snap("alternative-lines", ".rv-pvs", { center: ".rv-pvs" });
  await go("tactics");
  await page.getByRole("button", { name: /Empezar problemas/ }).tap();
  await snap("personal-puzzle", ".personal-tactic .chess");
  for (const [route, selector] of [
    ["openings", ".atl-result"],
    ["repertoire", ".repertoire .chess"],
    ["progress", ".progress-links"],
    ["settings", ".palette-settings"],
  ]) {
    await go(route);
    await snap(route, selector);
  }
}
// Resize each route after it has rendered. The phone group includes
// portrait-to-landscape rotation. Desktop exercises full keyboard input.
async function matrix({ page, id, go, snap, move }, mobile, lang, theme) {
  const variants = sizes.filter(([w]) => (mobile ? w < 900 : w >= 900));
  const check = async (name, target) => {
    for (const [width, height] of variants) {
      await page.setViewportSize({ width, height });
      const standard = width === 390 || width === 1440;
      await snap(name, target, {
        shot: standard || name === "today" || name === "home",
        axe:
          id.startsWith("chromium") &&
          standard &&
          ["home", "learn", "today", "progress", "games"].includes(name),
        required:
          name === "today" && width === 390
            ? [".chess", ".taskActions button"]
            : name === "home"
              ? [".home-begin"]
              : [],
      });
    }
  };
  await go("settings");
  await page.locator(".palette-settings select").first().selectOption("system");
  await page.emulateMedia({ colorScheme: theme });
  await page.locator('html[data-theme="' + theme + '"][lang="' + lang + '"]').waitFor();
  await check("settings", ".palette-settings");
  for (const [route, selector] of [
    ["rating", ".rating"],
    ["connect", ".setup-head"],
    ["learn", ".learn-grid"],
    ["path", ".lp-track"],
    ["practice", ".hub"],
    ["games", ".tf-import"],
    ["progress", ".progress-links"],
    ["openings", ".atl-result"],
    ["repertoire", ".repertoire .chess"],
    ["home", ".home-begin"],
  ]) {
    await go(route);
    await check(route, selector);
    assert.equal(await page.locator("html").getAttribute("data-theme"), theme);
  }
  await page.locator("nav[aria-label] a[href='#home']").first().waitFor();
  assert.equal(await page.locator(".top nav a").count(), 4);
  if (mobile) await page.locator(".home-begin").tap();
  else await page.locator(".home-begin").press("Enter");
  await check("today", ".tf-instruction");
  if (mobile) await move("f1", "c4");
  else {
    await page.locator("[data-square=f1]").focus();
    await page.keyboard.press("Enter");
    for (let step = 0; step < 3; step++) {
      await page.keyboard.press("ArrowUp");
      await page.keyboard.press("ArrowLeft");
    }
    await page.locator("[data-square=c4]:focus").waitFor();
    await page.keyboard.press("Enter");
  }
  await page
    .locator(".tf-cue")
    .filter({ hasText: /Correct/ })
    .waitFor();
  await check("played", "[data-square=f7][data-key-square]");
}
try {
  await Promise.all(
    [chromium, webkit].map(async (engine) => {
      const browser = await engine.launch();
      try {
        const name = engine.name();
        await run(browser, name + "-guest", {}, guest);
        await run(browser, name + "-lesson", { reducedMotion: "reduce" }, lesson);
        await run(browser, name + "-review", { serviceWorkers: "block" }, review);
        for (const mobile of [true, false]) {
          for (const lang of ["es", "en"]) {
            for (const theme of ["dark", "light"]) {
              const id = [name, mobile ? "touch" : "keyboard", lang, theme].join("-");
              const [width, height] = sizes.find(([w]) => (mobile ? w < 900 : w >= 900));
              await run(
                browser,
                id,
                {
                  locale: lang === "es" ? "es-EC" : "en-US",
                  isMobile: mobile,
                  hasTouch: mobile,
                  viewport: { width, height },
                  reducedMotion: theme === "light" ? "reduce" : "no-preference",
                },
                (env) => matrix(env, mobile, lang, theme),
              );
            }
          }
        }
      } finally {
        await browser.close();
      }
    }),
  );
} finally {
  server.close();
  const report = process.env.VISUAL_ONLY ? "report-sample.json" : "report.json";
  await writeFile(out + "/" + report, JSON.stringify({ rows, issues }, null, 2));
}
console.log(rows.length, "states", issues.length, "findings");
if (issues.length || !rows.length) process.exitCode = 1;
