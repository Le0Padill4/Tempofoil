import { Chess } from "chess.js";
import { expect, test, vi } from "vitest";
import { applyReview, mergeLibrary } from "../src/application/learner";
import { initial, migrate } from "../src/application/profile";
import { type Analysis, assess, ENGINE_VERSION, PRESETS } from "../src/domain/analysis";
import { exerciseKey } from "../src/domain/courses";
import { day, dueList, review } from "../src/domain/learning";
import { parseOne } from "../src/domain/pgn";

function fixture(solutions = ["e4"]) {
  const game = parseOne("1. f3 0-1", "w");
  const board = new Chess();
  const move = board.move("f3");
  const lines = solutions.map((san) => ({ cp: 5, uci: new Chess().move(san).lan, san, pv: [san] }));
  const position = { depth: 7, cp: 5, lines };
  const m = assess(move, 1, position, { cp: -220 }, false);
  const a: Analysis = {
    engine: ENGINE_VERSION,
    settings: PRESETS.quick,
    moves: [m],
    positions: [position, { depth: 7, cp: -220, lines: [] }],
    accuracy: { w: 10, b: null },
  };
  return { game, a, m };
}

test("automatically enqueue missed decisions once and reject mismatched backups", () => {
  const { game, a, m } = fixture();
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

function practicedDecision() {
  const { game, a } = fixture();
  const now = Date.now();
  const start = { ...initial("es"), games: [game] };
  const p = migrate({ ...start, ...applyReview(start, game, a, now) });
  const [q] = dueList(p.study.memory, now);
  const profile = { ...p, study: review(p.study, q, true, false, now) };
  return { game, q, profile, at: now + 1000 };
}

test("replacing a practiced decision asks even when the number of cards stays the same", () => {
  const { game, q, profile, at } = practicedDecision();
  const { a } = fixture(["d4"]);
  const before = structuredClone(profile);
  const confirm = vi.fn(() => false);
  expect(applyReview(profile, game, a, at, confirm)).toEqual({});
  expect(confirm).toHaveBeenCalledTimes(1);
  expect(profile).toEqual(before);

  const accepted = migrate({ ...profile, ...applyReview(profile, game, a, at, () => true) });
  expect(Object.keys(accepted.study.memory)).toHaveLength(1);
  expect(accepted.study.memory[exerciseKey(q)]).toBeUndefined();
  expect(dueList(accepted.study.memory, at).map((e) => e.solutions)).toEqual([["d4"]]);
  expect(accepted.study.history).toEqual(profile.study.history);
});

test("adding a verified alternative keeps the FSRS card and historical answers", () => {
  const { game, q, profile, at } = practicedDecision();
  const { a } = fixture(["d4", "e4"]);
  const confirm = vi.fn(() => false);
  const updated = migrate({ ...profile, ...applyReview({ ...profile, saved: [q] }, game, a, at, confirm) });
  expect(confirm).not.toHaveBeenCalled();
  const next = updated.saved[0];
  expect(next.solutions).toEqual(["d4", "e4"]);
  expect(Object.keys(updated.study.memory)).toEqual([exerciseKey(next)]);
  expect(updated.study.memory[exerciseKey(next)].card).toEqual(profile.study.memory[exerciseKey(q)].card);
  expect(dueList(updated.study.memory, at)).toHaveLength(0);
  expect(updated.study.history).toEqual(profile.study.history);
});

test("an expansion cannot overwrite the existing schedule of a second game", () => {
  const { game, profile, at } = practicedDecision();
  const other = parseOne('[White "Second"]\n\n1. f3 0-1', "w");
  const { a } = fixture(["e4", "d4"]);
  const p = migrate({ ...profile, games: [game, other], ...applyReview(profile, other, a, at) });
  const [q] = dueList(p.study.memory, at);
  expect(q.source).toBe(other.id);
  const before = { ...p, study: review(p.study, q, true, false, at) };
  expect(Object.keys(before.study.memory)).toHaveLength(2);
  expect(applyReview(before, game, a, at)).toEqual({});
  const accepted = migrate({ ...before, ...applyReview(before, game, a, at, () => true) });
  const key = exerciseKey(q);
  expect(accepted.study.memory).toEqual({ [key]: before.study.memory[key] });
  expect(accepted.study.history).toEqual(before.study.history);
});

test("an upgrade preserves the prior report with its original precision, without recursive history", () => {
  const { game, a } = fixture();
  const old = { ...a, classifier: "tempofoil-wdl/2" as const };
  const fresh = { ...a, classifier: "tempofoil-wdl/4" as const, accuracy: { w: 20, b: null } };
  const p = { ...initial("es"), games: [game], analyses: { [game.id]: old } };
  const updated = migrate({ ...p, ...applyReview(p, game, fresh, Date.now()) });
  expect(updated.analyses[game.id].previousReports).toEqual([old]);
  const other = migrate({ ...updated, ...applyReview(updated, game, fresh, Date.now()) });
  expect(other.analyses[game.id].previousReports).toEqual([fresh, old]);
  expect(mergeLibrary(other, [], undefined).analyses).toEqual({});
});
