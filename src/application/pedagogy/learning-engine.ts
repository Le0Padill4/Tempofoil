import { Chess, type Color, DEFAULT_POSITION } from "chess.js";
import { positionKey } from "../../domain/eco.ts";
import { legalMove, replayLine, validFen } from "../../domain/pedagogy/board.ts";
import {
  buildChallenge,
  type ChallengeDefinition,
  type ChallengeKey,
  type ChallengeKind,
  type ChallengeScore,
  challengeKinds,
  challengeRules,
  type ItemSubmission,
  scoreChallenge,
  seeded,
  shuffled,
  verifyAttempt,
} from "../../domain/pedagogy/challenge.ts";
import {
  type CoachAnswer,
  type CoachContext,
  type CoachIntent,
  type CoachProvider,
  coachAnswer,
  coachIntents,
  grounded,
  readIntent,
  readMove,
} from "../../domain/pedagogy/coach.ts";
import { compareMoves as compare, type MoveComparison } from "../../domain/pedagogy/compare.ts";
import type { Concept } from "../../domain/pedagogy/concept.ts";
import {
  type DifficultyLevel,
  type EducationalHint,
  type EducationalMoveFeedback,
  type EngineEvidence,
  type EngineLine,
  type HintLevel,
  type Lang,
  type Text,
  text,
} from "../../domain/pedagogy/contracts.ts";
import { type EvidenceIndex, type Lesson, toExercise } from "../../domain/pedagogy/curriculum.ts";
import {
  type AnswerInput,
  checkAnswer,
  type EducationalExercise,
  type PublicExercise,
  publicExercise,
} from "../../domain/pedagogy/exercise.ts";
import { explainLegalMove, type MoveExplanation } from "../../domain/pedagogy/explain.ts";
import {
  type BookInfo,
  evaluateStudentMove as judgeStudentMove,
  type LearningObjective,
} from "../../domain/pedagogy/feedback.ts";
import { hintFor, hintSteps } from "../../domain/pedagogy/hints.ts";
import { levelProfile } from "../../domain/pedagogy/level.ts";
import { type ConceptMastery, type LearningEvent, masteryIndex } from "../../domain/pedagogy/mastery.ts";
import {
  detectMistakePatterns as detectPatterns,
  type GameRecord,
  type RecurringTheme,
} from "../../domain/pedagogy/mistakes.ts";
import { matchProfile, type OpeningProfile } from "../../domain/pedagogy/opening.ts";
import {
  type CatalogLine,
  curatedNote,
  entryExercises,
  type OpeningLesson,
  type OpeningQuestion,
  openingLesson,
  recognitionExercises,
  withNote,
} from "../../domain/pedagogy/opening-lesson.ts";
import {
  type OpponentGame,
  type OpponentPreparation,
  prepareAgainst,
} from "../../domain/pedagogy/opponent.ts";
import { type ExerciseRefusal, personalExercise } from "../../domain/pedagogy/personal.ts";
import {
  buildTrainingPlan,
  type TrainingPlan,
  type WeeklyReport,
  weeklyReport,
} from "../../domain/pedagogy/plan.ts";
import {
  explainPosition as describePosition,
  identifyConcepts as findConcepts,
  type IdentifiedConcept,
  type PositionExplanation,
} from "../../domain/pedagogy/position.ts";
import {
  type ConceptPriority,
  type LessonRecommendation,
  rankConcepts,
  recommendLessons,
} from "../../domain/pedagogy/recommend.ts";
import {
  analyzeRepertoire,
  type CatalogLookup,
  type ObservedReply,
  type RepertoireLine,
  type RepertoireReport,
  repertoireExercises,
  repertoireGraph,
  type TransitionLesson,
  transitionLessons,
} from "../../domain/pedagogy/repertoire.ts";
import { failure, type Result, success } from "./result.ts";

