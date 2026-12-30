import { Chess, DEFAULT_POSITION } from "chess.js";
import { describe, it, expect } from "vitest";
import { gameRating, typicalGameRating, canDeclarePace } from "../src/domain/game-rating";
import { quality, referenceSpeed, predict, type RatingModel } from "../src/domain/rating-quality";
import models from "../src/domain/strength-coefficients.json";
import {
  analysisSchema,
  assess,
  ENGINE_VERSION,
  PRESETS,
  type Analysis,
  type Evaluation,
} from "../src/domain/analysis";
import { parseOne } from "../src/domain/pgn";
import type { Game } from "../src/domain/game";

const game: Game = {
  ...parseOne(
    "1.e4 e5 2.Nf3 Nc6 3.Bc4 Bc5 4.c3 Nf6 5.d4 exd4 6.cxd4 Bb4+ 7.Bd2 Bxd2+ 8.Nbxd2 d5 9.exd5 Nxd5 10.O-O O-O 11.Re1 Be6 12.Ne4 h6 13.Nc5 Bc8 14.Ne5 Nxe5 15.dxe5 c6 16.Qg4 Bxg4 0-1",
    "w",
  ),
  white: "Nube",
  black: "Brisa",
  provider: "chess.com",
  date: 500,
  id: "active",
  timeControl: "600",
  timeClass: "rapid",
};

// Legal score sheet and hypothetical symmetric evaluations. Only one side
// loses 36 centipawns per turn. Nothing here represents a real player.
function report(losing?: "w" | "b"): Analysis {
  const board = new Chess();
  const positions: Evaluation[] = [];
  const moves = game.moves.map((san, i) => {
    const alternative = board.moves({ verbose: true }).find((m) => m.san !== san);
    if (!alternative) throw Error("Expected another legal move");
    const played = board.move(san);
    const first = played.color === losing ? alternative : played;
    const second = first === played ? alternative : played;
    const cp = !losing ? 0 : losing === "w" ? -36 * Math.ceil(i / 2) : 36 * Math.floor(i / 2);
    const lines = [first, second].map((m, rank) => ({
      san: m.san,
      uci: m.lan,
      cp: cp + rank * (played.color === "w" ? -36 : 36),
      pv: [m.san],
    }));
    const root = { cp, depth: 14, lines };
    positions.push(root);
    return assess(played, i + 1, root, first === played ? lines[0] : lines[1], false, {
      stability: "consistent",
      checked: true,
    });
  });
  const last = board.moves({ verbose: true })[0];
  const cp = !losing ? 0 : losing === "b" ? 576 : -576;
  positions.push({ depth: 14, cp, lines: [{ cp, san: last.san, uci: last.lan, pv: [last.san] }] });
  return analysisSchema.parse({
    engine: ENGINE_VERSION,
    settings: PRESETS.standard,
    moves,
    positions,
    accuracy: { w: null, b: null },
  });
}
const whiteLoses = report("w"),
  blackLoses = report("b"),
  even = report();

