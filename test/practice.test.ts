import { expect, test } from "vitest";
import { freshAttempt, lessonFrame, sparFrame, submitMove } from "../src/application/practice";
import { book, courses, lineDrills, replay } from "../src/domain/courses";

const italian = book[2];
const initial = freshAttempt();

test("a legal alternative keeps the original board and records once, including after a reload", () => {
  const miss = submitMove(italian, "daily", initial, "Bb5");
  expect(miss.record).toBe(true);
  expect(miss.correct).toBe(false);
  expect(miss.attempt.tries).toBe(1);
  expect(lessonFrame(italian, miss.attempt.answer, false)).toMatchObject({
    side: "w",
    fen: italian.fen,
    last: "b8c6",
    arrows: [],
    moves: ["e4", "e5", "Nf3", "Nc6"],
  });
  const retry = submitMove(italian, "daily", structuredClone(miss.attempt), "Bc4");
  expect(retry).toMatchObject({ correct: true, record: false, attempt: { tries: 1, wins: 0 } });
  expect(lessonFrame(italian, retry.attempt.answer, true)).toMatchObject({
    success: true,
    fen: replay(["Bc4"], italian.fen)[0].after,
    last: "f1c4",
    moves: ["e4", "e5", "Nf3", "Nc6", "Bc4"],
    arrows: [],
  });
});

test("guidance, hints and expiration are assisted while flips preserve unaided recall", () => {
  for (const [mode, changes] of [
    ["guided", {}],
    ["timed", { remaining: 0 }],
    ["daily", { hint: 1 }],
    ["mixed", { hint: 2 }],
  ] as const) {
    expect(submitMove(italian, mode, { ...initial, ...changes }, "Bc4")).toMatchObject({
      record: true,
      assisted: true,
      attempt: { wins: 0 },
    });
  }
  const win = submitMove(italian, "recall", { ...initial, flip: true }, "Bc4").attempt;
  expect(win.wins).toBe(1);
  expect(submitMove(italian, "recall", win, "Bc4").record).toBe(false);
  expect(freshAttempt(win.wins)).toEqual({ ...initial, wins: 1 });
});

test("Caro-Kann recall reveals only the played prefix until a hint is requested", () => {
  const line = courses.find((c) => c.color === "b" && c.title.en === "Caro-Kann Defense");
  if (!line) throw Error("missing reference line");
  const q = lineDrills(line)[0];
  expect(lessonFrame(q, "", false)).toMatchObject({ side: "b", moves: ["e4"], arrows: [] });
  expect(lessonFrame(q, "", true).arrows).toEqual(["c7c6"]);
  expect(lessonFrame({ ...q, source: "game" }, "", false).moves).toBeUndefined();
  expect(lessonFrame(q, "c6", false).moves).toEqual(["e4", "c6"]);
});

test("sparring preserves move numbers from arbitrary positions and takes back terminal moves", () => {
  const start = replay(["f3", "e5", "g4"])[2].after;
  expect(sparFrame(start, ["Qh4#"])).toMatchObject({
    firstSide: "b",
    firstMove: 2,
    turn: "w",
    over: true,
    mate: true,
    last: "d8h4",
  });
  expect(sparFrame(start, [])).toMatchObject({ fen: start, turn: "b", over: false });
});

test("both Italian lines explain the played move, including the rook on move seven", () => {
  const explanations: Record<string, RegExp> = {
    e4: /peón.*d5.*alfil de f1/,
    Nf3: /caballo.*ataca.*e5/,
    Bc4: /alfil.*ataca.*f7/,
    d3: /peón.*protege e4.*alfil de c1/,
    "O-O": /rey.*torre.*f1/,
    c3: /peón de c.*avance a d4/,
    Re1: /torre.*protege.*e4/,
  };
  for (const id of ["v1-0-0", "v1-0-1"]) {
    const line = book.filter((q) => q.line === id);
    expect(line).toHaveLength(7);
    for (const q of line) {
      const [san] = q.solutions;
      const before = lessonFrame(q, "", false, true);
      expect(before.idea?.es).toMatch(explanations[san]);
      expect(before.fen).toBe(q.fen);
      expect(lessonFrame(q, san, false).idea).toEqual(before.idea);
      if (san === "Re1") expect(before.idea?.en).toMatch(/rook.*defends.*e4/);
    }
  }
});

test("no opening explanation or planned move is disclosed in recall before a hint", () => {
  for (const q of book) {
    const frame = lessonFrame(q, "", false);
    expect(frame.idea).toBeUndefined();
    expect(frame.moves).toHaveLength(q.ply ?? 0);
    expect(frame.arrows).toEqual([]);
  }
  const q = book.find((q) => q.line === "v1-0-1" && q.ply === 6);
  if (!q) throw Error("missing Two Knights exercise");
  expect(lessonFrame(q, "c3", false).idea).toBeUndefined();
  expect(lessonFrame({ ...q, ply: undefined }, "", false).moves).toBeUndefined();
});

test("a successful alternative explains the actual move even from an imported position", () => {
  const q = { ...italian, source: "sample", solutions: ["Bc4", "Bb5"] };
  const bishop = lessonFrame(q, "Bb5", false);
  expect(bishop.idea?.es).not.toMatch(/f7/);
  expect(bishop.idea?.en).not.toMatch(/f7/);
  const personal = { ...q, kind: "personal" as const, hint: { es: "Mi nota", en: "My note" } };
  expect(lessonFrame(personal, "", false, true).idea).toEqual(personal.hint);
});
