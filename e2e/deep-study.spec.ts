import { expect, test, type Page, webkit } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
const id = "f21db3f039822f3d";
const route = "/#study/" + id;
const btn = (p: Page, name: string) => p.getByRole("button", { name, exact: true });
const pos = (p: Page, s: string) => p.locator('.ds [data-square="' + s + '"]');
const ply = (p: Page, n: number) => expect(p.locator(".ds")).toHaveAttribute("data-ply", String(n));
const move = async (p: Page, code: string) => {
  await pos(p, code.slice(0, 2)).tap();
  await pos(p, code.slice(2, 4)).tap();
};
test.use({
  locale: "es-EC",
  viewport: { width: 390, height: 844 },
  isMobile: true,
  hasTouch: true,
  reducedMotion: "reduce",
});
test("A · a checked Italian continuation stays playable past the official endpoint", async ({ page }) => {
  await page.goto(route + "/w/at-10");
  await ply(page, 10);
  await expect(page.locator(".ds-why")).toContainText(/alfil/i);
  await move(page, "c3d4");
  await expect(page.locator(".ds-status")).toContainText("Correcto");
  await btn(page, "Siguiente").tap();
  await ply(page, 11);
  await expect(page.locator(".ds-status")).toContainText("Ab4+");
  await expect(page.locator(".ds-why")).toContainText(/jaque/i);
  await btn(page, "Siguiente").tap();
  await ply(page, 12);
  await move(page, "c1d2");
  await expect(page.locator(".ds-status")).toContainText("Correcto");
  await btn(page, "Siguiente").tap();
  await ply(page, 13);
  await btn(page, "Siguiente").tap();
  await move(page, "b1d2");
  await expect(page.locator(".ds-status")).toContainText("Correcto");
  await btn(page, "Siguiente").tap();
  await ply(page, 15);
  await expect(page.locator(".ds-why")).toContainText("d5");
  await btn(page, "Reproducción automática").tap();
  await btn(page, "Pausa").tap();
  await page.locator(".ds-tools summary").filter({ hasText: "Comparar candidatas" }).tap();
  const candidate = page.locator(".ds-tools details[open] button").first();
  await candidate.tap();
  await expect(page.locator(".study-candidate .diagram")).toBeVisible();
  await page.reload();
  await ply(page, 15);
  await btn(page, "Posición anterior").tap();
  await ply(page, 14);
  await btn(page, "Variantes").tap();
  await page.locator(".study-branches input").fill("7.Nc3");
  await expect(page.locator(".study-branches a[href*='6458189588409210']")).toBeVisible();
});
test("B · a valid Ruy López move does not leak the Italian answer, replay or engine evaluation", async ({
  page,
}) => {
  await page.goto(route + "/w");
  await btn(page, "Practicar").tap();
  await move(page, "e2e4");
  await ply(page, 2);
  await move(page, "g1f3");
  await ply(page, 4);
  await move(page, "f1b5");
  await ply(page, 4);
  await expect(page.locator(".ds-why")).toContainText(/española/i);
  await expect(page.locator(".ds-why")).toContainText("alternativa válida");
  for (const after of [false, true]) {
    if (after) await page.reload();
    await ply(page, 4);
    await expect(page.locator(".ds")).not.toContainText(/Ac4|Bc4|error grave/i);
    expect(await page.locator(".ds").ariaSnapshot()).not.toMatch(/Ac4|Bc4|Stockfish/);
    await expect(page.locator(".ds .score-meter,.ds .arrows line,.ds .ds-list")).toHaveCount(0);
  }
  await move(page, "f1c4");
  await ply(page, 6);
  await expect(page.locator(".ds-tools")).toContainText("Mis errores");
  const clues: string[] = [];
  for (let i = 0; i < 3; i++) {
    await btn(page, "Pista").tap();
    const clue = await page.locator(".ds-why").innerText();
    expect(clues).not.toContain(clue);
    expect(clue).not.toContain("c3");
    if (i === 1) expect(clue).toContain("peón");
    if (i === 2) expect(clue).toContain("c2");
    await expect(page.locator(".ds .score-meter,.ds .arrows line")).toHaveCount(0);
    clues.push(clue);
  }
  await btn(page, "Girar tablero").tap();
  await expect(btn(page, "Girar tablero")).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator(".ds [data-square]").first()).toHaveAttribute("data-square", "h1");
  await expect(page.locator("#main")).toHaveAttribute("aria-busy", "false");
  await page.reload();
  await ply(page, 6);
  await expect(page.locator(".ds [data-square]").first()).toHaveAttribute("data-square", "h1");
  await expect(page.locator(".ds-why")).toContainText(clues[2]);
  await btn(page, "Solución").tap();
  await expect(page.locator(".ds-status")).toContainText("c3");
});
test("H · offline guest, keyboard, integrity recovery and Black automatic replies", async ({
  page,
  context,
}) => {
  const failures: string[] = [];
  page.on("pageerror", (e) => failures.push(e.message));
  const fetches: string[] = [];
  page.on("request", (req) => {
    if (req.url().includes("/study/")) fetches.push(req.url());
  });
  await page.goto("/#openings");
  await expect(page.locator(".atl-search")).toBeVisible();
  await page.waitForFunction(() => !!navigator.serviceWorker.controller);
  expect(fetches).toHaveLength(0);
  await page.goto(route + "/b");
  await ply(page, 0);
  await btn(page, "Siguiente").tap();
  await ply(page, 1);
  await expect(pos(page, "e4")).toHaveAccessibleName(/peón blanco/);
  expect(fetches).toHaveLength(1);
  await pos(page, "e7").focus();
  await page.keyboard.press("Enter");
  await pos(page, "e5").focus();
  await page.keyboard.press("Enter");
  await btn(page, "Siguiente").tap();
  await ply(page, 2);
  await btn(page, "Siguiente").tap();
  await ply(page, 3);
  await context.setOffline(true);
  await page.reload();
  await ply(page, 3);
  expect(fetches).toHaveLength(1);
  await context.setOffline(false);
  await page.evaluate(async (url) => {
    const c = await caches.open("tempofoil-study-v1");
    await c.put(url, new Response("broken"));
  }, fetches[0]);
  await page.reload();
  await ply(page, 3);
  expect(fetches).toHaveLength(2);
  await page.goto("/#packages");
  await expect(page.getByText(/1 \/ 162/)).toBeVisible();
  await page.getByRole("searchbox").fill("C54");
  await btn(page, "Descargar y verificar").tap();
  await expect(btn(page, "Descargar y verificar")).toBeVisible({ timeout: 30000 });
  await expect(page.getByRole("alert")).toHaveCount(0);
  expect(failures).toEqual([]);
});
test("Study is accessible and the full board fits the phone", async ({ page }) => {
  await page.goto(route + "/w");
  await ply(page, 0);
  const size = await page.locator(".ds .chess").boundingBox();
  expect(size?.width).toBeGreaterThan(300);
  expect((size?.height ?? 0) + (size?.y ?? 0)).toBeLessThan(760);
  for (const mode of ["Aprender", "Practicar", "Medio juego"]) {
    await btn(page, mode).tap();
    if (mode === "Medio juego") await ply(page, 12);
    const result = await new AxeBuilder({ page })
      .include(".ds")
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
      .analyze();
    expect(result.violations.map((v) => [v.id, v.nodes[0].failureSummary])).toEqual([]);
  }
});
test("WebKit · tap, blind repetition, turn switch and offline reload", async ({ baseURL }) => {
  const browser = await webkit.launch();
  try {
    const p = await browser.newPage({
      baseURL,
      locale: "es-EC",
      viewport: { width: 390, height: 844 },
      hasTouch: true,
      isMobile: true,
    });
    await p.goto(route + "/w");
    await ply(p, 0);
    await p.waitForFunction(() => !!navigator.serviceWorker.controller);
    await btn(p, "Practicar").tap();
    await move(p, "e2e4");
    await ply(p, 2);
    await p.context().setOffline(true);
    await p.reload();
    await ply(p, 2);
    await expect(p.locator(".ds .score-meter")).toHaveCount(0);
    await move(p, "g1f3");
    await ply(p, 4);
    await btn(p, "Respuestas aleatorias").tap();
    await expect(p.locator(".ds")).toHaveAttribute("data-ply", "0");
  } finally {
    await browser.close();
  }
});

