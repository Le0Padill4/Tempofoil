import { test, expect } from "@playwright/test";

test("discard guard keeps cancelled drafts, permits confirmed navigation and leaves saved practice available", async ({
  page,
}) => {
  await page.goto("/#repertoire");
  const note = page.getByLabel("Note for this position");
  const games = page.getByRole("link", { name: "My games", exact: true });
  const prompts: string[] = [];
  let allow = false;
  page.on("dialog", async (dialog) => {
    prompts.push(dialog.message());
    if (allow) await dialog.accept();
    else await dialog.dismiss();
  });
  await note.fill("Protect the center");
  await games.click();
  await expect(page).toHaveURL(/#repertoire$/);
  await expect(note).toHaveValue("Protect the center");
  expect(prompts).toEqual(["Discard unsaved changes?"]);
  allow = true;
  await games.click();
  await expect(page.getByRole("button", { name: "Load demo" })).toBeVisible();
  expect(prompts).toHaveLength(2);
  allow = false;
  await page.goBack();
  await expect(note).toHaveValue("");
  await page.locator('[data-square="e2"]').click();
  await page.locator('[data-square="e4"]').click();
  await note.fill("After e4");
  await page.goForward();
  await expect.poll(() => prompts.length).toBe(3);
  await expect(page).toHaveURL(/#repertoire$/);
  await expect(note).toHaveValue("After e4");
  await page.getByRole("button", { name: "Save branch" }).click();
  await expect(page.locator("main")).toHaveAttribute("aria-busy", "false");
  await page.getByRole("button", { name: "Practice", exact: true }).click();
  await expect(page).toHaveURL(/#lesson$/);
  await expect(page.getByText("White to move")).toBeVisible();
  expect(prompts).toHaveLength(3);
});
