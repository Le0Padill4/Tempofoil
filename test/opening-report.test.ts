import { makeLine } from "../src/domain/repertoire";
import { Chess } from "chess.js";
import { expect, test } from "vitest";
import { filter, initialFilters } from "../src/domain/insights";
import { reports } from "../src/domain/learning";
import { batchParser, parseOne } from "../src/domain/pgn";
import { personalStats, directDrill } from "../src/domain/personal-stats";
import { describeChoice, openingFindings, strongestRepertoire } from "../src/domain/opening-report";
import { assess, ENGINE_VERSION, PRESETS, type Analysis } from "../src/domain/analysis";
import { lookup, identify, continuations } from "../src/infrastructure/eco";
const index = { lookup, continuations };
const parse = batchParser();
const sample = (games: ReturnType<typeof parseOne>[], analyses: Record<string, Analysis> = {}) =>
  personalStats(reports(games, analyses, [], identify), analyses, index);

test("newest hundred of 102 completed games with independently specified actor frequencies", () => {
  const games = Array.from({ length: 102 }, (_, i) => {
    const moves =
      i < 2 ? "1. d4 d5" : i < 49 ? "1. e4 c5 2. Nf3" : i < 80 ? "1. e4 c6 2. d4 d5 3. e5" : "1. e4 c5 2. c3";
    const white = i < 49;
    const date = new Date(Date.UTC(2026, 0, i + 1)).toISOString().slice(0, 10).replaceAll("-", ".");
    const pgn = `[White "${white ? "Ana" : "Rival" + i}"]\n[Black "${white ? "Rival" + i : "Ana"}"]\n[UTCDate "${date}"]\n[UTCTime "12:00:00"]\n[UTCEndDate "${date}"]\n[UTCEndTime "12:10:00"]\n[Result "1-0"]\n\n${moves} 1-0`;
    return parse(pgn, white ? "w" : "b");
  });
  expect(games.every((g) => g.completedAt && g.startedAt && g.completedAt > g.startedAt)).toBe(true);
  const selected = filter([...games.slice(36), ...games.slice(0, 36)], initialFilters);
  expect(selected.map((g) => g.id)).toEqual(
    games
      .slice(2)
      .reverse()
      .map((g) => g.id),
  );
  const late = { ...games[0], completedAt: (games[101].completedAt ?? 0) + 1 };
  expect(filter([late, ...games.slice(1)], initialFilters)[0]).toBe(late);
  expect(filter([{ ...late, confidence: "conflict" }, ...games.slice(1)], initialFilters)[0]).toBe(
    games.at(-1),
  );
  const stats = sample([...selected, selected[0]]);
  expect(stats.overall).toMatchObject({ size: 100, wins: 47, losses: 53, analyzed: 0 });
  const count = (groups: typeof stats.mineFamilies, family: string) =>
    groups.find((g) => g.target.line.family === family)?.stats.size;
  expect(count(stats.mineFamilies, "Caro-Kann Defense")).toBe(31);
  expect(count(stats.mineFamilies, "Sicilian Defense")).toBe(22);
  expect(count(stats.theirFamilies, "Sicilian Defense")).toBe(47);
  expect(count(stats.theirFamilies, "Caro-Kann Defense")).toBeUndefined();
  expect(stats.myFirst.map((s) => [s.san, s.count])).toEqual([
    ["e4", 47],
    ["c6", 31],
    ["c5", 22],
  ]);
  expect(stats.theirFirst.map((s) => [s.san, s.count])).toEqual([
    ["e4", 53],
    ["c5", 47],
  ]);
  for (const actor of [stats.mineFamilies, stats.theirFamilies])
    expect(actor.reduce((sum, g) => sum + g.stats.size, 0)).toBe(100);
  expect(
    stats.theirs.find((g) => g.target.line.name === "Caro-Kann Defense: Advance Variation")?.stats.size,
  ).toBe(31);
  const defense = stats.theirFamilies.find((g) => g.target.line.family === "Sicilian Defense");
  if (!defense) throw Error("Missing opponent defense");
  const detail = describeChoice(defense, stats, {});
  expect(detail).toMatchObject({ responded: 47, replies: [{ item: "Nf3", count: 47 }], ply: 2 });
  expect(directDrill(defense.target.game, detail.ply, {}, index)).toMatchObject({
    fen: detail.fen,
    solutions: ["Nf3"],
  });
});
test("transposed move orders count once per player, with no attribution of the whole family to the other side", () => {
  const games = ["1.e4 c6 2.d4 d5 3.e5", "1.d4 d5 2.e4 c6 3.e5"].map((line) =>
    parseOne(line + " 1/2-1/2", "b"),
  );
  const stats = sample(games);
  expect(stats.mineFamilies[0].target.line.family).toBe("Caro-Kann Defense");
  expect(stats.mineFamilies[0].sample.map((c) => c.move.san)).toEqual(["c6", "c6"]);
  expect(stats.theirFamilies.some((c) => c.target.line.family === "Caro-Kann Defense")).toBe(false);
  expect(stats.theirs.find((c) => c.target.line.name.endsWith("Advance Variation"))?.stats.size).toBe(2);
});
test("only sufficient samples support trends and reliable moves, which require graded decisions", () => {
  const analyses: Record<string, Analysis> = {};
  const games = Array.from({ length: 10 }, (_, i) => {
    const g = parseOne(`[White "Ana"]\n[Black "Rival${i}"]\n\n1.e4 c5 2.Nf3 ${i < 5 ? "0-1" : "1-0"}`, "w");
    const b = new Chess();
    analyses[g.id] = {
      engine: ENGINE_VERSION,
      settings: PRESETS.standard,
      positions: [],
      accuracy: { w: 100, b: 100 },
      moves: g.moves.map((san, ply) => {
        const move = b.move(san);
        return assess(
          move,
          ply + 1,
          { cp: 20, depth: 10, lines: [{ san, pv: [san], uci: move.lan, cp: 20 }] },
          { cp: 20 },
          false,
        );
      }),
    };
    return { ...g, date: Date.UTC(2026, 0, 1 + i) };
  });
  expect(openingFindings(sample(games.slice(0, 4)), {}, {}).weak).toBeUndefined();
  expect(openingFindings(sample(games.slice(0, 5)), {}, {}).weak?.stats.score).toBe(0);
  expect(openingFindings(sample(games), {}, {}).dependable).toBeUndefined();
  const trends = openingFindings(sample(games, analyses), analyses, {});
  expect(trends.improving).toMatchObject({ before: 0, now: 100, recent: 5, earlier: 5 });
  expect(trends.dependable).toMatchObject({ reliable: 10, assessed: 10 });
  expect(trends.high).toBeUndefined();
  expect(trends.weak).toBeUndefined();
  expect(trends.strong).toBeUndefined();
  const won = openingFindings(sample(games.slice(5), analyses), analyses, {});
  expect(won.strong?.reliable).toBe(5);
  expect(won.improving).toBeUndefined();
  const line = makeLine("Sicilian", "w", ["e4", "c5", "Nf3"]);
  const rows = reports(games.slice(5), analyses, [], identify);
  expect(strongestRepertoire(rows, [line], analyses)).toMatchObject({ clean: 5, analyzed: 5, score: 100 });
  expect(strongestRepertoire(rows, [{ ...line, color: "b" }], analyses)).toBeUndefined();
  expect(strongestRepertoire(rows, [line], {})).toBeUndefined();
  expect(strongestRepertoire(rows, [{ ...line, moves: ["e4", "c5", "c3"] }], analyses)).toBeUndefined();
});
test("a scheduled interval alone is not evidence of actual retention or an independent answer", async () => {
  const { review } = await import("../src/domain/learning");
  const { coachPeriods } = await import("../src/domain/personalCoach");
  const game = parseOne("1.e4 c5 2.Nf3 1-0", "w");
  const q = directDrill(game, 0, {}, index);
  if (!q) throw Error("Missing e4 exercise");
  const stats = sample([game]);
  const now = Date.UTC(2026, 1, 1);
  const day = 86400000;
  const first = review({ memory: {}, history: [] }, q, true, false, now - 16 * day);
  const second = review(first, q, true, false, now - day);
  expect(openingFindings(stats, {}, second.memory).retainedChoice).toBeUndefined();
  expect(openingFindings(stats, {}, second.memory, second.history).retainedChoice).toBeDefined();
  const helped = review(second, q, true, true, now - 42);
  expect(openingFindings(stats, {}, helped.memory, helped.history).retainedChoice).toBeUndefined();
  const failed = review(helped, q, false, false, now - 20);
  const fixed = review(failed, q, true, false, now);
  const { current } = coachPeriods([], {}, fixed.history, [], now, 7);
  expect(current).toMatchObject({ seen: 0, recovered: 1, solvedWithHelp: 1, attempts: 4, first: 2 });
  const afterMistake = review(fixed, q, false, false, now + 1000);
  expect(coachPeriods([], {}, afterMistake.history, [], now + 1000, 7).current.recovered).toBe(0);
});
