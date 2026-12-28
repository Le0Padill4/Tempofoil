import { test, expect } from "@playwright/test";
test("compare a played alternative, step through a reply and save the original decision", async ({
  page,
}) => {
  await page.goto("/#today");
  const move = async (from: string, to: string) => {
    for (const sq of [from, to]) await page.locator('[data-square="' + sq + '"]').click();
  };
  await move("f1", "b5");
  const correction = page.locator(".opening-correction");
  await expect(correction.locator(".engine-reply")).toHaveCount(0);
  for (const name of ["Get a hint", "Show piece", "Show square", "Show move"])
    await page.getByRole("button", { name, exact: true }).click();
  await expect(correction.locator("a")).toHaveAttribute("href", /^#openings\/eco\//);
  await correction.getByText("What can the opponent do?").click();
  await expect(correction.locator(".engine-reply")).toContainText("Stockfish", { timeout: 20000 });
  await correction.getByText("Compare variations").click();
  await correction.locator("section").first().getByRole("button").nth(1).click();
  await expect(correction.locator(".diagram")).toHaveAttribute("aria-label", /Bb5/);
  await correction.getByText("Save position").click();
  await expect(correction.getByRole("button", { name: "Saved", exact: true })).toBeDisabled();
  await correction.getByText("Try again", { exact: true }).click();
  await expect(correction).toHaveCount(0);
  await move("f1", "c4");
  await expect(page.locator(".tf-response")).toContainText("Correct");
  await page.reload();
  await page.goto("/#practice");
  await expect(page.locator(".saved-exercises button")).toHaveCount(1);
});
