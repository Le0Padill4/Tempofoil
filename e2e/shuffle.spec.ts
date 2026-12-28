import { test, expect, type Page } from "@playwright/test";
test.use({ locale: "es-EC", hasTouch: true, isMobile: true, viewport: { width: 390, height: 844 } });
const button = (page: Page, name: string) => page.getByRole("button", { name, exact: true });
const link = (page: Page, name: string) => page.getByRole("link", { name, exact: true });
async function move(page: Page, uci: string) {
  for (const sq of [uci.slice(0, 2), uci.slice(2)]) await page.locator('[data-square="' + sq + '"]').tap();
}
async function response(page: Page) {
  await expect(page.locator(".ws-moment")).toContainText("¿Cómo respondes?");
  return page.locator(".variation-strip [aria-current]").innerText();
}
test("London shuffles Black without repeats and restores only played moves after a retry", async ({
  page,
}) => {
  await page.goto("/#openings/london");
  await link(page, "Variantes al azar").tap();
  await expect(page.locator(".variation-play")).toHaveAttribute("data-side", "w");
  const seen = new Set();
  for (let i = 0; i < 3; i++) {
    await expect(page.locator(".variation-strip")).toHaveText("Posición inicial");
    await move(page, "d2d4");
    const answer = await response(page);
    seen.add(answer);
    await expect(page.locator(".chess .arrows")).toHaveCount(0);
    await expect(page.locator(".variation-strip span")).toHaveCount(2);
    if (i === 0) {
      await move(page, "a2a3");
      await expect(page.locator(".ws-moment")).toContainText("legal");
      await expect(page.locator(".opening-correction")).not.toContainText(/Cf3|Af4/);
      await page.reload();
      await expect(page.locator(".ws-moment")).toContainText("legal");
      await expect(page.locator(".variation-strip [aria-current]")).toHaveText(answer);
      await button(page, "Pista").tap();
      await expect(page.locator(".chess .arrows")).toHaveCount(0);
      await button(page, "Ver pieza").tap();
      await button(page, "Ver destino").tap();
      await button(page, "Ver jugada").tap();
      await expect(page.locator(".opening-correction")).toContainText(/Respuesta de la línea · 2\.(Cf3|Af4)/);
      await expect(page.locator(".chess .arrows")).toHaveCount(1);
      await move(page, "g1f3");
      await expect(page.locator(".variation-stats")).toContainText("1/2");
      await expect(page.locator(".variation-strip span")).toHaveCount(4);
    }
    await button(page, "Otra ronda").tap();
    if (i === 0) {
      await expect(page.locator(".variation-stats")).toContainText("Repasa tu error");
      expect(await response(page)).toBe(answer);
      await expect(page.locator(".variation-strip span")).toHaveCount(2);
      await expect(page.locator(".chess .arrows,.opening-correction")).toHaveCount(0);
      await expect(page.locator(".ws-guide")).not.toContainText(/Cf3|Af4/);
      await move(page, "g1f3");
      await expect(page.locator(".ws-moment")).toContainText("Repaso completado");
      await button(page, "Continuar").tap();
    }
  }
  expect(seen).toEqual(new Set(["1…d5", "1…Cf6", "1…g6"]));
  await link(page, "Jugar con negras").tap();
  await expect(page.locator(".score-meter")).toHaveAttribute("data-orientation", "b");
  expect(await response(page)).toBe("1.d4");
});
test("As Black, the first move and the different Caro-Kann branches are automatic", async ({ page }) => {
  await page.goto("/#openings/black/5d2a5d448cc921a3");
  await link(page, "Variantes al azar").tap();
  const seen = new Set();
  for (let i = 0; i < 3; i++) {
    expect(await response(page)).toBe("1.e4");
    await move(page, "c7c6");
    seen.add(await response(page));
    await expect(page.locator(".chess .arrows")).toHaveCount(0);
    await button(page, "Otra ronda").tap();
  }
  expect(seen.size).toBe(3);
});
test("Finishing a variation offline reveals the played line, then starts a fresh round", async ({
  page,
  context,
}) => {
  await page.goto("/#openings/london");
  await page.waitForFunction(() => navigator.serviceWorker.controller);
  await context.setOffline(true);
  await link(page, "Variantes al azar").tap();
  for (let i = 0; i < 3; i++) {
    await move(page, "d2d4");
    if ((await response(page)) === "1…d5") break;
    await button(page, "Otra ronda").tap();
  }
  await move(page, "c1f4");
  expect(await response(page)).toBe("2…c5");
  await move(page, "d4c5");
  await expect(page.locator(".ws-moment")).toContainText("Ronda completada");
  await expect(page.locator(".variation-stats")).toContainText("3/3");
  await button(page, "Jugada anterior").tap();
  await expect(page.locator(".variation-review")).toContainText("2…c5");
  await page.reload();
  await expect(page.locator(".variation-stats")).toContainText("3/3");
  await button(page, "Otra ronda").tap();
  await expect(page.locator(".variation-strip")).toHaveText("Posición inicial");
  await expect(page.locator(".variation-review")).toHaveCount(0);
});

