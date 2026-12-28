import { randomUUID } from "node:crypto";
import { readFile } from "node:fs/promises";
import { test, expect, type Page } from "@playwright/test";

const button = (page: Page, name: string) => page.getByRole("button", { name, exact: true });
async function draft(page: Page) {
  await page.goto("/#repertoire");
  for (const square of ["e2", "e4", "c7", "c5"]) await page.locator('[data-square="' + square + '"]').click();
  await page.getByLabel("Note for this position").fill("my PRIVATE notes");
  await button(page, "Save branch").click();
  await expect(page.locator("main")).toHaveAttribute("aria-busy", "false");
  await page.goto("/#share");
  await expect(page.locator(".share-lines input")).toHaveCount(1);
  await expect(page.locator(".share-lines input")).not.toBeChecked();
  await page.locator(".share-lines input").check();
  await page.getByLabel("Public title").fill("Alapin preparation");
  await page.getByLabel("Public comment on this position").fill("Open with the king pawn");
  await button(page, "Draw arrows · 0/8").click();
  for (const square of ["e2", "e4"]) await page.locator('[data-square="' + square + '"]').click();
  await expect(button(page, "Draw arrows · 1/8")).toBeVisible();
  await page.getByRole("button", { name: "Preview · 1" }).click();
  await expect(page.getByText("Open with the king pawn", { exact: true })).toBeVisible();
  await expect(page.locator(".share-study")).not.toContainText("PRIVATE");
}
test("publish only after preview, import as a guest, version in place and revoke", async ({
  page,
  browser,
  baseURL,
}) => {
  if (!baseURL) throw Error("missing base URL");
  const registered = await page.request.post("/api/register", {
    headers: { Origin: baseURL, "X-Tempofoil": "1" },
    data: { username: "test_" + randomUUID().slice(0, 8), password: randomUUID() },
  });
  expect(registered.ok()).toBe(true);
  const writes: string[] = [];
  page.on("request", (request) => {
    if (request.url().endsWith("/api/shares") && request.method() === "POST")
      writes.push(request.postData() ?? "");
  });
  page.on("dialog", (dialog) => dialog.accept());
  await draft(page);
  expect(writes).toEqual([]);
  await button(page, "Create unlisted link").click();
  const link = page.getByLabel("Unlisted link", { exact: true });
  await expect(link).toBeVisible();
  expect(writes).toHaveLength(1);
  expect(writes[0]).not.toContain("PRIVATE");
  const url = await link.inputValue();
  const guest = await browser.newPage({
    baseURL,
    viewport: { width: 390, height: 844 },
    hasTouch: true,
    locale: "en-US",
  });
  try {
    await guest.goto(url);
    await expect(guest).toHaveURL(/#share$/);
    await expect(guest.getByText("Alapin preparation", { exact: true })).toBeVisible();
    await expect(guest.locator(".share-study")).not.toContainText("PRIVATE");
    await expect(guest.locator(".share-study textarea")).toHaveCount(0);
    await expect(guest.locator(".arrows g")).toHaveCount(1);
    await button(guest, "Import a copy").tap();
    await expect(guest.getByText("Saved lines · 1")).toBeVisible();
    await expect(guest.locator("main")).toHaveAttribute("aria-busy", "false");
    await guest.goto(url);
    await button(guest, "Import a copy").tap();
    await expect(guest.getByText("Already in your repertoire")).toBeVisible();
    await button(page, "Update content").click();
    await page.locator(".share-lines input").check();
    await page.getByLabel("Public title").fill("Version two");
    await button(page, "Preview · 1").click();
    await button(page, "Publish new version").click();
    await expect(page.locator(".share-status")).toContainText("v2");
    await guest.goto(url);
    await expect(guest.getByRole("heading", { name: "Version two" })).toBeVisible();
    await button(page, "Revoke").click();
    await expect(page.locator(".share-status")).toHaveText("Link revoked");
    await guest.goto(url);
    await expect(guest.getByRole("alert")).toContainText("revoked");
    await expect(guest).toHaveURL(/#share$/);
    await guest.reload();
    await expect(guest.locator(".share-lines")).toContainText("Alapin preparation");
  } finally {
    await guest.close();
  }
});

test("offline local PGN contains the preview and no private annotations", async ({ page }) => {
  await draft(page);
  await page.context().setOffline(true);
  const downloaded = page.waitForEvent("download");
  await button(page, "Export PGN").click();
  const file = await downloaded;
  expect(file.suggestedFilename()).toBe("tempofoil-study.pgn");
  const pgn = await readFile(await file.path(), "utf8");
  expect(pgn).toContain("Open with the king pawn");
  expect(pgn).toContain("[%cal Ge2e4]");
  expect(pgn).not.toContain("PRIVATE");
});
