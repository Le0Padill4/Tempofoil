import { expect, test, type Page } from "@playwright/test";
import type { Profile } from "../src/application/profile";

test.use({
  locale: "es-EC",
  hasTouch: true,
  isMobile: true,
  viewport: { width: 390, height: 844 },
  reducedMotion: "reduce",
});
const tap = (p: Page, name: string) => p.getByRole("button", { name, exact: true }).tap();
const saved = async (page: Page) => {
  await expect(page.locator("main")).toHaveAttribute("aria-busy", "false");
  return page.evaluate(
    () =>
      new Promise<Profile>((resolve, reject) => {
        const request = indexedDB.open("tempofoil");
        request.onerror = () => reject(request.error);
        request.onsuccess = () => {
          const result = request.result.transaction("profiles").objectStore("profiles").get("local");
          result.onsuccess = () => resolve(result.result.data);
          result.onerror = () => reject(result.error);
          request.result.close();
        };
      }),
  );
};
test("first-time reading is untimed and both Italian decisions teach their purpose before the move", async ({
  page,
}) => {
  await page.clock.install();
  await page.goto("/");
  await tap(page, "1200");
  await tap(page, "Continuar");
  await tap(page, "Empezar sin cuenta");
  const question = page.locator(".tf-instruction");
  await expect(question).toHaveText(/Solo el rey.*f7.*alfil/);
  await expect(question).not.toContainText("c4");
  await page.clock.fastForward(12000);
  await expect(page.locator(".study-clock")).toContainText("0:00");
  await page.locator("[data-square=f1]").tap();
  await page.clock.fastForward(2500);
  await expect(page.locator(".study-clock")).toContainText("0:02");
  await page.locator("[data-square=c4]").tap();
  await expect(question).toContainText("c4–d5–e6–f7");
  await tap(page, "Continuar");
  await expect(question).toContainText(/d4.*c5/);
  await expect(question).not.toContainText("c3");
  await expect(page.getByRole("button", { name: "Ver pista" })).toBeInViewport({ ratio: 1 });
  expect((await saved(page)).study.history[0]?.activeSeconds).toBeLessThan(5);
});
test("skipping all five decisions gives no award and keeps the ended checkpoint", async ({ page }) => {
  await page.clock.install();
  await page.goto("/#today");
  await expect(page.locator(".count")).toHaveText("1 / 5");
  await page.clock.fastForward(2500);
  for (let index = 0; index < 5; index++) await tap(page, "Saltar");
  const result = page.locator(".tf-finish");
  await expect(result).toBeVisible();
  const profile = await saved(page);
  expect(profile.session?.index).toBe(5);
  expect(profile.session?.items).toHaveLength(5);
  expect(profile.study.history).toHaveLength(0);
  await expect(result).not.toContainText("Sesión completada");
  await expect(result.locator(".lucide-trophy")).toHaveCount(0);
  await expect(result).toContainText("Sin intentar · 5");
  await tap(page, "Repetir sesión");
  await expect(page.locator(".count")).toHaveText("1 / 5");
  await expect(page.locator(".study-clock")).toContainText("0:00");
});
