import { expect, it } from "vitest";
import { parseOne } from "../src/infrastructure/import";
import {
  aggregate,
  groups,
  repeatedFirst,
  monthly,
  filter,
  initialFilters,
  controlGroup,
} from "../src/domain/insights";
import type { Report } from "../src/domain/learning";
import type { Exercise } from "../src/domain/courses";

const g = parseOne('[Date "2026.01.02"]\n[TimeControl "300+1"]\n\n1. f3 e5 2. g4 Qh4# 0-1', "w");
const text = { en: "test", es: "prueba" };
const departure: Exercise = {
  kind: "opening",
  fen: g.fen,
  solutions: ["e4"],
  title: text,
  hint: text,
  detail: text,
  ply: 0,
};
const first: Report = { game: g, covered: 0, total: 2, departure, errors: [] };
const second: Report = {
  ...first,
  game: { ...g, color: "b", date: Date.UTC(2026, 1, 3), id: "b" },
  covered: 2,
  departure: undefined,
};
const draw: Report = { ...first, game: { ...g, result: "1/2-1/2", id: "c", date: 0 }, covered: 1 };
it("counts wins from the player perspective, keeps samples and omits undated games from trends", () => {
  const rows = [first, second, draw];
  expect(aggregate(rows)).toEqual({
    wins: 1,
    draws: 1,
    losses: 1,
    total: 6,
    covered: 3,
    score: 50,
    coverage: 50,
  });
  expect(groups(rows, (r) => r.game.color).map(([side, items]) => [side, items.length])).toEqual([
    ["w", 2],
    ["b", 1],
  ]);
  expect(monthly(rows).map((s) => [s.period, s.score, s.size])).toEqual([
    ["2026-02", 100, 1],
    ["2026-01", 0, 1],
  ]);
  expect(aggregate([])).toMatchObject({ coverage: null, score: null });
});
it("counts repeated decisions only for the same played move and position", () => {
  const repeat = repeatedFirst([first, draw, second], "departure");
  expect(repeat).toMatchObject({ count: 2, move: "f3", ply: 0 });
  expect(
    repeatedFirst([first, { ...draw, game: { ...draw.game, moves: ["d4"] } }], "departure"),
  ).toBeUndefined();
});
it("filters by date, side, control, source, format and window. Unknown rating status is not casual", () => {
  const all = [g, { ...second.game, rated: true }, { ...draw.game, rated: false }];
  expect(filter(all, { ...initialFilters, limit: 1 })[0].id).toBe("b");
  expect(filter(all, { ...initialFilters, from: "2026-01-02", to: "2026-01-02" })).toEqual([g]);
  expect(filter(all, { ...initialFilters, color: "b", rated: "rated", time: "blitz" })).toHaveLength(1);
  expect(filter(all, { ...initialFilters, rated: "casual" })).toHaveLength(1);
  expect(filter(all, { ...initialFilters, source: "lichess" })).toHaveLength(0);
  expect(["1/86400", "600+5", "60", "1800", "?"].map(controlGroup)).toEqual([
    "daily",
    "rapid",
    "bullet",
    "classical",
    "?",
  ]);
});
