// Isolated loopback server and synthetic accounts. No requests against a deployed account.
import { once } from "node:events";
import { mkdirSync } from "node:fs";
import { randomUUID } from "node:crypto";
import { resolve } from "node:path";
import assert from "node:assert/strict";
import { chromium, webkit } from "playwright";
import AxeBuilder from "@axe-core/playwright";
import { createApp } from "../server/index.mjs";

const out = "output/leo/community";
mkdirSync(out, { recursive: true });
const dist = resolve(process.argv[2] ?? "dist");
for (const engine of [chromium, webkit]) {
  const server = createApp({ archiveServices: true, dist, dataDir: ":memory:" });
  server.listen(0, "127.0.0.1");
  await once(server, "listening");
  const origin = "http://127.0.0.1:" + server.address().port;
  const browser = await engine.launch();
  const mobile = engine === webkit;
  const prefix = out + "/" + engine.name();
  const errors = [];
  const capture = async (page, label) => {
    await page.evaluate(() => document.fonts.ready);
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.screenshot({ path: prefix + "-" + label + "-viewport.png", animations: "disabled" });
    await page.screenshot({ path: prefix + "-" + label + ".png", animations: "disabled", fullPage: true });
    const size = await page.evaluate(() => ({
      width: document.documentElement.scrollWidth,
      viewport: innerWidth,
      boardVisible: [...document.querySelectorAll(".chess [data-square]")].filter((cell) => {
        const box = cell.getBoundingClientRect();
        const x = box.left + box.width / 2;
        return (
          cell.contains(document.elementFromPoint(x, box.top + 3)) &&
          cell.contains(document.elementFromPoint(x, box.bottom - 3))
        );
      }).length,
      board: document.querySelector(".chess")?.getBoundingClientRect()?.width,
    }));
    assert.equal(size.width, size.viewport, label + " horizontal overflow");
    console.log(engine.name(), label, size);
    if (size.board) assert.equal(size.boardVisible, 64, label + " uncovered squares");
    const report = await new AxeBuilder({ page })
      .include(".community")
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
      .analyze();
    for (const issue of report.violations) errors.push([label, issue.id, issue.nodes.map((n) => n.target)]);
  };
  try {
    const create = async (username) => {
      const context = await browser.newContext({
        viewport: mobile ? { width: 320, height: 568 } : { width: 390, height: 844 },
        locale: "es-EC",
        colorScheme: mobile ? "dark" : "light",
        hasTouch: true,
        isMobile: true,
        reducedMotion: "reduce",
      });
      const post = async (path, data) => {
        const res = await context.request.post(origin + "/api/" + path, {
          headers: { Origin: origin, "X-Tempofoil": "1", "X-Tempofoil-Account": username },
          data,
        });
        assert.equal(res.status(), 200, path);
        return res.json();
      };
      if (username) await post("register", { username, password: "synthetic-123456!" });
      const page = await context.newPage();
      page.on("pageerror", (e) => errors.push(["page", String(e)]));
      page.setDefaultTimeout(7000);
      return { page, post };
    };
    const seed = await create("atlas");
    await seed.post("social/community/publish", {
      consent: true,
      requestId: randomUUID(),
      data: {
        format: 1,
        title: "Defensa siciliana",
        lines: [
          { color: "b", moves: ["e4", "c5", "Nf3", "d6"], annotations: [] },
          { color: "b", moves: ["e4", "c5", "c3"], annotations: [] },
        ],
      },
    });
    const { page } = await create("meridian");
    const root = origin + "/#social/community";
    const area = page.locator(".community");
    const button = (name) => area.getByRole("button", { name, exact: true });
    await page.goto(root);
    await area.locator(".community-entry").waitFor();
    await capture(page, "library");
    await area.locator("input[type=search]").fill("siciliana");
    await button("Buscar").tap();
    await area.locator(".community-entry").tap();
    await button("Favorito").tap();
    await area.getByRole("button", { name: "Favorito", pressed: true }).waitFor();
    await area.locator(".chess").waitFor();
    await capture(page, "reader");
    await button("Guardar copia privada").tap();
    await area.getByRole("status").filter({ hasText: "Copias privadas guardadas" }).waitFor();
    await page.locator('main[aria-busy="false"]').waitFor();
    await area.getByText("Denunciar este estudio").tap();
    await button("Enviar denuncia").tap();
    await button("Denunciado").waitFor();
    await page.goto(root);
    await area.getByLabel("Ver estudios").selectOption("favorites");
    await area.locator(".community-entry").waitFor();
    await page.reload();
    await button("Nuevo estudio").tap();
    await area.getByLabel("Título público").fill("Mi variante siciliana");
    await area.getByRole("checkbox").first().check();
    await area.getByRole("button", { name: /Revisar selección/ }).tap();
    const submit = button("Publicar en la comunidad");
    await submit.waitFor();
    assert.equal(await submit.isDisabled(), true);
    await capture(page, "preview");
    await area.getByRole("checkbox").check();
    await submit.tap();
    await button("Revocar acceso").waitFor();
    const url = page.url();
    const guest = (await create()).page;
    await guest.goto(url);
    await guest.getByRole("heading", { name: "Mi variante siciliana" }).waitFor();
    assert.equal(await guest.getByRole("button", { name: "Revocar acceso" }).count(), 0);
    await capture(guest, "guest");
    await guest.setViewportSize({ width: 1440, height: 900 });
    await capture(guest, "desktop");
    page.once("dialog", (dialog) => dialog.accept());
    await button("Revocar acceso").tap();
    await area.getByText(/Acceso revocado/).waitFor();
    await guest.reload();
    await guest.locator(".community [role=alert]").filter({ hasText: "revocado" }).waitFor();
    assert.deepEqual(errors, []);
    console.log(engine.name(), "verified");
  } finally {
    await browser.close();
    server.close();
    await once(server, "close");
  }
}
