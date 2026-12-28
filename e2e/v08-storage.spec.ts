import { test, expect } from "@playwright/test";
test("a failed IndexedDB write keeps the local move and blocks updates until a successful retry", async ({
  page,
}) => {
  await page.goto("/#today");
  await expect(page.locator(".chess")).toBeVisible();
  await page.evaluate(() => {
    const original = IDBObjectStore.prototype.put;
    IDBObjectStore.prototype.put = function (value, key) {
      if (this.name === "profiles") {
        IDBObjectStore.prototype.put = original;
        throw new DOMException("Test quota", "QuotaExceededError");
      }
      return original.call(this, value, key);
    };
  });
  for (const s of ["f1", "c4"]) await page.locator('[data-square="' + s + '"]').click();
  await expect(page.getByRole("alert")).toContainText("Storage unavailable");
  await page.goto("/#settings");
  await expect(page.locator(".app-update button")).toBeDisabled();
  await page.getByRole("button", { name: "Retry saving" }).click();
  await expect(page.getByRole("alert")).toHaveCount(0);
  await page.goto("/#today");
  await page.reload();
  await expect(page.locator(".tf-response")).toContainText("Correct");
});