test("Damiano's historical defense cannot override a verified warning in Black recall", async ({ page }) => {
  await page.goto("/#study/38bde84252f00024/b/at-3");
  await btn(page, "Ver la corrección").tap();
  await btn(page, "Practicar").tap();
  await ply(page, 1);
  await move(page, "e7e5");
  await ply(page, 3);
  await move(page, "f7f6");
  await expect(page.locator(".ds-why")).toContainText("riesgos");
  await expect(page.locator(".ds-why")).toContainText("d4");
  await expect(page.locator(".ds-why")).not.toContainText(/alternativa válida|Cc6|Nc6/);
  await move(page, "b8c6");
  await expect(page.locator(".ds-status")).toContainText("Correcto");
});

test("Middlegame solution agrees with the accepted decision when a reference avoids repeating a position", async ({
  page,
}) => {
  await page.goto("/#study/a691fb99c50f9c46/w");
  await btn(page, "Medio juego").tap();
  for (const [i, m] of ["d1e2", "b1c3", "d4f5", "f5d4"].entries()) {
    await ply(page, 10 + i * 2);
    await move(page, m);
  }
  await ply(page, 18);
  for (let i = 0; i < 3; i++) await btn(page, "Pista").tap();
  await btn(page, "Solución").tap();
  await expect(page.locator(".ds-status")).toContainText("Cf5");
  await expect(page.locator(".ds-lead")).not.toContainText("Ad2");
  await expect(page.locator(".ds-why")).toContainText("línea de referencia");
  await expect(page.locator(".ds-tools")).not.toContainText("Mis errores · 1");
  await move(page, "d4f5");
  await expect(page.locator(".ds-status")).toContainText("Correcto");
});
