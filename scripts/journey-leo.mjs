// Audit the production PWA in isolated browser contexts. Archive and profile requests
// are intercepted. The board, local analysis, service worker and storage are real.
import { once } from "node:events";
import { createApp } from "../server/index.mjs";
import { chromium, webkit } from "playwright";
import { writeFileSync, mkdirSync } from "node:fs";
import assert from "node:assert/strict";
const env = process.env;
const url = env.JOURNEY_URL || "http://127.0.0.1:5480";
if (!/^http:\/\/127\.0\.0\.1:\d+$/.test(url))
  throw Error("Run this audit against a local test instance only.");
const out = env.JOURNEY_OUT ?? "output/leo/journey/";
mkdirSync(out, { recursive: true });
const browser = await (env.ENGINE === "webkit" ? webkit : chromium).launch();
const root = out + (env.ENGINE === "webkit" ? "WK" : "");
const pause = (ms) => new Promise((r) => setTimeout(r, ms));
async function run(id, script, opt = {}) {
  if (env.ONLY && !env.ONLY.split(",").includes(id)) return;
  const c = await browser.newContext({
    locale: "es-EC",
    viewport: { width: 390, height: 844 },
    hasTouch: true,
    isMobile: true,
    ...opt,
  });
  let p;
  let taps = 0;
  const errors = [];
  const rows = [];
  const save = () =>
    writeFileSync(
      root + id + ".json",
      JSON.stringify({ id, engine: browser.version(), rows, errors }, null, 2),
    );
  const api = {
    c,
    url,
    get p() {
      return p;
    },
    get taps() {
      return taps;
    },
    async open(suffix = "") {
      if (p) await p.close();
      p = await c.newPage();
      p.on("pageerror", (e) => errors.push(e.message));
      p.setDefaultTimeout(12000);
      await p.goto(api.url + "/" + suffix);
      await p.locator("main").waitFor();
    },
    async snap(name) {
      await p.evaluate(() => document.fonts.ready);
      await pause(340);
      const data = await p.evaluate(() => {
        const live = (el) => {
          const box = el.getBoundingClientRect();
          return box.height > 0 && box.width > 0 && getComputedStyle(el).visibility !== "hidden";
        };
        const actions = [...document.querySelectorAll("button,a,summary,select,input,textarea")]
          .filter((e) => !e.closest(".chess") && live(e))
          .map((e) => {
            const box = e.getBoundingClientRect();
            return {
              title: (
                e.getAttribute("aria-label") ||
                e.textContent ||
                e.labels?.[0]?.textContent ||
                e.title ||
                e.tagName
              )
                .slice(0, 90)
                .replaceAll("\n", " "),
              y: Math.round(box.y + scrollY),
              bottom: Math.round(box.bottom),
              onScreen:
                box.y >= -0.5 &&
                box.bottom <= innerHeight + 0.5 &&
                e.contains(document.elementFromPoint(box.x + box.width / 2, box.y + box.height / 2)),
            };
          });
        return {
          version: document.querySelector('meta[name="tempofoil-version"]')?.content,
          href: location.hash,
          scroll: scrollY,
          height: document.documentElement.scrollHeight,
          width: document.documentElement.scrollWidth,
          nav: document.querySelectorAll("nav a").length,
          title: document.querySelector("main h1")?.textContent,
          question: document.querySelector(".tf-instruction")?.textContent,
          clock: document.querySelector(".study-clock")?.textContent,
          board: document.querySelector(".chess")?.getBoundingClientRect().width,
          actions,
          visible: actions.filter((a) => a.onScreen).length,
        };
      });
      data.text = await p.locator("body").innerText();
      await p.screenshot({ path: root + id + "-" + name + ".png", animations: "disabled" });
      rows.push({ name, taps, ...data });
      assert.equal(data.width, 390, id + " · " + name + " overflow");
      save();
      console.log(
        [
          id,
          name,
          taps,
          data.href,
          data.height,
          data.visible,
          data.title,
          data.question,
          data.clock,
          data.actions
            .filter((a) => a.onScreen)
            .map((a) => a.title)
            .join(" | "),
        ]
          .join(" / ")
          .slice(0, 460),
      );
    },
    button(name) {
      return p.getByRole("button", { name, exact: typeof name === "string" }).first();
    },
    async tap(target, method = "tap") {
      const b = typeof target === "string" || target instanceof RegExp ? api.button(target) : target;
      if (method === "keyboard") {
        await b.focus();
        await p.keyboard.press("Enter");
      } else await b[method]();
      taps++;
    },
    async play(from, to) {
      for (const s of [from, to]) await api.tap(p.locator('[data-square="' + s + '"]'));
    },
    async back(name = "back") {
      await p.goBack();
      await api.snap(name);
    },
    async root(name = "return") {
      await api.open();
      await api.snap(name);
    },
    async guest(kind = "known", method = "tap") {
      await api.open();
      if (kind === "known") {
        await api.tap("1200", method);
        await api.tap("Continuar", method);
      } else await api.tap("No sé mi Elo", method);
      await api.tap("Empezar sin cuenta", method);
      await p.locator(".task").waitFor();
    },
    async fill(locator, value) {
      await locator.tap();
      taps++;
      await locator.fill(value);
    },
  };
  try {
    await script(api);
    if (errors.length) process.exitCode = 1;
  } catch (e) {
    errors.push(e.message);
    console.error(id, e.stack);
    process.exitCode = 1;
    if (p && !p.isClosed()) await api.snap("failure").catch(() => {});
  } finally {
    save();
    await c.close();
  }
}
async function mock(a, empty = false) {
  const now = Math.floor(Date.now() / 1000) - 500;
  const url = "https://api.chess.com/pub/player/nube/games/";
  const games = Array.from({ length: 102 }, (_, i) => ({
    rules: "chess",
    end_time: now + i,
    start_time: now + i - 300,
    time_control: "600",
    pgn:
      '[White "Nube"]\n[Black "Luz' +
      i +
      '"]\n[Result "1-0"]\n\n' +
      (i < 2 ? "1. c4 e5" : i < 66 ? "1. e4 c5" : "1. d4 d5") +
      " 1-0",
  }));
  await a.c.route("**/pub/player/nube/games/**", (r) =>
    r.fulfill({
      json: r.request().url().endsWith("archives")
        ? { archives: empty ? [] : [url + "2026/01", url + "2026/02"] }
        : { games: (r.request().url().endsWith("2026/01") ? games.slice(0, 20) : games.slice(20)).reverse() },
    }),
  );
  await a.open();
  await a.tap("1200");
  await a.tap("Continuar");
  await a.tap("Importar desde Chess.com");
  await a.fill(a.p.getByLabel("Usuario público"), "Nube");
  await a.snap("import");
  await a.tap("Importar partidas");
  return games
    .slice(2)
    .reverse()
    .map((g) => g.pgn);
}
async function profile(page) {
  await page.locator("main[aria-busy=false]").waitFor();
  return page.evaluate(
    () =>
      new Promise((resolve, reject) => {
        const request = indexedDB.open("tempofoil");
        request.onerror = () => reject(request.error);
        request.onsuccess = () => {
          const stored = request.result.transaction("profiles").objectStore("profiles").get("local");
          stored.onsuccess = () => resolve(stored.result.data);
          stored.onerror = () => reject(stored.error);
          request.result.close();
        };
      }),
  );
}
async function multiple(a) {
  const now = Date.now() - 50000;
  const lichess = {
    variant: "standard",
    id: "exampleA",
    rated: true,
    status: "resign",
    createdAt: now - 300000,
    lastMoveAt: now,
    pgn: '[White "Brisa"]\n[Black "Beta"]\n\n1. e4 c6 2. d4 d5 3. e5 Bf5 0-1',
  };
  const month = "https://api.chess.com/pub/player/alpha/games/2026/04";
  const chess = {
    rules: "chess",
    pgn: '[White "Alpha"]\n[Black "Aster"]\n\n1. f3 e5 2. g4 Qh4# 0-1',
    end_time: Math.floor(now / 1000),
    time_control: "600",
    rated: true,
  };
  await a.c.route("**/pub/player/alpha/games/**", (r) =>
    r.fulfill({ json: r.request().url().endsWith("archives") ? { archives: [month] } : { games: [chess] } }),
  );
  await a.c.route("**/api/games/user/beta?*", (r) =>
    r.fulfill({ contentType: "application/x-ndjson", body: JSON.stringify(lichess) + "\n" }),
  );
  await a.open("#games");
  const game = (who) => a.p.locator(".tf-game-title").filter({ hasText: who }).waitFor();
  await a.fill(a.p.getByLabel("Usuario público"), "Alpha");
  await a.tap("Importar partidas");
  await game("Aster");
  await a.p.getByLabel("Plataforma").selectOption("lichess");
  await a.fill(a.p.getByLabel("Usuario público"), "Beta");
  await a.tap("Importar partidas");
  await game("Brisa");
  await a.tap(a.p.locator(".linked-profiles summary"));
  await a.snap("profiles");
  await a.tap("Usar perfil");
  await game("Aster");
  await a.snap("switch");
  await a.root("reopen");
  await a.tap(a.p.getByRole("link", { name: "Partidas", exact: true }));
  await game("Aster");
  await a.snap("games");
  await a.tap(a.p.locator(".linked-profiles summary"));
  await a.tap("Usar perfil");
  await game("Brisa");
  await a.snap("again");
}
async function upgrade(a) {
  let app;
  const serve = async (dist, port = 0) => {
    app = createApp({ dist, dataDir: ":memory:" });
    app.listen(port, "127.0.0.1");
    await once(app, "listening");
    return app.address().port;
  };
  try {
    const port = await serve(env.JOURNEY_PREVIOUS);
    a.url = "http://127.0.0.1:" + port;
    await a.open("#games");
    const version = () => a.p.locator('meta[name="tempofoil-version"]').getAttribute("content");
    await a.p.waitForFunction(() => !!navigator.serviceWorker.controller);
    const old = await version();
    await a.tap("Pegar PGN");
    await a.fill(
      a.p.getByLabel("Texto PGN"),
      '[White "Nube"]\n[Black "Sol"]\n[Result "1/2-1/2"]\n\n1. e4 e5 2. Bc4 Nc6 3. Qh5 Nf6 4. Qd1 1/2-1/2',
    );
    await a.tap("Importar PGN");
    await a.p.locator(".batch strong").filter({ hasText: "1/1" }).waitFor({ timeout: 30000 });
    await a.tap(a.p.locator(".tf-game").first().getByRole("button"));
    await a.button("Resumen").waitFor();
    if (await a.p.locator(".rv-sheet > summary").count()) await a.tap(a.p.locator(".rv-sheet > summary"));
    await a.tap(a.p.locator(".rv-notation button").filter({ hasText: "Qd1" }));
    if (await a.p.locator(".rv-navigation > summary").count())
      await a.tap(a.p.locator(".rv-navigation > summary"));
    await a.tap("Marcar posición");
    await a.snap("bookmark");
    await a.open("#openings/courses");
    await a.tap(/Apertura italiana/i);
    await a.tap("Añadir al repertorio");
    await a.p.getByText("Guardada en tu repertorio").first().waitFor();
    await a.p.locator("main[aria-busy=false]").waitFor();
    await a.open("#openings/london");
    await a.tap("De memoria");
    await a.play("d2", "d4");
    await a.tap("Continuar");
    await a.p.locator(".tf-step .count").filter({ hasText: "2 / 6" }).waitFor();
    await a.tap("Ver pista");
    await a.snap("before");
    await a.tap(a.p.getByRole("link", { name: "Ajustes", exact: true }));
    const elo = a.p.getByLabel("Elo estimado");
    await elo.fill("1375");
    await elo.blur();
    await a.p.locator(".app-update button").scrollIntoViewIfNeeded();
    await a.snap("settings");
    const before = await profile(a.p);
    assert.equal(before.games.length, 1);
    assert.equal(before.study.history[0].xp, 10);
    assert.equal(before.elo, 1375);
    assert.equal(before.drill.attempt.hint, 1);
    assert.equal(before.lines.length, 1);
    assert.equal(before.analyses[before.games[0].id].moves.at(-1).san, "Qd1");
    assert.equal(before.bookmarks[before.games[0].id].length, 1);
    await new Promise((resolve) => app.close(resolve));
    await serve("dist", port);
    await a.tap(a.p.locator(".app-update button"));
    await a.p
      .locator('meta[name="tempofoil-version"]:not([content="' + old + '"])')
      .waitFor({ state: "attached", timeout: 24000 });
    await elo.waitFor();
    await a.p.locator(".app-update button").scrollIntoViewIfNeeded();
    await a.snap("updated");
    await a.c.setOffline(true);
    await elo.fill("1376");
    await elo.blur();
    await a.p.locator("main[aria-busy=false]").waitFor();
    await a.p.reload();
    await elo.waitFor();
    const after = await profile(a.p);
    assert.equal(after.elo, 1376);
    for (const k of ["games", "analyses", "bookmarks", "study", "drill", "lines", "lang", "settings"])
      assert.deepEqual(after[k], before[k], k);
    await a.open("#lesson");
    await a.button("Ver pieza").waitFor();
    await a.snap("after");
  } finally {
    app?.close();
  }
}

