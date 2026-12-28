import { expect, test, type Page } from "@playwright/test";
import { randomUUID } from "node:crypto";
import { readFile } from "node:fs/promises";
const click = (p: Page, name: string) => p.getByRole("button", { name, exact: true }).click();

test("merge an offline preference with another device's study without duplicate XP, then revoke sessions", async ({
  page,
  browser,
}) => {
  const username = "merge_" + randomUUID().slice(0, 8),
    password = randomUUID();
  const other = await browser.newPage({ locale: "en-US", baseURL: test.info().project.use.baseURL });
  async function login(p: Page, register: boolean) {
    p.on("dialog", (d) => d.accept());
    await p.goto("/#settings");
    if (register) await click(p, "Register");
    await p.getByLabel("Tempofoil username").fill(username);
    await p.getByLabel("Tempofoil password").fill(password);
    await click(p, register ? "Create account" : "Sign in");
    await expect(p.getByText("@" + username, { exact: false })).toBeVisible();
  }
  try {
    await page.goto("/#today");
    for (const square of ["f1", "c4"]) await page.locator(`[data-square="${square}"]`).click();
    await expect(page.getByText(/Bc4 · Correct/)).toBeVisible();
    await expect(page.locator("main")).toHaveAttribute("aria-busy", "false");
    await login(page, true);
    await click(page, "Upload");
    await expect(page.getByText("Uploaded", { exact: true })).toBeVisible();
    await login(other, false);
    await other.context().setOffline(true);
    await other.getByLabel("Estimated Elo").fill("1490");
    await expect(other.locator("main")).toHaveAttribute("aria-busy", "false");
    await other.getByText("Combine device and server").click();
    const merge = other.getByRole("button", { name: "Combine changes", exact: true });
    await expect(merge).toBeDisabled();
    await other.context().setOffline(false);
    await expect(merge).toBeEnabled();
    for (const revision of [2, 3]) {
      const sent = other.waitForRequest(
        (req) => req.method() === "PATCH" && req.url().endsWith("/api/account"),
      );
      await merge.click();
      await expect(other.getByText(`@${username} · Revision ${revision}`)).toBeVisible();
      const payload = (await sent).postDataJSON();
      expect(payload.revision).toBe(revision - 1);
      if (revision === 3)
        expect(payload.patch).toMatchObject({
          set: {},
          unset: [],
          memory: {},
          append: [],
          analyses: {},
          bookmarks: {},
        });
    }
    const file = other.waitForEvent("download");
    await click(other, "Export server copy");
    const profile = JSON.parse(await readFile(await (await file).path(), "utf8"));
    expect(profile.elo).toBe(1490);
    expect(profile.study.history).toHaveLength(1);
    expect(profile.study.history[0].xp).toBe(10);
    expect(profile.study.history[0].decision.completed).toBeGreaterThan(0);
    expect(Object.keys(profile.study.memory)).toHaveLength(1);
    await click(other, "Sign out other devices");
    await expect(other.getByText("Other sessions closed · 1")).toBeVisible();
    await page.reload();
    await expect(page.getByRole("button", { name: "Register", exact: true })).toBeVisible();
    await other.reload();
    await expect(other.getByLabel("Estimated Elo")).toHaveValue("1490");
    await expect(other.getByText("@" + username, { exact: false })).toBeVisible();
  } finally {
    await other.close();
  }
});
