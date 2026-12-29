import { test, expect } from "@playwright/test";

test.use({ viewport: { width: 390, height: 844 }, locale: "es-EC", isMobile: true, hasTouch: true });
test("restore evicted offline files and keep the profile after reconnect, rotate and relaunch", async ({
  page,
  context,
}) => {
  await page.goto("/#settings");
  await page.waitForFunction(() => !!navigator.serviceWorker.controller);
  await page.locator(".install-guide summary").tap();
  const view = page.locator(".install-guide .resources");
  await expect(view).toContainText("Lecciones y catálogo · disponible");
  const elo = page.getByLabel("Elo estimado");
  await elo.fill("1537");
  await elo.blur();
  await expect(page.locator("main")).toHaveAttribute("aria-busy", "false");
  const missing = await page.evaluate(async () => {
    const name = document.querySelector<HTMLMetaElement>('meta[name="tempofoil-version"]')?.content;
    if (!name) throw Error("inventory");
    const cache = await caches.open(name);
    return Promise.all(
      ["/offline-inventory.txt", "/licenses.txt", "/index.html"].map((p) => cache.delete(p)),
    );
  });
  expect(missing).toEqual([true, true, true]);
  await page.setViewportSize({ width: 844, height: 390 });
  await page.goto("/#home");
  await page.locator(".home-begin").waitFor();
  await page.goto("/#settings");
  await page.locator(".install-guide summary").tap();
  const button = view.getByRole("button", { name: /Restaurar lecciones/ });
  await expect(button).toBeVisible();
  await context.setOffline(true);
  await expect(button).toBeDisabled();
  await context.setOffline(false);
  await button.tap();
  await expect(view).toContainText("Lecciones y catálogo · disponible");
  await expect(view).toContainText("Stockfish 19 · sin confirmar");
  await page.setViewportSize({ width: 390, height: 844 });
  await context.setOffline(true);
  await page.reload();
  await expect(elo).toHaveValue("1537");
  await page.goto("/#openings/london");
  await expect(page.locator(".chess [data-square]")).toHaveCount(64);
});
