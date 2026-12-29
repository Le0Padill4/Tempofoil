import { Chess } from "chess.js";
import { expect, it } from "vitest";
import { accuracyDetail } from "../src/domain/accuracy";
import { relativePerformance } from "../src/domain/performance";
import { CLASSIFIER_VERSION, expectedLoss, needsVerification } from "../src/domain/classification";
import {
  analysisSchema,
  assess,
  ENGINE_VERSION,
  PRESETS,
  type Analysis,
  type Assessment,
  type Evaluation,
} from "../src/domain/analysis";
import { parseOne } from "../src/domain/pgn";
import type { Game } from "../src/domain/game";

const game: Game = {
  ...parseOne(
    "1. e4 e5 2. Nf3 Nc6 3. Bc4 Bc5 4. c3 Nf6 5. d4 exd4 6. cxd4 Bb4+ 7. Bd2 Bxd2+ 8. Nbxd2 d5 9. exd5 Nxd5 10. O-O O-O 11. Re1 Be6 12. Ne4 h6 1/2-1/2",
    "w",
  ),
  id: "present",
  provider: "chess.com",
  timeClass: "rapid",
  timeControl: "600",
  white: "alba",
  black: "jorge",
  date: 2000,
};
function analysisFor(loss: number): Analysis {
  const b = new Chess();
  const positions: Evaluation[] = [];
  const moves = game.moves.map((san, i) => {
    const other = b.moves({ verbose: true }).find((m) => m.san !== san);
    if (!other) throw Error("Fixture needs two options");
    const m = b.move(san);
    const best = loss ? other : m;
    const second = loss ? m : other;
    const lines = [best, second].map((q, n) => ({
      uci: q.lan,
      san: q.san,
      pv: [q.san],
      cp: 0,
      wdl: [0, 1000 - n * 20 * loss, n * 20 * loss] as [number, number, number],
    }));
    if (m.color === "b") lines[1].wdl.reverse();
    const root = { cp: 0, depth: 14, lines };
    positions.push(root);
    return assess(m, i + 1, root, lines[loss ? 1 : 0], false, { checked: true, stability: "consistent" });
  });
  positions.push({ cp: 0, depth: 14, lines: [] });
  return analysisSchema.parse({
    engine: ENGINE_VERSION,
    classifier: CLASSIFIER_VERSION,
    settings: PRESETS.standard,
    positions,
    moves,
    accuracy: { w: null, b: null },
  });
}
const baseline = analysisFor(4);
const clean = analysisFor(0);
const weak = analysisFor(8);
const earlier = (g = game, n = 5) => {
  const games = Array.from({ length: n }, (_, i) => ({ ...g, id: "g" + i, date: 100 + i }));
  return { games, analyses: Object.fromEntries(games.map((g) => [g.id, baseline])) };
};
const edit = (report: Analysis, changes: Partial<Assessment>) => ({
  ...report,
  moves: report.moves.map((m) => ({ ...m, ...changes })),
});

