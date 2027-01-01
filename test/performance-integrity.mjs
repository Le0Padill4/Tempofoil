// Run after npm run build. A fresh browser context and temporary server prevent
// these destructive UI checks from touching a real account or browser profile.
import { once } from "node:events";
import { chromium, expect } from "@playwright/test";
import { createApp } from "../server/index.mjs";

const server = createApp({ dataDir: ":memory:" });
server.listen(0, "127.0.0.1");
await once(server, "listening");
const origin = `http://127.0.0.1:${server.address().port}`;
let browser;
try {
  browser = await chromium.launch();
  const context = await browser.newContext({ locale: "en-US", viewport: { width: 375, height: 812 } });
  const errors = [];
  const open = async () => {
    const page = await context.newPage();
    page.on("pageerror", (err) => errors.push(err.message));
    page.on("console", (entry) => {
      const msg = entry.text();
      if (/violates the following Content Security Policy|not a valid regular expression/.test(msg))
        errors.push(msg.slice(-220));
    });
    await page.goto(`${origin}/#settings`);
    await expect(page.getByLabel("Daily goal")).toHaveValue("5");
    return page;
  };
  const current = await open();
  const stale = await open();
  const user = current.getByLabel("Tempofoil username");
  await user.fill("bad name");
  expect(await user.evaluate((el) => el.validity.patternMismatch)).toBeTruthy();
  await current.getByLabel("Daily goal").selectOption("15");
  // The stale-tab scenario requires a committed revision. A forced reload
  // while IndexedDB is still writing can abort the setup transaction.
  await expect(current.locator("main")).toHaveAttribute("aria-busy", "false");
  await expect(current.getByRole("alert")).toHaveCount(0);
  await current.reload();
  await expect(current.getByLabel("Daily goal")).toHaveValue("15");

  // Reject a stale deletion. A false success message could leave data on a shared device.
  const erase = async (page) => {
    page.once("dialog", (dialog) => dialog.accept());
    await page.getByRole("button", { name: "Erase local data" }).click();
  };
  await erase(stale);
  await expect(stale.getByText(/Another tab|another tab|conflict|reload/i).first()).toBeVisible();
  await expect(stale.getByText("Local data cleared", { exact: true })).toHaveCount(0);
  await stale.reload();
  await expect(stale.getByLabel("Daily goal")).toHaveValue("15");
  await erase(stale);
  await expect(stale.getByText("Local data cleared", { exact: true })).toBeVisible();
  await stale.reload();
  await expect(stale.getByLabel("Daily goal")).toHaveValue("5");
  await current.close();

  await stale.goto(`${origin}/#games`);
  await stale.getByRole("button", { name: "Load demo" }).click();
  await stale.getByRole("button", { name: "Review", exact: true }).first().click();
  await expect(stale.getByRole("button", { name: "Analyze game" })).toBeVisible();
  const review = stale.url();
  for (const invalid of ["1.5", "NaN", "-2", "9007199254740993"]) {
    await stale.goto(`${review}/${invalid}`);
    await stale.reload();
    await expect(stale.getByRole("button", { name: "Analyze game" })).toBeVisible();
  }
  expect(errors).toEqual([]);
  console.log(
    "Passed stale deletion, fresh deletion, input validation, malformed move indices and CSP smoke.",
  );
} finally {
  await browser?.close();
  server.close();
}
