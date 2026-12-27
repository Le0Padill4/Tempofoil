import { expect, test } from "vitest";
import { DEFAULT_POSITION } from "chess.js";
import {
  branch,
  repertoireAction,
  familyProgress,
  browse,
  catalogIndex,
  explore,
  initialFilters,
  masteryIndex,
  openingGames,
  organizer,
  outcomes,
} from "../src/application/explorer";
import type { Game } from "../src/domain/game";
import { lesson } from "../src/domain/education";
import { review, type Study } from "../src/domain/learning";
import { makeLine } from "../src/domain/repertoire";
import { atlas, searchCatalog } from "../src/infrastructure/eco";

const index = catalogIndex(atlas);
const advance = index.paths.get("e4 c6 d4 d5 e5")?.[0];
const sicilian = index.paths.get("e4 c5")?.[0];
const first = index.paths.get("e4")?.[0];
if (!advance || !first || !sicilian) throw Error("Missing opening fixture");

const empty: Study = { history: [], memory: {} };
const at = Date.UTC(2026, 11, 27);
const game: Game = {
  id: "sample1",
  provider: "pgn",
  white: "Demo",
  black: "Sample",
  color: "b",
  result: "0-1",
  date: at,
  timeControl: "600",
  fen: DEFAULT_POSITION,
  moves: ["e4", "c6", "d4", "d5", "e5", "Bf5"],
  pgn: "1. e4 c6 2. d4 d5 3. e5 Bf5 0-1",
};

test("Every line remains reachable, including the short ones, under a matching filter", () => {
  const games = openingGames(index, [], undefined),
    progress = masteryIndex(index, empty, at),
    org = organizer(index, { lines: [] });
  for (const color of ["w", "b"] as const) {
    const lines = browse(atlas, { ...initialFilters, color }, "es", 1200, games, progress, org);
    expect(lines.map((row) => row.line.id).sort()).toEqual(
      atlas
        .filter((l) => color === "w" || l.moves.length > 1)
        .map((l) => l.id)
        .sort(),
    );
  }
  expect(searchCatalog("1.e4 c5 2.Cf3")).toEqual(searchCatalog("1. e4 c5 2. Nf3"));
  expect(searchCatalog("1.e4 c5 2.Cf3").length).toBeGreaterThan(0);
  expect(searchCatalog("Defensa siciliana")).toContain(sicilian);
});

test("Exact-order statistics keep transpositions separate and exclude duplicate and demo games", () => {
  const other = { ...game, id: "sample2", color: "w" as const, moves: ["d4", "d5", "e4", "c6", "e5"] };
  const records = openingGames(
    index,
    [game, game, other, { ...game, id: "fixture", provider: "demo" }],
    undefined,
  );
  expect(records.total).toBe(2);
  expect(records.rows.get(advance.id)).toEqual([game]);
  expect(outcomes([game, other])).toEqual({ wins: 1, draws: 0, losses: 1 });
  const trail = other.moves.reduce((t, m) => branch(t, m), { moves: advance.moves, at: 0 });
  const frame = explore(index, trail);
  expect(frame.line?.id).toBe(advance.id);
  expect(frame.transposed).toBe(true);
  expect(trail.moves).toEqual(other.moves);
  expect(advance.moves.join(" ")).toBe("e4 c6 d4 d5 e5");
});

test("Favorites, practice order, repertoire and player side can narrow the results independently", () => {
  const records = openingGames(index, [game], undefined);
  const org = organizer(index, {
    lines: [makeLine("Test", "w", sicilian.moves)],
    favorites: [advance.id],
    recent: [sicilian.id, advance.id],
  });
  const progress = masteryIndex(index, empty, at);
  const catalog = [advance, first, sicilian];
  const selected = (group: "games" | "favorites" | "recent" | "saved", color: "w" | "b" | "both" = "both") =>
    browse(catalog, { ...initialFilters, group, color }, "en", 1200, records, progress, org).map(
      (r) => r.line.id,
    );
  expect(selected("games", "w")).toEqual([]);
  expect(selected("games", "b")).toContain(advance.id);
  expect(selected("favorites")).toEqual([advance.id]);
  expect(selected("recent")).toEqual([sicilian.id, advance.id]);
  expect(selected("saved", "w")).toEqual([sicilian.id]);
  expect(selected("saved", "b")).toEqual([]);
});

test("A decision belongs to the chosen color and variation, even when another line shares its root", () => {
  const [q] = lesson(advance, "w", "recall", 1200);
  const tried = review(empty, q, true, false, at);
  const snapshot = masteryIndex(index, tried, at);
  expect(snapshot(advance, "w")).toMatchObject({ state: "started", attempted: 1, total: 3 });
  expect(snapshot(advance, "b")).toMatchObject({ state: "unseen", attempted: 0, total: 2 });
  expect(snapshot(sicilian, "w").attempted).toBe(0);
  expect(masteryIndex(index, tried, +Object.values(tried.memory)[0].card.dueAt)(advance, "w").state).toBe(
    "due",
  );
});

test("A saved historical correction ends on its own legal position and is idempotent", () => {
  const historical = atlas.find((l) => l.warnings.some(Boolean));
  if (!historical) throw Error("Expected a verified historical error");
  const ply = historical.warnings.findIndex(Boolean);
  const side = ply % 2 ? "b" : "w";
  const corrected = repertoireAction(historical, side, { lang: "es", lines: [] });
  const lines = corrected.add();
  expect(lines[0].moves).toEqual([...historical.moves.slice(0, ply), historical.warnings[ply]?.[0]]);
  expect(repertoireAction(historical, side, { lang: "es", lines }).add()).toBe(lines);
  const exercise = lesson(historical, side, "recall").find((q) => q.ply === ply);
  if (!exercise) throw Error("Missing correction");
  const training = review(empty, exercise, true, false, at);
  const report = familyProgress([historical], masteryIndex(index, training, at), side);
  expect(report.studied).toBe(1);
});
