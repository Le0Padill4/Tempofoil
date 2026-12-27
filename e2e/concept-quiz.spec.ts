import { expect, test } from "@playwright/test";
import { readFileSync } from "node:fs";
import { localName } from "../src/domain/catalog-names";
const data: { rows: [string, string, string, string, number, number][] } = JSON.parse(
  readFileSync("src/infrastructure/eco-data.json", "utf8"),
);
const atlas = data.rows.map(([id, , name, pgn]) => ({ id, name, nameEs: localName(name), pgn }));

test.use({
  locale: "es-EC",
  viewport: { width: 390, height: 844 },
  hasTouch: true,
  isMobile: true,
  reducedMotion: "reduce",
});
test("Blind recognition, strategic control and return to the same opening", async ({ page }) => {
  const line = atlas.find((l) => l.name === "Sicilian Defense: Najdorf Variation");
  if (!line) throw Error("Najdorf fixture required");
  await page.goto("/#openings/eco/" + line.id);
  const launch = page.getByRole("button", { name: "Probar reconocimiento y estrategia" });
  await launch.tap();
  const quiz = page.locator(".atl-concepts");
  await expect(quiz.locator("h1")).toBeFocused();
  await expect(page.locator(".atl-position,.atl-disclosure,.atl-verdict,.arrows")).toHaveCount(0);
  await expect(quiz.locator(".atl-choices button")).toHaveCount(3);
  const pgn = await quiz.locator(".atl-quiz-pgn").innerText();
  const target = atlas.find((l) => l.pgn === pgn);
  if (!target) throw Error("Unrecognized source path");
  await quiz.getByRole("button", { name: target.nameEs, exact: true }).tap();
  await expect(quiz.locator(".atl-verdict")).toContainText("Correcto");
  await quiz.getByRole("button", { name: "Siguiente pregunta" }).tap();
  await expect(quiz.locator(".arrows")).toHaveCount(0);
  await quiz.getByRole("button", { name: "Girar tablero" }).tap();
  await expect(quiz.locator(".cell").first()).toHaveAttribute("data-square", "h1");
  await quiz.getByRole("button", { name: "b5", exact: true }).press("Enter");
  await expect(quiz.locator(".arrows")).toHaveCount(1);
  await expect(quiz.locator(".atl-verdict")).toContainText("2 / 2");
  await quiz.getByRole("button", { name: "Terminar" }).tap();
  await expect(launch).toBeFocused();
  await expect(page.locator("main h1")).toHaveText(line.nameEs);
  await expect(page.locator(".atl-notation [aria-current]")).toContainText("a6");
});