try {
  await run("I", multiple, { serviceWorkers: "block" });
  if (env.JOURNEY_PREVIOUS) await run("J" + (env.JOURNEY_TAG === "13" ? "13" : "14"), upgrade);
  await Promise.all([
    run("A", async (a) => {
      await a.open();
      await a.snap("first");
      await a.tap("1200");
      await a.snap("rating");
      await a.tap("Continuar");
      await a.snap("connect");
      await a.root("closed-before-decision");
      await a.p.locator(".setup-head").waitFor();
      await a.back("reopened-back");
      assert.equal(await a.p.getByLabel("Elo exacto").inputValue(), "1200");
    }),
    run("B", async (a) => {
      await a.open();
      await a.tap("1200");
      await a.tap("Continuar");
      await a.back("back-from-connect");
      await a.tap("Continuar");
      await a.tap("Empezar sin cuenta");
      await pause(1600);
      await a.snap("guest");
      await a.play("f1", "b5");
      await a.snap("alternative");
      assert.doesNotMatch(await a.p.locator(".task").innerText(), /(B|A)c4/);
      await a.play("f1", "c4");
      await a.snap("correct");
      await a.tap("Continuar");
      await a.snap("second");
      await a.back();
      await a.root();
    }),
    run("C", async (a) => {
      await a.open();
      await a.tap("No sé mi Elo", "keyboard");
      await a.snap("unknown");
      await a.tap("Empezar sin cuenta", "keyboard");
      await a.snap("first-exercise");
      await a.tap("Ver pista", "click");
      await a.snap("hint");
      await a.back();
      await a.root();
    }),
    run("H", async (a) => {
      await a.guest();
      await a.snap("start");
      for (let i = 0; i < 5; i++) {
        await a.tap("Saltar");
        await a.snap("skip" + (i + 1));
        if (await a.button("Continuar").isVisible()) await a.tap("Continuar");
      }
      await a.snap("finish");
      await a.back();
      await a.root();
      await a.tap(a.p.locator("main .primary").first());
      await a.snap("next");
    }),
  ]);
  await Promise.all([
    run(
      "E",
      async (a) => {
        await mock(a);
        await a.p.locator(".batch strong").waitFor();
        await a.snap("report-progress");
        await a.tap("Pausar lote");
        await a.snap("plan");
        await a.tap(a.p.getByRole("link", { name: "Ver mi informe", exact: true }));
        await a.snap("report");
        await a.back();
        await a.root("reopen");
        await a.tap(a.p.locator("main .primary").first());
        await a.snap("started");
      },
      { serviceWorkers: "block" },
    ),
    run(
      "F",
      async (a) => {
        await mock(a, true);
        await pause(400);
        await a.snap("empty");
        await a.back();
        await a.root();
      },
      { serviceWorkers: "block" },
    ),
    run("G", async (a) => {
      await a.guest();
      await a.p.waitForFunction(() => navigator.serviceWorker.controller);
      await a.tap("Ver pista");
      await pause(1400);
      await a.tap(a.p.locator(".study-clock"));
      await a.snap("paused");
      await a.c.setOffline(true);
      await a.open();
      await a.snap("offline-root");
      await a.tap("Continuar entrenamiento");
      await a.snap("offline");
      assert.match(await a.p.locator("main h1").innerText(), /En pausa/);
      await a.tap("Reanudar");
      await a.snap("hint");
      await a.button("Ver pieza").waitFor();
      await a.back();
      await a.root("offline-again");
      await a.tap("Continuar entrenamiento");
      await a.snap("continued");
    }),
    run("L", async (a) => {
      await a.open("#openings");
      await a.fill(a.p.getByLabel("Buscar aperturas"), "1.d4 d5 2.Bf4 c5 3.e4 dxe4");
      await a.tap(a.p.locator(".atl-result").filter({ hasText: "Morris" }).first());
      await a.tap("Lección guiada");
      await a.p.locator(".tf-chapter h2").waitFor();
      await a.snap("long");
      const overflow = await a.p
        .locator(".tf-chapter h2")
        .evaluate(
          (e) =>
            e.scrollWidth > e.clientWidth || e.scrollHeight > e.clientHeight || e.textContent.endsWith("…"),
        );
      const context = await a.p.locator(".tf-context").innerText();
      console.log({ overflow, context });
      if (overflow) assert.match(context, /Morris/);
    }),
    run("D", async (a) => {
      await a.guest();
      await a.tap(a.p.getByRole("link", { name: "Guardar y salir" }));
      await a.tap(a.p.getByRole("link", { name: "Aprender", exact: true }));
      await a.snap("learn");
      await a.tap(a.p.locator('main a[href="#openings"]').first());
      await a.fill(a.p.getByLabel("Buscar aperturas"), "1.e4 c6 2.d4 d5 3.e5");
      await a.tap(a.p.locator(".atl-result").filter({ hasText: "Variante del avance" }).first());
      await a.p.getByLabel("Entrenar con").selectOption("w");
      await a.tap("Lección guiada");
      await a.play("e2", "e4");
      await a.tap("Continuar");
      await a.snap("caro2");
      if (await a.button("Ver pista").isVisible()) await a.tap("Ver pista");
      await a.snap("saved");
      const saved = (await profile(a.p)).drill;
      await a.root("reopen");
      await a.tap("Continuar entrenamiento");
      await a.snap("resume");
      const current = (await profile(a.p)).drill;
      assert.equal(current.index, 1);
      assert.deepEqual(current.items, saved.items);
      assert.deepEqual(current.attempt, saved.attempt);
      await a.back();
    }),
    run("R", async (a) => {
      await a.open();
      await a.tap("1200");
      await a.tap("Continuar");
      await a.tap(a.p.locator(".setup-head summary"));
      await a.tap("Pegar PGN");
      await a.fill(
        a.p.getByLabel("Texto PGN"),
        '[White "Nube"]\n[Black "Sol"]\n[Result "1/2-1/2"]\n\n1. e4 e5 2. Bc4 Nc6 3. Qh5 Nf6 4. Qd1 1/2-1/2',
      );
      await a.tap("Importar PGN");
      await a.p.locator(".batch strong").filter({ hasText: "Análisis completo" }).waitFor({ timeout: 30000 });
      await a.snap("plan");
      await a.open("#games");
      await a.tap(a.p.locator(".tf-game").first().getByRole("button"));
      await a.snap("summary");
      await a.tap("Comenzar revisión");
      await a.snap("review");
      await a.tap("Ver mejor jugada");
      await pause(850);
      await a.snap("solution");
      await a.tap("Reintentar");
      await a.snap("retry");
      assert.doesNotMatch(await a.p.locator("main").ariaSnapshot(), /(?:Q|D)xf7|Qd1|Dd1/);
      await a.back();
      await a.root("reopen");
    }),
  ]);
  await Promise.all([
    run(
      "E100",
      async (a) => {
        const pgns = await mock(a);
        await a.p.locator(".batch strong").waitFor();
        await a.snap("started");
        await a.p
          .locator(".batch strong")
          .filter({ hasText: "Análisis completo" })
          .waitFor({ timeout: 120000 });
        await a.snap("all");
        const p = await profile(a.p);
        assert.deepEqual(
          p.games.map((g) => g.pgn.trim()),
          pgns,
        );
        assert.equal(Object.keys(p.analyses).length, 100);
        await a.tap(a.p.getByRole("link", { name: "Ver mi informe" }));
        await a.snap("report");
        for (const text of [
          "Lo que juego",
          "Lo que me juegan",
          "Errores frecuentes",
          "Práctica recomendada",
        ]) {
          const b = await a.p.getByText(text, { exact: true }).first().boundingBox();
          assert.ok(b && b.y >= 0 && b.y + b.height < 780, text + " below fold");
        }
        assert.equal((await a.p.getByText("64/100", { exact: true }).count()) >= 2, true);
        await a.back();
        await a.open();
        await a.p.locator("main h1").waitFor();
        await a.snap("reopened");
        await a.tap(a.p.locator("main .primary").first());
        await a.snap("workout");
      },
      { serviceWorkers: "block" },
    ),
    run("H5", async (a) => {
      await a.guest();
      for (const [i, [from, to]] of [
        ["f1", "c4"],
        ["c2", "c3"],
        ["c6", "d6"],
        ["c7", "c6"],
        ["h5", "f7"],
      ].entries()) {
        await a.play(from, to);
        await a.snap("solved" + (i + 1));
        await a.tap(/^(Continuar|Terminar)$/);
      }
      await a.snap("finish");
      await a.root();
      await a.tap(a.p.locator("main .primary").first());
      await a.snap("next");
      await a.back();
    }),
    run("H0", async (a) => {
      await a.guest();
      await pause(2100);
      for (let i = 0; i < 5; i++) await a.tap("Saltar");
      await a.snap("finish");
      assert.equal((await profile(a.p)).study.history.length, 0);
      assert.equal(await a.p.locator(".tf-finish .lucide-trophy").count(), 0);
      await a.root();
      await a.tap(a.p.locator("main .primary").first());
      await a.snap("next");
      assert.match(await a.p.locator(".study-clock").innerText(), /0:00/);
    }),
  ]);
  const rows = [];

  for (let i = 0; i < 3; i++)
    await run("timing" + i, async (a) => {
      const start = performance.now();
      await a.open();
      await a.button("1200").waitFor();
      const rating = performance.now();
      await a.tap("1200");
      await a.tap("Continuar");
      await a.tap("Empezar sin cuenta");
      await a.p.locator(".tf-instruction").filter({ hasText: "f7" }).waitFor();
      await a.p.locator("[data-square=f1]").waitFor();
      const found = performance.now();
      const board = () => a.p.locator(".chess").boundingBox();
      const first = await board();
      await a.play("f1", "b5");
      await a.p
        .getByText(/Alternativa válida/)
        .first()
        .waitFor();
      const alternative = await board();
      await a.play("f1", "c4");
      await a.button("Continuar").waitFor();
      const correct = await board();
      rows.push({
        rating: Math.round(rating - start),
        firstTask: Math.round(found - start),
        first,
        alternative,
        correct,
      });
    });

  if (rows.length) writeFileSync(root + "metrics.json", JSON.stringify(rows, null, 2));
} finally {
  await browser.close();
}
