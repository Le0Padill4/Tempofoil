import { Chess } from "chess.js";
import { expect, test } from "vitest";
import {
  candidates,
  reviewFrame,
  reviewSteps,
  strongestLoss,
  variation,
} from "../src/application/game-review";
import { type Analysis, assess, type Evaluation, type Line, PRESETS } from "../src/domain/analysis";
import { reviewKind } from "../src/domain/classification";
import { Engine } from "../src/infrastructure/engine";

// Synthetic scores only. The browser suite exercises the shipped Stockfish worker.
const start = new Chess().fen();
function candidate(fen: string, san: string, cp = 25): Line {
  const m = new Chess(fen).move(san);
  return { san: m.san, uci: m.lan, cp, pv: [m.san] };
}
function root(...lines: Line[]): Evaluation {
  return { cp: lines[0].cp, depth: 10, lines };
}

test("one review label per decision, including forced and inconclusive decisions", () => {
  expect(reviewKind({ grade: "forced", classification: "book" })).toBe("forced");
  expect(reviewKind({ grade: "uncertain", classification: "great" })).toBe("uncertain");
  expect(reviewKind({ grade: "optimal", classification: "best" })).toBe("best");
});

test("personal and both-player steps use decision colors, not ply parity", () => {
  const board = new Chess();
  board.move("e4");
  const moves = ["e5", "Nf3", "Nc6"].map((san, i) => {
    const m = board.move(san);
    const turn = root(candidate(m.before, san));
    return { ...assess(m, i + 1, turn, turn, false), loss: i === 1 ? 30 : 10 };
  });
  const report = { moves } as Analysis;
  expect(reviewSteps(report, "b")).toEqual([0, 2]);
  expect(reviewSteps(report)).toEqual([0, 1, 2]);
  expect(strongestLoss(report, "b")?.ply).toBe(1);
  expect(strongestLoss(report, undefined)?.ply).toBe(2);
});

test.each([
  ["r3k2r/8/8/8/8/8/8/R3K2R w KQkq - 0 1", "O-O-O", "e1c1"],
  ["4k3/8/8/3pP3/8/8/8/4K3 w - d6 0 1", "exd6", "e5d6"],
  ["4k3/8/8/8/8/8/p7/4K3 b - - 0 1", "a1=N", "a2a1n"],
  ["6k1/5ppp/8/8/8/8/8/R6K w - - 0 1", "Ra8#", "a1a8"],
])("verified candidates replay special moves %s", (fen, san, uci) => {
  const expected = new Chess(fen).move(san);
  const evaluation = root(candidate(fen, san));
  const entry = assess(expected, 1, evaluation, evaluation, false);
  expect(candidates(fen, evaluation)).toMatchObject([{ line: { uci }, difference: 0 }]);
  expect(reviewFrame(entry, evaluation, "solution")?.fen).toBe(expected.after);
  expect(reviewFrame(entry, evaluation, "before")?.fen).toBe(fen);
});

test("MultiPV discards duplicate heads, wrong UCI, illegal tails and shallow results", () => {
  const a = candidate(start, "e4");
  const b = candidate(start, "d4");
  const broken = { ...b, pv: ["d4", "d5", "Nf3", "Nf6", "g3", "e5", "e1=Q"] };
  expect(candidates(start, root(a, a, broken))).toHaveLength(1);
  expect(candidates(start, root({ ...a, uci: b.uci }, b))).toEqual([]);
  expect(candidates(start, { ...root(a, b), depth: 4 })).toEqual([]);
});
test("Black relative loss uses the moving side while evaluations stay in White's frame", () => {
  const fen = new Chess().move("e4").after;
  const a = { ...candidate(fen, "c5", -50), wdl: [100, 500, 400] as [number, number, number] };
  const b = { ...candidate(fen, "e5", 0), wdl: [200, 600, 200] as [number, number, number] };
  const rows = candidates(fen, root(a, b));
  expect(rows[1]).toMatchObject({ line: { cp: 0 }, difference: 15 });
  expect(rows[1].reason.en).toBeTruthy();
  expect(rows[1].reason.es).toBeTruthy();
});
test("on-demand analysis respects repeated history and skips workers for terminal positions", async () => {
  const engine = new Engine(() => {
    throw Error("unexpected worker");
  });
  const cycle = ["Nf3", "Nf6", "Ng1", "Ng8"];
  await expect(engine.position(start, PRESETS.deep, undefined, [...cycle, ...cycle])).resolves.toMatchObject({
    terminal: "repetition",
    lines: [],
  });
  await expect(
    engine.position(start, PRESETS.deep, undefined, ["f3", "e5", "g4", "Qh4#"]),
  ).resolves.toMatchObject({ terminal: "mate", mate: 0, lines: [] });
  const signal = AbortSignal.abort();
  await expect(engine.position(start, PRESETS.deep, signal, cycle)).rejects.toMatchObject({
    name: "AbortError",
  });
});
test("threefold repetition applies to the branch and to the frames of a recorded decision", () => {
  const board = new Chess();
  const earlier = ["Nf3", "Nf6", "Ng1", "Ng8", "Nf3", "Nf6", "Ng1"].map((s) => board.move(s));
  const returnMove = board.move("Ng8");
  const evaluation = root(candidate(returnMove.before, "Ng8"));
  const entry = assess(returnMove, 8, evaluation, evaluation, false);
  expect(reviewFrame(entry, evaluation, "played", earlier)?.score?.terminal).toBe("repetition");
  expect(reviewFrame(entry, evaluation, "solution", earlier)?.score?.terminal).toBe("repetition");
  expect(variation(returnMove.before, ["Ng8"], undefined, earlier).finished).toBe(true);
});
test("the mate lesson identifies the supporting bishop in the real position", () => {
  const board = new Chess();
  for (const san of ["e4", "e5", "Bc4", "Nc6", "Qh5", "Nf6"]) board.move(san);
  const mate = candidates(board.fen(), root(candidate(board.fen(), "Qxf7#")))[0];
  expect(mate.reason.es).toContain("c4");
  expect(mate.reason.en).toContain("f7");
});
