import { Chess, type Square } from "chess.js";
import { z } from "zod";
import type { BrowserCapability, LearningContext, LearningInput, LearningOutput } from "./index";

const id = z.string().regex(/^[a-zA-Z0-9_:./-]{1,150}$/);
const phrase = z.string().trim().min(1).max(1200);
const san = z.string().min(2).max(12);
const square = z.custom<Square>((s) => typeof s === "string" && /^[a-h][1-8]$/.test(s));
const arrow = z.strictObject({ from: square, to: square }).refine((a) => a.from !== a.to);
const mastery = z.number().min(0).max(100);
const dueAt = z.int().nonnegative().max(8640000000000000);
const report = z.strictObject({ summary: phrase, detail: phrase.optional() });
const feedback = report.extend({
  squares: z.array(square).max(64).optional(),
  arrows: z.array(arrow).max(16).optional(),
  moves: z.array(san).max(32).optional(),
});
const verdict = z.enum(["correct", "alternative", "retry"]);
const assessment = feedback
  .extend({
    verdict,
    replies: z.array(san).max(32).optional(),
    complete: z.boolean().optional(),
    mastery: mastery.optional(),
    dueAt: dueAt.optional(),
  })
  .refine((f) => f.verdict === "correct" || (!f.replies?.length && !f.complete));
const activity = z.strictObject({
  id,
  kind: z.enum(["opening", "mistake", "tactic", "review", "strategy", "game"]),
  title: phrase,
  reason: phrase,
  lessonId: id.optional(),
  openingId: id.optional(),
  gameId: id.optional(),
  exerciseId: id.optional(),
  ply: z.int().positive().optional(),
});
const difficulty = z.int().min(1).max(5);
const exercise = z
  .strictObject({
    id,
    kind: z.enum([
      "single",
      "sequence",
      "guided",
      "recall",
      "strategy",
      "choice",
      "identify",
      "endgame",
      "candidate",
      "calculate",
      "reconstruct",
      "coordinate",
      "visualize",
      "blindfold",
    ]),
    fen: z.string().min(1).max(120),
    objective: phrase,
    choices: z.array(phrase).min(2).max(64).optional(),
    demonstration: z.array(san).max(128).optional(),
    color: z.enum(["w", "b"]).optional(),
  })
  .refine((e) => {
    try {
      replay(e.fen, e.demonstration);
      return e.kind !== "choice" || !!e.choices;
    } catch {
      return false;
    }
  });
const lesson = z.strictObject({
  id,
  version: id,
  count: z.int().min(1).max(256).optional(),
  title: phrase,
  objective: phrase,
  difficulty,
  category: z.enum([
    "fundamentals",
    "tactics",
    "endgame",
    "position",
    "pawns",
    "sacrifice",
    "calculation",
    "visualization",
    "defense",
    "middlegame",
  ]),
  prerequisites: z.array(id).max(256).optional(),
  concepts: z.array(id).max(256),
});
const unique = (items: { id: string }[]) => new Set(items.map((x) => x.id)).size === items.length;
const concepts = z.strictObject({
  concepts: z
    .array(z.strictObject({ id, summary: phrase }))
    .max(256)
    .refine(unique),
});
export const responses = {
  explainMove: feedback,
  explainPosition: feedback,
  compareMoves: feedback,
  generateHint: feedback,
  evaluateStudentMove: assessment,
  identifyConcepts: concepts,
  detectMistakePatterns: concepts,
  generatePersonalExercise: exercise.safeExtend({
    version: id.optional(),
    difficulty: difficulty.optional(),
  }),
  listLessons: z.strictObject({ lessons: z.array(lesson).max(10000).refine(unique) }),
  generateLesson: lesson.extend({ exercises: z.array(exercise).min(1).max(256).refine(unique) }),
  recommendNextLesson: activity,
  generateTrainingPlan: z.strictObject({ activities: z.array(activity).min(1).max(64).refine(unique) }),
  calculateConceptMastery: z.strictObject({ conceptId: id, mastery, dueAt: dueAt.optional() }),
  analyzeRepertoireCoverage: z.strictObject({
    branches: z
      .array(
        z.strictObject({
          id,
          state: z.enum(["prepared", "missing", "forgotten", "rare", "critical"]),
          summary: phrase,
        }),
      )
      .max(2000)
      .refine(unique),
  }),
  recommendOpeningPreparation: activity,
  generateWeeklyReport: report,
  generateChallenge: z.strictObject({ id, version: id, policy: id, exercise, expiresAt: dueAt }),
  validateChallengeAnswer: z.strictObject({ id, version: id, valid: z.boolean() }),
  calculateChallengeScore: z.strictObject({ id, version: id, policy: id, score: z.number() }),
};
function play(board: Chess, san: string) {
  if (san.startsWith("-") || board.isGameOver()) throw new Error("Invalid continuation");
  const m = board.move(san, { strict: true });
  if (m.san !== san) throw new Error("SAN");
  return m;
}
function replay(fen?: string, moves?: string[]) {
  const b = new Chess(fen);
  for (const m of moves ?? []) play(b, m);
  return b;
}

