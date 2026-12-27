import { Chess } from "chess.js";
import { expect, test, vi } from "vitest";
import { commitResult, queueFor, remaining } from "../src/application/batch";
import { blend, propose } from "../src/application/plan";
import { initial, migrate, type Profile } from "../src/application/profile";
import { performanceSummary, subsets } from "../src/application/revision";
import { sameOpening, theory } from "../src/application/theory";
import { type Analysis, assess, BATCH_SETTINGS, ENGINE_VERSION, type Score } from "../src/domain/analysis";
import { exerciseKey, replay } from "../src/domain/courses";
import { lesson } from "../src/domain/education";
import { type Report, reports, review } from "../src/domain/learning";
import { parseOne } from "../src/domain/pgn";
import { byId, continuations, identify, lookup, exact } from "../src/infrastructure/eco";
import { importGames } from "../src/infrastructure/providers";

const now = Date.UTC(2026, 0, 1);
const sync = { provider: "chess.com", username: "learner", at: now, incomplete: false, limit: 100 } as const;
const advance = parseOne("1. e4 c6 2. d4 d5 3. e5 1-0", "w");
const alternate = parseOne("1. d4 d5 2. e4 c6 3. e5 1/2-1/2", "b");
const najdorf = parseOne("1. e4 c5 2. Nf3 d6 3. d4 cxd4 4. Nxd4 Nf6 5. Nc3 a6 0-1", "b");
const lineFor = (game: Report["game"]) => {
  const line = lookup(replay(game.moves, game.fen).at(-1)?.after ?? game.fen);
  if (!line) throw Error(game.pgn);
  return line;
};
const caro = lineFor(advance);
const sicilian = lineFor(najdorf);

test("sparse monthly archives extend past two years and stop at 100 unique eligible games", async () => {
  const base = "https://api.chess.com/pub/player/learner/games/";
  const months = Array.from(
    { length: 28 },
    (_, i) => base + new Date(Date.UTC(2023, i, 1)).toISOString().slice(0, 7).replace("-", "/"),
  );
  const remote = (id: number) => ({
    pgn: `[White "Learner"]\n[Black "Player${id}"]\n\n1. e4 e5 1-0`,
    rules: "chess",
    end_time: Date.UTC(2023, 2, 1) / 1000 + id,
  });
  const latest = { ...remote(100), end_time: Date.UTC(2025, 3, 1) / 1000 };
  const http = vi.fn(async (url: string) => {
    if (url === `${base}archives`) return Response.json({ archives: [months[2], ...months] });
    if (url === months.at(-1))
      return Response.json({ games: [latest, latest, { ...latest, rules: "chess960" }] });
    return Response.json({
      games: url === months[2] ? Array.from({ length: 100 }, (_, i) => remote(i)) : [],
    });
  });
  vi.stubGlobal("fetch", http);
  const progress: number[] = [];
  try {
    const report = await importGames("chess.com", "LEARNER", { onProgress: (n) => progress.push(n) });
    expect(http.mock.calls.map(([url]) => url)).toEqual([`${base}archives`, ...months.slice(2).reverse()]);
    expect(report).toMatchObject({ skipped: 1, incomplete: false });
    expect(progress).toEqual(Array.from({ length: 100 }, (_, i) => i + 1));
    expect(report.games.map((g) => g.black)).toEqual(
      Array.from({ length: 100 }, (_, i) => `Player${100 - i}`),
    );
  } finally {
    vi.unstubAllGlobals();
  }
});

test("batch windows isolate sources, match the actual playing side and cap the newest games", () => {
  const history = Array.from({ length: 102 }, (_, i) => ({
    ...advance,
    id: `id-${i}`,
    provider: "chess.com" as const,
    white: "LEARNER",
    date: i,
  }));
  const games: Profile["games"] = [
    ...history,
    advance,
    { ...alternate, provider: "demo" },
    { ...najdorf, provider: "chess.com", white: "Learner", black: "Other", date: now },
    { ...najdorf, id: "black", provider: "chess.com", black: "Learner", date: now },
  ];
  expect(queueFor(games, sync)?.ids).toEqual([
    "black",
    ...history
      .slice(3)
      .reverse()
      .map((g) => g.id),
  ]);
  expect(queueFor(games)?.ids).toEqual([advance.id]);
  expect(queueFor(games, { ...sync, provider: "lichess" })).toBeUndefined();
  expect(games[0]).toBe(history[0]);
});

