import { Chess, DEFAULT_POSITION } from "chess.js";
import { expect, test, vi } from "vitest";
import { compareDecision } from "../src/application/compare-decision";
import { assistanceWindow, gradeExercise, recordCue, sawAnswer } from "../src/application/grade-exercise";
import { freshAttempt, submitMove } from "../src/application/practice";
import { initial, migrate } from "../src/application/profile";
import { checkpoint } from "../src/application/training";
import { assess, type Evaluation, PRESETS } from "../src/domain/analysis";
import { type Exercise, exerciseKey, puzzles } from "../src/domain/courses";
import { parsePgn } from "../src/infrastructure/import";
import { passCheckpoint } from "../src/infrastructure/review-checkpoint";

test("different canonical Site URLs survive a PGN import with identical players, date and moves", () => {
  const pgn = (id: number) =>
    `[Event "Fixture"]\n[Site "https://www.chess.com/game/live/${id}"]\n[White "Luna"]\n[Black "Sol"]\n[Date "2026.10.12"]\n\n1.e4 e5 0-1`;
  const report = parsePgn([pgn(41), pgn(42), pgn(41)].join("\n\n"));
  expect(report.skipped).toBe(0);
  expect(report.games).toHaveLength(2);
  const recovered = migrate({ ...initial("es"), games: report.games });
  expect(new Set(recovered.games.map((g) => g.providerId))).toEqual(
    new Set(["chess-live-41", "chess-live-42"]),
  );
});

const root: Evaluation = {
  depth: 14,
  cp: 15,
  lines: [{ cp: 15, uci: "e2e4", san: "e4", pv: ["e4", "e5"] }],
};

function decision(san: string) {
  const move = new Chess().move(san);
  return {
    root,
    assessment: assess(move, 1, root, { cp: 15 }, false, {
      checked: true,
      stability: "consistent",
      playedPV: [san],
    }),
  };
}

test("a stale response for another legal candidate at the same position cannot be used as my trial", async () => {
  const search = {
    decision: vi.fn().mockResolvedValueOnce(decision("Nf3")).mockResolvedValueOnce(decision("e4")),
  };
  const input = { root, move: decision("e4").assessment, startFen: DEFAULT_POSITION };
  await expect(compareDecision(search, input, "d4", new AbortController().signal)).rejects.toThrow();
});

test("a demonstration covers the same exercise reached with different move counters", () => {
  const now = Date.now();
  const p = initial("es");
  const q = puzzles[0];
  const other = { ...q, fen: `${q.fen.split(" ").slice(0, 4).join(" ")} 2 42` };
  expect(exerciseKey(q)).toBe(exerciseKey(other));
  const cues = recordCue(p.cues, q.fen, now);
  expect(sawAnswer(cues, other.fen, now + 1)).toBe(true);
  expect(sawAnswer(cues, other.fen, now + assistanceWindow + 1)).toBe(false);
});

test("an immediate copy after guided practice cannot earn an independent recall", () => {
  const now = Date.now();
  const q = puzzles[0];
  const p = initial("es");
  const items = [q];
  const guided = submitMove(q, "guided", freshAttempt(), q.solutions[0]);
  const draft = checkpoint(p, { mode: "guided", items }, now, 0, guided.attempt, { ...guided, exercise: q });
  const seen = migrate({ ...p, ...draft });
  const recalled = submitMove(q, "recall", freshAttempt(), q.solutions[0]);
  const copy = checkpoint(seen, { mode: "recall", items }, now + 1000, 0, recalled.attempt, {
    ...recalled,
    exercise: q,
  });
  expect(copy.study?.history.at(-1)).toMatchObject({ assisted: true, retrieval: "assisted", xp: 0 });
});

test("a cancelled assessment cannot turn an ungraded legal alternative into FSRS credit or a failure", async () => {
  const q: Exercise = { ...puzzles[0], kind: "game", fen: DEFAULT_POSITION, solutions: ["e4"] };
  const controller = new AbortController();
  const search = {
    async decision() {
      controller.abort();
      return decision("d4");
    },
  };
  const verdict = await gradeExercise(q, "d4", search, controller.signal);
  expect(verdict).toBe("unknown");
  const prior = freshAttempt();
  expect(submitMove(q, "recall", prior, "d4", verdict)).toMatchObject({ record: false, attempt: prior });
});

test("a legal mating move for Black, omitted from the best lines, ends the exercise without a search", async () => {
  const q: Exercise = {
    ...puzzles[0],
    kind: "game",
    fen: "8/8/8/8/8/6q1/5k2/7K b - - 0 1",
    solutions: ["Qg2#", "Qg1#", "Qh3#"],
  };
  const search = { decision: vi.fn() };
  const result = await gradeExercise(q, "Qh4#", search, new AbortController().signal);
  expect(result).toBe("mate");
  expect(search.decision).not.toHaveBeenCalled();
  expect(submitMove(q, "recall", freshAttempt(), "Qh4#", result)).toMatchObject({
    correct: true,
    record: true,
  });
});

test("restoring a pass after cancellation uses only the same game, search settings and legal PVs", () => {
  const memory = new Map<string, string>();
  vi.stubGlobal("sessionStorage", {
    setItem: (k: string, v: string) => memory.set(k, v),
    getItem: (k: string) => memory.get(k) ?? null,
  });
  try {
    const game = { id: "fixture", fen: DEFAULT_POSITION, moves: ["e4", "e5", "Nf3", "Nc6"] };
    const progress = passCheckpoint(game, "standard", PRESETS.standard);
    progress.completed.set(0, decision("e4"));
    progress.save();
    expect(passCheckpoint(game, "standard", PRESETS.standard).completed.size).toBe(1);
    expect(passCheckpoint(game, "standard", PRESETS.deep).completed.size).toBe(0);
    expect(passCheckpoint(game, "preliminary", PRESETS.standard).completed.size).toBe(0);
    expect(
      passCheckpoint({ ...game, moves: ["e4", "c5"] }, "standard", PRESETS.standard).completed.size,
    ).toBe(0);
    for (const [key, value] of memory) {
      const malformed = JSON.parse(value);
      malformed.rows[0].root.lines[0].pv = ["e4", "e4"];
      memory.set(key, JSON.stringify(malformed));
    }
    expect(passCheckpoint(game, "standard", PRESETS.standard).completed.size).toBe(0);
  } finally {
    vi.unstubAllGlobals();
  }
});
