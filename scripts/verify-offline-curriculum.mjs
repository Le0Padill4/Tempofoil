import assert from "node:assert/strict";
import { once } from "node:events";
import { resolve } from "node:path";
import { chromium, webkit, expect } from "@playwright/test";
import { createApp } from "../server/index.mjs";
import manifest from "../src/infrastructure/study-manifest.json" with { type: "json" };

const server = createApp({ dist: resolve(process.argv[2] || "dist"), dataDir: ":memory:" });
server.listen(0, "127.0.0.1");
await once(server, "listening");
const baseURL = "http://127.0.0.1:" + server.address().port;
const size = manifest.packs.length;
try {
  for (const type of [chromium, webkit]) {
    const browser = await type.launch();
    try {
      const p = await browser.newPage({
        baseURL,
        locale: "es-EC",
        isMobile: true,
        hasTouch: true,
        viewport: { width: 390, height: 844 },
      });
      const btn = (name) => p.getByRole("button", { name, exact: true });
      const ready = p.locator("main strong").filter({ hasText: size + " / " + size });
      let requests = 0;
      const errors = [];
      p.on("request", (r) => {
        if (new URL(r.url()).pathname.startsWith("/study/")) requests++;
      });
      p.on("pageerror", (e) => errors.push(e.message));
      await p.goto("/#packages");
      await p.waitForFunction(() => !!navigator.serviceWorker.controller);
      await btn("Descargar y verificar").tap();
      await expect(ready).toBeVisible({ timeout: 90000 });
      assert.equal(requests, size);
      await p.context().setOffline(true);
      await p.reload();
      await expect(ready).toBeVisible({ timeout: 30000 });
      for (const [id, color] of [
        [manifest.packs[0].lines[0], "w"],
        ["f21db3f039822f3d", "b"],
        [manifest.packs.at(-1).lines.at(-1), "w"],
      ]) {
        await p.goto("/#study/" + id + "/" + color);
        await expect(p.locator(".ds [data-square]")).toHaveCount(64);
        await expect(p.locator(".ds")).toHaveAttribute("data-ply", color === "w" ? "0" : "1");
        await expect(p.locator(".ds-status")).toContainText("Tu turno");
        await p.goto("/#openings");
        await expect(p.locator(".atl-search")).toBeVisible();
      }
      assert.equal(requests, size);
      assert.deepEqual(errors, []);
      console.log(type.name(), size, "verified downloads and three offline lesson openings, both colors");
    } finally {
      await browser.close();
    }
  }
} finally {
  server.close();
}