export function contextFor(input: LearningInput): LearningContext {
  const { hidden, ...data } = structuredClone(input);
  if (data.minutes !== undefined && ![5, 10, 15, 30].includes(data.minutes)) throw new Error("duration");
  const { fen, history, move, alternative, evaluation } = data;
  if (!fen && (history || move || alternative || evaluation || hidden?.length)) throw new Error("FEN");
  const turn = fen ? new Chess(fen).turn() : undefined;
  if (history && replay(data.startFen, history).fen() !== new Chess(fen).fen()) throw new Error("history");
  if (evaluation) {
    if (!Number.isInteger(evaluation.depth) || evaluation.depth < 0 || evaluation.lines.length > 3)
      throw new Error("depth");
    for (const line of evaluation.lines) {
      if (
        !Number.isFinite(line.cp) ||
        line.pv[0] !== line.san ||
        play(new Chess(fen), line.san).lan !== line.uci
      )
        throw new Error("candidate");
      replay(fen, line.pv);
    }
  }
  return {
    ...data,
    turn,
    perspective: "white",
    uci: move ? play(new Chess(fen), move).lan : undefined,
    alternativeUci: alternative ? play(new Chess(fen), alternative).lan : undefined,
  };
}

function safeFeedback(input: LearningInput, out: LearningOutput["explainMove"]) {
  if (out.moves?.length) {
    if (!input.fen) throw new Error("no position");
    replay(input.fen, out.moves);
  }
  for (const san of input.hidden ?? []) {
    const m = play(new Chess(input.fen), san);
    const copy = `${out.summary} ${out.detail ?? ""}`
      .normalize("NFKC")
      .replace(/[\s\p{Cf}]/gu, "")
      .toLowerCase();
    if (
      copy.includes(m.to) ||
      (san.startsWith("O-O") && /[0o]-[0o]|enroque|castl/.test(copy)) ||
      out.arrows?.some((a) => a.to === m.to || a.from === m.to) ||
      out.squares?.includes(m.to) ||
      out.moves?.length
    )
      throw new Error("spoiler");
  }
}
export function verified<K extends BrowserCapability>(
  name: K,
  raw: unknown,
  input: LearningInput,
): LearningOutput[K] {
  const result = responses[name].parse(raw);
  if ("summary" in result) safeFeedback(input, result);
  if ("replies" in result && Array.isArray(result.replies) && result.replies.length) {
    if (!input.fen || !input.move) throw new Error("missing move");
    replay(input.fen, [input.move, ...result.replies]);
  }
  if (
    "exercises" in result &&
    ((input.lessonId && input.lessonId !== result.id) ||
      (input.version && input.version !== result.version) ||
      (result.count !== undefined && result.count !== result.exercises.length))
  )
    throw new Error("lesson mismatch");
  if (
    "branches" in result &&
    result.branches.some((b) => !input.facts?.repertoire?.some((line) => line.id === b.id))
  )
    throw new Error("branch mismatch");
  if ("conceptId" in result && input.conceptId && input.conceptId !== result.conceptId)
    throw new Error("concept mismatch");
  for (const a of "activities" in result ? result.activities : "reason" in result ? [result] : []) {
    const game = input.facts?.games?.find((g) => g.id === a.gameId);
    if ((a.gameId && !game) || (a.ply && (!game || a.ply > game.moves.length)))
      throw new Error("game mismatch");
  }
  return result as LearningOutput[K];
}
