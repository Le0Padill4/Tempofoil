import { Chess } from "chess.js";
import { afterEach, expect, test, vi } from "vitest";
import { guide } from "../src/application/daily-guide";
import { contextFor } from "../src/application/integrations/learning-engine/validation";
import { initial } from "../src/application/profile";
import { type Analysis, assess, ENGINE_VERSION, type Evaluation, PRESETS } from "../src/domain/analysis";
import { lesson } from "../src/domain/education";
import { combineGame, forProfile, type Game, validViews } from "../src/domain/game";
import { decisionClock, errorSession, learnerPatterns } from "../src/domain/learner-patterns";
import { reports, review } from "../src/domain/learning";
import { parseOne, postMoveSeconds } from "../src/domain/pgn";
import { atlas, exact, identify, isBookMove, lookup } from "../src/infrastructure/eco";
import { importGames } from "../src/infrastructure/providers";

const start = Date.UTC(2026, 4, 15, 10);
const profile = initial("es");
const catalog = { exact, book: isBookMove, lookup };
const headers = '[White "Learner"]\n[Black "Guest"]\n[TimeControl "300+2"]\n\n';
afterEach(() => {
  vi.unstubAllGlobals();
});

test("read mainline post-move clocks, skip variations and preserve the PGN and game identity", () => {
  const pgn =
    headers +
    "{[%clk 1:00:00]} 1.e4! {[%clk 0:04:58.900]} (1.d4 {[%clk 0:00:01]}) 1...e5 ; [%clk 0:04:50]\n 2.Nf3 $1 {[%clk 0:04:57.81]} Nc6 { [%clk 1:70:99] } 1-0";
  const withClock = parseOne(pgn, "w");
  expect(postMoveSeconds(withClock)).toEqual([298.9, 290, 297.81, null]);
  const bare = parseOne(headers + "1.e4 e5 2.Nf3 Nc6 1-0", "w");
  expect(withClock.id).toBe(bare.id);
  expect(withClock.pgn).toBe(pgn);
  expect(postMoveSeconds(bare)).toBeUndefined();
  const conflicting = parseOne(headers + "1.e4 {[%clk 0:04:59][%clk 0:04:56]} e5 1-0", "w");
  expect(postMoveSeconds(conflicting)).toBeUndefined();
  const beforeMove = parseOne(headers + "1.e4 1...{[%clk 0:00:01]} e5 1-0", "w");
  expect(postMoveSeconds(beforeMove)).toBeUndefined();
});

test("measure time pressure from the prior own clock, accounting for increment and missing values", () => {
  const clocks = [22, 258, 1.5, 253];
  expect(decisionClock("300+2", clocks, 3)).toEqual({ before: 22, low: true, spent: 22.5 });
  expect(decisionClock("300+2", clocks, 4)).toEqual({ before: 258, low: false, spent: 7 });
  expect(decisionClock("60", [7, 59, 3], 3)?.low).toBe(false);
  expect(decisionClock("60", [6, 59, null], 3)).toEqual({ before: 6, low: true, spent: undefined });
  expect(decisionClock("60", [6, 59, 20], 3)).toBeUndefined();
  expect(decisionClock("300+2", clocks, 2)).toBeUndefined();
  expect(decisionClock("1/86400", clocks, 4)).toBeUndefined();
  expect(decisionClock("?", clocks, 4)).toBeUndefined();
});

test("Lichess clocks are centiseconds of completed main lines and stay on their provider view", async () => {
  const pgn = headers + "1.e4 e5 2.Nf3 Nc6 1-0";
  const base = {
    pgn,
    id: "abcd1234",
    status: "resign",
    variant: "standard",
    rated: true,
    createdAt: start,
    clocks: [29900, 27014, 29880, 26510],
  };
  const data = [base, { ...base, id: "efgh1234", pgn: pgn.replace("Guest", "Other"), clocks: [1] }];
  const fetcher = vi
    .fn()
    .mockResolvedValueOnce(new Response(data.map((item) => JSON.stringify(item)).join("\n")));
  vi.stubGlobal("fetch", fetcher);
  const { games } = await importGames("lichess", "learner", { limit: 2 });
  expect(fetcher.mock.calls[0][0]).toContain("clocks=true");
  expect(fetcher.mock.calls[0][0]).toContain("ongoing=false");
  expect(games).toHaveLength(2);
  const g = games.find((g) => g.black === "Guest");
  if (!g) throw Error("Missing Lichess game");
  expect(postMoveSeconds(g)).toEqual([299, 270.14, 298.8, 265.1]);
  expect(games.find((g) => g.black === "Other")?.clockCs).toBeUndefined();
  expect(validViews({ ...g, clockCs: [1] })).toBe(false);
  const combined = combineGame(g, parseOne(pgn, "b"));
  expect(validViews(combined)).toBe(true);
  expect(postMoveSeconds(combined)).toBeUndefined();
  expect(postMoveSeconds(forProfile(combined, { provider: "lichess", username: "learner" }))).toEqual(
    postMoveSeconds(g),
  );
});