test("batch callbacks cannot overwrite a paused, cancelled, replaced or already reviewed game", () => {
  const g = parseOne("1. f3 0-1", "w");
  // Synthetic evaluation isolates persistence and queue ordering from the worker.
  const root = { depth: 6, cp: 0, lines: [{ cp: 0, san: "e4", uci: "e2e4", pv: ["e4"] }] };
  const played = { depth: 6, cp: -250, lines: [] };
  const a: Analysis = {
    engine: ENGINE_VERSION,
    settings: BATCH_SETTINGS,
    positions: [root, played],
    moves: [assess(new Chess().move("f3"), 1, root, played, false)],
    accuracy: { w: 20, b: null },
  };
  const ids = [advance.id, "deleted", g.id];
  const p: Profile = { ...initial("es"), games: [g, advance], batch: { ids, state: "working" } };
  expect(remaining(p, g.id)).toEqual({ list: [advance, g], done: 0, first: g });
  for (const state of ["paused", "cancelled", "failed"] as const)
    expect(commitResult({ ...p, batch: { ids, state } }, g, a, now)).toBeUndefined();
  expect(commitResult({ ...p, batch: undefined }, g, a, now)).toBeUndefined();
  expect(commitResult({ ...p, batch: queueFor([advance]) }, g, a, now)).toBeUndefined();
  expect(commitResult(p, { ...g }, a, now)).toBeUndefined();
  const update = commitResult(p, g, a, now);
  const restored = migrate(JSON.parse(JSON.stringify({ ...p, ...update })));
  expect(remaining(restored, g.id)).toMatchObject({ first: { id: advance.id }, done: 1 });
  expect(commitResult(restored, restored.games[0], a, now + 1)).toBeUndefined();
  expect(restored.study.history).toHaveLength(0);
  expect(Object.values(restored.study.memory)).toHaveLength(1);
  expect(remaining({ ...restored, games: [restored.games[0]] })).toMatchObject({ first: undefined, done: 1 });
});

test("theory follows the cursor and preserves first departure across a transposition back into book", () => {
  const index = { lookup, continuations };
  const moves = replay(advance.moves);
  const before = theory(moves.slice(0, 4), advance.fen, index);
  expect(before.last?.name).toBe("Caro-Kann Defense");
  expect(before.departure).toBeUndefined();
  expect(before.choices.map((c) => c.san)).toContain("e5");
  const direct = theory(moves, advance.fen, index);
  expect(direct.last?.id).toBe(caro.id);
  expect(direct).toMatchObject({ bookEnd: 5, namedAt: 5, transposed: false });
  const indirect = theory(replay(alternate.moves), alternate.fen, index);
  expect(indirect.last?.id).toBe(caro.id);
  expect(indirect).toMatchObject({
    bookEnd: 3,
    namedAt: 5,
    transposed: true,
    departure: { index: 3, move: { color: "b", san: "c6" } },
  });
  expect(indirect.choices.map((c) => c.san)).toContain("Bf5");
  const out = theory(replay([...advance.moves, "a6", "Nf3"]), advance.fen, index);
  expect(out.departure?.choices.map((c) => c.san)).toContain("Bf5");
  expect(out.departure?.move.san).toBe("a6");
  const longer = parseOne("1. e4 c6 2. d4 d5 3. e5 Bf5 0-1", "w");
  expect(sameOpening([advance, alternate, longer, najdorf], caro)).toEqual([advance, longer]);
});

