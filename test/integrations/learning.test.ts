import { Chess } from "chess.js";
import { test, expect, vi } from "vitest";
import type {
  LearningInput,
  BrowserCapability,
  LearningOutput,
  LearningEngine,
} from "../../src/application/integrations/learning-engine";
import { askLearning } from "../../src/infrastructure/integrations/learning-engine";
import { responses } from "../../src/application/integrations/learning-engine/validation";

const position = new Chess();
const history = ["e4", "e5", "Nf3", "Nc6"];
for (const move of history) position.move(move);
const input: LearningInput = {
  lang: "es",
  fen: position.fen(),
  history,
  move: "Bb5",
  color: "w",
  elo: 1200,
  hidden: ["Bc4"],
};
const signal = new AbortController().signal;
const alternative = { summary: "Es otra variante válida.", verdict: "alternative" } as const;
const partial: LearningEngine = { version: 1, methods: { evaluateStudentMove: () => alternative } };
const testExercise: LearningOutput["generatePersonalExercise"] = {
  id: "fixture",
  fen: input.fen ?? "",
  kind: "guided",
  objective: "Objetivo",
};
const info: LearningOutput["listLessons"]["lessons"][number] = {
  id: "test",
  version: "v1",
  concepts: ["c"],
  title: "Prueba",
  objective: "Objetivo",
  category: "tactics",
  difficulty: 1,
};
const summary = { summary: "Respuesta" };
const activity: LearningOutput["recommendNextLesson"] = {
  id: "a",
  kind: "opening",
  title: "Objetivo",
  reason: "Actividad",
  lessonId: "test",
};
const concepts = { concepts: [{ id: "test", summary: "Ejemplo" }] };
const all: Required<LearningEngine["methods"]> = {
  explainMove: () => summary,
  explainPosition: () => summary,
  compareMoves: () => summary,
  generateHint: () => summary,
  evaluateStudentMove: () => alternative,
  identifyConcepts: () => concepts,
  detectMistakePatterns: () => concepts,
  generatePersonalExercise: () => testExercise,
  listLessons: () => ({ lessons: [info] }),
  generateLesson: () => ({ ...info, exercises: [testExercise] }),
  recommendNextLesson: () => activity,
  generateTrainingPlan: () => ({ activities: [activity] }),
  calculateConceptMastery: () => ({ conceptId: "c", mastery: 50 }),
  analyzeRepertoireCoverage: () => ({ branches: [] }),
  recommendOpeningPreparation: () => activity,
  generateWeeklyReport: () => summary,
};

