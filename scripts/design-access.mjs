// Run against the compiled product, in fresh disposable browser contexts only.
import { chromium } from "@playwright/test";
import { mkdir, writeFile } from "node:fs/promises";

const baseURL = process.argv[2] || "http://127.0.0.1:4261";
if (new URL(baseURL).hostname !== "127.0.0.1") throw Error("Use a loopback test server");
const dir = "output/playwright/access";
await mkdir(dir, { recursive: true });
const rows = [];
const failures = [];
const tests = [
  // CSS layout equivalents of 200% desktop zoom. Root enlargement is separate.
  { width: 320, height: 568, desktop: true },
  { width: 640, height: 400, desktop: true },
  { width: 320, height: 568, text: true },
  { width: 390, height: 844, text: true },
  { width: 390, height: 844, insets: { top: 47, bottom: 34 } },
  { width: 844, height: 390, insets: { left: 47, right: 47, bottom: 21 } },
];
const opponent = "TestOpponent".repeat(10);
const games = `[Event "Long"]
[White "Synthetic"]
[Black "${opponent}"]
[BlackElo "9999"]
[TimeControl "99999999+99999999"]
[Result "0-1"]

1. f3 e5 2. g4 Qh4# 0-1

[Event "Missing"]

1. e4 e5 1/2-1/2`;
const browser = await chromium.launch();