test("planning combines transpositions, scores results from the player's side and adjusts for Elo", () => {
  const base = reports([advance, alternate, najdorf], {}, [], identify);
  const combined = propose(base, 1200, lookup, now);
  expect(combined.map((r) => [r.line.id, r.count, r.points])).toEqual([
    [caro.id, 2, 1.5],
    [sicilian.id, 1, 1],
  ]);
  const rows = [base[0], { ...base[2], game: { ...najdorf, date: now - 120 * 86400000 } }];
  expect(propose(rows, 900, lookup, now)[0].line.id).toBe(caro.id);
  expect(propose(rows, 1800, lookup, now)[0].line.id).toBe(sicilian.id);
  expect(propose([{ ...base[0], opening: undefined }], 1200, lookup, now)).toEqual([]);
  expect(propose(base, 1200, () => undefined, now)).toEqual([]);
});

test("mixed plans interleave colors and lines, deduplicate selections, and skip impossible black turns", () => {
  const single = lineFor(parseOne("1. Nh3 1-0", "w"));
  const load: Parameters<typeof blend>[3] = (id, c, elo) => {
    const line = byId.get(id);
    return line ? lesson(line, c, "recall", elo) : [];
  };
  const plan = { ids: [single.id, caro.id, caro.id, sicilian.id], color: "both" as const };
  const short = blend(plan, 5, 1200, load);
  expect(short.map((q) => [q.line, q.ply])).toEqual([
    [`eco-${single.id}`, 0],
    [`eco-${caro.id}`, 0],
    [`eco-${caro.id}`, 1],
    [`eco-${sicilian.id}`, 0],
    [`eco-${sicilian.id}`, 1],
  ]);
  expect(blend(undefined, 5, 1200, load)).toEqual([]);
  expect(blend({ ids: [single.id], color: "b" }, 5, 1200, load)).toEqual([]);
  const beginner = blend(plan, 30, 700, load);
  expect(beginner).toHaveLength(9);
  const advanced = blend(plan, 30, 1800, load);
  expect(advanced).toHaveLength(16);
  expect(new Set(advanced.map(exerciseKey)).size).toBe(advanced.length);
});

// Use synthetic scores to isolate review categories. Replay both the historical and suggested moves.
function reportWithError(pgn: string, ply: number, best: string, root: Score, played: Score): Report {
  const game = parseOne(pgn, "w");
  const move = replay(game.moves)[ply - 1];
  const alt = new Chess(move.before).move(best);
  const evaluation = { ...root, depth: 10, lines: [{ ...root, san: alt.san, uci: alt.lan, pv: [best] }] };
  const error = assess(move, ply, evaluation, played, false, { checked: true });
  return { ...reports([game], {}, [], identify)[0], errors: [error] };
}
const train: Parameters<typeof subsets>[3] = (l, c) => lesson(l, c, "puzzle", 1200);

test("revision separates misses and blunders, restoring the decision before the historical move", () => {
  const mate = reportWithError(
    "1. e4 e5 2. Bc4 Nc6 3. Qh5 Nf6 4. Qd1 0-1",
    7,
    "Qxf7#",
    { cp: 10000, mate: 1 },
    { cp: 0 },
  );
  const loss = reportWithError("1. f3 e5 2. g4 Qh4# 0-1", 3, "e4", { cp: 0 }, { cp: -10000, mate: -1 });
  const [opening, blunders, misses, slips, other] = subsets(
    initial("es"),
    [mate, loss, loss],
    now,
    train,
    lookup,
  );
  expect(opening).toHaveLength(2);
  expect(blunders).toHaveLength(1);
  expect(blunders[0]).toMatchObject({ source: loss.game.id, ply: 2, last: "e7e5", solutions: ["e4"] });
  expect(misses).toHaveLength(1);
  expect(misses[0]).toMatchObject({ source: mate.game.id, ply: 6, last: "g8f6", solutions: ["Qxf7#"] });
  const before = new Chess(misses[0].fen);
  expect(before.moves()).toContain("Qd1");
  before.move(misses[0].solutions[0]);
  expect(before.isCheckmate()).toBe(true);
  expect([...slips, ...other]).toHaveLength(0);
  const opponent = { ...mate, game: { ...mate.game, color: "b" as const } };
  const equivalent = { ...loss, errors: [{ ...loss.errors[0], solutions: ["g4", "e4"] }] };
  expect(subsets(initial("es"), [opponent, equivalent], now, train, lookup).slice(0, 5).flat()).toEqual([]);
});

