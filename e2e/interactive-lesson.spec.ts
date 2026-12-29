import { test, expect, type Page, chromium, webkit } from "@playwright/test";
test.use({ locale: "es-EC" });
const italian = "f21db3f039822f3d";
async function attempts(page: Page) {
  await expect(page.locator("main")).toHaveAttribute("aria-busy", "false");
  return page.evaluate(async () => {
    const db = await new Promise<IDBDatabase>((r) => {
      const req = indexedDB.open("tempofoil");
      req.onsuccess = () => r(req.result);
    });
    try {
      const get = db.transaction("profiles").objectStore("profiles").get("local");
      return await new Promise<{ correct: boolean; assisted: boolean; xp: number }[]>((r) => {
        get.onsuccess = () => r(get.result.data.study.history);
      });
    } finally {
      db.close();
    }
  });
}
for (const engine of [chromium, webkit]) {
  test(
    engine.name() + " · aprende, ensaya, anima y retoma la Italiana sin duplicar decisiones",
    async ({ baseURL }) => {
      test.slow();
      const browser = await engine.launch();
      try {
        const p = await browser.newPage({
          baseURL,
          locale: "es-EC",
          viewport: { width: 390, height: 844 },
          isMobile: true,
          hasTouch: true,
        });
        const errors: string[] = [];
        p.on("pageerror", (e) => errors.push(e.message));
        const btn = (name: string) => p.getByRole("button", { name, exact: true });
        const at = (n: number) => expect(p.locator(".ds")).toHaveAttribute("data-ply", String(n));
        const play = async (code: string) => {
          for (const s of [code.slice(0, 2), code.slice(2)])
            await p.locator('[data-square="' + s + '"]').tap();
        };
        await p.goto("/#openings");
        await p.locator('[data-course="' + italian + '"]').tap();
        await at(0);
        await p.getByText("Entender la apertura", { exact: true }).tap();
        await expect(p.locator(".ds-intro p").first()).toBeVisible();
        await p.getByText("Entender la apertura", { exact: true }).tap();
        await play("e2e4");
        await expect(p.locator(".ds-status")).toContainText("Correcto");
        await p.waitForTimeout(2300);
        await at(0);
        await expect(p.locator('[data-square="e4"]')).toHaveAccessibleName(/peón blanco/);
        for (let n = 1; n <= 6; n++) {
          await btn("Siguiente").tap();
          await at(n);
        }
        expect(await attempts(p)).toHaveLength(0);
        await btn("Practicar aquí").tap();
        await expect(p.locator(".ds-why")).toContainText("recaptura con un peón");
        await play("a2a3");
        await expect(p.locator(".ds-feedback")).toBeVisible();
        await btn("Pista").tap();
        await expect(p.locator(".ds-why")).not.toContainText("c3");
        await p.reload();
        await at(6);
        await play("c2c3");
        await expect(p.locator(".ds-why")).toContainText("al alfil de c5");
        await btn("¿Por qué?").tap();
        await btn("Análisis profundo").tap();
        await btn("Ver el plan").tap();
        await expect(p.locator(".ds-plan .ds-status")).toContainText("4.c3");
        await btn("Pausa").tap();
        for (const san of ["Cf6", "d4", "exd4", "cxd4"]) {
          await btn("Paso siguiente").tap();
          await expect(p.locator(".ds-plan .ds-status")).toContainText(san);
        }
        await expect(p.locator(".ds-plan")).toContainText("Ab4+");
        await expect(p.locator(".ds-board .arrows line").first()).toBeAttached();
        await btn("Volver a mi posición").tap();
        await at(6);
        expect(await attempts(p)).toEqual([expect.objectContaining({ correct: false, xp: 0 })]);
        await btn("Volver a mi posición").tap();
        await btn("Variantes").tap();
        await p.locator(".study-branches input").fill("7.Nc3");
        await p.locator('.study-branches a[href*="6458189588409210"]').first().tap();
        await p.getByRole("link", { name: "Volver a mi lección" }).tap();
        await at(6);
        await btn("Volver a mi posición").tap();
        await p.goto("/#openings");
        await p.locator(".shelf-start").tap();
        await p.reload();
        await at(6);
        await expect(btn("Aprender")).toHaveAttribute("aria-pressed", "true");
        await expect(btn("Reproducción automática")).toBeVisible();
        await btn("Medio juego").tap();
        await at(12);
        await expect(p.locator(".ds .arrows line,.ds .score-meter")).toHaveCount(0);
        for (let i = 0; i < 3; i++) await btn("Pista").tap();
        await btn("Solución").tap();
        await expect(p.getByText("Tu siguiente objetivo", { exact: true })).toBeVisible();
        await p.getByRole("link", { name: "Repasar", exact: true }).tap();
        await expect(p.locator(".chess")).toBeVisible();
        expect(errors).toEqual([]);
      } finally {
        await browser.close();
      }
    },
  );
}
test("Explorar una Española no cambia la decisión original", async ({ page }) => {
  await page.goto("/#study/" + italian + "/w/at-4");
  const btn = (name: string) => page.getByRole("button", { name, exact: true });
  await btn("Practicar aquí").click();
  for (const sq of ["f1", "b5"]) await page.locator('[data-square="' + sq + '"]').click();
  await btn("Explorar alternativa").click();
  await expect(page.locator(".ds-plan .ds-status")).toContainText("Ab5");
  await btn("Volver a mi posición").click();
  await expect(page.locator(".ds-feedback")).toContainText(/española/i);
  await btn("Reintentar").click();
  await expect(page.locator(".ds")).toHaveAttribute("data-ply", "4");
  expect(await page.locator(".ds").ariaSnapshot()).not.toMatch(/Ac4|Bc4|Stockfish/);
});

test("Una escritura interrumpida recupera la posición y una sola calificación", async ({ page }) => {
  const btn = (name: string) => page.getByRole("button", { name, exact: true });
  const check = async (n: number) => {
    await expect(page.locator(".ds")).toHaveAttribute("data-ply", String(n));
    await expect(page.locator("main")).toHaveAttribute("aria-busy", "false");
  };
  const abortNextSave = () =>
    page.evaluate(() => {
      const put = IDBObjectStore.prototype.put;
      IDBObjectStore.prototype.put = function (value, key) {
        if (this.name === "profiles" && value.data?.deepStudy) {
          IDBObjectStore.prototype.put = put;
          this.transaction.abort();
        }
        return put.call(this, value, key);
      };
    });
  await page.goto("/#study/" + italian + "/w/at-3");
  await check(3);
  await abortNextSave();
  await btn("Siguiente").click();
  await check(4);
  await page.reload();
  await check(4);
  await btn("Practicar aquí").click();
  await expect(page.locator(".ds")).toHaveAttribute("data-mode", "recall");
  await check(4);
  await abortNextSave();
  for (const sq of ["f1", "b5"]) await page.locator('[data-square="' + sq + '"]').click();
  await expect(page.locator(".ds-feedback")).toBeVisible();
  await check(4);
  for (let i = 0; i < 2; i++) {
    await page.reload();
    await check(4);
    await expect(page.locator(".ds-feedback")).toBeVisible();
    expect(await attempts(page)).toEqual([expect.objectContaining({ correct: false, xp: 0 })]);
  }
});
