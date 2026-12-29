import { test, expect } from "@playwright/test";
test("isolated Spanish tour, real engine, inspectable history and clean exit", async ({
  browser,
  baseURL,
}) => {
  const context = await browser.newContext({
    baseURL,
    locale: "es-EC",
    viewport: { width: 390, height: 844 },
  });
  const page = await context.newPage();
  try {
    await page.goto("/#today");
    for (const sq of ["f1", "c4"]) await page.locator('[data-square="' + sq + '"]').click();
    await expect(page.locator(".tf-cue")).toContainText("Correcto");
    await expect(page.locator("main")).toHaveAttribute("aria-busy", "false");
    await page.goto("/#demo");
    await page.getByText("Empezar con un perfil de ejemplo").click();
    await page.getByRole("button", { name: "1200" }).click();
    await page.getByRole("button", { name: "Continuar", exact: true }).click();
    await expect(page.locator(".tour li")).toHaveCount(10);
    await expect(page.locator(".batch")).toContainText("8/8", { timeout: 40000 });
    await expect(page.locator(".batch")).toContainText("Análisis temporal · se reinicia al recargar");
    await expect(page.locator(".batch")).not.toContainText("guardado en este dispositivo");
    await page.locator(".tour li").last().getByRole("link").click();
    await page.getByRole("button", { name: "7 días", exact: true }).click();
    const results = page.locator(".rolling details").first();
    await results.locator("summary").click();
    await expect(results.locator("button")).toHaveCount(6);
    await page.getByRole("button", { name: "90 días", exact: true }).click();
    await page.locator(".rolling details").first().locator("summary").click();
    await expect(page.locator(".rolling details").first().locator("button")).toHaveCount(8);
    await page.locator(".tour-notice").getByText("Salir").click();
    await page.goto("/#today");
    await expect(page.locator(".tf-cue")).toContainText("Correcto");
    await page.goto("/#games");
    await expect(page.locator(".tf-game")).toHaveCount(0);
  } finally {
    await context.close();
  }
});

for (const mode of ["tour", "recovery"]) {
  test(`${mode} cannot read connected sessions or overwrite an account`, async ({ page }, info) => {
    const requests: string[] = [];
    page.on("request", (req) => {
      if (/\/api\/(account|lichess|explorer|shares)/.test(req.url())) requests.push(req.url());
    });
    if (mode === "recovery") {
      await page.addInitScript(() => {
        IDBFactory.prototype.open = () => {
          throw new Error("storage unavailable");
        };
      });
      await page.goto("/#settings");
      await page.getByRole("button", { name: "Use a temporary session" }).click();
      await expect(page.locator(".app-update button")).toBeDisabled();
      await expect(page.getByText("Optional sync")).toHaveCount(0);
      await page.evaluate(() => {
        location.hash = "share";
      });
      if (info.project.name === "archive") {
        await expect(page.getByText("Sharing is unavailable in a temporary session.")).toBeVisible();
      } else {
        await expect(page.getByRole("heading", { name: "Learn", exact: true })).toBeVisible();
        await page.evaluate(() => {
          location.hash = "social";
        });
        await expect(page).toHaveURL(/#social$/);
        await expect(page.getByRole("heading", { name: "Learn", exact: true })).toBeVisible();
        await expect(page.locator('a[href="#share"], a[href="#social"]')).toHaveCount(0);
      }
      await page.evaluate(() => {
        location.hash = "explore";
      });
    } else {
      await page.goto("/?tour=1#explore");
    }
    await expect(page.locator("main .chess").first()).toBeVisible();
    await expect(page.getByText("Lichess · public rated games")).toHaveCount(0);
    expect(requests).toEqual([]);
  });
}