test("frequent and weak categories require player-side evidence, failed cards reflect the last attempt", () => {
  const p = initial("es");
  const rows = reports([advance, alternate], {}, [], identify);
  expect(subsets(p, rows, now, train, lookup)[5]).toEqual([]);
  const defeat = parseOne("1. e4 c6 2. d4 d5 3. e5 0-1", "w");
  const history = reports([advance, alternate, defeat], {}, [], identify);
  const [failed, solved] = train(caro, "w");
  p.study = review(p.study, failed, false, false, now);
  p.study = review(p.study, solved, false, false, now);
  p.study = review(p.study, solved, true, false, now + 60_000);
  const groups = subsets(p, history, now + 60_000, train, lookup);
  expect(groups[5]).toEqual(train(caro, "w"));
  expect(groups[6]).toEqual(train(caro, "w"));
  expect(groups[7]).toEqual([failed]);
  expect(groups[8]).toEqual([failed]);
});

test("performance separates colors, ignores removed lines and counts due and retained decisions", () => {
  const p = initial("es");
  const [white, second] = train(caro, "w");
  const [black] = train(caro, "b");
  const [unavailable] = train(sicilian, "w");
  for (const q of [white, second, black, unavailable]) p.study = review(p.study, q, true, false, now);
  const card = p.study.memory[exerciseKey(black)].card;
  card.scheduledDays = 14;
  const date = vi.spyOn(Date, "now").mockReturnValue(+card.dueAt);
  try {
    const find = (id: string) => (id === caro.id ? caro : undefined);
    const summary = performanceSummary(p, find);
    expect(summary.map((s) => [s.name, s.side, s.keys.size, s.due, s.retained])).toEqual([
      [caro.familyEs, "w", 2, 2, 0],
      [caro.familyEs, "b", 1, 1, 1],
    ]);
    expect(performanceSummary({ ...p, lang: "en" }, find)[0].name).toBe(caro.family);
  } finally {
    date.mockRestore();
  }
});

test("minor slips and mistakes remain separate while both increase opening risk", () => {
  const start: Score = { cp: 0, wdl: [0, 1000, 0] };
  const slip = reportWithError(advance.pgn, 5, "exd5", start, { cp: -50, wdl: [0, 860, 140] });
  const mistake = reportWithError(najdorf.pgn, 9, "f3", start, { cp: -120, wdl: [0, 700, 300] });
  const groups = subsets(initial("es"), [slip, mistake], now, train, lookup);
  expect(groups[3].map((q) => q.source)).toEqual([slip.game.id]);
  expect(groups[4].map((q) => q.source)).toEqual([mistake.game.id]);
  expect(groups[1]).toHaveLength(0);
  expect(groups[2]).toHaveLength(0);
  const quiet = { ...slip, errors: [] };
  const late = { ...slip, errors: slip.errors.map((m) => ({ ...m, phase: "endgame" as const })) };
  const ranking = (row: Report) => propose([row], 1200, lookup, now)[0];
  expect(ranking(slip).errors).toBe(1);
  expect(ranking(slip).score).toBeGreaterThan(ranking(quiet).score);
  expect(ranking(late).score).toBe(ranking(quiet).score);
});

test("an exact line prevails if a future release adds a second label at the same position", () => {
  const alias = { ...caro, id: "synthetic-alternate", moves: alternate.moves };
  const result = theory(replay(advance.moves), advance.fen, {
    lookup: (fen) => (lookup(fen)?.id === caro.id ? alias : lookup(fen)),
    continuations,
    exact,
  });
  expect(result.last?.id).toBe(caro.id);
  expect(result.transposed).toBe(false);
});
