// Run after npm run build. All accounts and actions are confined to this in-memory server.
import { once } from "node:events";
import { mkdir } from "node:fs/promises";
import { resolve } from "node:path";
import assert from "node:assert/strict";
import { AxeBuilder } from "@axe-core/playwright";
import { chromium, webkit } from "playwright";
import { createApp } from "../server/index.mjs";

const out = "output/leo/relations";
await mkdir(out, { recursive: true });
const server = createApp({
  archiveServices: true,
  dataDir: ":memory:",
  dist: resolve(process.env.VISUAL_DIST || "dist"),
});
server.listen(0, "127.0.0.1");
await once(server, "listening");
const origin = "http://127.0.0.1:" + server.address().port;
const sizes = [
  [320, 568],
  [375, 667],
  [390, 844],
  [393, 852],
  [430, 932],
  [844, 390],
  [768, 1024],
  [1024, 768],
  [1440, 900],
  [1920, 1080],
];
const errors = [];
try {
  for (const browserType of [chromium, webkit]) {
    const engine = browserType.name();
    const browser = await browserType.launch();
    try {
      async function session(name, locale, theme) {
        const context = await browser.newContext({
          locale,
          colorScheme: theme,
          reducedMotion: "reduce",
          hasTouch: true,
          viewport: { width: 390, height: 844 },
        });
        const user = await context.request.post(origin + "/api/register", {
          headers: { origin, "X-Tempofoil": "1" },
          data: { username: name, password: "test-only-credential-18" },
        });
        assert.equal(user.status(), 200);
        const page = await context.newPage();
        page.setDefaultTimeout(5000);
        page.on("pageerror", (error) => errors.push(error.message));
        page.on("dialog", (dialog) => dialog.accept());
        await page.goto(origin + "/#settings");
        await page.locator(".palette-settings select").first().selectOption("system");
        await page.locator('html[data-theme="' + theme + '"]').waitFor();
        await page.goto(origin + "/#social/friends");
        await page.locator(".friend-editor summary").waitFor();
        return page;
      }
      const me = await session("olive_" + engine, "es-EC", "dark");
      const peer = await session("cobalt_" + engine, "en-US", "light");
      const button = (page, name) => page.getByRole("button", { name, exact: true }).tap();
      const ready = async (page) => await page.locator('.friend-directory[aria-busy="false"]').waitFor();
      const sample = async (page, when) => {
        await ready(page);
        for (const [width, height] of sizes) {
          await page.setViewportSize({ width, height });
          await page.evaluate(() => window.scrollTo(0, 0));
          assert.equal(
            await page.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1),
            false,
            engine + " " + when + " " + width,
          );
          if (width === 390 || width === 1440)
            await page.screenshot({
              path: out + "/" + engine + "-" + when + "-" + width + ".png",
              fullPage: true,
            });
        }
        await page.setViewportSize({ width: 390, height: 844 });
        if (engine === "chromium") {
          const { violations } = await new AxeBuilder({ page })
            .include(".tf-social")
            .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
            .analyze();
          errors.push(...violations.map((v) => [v.id, v.nodes.map((n) => n.target)]));
        }
      };
      await peer.locator(".friend-editor summary").tap();
      await peer.getByLabel("Display name").fill("Torre Azul");
      await button(peer, "Rook");
      await peer.getByLabel(/Appear in search/).check();
      await sample(peer, "profile");
      await button(peer, "Save profile");
      await peer.getByText("Profile saved.").waitFor();
      await me.locator("#friend-search").fill("cobalt_" + engine);
      await me.locator("#friend-search").press("Enter");
      await button(me, "Enviar solicitud");
      await me.getByText("Cancelar solicitud").waitFor();
      await button(peer, "Refresh");
      await button(peer, "Accept");
      await peer.getByText(/My friends/).waitFor();
      await me.reload();
      await me.getByText(/Mis amigos/).waitFor();
      await me.locator(".friend-directory li summary").tap();
      await sample(me, "friends");
      await button(me, "Reportar");
      await me.getByText("Reporte registrado para revisión.").waitFor();
      await button(me, "Bloquear");
      await me.getByText("Usuarios bloqueados").waitFor();
      await button(peer, "Refresh");
      await ready(peer);
      assert.equal(await peer.locator(".friend-directory li").count(), 0);
      await button(me, "Desbloquear");
      await ready(me);
      assert.equal(await me.locator(".friend-directory li").count(), 0);
      console.log(
        engine,
        "profile, search, request, acceptance, persistence, report, block, unblock, 20 layouts OK",
      );
    } finally {
      await browser.close();
    }
  }
  assert.deepEqual(errors, []);
} finally {
  server.close();
  await once(server, "close");
}
