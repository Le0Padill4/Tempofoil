import { createServer } from "vite";
import { chromium, webkit, expect } from "@playwright/test";
const vite = await createServer({ server: { host: "127.0.0.1", port: 0, hmr: false, watch: null } });
try {
  await vite.listen();
  const url = `http://127.0.0.1:${vite.httpServer.address().port}/scripts/qa-player17/isolated.html`;
  for (const [engine, width] of [
    [chromium, 390],
    [webkit, 320],
  ]) {
    const b = await engine.launch();
    try {
      const page = await b.newPage({
        viewport: { width, height: width === 390 ? 844 : 568 },
        hasTouch: true,
        isMobile: true,
        locale: "es-EC",
      });
      page.setDefaultTimeout(5000);
      const errors = [];
      page.on("pageerror", (e) => errors.push(e.message));
      await page.goto(url);
      const btn = (name) => page.getByRole("button", { name, exact: true });
      const tap = async (s) => await btn(s).tap();
      const move = async (...s) => {
        for (const x of s) await page.locator(`[data-square=${x}]`).tap();
      };
      for (const kind of [
        "single",
        "sequence",
        "guided",
        "recall",
        "strategy",
        "choice",
        "identify",
        "endgame",
        "candidate",
        "calculate",
        "reconstruct",
        "coordinate",
        "visualize",
        "blindfold",
      ]) {
        await page.locator(`[data-kind=${kind}]`).waitFor();
        await expect(page.locator("html")).toHaveJSProperty("scrollWidth", width);
        if (kind === "single") {
          await tap("Ver pista");
          await expect(page.getByRole("status").last()).toContainText("Pista comprobada");
          await move("d2", "d4");
          await expect(page.locator(".academy-instructions")).toContainText("Otra opción");
          await tap("Reintentar");
          await tap("Guardar ejercicio");
        }
        if (kind === "guided") {
          await tap("Demostración");
          await tap("Siguiente jugada");
          await tap("Volver al ejercicio");
        }
        if (kind === "visualize") await tap("Ocultar tablero");
        if (["visualize", "blindfold"].includes(kind)) await expect(page.locator(".piece")).toHaveCount(0);
        if (["single", "reconstruct", "blindfold"].includes(kind))
          await page.screenshot({
            path: `output/qa-player17/${kind}-${engine.name()}.png`,
            fullPage: true,
          });
        if (["choice", "candidate"].includes(kind)) await tap("Azul");
        else if (kind === "coordinate") await move("d4");
        else if (kind === "reconstruct") {
          await move("d4");
          await tap("Comprobar");
        } else if (["calculate", "identify", "visualize", "blindfold"].includes(kind)) {
          await page.locator("input").fill(kind === "calculate" ? "e4 e5 Cf3" : "e4");
          await tap("Comprobar");
        } else {
          await move("e2", "e4");
          if (kind === "sequence") {
            await expect(page.locator(".academy-instructions")).toContainText("Continúa la secuencia");
            await page.reload();
            await expect(page.locator("[data-square=e5]")).toHaveAttribute("aria-label", /peón negro/);
            await move("g1", "f3");
          }
        }
        await expect(page.locator(".academy-instructions")).toContainText("Prueba verificada", {
          timeout: 3800,
        });
        await tap(kind === "blindfold" ? "Terminar" : "Continuar");
        console.log(engine.name(), kind);
      }
      await expect(page.locator("main")).toContainText("Final 14");
      await page.reload();
      await expect(page.locator("main")).toContainText("Final 14");
      await expect(errors).toEqual([]);
      const state = await page.evaluate(() => JSON.parse(localStorage.getItem("qa-player17")).sessions[0]);
      expect(state).toMatchObject({
        totalAttempts: 16,
        totalHints: 1,
        done: true,
        mastery: 76,
        dueAt: 99999999999,
        saved: ["single"],
      });
    } finally {
      await b.close();
    }
  }
} finally {
  await vite.close();
}
