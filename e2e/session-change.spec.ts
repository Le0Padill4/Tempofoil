import { test, expect } from "@playwright/test";
import { randomUUID } from "node:crypto";
test("settings and community drop the previous account when another tab changes session", async ({
  page,
  context,
}) => {
  const id = "sync_" + randomUUID().slice(0, 8);
  const other = "new_" + randomUUID().slice(0, 8);
  const tab = await context.newPage();
  const social = await context.newPage();
  const button = (name: string) => tab.getByRole("button", { name, exact: true });
  async function register(username: string) {
    await button("Register").click();
    await tab.getByLabel("Tempofoil username").fill(username);
    await tab.getByLabel("Tempofoil password").fill(randomUUID());
    await button("Create account").click();
    await expect(button("Sign out")).toBeVisible();
  }
  await tab.goto("/#settings");
  await register(id);
  await page.goto("/#settings");
  await social.goto("/#social");
  await expect(page.locator("main")).toContainText("@" + id);
  await expect(social.locator(".tf-social>header")).toContainText("@" + id);
  await button("Sign out").click();
  await expect(page.locator("main")).not.toContainText("@" + id);
  await expect(social.getByRole("button", { name: "Sign in or register" })).toBeVisible();
  await register(other);
  await expect(social.locator(".tf-social>header")).toContainText("@" + other);
  await page.bringToFront();
  await expect(page.locator("main")).toContainText("@" + other);
  await expect(page.locator("main")).not.toContainText("@" + id);
});