test("absent, partial, incompatible and offline engines never fabricate success", async () => {
  const request = (engine?: LearningEngine) =>
    askLearning(engine, "evaluateStudentMove", input, signal, false);
  expect(await request()).toEqual({ status: "unavailable" });
  expect(await request({ ...partial, version: 2 })).toEqual({ status: "incompatible" });
  expect(await askLearning(partial, "generateLesson", input, signal)).toEqual({ status: "unavailable" });
  expect(await request({ ...partial, needsNetwork: ["evaluateStudentMove"] })).toEqual({ status: "offline" });
  expect(await request(partial)).toEqual({ status: "ready", data: alternative });
});
test("complete synthetic frontend provider and separate server schemas", async () => {
  for (const key of Object.keys(all) as BrowserCapability[]) {
    const result = await askLearning({ version: 1, methods: all }, key, input, signal);
    expect(result.status, key).toBe("ready");
  }
  const event = { id: "fixture", version: "v1", policy: "test" };
  const challenge = { ...event, exercise: testExercise, expiresAt: 1000 };
  expect(responses.generateChallenge.safeParse(challenge).success).toBe(true);
  expect(responses.generateChallenge.safeParse({ ...challenge, solution: "Bc4" }).success).toBe(false);
  expect(
    responses.validateChallengeAnswer.safeParse({ id: "fixture", version: "v1", valid: true }).success,
  ).toBe(true);
  expect(responses.calculateChallengeScore.safeParse({ ...event, score: 1 }).success).toBe(true);
});
test("Bb5 in the Italian remains a valid alternative, with legal UCI and no Bc4 disclosure", async () => {
  const fn = vi.fn(() => alternative);
  const result = await askLearning(
    { version: 1, methods: { evaluateStudentMove: fn } },
    "evaluateStudentMove",
    input,
    signal,
  );
  expect(fn).toHaveBeenCalledWith(
    expect.objectContaining({ turn: "w", uci: "f1b5", perspective: "white", history }),
    expect.any(AbortSignal),
  );
  expect(fn).not.toHaveBeenCalledWith(
    expect.objectContaining({ hidden: expect.anything() }),
    expect.anything(),
  );
  expect(result.data).toEqual(alternative);
  expect(JSON.stringify(result)).not.toMatch(/c4/);
});
test.each([
  { summary: "Ac4" },
  { detail: "B c 4" },
  { detail: "f1c4" },
  { arrows: [{ from: "f1", to: "c4" }] },
  { squares: ["c4"] },
  { moves: ["Bc4"] },
  { verdict: "wrong" },
  { replies: ["a9"] },
  { complete: true },
  { summary: "" },
  { answer: "Bc4" },
  { squares: ["p9"] },
])("invalid or spoiler-bearing alternative rejected: %j", async (extra) => {
  const engine = {
    version: 1,
    methods: { evaluateStudentMove: () => ({ ...alternative, ...extra }) },
  } as LearningEngine;
  expect(await askLearning(engine, "evaluateStudentMove", input, signal)).toEqual({ status: "invalid" });
});
test("verify FEN, history, evaluation, PV, lesson identity, private references and reply legality", async () => {
  const ask = (query: LearningInput) => askLearning(partial, "evaluateStudentMove", query, signal);
  const line = { cp: 30, san: "Bb5", uci: "f1b5", pv: ["Bb5", "a6"] };
  const candidate = { ...input, evaluation: { cp: 30, depth: 12, lines: [line] } };
  expect((await ask(candidate)).status).toBe("ready");
  for (const bad of [
    { fen: "invalid" },
    { move: "Kd5" },
    { history: ["e4"] },
    { alternative: "e8=Q" },
    { evaluation: { ...candidate.evaluation, lines: [{ ...line, pv: ["Bb5", "Nc6"] }] } },
    { evaluation: { ...candidate.evaluation, lines: [{ ...line, uci: "f1c4" }] } },
  ]) {
    expect(await ask({ ...input, ...bad })).toEqual({ status: "invalid" });
  }
  expect(
    await askLearning(
      { version: 1, methods: all },
      "generateLesson",
      { ...input, lessonId: "other" },
      signal,
    ),
  ).toEqual({ status: "invalid" });
  const engine: LearningEngine = {
    version: 1,
    methods: {
      recommendNextLesson: () => ({ ...activity, gameId: "missing" }),
      evaluateStudentMove: () => ({ ...summary, verdict: "correct", replies: ["Nc6"] }),
      explainMove: () => ({ ...summary, moves: ["Bb5", "Nc6"] }),
    },
  };
  for (const key of ["recommendNextLesson", "evaluateStudentMove", "explainMove"] as const) {
    expect(await askLearning(engine, key, { ...input, hidden: [] }, signal)).toEqual({ status: "invalid" });
  }
});

test("abort an unresponsive provider and discard late replies, errors carry no provider internals", async () => {
  const stop = new AbortController();
  let start!: () => void;
  const started = new Promise<void>((resolve) => {
    start = resolve;
  });
  let finish!: (msg: typeof summary) => void;
  const later = new Promise<typeof summary>((resolve) => {
    finish = resolve;
  });
  const provider: LearningEngine = {
    version: 1,
    methods: {
      explainPosition: () => {
        start();
        return later;
      },
      compareMoves: () => {
        throw new Error("private text");
      },
    },
  };
  const result = askLearning(provider, "explainPosition", input, stop.signal);
  await started;
  stop.abort();
  expect(await result).toEqual({ status: "cancelled" });
  finish(summary);
  expect(await askLearning(provider, "compareMoves", input, signal)).toEqual({ status: "failed" });
});

test("rejects null moves in input, explanations and lesson demonstrations", async () => {
  const engine: LearningEngine = {
    version: 1,
    methods: { explainMove: () => ({ summary: "Demo", moves: ["--"] }) },
  };
  expect((await askLearning(engine, "explainMove", { lang: "es", fen: input.fen }, signal)).status).toBe(
    "invalid",
  );
  expect((await askLearning(partial, "evaluateStudentMove", { ...input, move: "--" }, signal)).status).toBe(
    "invalid",
  );
  expect(
    responses.generatePersonalExercise.safeParse({ ...testExercise, demonstration: ["--"] }).success,
  ).toBe(false);
});
