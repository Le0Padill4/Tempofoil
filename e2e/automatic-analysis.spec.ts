import { expect, test } from "@playwright/test";

test("a foreground restart and a second tab keep one progressive report after a worker failure", async ({
  page,
  context,
}) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  // Simulate one failed worker construction, then allow the real WASM to run.
  await page.addInitScript(() => {
    window.Worker = class extends Worker {
      constructor(url: string | URL, options?: WorkerOptions) {
        if (String(url).includes("stockfish") && !sessionStorage.getItem("worker-restart")) {
          sessionStorage.setItem("worker-restart", "1");
          throw new Error("temporary worker failure");
        }
        super(url, options);
      }
    };
  });
  await page.goto("/#games");
  const hit = (name: string) => page.getByRole("button", { name, exact: true }).first().click();
  await hit("Paste PGN");
  await page
    .getByLabel("PGN text")
    .fill('[White "Nube"]\n[Black "Sol"]\n[Result "1/2-1/2"]\n\n1.e4 e5 2.Bc4 Nc6 3.Qh5 Nf6 4.Qd1 1/2-1/2');
  await hit("Import PGN");
  const bar = page.locator(".batch");
  await page.waitForFunction(
    () => !!sessionStorage.getItem("tempofoil:automatic-analysis:v1:standard"),
    undefined,
    { timeout: 15000 },
  );
  expect(await page.evaluate(() => sessionStorage.getItem("worker-restart"))).toBe("1");
  await page.evaluate(() => {
    Object.defineProperty(document, "hidden", { value: true, configurable: true });
    document.dispatchEvent(new Event("visibilitychange"));
  });
  await expect(bar).toHaveAttribute("data-analysis-state", "paused");
  await page.reload();
  await expect(bar).toHaveAttribute("data-analysis-state", /standard|verifying/);
  const other = await context.newPage();
  other.on("pageerror", (e) => errors.push(e.message));
  await other.goto("/#games");
  await expect(bar.locator("strong")).toContainText("1/1", { timeout: 30000 });
  await expect(other.locator(".batch strong")).toContainText("1/1", { timeout: 15000 });
  await expect(other.locator(".tf-game")).toHaveCount(1);
  await expect(other.locator("main")).toHaveAttribute("aria-busy", "false");
  await other.close();
  await page.reload();
  await expect(bar).toHaveAttribute("data-analysis-state", /complete|insufficient/);
  await expect(page.locator(".tf-game")).toHaveCount(1);
  expect(errors).toEqual([]);
});