async function audit({ width, height, desktop, text, insets }, locale) {
  const name = [locale, width, text ? "large" : desktop ? "reflow" : "safe"].join("-");
  const ctx = await browser.newContext({
    baseURL,
    viewport: { width, height },
    locale,
    hasTouch: !desktop,
    isMobile: !desktop,
    reducedMotion: "reduce",
  });
  const page = await ctx.newPage();
  page.setDefaultTimeout(4000);
  const fail = (issue) => failures.push({ name, issue });
  page.on("pageerror", (error) => fail(error.message));
  const press = async (key) => page.keyboard.press(key);
  const square = (sq) => page.locator(`[data-square="${sq}"]`);
  const frame = () =>
    page.evaluate(async () => {
      await document.fonts.ready;
      await new Promise(requestAnimationFrame);
    });
  async function check(state, selector, requireFit = false) {
    await frame();
    const sample = await page.evaluate(
      ({ selector, insets }) => {
        const width = document.documentElement.clientWidth;
        const safe = {
          left: insets?.left || 0,
          top: insets?.top || 0,
          right: width - (insets?.right || 0),
          bottom: document.documentElement.clientHeight - (insets?.bottom || 0),
        };
        function visible(el) {
          const r = el.getBoundingClientRect();
          return (
            r.left >= safe.left - 1 &&
            r.right <= safe.right + 1 &&
            r.top >= safe.top - 1 &&
            r.bottom <= safe.bottom + 1 &&
            el.contains(document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2))
          );
        }
        const controls = [...document.querySelectorAll(selector)];
        const cells = [...document.querySelectorAll(".cell")];
        const logo = document.querySelector(".top .logo b");
        return {
          xOverflow: document.documentElement.scrollWidth - width,
          board: cells.length ? cells.filter(visible).length : null,
          visible: controls.length > 0 && controls.every(visible),
          controlCount: controls.length,
          tallLogo:
            !!logo && logo.getBoundingClientRect().height > parseFloat(getComputedStyle(logo).fontSize) * 2,
          motion: document
            .getAnimations()
            .filter((a) => a.playState === "running")
            .map((a) => a.animationName || a.transitionProperty),
        };
      },
      { selector, insets },
    );
    rows.push({ name, state, ...sample });
    if ((state === "miss" || state === "start") && sample.board !== 64) fail(state + " board clipped");
    if (sample.xOverflow > 0) fail(state + " horizontal overflow " + sample.xOverflow);
    if (sample.tallLogo) fail(state + " logo wraps");
    if (sample.motion.length) fail(state + " motion " + sample.motion.join(","));
    if (!sample.controlCount) fail(state + " missing " + selector);
    if (requireFit && (sample.board !== 64 || !sample.visible)) fail(state + " obstructed on first view");
    if (state === "miss" || (state === "review" && (text || !sample.visible))) {
      await page.screenshot({ path: dir + "/" + name + "-" + state + ".png", scale: "css" });
    }
  }
  async function focused(label) {
    await frame();
    const result = await page.evaluate(() => {
      const el = document.activeElement;
      const r = el.getBoundingClientRect();
      const css = getComputedStyle(el);
      const target = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2);
      return {
        reachable: el.contains(target),
        ring: css.outlineStyle !== "none" || css.boxShadow !== "none",
      };
    });
    if (!result.reachable || !result.ring) fail(label + " keyboard focus " + JSON.stringify(result));
  }
  async function tabToAction(label) {
    for (let step = 0; step < 5; step++) {
      await press("Tab");
      await focused(label + " Tab " + step);
      if (await page.locator(".taskActions .primary:focus").count()) return;
    }
    throw Error("keyboard did not reach " + label);
  }
  try {
    if (insets) {
      const session = await ctx.newCDPSession(page);
      await session.send("Emulation.setSafeAreaInsetsOverride", { insets });
    }
    await page.goto("/#today");
    await page.locator(".taskActions").waitFor();
    if (text) await page.addStyleTag({ content: ":root{font-size:200% !important}" });
    if (insets) {
      const actual = await page.evaluate(() => {
        const probe = document.createElement("div");
        probe.style.padding =
          "env(safe-area-inset-top) env(safe-area-inset-right) env(safe-area-inset-bottom) env(safe-area-inset-left)";
        document.body.append(probe);
        const style = getComputedStyle(probe);
        const out = {
          top: parseFloat(style.paddingTop),
          bottom: parseFloat(style.paddingBottom),
          left: parseFloat(style.paddingLeft),
          right: parseFloat(style.paddingRight),
        };
        probe.remove();
        return out;
      });
      for (const [edge, n] of Object.entries(insets))
        if (actual[edge] !== n) fail("inset " + edge + " unavailable");
    }
    await check("start", ".taskActions button", !text);
    await square("f1").focus();
    await press("Enter");
    for (let step = 0; step < 4; step++) {
      await press("ArrowUp");
      await press("ArrowLeft");
    }
    await press("Enter");
    await page.locator(".task .negative").waitFor();
    if (!(await square("b5").evaluate((el) => el === document.activeElement))) fail("lost focus after miss");
    await focused("b5");
    await check("miss", ".taskActions button", !text);
    await tabToAction("hint");
    await press("Enter");
    await check("hint", ".taskActions button", !text);
    await square("f1").focus();
    await press("Enter");
    for (let step = 0; step < 3; step++) {
      await press("ArrowUp");
      await press("ArrowLeft");
    }
    await press("Enter");
    await page.locator(".tf-cue.tf-right").waitFor();
    await focused("c4");
    await check("retry", ".taskActions .primary", !text);
    await tabToAction("continue");
    await page.goto("/#games");
    await page
      .getByRole("button", { name: locale === "es-EC" ? "Pegar PGN" : "Paste PGN", exact: true })
      .click();
    await page.locator(".tf-import textarea").fill(games);
    await page.locator('.tf-import [type="submit"]').click();
    await page.locator(".tf-game").nth(1).waitFor();
    const history = (await page.locator(".tf-game").allInnerTexts()).join(" ");
    if (
      !history.includes(opponent) ||
      !history.includes("(9999)") ||
      !history.includes("99999999+99999999") ||
      !history.includes("vs ?") ||
      !/Sin fecha|No date/.test(history) ||
      /undefined|NaN|Invalid Date/.test(history)
    )
      fail("history metadata");
    await check("history", ".tf-game button");
    await page
      .locator(".batch strong")
      .filter({ hasText: /completo|complete/ })
      .waitFor();
    await page.locator(".tf-game").filter({ hasText: opponent }).getByRole("button").click();
    await page.locator(".rv-nav").waitFor();
    await check("review", ".rv-nav button", true);
    const nav = page.locator(".rv-nav button:enabled").first();
    await nav.scrollIntoViewIfNeeded();
    await nav.focus();
    for (let i = 0; i < 100; i++) {
      await press("Tab");
      await focused("review navigation " + i);
      if (await page.locator("[data-run-engine]:focus").count()) break;
    }
    if (!(await page.locator("[data-run-engine]:focus").count())) fail("keyboard did not reach Analyze");
    await page.locator("[data-run-engine]").click({ trial: true });
  } catch (error) {
    fail(error.message.slice(0, 240));
  } finally {
    await ctx.close();
  }
}
try {
  for (let i = 0; i < tests.length; i += 2)
    await Promise.all(
      tests.slice(i, i + 2).flatMap((test) => ["en-US", "es-EC"].map((lang) => audit(test, lang))),
    );
} finally {
  await browser.close();
}
await writeFile(dir + "/results.json", JSON.stringify({ rows, failures }, null, 2) + "\n");
console.log(rows.length + " states, " + failures.length + " issues");
for (const failure of failures) console.log(failure.name, failure.issue);
if (failures.length) process.exitCode = 1;
