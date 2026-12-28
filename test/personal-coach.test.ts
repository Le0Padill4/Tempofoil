import { expect, test } from "vitest";
import { Chess } from "chess.js";
import { personalCoach } from "../src/application/personalCoach";
import { initial, migrate } from "../src/application/profile";
import { assess, PRESETS, ENGINE_VERSION, type Analysis } from "../src/domain/analysis";
import { positionKey } from "../src/domain/eco";
import { review, reports } from "../src/domain/learning";
import { book } from "../src/domain/courses";
import { makeLine } from "../src/domain/repertoire";
import { parseOne } from "../src/domain/pgn";
import { lookup, identify, continuations } from "../src/infrastructure/eco";

const catalog = { lookup, continuations };
const profile = { ...initial("es"), elo: 1200, tempo: "rapid" as const };
const now = Date.UTC(2026, 3, 19, 16);
const games = (index: number, start = "10:00:00", moves = "1. e4 c6 2. d4 d5 3. e5 Bf5 4. Nf3 e6 1-0") =>
  parseOne(
    '[White "Learner"]\n[Black "B' +
      index +
      '"]\n[Date "2026.04.19"]\n[StartTime "' +
      start +
      '"]\n[EndDate "2026.04.19"]\n[EndTime "12:00:00"]\n[TimeControl "600"]\n[Timezone "UTC"]\n\n' +
      moves,
    "w",
  );
test("coach recommendations trace each source ply to a playable and restorable objective across 100 games", () => {
  const p = { ...profile, games: Array.from({ length: 100 }, (_, i) => games(i)) };
  const rows = reports([...p.games, p.games[0]], {}, [], identify);
  const result = personalCoach(p, rows, catalog, now, 7);
  expect(result.sample).toBe(100);
  expect(result.analyzed).toBe(0);
  expect(result.picks).toHaveLength(3);
  expect(result.picks.some((pick) => pick.move === "c6" || pick.move === "d5")).toBe(true);
  const items = result.picks.flatMap((pick) => pick.items);
  expect(new Set(items.map((q) => positionKey(q.fen))).size).toBe(items.length);
  for (const pick of result.picks) {
    expect(pick.count).toBe(100);
    expect(pick.sample).toBe(100);
    expect(pick.minutes).toBeGreaterThan(0);
    for (const [i, item] of pick.items.entries()) {
      const { row, ply } = pick.sources[i];
      const board = new Chess(row.game.fen);
      for (const san of row.game.moves.slice(0, ply)) board.move(san);
      expect(item.fen).toBe(board.fen());
      expect(item.source).toBe(row.game.id);
      expect(item.solutions.every((m) => board.moves().includes(m))).toBe(true);
    }
  }
  const study = review(profile.study, items[0], true, false, now);
  expect(migrate({ ...p, study }).study.history).toHaveLength(1);
  expect(personalCoach(p, rows, catalog, now, 7, "b").picks).toEqual([]);
});
test("counts attempts, timing and recall across adjacent periods without claiming improvement on small samples", () => {
  const study = Array.from({ length: 10 }, (_, i) => i).reduce(
    (s, i) => review(s, book[i % 5], i >= 4, i === 7, now - (i < 5 ? 86400000 : 0) - 5 + (i % 5)),
    profile.study,
  );
  for (const a of study.history) a.activeSeconds = 11;
  const report = personalCoach({ ...profile, study }, [], catalog, now, 1);
  expect(report.periods.current).toMatchObject({
    first: 4,
    attempts: 5,
    assists: 1,
    // The card answered correctly yesterday is not yet due.
    recalls: 4,
    retained: 3,
    measured: 5,
    activeSeconds: 55,
  });
  expect(report.periods.previous).toMatchObject({ first: 1, attempts: 5 });
  expect(report.periods.delta).toBe(60);
  expect(report.seconds).toBe(11);
  expect(report.estimated).toBe(false);
  expect(personalCoach({ ...profile, study }, [], catalog, now, 7).periods.delta).toBeUndefined();
  const failed = [0, 1, 2].reduce((s, i) => review(s, book[i], false, false, now - 1000), profile.study);
  const retry = personalCoach({ ...profile, study: failed }, [], catalog, now, 7);
  expect(retry.challenging).toBe(true);
  expect(retry.picks[0].kind).toBe("review");
  expect(retry.picks[0].items.length).toBeLessThanOrEqual(2);
});
test("overlaps, unknown starts, and demos never count as successful applications", () => {
  const g = games(1);
  const q = { ...book[0], fen: g.fen, solutions: ["e4"] };
  const study = review(profile.study, q, true, false, Date.UTC(2026, 3, 19, 9));
  const p = {
    ...profile,
    study,
    lines: [makeLine("Repertoire", "w", ["e4"])],
    games: [g, games(2, "08:00:00"), games(3, ""), { ...games(4), provider: "demo" as const }],
  };
  const rows = reports(p.games, {}, p.lines, identify);
  const result = personalCoach(p, rows, catalog, now, 7);
  expect(result.periods.current).toMatchObject({
    games: 3,
    applied: 1,
    encounters: 1,
    prepared: 3,
    adherent: 3,
  });
  expect(result.sample).toBe(3);
  expect(result.periods.previous.games).toBe(0);
});
test("supported missed mates become exercises at the player's exact decision, shallow analysis adds no tactical signal", () => {
  const sample = [
    games(1, "10:01:00", "1.e4 e5 2.Bc4 Nc6 3.Qh5 Nf6 4.Qd1 0-1"),
    games(2, "10:02:00", "1.e4 e5 2.Bc4 Nc6 3.Qh5 Nf6 4.Qd1 0-1"),
  ];
  const moves = sample[0].moves;
  const board = new Chess();
  const positions = moves.map((san, i) => {
    const candidate = i === 6 ? "Qxf7#" : san;
    const uci = new Chess(board.fen()).move(candidate).lan;
    board.move(san);
    const score = i === 6 ? { mate: 1, cp: 10000 } : { cp: 0 };
    return { ...score, depth: 10, lines: [{ ...score, uci, san: candidate, pv: [candidate] }] };
  });
  positions.push({ cp: 0, depth: 10, lines: [] });
  board.reset();
  const analysis: Analysis = {
    engine: ENGINE_VERSION,
    settings: PRESETS.quick,
    accuracy: { w: null, b: null },
    positions,
    moves: moves.map((san, i) =>
      assess(board.move(san), i + 1, positions[i], i === 6 ? positions[7] : positions[i], false),
    ),
  };
  const analyses = Object.fromEntries(sample.map((g) => [g.id, analysis]));
  const rows = reports(sample, analyses, [], identify);
  const result = personalCoach({ ...profile, games: sample, analyses }, rows, catalog, now, 7);
  expect(result.picks[0]).toMatchObject({ kind: "mate", sample: 2, count: 2 });
  expect(result.picks[0].items[0]).toMatchObject({ ply: 6, solutions: ["Qxf7#"] });
  expect(result.picks[0].items).toHaveLength(1);
  analysis.moves[6].depth = 4;
  expect(
    personalCoach({ ...profile, games: sample, analyses }, rows, catalog, now, 7).picks.some(
      (q) => q.kind === "mate",
    ),
  ).toBe(false);
});
