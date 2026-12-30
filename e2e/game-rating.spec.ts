import { expect, test, type Locator, type Page } from "@playwright/test";
import { Chess } from "chess.js";
import { initial, type Profile } from "../src/application/profile";
import {
  accuracy,
  analysisSchema,
  assess,
  CLASSIFIER_VERSION,
  ENGINE_VERSION,
  PRESETS,
  type Evaluation,
} from "../src/domain/analysis";
import { parseOne } from "../src/domain/pgn";

test.use({ locale: "es-EC", isMobile: true, hasTouch: true, viewport: { width: 390, height: 844 } });

const pgn = `[White "Nube"]
[Black "Brisa"]
[WhiteElo "1211"]
[BlackElo "1229"]
[UTCDate "2026.03.01"]
[UTCTime "10:00:00"]
[TimeControl "600"]
[Result "0-1"]

1. e4 e5 2. Nf3 Nc6 3. Bc4 Bc5 4. c3 Nf6 5. d4 exd4 6. cxd4 Bb4+ 7. Bd2 Bxd2+ 8. Nbxd2 d5
9. exd5 Nxd5 10. O-O O-O 11. Re1 Be6 12. Ne4 h6 13. Nc5 Bc8 14. Ne5 Nxe5 15. dxe5 c6 16. Qg4 Bxg4 0-1`;

// Synthetic Italian game. Freeze a compact manual report to avoid 32 long searches in CI.
// Stockfish 19.0.2 Lite at D18, MultiPV 2, same move history and searchmoves for any
// played move outside the top two. Best SAN/cp, second SAN/cp and played cp, White's frame.
const scores: [string, number, string, number, number][] = [
  ["e4", 37, "d4", 24, 37],
  ["e6", 30, "e5", 36, 36],
  ["Nf3", 31, "Nc3", 6, 31],
  ["Nc6", 23, "Nf6", 41, 23],
  ["Bb5", 20, "d4", 11, 18],
  ["Nf6", 29, "d6", 31, 12],
  ["c3", 19, "d3", 16, 19],
  ["Nf6", 19, "Bb6", 60, 19],
  ["d3", 22, "b4", 18, 0],
  ["exd4", 0, "Bb6", 85, 0],
  ["cxd4", 0, "e5", 0, 0],
  ["Bb4+", 0, "d5", 107, 0],
  ["Bd2", 0, "Nbd2", -2, 0],
  ["Bxd2+", 6, "Nxe4", 9, 6],
  ["Nbxd2", 0, "Qxd2", -34, 0],
  ["d5", 0, "Nxe4", 23, 0],
  ["exd5", 0, "Bd3", -13, 0],
  ["Nxd5", 0, "Qe7+", 68, 0],
  ["O-O", 14, "Qb3", 0, 14],
  ["O-O", 9, "Nce7", 34, 9],
  ["Rc1", 14, "Bb5", 10, 2],
  ["Nb6", 0, "Bg4", 17, 41],
  ["Rc1", 40, "Ne4", 18, 18],
  ["Bg4", 13, "Na5", 50, 58],
  ["Nc5", 59, "Rc1", 44, 59],
  ["Bc8", 61, "Na5", 127, 61],
  ["Ne5", 45, "Rc1", 40, 45],
  ["Nxe5", 40, "Nce7", 82, 40],
  ["dxe5", 34, "Rxe5", 6, 34],
  ["Nf4", 34, "c6", 68, 68],
  ["Rc1", 61, "Ne4", 59, -752],
  ["Bxg4", -762, "b5", -489, -762],
];

function fixture(color: "w" | "b", sourcePgn = pgn) {
  const source = parseOne(sourcePgn, color);
  const clocked = source.moves
    .map((san, i) => {
      // Synthetic post-move times. No personal game history is used in CI.
      const move = Math.floor(i / 2);
      const seconds = 600 - move * (i % 2 ? 4 : 6) - (move > 9 ? (move - 9) * 8 : 0);
      return (
        (i % 2 ? "" : move + 1 + ". ") +
        san +
        " {[%clk " +
        new Date(1000 * seconds).toISOString().slice(11, 19) +
        "]}"
      );
    })
    .join(" ");
  const game = color === "b" ? parseOne(pgn.split("\n\n")[0] + "\n\n" + clocked + " 0-1", color) : source;
  const board = new Chess(game.fen);
  const positions: Evaluation[] = [];
  const moves = game.moves.map((san, index) => {
    const [best, cp, other, second, played] = scores[index];
    const line = (s: string, cp: number) => ({
      san: s,
      cp,
      pv: [s],
      uci: new Chess(board.fen()).move(s, { strict: true }).lan,
    });
    const root = { cp, depth: 18, lines: [line(best, cp), line(other, second)] };
    positions.push(root);
    const m = board.move(san, { strict: true });
    // 16.Qg4 was also checked separately at D14.
    return assess(m, index + 1, root, { cp: played }, false, { checked: san === "Qg4" });
  });
  positions.push({
    cp: -740,
    depth: 18,
    lines: [
      { san: "Nxb7", cp: -740, pv: ["Nxb7"], uci: "c5b7" },
      { san: "h3", cp: -762, pv: ["h3"], uci: "h2h3" },
    ],
  });
  const analysis = analysisSchema.parse({
    engine: ENGINE_VERSION,
    classifier: CLASSIFIER_VERSION,
    settings: { ...PRESETS.deep, multiPV: 2 },
    positions,
    moves,
    accuracy: { w: accuracy(moves, "w"), b: accuracy(moves, "b") },
  });
  return { ...initial("es"), onboarded: true, games: [game], analyses: { [game.id]: analysis } };
}