describe("single-game peer estimate", () => {
  it("scores both seats from their own decisions and conserves the game", () => {
    const before = JSON.stringify(whiteLoses);
    const low = gameRating(game, whiteLoses);
    const high = gameRating(game, whiteLoses, "b");
    expect(low.status).toBe("ready");
    expect(low.elo).toBeLessThan(high.elo as number);
    expect(low.elo).toBe(gameRating({ ...game, color: "b" }, blackLoses).elo);
    expect(high.elo).toBe(gameRating(game, blackLoses).elo);
    expect(JSON.stringify(whiteLoses)).toBe(before);
    expect(low.sample).toBeGreaterThanOrEqual(400);
    expect(low.mae).toBeGreaterThan(0);
    expect(low.within200).toBeGreaterThan(0);
    expect(low.within200).toBeLessThan(100);
  });
  it("does not leak the outcome, either account rating, rating delta or provider accuracy", () => {
    const other: Game = {
      ...game,
      whiteRating: 2400,
      blackRating: 3000,
      whiteRatingDiff: 25,
      blackRatingDiff: -24,
      result: "1-0",
      accuracies: { white: 100, black: 0 },
    };
    expect(gameRating(other, { ...whiteLoses, accuracy: { w: 100, b: 0 } })).toEqual(
      gameRating(game, whiteLoses),
    );
  });
  it("requires complete aligned standard evidence and never rates demos or bots", () => {
    const stage = { version: 1, stage: "preliminary", critical: [], verified: [] } as const;
    expect(gameRating(game, undefined).status).toBe("pending");
    expect(
      gameRating(game, { ...even, pipeline: { ...stage, critical: [], verified: [] } }).elo,
    ).toBeUndefined();
    for (const change of [
      { provider: "demo" as const },
      { bot: true },
      {
        perspectives: [
          { bot: true, date: 1, provider: "lichess" as const, color: "w" as const, timeControl: "600" },
        ],
      },
    ]) {
      expect(gameRating({ ...game, ...change }, even).status).toBe("bot");
    }
    for (const change of [
      { moves: game.moves.slice(0, 20) },
      { fen: DEFAULT_POSITION.replace(" w ", " b ") },
      { moves: ["a4", ...game.moves.slice(1)] },
      { timeControl: "1/86400" },
      { timeControl: "?", timeClass: undefined },
    ]) {
      expect(gameRating({ ...game, ...change }, even).elo).toBeUndefined();
    }
    for (const a of [
      { ...even, moves: even.moves.map((m) => ({ ...m, grade: "forced" as const })) },
      { ...even, moves: even.moves.map((m) => ({ ...m, stability: "changed" as const })) },
      { ...even, positions: even.positions.map((p) => ({ ...p, depth: 6 })) },
    ]) {
      expect(gameRating(game, a).elo).toBeUndefined();
    }
    expect(
      gameRating(game, {
        ...even,
        pipeline: { version: 1, stage: "insufficient", critical: [1], verified: [] },
      }).elo,
    ).toBeDefined();
  });
  it("withholds a score rather than ignoring an unresolved critical loss or a mismatched PV", () => {
    const changed = structuredClone(even);
    changed.moves[8].stability = "changed";
    expect(gameRating(game, changed).elo).toBeDefined();
    changed.moves[8].loss = 30;
    expect(gameRating(game, changed).status).toBe("unstable");
    changed.moves[8].played = { cp: -250 };
    changed.positions[9].cp = -250;
    changed.positions[9].lines[0].cp = -250;
    expect(gameRating(game, changed).elo).toBeLessThan(gameRating(game, even).elo as number);
    changed.moves[8].grade = "uncertain";
    expect(gameRating(game, changed).elo).toBeUndefined();
    expect(gameRating(game, changed, "b").elo).toBeDefined();
    const stale = structuredClone(even);
    stale.positions[8].cp += 1;
    expect(gameRating(game, stale).elo).toBeUndefined();
  });
  it("distinguishes winning, dropped wins, checkmate, forced moves and insufficient coverage", () => {
    const decisions = Array.from({ length: 10 }, (_, i) => ({
      ply: 2 * i + 5,
      before: 0,
      after: 0,
      forced: false,
      respondingToCheck: false,
    }));
    const extreme = decisions.map((d) => ({ ...d, before: 10000, after: 10000 }));
    expect(quality(extreme).features).toBeUndefined();
    expect(quality([...decisions, ...extreme])).toEqual(quality(decisions));
    const fall = quality(extreme.map((d) => ({ ...d, after: -10000 })));
    expect(fall.features?.at(-1)).toBeGreaterThan(0.99);
    expect(quality([...decisions.slice(0, 9), { ...decisions[9], forced: true }]).features).toBeUndefined();
    expect(
      quality([...decisions, ...decisions.slice(0, 3).map((d) => ({ ...d, unreliable: true }))]).features,
    ).toBeUndefined();
  });
  it("uses the rating pool cutoffs, including increments and unknown controls", () => {
    const speeds = [
      "15+0",
      "30",
      "60+2",
      "180",
      "180+8",
      "479",
      "480",
      "600",
      "1500",
      "1/86400",
      "0",
      "?",
    ].map((tc) => referenceSpeed(tc));
    expect(speeds).toEqual([
      "?",
      "bullet",
      "bullet",
      "blitz",
      "rapid",
      "blitz",
      "rapid",
      "rapid",
      "classical",
      "daily",
      "?",
      "?",
    ]);
    expect(referenceSpeed("?", "blitz")).toBe("blitz");
    expect(referenceSpeed("600", "daily")).toBe("daily");
  });
  it("enforces monotone bounded responses and calibrated cohorts for every supported speed", () => {
    for (const model of Object.values(models)) {
      expect(model.weights).toHaveLength(10);
      expect(model.weights.every((b) => b <= 0)).toBe(true);
      expect(
        model.peers.every(
          ([upper, lo, hi, count], i) => lo <= hi && count >= 50 && (!i || upper > model.peers[i - 1][0]),
        ),
      ).toBe(true);
      let prev = Infinity;
      for (let i = 0; i <= 100; i++) {
        const elo = predict(model, Array(10).fill(i / 100));
        expect(elo % 25).toBe(0);
        expect(elo).toBeLessThanOrEqual(prev);
        expect(elo).toBeGreaterThanOrEqual(400);
        prev = elo;
      }
    }
  });

  it("uses only valid previous clocks belonging to that player and uses a move-only fallback", () => {
    const rows = Array.from({ length: 14 }, (_, i) => ({
      ply: 2 * i + 5,
      before: 0,
      after: -10,
      forced: false,
      respondingToCheck: false,
    }));
    const readings = game.moves.map((_, i) => 600 - 3 * Math.floor(i / 2));
    const measure = (times: (number | null)[], control = "600+2") =>
      quality(rows, { control, readings: times, moves: game.moves });
    const measured = measure(readings);
    expect(measured.timed).toHaveLength(18);
    expect(measured.features).toEqual(quality(rows).features);
    // 3 seconds of net clock drop + 2 seconds increment per move.
    expect(measured.timed?.[10]).toBeCloseTo(Math.log1p((40 * 5) / 680));
    expect(measure(readings.map((t, i) => (i % 2 ? null : t)))).toEqual(measured);
    expect(measure(readings.map((t, i) => (i === 6 ? null : t))).timed).toBeUndefined();
    expect(measure(readings.map((t, i) => (i === 6 ? 610 : t))).timed).toBeUndefined();
    expect(measure(readings.slice(2)).timed).toBeUndefined();
    expect(measure(readings, "?").timed).toBeUndefined();
    expect(
      measure(
        readings.map(() => 600),
        "600",
      ).timed,
    ).toBeUndefined();
  });
  it("rates equivalent clock comments and Lichess centiseconds consistently", () => {
    const readings = game.moves.map((_, i) => 600 - 3 * Math.floor(i / 2));
    const pgn =
      game.moves
        .map((san, i) => {
          const clock = new Date(readings[i] * 1000).toISOString().slice(11, 19);
          return (i % 2 ? "" : i / 2 + 1 + ". ") + san + " {[%clk " + clock + "]}";
        })
        .join(" ") + " 0-1";
    const apiGame: Game = { ...game, provider: "lichess", clockCs: readings.map((t) => t * 100) };
    const { timed } = models.rapid as RatingModel & { timed?: RatingModel };
    for (const color of ["w", "b"] as const) {
      const result = gameRating(apiGame, even, color);
      expect(result.timed).toBe(!!timed);
      expect(result.elo).toBeDefined();
      expect(gameRating({ ...game, pgn }, even, color)).toEqual(result);
      expect(
        gameRating({ ...apiGame, clockCs: readings.map((t, i) => (i === 4 ? 90000 : t * 100)) }, even, color)
          .timed,
      ).toBe(color === "b" && !!timed);
    }
  });
  it("holds timing fixed when testing the effect of losses", () => {
    for (const model of Object.values(models) as (RatingModel & { timed?: RatingModel })[]) {
      if (!model.timed) continue;
      expect(model.timed.weights).toHaveLength(18);
      expect(model.timed.weights.slice(0, 10).every((b) => b <= 0)).toBe(true);
      const clocks = Array(8).fill(0.3);
      expect(predict(model.timed, [...Array(10).fill(0.2), ...clocks])).toBeLessThanOrEqual(
        predict(model.timed, [...Array(10).fill(0.1), ...clocks]),
      );
    }
  });
  it("accepts a declared PGN pace only until a real time control is supplied", () => {
    const plain: Game = { ...game, provider: "pgn", timeClass: undefined, timeControl: "?" };
    expect(canDeclarePace(plain)).toBe(true);
    expect(gameRating(plain, even).status).toBe("unsupported");
    const declared: Game = { ...plain, ratingPace: "rapid" };
    expect(gameRating(declared, even)).toEqual(gameRating(game, even));
    const actual: Game = { ...declared, timeControl: "180" };
    expect(canDeclarePace(actual)).toBe(false);
    expect(gameRating(actual, even).speed).toBe("blitz");
    const enriched: Game = {
      ...declared,
      perspectives: [{ provider: "chess.com", timeControl: "60", color: "w", date: 123 }],
    };
    expect(canDeclarePace(enriched)).toBe(false);
    expect(gameRating(enriched, even).speed).toBe("bullet");
    expect(gameRating({ ...declared, provider: "chess.com" }, even).elo).toBeUndefined();
    expect(canDeclarePace({ ...plain, bot: true })).toBe(false);
    expect(canDeclarePace({ ...plain, moves: plain.moves.slice(0, 10) })).toBe(false);
    expect(canDeclarePace({ ...plain, timeControl: "1/86400" })).toBe(false);
  });
  it("compares the same player only to unique earlier games on the same platform and tempo", () => {
    const a = gameRating(game, whiteLoses);
    const history = Array.from({ length: 6 }, (_, i) => ({ ...game, id: "g" + i, date: 10 + i }));
    const compare = (games: Game[]) =>
      typicalGameRating(
        game,
        whiteLoses,
        { games, analyses: Object.fromEntries(games.map((g) => [g.id, even])) },
        a,
      );
    expect(compare(history)).toMatchObject({ mean: gameRating(game, even).elo, n: 6 });
    const few = history.slice(0, 4);
    const last = history[5];
    expect(
      compare([
        ...few,
        ...few,
        { ...last, date: 501 },
        { ...last, white: "Otro" },
        { ...last, timeControl: "300" },
        { ...last, provider: "lichess" },
        { ...last, confidence: "conflict" },
      ]),
    ).toBeUndefined();
  });
});
