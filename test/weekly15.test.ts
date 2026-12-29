import { test, expect } from "vitest";
import { tourProfile } from "../src/application/tour";
import { reports, type Attempt } from "../src/domain/learning";
import { trends, windows } from "../src/application/trends";
import { identify } from "../src/infrastructure/eco";
import { ENGINE_VERSION, CLASSIFIER_VERSION, PRESETS } from "../src/domain/analysis";
import { Chess } from "chess.js";

const now = Date.UTC(2026, 11, 20, 12);
const oneDay = 86400000;

test.each(windows)("disjoint rolling %i-day periods exclude future and conflicting dates", (days) => {
  const p = tourProfile("en", now);
  p.games = p.games.slice(0, 6).map((g, i) => ({
    ...g,
    completedAt: [
      now,
      now - days * oneDay,
      now - 2 * days * oneDay,
      now + 1,
      now - 1,
      now - days * oneDay - 1000,
    ][i],
    confidence: i === 4 ? ("conflict" as const) : undefined,
  }));
  const attempt = (daysAgo: number, assisted = false): Attempt => ({
    at: now - daysAgo * oneDay,
    key: "sample",
    correct: true,
    assisted,
    xp: 0,
    due: true,
  });
  p.study.history = [
    attempt(-1),
    attempt(2 * days),
    attempt(days),
    attempt(2, true),
    attempt(0),
    attempt(0.01),
  ];
  const rows = reports(p.games, p.analyses, p.lines, identify);
  const r = trends(p, [...rows, ...rows], now, days, "", "", "");
  expect(r.current.rows.map((x) => x.game.id)).toEqual([p.games[0].id]);
  expect(r.previousPeriod.rows.map((x) => x.game.id)).toEqual([p.games[1].id, p.games[5].id]);
  expect(r.history).toHaveLength(3);
  expect(r.current.activeDays).toBe(2);
  expect(r.current.independent).toBe(2);
  expect(r.previousPeriod.independent).toBe(1);
  expect(r.previousPeriod.reviews).toHaveLength(1);
  expect(r.current.reviews).toHaveLength(2);
  expect(r.current.recalled).toBe(1);
  expect(r.previousPeriod.counts.accuracy).toBeNull();
  expect(r.reportFacts().games).toHaveLength(3);
  expect(r.reportFacts().training).toHaveLength(4);
  expect(JSON.stringify(r.reportFacts())).not.toContain("Tempo");
  expect(r.reportFacts()).not.toHaveProperty("repertoire");
});

test("compares verified opening decisions from the player perspective, not opponent errors", () => {
  const p = tourProfile("en", now);
  const history = [p.games[0], { ...p.games[3], completedAt: now - 9 * oneDay }];
  for (const g of history) {
    const board = new Chess();
    p.analyses[g.id] = {
      engine: ENGINE_VERSION,
      classifier: CLASSIFIER_VERSION,
      settings: PRESETS.standard,
      positions: [],
      accuracy: { w: null, b: null },
      moves: g.moves.map((san, i) => {
        const m = board.move(san);
        const bad = m.color === "w" && i === 0;
        return {
          ply: i + 1,
          fen: m.before,
          san,
          uci: m.lan,
          color: m.color,
          best: bad ? "Nf3" : san,
          solutions: [bad ? "Nf3" : san],
          grade: bad ? "major" : "optimal",
          depth: i === 3 ? 4 : 10,
          classification: bad ? "blunder" : "best",
          checked: true,
          phase: "opening",
          loss: bad ? 56 : 0,
          explanation: { en: "example", es: "ejemplo" },
        };
      }),
    };
  }
  const r = trends(p, reports(history, p.analyses, [], identify), now, 7, "", "", "");
  expect(r.current.errors).toHaveLength(1);
  expect(r.current.counts.accuracy).toBeLessThan(100);
  expect(r.current.counts.opening).toBe(4);
  expect(r.previousPeriod.errors).toHaveLength(0);
  expect(r.previousPeriod.counts.opening).toBe(2);
  expect(r.previousPeriod.counts.accuracy).toBe(100);
});
