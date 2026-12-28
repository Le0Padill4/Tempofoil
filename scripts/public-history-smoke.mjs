// Opt in to the public archive only. Keep the context ephemeral and report counts only.
import { chromium, expect } from "@playwright/test";
import { strict as assert } from "node:assert";
const url = process.argv[2] ?? "http://127.0.0.1:4173";
assert.equal(new URL(url).hostname, "127.0.0.1");
assert.equal(process.env.PUBLIC_SMOKE, "1");
const browser = await chromium.launch();
try {
  const page = await browser.newPage({
    locale: "es-EC",
    viewport: { width: 390, height: 844 },
    hasTouch: true,
    isMobile: true,
  });
  page.setDefaultTimeout(10000);
  const start = Date.now();
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.name));
  await page.goto(url);
  const button = (name) => page.getByRole("button", { name, exact: true }).first();
  await button("1200").tap();
  await button("Continuar").tap();
  await button("Importar desde Chess.com").tap();
  await page.getByLabel("Usuario público").fill("erik");
  await button("Importar partidas").tap();
  const status = page.locator(".batch strong");
  await status.waitFor({ timeout: 100000 });
  console.log("Import", Date.now() - start, "ms");
  let last = "";
  while (Date.now() - start < 2400000) {
    const value = await status.innerText();
    if (value !== last) {
      console.log(new Date().toISOString(), value);
      last = value;
    }
    if (value.includes("completo") || value.includes("no disponible")) break;
    await page.waitForTimeout(1500);
  }
  await expect(status).toContainText("Análisis completo");
  await expect(page.locator("main")).toHaveAttribute("aria-busy", "false", { timeout: 65000 });
  const inspect = () =>
    page.evaluate(async () => {
      const db = await new Promise((ok, fail) => {
        const req = indexedDB.open("tempofoil");
        req.onsuccess = () => ok(req.result);
        req.onerror = fail;
      });
      const entry = await new Promise((ok, fail) => {
        const tx = db.transaction("profiles");
        const req = tx.objectStore("profiles").get("local");
        req.onsuccess = () => ok(req.result);
        req.onerror = fail;
      });
      db.close();
      const data = entry.data;
      const games = data.games;
      return {
        games: games.length,
        eligible: games.filter((g) => g.result !== "*" && g.provider === "chess.com").length,
        unique: new Set(games.map((g) => g.id)).size,
        reviewed: games.filter((g) => data.analyses[g.id]?.moves.length === g.moves.length).length,
        plies: games.reduce((n, g) => n + g.moves.length, 0),
        classifications: Object.values(data.analyses)
          .flatMap((a) => a.moves)
          .filter((m) => m.classification).length,
        level: data.elo,
        scheduled: Object.keys(data.study.memory).length,
        points: data.study.history.length,
      };
    });
  const results = await inspect();
  console.log("Review", results, "ms", Date.now() - start);
  assert.equal(results.games, 100);
  assert.equal(results.reviewed, 100);
  assert.equal(results.unique, 100);
  assert.equal(results.eligible, 100);
  assert.equal(results.points, 0);
  assert.equal(results.level, 1200);
  await page.reload();
  await expect(status).toContainText("Análisis completo", { timeout: 120000 });
  assert.deepEqual(await inspect(), results);
  await page.getByRole("link", { name: "Ver mi informe" }).tap();
  await page.locator(".tf-family").first().waitFor({ timeout: 60000 });
  console.log("Reopen + insights OK", Date.now() - start, "ms", errors);
  assert.equal(errors.length, 0);
} finally {
  await browser.close();
}
