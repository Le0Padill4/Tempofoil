import { expect, test, type Page } from "@playwright/test";

const standardSlot = "tempofoil:automatic-analysis:v1:standard";
const game =
  '[White "Río"]\n[Black "Isla"]\n[Result "1/2-1/2"]\n\n1. e4 e5 2. Nf3 Nc6 3. Bc4 Bc5 4. c3 Nf6 5. d4 exd4 6. cxd4 Bb4+ 7. Bd2 Bxd2+ 8. Nbxd2 d5 9. exd5 Nxd5 10. O-O O-O 11. b4 h5 12. Bb3 Rb8 13. Bxd5 Qg5 14. a3 Qg4 15. Rb1 Re8 16. Bb3 Rf8 17. Ra1 Qe6 18. Qe1 Qh6 19. d5 Qd6 20. Qe2 Na5 21. Nb1 Qd8 22. Qe5 b6 23. Qd4 Rb7 24. Ng5 Bh3 25. bxa5 Qb8 26. Qe4 Bf5 27. Nc3 a6 28. Qd3 Qe8 29. f4 Qe3+ 30. Qxe3 Rc8 31. Ne6 Bh3 32. Ba4 Rcb8 33. Bc2 Ra7 34. Qe2 f6 35. Nd4 Rab7 1/2-1/2';

async function checkpoint(page: Page) {
  return page.evaluate(async (key) => {
    const db = await new Promise<IDBDatabase>((resolve, reject) => {
      const req = indexedDB.open("tempofoil");
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
    try {
      const payload = await new Promise<string | undefined>((resolve, reject) => {
        const req = db.transaction("profiles").objectStore("profiles").get(key);
        req.onsuccess = () => resolve(req.result);
        req.onerror = () => reject(req.error);
      });
      return payload ? (JSON.parse(payload).rows.length as number) : 0;
    } finally {
      db.close();
    }
  }, standardSlot);
}

test("a real 35-move review resumes its standard pass across tab closure without repeating the first position", async ({
  page,
  context,
}) => {
  test.setTimeout(160000);
  await page.goto("/#games");
  await page.getByRole("button", { name: "Paste PGN", exact: true }).first().click();
  await page.getByLabel("PGN text").fill(game);
  await page.getByRole("button", { name: "Import PGN", exact: true }).first().click();
  await page.waitForFunction(
    () => {
      const bar = document.querySelector<HTMLElement>(".batch");
      return bar?.dataset.analysisState === "standard" && Number(bar.dataset.done) >= 35;
    },
    undefined,
    { timeout: 90000 },
  );
  await page.getByRole("button", { name: "Pause batch" }).click();
  await expect(page.locator(".batch")).toHaveAttribute("data-analysis-state", "paused");
  await expect.poll(() => checkpoint(page)).toBeGreaterThanOrEqual(35);
  await expect(page.locator("main")).toHaveAttribute("aria-busy", "false");
  await page.close();
  const reopened = await context.newPage();
  await reopened.addInitScript(() => {
    window.Worker = class extends Worker {
      postMessage(message: unknown, options?: StructuredSerializeOptions | Transferable[]) {
        if (
          typeof message === "string" &&
          message.startsWith("position fen ") &&
          !sessionStorage.getItem("first-root")
        )
          sessionStorage.setItem("first-root", message);
        if (Array.isArray(options)) super.postMessage(message, options);
        else super.postMessage(message, options);
      }
    };
  });
  await reopened.goto("/#games");
  await expect(reopened.locator(".batch")).toHaveAttribute("data-analysis-state", "paused");
  expect(await reopened.evaluate((key) => sessionStorage.getItem(key), standardSlot)).toBeNull();
  expect(await checkpoint(reopened)).toBeGreaterThanOrEqual(35);
  await reopened.getByRole("button", { name: "Resume batch" }).click();
  await expect
    .poll(() => reopened.evaluate(() => sessionStorage.getItem("first-root")), { timeout: 20000 })
    .toMatch(/^position fen /);
  expect(await reopened.evaluate(() => sessionStorage.getItem("first-root"))).not.toContain(
    "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR",
  );
  await expect(reopened.locator(".batch")).toHaveAttribute("data-analysis-state", "verifying", {
    timeout: 60000,
  });
  await expect.poll(() => checkpoint(reopened)).toBe(0);
  await reopened.getByRole("button", { name: "Pause batch" }).click();
  await reopened.close();
});
