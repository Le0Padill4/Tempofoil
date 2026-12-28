import { Chess } from "chess.js";
import { test, expect } from "vitest";
import { bishopChallenge, hintFor, teachingLevel, safeContext } from "../src/domain/teaching";
import { cause } from "../src/domain/dossier-cause";
import { retryFocus } from "../src/domain/openingFeedback";
import { book, exerciseKey } from "../src/domain/courses";
import { sessionOutcomes } from "../src/domain/sessionOutcomes";
import { initial, migrate } from "../src/application/profile";
import { checkpoint } from "../src/application/training";
import { freshAttempt, submitMove } from "../src/application/practice";

function before(moves: string) {
  const b = new Chess();
  for (const move of moves.split(" ").filter(Boolean)) b.move(move, { strict: true });
  return b;
}
test("the bishop challenge is keyed by legal position and target, never a catalog row id", () => {
  const game = before("e4 e5 Nf3 Nc6");
  expect(bishopChallenge(game.fen(), "Bc4")).toBe(true);
  expect(bishopChallenge(before("Nf3 Nc6 e4 e5").fen(), "Bc4")).toBe(true);
  expect(bishopChallenge(game.fen(), "Bb5")).toBe(false);
  expect(bishopChallenge(before("e4 e5").fen(), "Bc4")).toBe(false);
  expect(safeContext("…3.Ac4", "Bc4")).toBeUndefined();
  expect(safeContext("3.Bc4", "Bc4")).toBeUndefined();
  expect(safeContext("3.Bb5", "Bc4")).toEqual("3.Bb5");
});
test("the same hint protocol works for either side, castling and promotion", () => {
  for (const [fen, answer] of [
    [before("e4").fen(), "c6"],
    [before("e4 e5 Nf3 Nc6 Bc4 Nf6").fen(), "O-O"],
    ["8/P6k/8/8/8/8/8/K7 w - - 0 1", "a8=Q"],
  ]) {
    const { from, to, lan } = new Chess(fen).move(answer, { strict: true });
    for (const lang of ["en", "es"] as const) {
      const first = hintFor(fen, answer, 1, lang);
      expect(first?.text).not.toContain(to);
      expect(first?.marks).toBeUndefined();
      expect(hintFor(fen, answer, 2, lang)?.marks).toEqual([from]);
      expect(hintFor(fen, answer, 3, lang)?.marks).toEqual([to]);
      for (let n = 0; n < 4; n++) expect(hintFor(fen, answer, n, lang)?.arrow).toBeUndefined();
      expect(hintFor(fen, answer, 4, lang)?.arrow).toBe(lan);
    }
  }
});
test("two missed decisions lower complexity, clean recalls raise it, exposed answers never do", () => {
  const event = { key: "a", at: 1, correct: true, assisted: false, xp: 0, due: false };
  const miss = { ...event, correct: false };
  expect(teachingLevel(1200, [miss, miss], "a").min).toBe(1000);
  expect(teachingLevel(1200, [miss, miss], "b").min).toBe(1200);
  expect(teachingLevel(1200, [event, event, event], "a").min).toBe(1400);
  expect(
    teachingLevel(
      1200,
      [event, event, event].map((a) => ({ ...a, assisted: true })),
      "a",
    ).min,
  ).toBe(1200);
  expect(teachingLevel(1200, [miss, miss], "a", 2000).min).toBe(2000);
});
test("session evidence survives migration and ignores unrelated records, skips and duplicate retries", () => {
  const exercise = book[2];
  const q = { items: [exercise, book[3]], mode: "daily" as const };
  const p = initial("es");
  const assisted = submitMove(exercise, "daily", { ...freshAttempt(), hint: 4 }, exercise.solutions[0]);
  const updated = checkpoint(p, q, 100, 0, assisted.attempt, {
    exercise,
    assisted: assisted.assisted,
    correct: assisted.correct,
  });
  const next = migrate(JSON.parse(JSON.stringify({ ...p, ...updated })));
  expect(next.session?.attempt?.hint).toBe(4);
  const history = next.study.history;
  expect(history[0]).toMatchObject({ key: exerciseKey(exercise), assisted: true, hinted: true, xp: 0 });
  const outcomes = sessionOutcomes(q.items, next.session?.evidence, history);
  expect(outcomes).toHaveLength(1);
  expect(outcomes[0]).toMatchObject({ assisted: true, clean: false, improved: false });
  const clean = { ...history[0], at: 200, assisted: false, hinted: false };
  expect(sessionOutcomes(q.items, { 0: 200 }, [...history, clean])[0]).toMatchObject({
    clean: true,
    improved: true,
  });
  expect(sessionOutcomes(q.items, {}, history)).toEqual([]);
  expect(sessionOutcomes(q.items, { 1: 100 }, history)).toEqual([]);
});
test("causal notes distinguish mate, checks, and the king's actual shelter", () => {
  for (const [moves, san, kind] of [
    ["f3 e5 g4", "Qh4#", "mate"],
    ["e4 e5 Nf3 Nc6 Bc4 Nf6", "O-O", "castle"],
    ["e4 e5 Nf3 Nc6 Bc4 Nf6 Ng5 d5 exd5 Nxd5", "Nxf7", "double-attack"],
    ["e4 e5 Nf3 d6", "Bb5+", "check"],
  ]) {
    const start = before(moves);
    const move = new Chess(start.fen()).move(san, { strict: true });
    for (const lang of ["es", "en"] as const) {
      const note = cause(start, new Chess(move.after), move, lang);
      expect(note?.type).toBe(kind);
      expect(note?.text).not.toContain("undefined");
    }
  }
  expect(retryFocus(before("f3 e5").fen(), "g4", "e4", "es")).toContain("mate en una");
  expect(retryFocus(before("e4 e5 Bc4 Nc6 Qh5 Nf6").fen(), "Qd1", "Qxf7#", "es")).toContain("Tenías mate");
});