async function readRating(container: Locator) {
  const value = container.locator(".tf-elo-value");
  await expect(value).toBeVisible();
  await expect(value).toHaveAttribute("data-elo", /^[1-9]\d{2,3}$/);
  const rating = Number(await value.getAttribute("data-elo"));
  await expect(value).toHaveText(`≈ ${rating}`);
  expect(rating % 25).toBe(0);
  return rating;
}

async function seed(page: Page, profile: Profile) {
  // Install the saved profile before startup, without an application test endpoint.
  await page.route("/rating-fixture", (r) => r.fulfill({ contentType: "text/html", body: "<html></html>" }));
  await page.goto("/rating-fixture");
  await page.evaluate(
    (data) =>
      new Promise<void>((resolve, reject) => {
        const db = indexedDB.open("tempofoil", 1);
        db.onupgradeneeded = () => db.result.createObjectStore("profiles");
        db.onerror = () => reject(db.error);
        db.onsuccess = () => {
          const tx = db.result.transaction("profiles", "readwrite");
          tx.objectStore("profiles").put({ revision: 1, data }, "local");
          tx.oncomplete = () => resolve();
          tx.onabort = () => reject(tx.error);
          db.result.close();
        };
      }),
    profile,
  );
}

for (const side of ["w", "b"] as const) {
  test(`Elo por partida en Hoy, historial y resumen · ${side}`, async ({ page }) => {
    const button = (name: string) => page.getByRole("button", { name, exact: true });
    await seed(page, fixture(side));

    await page.goto("/#home");
    const home = page.locator(".latest-game .tf-elo-inline");
    await expect(home).toContainText("Elo estimado");
    await expect(home).toContainText("Escala Lichess");
    const estimate = await readRating(home);

    await page.goto("/#games");
    const row = page.locator(".tf-game").filter({ hasText: side === "w" ? "Brisa" : "Nube" });
    expect(await readRating(row.locator(".tf-elo-inline"))).toBe(estimate);
    await row.getByRole("button", { name: "Analizar", exact: true }).tap();
    const panel = page.locator(".tf-elo");
    await expect(panel).toContainText("Escala Lichess");
    if (side === "b") await expect(panel).toContainText("con reloj");
    else await expect(panel).not.toContainText("con reloj");
    const white = panel.locator('[data-side="w"]');
    const black = panel.locator('[data-side="b"]');
    const w = await readRating(white);
    const b = await readRating(black);
    expect(w).not.toBe(b);
    expect(side === "w" ? w : b).toBe(estimate);
    await expect(side === "w" ? white : black).toContainText("Tú");
    await panel.locator("details > summary").tap();
    await expect(panel).toContainText(/En el \d+\u00a0% de los casos, el error fue de 200 puntos o menos/);
    await expect(panel.locator("details p").filter({ hasText: "Chess.com" })).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);

    await page.reload();
    // Reopening a stored decision restores the Review tab. Return to the same report.
    await button("Resumen").tap();
    expect(await readRating(white)).toBe(w);
    expect(await readRating(black)).toBe(b);
    await expect(page.locator(".rv-summary")).toContainText(/Nube 1211.*Brisa 1229/);

    if (side === "w") {
      await button("Comenzar revisión").tap();
      await expect(page.locator(".rv-chart input")).toHaveValue("30");
      await button("Reintentar").tap();
      const task = page.getByRole("main");
      await expect(task.locator('[data-square="d1"]')).toHaveAccessibleName(/dama blanca/);
      await expect(task).not.toContainText(/[RT]c1|[NC]e4|[QD]g4/);
      await expect(task.locator(".arrows,.move-badge,.tf-elo,.tf-elo-inline")).toHaveCount(0);
      await expect(task.locator(".score-meter")).toBeHidden();
    }
  });
}

