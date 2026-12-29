import { expect, test } from "@playwright/test";
import type { Profile } from "../src/application/profile";

test.use({ locale: "es-EC", hasTouch: true, isMobile: true, viewport: { width: 390, height: 844 } });

test("1200 Rapid, guest and a single tap back to the same position, hint and pause", async ({ page }) => {
  const button = (name: string) => page.getByRole("button", { name, exact: true });
  await page.goto("/");
  await expect(page.getByRole("heading", { name: "¿Cuál es tu Elo aproximado?" })).toBeVisible();
  await expect(page.locator(".setup-extra summary")).toContainText("Rápidas");
  await page.locator(".setup-extra summary").tap();
  await expect(button("Rápidas")).toHaveAttribute("aria-pressed", "true");
  await button("1200").tap();
  await button("Continuar").tap();
  await expect(
    page.getByRole("heading", { name: "¿Quieres entrenar con tus propias partidas?" }),
  ).toBeVisible();
  await button("Empezar sin cuenta").tap();
  const task = page.locator(".task");
  await expect(task).toContainText("f7");
  const pieces = () =>
    page
      .locator(".chess [data-square]:has(.piece)")
      .evaluateAll((nodes) => nodes.map((n) => n.getAttribute("data-square")));
  const original = await pieces();
  expect(original).toHaveLength(32);
  await button("Ver pista").tap();
  await page.getByRole("button", { name: /Pausar ·/ }).tap();
  await page.getByRole("link", { name: "Guardar y salir" }).tap();
  await expect(page.locator("main")).toHaveAttribute("aria-busy", "false");
  await page.goto("/");
  await expect(page.locator("nav a")).toHaveText(["Hoy", "Aperturas", "Mis partidas", "Progreso"]);
  const resume = button("Continuar entrenamiento");
  await expect(resume).toBeInViewport();
  await resume.tap();
  await expect(page.getByRole("button", { name: /Reanudar/ }).first()).toBeVisible();
  await page
    .getByRole("button", { name: /Reanudar/ })
    .first()
    .tap();
  await expect(button("Ver pieza")).toBeVisible();
  expect(await pieces()).toEqual(original);
});
test("default import selects the newest hundred of 102 and separates decisions", async ({ page }) => {
  const url = "https://api.chess.com/pub/player/nube/games/";
  const now = Math.floor(Date.now() / 1000) - 500;
  // First two completed games are out of range. The following 100 consist of
  // 64 king-pawn games against c5, then 36 queen-pawn games against d5.
  const games = Array.from({ length: 102 }, (_, i) => ({
    rules: "chess",
    end_time: now + i,
    start_time: now + i - 300,
    time_control: "600",
    pgn:
      '[White "Nube"]\n[Black "Luz' +
      i +
      '"]\n[Result "1-0"]\n\n' +
      (i < 2 ? "1. c4 e5" : i < 66 ? "1. e4 c5" : "1. d4 d5") +
      " 1-0",
  }));
  const archives = [url + "2026/01", url + "2026/02"];
  await page.route("**/pub/player/nube/games/**", (route) =>
    route.fulfill({
      json: route.request().url().endsWith("archives")
        ? { archives }
        : {
            games: (route.request().url().endsWith("/2026/01")
              ? games.slice(0, 20)
              : games.slice(20)
            ).reverse(),
          },
    }),
  );
  await page.goto("/");
  const tap = (name: string) => page.getByRole("button", { name, exact: true }).tap();
  await tap("1200");
  await tap("Continuar");
  await tap("Importar desde Chess.com");
  await expect(page.getByLabel("Partidas a importar")).toHaveValue("100");
  await page.getByLabel("Usuario público").fill("Nube");
  await tap("Importar partidas");
  await expect(page.locator(".batch strong")).toContainText("/100");
  await tap("Pausar lote");
  await expect(page.locator("[data-own]")).toContainText(/peón de rey.*64\/100/i);
  await expect(page.locator("[data-faced]")).toContainText(/siciliana.*64\/100/i);
  await expect(page.locator("main")).toHaveAttribute("aria-busy", "false");
  const pgns = await page.evaluate(
    () =>
      new Promise<string[]>((resolve, reject) => {
        const db = indexedDB.open("tempofoil");
        db.onerror = () => reject(db.error);
        db.onsuccess = () => {
          const request = db.result.transaction("profiles").objectStore("profiles").get("local");
          request.onsuccess = () => {
            const p: Profile = request.result.data;
            resolve(p.games.map((g) => g.pgn.trim()));
            db.result.close();
          };
          request.onerror = () => reject(request.error);
        };
      }),
  );
  expect(pgns).toHaveLength(100);
  expect(pgns).toEqual(
    games
      .slice(2)
      .reverse()
      .map((g) => g.pgn),
  );
  await expect(page.getByRole("link", { name: "Ver mi informe" })).toBeInViewport();
  await tap("Empezar mi entrenamiento");
  await expect(page.locator(".chess")).toBeVisible();
});
