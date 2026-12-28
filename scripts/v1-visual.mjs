// Each viewport gets a fresh guest profile, built-in demo games and one synthetic PGN.
// Only the calendar date is fixed, so the later game is eligible for transfer.
// node scripts/v1-visual.mjs http://127.0.0.1:4173 after
// SAMPLE='chromium-390|webkit-1440' selects two rows for a short iteration.
import { mkdir, writeFile } from "node:fs/promises";
import { AxeBuilder } from "@axe-core/playwright";
import { chromium, webkit } from "playwright";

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
  [360, 800],
  [375, 812],
  [393, 852],
  [1280, 800],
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
        p.setDefaultTimeout(10000);
        await p.clock.setFixedTime(new Date("2026-05-12T09:00:00Z"));
        const btn = (name) => p.getByRole("button", { name, exact: true }).first();
        const hit = (el) => (mobile ? el.tap() : el.press("Enter"));
        const play = async (a, b) => {
          for (const sq of [a, b]) await hit(p.locator(`[data-square="${sq}"]`).first());
        };
        let state = "start";
        p.on("pageerror", (e) => issues.push({ id, state, error: e.message }));
        const snap = async (name, selector, checkBoard = false, focus) => {
          state = name;
          if (selector) await p.locator(selector).first().waitFor();
          await p.evaluate(async (target) => {
            await document.fonts.ready;
            if (target) document.querySelector(target)?.scrollIntoView({ block: "center" });
            else window.scrollTo(0, 0);
            await new Promise(requestAnimationFrame);
            await new Promise(requestAnimationFrame);
          }, focus);
          const data = await p.evaluate(() => {
            const board = [...document.querySelectorAll(".chess")].find((el) => el.clientWidth > 0);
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
            const due = document.querySelector(".tf-due")?.getBoundingClientRect();
            const clock = document.querySelector(".study-clock")?.getBoundingClientRect();
            const clockOverlap = Boolean(
              due &&
                clock &&
                due.left < clock.right &&
                due.right > clock.left &&
                due.bottom > clock.top &&
                due.top < clock.bottom,
            );
            const root = document.documentElement;
            return {
              overflow: root.scrollWidth - innerWidth,
              clockOverlap,
              cut,
              theme: root.dataset.theme,
              palette: root.dataset.board,
              interface: root.dataset.palette,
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
            [
              "today",
              "rating",
              "practice",
              "review",
              "light",
              "repertoire",
              "plan",
              "transfer",
              "gaps",
              "offline",
              "comparison",
              "middlegame",
              "opponent",
              "positions",
              "answer",
              "apply",
            ].includes(name)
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
            row.overflow > 1 ||
            row.clockOverlap ||
            row.cut.length ||
            (checkBoard && row.cells !== 64) ||
            row.violations?.length;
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
          // Allow route focus to settle before sending keyboard commands.
          await p.evaluate(
            () => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))),
          );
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
          await snap("middlegame", ".continue-study", true);
          await p.locator(".tf-spar .tf-cue").filter({ hasText: "Tu turno" }).waitFor({ timeout: 30000 });
          const plans = p.locator(".continue-study summary");
          if (await plans.count()) await hit(plans);
          await snap("strategy", ".continue-study", false, ".continue-study");
          await go("openings/shuffle/w:c10facbb8c987e48");
          await hit(p.locator(".opponent-settings summary"));
          await snap("opponent", ".opponent-settings select", false, ".opponent-settings");
          await go("openings");
          await snap("library", ".atl-result");
          await p.getByLabel("Buscar aperturas").fill("1.e4 c6 2.d4 d5 3.e5");
          await hit(p.locator(".atl-result").filter({ hasText: "Variante del avance" }).first());
          await p.getByText("Comparar variantes", { exact: true }).first().click();
          const compare = p.getByLabel("Comparar con");
          await compare.waitFor();
          const exchange = compare
            .locator("option")
            .filter({ hasText: /3\.\s*exd5|2\.\s*c4/ })
            .first();
          if (await exchange.count()) await compare.selectOption(await exchange.getAttribute("value"));
          await snap("comparison", ".compare-lines", false, ".compare-lines");
          await go("openings/london");
          await snap("details", ".ws-plan");
          await go("practice");
          await snap("practice", "main h1");
          await go("plans");
          await snap("plan", ".plan-quiz");
          await hit(btn("Comparar posiciones de apertura"));
          await snap("positions", ".comparison-pair");
          await hit(p.locator(".position-choice").first());
          await snap("answer", ".comparison-answer", false, ".comparison-answer");
          await go("repertoire");
          await snap("repertoire", ".repertoire .chess", true);
          await go("insights");
          await snap("empty", ".tf-insights");
          await go("games");
          await snap("games", ".tf-import");
          await btn("Pegar PGN").click();
          await p.getByLabel("Texto PGN").fill("1. e4 e9 1-0");
          await hit(btn("Importar PGN"));
          await p
            .locator(".tf-import [role=status]")
            .filter({ hasText: /PGN|partida|jugada/i })
            .first()
            .waitFor();
          await snap("error", ".tf-import [role=status]", false, ".tf-import [role=status]");
          await hit(btn("Cargar demo"));
          await p.locator(".tf-game button").first().waitFor();
          await hit(p.locator(".tf-game button").first());
          await hit(btn("Analizar partida"));
          await snap("loading", ".rv progress");
          await btn("Reintentar").waitFor({ timeout: 30000 });
          await snap("review", ".rv .chess", true);
          await hit(p.locator(".rv-navigation > summary"));
          await hit(btn("Girar tablero"));
          await snap("review-black", ".rv .chess", true);
          await go("insights");
          await snap("insights", ".tf-family");
          await p.clock.setFixedTime(new Date("2026-05-12T11:00:00Z"));
          await go("games");
          await btn("Pegar PGN").click();
          await p
            .getByLabel("Texto PGN")
            .fill(
              '[Event "Tempofoil QA"]\n[White "Estudio"]\n[Black "Prueba"]\n[Date "2026.05.12"]\n[StartTime "09:30:00"]\n[UTCDate "2026.05.12"]\n[UTCTime "09:30:00"]\n[EndDate "2026.05.12"]\n[EndTime "10:00:00"]\n[Timezone "UTC"]\n\n1. e4 e5 2. Nf3 Nc6 3. Bc4 Nf6 1/2-1/2',
            );
          await hit(btn("Importar PGN"));
          await p.locator(".tf-game").filter({ hasText: "Prueba" }).first().waitFor();
          await go("transfer");
          await snap("transfer", ".transfer-pair", false, ".transfer-pair");
          await go("repertoire");
          await hit(btn("Huecos"));
          await snap("gaps", ".rl-response .chess", true, ".rl-response .chess");
          await go("progress");
          await snap("profile", "main h1");
          await go("settings");
          await p.getByLabel("Elo estimado").waitFor();
          await snap("settings");
          await hit(p.locator(".install-guide summary"));
          await snap("offline", ".install-guide .resources p", false, ".install-guide");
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
    await Promise.all(Array.from({ length: 3 }, () => check()));
  } finally {
    await browser.close();
  }
}
await Promise.all([exercise(chromium), exercise(webkit)]);
if (!rows.length) throw Error("No matching viewports");
await writeFile(`${folder}/report.json`, JSON.stringify({ rows, issues }, null, 2));
console.log(rows.length, "states", issues.length, "findings");
if (issues.length) process.exitCode = 1;
