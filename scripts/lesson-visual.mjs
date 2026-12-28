// Run against a local production build. Isolated, anonymous browser profiles.
import { AxeBuilder } from "@axe-core/playwright";
import { chromium, webkit, expect } from "@playwright/test";
import { mkdir, writeFile } from "node:fs/promises";

const baseURL = process.argv[2] ?? "http://127.0.0.1:4173";
if (new URL(baseURL).hostname !== "127.0.0.1") throw Error("Use a loopback server");
const folder = "output/coach/visual";
await mkdir(folder, { recursive: true });
const sizes = [
  [320, 568],
  [375, 667],
  [390, 844],
  [430, 932],
  [768, 1024],
  [1024, 768],
  [1440, 970],
  [1920, 1080],
  [844, 390],
  [568, 320],
];
const rows = [];
async function run(engine) {
  const browser = await engine.launch();
  try {
    for (const [width, height] of sizes) {
      const name = engine.name() + "-" + width;
      if (process.env.SAMPLE && !new RegExp(process.env.SAMPLE).test(name)) continue;
      const mobile = width < 900;
      const context = await browser.newContext({
        baseURL,
        locale: "es-EC",
        isMobile: mobile,
        hasTouch: mobile,
        viewport: { width, height },
        reducedMotion: "reduce",
      });
      const page = await context.newPage();
      page.setDefaultTimeout(8000);
      const button = (name) => page.getByRole("button", { name, exact: true });
      const activate = (element) =>
        mobile ? element.tap() : engine === webkit ? element.press("Enter") : element.click();
      const play = async (from, to) => {
        for (const sq of [from, to]) await activate(page.locator('[data-square="' + sq + '"]'));
      };
      async function snapshot(state) {
        await page.evaluate(async () => {
          await document.fonts.ready;
          scrollTo(0, 0);
          await new Promise(requestAnimationFrame);
        });
        const data = await page.evaluate(() => {
          const { top, bottom, width, height } = document.querySelector(".chess").getBoundingClientRect();
          const meter = document.querySelector(".score-meter");
          const rail = meter.getBoundingClientRect();
          const viewport = document.querySelector("nav").getBoundingClientRect();
          const footer =
            viewport.width > innerWidth * 0.8 && viewport.top > innerHeight * 0.5
              ? viewport.top
              : innerHeight;
          const controls = document.querySelector(".taskActions")?.getBoundingClientRect();
          const overflow = document.documentElement.scrollWidth - innerWidth;
          const squares = [...document.querySelectorAll(".chess .cell")].filter((cell) => {
            const r = cell.getBoundingClientRect();
            return cell.contains(document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2));
          }).length;
          return {
            width,
            height,
            top,
            bottom,
            overflow,
            squares,
            footer,
            orientation: meter.dataset.orientation,
            primary: controls?.bottom,
            theme: document.documentElement.dataset.theme,
            issue:
              overflow > 0 ||
              Math.abs(width - height) > 1 ||
              Math.abs(rail.height - height) > 1 ||
              squares !== 64 ||
              bottom > footer + 1 ||
              top < -1 ||
              (controls && controls.bottom > footer + 1) ||
              width <
                (document.querySelector(".lesson-check")
                  ? Math.min(180, innerHeight * 0.47)
                  : Math.min(innerWidth * 0.73, innerHeight * 0.38)),
          };
        });
        const runAxe = engine === chromium && [390, 1440].includes(width);
        const violations = runAxe
          ? (
              await new AxeBuilder({ page })
                .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
                .analyze()
            ).violations.map((v) => [v.id, v.nodes[0].target, v.nodes[0].failureSummary])
          : undefined;
        if (violations?.length) {
          console.log("Accessibility", name, state, violations);
          data.issue = true;
        }
        rows.push({ name, state, ...data, violations });
        if (data.issue) console.log("CHECK", name, state, data);
        if (data.issue || [390, 1440].includes(width))
          await page.screenshot({
            path: folder + "/" + name + "-" + state + ".png",
            scale: "css",
            animations: "disabled",
          });
      }
      await page.goto("/#today");
      await activate(button("Aprender esta apertura"));
      await page.locator('.workout[data-lesson="guided"] .tf-cue').waitFor();
      await snapshot("learn");
      await activate(button("Girar tablero"));
      await snapshot("reversed");
      await activate(button("Girar tablero"));
      await play("e2", "e4");
      await activate(button("Continuar"));
      await play("g1", "f3");
      await activate(button("Continuar"));
      await play("f1", "c4");
      await button("Terminar").waitFor();
      await snapshot("why");
      await activate(button("Terminar"));
      await page.locator(".lesson-check").waitFor();
      await snapshot("quiz");
      await activate(page.locator(".lesson-answers button").filter({ hasText: "f7" }));
      await snapshot("answer");
      await activate(button("Repetir sin pistas"));
      await play("e2", "e4");
      await activate(button("Continuar"));
      await play("b1", "c3");
      await page.locator(".opening-correction").filter({ hasText: "vienesa" }).waitFor();
      await snapshot("alternate");
      await activate(button("Ver pista"));
      await snapshot("hint");
      await activate(button("Ver pieza"));
      await snapshot("piece");
      await activate(button("Ver destino"));
      await snapshot("destination");
      await activate(button("Ver jugada"));
      await snapshot("reveal");
      await play("g1", "f3");
      await activate(button("Continuar"));
      await play("f1", "c4");
      await activate(button("Terminar"));
      await activate(button("Aplicar lo aprendido"));
      await page.locator('.workout[data-lesson="apply"]').waitFor();
      await snapshot("apply");
      await play("c2", "c3");
      await page.locator(".change-of-plan").waitFor();
      await snapshot("plan");
      await page.goto("/#settings");
      await page.getByLabel("Tema").selectOption("true");
      await page.goto("/#lesson");
      await page.locator(".change-of-plan").waitFor();
      await snapshot("light");
      await activate(button("Girar tablero"));
      await snapshot("light-flip");
      await context.close();
      console.log(name, "OK");
    }
  } finally {
    await browser.close();
  }
}
await Promise.all([run(chromium), run(webkit)]);
rows.sort((a, b) => a.name.localeCompare(b.name) || a.state.localeCompare(b.state));
await writeFile(folder + "/measurements.json", JSON.stringify(rows, null, 2));
console.log(rows.length, "states", rows.filter((r) => r.issue).length, "issues");
expect(rows.filter((r) => r.issue)).toEqual([]);
