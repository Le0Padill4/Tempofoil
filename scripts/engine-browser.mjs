// Standalone worker/analysis coverage with the production server's CSP and restrictive MIME handling.
import { build } from "vite";
import { chromium, webkit, expect } from "@playwright/test";
import { mkdtemp, writeFile, rm, readFile } from "node:fs/promises";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { createApp } from "../server/index.mjs";
import { Chess } from "chess.js";
import { strict as assert } from "node:assert";
const dist = await mkdtemp(join(tmpdir(), "tempofoil-bench-"));
const server = createApp({ dist, dataDir: ":memory:" });
try {
  await build({
    configFile: false,
    logLevel: "error",
    build: {
      outDir: dist,
      emptyOutDir: false,
      lib: { entry: "test/engine-fixture.tsx", formats: ["es"], fileName: "fixture", cssFileName: "fixture" },
      rolldownOptions: { output: { entryFileNames: "fixture.js" } },
    },
    define: { "process.env.NODE_ENV": '"production"' },
  });
  await writeFile(
    join(dist, "index.html"),
    '<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Worker test</title><link rel="stylesheet" href="/fixture.css"><main></main><script type="module" src="/fixture.js"></script></html>',
  );
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  const url = "http://127.0.0.1:" + server.address().port;
  for (const target of [chromium, webkit]) {
    const browser = await target.launch();
    try {
      const page = await browser.newPage({
        viewport: { width: 390, height: 844 },
        isMobile: target === chromium,
        hasTouch: true,
      });
      const errors = [];
      const requests = [];
      page.on("pageerror", (err) => errors.push(err.message));
      page.on("console", (msg) => {
        if (msg.type() === "error") console.error(msg.text());
      });
      page.on("request", (r) => requests.push(r.url()));
      page.setDefaultTimeout(10000);
      const button = (name) => page.getByRole("button", { name, exact: true });
      await page.goto(url);
      await button("Analyze game").waitFor();
      assert(!requests.some((r) => r.includes("/engine/")));
      const activate = (locator) => (target === webkit ? locator.press("Enter") : locator.click());
      const start = performance.now();
      await activate(button("Analyze game"));
      await button("Retry").waitFor();
      const coldMs = performance.now() - start;
      await activate(button("Retry"));
      await expect(page.locator("output")).toHaveText("practice 3");
      await activate(page.locator(".rv-navigation > summary"));
      await activate(button("Bookmark position"));
      await expect(button("Bookmark position")).toHaveAttribute("aria-pressed", "true");
      await activate(button("Next move"));
      await expect(page.getByText("White −M1 · D12")).toBeVisible();
      await page.keyboard.press("ArrowLeft");
      await expect(button("Bookmark position")).toHaveAttribute("aria-pressed", "true");
      await activate(button("Flip board"));
      await activate(page.locator('[data-square="e2"]'));
      await activate(page.locator('[data-square="e4"]'));
      await activate(button("Evaluate line"));
      await activate(page.getByText(/Compare lines/));
      await page.locator(".rv-pvs").waitFor();
      await activate(button("Game line"));
      const download = page.waitForEvent("download");
      await activate(page.locator(".rv-sheet > summary"));
      await activate(button("Annotated PGN"));
      const pgn = await readFile(await (await download).path(), "utf8");
      const board = new Chess();
      board.loadPgn(pgn);
      assert.equal(board.history().length, 4);
      assert.equal(board.isCheckmate(), true);
      await activate(page.getByText(/^Search ·/));
      await activate(button("Deep"));
      await activate(button("Analyze again"));
      await activate(button("Pause"));
      await activate(button("Resume"));
      await activate(button("Cancel"));
      await activate(page.getByText(/^Search ·/));
      await activate(button("Quick"));
      const cached = performance.now();
      await activate(button("Analyze again"));
      await button("Analyze again").waitFor();
      const warmMs = performance.now() - cached;
      assert.deepEqual(errors, []);
      console.log(
        JSON.stringify({
          browser: target.name(),
          version: browser.version(),
          coldMs: Math.round(coldMs),
          warmMs: Math.round(warmMs),
          checks: "lazy,WASM,mate,bookmark,keys,variation,PGN,pause,resume,cancel",
        }),
      );
    } finally {
      await browser.close();
    }
  }
} finally {
  server.close();
  await rm(dist, { recursive: true, force: true });
}
