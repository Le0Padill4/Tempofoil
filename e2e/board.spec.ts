import { test, expect, type Page, type Locator } from "@playwright/test";
import { AxeBuilder } from "@axe-core/playwright";

const square = (p: Page, sq: string) => p.locator(`[data-square="${sq}"]`);
const piece = (p: Page, sq: string) => square(p, sq).locator(".piece");
async function play(p: Page, ...moves: string[]) {
  for (const move of moves) {
    await square(p, move.slice(0, 2)).click();
    await square(p, move.slice(2, 4)).click();
  }
}
const midpoint = (node: Locator) =>
  node.evaluate((el) => {
    const r = el.getBoundingClientRect();
    return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
  });

test.beforeEach(async ({ page }) => {
  await page.goto("/#repertoire");
  await expect(square(page, "e2")).toBeVisible();
});
test("keyboard stays in bounds, announces illegal squares, check and castling", async ({ page }) => {
  await square(page, "h1").focus();
  await page.keyboard.press("ArrowRight");
  await page.keyboard.press("ArrowDown");
  await expect(square(page, "h1")).toBeFocused();
  await square(page, "e2").focus();
  await page.keyboard.press("Enter");
  await expect(page.locator(".board-message")).toContainText("e4");
  for (let n = 0; n < 3; n++) await page.keyboard.press("ArrowUp");
  await page.keyboard.press("Space");
  await expect(page.locator(".board-message")).toContainText("Illegal move");
  await expect(square(page, "e5")).toHaveClass(/illegal/);
  await expect(piece(page, "e2")).toBeVisible();
  await page.keyboard.press("ArrowDown");
  await page.keyboard.press("Enter");
  await expect(square(page, "e4")).toBeFocused();
  await play(page, "d7d5", "f1b5");
  await expect(square(page, "e8")).toHaveAccessibleName(/check/);
  await expect(page.locator(".check .board-badge")).toHaveText("!");
  await play(page, "b8c6", "g1f3", "g8f6", "e1g1");
  await expect(page.locator(".cell.check")).toHaveCount(0);
  await expect(square(page, "g1")).toHaveAccessibleName(/white king/);
  await expect(square(page, "f1")).toHaveAccessibleName(/white rook/);
});

test("mouse capture cancels off board, then moves once and marks en passant", async ({ page }) => {
  const start = await midpoint(square(page, "e2"));
  await page.mouse.move(start.x, start.y);
  await page.mouse.down();
  await page.mouse.move(4, start.y, { steps: 4 });
  await expect(page.locator("[data-drag]")).toHaveCount(1);
  await page.mouse.up();
  await expect(page.locator(".chosen, [data-drag]")).toHaveCount(0);
  await expect(piece(page, "e2")).toBeVisible();
  await square(page, "e2").dragTo(square(page, "e4"));
  await expect(square(page, "e4")).toHaveAccessibleName(/white pawn/);
  await play(page, "a7a6", "e4e5", "d7d5");
  await square(page, "e5").click();
  await expect(square(page, "d6")).toHaveClass(/capture/);
  await expect(square(page, "d6")).toHaveAccessibleName(/en passant/);
  await square(page, "d6").click();
  await expect(piece(page, "d5")).toHaveCount(0);
  await expect(piece(page, "d6")).toBeVisible();
});

for (const flipped of [false, true]) {
  test(`promotion at h8 and a1, ${flipped ? "Black" : "White"} at bottom, escape and focus`, async ({
    page,
  }) => {
    await page.setViewportSize({ width: 320, height: 568 });
    if (flipped) await page.getByRole("button", { name: "Black", exact: true }).click();
    const files = await page
      .locator(".cell .file")
      .evaluateAll((els) => els.map((el) => el.getAttribute("data-coordinate")).join(""));
    expect(files).toBe(flipped ? "hgfedcba" : "abcdefgh");
    await play(page, "h2h4", "a7a5", "h4h5", "a5a4", "h5h6", "a4a3", "h6g7", "a3b2", "g7h8");
    const dialog = page.getByRole("dialog");
    await expect(dialog).toBeVisible();
    await expect(dialog.getByRole("button")).toHaveCount(5);
    await expect(dialog.getByRole("button", { name: /queen/ })).toBeFocused();
    await page.keyboard.press("Escape");
    await expect(dialog).toHaveCount(0);
    await expect(piece(page, "g7")).toBeVisible();
    await square(page, "g7").focus();
    await page.keyboard.press("Enter");
    await page.keyboard.press(flipped ? "ArrowLeft" : "ArrowRight");
    await page.keyboard.press(flipped ? "ArrowDown" : "ArrowUp");
    await page.keyboard.press("Enter");
    const result = await new AxeBuilder({ page })
      .include(".promotion")
      .withTags(["wcag2a", "wcag2aa", "wcag21aa"])
      .analyze();
    expect(result.violations.map((v) => [v.id, v.nodes[0]?.target])).toEqual([]);
    const choice = flipped ? "queen" : "knight";
    await dialog.getByRole("button", { name: new RegExp(choice) }).click();
    await expect(square(page, "h8")).toHaveAccessibleName(new RegExp("white " + choice));
    await expect(square(page, "h8")).toBeFocused();
    await play(page, "b2a1");
    const black = flipped ? "bishop" : "rook";
    await dialog.getByRole("button", { name: new RegExp(black) }).click();
    await expect(square(page, "a1")).toHaveAccessibleName(new RegExp("black " + black));
  });
}

