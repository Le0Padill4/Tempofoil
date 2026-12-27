import { Chess } from "chess.js";
import { expect, test } from "vitest";
import {
  CLASSIFIER_VERSION,
  ENGINE_VERSION,
  PRESETS,
  type Analysis,
  type Assessment,
} from "../src/domain/analysis";
import type { Game } from "../src/domain/game";
import { reports } from "../src/domain/learning";
import { parseOne } from "../src/domain/pgn";
import { directDrill, personalStats, ratingBand } from "../src/domain/personal-stats";
import { lookup, identify, continuations } from "../src/infrastructure/eco";

const index = { lookup, continuations };
const stats = (games: Game[], scores: Record<string, Analysis> = {}) =>
  personalStats(reports(games, scores, [], identify), scores, index);

test("White chose e4 and faced c5. Black chooses the defense.", () => {
  const g = parseOne("1. e4 c5 2. Nf3 1-0", "w");
  const white = stats([g, g]);
  expect(white.overall.size).toBe(1);
  expect(white.mine.some((c) => c.target.move.san === "e4")).toBe(true);
  expect(white.mine.some((c) => c.target.move.san === "c5")).toBe(false);
  expect(white.theirs.find((c) => c.target.line.name === "Sicilian Defense")?.target.move.san).toBe("c5");
  const black = stats([{ ...g, color: "b" }]);
  expect(black.mine.find((c) => c.target.line.name === "Sicilian Defense")?.target.index).toBe(1);
  expect(black.overall).toMatchObject({ winRate: 0, lossRate: 100, accuracy: null, meanCp: null });
  const response = directDrill(g, 2, {}, index);
  const b = new Chess();
  b.move("e4");
  b.move("c5");
  expect(response).toMatchObject({ fen: b.fen(), source: g.id, ply: 2, last: "c7c5", solutions: ["Nf3"] });
  expect(directDrill(g, 1, {}, index)).toBeUndefined();
});

test("a repeated label in Caro-Kann is not assigned to both players. The opponent chose Advance", () => {
  for (const moves of ["1. e4 c6 2. d4 d5 3. e5", "1. d4 d5 2. e4 c6 3. e5"]) {
    const black = stats([parseOne(moves + " 1/2-1/2", "b")]);
    expect(black.mine.find((c) => c.target.line.name === "Caro-Kann Defense")?.target.move.san).toBe("c6");
    expect(black.theirs.some((c) => c.target.line.name === "Caro-Kann Defense")).toBe(false);
    expect(
      black.theirs.find((c) => c.target.line.name === "Caro-Kann Defense: Advance Variation")?.target.move
        .san,
    ).toBe("e5");
    expect(black.overall).toMatchObject({ drawRate: 100 });
  }
});

test("results compare enough games per family and only opponent ratings", () => {
  const generate = (pgn: string, key: string) =>
    Array.from({ length: 5 }, (_, i) => ({
      ...parseOne(pgn, "w"),
      id: key + i,
      whiteRating: 2032,
      blackRating: 1250,
    }));
  const sicilian = generate("1. e4 c5 1-0", "a");
  const caro = generate("1. e4 c6 0-1", "b");
  expect(stats([...sicilian, ...caro.slice(1)]).comparison).toBeUndefined();
  const sample = stats([...sicilian, ...caro]);
  expect(sample.comparison?.best.name).toBe("Sicilian Defense");
  expect(sample.comparison?.weak.name).toBe("Caro-Kann Defense");
  expect(sample.ratings).toMatchObject([{ label: "1000–1399", winRate: 50, lossRate: 50, size: 10 }]);
  expect(ratingBand({ ...sicilian[0], color: "b" })).toBe("1800+");
  expect(ratingBand({ ...sicilian[0], blackRating: undefined })).toBe("?");
});

test("synthetic scores isolate player-relative accuracy, mate exclusion, repeated misses and the exact retry", () => {
  const g = parseOne("1. e4 e5 2. Bc4 Nc6 3. Qh5 Nf6 4. Qd1 0-1", "w");
  const b = new Chess();
  const moves: Assessment[] = g.moves.map((san, i) => {
    const m = b.move(san);
    const missed = i === 6;
    return {
      ply: i + 1,
      fen: m.before,
      san: m.san,
      uci: m.lan,
      color: m.color,
      best: missed ? "Qxf7#" : m.san,
      solutions: [missed ? "Qxf7#" : m.san],
      loss: missed ? 100 : 0,
      grade: missed ? "major" : "optimal",
      classification: missed ? "miss" : "best",
      depth: 10,
      phase: "opening",
      explanation: { en: "Checkmate", es: "Jaque mate" },
    };
  });
  const history: Analysis = {
    engine: ENGINE_VERSION,
    classifier: CLASSIFIER_VERSION,
    settings: PRESETS.standard,
    positions: [],
    moves,
    accuracy: { w: 75, b: 100 },
  };
  const reportsByGame = { [g.id]: history, repeated: history };
  const sample = stats([g, { ...g, id: "repeated" }], reportsByGame);
  expect(sample.overall).toMatchObject({ accuracy: 75, graded: 8, meanCp: null, sampled: 0, analyzed: 2 });
  expect(sample.misses).toMatchObject([{ index: 6, count: 2, san: "Qd1" }]);
  expect(sample.repeated).toMatchObject([{ index: 6, count: 2, san: "Qd1" }]);
  expect(directDrill(g, 6, reportsByGame, index)).toMatchObject({
    source: g.id,
    ply: 6,
    fen: moves[6].fen,
    last: "g8f6",
    solutions: ["Qxf7#"],
  });
  const positions = Array.from({ length: 21 }, () => ({ depth: 9, lines: [], cp: 75 }));
  const extra = { ...history, positions };
  const opposite = { ...g, color: "b" as const, id: "opposite" };
  const black = stats([opposite], { opposite: extra });
  expect(black.overall).toMatchObject({ accuracy: 100, graded: 3, sampled: 1, meanCp: -75 });
  expect(black.misses).toHaveLength(0);
  const mate = { ...extra, positions: positions.map((p) => ({ ...p, mate: 1 })) };
  expect(stats([g], { [g.id]: mate }).overall.sampled).toBe(0);
});
