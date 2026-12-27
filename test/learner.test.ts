import { expect, test } from "vitest";
import { Chess } from "chess.js";
import { assess, PRESETS, ENGINE_VERSION, type Analysis } from "../src/domain/analysis";
import { day, dueList, review } from "../src/domain/learning";
import { exerciseKey } from "../src/domain/courses";
import { parseOne } from "../src/domain/pgn";
import { applyReview, mergeLibrary } from "../src/application/learner";
import { initial, migrate } from "../src/application/profile";
test("automatically enqueue missed decisions once and reject mismatched backups", () => {
  const game = parseOne("1. f3 0-1", "w");
  const board = new Chess();
  const move = board.move("f3");
  const position = { depth: 7, cp: 5, lines: [{ cp: 5, uci: "e2e4", san: "e4", pv: ["e4"] }] };
  const m = assess(move, 1, position, { cp: -220 }, false);
  const a: Analysis = {
    engine: ENGINE_VERSION,
    settings: PRESETS.quick,
    moves: [m],
    positions: [position, { depth: 7, cp: -220, lines: [] }],
    accuracy: { w: 10, b: null },
  };
  const start = { ...initial("es"), games: [game] };
  const now = Date.now();
  const p = migrate({ ...start, ...applyReview(start, game, a, now) });
  const due = dueList(p.study.memory, now);
  expect(due).toHaveLength(1);
  expect(p.study.history).toHaveLength(0);
  const attempt = { ...p, study: review(p.study, due[0], true, false, now) };
  const retry = { ...attempt, ...applyReview(attempt, game, a, now + 1000) };
  expect(Object.keys(retry.study.memory)).toHaveLength(1);
  expect(dueList(retry.study.memory, now + 1000)).toHaveLength(0);
  const card = retry.study.memory[exerciseKey(due[0])].card;
  const lapse = review(retry.study, due[0], false, false, +card.dueAt);
  expect(lapse.memory[exerciseKey(due[0])].card.lapses).toBe(1);
  expect(migrate(JSON.parse(JSON.stringify({ ...retry, study: lapse }))).study).toEqual(lapse);
  expect(day(+card.dueAt)).toBeGreaterThan(day(now));
  expect(() => migrate({ ...retry, saved: [{ ...due[0], solutions: ["d4"] }] })).toThrow();
  expect(mergeLibrary(retry, [], undefined).study?.memory).toEqual({});
  const weak: Analysis = { ...a, moves: [{ ...m, depth: 2, grade: "uncertain", solutions: [] }] };
  const practiced = { ...retry, saved: due };
  expect(applyReview(practiced, game, weak, now + 2000)).toEqual({});
  const allowed = applyReview(practiced, game, weak, now + 2000, () => true);
  expect(allowed.saved).toEqual([]);
  expect(allowed.study?.memory).toEqual({});
  expect(allowed.study?.history).toEqual(practiced.study.history);
});