// These synthetic scores isolate grouping and timing, not Stockfish accuracy.
// Both played lines and proposed continuations are legally replayed.
const mateSetup = "e4 e5 Bc4 Nc6 Qh5 {[%clk 0:00:12]} Nf6";
function sample(name: string, hour: number, body: string, color: "w" | "b" = "w", timeControl = "300+2") {
  const time = String(hour).padStart(2, "0") + ":00:00";
  return parseOne(
    `[White "Learner"]\n[Black "${name}"]\n[TimeControl "${timeControl}"]\n[Date "2026.05.15"]\n[StartTime "${time}"]\n[EndDate "2026.05.15"]\n[EndTime "${time}"]\n[Timezone "UTC"]\n\n${body}`,
    color,
  );
}
function fixture(game: Game, mistakes: Record<number, string> = {}): Analysis {
  const board = new Chess(game.fen);
  const positions: Evaluation[] = [];
  const moves = game.moves.map((san, i) => {
    const played = board.move(san);
    const pv = new Chess(played.before);
    const better = pv.move(mistakes[i + 1] ?? san);
    const cp = mistakes[i + 1] ? (played.color === "w" ? 620 : -620) : 0;
    const root: Evaluation = {
      depth: 10,
      cp,
      lines: [
        {
          san: better.san,
          uci: better.lan,
          pv: [better.san],
          cp,
          mate: pv.isCheckmate() ? (played.color === "w" ? 1 : -1) : undefined,
        },
      ],
    };
    positions.push(root);
    return assess(played, i + 1, root, mistakes[i + 1] ? { cp: -cp } : root.lines[0], false, {
      checked: true,
      playedPV: [san],
    });
  });
  positions.push({ depth: 10, cp: 0, lines: [] });
  return {
    engine: ENGINE_VERSION,
    settings: PRESETS.standard,
    positions,
    moves,
    accuracy: { w: null, b: null },
  };
}

test("themed recurrences require distinct games and positions and exercises start before the error", () => {
  const a = sample("A", 8, mateSetup + " Qd1 {[%clk 0:00:10]} 0-1");
  const b = sample("B", 9, mateSetup + " Qd1 0-1");
  const c = sample("C", 9, "a3 a6 " + mateSetup + " Qd1 0-1");
  const won = sample("D", 12, mateSetup + " Qxf7# 1-0");
  const again = sample("E", 13, mateSetup + " Qd1 0-1");
  const analyses = {
    [a.id]: fixture(a, { 7: "Qxf7#" }),
    [b.id]: fixture(b, { 7: "Qxf7#" }),
    [c.id]: fixture(c, { 9: "Qxf7#" }),
    [won.id]: fixture(won),
    [again.id]: fixture(again, { 7: "Qxf7#" }),
  };
  const rows = reports([a, b, c, won, again], analyses, [], identify);
  const exact = learnerPatterns([rows[0], rows[0], rows[1]], analyses, profile.study, start, catalog);
  expect(exact).toMatchObject({ games: 2, analyzed: 2, total: 8, timed: 2, repeated: 1 });
  expect(exact.topics.find((t) => t.topic === "mate")).toBeUndefined();
  expect(exact.topics.find((t) => t.opening)?.games).toBe(2);
  expect(exact.clock[0]).toMatchObject({ key: "low", total: 2, errors: 2, timed: 1, median: 4 });
  const report = learnerPatterns(rows.slice(0, 3), analyses, profile.study, start, catalog);
  const theme = report.topics.find((t) => t.topic === "mate");
  expect(theme).toMatchObject({ games: 3, positions: 2, type: "tactic" });
  if (!theme) throw Error("Missing mate theme");
  const exercises = errorSession(theme.items, {}, start);
  expect(exercises).toHaveLength(2);
  const q = exercises[0];
  expect(q).toMatchObject({ fen: analyses[a.id].moves[6].fen, ply: 6, last: "g8f6", solutions: ["Qxf7#"] });
  expect([q.title.es, q.detail.es, q.title.en, q.detail.en].join(" ")).not.toContain("Qxf7");
  const study = review(profile.study, q, true, false, start);
  expect(errorSession(theme.items, study.memory, start, 1)[0].fen).toBe(exercises[1].fen);
  expect(learnerPatterns(rows, analyses, study, start + 4 * 3600000, catalog)).toMatchObject({
    returns: 2,
    comparable: 2,
    applied: 1,
    repeatedLater: 1,
  });
});