/** Catalog access. The adapter over the existing eco.ts lives in infrastructure. */
export interface CatalogPort {
  lines(): readonly CatalogLine[];
  line(id: string): CatalogLine | undefined;
  replies: CatalogLookup;
  /** Row that ends exactly at this position. */
  at(fen: string): { id: string; name: Text } | undefined;
  /** Deepest named position of a game. */
  identify(fens: readonly string[]): { id: string; name: Text } | undefined;
  book(fen: string, san: string): BookInfo;
}
/** Everything the engine reads. Each part may be empty and the engine still answers. */
export type LearningContent = {
  concepts: readonly Concept[];
  openings: readonly OpeningProfile[];
  lessons: readonly Lesson[];
  evidence: EvidenceIndex;
};
export type LearningEngineDeps = {
  content: LearningContent;
  catalog?: CatalogPort;
  /** Optional language model. It is called only when a request sets `allowExternal`. */
  provider?: CoachProvider;
  providerTimeoutMs?: number;
};

export type LearnerState = {
  elo: number;
  events?: readonly LearningEvent[];
  games?: readonly GameRecord[];
  /** Lesson ids already finished. */
  completed?: readonly string[];
  /** Pending reviews per concept, from the existing scheduler. */
  due?: ReadonlyMap<string, number>;
  now: number;
};
export type PublicLesson = {
  type: "academy";
  lesson: Omit<Lesson, "exercises">;
  exercises: PublicExercise[];
  provenance: "agent-authored";
};
export type PublicOpeningLesson = {
  type: "opening";
  lesson: Omit<OpeningLesson, "exercises">;
  exercises: PublicExercise[];
};
export type StudentAnswer = {
  exerciseId: string;
  answer: AnswerInput;
  /** Solver moves already found in a sequence. */
  step?: number;
  elo: number;
  engine?: EngineEvidence;
  playedLine?: EngineLine;
  repertoire?: string[];
  priorAttempts?: number;
  hintLevel?: number;
};
export type FreeMove = {
  fen: string;
  move: string;
  objective: LearningObjective;
  elo: number;
  engine?: EngineEvidence;
  playedLine?: EngineLine;
  repertoire?: string[];
  priorAttempts?: number;
  hintLevel?: number;
};
export type StudentResult = {
  correct: boolean;
  complete: boolean;
  step: number;
  /** Opponent reply to play when a sequence continues, and the position after the student's move. */
  reply?: string;
  fen?: string;
  /** Only for answers given as a move. */
  feedback?: EducationalMoveFeedback;
  message: Text;
  retryAllowed: boolean;
  creditsMastery: boolean;
};
export type CoachInput = {
  fen: string;
  elo: number;
  lang?: Lang;
  /** Free question, or a fixed intent from the UI. */
  question?: string;
  intent?: CoachIntent;
  history?: string[];
  startFen?: string;
  move?: string;
  other?: string;
  student?: Color;
  engine?: EngineEvidence;
  extraLines?: EngineLine[];
  games?: readonly GameRecord[];
  discussed?: string[];
  previous?: CoachAnswer;
  /** The learner's explicit consent to send this position and question to the provider. */
  allowExternal?: boolean;
};
export type CoachReply = CoachAnswer & {
  /** Rewritten text in the requested language, only when a provider answered and passed the check. */
  rewritten?: string;
  /** Intents to offer as buttons when the question was not understood. */
  suggestions?: readonly CoachIntent[];
};

const openIntents: readonly CoachIntent[] = ["threat", "plan", "improve-piece", "alternatives"];
const isStep = (n: unknown): n is number => Number.isInteger(n) && (n as number) >= 0;
const validGames = (games: readonly GameRecord[] | undefined) =>
  games === undefined || (Array.isArray(games) && games.every((g) => g && Array.isArray(g.moves)));
const validState = (s: LearnerState) =>
  Number.isFinite(s.now) &&
  (s.events === undefined || Array.isArray(s.events)) &&
  (s.completed === undefined || Array.isArray(s.completed)) &&
  (s.due === undefined || typeof s.due?.get === "function") &&
  validGames(s.games);
const badState = () => failure("invalid-input", "now, events, games, completed, due");
const legalFen = (fen: unknown): fen is string => typeof fen === "string" && validFen(fen);

/**
 * One entry point for the interface. It has no side effects outside its own
 * exercise registry, reads no clock and never touches the stored games.
 */
