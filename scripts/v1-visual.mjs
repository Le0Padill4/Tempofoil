// A local matrix using a new guest profile per viewport and built-in synthetic games only.
// node scripts/v1-visual.mjs http://127.0.0.1:4173 after
// SAMPLE='chromium-390|webkit-1440' selects two rows for a short iteration.
import { mkdir, writeFile } from "node:fs/promises";
import { chromium, webkit } from "playwright";
import { AxeBuilder } from "@axe-core/playwright";

const baseURL = process.argv[2] ?? "http://127.0.0.1:4173";
const label = process.argv[3] ?? "after";
if (new URL(baseURL).hostname !== "127.0.0.1" || !/^[a-z0-9_-]+$/i.test(label))
  throw Error("Use a loopback server and a short report name");
const folder = `output/v1/visual/${label}`;
await mkdir(folder, { recursive: true });
const sizes = [
  [390, 844],
  [1440, 900],
  [320, 568],
  [375, 667],
  [430, 932],
  [768, 1024],
  [1024, 768],
  [1920, 1080],
  [844, 390],
  [568, 320],
];
const rows = [],
  issues = [];
async function exercise(engine) {
  const browser = await engine.launch();
  try {
    const remaining = sizes.slice();
    async function check() {
      while (remaining.length) {
        const [width, height] = remaining.shift();
        const id = `${engine.name()}-${width}`;
        if (process.env.SAMPLE && !new RegExp(process.env.SAMPLE).test(id)) continue;
        const mobile = width < 900;
        const context = await browser.newContext({
          baseURL,
          locale: "es-EC",
          viewport: { width, height },
          isMobile: mobile,
          hasTouch: mobile,
          reducedMotion: "reduce",
        });
        const p = await context.newPage();
        p.setDefaultTimeout(7200);
        const btn = (name) => p.getByRole("button", { name, exact: true }).first();
        const hit = (el) => (mobile ? el.tap() : el.press("Enter"));
        const play = async (a, b) => {
          for (const sq of [a, b]) await hit(p.locator(`[data-square="${sq}"]`).first());
        };
        let state = "start";
        p.on("pageerror", (e) => issues.push({ id, state, error: e.message }));
        const snap = async (name, selector, checkBoard = false) => {
          state = name;
          if (selector) await p.locator(selector).first().waitFor();
          await p.evaluate(async () => {
            await document.fonts.ready;
            window.scrollTo(0, 0);
            await new Promise(requestAnimationFrame);
            await new Promise(requestAnimationFrame);
          });
          const data = await p.evaluate(() => {
            const board = document.querySelector(".chess");
            const r = board?.getBoundingClientRect();
            const cells = board
              ? [...board.querySelectorAll(".cell")].filter((c) => {
                  const s = c.getBoundingClientRect();
                  return c.contains(document.elementFromPoint(s.x + s.width / 2, s.y + s.height / 2));
                }).length
              : null;
            const cut = [...document.querySelectorAll("main button, main h1,main h2, main p,main a")]
              .filter(
                (el) =>
                  el.clientWidth > 1 &&
                  el.clientHeight > 1 &&
                  getComputedStyle(el).clipPath === "none" &&
                  el.scrollWidth > el.clientWidth + 3 &&
                  getComputedStyle(el).overflowX === "hidden" &&
                  getComputedStyle(el).textOverflow !== "ellipsis",
              )
              .map((el) => el.className || el.tagName);
            const root = document.documentElement;
            return {
              overflow: root.scrollWidth - innerWidth,
              cut,
              theme: root.dataset.theme,
              palette: root.dataset.board,
              side: board?.querySelector(".cell")?.dataset.square,
              size: r ? Math.round(r.width) : null,
              cells,
              version: document.querySelector('meta[name="tempofoil-version"]')?.content,
            };
          });
          const row = { id, width, height, name, ...data };
          if (
            engine === chromium &&
            [390, 1440].includes(width) &&
            ["today", "rating", "practice", "review", "light", "repertoire", "plan"].includes(name)
          ) {
            const axe = await new AxeBuilder({ page: p })
              .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
              .analyze();
            row.violations = axe.violations.map((v) => ({
              rule: v.id,
              count: v.nodes.length,
              target: v.nodes[0].target,
              detail: v.nodes[0].failureSummary,
            }));
          }
          rows.push(row);
          const issue =
            row.overflow > 1 || row.cut.length || (checkBoard && row.cells !== 64) || row.violations?.length;
          if (issue) issues.push(row);
          if (issue || [390, 1440].includes(width) || process.env.ALL_SHOTS)
            await p.screenshot({
              path: `${folder}/${id}-${name}.png`,
              scale: "css",
              animations: "disabled",
            });
        };
        const go = async (path) => {
          state = path;
          await p.goto(`/#${path}`);
          await p.locator(`main[data-area="${path.split("/")[0]}"]`).waitFor();
        };
        try {
          await p.goto("/");
          await btn("1200").waitFor();
          await snap("rating");
          await hit(btn("1200"));
          await hit(btn("Continuar"));
          await snap("connect", ".tf-import");
          await hit(btn("Continuar como invitado"));
          await snap("today", ".taskActions", true);
          await hit(btn("Aprender esta apertura"));
          await snap("guided", '.workout[data-lesson="guided"] .tf-cue', true);
          const italian = async () => {
            for (const [a, b] of [
              ["e2", "e4"],
              ["g1", "f3"],
              ["f1", "c4"],
            ]) {
              await play(a, b);
              await hit(btn(b === "c4" ? "Terminar" : "Continuar"));
            }
          };
          await italian();
          await snap("quiz", ".lesson-check");
          await hit(btn("f7"));
          await hit(btn("Repetir sin pistas"));
          await snap("memory", '.workout[data-lesson="recall"] .tf-cue', true);
          await italian();
          await hit(btn("Aplicar lo aprendido"));
          await snap("apply", '.workout[data-lesson="apply"] .tf-cue', true);
          await play("c2", "c3");
          await hit(btn("Terminar"));
          const next = p
            .getByRole("button", { name: /^(Jugar desde aquí|Continúa|Continuar al medio juego)/ })
            .first();
          await hit(next);
          await snap("middlegame", "main .chess", true);
          await go("openings");
          await snap("library", ".atl-result");
          await go("openings/london");
          await snap("details", ".ws-plan");
          await go("practice");
          await snap("practice", "main h1");
          await go("repertoire");
          await snap("repertoire", ".repertoire .chess", true);
          await go("insights");
          await snap("empty", ".tf-insights");
          await go("games");
          await snap("games", ".tf-import");
          await hit(btn("Pegar PGN"));
          await p.getByLabel("Texto PGN").fill("1. e4 e9 1-0");
          await hit(btn("Importar PGN"));
          await p
            .locator(".tf-import [role=status]")
            .filter({ hasText: /PGN|partida|jugada/i })
            .first()
            .waitFor();
          await snap("error");
          await hit(btn("Cargar demo"));
          await p.locator(".tf-game button").first().waitFor();
          await hit(p.locator(".tf-game button").first());
          await hit(btn("Analizar partida"));
          await snap("loading", ".rv progress");
          await btn("Practicar posición").waitFor({ timeout: 30000 });
          await snap("review", ".rv .chess", true);
          await hit(btn("Girar tablero"));
          await snap("review-black", ".rv .chess", true);
          await go("insights");
          await snap("insights", ".tf-family");
          await go("progress");
          await snap("profile", "main h1");
          await go("settings");
          await p.getByLabel("Elo estimado").waitFor();
          await snap("settings");
          await p.getByLabel("Tema").selectOption({ label: "Claro" });
          await p.getByLabel("Colores del tablero").selectOption(width % 3 === 0 ? "blue" : "walnut");
          await go("today");
          await snap("light", ".taskActions", true);
          await hit(btn("Girar tablero"));
          await snap("light-black", ".taskActions", true);
          console.log(id, "complete");
        } catch (e) {
          const msg = e.message.slice(0, 430);
          console.error(id, state, msg);
          issues.push({ id, state, error: msg });
          await p.screenshot({ path: `${folder}/${id}-failure.png` }).catch(() => {});
        } finally {
          await context.close();
        }
      }
    }
    await Promise.all(Array.from({ length: 2 }, () => check()));
  } finally {
    await browser.close();
  }
}
await Promise.all([exercise(chromium), exercise(webkit)]);
if (!rows.length) throw Error("No matching viewports");
await writeFile(`${folder}/report.json`, JSON.stringify({ rows, issues }, null, 2));
console.log(rows.length, "states", issues.length, "findings");
if (issues.length) process.exitCode = 1;
