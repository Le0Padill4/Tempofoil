import { expect, test, type Page } from "@playwright/test";
import type { Profile } from "../src/application/profile";

test.use({
  locale: "en-US",
  viewport: { width: 390, height: 844 },
  isMobile: true,
  hasTouch: true,
  reducedMotion: "reduce",
});

function readProfile(page: Page) {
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
}

test("Caro-Kann returns after closure, and its clock and assistance survive a second opening", async ({
  page,
  context,
}) => {
  await page.clock.install();
  await page.goto("/#openings/courses");
  await page.getByRole("button", { name: /Caro-Kann Defense/ }).tap();
  await page.getByRole("button", { name: "Practice branches", exact: true }).tap();
  await expect(page.locator(".tf-step .count")).toHaveText("1 / 7");
  await page.clock.fastForward(2200);
  await page.getByRole("button", { name: "Get a hint", exact: true }).tap();
  await expect(page.locator("main")).toHaveAttribute("aria-busy", "false");
  const original = (await readProfile(page)).drill;
  expect(original?.attempt?.hint).toBe(1);
  expect(original?.elapsed).toBeGreaterThan(0);
  await page.close();
  const active = await context.newPage();
  const button = (name: string) => active.getByRole("button", { name, exact: true });
  await active.goto("/");
  await expect(active.locator(".home14")).toBeVisible();
  await expect(active.locator(".workout")).toHaveCount(0);
  await active.clock.fastForward(90000);
  expect((await readProfile(active)).drill).toEqual(original);
  await button("Continue training").tap();
  await expect(button("Show piece")).toBeVisible();
  await expect(active.locator(".tf-step .count")).toHaveText("1 / 7");
  await active.goto("/#openings/london");
  await button("From memory").tap();
  await expect(active.locator(".tf-step .count")).toHaveText("1 / 6");
  await expect(active.locator("main")).toHaveAttribute("aria-busy", "false");
  await active.goto("/");
  await active.getByText("Change training", { exact: true }).tap();
  await active.locator(".home-options button").filter({ hasText: "1/7" }).tap();
  await expect(button("Show piece")).toBeVisible();
  await expect(active.locator(".tf-step .count")).toHaveText("1 / 7");
  await expect(active.locator("main")).toHaveAttribute("aria-busy", "false");
  const profile = await readProfile(active);
  expect(profile.session).toBeUndefined();
  expect(profile.drill?.items).toEqual(original?.items);
  expect(profile.drill?.elapsed).toBeGreaterThanOrEqual(original?.elapsed ?? 1);
  expect(profile.drill?.attempt?.hint).toBe(1);
  expect(profile.pausedDrills).toHaveLength(1);
  expect(profile.pausedDrills?.[0].items).toHaveLength(6);
  expect(profile.study.history).toHaveLength(0);
});