export function createLearningEngine(deps: LearningEngineDeps) {
  const { concepts, openings, lessons, evidence } = deps.content;
  const catalog = deps.catalog;
  const registry = new Map<string, EducationalExercise>();
  const keys = new Map<string, { key: ChallengeKey; definition: ChallengeDefinition }>();
  const register = <T extends EducationalExercise>(e: T) => {
    registry.set(e.id, e);
    return e;
  };
  for (const l of lessons) for (const e of l.exercises) register(toExercise(l, e, evidence[e.id]));
  const academy = [...registry.values()];
  const nameOf = (fens: readonly string[]) => catalog?.identify(fens)?.name;
  const profileOf = (name?: Text) => (name ? matchProfile(openings, name.en) : undefined);
  /** Positions up to `fen`. A history that leads somewhere else is ignored, so it cannot name the opening. */
  const pathTo = (fen: string, start: string, history: readonly string[] | undefined) => {
    const moves = Array.isArray(history) ? replayLine(start, history) : undefined;
    const fens = moves?.length ? [start, ...moves.map((m) => m.after)] : [];
    const last = fens.at(-1);
    return last && positionKey(last) === positionKey(fen) ? fens : [fen];
  };
  const level = (elo: number) => levelProfile(elo);

  /** Why a legal move makes sense. Use it for examples or once the answer is known. */
  function explainMove(input: {
    fen: string;
    move: string;
    elo: number;
    /** Search of the position after the move. */
    engine?: EngineEvidence;
    history?: string[];
  }): Result<MoveExplanation & { opening?: Text }> {
    if (!legalFen(input.fen)) return failure("unsupported-position");
    const m = legalMove(input.fen, input.move);
    if (!m) return failure("illegal-move", input.move);
    const name = nameOf([...pathTo(input.fen, DEFAULT_POSITION, input.history), m.after]);
    const base = explainLegalMove(m, level(input.elo), input.engine);
    const note =
      name && new Chess(input.fen).moveNumber() <= 15 ? curatedNote(profileOf(name), m) : undefined;
    return success({
      ...base,
      opening: name,
      ...withNote(base, note),
      evidence: note ? [...base.evidence, { source: "editorial", fact: "family-note" }] : base.evidence,
    });
  }
  function explainPosition(input: { fen: string; elo: number }): Result<PositionExplanation> {
    return legalFen(input.fen)
      ? success(describePosition(input.fen, level(input.elo)))
      : failure("unsupported-position");
  }
  function identifyConcepts(input: { fen: string }): Result<IdentifiedConcept[]> {
    return legalFen(input.fen) ? success(findConcepts(input.fen)) : failure("unsupported-position");
  }
  function compareMoves(input: {
    fen: string;
    moves: [string, string];
    engine?: EngineEvidence;
    extraLines?: EngineLine[];
  }): Result<MoveComparison> {
    if (!legalFen(input.fen)) return failure("unsupported-position");
    if (!Array.isArray(input.moves) || input.moves.length !== 2) return failure("invalid-input", "moves");
    const bad = input.moves.findIndex((m) => !legalMove(input.fen, m));
    if (bad >= 0) return failure("illegal-move", String(input.moves[bad]));
    return success(compare(input.fen, input.moves, input.engine, input.extraLines));
  }
  /** One level at a time. The caller stores the highest level and sends it with the answer. */
  function generateHint(input: {
    exerciseId: string;
    level: HintLevel;
    step?: number;
  }): Result<EducationalHint> {
    const e = registry.get(input.exerciseId);
    if (!e) return failure("not-found", input.exerciseId);
    if (![1, 2, 3, 4].includes(input.level)) return failure("invalid-input", "level");
    const step = input.step ?? 0;
    if (!isStep(step) || step >= hintSteps(e)) return failure("invalid-input", "step");
    return success(hintFor(e, input.level, step));
  }

  function studentMove(input: FreeMove): EducationalMoveFeedback {
    const m = legalMove(input.fen, input.move);
    return judgeStudentMove({
      ...input,
      level: level(input.elo),
      book: m && catalog?.book(input.fen, m.san),
    });
  }
  /** Accepts a registered exercise, or a position with its own objective. */
  function evaluateStudentMove(input: StudentAnswer | FreeMove): Result<StudentResult> {
    if ("objective" in input) {
      if (!legalFen(input.fen)) return failure("unsupported-position");
      const { objective } = input;
      if (!Array.isArray(objective?.solutions) || !objective.goal || !Array.isArray(objective.conceptIds))
        return failure("invalid-input", "objective");
      // SAN or UCI, like the student's move.
      const sans = (list: readonly string[] = []) => list.flatMap((s) => legalMove(input.fen, s)?.san ?? []);
      const solutions = sans(objective.solutions);
      if (!solutions.length) return failure("invalid-input", "objective.solutions");
      const feedback = studentMove({
        ...input,
        objective: { ...objective, solutions, alternatives: sans(objective.alternatives) },
      });
      return success({
        correct: feedback.satisfiesObjective,
        complete: feedback.satisfiesObjective,
        step: Number(feedback.satisfiesObjective),
        fen: legalMove(input.fen, input.move)?.after,
        feedback,
        message: feedback.shortExplanation,
        retryAllowed: feedback.retryAllowed,
        creditsMastery: feedback.creditsMastery,
      });
    }
    const e = registry.get(input.exerciseId);
    if (!e) return failure("not-found", input.exerciseId);
    const step = input.step ?? 0;
    if (!isStep(step)) return failure("invalid-input", "step");
    if (!input.answer) return failure("invalid-input", "answer");
    const check = checkAnswer(e, input.answer, step);
    const clean = !input.priorAttempts && !input.hintLevel;
    const a = e.answer;
    if (a.type !== "move") {
      if (!check.valid) return failure("invalid-input", a.type);
      return success({
        ...check,
        message: check.correct
          ? e.explanation
          : text(
              "That is not it yet. Look at the board and try again.",
              "Todavía no. Mira el tablero y vuelve a intentarlo.",
            ),
        retryAllowed: !check.correct,
        creditsMastery: check.correct && clean,
      });
    }
    if (typeof input.answer.move !== "string" || !input.answer.move)
      return failure("invalid-input", "answer.move");
    let fen = e.fen;
    if (step) {
      const before = a.line && replayLine(e.fen, a.line.slice(0, step * 2))?.at(-1);
      if (!before || step * 2 >= (a.line?.length ?? 0)) return failure("invalid-input", "step");
      fen = before.after;
    }
    const expected = step ? [(a.line as string[])[step * 2]] : a.solutions;
    const feedback = studentMove({
      fen,
      move: input.answer.move,
      elo: input.elo,
      engine: input.engine,
      playedLine: input.playedLine,
      repertoire: input.repertoire,
      priorAttempts: input.priorAttempts,
      hintLevel: input.hintLevel,
      objective: {
        goal: e.objective,
        solutions: expected,
        alternatives: step ? [] : e.alternatives,
        conceptIds: e.conceptIds,
        acceptEquivalent: e.kind !== "opening",
        explanation: check.complete ? e.explanation : undefined,
        opening:
          e.source.type === "catalog" && catalog?.line(e.source.ref)
            ? text(catalog.line(e.source.ref)?.name ?? "", catalog.line(e.source.ref)?.nameEs ?? "")
            : undefined,
      },
    });
    // A move that only the engine finds equivalent leaves the stored line, so the exercise ends there.
    const equal = feedback.satisfiesObjective && !check.correct;
    return success({
      correct: feedback.satisfiesObjective,
      complete: equal || check.complete,
      step: equal ? step + 1 : check.step,
      reply: check.reply,
      fen: check.fen ?? legalMove(fen, input.answer.move)?.after,
      feedback,
      message: feedback.shortExplanation,
      retryAllowed: feedback.retryAllowed,
      creditsMastery: feedback.creditsMastery && (equal || check.complete),
    });
  }

  function detectMistakePatterns(input: { games: readonly GameRecord[]; minimumConfidence?: number }) {
    return Array.isArray(input.games) && validGames(input.games)
      ? success(detectPatterns(input.games, input.minimumConfidence))
      : failure("invalid-input", "games");
  }
  /** One reliable exercise or the reason why there is none. The game is only read. */
  function generatePersonalExercise(input: {
    game: GameRecord;
    ply: number;
    engine?: EngineEvidence;
  }): Result<{ exercise: PublicExercise; findings: ReturnType<typeof detectPatterns>["findings"] }> {
    if (!input.game || !validGames([input.game])) return failure("invalid-input", "game");
    const r = personalExercise(input.game, input.ply, input.engine);
    if (r.ok) return success({ exercise: publicExercise(register(r.exercise)), findings: r.findings });
    const missing: ExerciseRefusal[] = ["no-evidence", "too-shallow"];
    return missing.includes(r.reason) ? failure("no-evidence", r.reason) : failure("refused", r.reason);
  }

  function generateLesson(
    input: { lessonId: string } | { lineId: string; side: Color; elo: number },
  ): Result<PublicLesson | PublicOpeningLesson> {
    if ("lessonId" in input) {
      const l = lessons.find((x) => x.id === input.lessonId);
      if (!l) return failure("not-found", input.lessonId);
      const { exercises, ...lesson } = l;
      return success({
        type: "academy",
        lesson,
        exercises: exercises.flatMap((e) => {
          const x = registry.get(e.id);
          return x ? [publicExercise(x)] : [];
        }),
        provenance: "agent-authored",
      });
    }
    const line = catalog?.line(input.lineId);
    if (!line) return failure("not-found", input.lineId);
    const made = openingLesson(line, input.side, openings, level(input.elo), (fen) =>
      (catalog?.replies(fen) ?? []).filter((r) => !r.flagged).map((r) => r.san),
    );
    if (!made) return failure("unsupported-position", input.lineId);
    const { exercises, ...lesson } = made;
    return success({ type: "opening", lesson, exercises: exercises.map((e) => publicExercise(register(e))) });
  }

  function study(input: LearnerState) {
    const mastery = masteryIndex(
      input.events ?? [],
      input.now,
      concepts.map((c) => c.id),
    );
    const found = detectPatterns(input.games ?? []);
    // One answer counts once, however many concepts it touches.
    const tries = (input.events ?? []).filter((e) => e.context !== "view" && e.attempt === 1);
    const clean = tries.filter((e) => e.correct && !e.hintLevel).length;
    const decisions = tries.length;
    const profile = levelProfile(input.elo, decisions ? { score: clean / decisions, decisions } : undefined);
    const ranked = rankConcepts({
      concepts,
      mastery,
      themes: found.themes,
      games: found.games,
      level: profile,
      now: input.now,
      due: input.due,
    });
    return { mastery, found, profile, ranked };
  }
  function calculateConceptMastery(input: {
    events: readonly LearningEvent[];
    now: number;
    conceptIds?: readonly string[];
  }): Result<ConceptMastery[]> {
    if (!Array.isArray(input.events) || !Number.isFinite(input.now))
      return failure("invalid-input", "events, now");
    const ids = input.conceptIds ?? concepts.map((c) => c.id);
    return success([...masteryIndex(input.events, input.now, ids).values()]);
  }
  function lessonsFor(input: LearnerState, count: number, s = study(input)): LessonRecommendation[] {
    const progress = { completed: new Set(input.completed ?? []) };
    return recommendLessons(lessons, s.ranked, progress, s.mastery, s.profile, count);
  }
  function recommendNextLesson(
    input: LearnerState & { count?: number },
  ): Result<{ lessons: LessonRecommendation[]; concepts: ConceptPriority[] }> {
    if (!validState(input)) return badState();
    const s = study(input);
    return success({ lessons: lessonsFor(input, input.count ?? 3, s), concepts: s.ranked.slice(0, 10) });
  }
  function generateTrainingPlan(
    input: LearnerState & {
      days: number;
      minutesPerDay: number;
      reviews?: readonly { id: string; day: number }[];
    },
  ): Result<TrainingPlan> {
    if (!(input.days >= 1) || !(input.minutesPerDay >= 5))
      return failure("invalid-input", "days, minutesPerDay");
    if (!validState(input)) return badState();
    const s = study(input);
    return success(
      buildTrainingPlan({
        days: input.days,
        minutesPerDay: input.minutesPerDay,
        ranked: s.ranked,
        lessons: lessonsFor(input, Math.min(10, Math.ceil(input.days)), s),
        catalog: lessons,
        concepts,
        due: input.reviews ?? [],
      }),
    );
  }
  function generateWeeklyReport(
    input: LearnerState & {
      /** Minutes east of UTC, to count active days by the learner's calendar. */
      utcOffsetMinutes?: number;
    },
  ): Result<WeeklyReport> {
    if (!validState(input)) return badState();
    const s = study(input);
    const themes: RecurringTheme[] = s.found.themes;
    return success(
      weeklyReport(
        input.events ?? [],
        input.now,
        themes,
        lessonsFor(input, 3, s),
        concepts,
        input.utcOffsetMinutes,
      ),
    );
  }

  function analyzeRepertoireCoverage(input: {
    lines: readonly RepertoireLine[];
    color: Color;
    observed?: readonly ObservedReply[];
    events?: readonly LearningEvent[];
  }): Result<RepertoireReport> {
    return success(
      analyzeRepertoire(
        input.lines,
        input.color,
        catalog?.replies ?? (() => []),
        input.observed,
        input.events,
      ),
    );
  }
  function recommendOpeningPreparation(input: {
    lines: readonly RepertoireLine[];
    color: Color;
    observed?: readonly ObservedReply[];
    events?: readonly LearningEvent[];
    opponent?: readonly OpponentGame[];
    count?: number;
  }): Result<{
    gaps: RepertoireReport["gaps"];
    exercises: PublicExercise[];
    transitions: TransitionLesson[];
    opponent?: OpponentPreparation;
  }> {
    const replies = catalog?.replies ?? (() => []);
    const report = analyzeRepertoire(input.lines, input.color, replies, input.observed, input.events);
    const opponent = input.opponent && prepareAgainst(input.lines, input.color, input.opponent, replies);
    const graph = repertoireGraph(input.lines, input.color);
    const positions = [
      ...report.forgotten.map((f) => f.fen),
      ...(opponent?.habits ?? []).flatMap((h) => {
        const m = h.answers.length ? legalMove(h.fen, h.reply) : undefined;
        return m ? [m.after] : [];
      }),
    ];
    const exercises = positions
      .flatMap((fen) => repertoireExercises(input.lines, input.color, fen, catalog?.at(fen)?.name, graph))
      .filter((e, i, all) => all.findIndex((x) => x.id === e.id) === i)
      .slice(0, input.count ?? 10);
    return success({
      gaps: report.gaps.slice(0, input.count ?? 10),
      exercises: exercises.map((e) => publicExercise(register(e))),
      transitions: transitionLessons(input.lines, input.color, openings, (fens) => nameOf(fens)?.en),
      opponent,
    });
  }

  function openingPool(kind: ChallengeKind, seed: string, family?: string): EducationalExercise[] {
    if (!catalog) return [];
    const at = catalog.at;
    const rows = catalog.lines().filter((l) => l.moves.length >= 4 && !l.warnings?.some(Boolean));
    const questions = rows.flatMap((l): OpeningQuestion[] => {
      const fen = l.fens?.at(-1) ?? replayLine(DEFAULT_POSITION, [...l.moves])?.at(-1)?.after;
      if (!fen || at(fen)?.id !== l.id) return [];
      const [en] = l.name.split(":");
      const [es] = l.nameEs.split(":");
      return [{ fen, name: text(l.name, l.nameEs), family: en, familyEs: es, lineId: l.id }];
    });
    if (kind === "opening-recognition") return recognitionExercises(questions);
    const wanted = rows.filter((l) => !family || l.name.split(":")[0] === family);
    // Finding every move that enters a line is slow. A seeded sample keeps the result reproducible.
    const sample = shuffled(
      wanted.toSorted((l, r) => (l.id < r.id ? -1 : 1)),
      seeded(`weekly-opening|${seed}`),
    ).slice(0, 30);
    const entries = entryExercises(sample, (fen) => at(fen)?.name.en);
    if (new Set(entries.map((e) => positionKey(e.fen))).size >= challengeRules[kind].items) return entries;
    // Small families are completed by naming the variation. Asking for the family would give the answer away.
    const variations = questions
      .filter((q) => !family || q.family === family)
      .map((q) => ({ ...q, family: q.name.en, familyEs: q.name.es }));
    return [
      ...entries,
      ...recognitionExercises(variations, text("Which variation is this?", "¿Qué variante es esta?")),
    ];
  }
  /**
   * The value is safe for a client. The solution key stays in this instance:
   * run it on a server for ranked events and persist `exportChallengeKey`.
   */
  function generateChallenge(input: {
    kind: ChallengeKind;
    seed: string;
    difficulty: DifficultyLevel;
    /** English family name for "weekly-opening". */
    family?: string;
    repertoire?: { lines: readonly RepertoireLine[]; color: Color };
    /** Server-only items, so ranked positions are not in the client bundle. */
    pool?: readonly EducationalExercise[];
  }): Result<ChallengeDefinition> {
    if (!challengeKinds.includes(input.kind) || !input.seed) return failure("invalid-input", "kind, seed");
    let pool = input.pool;
    if (!pool) {
      if (input.kind === "opening-recognition" || input.kind === "weekly-opening")
        pool = openingPool(input.kind, input.seed, input.family);
      else if (input.kind === "repertoire-recall") {
        const r = input.repertoire;
        const graph = r && repertoireGraph(r.lines, r.color);
        pool = graph
          ? [...graph.nodes.values()].flatMap((n) =>
              repertoireExercises([], graph.color, n.fen, undefined, graph),
            )
          : [];
      } else pool = academy;
    }
    const made = buildChallenge({ kind: input.kind, seed: input.seed, difficulty: input.difficulty, pool });
    if (!made)
      return failure(
        "no-evidence",
        "pool",
        text(
          "There are not enough verified positions for this challenge.",
          "No hay suficientes posiciones verificadas para este reto.",
        ),
      );
    keys.set(made.key.id, made);
    return success(made.definition);
  }
  const exportChallengeKey = (id: string) => keys.get(id);
  function restoreChallenge(saved: { key: ChallengeKey; definition: ChallengeDefinition }) {
    keys.set(saved.key.id, saved);
  }
  function validateChallengeAnswer(input: {
    challengeId: string;
    itemId: string;
    attempt: ItemSubmission["attempts"][number];
  }): Result<{ solved: boolean; steps: number }> {
    const saved = keys.get(input.challengeId);
    const item = saved?.key.exercises.find((e) => e.itemId === input.itemId);
    if (!item) return failure("not-found", input.itemId);
    if (!input.attempt) return failure("invalid-input", "attempt");
    const { solved, steps } = verifyAttempt(item.exercise, input.attempt);
    return success({ solved, steps });
  }
  /** Hints of a challenge go through its own rules. The caller must record the disclosed level. */
  function generateChallengeHint(input: {
    challengeId: string;
    itemId: string;
    level: HintLevel;
    step?: number;
  }): Result<EducationalHint> {
    const saved = keys.get(input.challengeId);
    const item = saved?.key.exercises.find((e) => e.itemId === input.itemId);
    if (!saved || !item) return failure("not-found", input.itemId);
    if (!(isStep(input.level) && input.level >= 1 && input.level <= challengeRules[saved.key.kind].hints))
      return failure(
        "refused",
        "hints",
        text("This challenge does not allow that hint.", "Este reto no permite esa pista."),
      );
    const step = input.step ?? 0;
    if (!isStep(step) || step >= hintSteps(item.exercise)) return failure("invalid-input", "step");
    return success(hintFor(item.exercise, input.level, step));
  }
  function calculateChallengeScore(input: {
    challengeId: string;
    submissions: readonly ItemSubmission[];
  }): Result<ChallengeScore> {
    const saved = keys.get(input.challengeId);
    if (!saved) return failure("not-found", input.challengeId);
    if (!Array.isArray(input.submissions)) return failure("invalid-input", "submissions");
    return success(scoreChallenge(saved.definition, saved.key, input.submissions));
  }

  /** Deterministic by default. A provider can only rewrite the verified answer, with consent. */
  async function askCoach(input: CoachInput, signal?: AbortSignal): Promise<Result<CoachReply>> {
    if (!legalFen(input.fen)) return failure("unsupported-position");
    if (input.question !== undefined && typeof input.question !== "string")
      return failure("invalid-input", "question");
    const intent = input.intent ?? (input.question ? readIntent(input.question) : undefined);
    if (!input.intent && !input.question?.trim()) return failure("invalid-input", "question");
    if (input.intent && !coachIntents.includes(input.intent)) return failure("invalid-input", "intent");
    const start = input.startFen ?? DEFAULT_POSITION;
    if (!legalFen(start)) return failure("unsupported-position", "startFen");
    if (!validGames(input.games)) return failure("invalid-input", "games");
    const name = nameOf(pathTo(input.fen, start, input.history));
    const profile = level(input.elo);
    const asked = input.question ? readMove(input.question, input.fen) : undefined;
    const context: CoachContext = {
      fen: input.fen,
      history: input.history,
      startFen: input.startFen,
      move: input.move ?? asked,
      other: input.other ?? (input.move && asked !== input.move ? asked : undefined),
      opening: name?.en,
      profile: profileOf(name),
      level: profile,
      student: input.student,
      engine: input.engine,
      extraLines: input.extraLines,
      findings: input.games?.length ? detectPatterns(input.games).findings : undefined,
      concepts,
      discussed: input.discussed,
      previous: input.previous,
    };
    if (!intent) {
      const unclear = text(
        "I did not understand the question. Choose one of these topics.",
        "No entendí la pregunta. Elige uno de estos temas.",
      );
      return success({
        intent: "unknown",
        short: unclear,
        detailed: unclear,
        conceptIds: [],
        squares: [],
        arrows: [],
        continuation: [],
        fen: input.fen,
        evidence: [],
        confidence: "none",
        source: "local",
        suggestions: openIntents,
      });
    }
    const answer = coachAnswer(intent, context);
    const provider = deps.provider;
    if (!provider || !input.allowExternal || !input.question || signal?.aborted) return success(answer);
    const facts = {
      short: answer.short,
      detailed: answer.detailed,
      conceptIds: answer.conceptIds,
      continuation: answer.continuation,
      evidence: answer.evidence,
      confidence: answer.confidence,
    };
    const timer = new AbortController();
    const abort = () => timer.abort();
    signal?.addEventListener("abort", abort);
    const id = setTimeout(abort, deps.providerTimeoutMs ?? 8000);
    try {
      const stopped = new Promise<never>((_, reject) =>
        timer.signal.addEventListener("abort", () => reject(Error("timeout"))),
      );
      const rewritten = await Promise.race([
        provider.complete(
          {
            question: input.question.slice(0, 500),
            lang: input.lang ?? "es",
            level: profile.band,
            fen: input.fen,
            facts,
          },
          timer.signal,
        ),
        stopped,
      ]);
      // Anything with a move that the facts do not contain is discarded.
      if (grounded(rewritten, facts))
        return success({ ...answer, rewritten: rewritten.trim(), source: "provider" });
    } catch {
      // Offline, timeout or provider failure: the verified local answer is already complete.
    } finally {
      clearTimeout(id);
      signal?.removeEventListener("abort", abort);
    }
    return success(answer);
  }

  return {
    explainMove,
    explainPosition,
    identifyConcepts,
    compareMoves,
    generateHint,
    evaluateStudentMove,
    detectMistakePatterns,
    generatePersonalExercise,
    generateLesson,
    recommendNextLesson,
    generateTrainingPlan,
    calculateConceptMastery,
    analyzeRepertoireCoverage,
    recommendOpeningPreparation,
    generateWeeklyReport,
    generateChallenge,
    validateChallengeAnswer,
    calculateChallengeScore,
    generateChallengeHint,
    askCoach,
    exportChallengeKey,
    restoreChallenge,
    /** Add an exercise stored by the caller, for example a personal one from an earlier session. */
    restoreExercise: (e: EducationalExercise) => {
      register(e);
    },
    /** Trusted code only: it contains the solution. */
    exportExercise: (id: string) => registry.get(id),
    conceptsOfExercise: (id: string) => registry.get(id)?.conceptIds,
  };
}
export type LearningEngine = ReturnType<typeof createLearningEngine>;
