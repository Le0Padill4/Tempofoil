import { Chess } from "chess.js";
import { test, expect } from "vitest";
import { puzzles, type Exercise } from "../src/domain/courses";
import { gradeExercise, assistanceWindow, recordCue, sawAnswer } from "../src/application/grade-exercise";
import { acceptedMove, immediateVerdict, searchedVerdict } from "../src/domain/exercise-verdict";
import { freshAttempt, lessonFrame, submitMove } from "../src/application/practice";
import { assessmentSchema, type Evaluation } from "../src/domain/analysis";
import { initial, migrate } from "../src/application/profile";
import { checkpoint } from "../src/application/training";
const q: Exercise = {
  ...puzzles[0],
  fen: "7k/5K2/6Q1/8/8/8/8/8 w - - 0 1",
  solutions: ["Qg7#", "Qg8#", "Qh6#"],
};
test.each(["Qg7#", "Qg8#", "Qh6#", "Qh5#"])("mate %s beyond MultiPV does not fork the card", (san) => {
  const grade = submitMove(q, "daily", freshAttempt(), san);
  expect(grade).toMatchObject({ correct: true, record: true });
  expect(new Chess(lessonFrame(q, san, false).fen).isCheckmate()).toBe(true);
  expect(q.solutions).toHaveLength(3);
});
test("underpromotion to mate, castling and en passant use legal replay", () => {
  const source = puzzles.find((q) => q.solutions.includes("a8=R#"));
  if (!source) throw Error("missing underpromotion");
  const promo = { ...source, solutions: ["a8=Q#"] };
  expect(immediateVerdict(promo, "a8=R#")).toBe("mate");
  for (const [fen, san] of [
    ["4k2r/8/8/8/8/8/8/4K2R w Kk - 0 1", "O-O"],
    ["4k3/8/8/3pP3/8/8/8/4K3 w - d6 0 2", "exd6"],
  ]) {
    expect(immediateVerdict({ ...q, fen, solutions: [san] }, san)).toBe("solution");
  }
  expect(immediateVerdict(q, "Qh1")).toBe("illegal");
  const stale = new Chess(q.fen);
  const san = stale.moves().find((s) => {
    const c = new Chess(q.fen);
    c.move(s);
    return c.isStalemate();
  });
  expect(san).toBeDefined();
  expect(immediateVerdict(q, san ?? "")).toBe("missedMate");
  expect(immediateVerdict({ ...q, kind: "opening", objective: "exact" }, "Qh5#")).toBe("outside");
});
const initialFen = new Chess().fen();
const review: Exercise = { ...q, fen: initialFen, kind: "game", solutions: ["e4"] };
const root: Evaluation = { depth: 14, cp: 22, lines: [{ cp: 22, uci: "e2e4", san: "e4", pv: ["e4"] }] };
const move = assessmentSchema.parse({
  ply: 1,
  fen: initialFen,
  san: "d4",
  uci: "d2d4",
  color: "w",
  best: "e4",
  played: { cp: 21 },
  solutions: ["e4"],
  loss: 0,
  grade: "sound",
  phase: "opening",
  depth: 14,
  explanation: { es: "d4", en: "d4" },
});
test("unlisted alternative and uncertainty keep the original exercise identity", async () => {
  const state = freshAttempt();
  expect(submitMove(review, "recall", state, "d4")).toMatchObject({ record: false, attempt: state });
  expect(
    await gradeExercise(
      review,
      "d4",
      {
        async decision() {
          throw Error("offline");
        },
      },
      new AbortController().signal,
    ),
  ).toBe("unknown");
  const result = await gradeExercise(
    review,
    "d4",
    {
      async decision(fen, moves, i) {
        expect([fen, moves, i]).toEqual([initialFen, ["d4"], 0]);
        return { root, assessment: move };
      },
    },
    new AbortController().signal,
  );
  expect(result).toBe("equivalent");
  expect(submitMove(review, "recall", state, "d4", result)).toMatchObject({ record: true, correct: true });
  expect(searchedVerdict(review, "d4", root, { ...move, depth: 6 })).toBe("unknown");
  expect(searchedVerdict(review, "d4", root, { ...move, grade: "uncertain" })).toBe("unknown");
  expect(
    acceptedMove(searchedVerdict(review, "d4", root, { ...move, played: { cp: -500 }, checked: true })),
  ).toBe(false);
});
test("seeing a solution persists through reload, only delayed recall grades independent", () => {
  const now = Date.now();
  const p = initial("es");
  p.cues = recordCue(undefined, q.fen, now);
  const session = { mode: "recall" as const, items: [q] };
  const echoed = submitMove(q, session.mode, freshAttempt(), "Qh5#");
  const first = { correct: true, assisted: false, exercise: q };
  const saved = migrate({ ...p, ...checkpoint(p, session, now + 1, 0, echoed.attempt, first) });
  expect(sawAnswer(saved.cues, q.fen, now + 1000)).toBe(true);
  expect(saved.study.history[0]).toMatchObject({ assisted: true, retrieval: "assisted", xp: 0 });
  const later = checkpoint(saved, session, now + assistanceWindow + 2, 0, echoed.attempt, first).study;
  if (!later) throw Error("missing schedule");
  expect(later.history[1]).toMatchObject({ assisted: false, retrieval: "delayed" });
  expect(Object.keys(later.memory)).toHaveLength(1);
});

test("malformed old answer cues do not prevent a new attempt", () => {
  const at = Date.now();
  const old = [{ fen: "rota", at }];
  expect(sawAnswer(old, q.fen, at + 1)).toBe(false);
  expect(recordCue(old, q.fen, at + 1)).toEqual([{ fen: q.fen, at: at + 1 }]);
});

test("a playable decision with a small loss is accepted without claiming equivalence", () => {
  expect(acceptedMove("lessPrecise")).toBe(true);
  expect(searchedVerdict(review, "d4", root, { ...move, uci: "b1c3" })).toBe("unknown");
});

import { replayTracks } from "../src/domain/review-learning";
test("replay does not cross a third repetition from earlier in the game", () => {
  const board = new Chess();
  const cycle = ["Nf3", "Nf6", "Ng1", "Ng8"];
  const prefix = [...cycle, ...cycle.slice(0, 3)].map((s) => board.move(s));
  const decision = { ...move, fen: board.fen(), san: "Ng8", color: "b" as const, uci: "f6g8" };
  expect(replayTracks(decision, root, ["Ng8", "e4"], prefix)).toHaveLength(0);
  expect(replayTracks(decision, root, ["Ng8"], prefix)).toHaveLength(1);
});

test("teaching e4 does not mark d4 as seen on the same starting board", () => {
  const at = Date.now();
  const cues = recordCue(undefined, initialFen, at, ["e4"]);
  expect(sawAnswer(cues, initialFen, at + 5, ["e4"])).toBe(true);
  expect(sawAnswer(cues, initialFen, at + 5, ["d4"])).toBe(false);
  const next = recordCue(cues, initialFen, at + 6000, ["d4"]);
  expect(sawAnswer(next, initialFen, at + 6100, ["e4"])).toBe(true);
  expect(sawAnswer(next, initialFen, at + assistanceWindow + 100, ["e4"])).toBe(false);
  expect(sawAnswer(next, initialFen, at + assistanceWindow + 100, ["d4"])).toBe(true);
});