test("Practice hub keeps the selected side and filter and offers extra replies for a narrow opening", async ({
  page,
}) => {
  await page.goto("/#practice");
  await button(page, "Variantes al azar").tap();
  await button(page, "Negras").tap();
  await page.getByLabel("Buscar curso").fill("Duras");
  await expect(page.locator(".ws-shelf a").first()).toContainText("Gambito Duras");
  await page.locator(".ws-shelf a").first().tap();
  expect(await response(page)).toBe("1.e4");
  await move(page, "e7e5");
  await response(page);
  await expect(page.locator(".ws-moment")).toContainText("Stockfish");
  await page.goBack();
  await expect(page.getByLabel("Buscar curso")).toHaveValue("Duras");
  await expect(button(page, "Negras")).toHaveAttribute("aria-pressed", "true");
});

test("Caro-Kann mistake persists across sessions and disappears after blind recall", async ({ page }) => {
  await page.goto("/#openings/shuffle/b:5d2a5d448cc921a3");
  expect(await response(page)).toBe("1.e4");
  await move(page, "e7e5");
  const fix = page.locator(".opening-correction");
  await expect(fix).toContainText("1…e5");
  for (const name of ["Pista", "Ver pieza", "Ver destino", "Ver jugada"]) await button(page, name).tap();
  await expect(fix).toContainText("Respuesta de la línea · 1…c6");
  await expect(fix.locator(".engine-reply")).toContainText("Stockfish");
  await move(page, "c7c6");
  await response(page);
  await page.goto("/#practice");
  await page.reload();
  await button(page, "Repasar errores de apertura · 1").tap();
  await expect(page.locator(".chess .arrows,.opening-correction")).toHaveCount(0);
  await expect(page.locator(".tf-response")).not.toContainText("c6");
  await expect(page.locator('[data-square="e4"]')).toHaveAccessibleName(/peón blanco/);
  await move(page, "c7c6");
  await expect(page.locator(".tf-cue")).toContainText("Correcto");
  await button(page, "Terminar").tap();
  await page.goto("/#practice");
  await expect(page.getByRole("heading", { name: /Repasos pendientes/ })).toBeVisible();
  await expect(page.getByRole("button", { name: /Repasar errores de apertura/ })).toHaveCount(0);
});

test("Offline London review from the initial board survives hints and a failed review", async ({
  page,
  context,
}) => {
  await page.goto("/#openings/london");
  await page.waitForFunction(() => navigator.serviceWorker.controller);
  await context.setOffline(true);
  await link(page, "Variantes al azar").tap();
  await move(page, "b2b4");
  for (const name of ["Pista", "Ver pieza", "Ver destino", "Ver jugada"]) await button(page, name).tap();
  await expect(page.locator(".opening-correction")).toContainText("1.d4");
  await expect(page.locator(".opening-correction")).toContainText(/polaca/i);
  await move(page, "d2d4");
  await response(page);
  await button(page, "Otra ronda").tap();
  await expect(page.locator(".variation-stats")).toContainText("Repasa tu error");
  await expect(page.locator(".variation-strip")).toContainText("Posición inicial");
  await move(page, "e2e4");
  await move(page, "d2d4");
  await button(page, "Continuar").tap();
  await expect(page.locator(".variation-stats")).toContainText("Variantes al azar");
  await button(page, "Otra ronda").tap();
  await page.reload();
  await expect(page.locator(".variation-stats")).toContainText("Repasa tu error");
  await button(page, "Pista").tap();
  await move(page, "d2d4");
  await button(page, "Continuar").tap();
  await button(page, "Otra ronda").tap();
  await expect(page.locator(".variation-stats")).toContainText("Repasa tu error");
  await move(page, "d2d4");
  await button(page, "Continuar").tap();
  await button(page, "Otra ronda").tap();
  await expect(page.locator(".variation-stats")).toContainText("Variantes al azar");
});

test("Interrupted IndexedDB write restores exactly one miss from the active round", async ({ page }) => {
  await page.goto("/#openings/shuffle/b:5d2a5d448cc921a3");
  expect(await response(page)).toBe("1.e4");
  await expect(page.locator("main")).toHaveAttribute("aria-busy", "false");
  // Simulate an interrupted save in this isolated browser context.
  await page.evaluate(() => {
    const put = IDBObjectStore.prototype.put;
    IDBObjectStore.prototype.put = function (value, key) {
      if (this.name === "profiles" && value.data?.study?.history?.at(-1)?.correct === false)
        this.transaction.abort();
      return put.call(this, value, key);
    };
  });
  await move(page, "e7e5");
  await expect(page.locator(".opening-correction")).toBeVisible();
  await page.reload();
  await expect(page.locator(".opening-correction")).toBeVisible();
  await expect(page.locator("main")).toHaveAttribute("aria-busy", "false");
  await page.reload();
  await expect(page.locator(".opening-correction")).toBeVisible();
  await expect(page.locator("main")).toHaveAttribute("aria-busy", "false");
  const count = await page.evaluate(async () => {
    const db = await new Promise<IDBDatabase>((ok) => {
      const r = indexedDB.open("tempofoil");
      r.onsuccess = () => ok(r.result);
    });
    const r = db.transaction("profiles").objectStore("profiles").get("local");
    const n = await new Promise<number>((ok) => {
      r.onsuccess = () => ok(r.result?.data.study.history.length);
    });
    db.close();
    return n;
  });
  expect(count).toBe(1);
  await button(page, "Otra ronda").tap();
  await expect(page.locator(".variation-stats")).toContainText("Repasa tu error");
  expect(await response(page)).toBe("1.e4");
});
