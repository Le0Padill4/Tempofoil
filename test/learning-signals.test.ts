import { Chess } from "chess.js";
import { expect, test } from "vitest";
import { assess, ENGINE_VERSION, PRESETS, type Analysis, type Evaluation } from "../src/domain/analysis";
import type { Report } from "../src/domain/learning";
import { learningSignals, practiceOutcomes, tacticalSignals } from "../src/domain/learning-signals";
import { parseOne } from "../src/domain/pgn";

// Synthetic scores isolate denominator and timing behavior. Positions,
// played moves and alternatives are legal and use the normal grading API.
function fixture(id: string, black = false, solved = false, depth = 14) {
  const san = black ? "Qh4#" : "Qxf7#";
  const body = black ? "1.f3 e5 2.g4 " : "1.e4 e5 2.Bc4 Nc6 3.Qh5 Nf6 4.";
  const end = solved ? san + (black ? " 0-1" : " 1-0") : black ? "Nc6 1-0" : "Qd1 0-1";
  const game = { ...parseOne('[TimeControl "300+2"]\n\n' + body + end, black ? "b" : "w"), id };
  const row: Report = { game, total: 0, covered: 0, errors: [] };
  const board = new Chess();
  const positions: Evaluation[] = [];
  const moves = game.moves.map((actual, i) => {
    const last = i === game.moves.length - 1;
    const best = new Chess(board.fen()).move(last ? san : actual);
    const played = board.move(actual);
    const cp = last ? (black ? -9999 : 9999) : 0;
    const line = {
      cp,
      uci: best.lan,
      san: best.san,
      pv: [best.san],
      mate: last ? (black ? -1 : 1) : undefined,
    };
    const root = { cp, depth, lines: [line] };
    positions.push(root);
    return assess(played, i + 1, root, last && !solved ? { cp: 0 } : line, false, {
      checked: true,
      playedPV: [played.san],
    });
  });
  const data: Analysis = {
    engine: ENGINE_VERSION,
    settings: PRESETS.standard,
    accuracy: { w: null, b: null },
    moves,
    positions,
  };
  return { row, data };
}

test("only matched mate opportunities count, including successful ones, for either seat", () => {
  const w = fixture("w"),
    b = fixture("b", true, true),
    low = fixture("low", false, false, 6),
    unstable = fixture("unstable");
  unstable.data.moves[6].stability = "changed";
  const signals = learningSignals([w.row, b.row, low.row, unstable.row, w.row], {
    w: w.data,
    b: b.data,
    low: low.data,
    unstable: unstable.data,
  });
  const mate = signals.series.find((s) => s.key === "mate");
  expect(mate?.recent).toMatchObject({ total: 2, errors: 1 });
  expect(mate?.recent.example?.move.san).toBe("Qd1");
  expect(signals.focus).toBeUndefined();
  const scan = tacticalSignals(signals);
  let result = scan.next();
  while (!result.done) result = scan.next();
  expect(result.value.find((s) => s.key === "loose")).toBeUndefined();
  expect(result.value.find((s) => s.key === "observed:mate")?.all.errors).toBe(1);
});

test("stable windows count 100 distinct games before applying eligibility and preserve undated history", () => {
  const miss = fixture("a"),
    hit = fixture("b", false, true);
  const analyses: Record<string, Analysis> = {};
  const rows = Array.from({ length: 105 }, (_, i) => {
    const { row, data } = i < 55 ? miss : hit;
    const id = "g" + i;
    analyses[id] = data;
    return { ...row, game: { ...row.game, id, completedAt: 10000 + i } };
  });
  const signals = learningSignals(rows, analyses);
  const mate = signals.series.find((s) => s.key === "mate");
  expect(mate?.all).toMatchObject({ total: 105, errors: 55 });
  expect(mate?.recent).toMatchObject({ total: 100, errors: 50 });
  expect(mate?.prior).toMatchObject({ total: 50, errors: 50 });
  expect(mate?.now).toMatchObject({ total: 50, errors: 0 });
  expect(signals.focus?.recent.failures.size).toBe(50);
  const undated = learningSignals([miss.row], { a: miss.data });
  expect(undated.total?.all.total).toBeGreaterThan(0);
  expect(undated.total?.now.total).toBe(0);
  expect(undated.total?.prior.total).toBe(0);
});

test("practice separates hints, unaided recall, lapses and repeated failures across active games", () => {
  const { row, data } = fixture("active");
  const { fen, solutions } = data.moves[6];
  const attempt = {
    key: "x",
    xp: 0,
    correct: true,
    due: true,
    assisted: false,
    decision: { kind: "game" as const, source: "active", fen, solutions, objective: "decision" as const },
  };
  expect(
    practiceOutcomes(
      [
        { ...attempt, at: 5, correct: false },
        { ...attempt, at: 1, assisted: true },
        { ...attempt, at: 2, hinted: true },
        { ...attempt, at: 3 },
        { ...attempt, at: 4, correct: false },
        { ...attempt, at: 6, decision: { ...attempt.decision, source: "inactive" } },
      ],
      [row],
    ),
  ).toEqual({ independent: 1, assisted: 2, missed: 2, lapsed: 1, repeated: 1 });
});

test("exclude demos, preview reports and forced decisions. A tie has no chronological trend", () => {
  const preview = fixture("preview"),
    demo = fixture("demo"),
    forced = fixture("forced"),
    other = fixture("other");
  preview.data.pipeline = { version: 1, stage: "preliminary", critical: [], verified: [] };
  demo.row.game.provider = "demo";
  forced.data.moves[6].grade = "forced";
  forced.row.game.completedAt = other.row.game.completedAt = Date.UTC(2026, 4, 12);
  const signals = learningSignals([preview.row, demo.row, forced.row, other.row], {
    preview: preview.data,
    demo: demo.data,
    forced: forced.data,
    other: other.data,
  });
  expect(signals.sample).toHaveLength(3);
  expect(signals.excluded).toBe(1);
  expect(signals.total?.all.games).toEqual(new Set(["forced", "other"]));
  expect(signals.total?.now.total).toBe(0);
  expect(signals.series.find((s) => s.key === "mate")?.recent).toMatchObject({ errors: 1, total: 1 });
  expect(signals.focus).toBeUndefined();
});

test("opening focus requires repeated opening errors with the same side and excludes later phases", () => {
  const { row, data } = fixture("a");
  const opening = {
    name: "Bishop's Opening",
    family: "Bishop's Opening",
    eco: "C23",
    moves: ["e4", "e5", "Bc4"],
    fen: data.moves[3].fen,
  };
  const rows = [
    { ...row, opening },
    { ...row, opening, game: { ...row.game, id: "b" } },
  ];
  const signals = learningSignals(rows, { a: data, b: data }, true);
  expect(signals.opening?.key).toBe("line:w:e4 e5 Bc4");
  expect(signals.opening?.recent.errors).toBe(2);
  expect(signals.eligible).toHaveLength(0);
  const later = structuredClone(data);
  later.moves[6].phase = "middlegame";
  expect(learningSignals(rows, { a: data, b: later }).opening).toBeUndefined();
});
