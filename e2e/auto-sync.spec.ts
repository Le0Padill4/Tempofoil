import { expect, test, type Page } from "@playwright/test";
import { randomUUID } from "node:crypto";
const click = (page: Page, name: string) => page.getByRole("button", { name, exact: true }).click();
const synced = (page: Page) => expect(page.locator('[data-sync="synced"]')).toBeVisible({ timeout: 15000 });
test("opt-in sync survives offline reload, converges independent edits, pauses conflicts and disables after logout", async ({
  page,
  browser,
}) => {
  test.setTimeout(90000);
  const username = "auto_" + randomUUID().slice(0, 7),
    password = randomUUID();
  const other = await browser.newPage({ locale: "en-US", baseURL: test.info().project.use.baseURL });
  async function enable(p: Page, create: boolean) {
    p.on("dialog", (d) => d.accept());
    await p.goto("/#settings");
    if (create) await click(p, "Register");
    await p.getByLabel("Tempofoil username").fill(username);
    await p.getByLabel("Tempofoil password").fill(password);
    await click(p, create ? "Create account" : "Sign in");
    await expect(p.locator('[data-sync="off"]')).toBeVisible();
    await click(p, "Enable automatic sync");
    await synced(p);
  }
  try {
    await enable(page, true);
    await enable(other, false);
    await page.context().setOffline(true);
    await page.getByLabel("Estimated Elo").fill("1510");
    await expect(page.locator("main")).toHaveAttribute("aria-busy", "false");
    await expect(page.locator('[data-sync="offline"]')).toBeVisible();
    await page.evaluate(() => navigator.serviceWorker.ready.then(() => true));
    await page.reload();
    await expect(page.getByLabel("Estimated Elo")).toHaveValue("1510");
    await expect(page.locator('[data-sync="offline"]')).toBeVisible();
    const updated = other.waitForResponse(
      (r) => r.url().endsWith("/api/account") && r.request().method() === "PATCH" && r.ok(),
    );
    await other.getByLabel("Preferred time control").selectOption("blitz");
    await updated;
    await synced(other);
    await page.context().setOffline(false);
    await synced(page);
    await expect(page.getByLabel("Preferred time control")).toHaveValue("blitz");
    await click(other, "Sync now");
    await expect(other.getByLabel("Estimated Elo")).toHaveValue("1510", { timeout: 15000 });
    await synced(other);
    await other.context().setOffline(true);
    await other.getByLabel("Estimated Elo").fill("1570");
    await expect(other.locator('[data-sync="offline"]')).toBeVisible();
    const posted = page.waitForResponse(
      (r) => r.url().endsWith("/api/account") && r.request().method() === "PATCH" && r.ok(),
    );
    await page.getByLabel("Estimated Elo").fill("1610");
    await posted;
    await other.context().setOffline(false);
    await expect(other.locator('[data-sync="conflict"]')).toBeVisible({ timeout: 15000 });
    await expect(other.getByLabel("Estimated Elo")).toHaveValue("1570");
    await click(other, "Pause sync");
    await expect(other.locator('[data-sync="off"]')).toBeVisible();
    await click(other, "Sign out");
    await expect(other.getByRole("button", { name: "Register", exact: true })).toBeVisible();
    await other.reload();
    await expect(other.getByRole("button", { name: "Register", exact: true })).toBeVisible();
    await expect(other.getByLabel("Estimated Elo")).toHaveValue("1570");
    await expect(other.locator("[data-sync]")).toHaveCount(0);
  } finally {
    await other.close();
  }
});
test("a lost response after SQLite commit is recovered after reload without a second upload", async ({
  page,
}) => {
  const username = "drop_" + randomUUID().slice(0, 7);
  page.on("dialog", (d) => d.accept());
  await page.goto("/#settings");
  await click(page, "Register");
  await page.getByLabel("Tempofoil username").fill(username);
  await page.getByLabel("Tempofoil password").fill(randomUUID());
  await click(page, "Create account");
  await click(page, "Enable automatic sync");
  await synced(page);
  let written = 0;
  await page.route("**/api/account", async (route) => {
    if (route.request().method() !== "PATCH") return route.continue();
    const result = await route.fetch();
    expect(result.ok()).toBe(true);
    written++;
    return route.abort("connectionreset");
  });
  await page.getByLabel("Estimated Elo").fill("1620");
  await expect(page.locator('[data-sync="retry"]')).toBeVisible({ timeout: 15000 });
  await page.reload();
  await synced(page);
  await expect(page.getByLabel("Estimated Elo")).toHaveValue("1620");
  await expect(page.getByText("@" + username + " · Revision 2", { exact: true })).toBeVisible();
  expect(written).toBe(1);
});