it("compares expected loss, independent of actual result, ratings, seat or learning level", () => {
  for (const color of ["w", "b"] as const) {
    const g = { ...game, color };
    const history = earlier(g);
    const better = relativePerformance(g, clean, history);
    expect(better).toMatchObject({
      speed: "rapid",
      status: "higher",
      previous: 5,
      loss: 0,
      usual: 4,
      compared: 12,
    });
    expect(
      relativePerformance({ ...g, result: "1-0", whiteRating: 2250, blackRating: 600 }, clean, history),
    ).toEqual(better);
    expect(relativePerformance(g, weak, history)).toMatchObject({ status: "lower", loss: 8, usual: 4 });
    expect(relativePerformance(g, baseline, history)).toMatchObject({ status: "similar" });
  }
});
it("does not mix controls, platforms, identities, bots, duplicate reports, later or tied times", () => {
  const history = earlier(game, 4);
  const extras: Game[] = [
    { ...game, white: "luz", date: 4 },
    { ...game, provider: "lichess", date: 4 },
    { ...game, bot: true, date: 4 },
    { ...game, confidence: "conflict", date: 4 },
    { ...game, timeClass: "bullet", date: 4 },
    { ...game, timeClass: "blitz", date: 4 },
    { ...game, timeClass: "daily", date: 4 },
    { ...game, date: 2001 },
    { ...game, date: 2000 },
  ];
  for (const [i, g] of extras.entries()) {
    const id = "other" + i;
    history.games.push({ ...g, id });
    history.analyses[id] = baseline;
  }
  history.games.push(history.games[0]);
  expect(relativePerformance(game, clean, history)).toMatchObject({ status: "history", previous: 4 });
  for (const timeClass of ["bullet", "blitz", "rapid", "daily"] as const) {
    const g = { ...game, timeClass };
    expect(relativePerformance(g, clean, earlier(g, 25))).toMatchObject({
      status: "higher",
      previous: 20,
      speed: timeClass,
    });
  }
});
it("withholds comparisons on sparse, unrelated, forced, shallow or unstable evidence", () => {
  const history = earlier();
  for (const changes of [
    { grade: "forced" },
    { grade: "uncertain" },
    { stability: "changed" },
    { depth: 6 },
    { played: undefined },
  ] as const) {
    const value = relativePerformance(game, edit(clean, changes), history);
    expect(value.status).toBe("evidence");
    expect(value.loss).toBeUndefined();
  }
  expect(relativePerformance(game, edit(clean, { phase: "endgame" }), history).status).toBe("match");
  expect(relativePerformance({ ...game, bot: true }, clean, history).status).toBe("bot");
  expect(relativePerformance({ ...game, moves: game.moves.slice(0, 6) }, clean, history).status).toBe(
    "short",
  );
  expect(relativePerformance({ ...game, date: 0 }, clean, history).status).toBe("undated");
  expect(
    relativePerformance(
      game,
      { ...clean, pipeline: { version: 1, stage: "preliminary", critical: [], verified: [] } },
      history,
    ).status,
  ).toBe("evidence");
  expect(relativePerformance(game, edit(clean, { stability: "limited" }), history).status).toBe("higher");
  const won = {
    ...clean,
    positions: clean.positions.map((r, i) => ({
      ...r,
      lines: r.lines.map((l) => ({
        ...l,
        wdl: (i % 2 ? [0, 0, 1000] : [1000, 0, 0]) as [number, number, number],
      })),
    })),
  };
  expect(relativePerformance(game, won, history).status).toBe("evidence");
});
it("never hides a large mistake in a high average and retains the historical score without WDL details", () => {
  const good = clean.moves[0];
  const run = Array<Assessment>(39).fill(good);
  const bad = { ...good, loss: 100, expectedLoss: 1 };
  const summary = accuracyDetail([...run, bad]);
  expect(summary).toMatchObject({
    eligible: 40,
    confidence: "high",
    minimumDepth: 14,
    worst: 100,
    excluded: 0,
  });
  expect(summary.value).toBeGreaterThan(85);
  expect(summary.value).toBeLessThan(97);
  expect(accuracyDetail([...run, bad].map((m) => ({ ...m, played: undefined }))).value).toBe(98);
  expect(
    accuracyDetail([
      { ...good, grade: "forced" },
      { ...good, grade: "uncertain" },
      { ...good, depth: 2 },
    ]),
  ).toMatchObject({ eligible: 0, excluded: 3, minimumDepth: 0, value: null });
  expect(accuracyDetail([good])).toMatchObject({ value: 100, confidence: "low" });
  expect(accuracyDetail(clean.moves, "b")).toMatchObject({
    value: 100,
    eligible: 12,
    confidence: "moderate",
  });
});
it("compares on a common scale when a distribution is unavailable and investigates saturated scores", () => {
  const m = new Chess().move("e4");
  expect(expectedLoss({ cp: 175, wdl: [900, 100, 0] }, { cp: 175 }, "w")).toBe(0);
  const root = {
    depth: 14,
    cp: 800,
    lines: [{ san: "d4", uci: "d2d4", pv: ["d4"], cp: 800, wdl: [1000, 0, 0] as [number, number, number] }],
  };
  const played = { cp: 500, wdl: [1000, 0, 0] as [number, number, number] };
  expect(needsVerification(m, root, played, [])).toBe(true);
  expect(assess(m, 1, root, played, false).classification).not.toBe("best");
  expect(analysisSchema.safeParse({ ...clean, classifier: "tempofoil-wdl/3" }).success).toBe(true);
});
it("declines an unverified or unstable sacrifice even when a legal check follows", () => {
  const b = new Chess("r3r2k/4N1pp/8/1q6/7Q/8/5PK1/5R2 w - - 0 1");
  const other = b.moves({ verbose: true }).find((m) => m.san !== "Qxh7+");
  if (!other) throw Error("Fixture needs two options");
  const m = b.move("Qxh7+");
  const pv = ["Qxh7+", "Kxh7", "Rh1+"];
  const root = {
    depth: 14,
    cp: 0,
    lines: [
      { san: m.san, uci: m.lan, pv, cp: 0 },
      { san: other.san, uci: other.lan, pv: [other.san], cp: -320 },
    ],
  };
  const result = assess(m, 1, root, { cp: 0 }, false, { checked: true, playedPV: pv });
  expect(result.classification).not.toBe("brilliant");
  const changed = assess(m, 1, root, { cp: 0 }, false, { checked: true, playedPV: pv, stability: "changed" });
  expect(changed.classification).toBe("best");
});