test("phase, seat and speed use the learner's decisions only, with conservative exclusions", () => {
  const black = sample("F", 10, "e4 e5 Nf3 Nc6 Bc4 Nf6 1-0", "b", "60");
  const other = sample("G", 10, "d4 d5 c4 e6 Nc3 Nf6 1-0", "w", "600");
  const demo: Game = { ...sample("H", 10, "d4 Nf6 0-1"), provider: "demo" };
  const missing = sample("I", 12, "e4 c5 1-0");
  const analyses = {
    [black.id]: fixture(black, { 1: "a3", 4: "Nf6" }),
    [other.id]: fixture(other),
    [demo.id]: fixture(demo),
  };
  analyses[black.id].moves[1].grade = "forced";
  analyses[black.id].moves[3].phase = "middlegame";
  analyses[black.id].moves[5].depth = 5;
  analyses[other.id].moves[0].grade = "uncertain";
  analyses[other.id].moves[4].phase = "endgame";
  const data = learnerPatterns(
    reports([black, other, demo, missing], analyses, [], identify),
    analyses,
    profile.study,
    start,
    catalog,
  );
  expect(data).toMatchObject({ games: 3, analyzed: 2, total: 3, initial: 3, timed: 0 });
  expect(data.color.map((g) => [g.key, g.total, g.errors])).toEqual([
    ["b", 1, 1],
    ["w", 2, 0],
  ]);
  expect(data.control.map((g) => [g.key, g.total])).toEqual([
    ["bullet", 1],
    ["rapid", 2],
  ]);
  expect(data.phase.map((g) => g.key).sort()).toEqual(["endgame", "middlegame", "opening"]);
  expect(data.first[0].move.ply).toBe(4);
  expect(data.costly).toHaveLength(1);
});

test("the learning contract accepts all four plan budgets without truncating the long plan", () => {
  for (const minutes of [5, 10, 15, 30] as const)
    expect(contextFor({ lang: "es", minutes }).minutes).toBe(minutes);
  expect(() => contextFor({ lang: "es", minutes: 20 as 30 })).toThrow("duration");
  const planned = atlas.slice(0, 120).flatMap((line) => lesson(line, "w", "recall"));
  const plan = (seconds: number) =>
    guide({ ...profile, sessionSeconds: seconds }, profile.study.memory, [], start, planned, []);
  expect(plan(1800).budget).toBe(1800);
  expect(plan(1800).items.length).toBeGreaterThan(plan(900).items.length);
});

test("repeated structural changes compare the played pawn move with a legal alternative", () => {
  const a = sample("J", 9, "d4 c5 dxc5 1-0");
  const b = sample("K", 10, "a3 a6 d4 c5 dxc5 1-0");
  const analyses = { [a.id]: fixture(a, { 3: "e3" }), [b.id]: fixture(b, { 5: "e3" }) };
  const rows = reports([a, b], analyses, [], identify);
  const topics = () => learnerPatterns(rows, analyses, profile.study, start, catalog).topics;
  expect(topics().find((t) => t.topic === "doubled")).toMatchObject({
    type: "strategy",
    games: 2,
    positions: 2,
  });
  analyses[b.id].moves[4].checked = false;
  expect(topics().find((t) => t.topic === "doubled")).toBeUndefined();
});