test("Análisis rápido a estándar, pausa, reanudación y recarga", async ({ page }) => {
  test.setTimeout(150000);
  const button = (name: string) => page.getByRole("button", { name, exact: true });
  await seed(page, { ...initial("es"), onboarded: true, games: [parseOne(pgn, "w")] });
  await page.goto("/#games");
  await page.locator(".tf-game").getByRole("button", { name: "Analizar", exact: true }).tap();
  await button("Analizar partida").tap();
  const progress = page.locator(".rv-run progress");
  await expect(progress).toBeAttached();
  await expect(progress).toHaveCount(0, { timeout: 60000 });
  await button("Resumen").tap();
  const panel = page.locator(".tf-elo");
  await expect(panel).toContainText("Falta el análisis estándar");
  await expect(panel.locator(".tf-elo-value")).toHaveCount(0);
  await button("Calcular Elo con análisis estándar").tap();
  await expect(page.locator(".rv-run")).toContainText("Objetivo D14");
  await expect.poll(() => progress.evaluate((p: HTMLProgressElement) => p.value)).toBeGreaterThan(0);
  await button("Pausar").tap();
  await button("Reanudar").tap();
  await expect(progress).toHaveCount(0, { timeout: 70000 });
  await expect(page.locator("main")).toHaveAttribute("aria-busy", "false");
  await button("Resumen").tap();
  await expect(panel.locator(".tf-elo-value")).toHaveCount(2);
  const values = await panel.locator(".tf-elo-value").allTextContents();
  await page.reload();
  await button("Resumen").tap();
  await expect(panel.locator(".tf-elo-value")).toHaveText(values);
});

test("PGN sin ritmo · declarar, conservar, corregir y quitar sin tocar la partida", async ({ page }) => {
  const original = pgn.replace('[TimeControl "600"]\n', "");
  const data = fixture("w", original);
  await seed(page, data);
  await page.goto("/#games");
  const row = page.locator(".tf-game").filter({ hasText: "Brisa" });
  await expect(row).toContainText("Falta el ritmo");
  await row.getByRole("button", { name: "Analizar", exact: true }).tap();
  const picker = page.getByRole("combobox", { name: "Ritmo para estimar el Elo", exact: true });
  const card = page.locator(".tf-elo");
  await expect(picker).toHaveValue("");
  await picker.selectOption("rapid");
  const value = await readRating(card.locator('[data-side="w"]'));
  await expect(card).toContainText("Rápida · ritmo indicado");
  await expect(page.locator("main")).toHaveAttribute("aria-busy", "false");
  await page.reload();
  await page.getByRole("button", { name: "Resumen", exact: true }).tap();
  expect(await readRating(card.locator('[data-side="w"]'))).toBe(value);
  await card.locator("summary").tap();
  await expect(picker).toHaveValue("rapid");
  await picker.selectOption("blitz");
  await expect(card).toContainText("Blitz · ritmo indicado");
  await picker.selectOption("");
  await expect(card.locator(".tf-elo-value")).toHaveCount(0);
  await expect(page.locator("main")).toHaveAttribute("aria-busy", "false");
  const game = await page.evaluate(
    () =>
      new Promise<{ pgn: string; timeControl: string; ratingPace?: string }>((resolve, reject) => {
        const open = indexedDB.open("tempofoil");
        open.onerror = () => reject(open.error);
        open.onsuccess = () => {
          const read = open.result.transaction("profiles").objectStore("profiles").get("local");
          read.onerror = () => reject(read.error);
          read.onsuccess = () => resolve(read.result.data.games[0]);
          open.result.close();
        };
      }),
  );
  expect(game.timeControl).toBe("?");
  expect(game.pgn).toBe(data.games[0].pgn);
  expect(game.ratingPace).toBeUndefined();
});

test("La media reciente solo usa las partidas comparables y distingue el ultrarrápido", async ({ page }) => {
  const data = fixture("w");
  // The final critical decision is one ply short of the verification
  // target. There is still enough standard evidence for an estimate.
  const current = data.analyses[data.games[0].id];
  current.positions[30].depth = 17;
  current.moves[30].depth = 17;
  current.pipeline = { version: 1, stage: "insufficient", critical: [30], verified: [] };
  analysisSchema.parse(current);
  for (const [i, seconds] of [600, 600, 600, 600, 600, 300, 15].entries()) {
    const previous = fixture(
      "w",
      pgn
        .replace("Brisa", "Rio" + i)
        .replace("2026.03.01", "2026.02.2" + i)
        .replace('[TimeControl "600"]', '[TimeControl "' + seconds + '"]'),
    );
    data.games.push(previous.games[0]);
    Object.assign(data.analyses, previous.analyses);
  }
  await seed(page, data);
  await page.goto("/#games");
  const match = (name: string) => page.locator(".tf-game").filter({ hasText: name });
  await expect(match("Rio6")).toContainText("Sin referencia para este ritmo");
  await expect(match("Rio6").locator(".tf-elo-value")).toHaveCount(0);
  await expect(match("Brisa")).toContainText("Verificación parcial");
  await match("Brisa").getByRole("button", { name: "Analizar", exact: true }).tap();
  const panel = page.locator(".tf-elo");
  await expect(page.locator('.game-status[data-stage="insufficient"]')).toContainText("Verificación parcial");
  await expect(panel).toContainText("Puede cambiar si profundizas");
  const own = await readRating(panel.locator('[data-side="w"]'));
  await expect(panel.locator(".tf-elo-recent")).toContainText("5 anteriores de este ritmo");
  await expect(panel.locator(".tf-elo-recent")).toContainText(own + " En tu media");
});