test.describe("phone", () => {
  test.use({ isMobile: true, hasTouch: true, viewport: { width: 390, height: 844 }, locale: "es-ES" });
  test("touch drag and cancellation, browser scroll from an empty square", async ({ page, browserName }) => {
    test.skip(browserName !== "chromium", "Chromium supplies touch movement and cancellation via CDP.");
    const client = await page.context().newCDPSession(page);
    const start = await midpoint(square(page, "e2"));
    const end = await midpoint(square(page, "e4"));
    const drag = async (from: { x: number; y: number }, to: { x: number; y: number }, cancel: boolean) => {
      await client.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [from] });
      for (let i = 1; i <= 6; i++)
        await client.send("Input.dispatchTouchEvent", {
          type: "touchMove",
          touchPoints: [{ x: from.x + ((to.x - from.x) * i) / 6, y: from.y + ((to.y - from.y) * i) / 6 }],
        });
      await client.send("Input.dispatchTouchEvent", {
        type: cancel ? "touchCancel" : "touchEnd",
        touchPoints: [],
      });
    };
    await drag(start, end, true);
    await expect(page.locator(".chosen,[data-drag]")).toHaveCount(0);
    await expect(piece(page, "e2")).toBeVisible();
    await drag(start, end, false);
    await expect(square(page, "e4")).toHaveAccessibleName(/peón blanco/);
    expect(await page.evaluate(() => scrollY)).toBe(0);
    await drag(await midpoint(square(page, "d3")), await midpoint(square(page, "d6")), false);
    await expect.poll(() => page.evaluate(() => scrollY)).toBeGreaterThan(0);
    await client.detach();
  });
  test("repeated taps do not duplicate a move, reduced motion avoids transitions", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    for (const sq of ["e2", "e2", "e2", "e4", "e4", "e7", "e5"]) await square(page, sq).tap();
    await expect(square(page, "e4")).toHaveAccessibleName(/peón blanco/);
    await expect(square(page, "e5")).toHaveAccessibleName(/peón negro/);
    await expect(page.locator(".chosen,.illegal")).toHaveCount(0);
    expect(
      await page.locator(".piece").evaluateAll((els) => els.some((el) => el.getAnimations().length > 0)),
    ).toBe(false);
  });
});

test("interaction probe while the local Stockfish worker searches", async ({ page }) => {
  // A fixed, independent start position keeps search load reproducible. This
  // worker does not evaluate any player input or display suggestions.
  const probe = await page.evaluateHandle(async () => {
    const worker = new Worker("/engine/stockfish-19-lite-single.js");
    let depth = 0;
    await new Promise<void>((resolve, reject) => {
      worker.onerror = () => reject(new Error("Stockfish failed to start"));
      worker.onmessage = (e) => {
        const line = String(e.data).trim();
        if (line === "uciok") {
          worker.postMessage("position startpos");
          worker.postMessage("go infinite");
        }
        const match = /^info depth (\d+) /.exec(line);
        if (match) {
          depth = Number(match[1]);
          if (depth >= 5) resolve();
        }
      };
      worker.postMessage("uci");
    });
    const samples: number[] = [];
    const stalls: number[] = [];
    const observer = PerformanceObserver.supportedEntryTypes.includes("longtask")
      ? new PerformanceObserver((list) => stalls.push(...list.getEntries().map((entry) => entry.duration)))
      : undefined;
    observer?.observe({ type: "longtask" });
    function watch() {
      const start = performance.now();
      requestAnimationFrame(() => samples.push(performance.now() - start));
    }
    document.addEventListener("click", watch, true);
    return () => {
      worker.terminate();
      observer?.disconnect();
      document.removeEventListener("click", watch, true);
      return { depth, stalls: observer ? stalls : null, samples };
    };
  });
  try {
    await play(page, "e2e4", "e7e5", "g1f3", "b8c6", "f1c4", "f8c5", "e1g1", "g8f6", "d2d3", "d7d6");
    await expect(square(page, "d6")).toHaveAccessibleName(/black pawn/);
    await page.evaluate(
      () =>
        new Promise<void>((resolve) => requestAnimationFrame(() => requestAnimationFrame(() => resolve()))),
    );
  } finally {
    const result = await probe.evaluate((read) => read());
    console.log("Board click to next animation frame (ms)", JSON.stringify(result));
    expect(result.samples.length).toBe(20);
    expect(result.depth).toBeGreaterThanOrEqual(5);
    await probe.dispose();
  }
});

test("rotation cancels a drag, arrow mode handles annotations without moving pieces", async ({ page }) => {
  const start = await midpoint(square(page, "e2"));
  const end = await midpoint(square(page, "e4"));
  await page.mouse.move(start.x, start.y);
  await page.mouse.down();
  await page.mouse.move(end.x, end.y, { steps: 4 });
  await expect(page.locator("[data-drag]")).toHaveCount(1);
  await page.setViewportSize({ width: 844, height: 390 });
  await expect(page.locator("[data-drag]")).toHaveCount(0);
  await page.mouse.up();
  await expect(piece(page, "e2")).toBeVisible();
  await page.setViewportSize({ width: 1180, height: 850 });
  await page.getByRole("button", { name: "Draw arrows" }).click();
  await square(page, "e2").dragTo(square(page, "e4"));
  await expect(page.getByRole("button", { name: "Remove arrow e2e4" })).toBeVisible();
  await expect(piece(page, "e2")).toBeVisible();
  await square(page, "a3").focus();
  await page.keyboard.press("Enter");
  await page.keyboard.press("ArrowUp");
  await page.keyboard.press("Enter");
  await expect(page.locator(".arrows g")).toHaveCount(2);
  await page.getByRole("button", { name: "Finish arrows" }).click();
  await expect(page.locator(".chosen")).toHaveCount(0);
});
