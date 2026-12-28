import assert from "node:assert/strict";
import { chromium } from "@playwright/test";
import { Chess } from "chess.js";
import { mkdir, writeFile } from "node:fs/promises";
const [phase, origin] = process.argv.slice(2);
assert.ok(["before", "after"].includes(phase));
assert.ok(["127.0.0.1", "localhost"].includes(new URL(origin).hostname));
const dir = "docs/design/gallery/" + phase;
await mkdir(dir, { recursive: true });
const results = [];
const browser = await chromium.launch();
try {
  for (const [device, width, height] of [
    ["phone", 390, 844],
    ["wide", 1440, 900],
  ]) {
    const p = await browser.newPage({
      viewport: { width, height },
      locale: "es-EC",
      timezoneId: "America/Guayaquil",
      hasTouch: device === "phone",
      isMobile: device === "phone",
      reducedMotion: "reduce",
    });
    await p.clock.setFixedTime(new Date("2026-12-27T13:00:00Z"));
    p.setDefaultTimeout(6000);
    const button = (name) => p.getByRole("button", { name, exact: typeof name === "string" });
    const move = async (a, b) => {
      for (const sq of [a, b]) await p.locator('[data-square="' + sq + '"]').click();
    };
    const go = async (route) => {
      await p.goto(origin + "/#" + route);
      await p.locator("main h1").first().waitFor();
    };
    async function capture(name, sans, actionSelector) {
      await p.evaluate(async () => {
        await document.fonts.ready;
        window.scrollTo(0, 0);
      });
      await p.waitForTimeout(260);
      const pos = new Chess();
      for (const move of sans.split(" ").filter(Boolean)) pos.move(move);
      if (name !== "insights") {
        const squares = await p
          .locator("main .chess [data-square]")
          .evaluateAll((cells) =>
            Object.fromEntries(cells.map((c) => [c.dataset.square, c.getAttribute("aria-label")])),
          );
        assert.equal(Object.keys(squares).length, 64);
        const pieceNames = { p: "peón", n: "caballo", b: "alfil", r: "torre", k: "rey", q: "dama" };
        for (const [sq, label] of Object.entries(squares)) {
          const target = pos.get(sq);
          assert.ok(label.includes(target ? pieceNames[target.type] : "vacía"), name + " " + label);
          if (target) assert.ok(label.includes(target.color === "w" ? "blanc" : "negr"), name + " " + label);
        }
      }
      const state = await p.evaluate((sel) => {
        const board = document.querySelector("main .chess");
        const r = board?.getBoundingClientRect();
        const n = document.querySelector("nav");
        const bottom =
          getComputedStyle(n).position === "fixed" && n.getBoundingClientRect().top > innerHeight / 2
            ? n.getBoundingClientRect().top
            : innerHeight;
        const action = sel ? document.querySelector(sel)?.getBoundingClientRect() : undefined;
        return {
          route: location.hash,
          locale: document.documentElement.lang,
          theme: document.documentElement.dataset.theme,
          orientation:
            board?.querySelector("[data-square]")?.dataset.square === "h1" ? "black" : board ? "white" : null,
          boardWidth: r ? Math.round(r.width) : null,
          boardTop: r ? Math.round(r.top) : null,
          boardAreaPercent: r
            ? Math.round((1000 * r.width * r.height) / innerWidth / innerHeight) / 10
            : null,
          actionBottom: action ? Math.round(action.bottom) : null,
          visibleEnd: Math.round(bottom),
          scrollNeeded: action ? action.bottom > bottom + 1 : null,
          overflow: document.documentElement.scrollWidth - innerWidth,
        };
      }, actionSelector);
      const record = {
        name,
        device,
        width,
        height,
        fen: name === "insights" ? null : pos.fen(),
        sans,
        ...state,
      };
      results.push(record);
      console.log(
        device,
        name,
        state.orientation,
        state.boardWidth,
        state.actionBottom,
        state.visibleEnd,
        state.scrollNeeded,
      );
      await p.screenshot({ path: dir + "/" + device + "-" + name + ".png", animations: "disabled" });
      await writeFile(dir + "/states.json", JSON.stringify(results, null, 2) + "\n");
    }
    await go("today");
    await p.locator(".taskActions").waitFor();
    await capture("home", "e4 e5 Nf3 Nc6", ".taskActions");
    await go("openings");
    await button(/Defensa Caro-Kann/)
      .first()
      .click();
    await button("De memoria").click();
    await p.locator(".taskActions").waitFor();
    await capture("lesson", "e4", ".taskActions");
    await move("e7", "e5");
    await p.locator(".task .negative").first().waitFor();
    await capture("miss", "e4", ".taskActions");
    await button("Ver pista").click();
    await capture("hint", "e4", ".taskActions");
    await move("c7", "c6");
    await p.getByText(/c6 · Correcto/).waitFor();
    await capture("retry", "e4 c6", ".taskActions");
    await go("games");
    await button("Cargar demo").click();
    await p
      .locator(".tf-game")
      .filter({ hasText: "Maple" })
      .getByRole("button", { name: /Analizar/ })
      .click();
    await button("Analizar partida").click();
    await p.locator(".rv-precision > summary").click({ timeout: 25000 });
    await p.getByText("Precisión de jugadas", { exact: true }).waitFor({ timeout: 25000 });
    await p.locator("button.rv-pair").filter({ hasText: "Nf6" }).first().click();
    await p.locator(".rv-navigation > summary").click();
    await capture("review", "e4 e5 Qh5 Nc6 Bc4", ".rv-nav");
    await go("insights");
    await p.locator(".tf-family").first().waitFor();
    await capture("insights", "", ".tf-filter summary");
    await p.close();
  }
} finally {
  await browser.close();
}
