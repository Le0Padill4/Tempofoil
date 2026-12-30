import type { DifficultyLevel, Text } from "./contracts.ts";
import { text } from "./contracts.ts";
import {
  type AnswerInput,
  checkAnswer,
  type EducationalExercise,
  type PublicExercise,
  publicExercise,
  stableId,
} from "./exercise.ts";

export const challengeKinds = [
  "daily-tactic",
  "opening-recognition",
  "best-continuation",
  "repertoire-recall",
  "strategic-decision",
  "endgame",
  "calculation",
  "visualization",
  "friend-match",
  "weekly-opening",
] as const;
export type ChallengeKind = (typeof challengeKinds)[number];
export const challengeVersion = 1;

export type ScoringPolicy = {
  /** Points of an item by difficulty 1 to 5. */
  base: readonly [number, number, number, number, number];
  /** Extra share of the base for answering at once, falling linearly to 0 at the time limit. */
  speedShare: number;
  /** Share of the base lost per disclosed hint level. */
  hintCost: number;
  /** Share of the base lost per wrong attempt. */
  wrongCost: number;
  /** Share credited for each solver move of an unfinished sequence. */
  partial: boolean;
};
export type TieBreaker = "solved" | "fewer-wrong" | "fewer-hints" | "faster";
export type ChallengeRules = {
  items: number;
  secondsPerItem: number;
  hints: 0 | 1 | 2 | 3;
  attempts: number;
  /** Position, order and options are equal for everyone. */
  competitive: boolean;
  scoring: ScoringPolicy;
  tieBreakers: readonly TieBreaker[];
  objective: Text;
  /** Accepts items by kind of exercise or concept. */
  accepts: (e: EducationalExercise) => boolean;
};
const scoring = (over: Partial<ScoringPolicy> = {}): ScoringPolicy => ({
  base: [10, 15, 20, 30, 40],
  speedShare: 0.25,
  hintCost: 0.25,
  wrongCost: 0.25,
  partial: false,
  ...over,
});
const ties: readonly TieBreaker[] = ["solved", "fewer-wrong", "fewer-hints", "faster"];
const has =
  (...ids: string[]) =>
  (e: EducationalExercise) =>
    e.conceptIds.some((c) => ids.includes(c));
const tacticIds = [
  "fork",
  "pin",
  "skewer",
  "discovered-attack",
  "double-attack",
  "removing-defender",
  "deflection",
  "decoy",
  "overloading",
  "interference",
  "zwischenzug",
  "trapped-piece",
  "back-rank",
  "mating-patterns",
];
const proven = (e: EducationalExercise) => e.evidence !== "editorial";
const isMove = (e: EducationalExercise) => e.answer.type === "move";
export const challengeRules: Record<ChallengeKind, ChallengeRules> = {
  "daily-tactic": {
    items: 1,
    secondsPerItem: 300,
    hints: 3,
    attempts: 3,
    competitive: true,
    scoring: scoring({ speedShare: 0.1 }),
    tieBreakers: ties,
    objective: text("Find the tactic of the day.", "Encuentra la táctica del día."),
    accepts: (e) => isMove(e) && proven(e) && has(...tacticIds)(e),
  },
  "opening-recognition": {
    items: 8,
    secondsPerItem: 20,
    hints: 0,
    attempts: 1,
    competitive: true,
    scoring: scoring(),
    tieBreakers: ties,
    objective: text("Name the opening on the board.", "Nombra la apertura del tablero."),
    accepts: (e) => e.answer.type === "choice" && e.source.type === "catalog",
  },
  "best-continuation": {
    items: 5,
    secondsPerItem: 90,
    hints: 1,
    attempts: 2,
    competitive: true,
    scoring: scoring(),
    tieBreakers: ties,
    objective: text("Find the strongest continuation.", "Encuentra la continuación más fuerte."),
    accepts: (e) =>
      isMove(e) && ["engine", "tablebase", "exact"].includes(e.evidence) && !e.alternatives.length,
  },
  "repertoire-recall": {
    items: 6,
    secondsPerItem: 30,
    hints: 1,
    attempts: 1,
    // Each player has a different repertoire, so results are never ranked against others.
    competitive: false,
    scoring: scoring({ speedShare: 0 }),
    tieBreakers: ties,
    objective: text("Recall your own saved replies.", "Recuerda tus propias respuestas guardadas."),
    accepts: (e) => e.kind === "opening" && isMove(e),
  },
  "strategic-decision": {
    items: 4,
    secondsPerItem: 120,
    hints: 1,
    attempts: 1,
    competitive: true,
    scoring: scoring({ speedShare: 0 }),
    tieBreakers: ties,
    objective: text("Choose the plan that fits the position.", "Elige el plan que encaja con la posición."),
    accepts: (e) =>
      proven(e) &&
      has(
        "weak-squares",
        "outposts",
        "open-files",
        "space-advantage",
        "piece-activity",
        "bad-bishop",
        "bishop-pair",
        "prophylaxis",
        "exchange-decisions",
        "strategic-planning",
        "isolated-pawns",
        "doubled-pawns",
        "backward-pawns",
        "pawn-chains",
        "hanging-pawns",
        "minority-attack",
        "carlsbad-structure",
      )(e),
  },
  endgame: {
    items: 4,
    secondsPerItem: 120,
    hints: 1,
    attempts: 1,
    competitive: true,
    scoring: scoring(),
    tieBreakers: ties,
    objective: text("Keep the result the endgame deserves.", "Conserva el resultado que merece el final."),
    accepts: (e) =>
      ["tablebase", "exact"].includes(e.evidence) &&
      has(
        "basic-mates",
        "opposition",
        "key-squares",
        "rule-of-the-square",
        "king-activity",
        "pawn-races",
        "lucena",
        "philidor",
        "rook-activity",
        "minor-piece-endings",
        "drawing-techniques",
        "conversion",
        "passed-pawns",
      )(e),
  },
  calculation: {
    items: 3,
    secondsPerItem: 240,
    hints: 0,
    attempts: 1,
    competitive: true,
    scoring: scoring({ speedShare: 0.1, partial: true }),
    tieBreakers: ties,
    objective: text("Calculate the whole line before you move.", "Calcula toda la línea antes de mover."),
    accepts: (e) => e.answer.type === "move" && (e.answer.line?.length ?? 0) >= 3 && proven(e),
  },
  visualization: {
    items: 6,
    secondsPerItem: 30,
    hints: 0,
    attempts: 1,
    competitive: true,
    scoring: scoring(),
    tieBreakers: ties,
    objective: text(
      "Answer from the picture in your head.",
      "Responde con la imagen que tienes en la cabeza.",
    ),
    accepts: (e) => has("board-vision", "visual-memory", "board-coordinates")(e),
  },
  "friend-match": {
    items: 5,
    secondsPerItem: 60,
    hints: 0,
    attempts: 1,
    competitive: true,
    scoring: scoring(),
    tieBreakers: ties,
    objective: text(
      "Same positions, same time. Who solves more?",
      "Mismas posiciones y mismo tiempo. ¿Quién resuelve más?",
    ),
    accepts: (e) =>
      isMove(e) && ["engine", "tablebase", "exact"].includes(e.evidence) && !e.alternatives.length,
  },
  "weekly-opening": {
    items: 10,
    secondsPerItem: 45,
    hints: 0,
    attempts: 1,
    competitive: true,
    scoring: scoring({ speedShare: 0.15 }),
    tieBreakers: ties,
    objective: text("One opening, ten questions.", "Una apertura, diez preguntas."),
    accepts: (e) => e.source.type === "catalog",
  },
};

export type ChallengeItem = Omit<
  PublicExercise,
  "source" | "conceptIds" | "evidence" | "stage" | "version"
> & { points: number };
/** Safe to send to a client before the challenge ends. */
export type ChallengeDefinition = {
  id: string;
  version: number;
  kind: ChallengeKind;
  objective: Text;
  competitive: boolean;
  items: ChallengeItem[];
  secondsPerItem: number;
  hints: number;
  attempts: number;
  scoring: ScoringPolicy;
  tieBreakers: readonly TieBreaker[];
};
/** Server side only. Contains every solution. */
export type ChallengeKey = {
  id: string;
  version: number;
  kind: ChallengeKind;
  exercises: { itemId: string; exercise: EducationalExercise }[];
};

/** Deterministic generator: the same seed gives the same sequence on every platform. */
export function seeded(seed: string) {
  let h = 1779033703 ^ seed.length;
  for (let i = 0; i < seed.length; i++) {
    h = Math.imul(h ^ seed.charCodeAt(i), 3432918353);
    h = (h << 13) | (h >>> 19);
  }
  let a = h >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
export function shuffled<T>(items: readonly T[], random: () => number) {
  const out = [...items];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

export type ChallengeRequest = {
  kind: ChallengeKind;
  /** Keep it on the server for ranked events: with the content pool it reproduces the challenge. */
  seed: string;
  pool: readonly EducationalExercise[];
  difficulty: DifficultyLevel;
};
export type GeneratedChallenge = { definition: ChallengeDefinition; key: ChallengeKey };
/** Undefined when the pool cannot fill the challenge with accepted items. */
export function buildChallenge({
  kind,
  seed,
  pool,
  difficulty,
}: ChallengeRequest): GeneratedChallenge | undefined {
  const rules = challengeRules[kind];
  const random = seeded(kind + "|" + challengeVersion + "|" + seed);
  // Sort first, so the order in which modules were loaded has no influence.
  const accepted = pool.filter(rules.accepts).toSorted((l, r) => (l.id < r.id ? -1 : l.id > r.id ? 1 : 0));
  const order = shuffled(accepted, random).toSorted(
    (l, r) => Math.abs(l.difficulty - difficulty) - Math.abs(r.difficulty - difficulty),
  );
  const used = new Set<string>();
  const chosen: EducationalExercise[] = [];
  for (const e of order) {
    const board = e.fen.split(" ").slice(0, 2).join(" ");
    if (used.has(board)) continue;
    used.add(board);
    chosen.push(e);
    if (chosen.length === rules.items) break;
  }
  if (chosen.length < rules.items) return;
  chosen.sort((l, r) => l.difficulty - r.difficulty || (l.id < r.id ? -1 : 1));
  const id = stableId("challenge", kind, String(challengeVersion), seed, ...chosen.map((e) => e.id));
  const exercises = chosen.map((e, i) => {
    const exercise =
      e.answer.type === "choice"
        ? { ...e, answer: { ...e.answer, options: shuffled(e.answer.options, random) } }
        : e;
    if (exercise.answer.type !== "choice") return { itemId: `${id}/${i + 1}`, exercise };
    // Neutral option ids. Authoring ids may describe the answer.
    const { options, correct } = exercise.answer;
    const at = options.findIndex((o) => o.id === correct);
    return {
      itemId: `${id}/${i + 1}`,
      exercise: {
        ...exercise,
        answer: {
          type: "choice" as const,
          options: options.map((o, n) => ({ id: "abcd"[n], text: o.text })),
          correct: "abcd"[at],
        },
      },
    };
  });
  return {
    key: { id, version: challengeVersion, kind, exercises },
    definition: {
      id,
      version: challengeVersion,
      kind,
      objective: rules.objective,
      competitive: rules.competitive,
      secondsPerItem: rules.secondsPerItem,
      hints: rules.hints,
      attempts: rules.attempts,
      scoring: rules.scoring,
      tieBreakers: rules.tieBreakers,
      items: exercises.map(({ itemId, exercise }) => {
        // The source, concept and evidence would name the motif or link to the solution.
        const {
          source: _s,
          conceptIds: _c,
          evidence: _e,
          stage: _t,
          version: _v,
          ...open
        } = publicExercise(exercise);
        return { ...open, id: itemId, points: rules.scoring.base[exercise.difficulty - 1] };
      }),
    },
  };
}

/** Everything needed to recompute a result. Times and hints must come from the server's own record. */
export type ItemSubmission = {
  itemId: string;
  /** Attempts in order. For a sequence every attempt lists all solver moves. */
  attempts: { moves?: string[]; squares?: string[]; option?: string }[];
  elapsedMs: number;
  hintLevel: number;
};
export type ItemResult = {
  itemId: string;
  solved: boolean;
  /** Solver moves found in the best attempt. */
  steps: number;
  wrong: number;
  hintLevel: number;
  elapsedMs: number;
  late: boolean;
  points: number;
};

/** Check one attempt against the server key. Never reads a client-side score or a "correct" flag. */
export function verifyAttempt(exercise: EducationalExercise, sent: ItemSubmission["attempts"][number]) {
  const attempt = {
    moves: Array.isArray(sent?.moves) ? sent.moves : [],
    squares: Array.isArray(sent?.squares) ? sent.squares : [],
    option: sent?.option,
  };
  const a = exercise.answer;
  if (a.type !== "move") {
    const input: AnswerInput = { squares: attempt.squares, option: attempt.option };
    const r = checkAnswer(exercise, input);
    return { solved: r.complete, steps: Number(r.correct), total: 1 };
  }
  const total = a.line ? Math.ceil(a.line.length / 2) : 1;
  let step = 0;
  for (const move of attempt.moves.slice(0, total)) {
    const r = checkAnswer(exercise, { move }, step);
    if (!r.correct) break;
    step = r.step;
    if (r.complete) return { solved: true, steps: step, total };
  }
  return { solved: false, steps: step, total };
}
export type ChallengeScore = {
  challengeId: string;
  version: number;
  points: number;
  solved: number;
  wrong: number;
  hints: number;
  elapsedMs: number;
  items: ItemResult[];
};
/** Pure and deterministic, so the same code can run on the server. */
export function scoreChallenge(
  definition: ChallengeDefinition,
  key: ChallengeKey,
  submissions: readonly ItemSubmission[],
): ChallengeScore {
  if (definition.id !== key.id || definition.version !== key.version)
    throw Error("Challenge version mismatch");
  // Rules come from the trusted table, never from the definition a client may have edited.
  const rules = challengeRules[key.kind];
  const policy = rules.scoring;
  const limit = rules.secondsPerItem * 1000;
  const items = key.exercises.map(({ itemId, exercise }): ItemResult => {
    const sent = submissions.find((s) => s?.itemId === itemId);
    const empty = {
      itemId,
      solved: false,
      steps: 0,
      wrong: 0,
      hintLevel: 0,
      elapsedMs: limit,
      late: false,
      points: 0,
    };
    if (!sent) return empty;
    // A missing or impossible time counts as the whole limit, so it can never help.
    const elapsed =
      Number.isFinite(sent.elapsedMs) && sent.elapsedMs >= 0 ? Math.round(sent.elapsedMs) : limit;
    const hintLevel = Math.min(4, Math.max(0, Math.trunc(Number(sent.hintLevel) || 0)));
    const late = elapsed > limit;
    let wrong = 0,
      steps = 0,
      total = 1,
      solved = false;
    for (const attempt of (Array.isArray(sent.attempts) ? sent.attempts : []).slice(0, rules.attempts)) {
      const r = verifyAttempt(exercise, attempt);
      total = r.total;
      steps = Math.max(steps, r.steps);
      if (r.solved) {
        solved = true;
        break;
      }
      wrong++;
    }
    const base = policy.base[exercise.difficulty - 1];
    let points = 0;
    if (!late && hintLevel <= rules.hints) {
      if (solved) {
        const speed = policy.speedShare * (1 - elapsed / limit);
        points = Math.max(
          0,
          Math.round(base * Math.max(0, 1 + speed - policy.hintCost * hintLevel - policy.wrongCost * wrong)),
        );
      } else if (policy.partial) points = Math.floor((base * 0.5 * steps) / total);
    }
    return {
      itemId,
      solved: solved && !late,
      steps,
      wrong,
      hintLevel,
      elapsedMs: Math.min(elapsed, limit),
      late,
      points,
    };
  });
  const sum = (f: (r: ItemResult) => number) => items.reduce((n, r) => n + f(r), 0);
  return {
    challengeId: key.id,
    version: key.version,
    points: sum((r) => r.points),
    solved: sum((r) => Number(r.solved)),
    wrong: sum((r) => r.wrong),
    hints: sum((r) => r.hintLevel),
    elapsedMs: sum((r) => r.elapsedMs),
    items,
  };
}
/** Negative when `l` ranks first. Zero is a real tie and must be shown as one. */
export function compareScores(l: ChallengeScore, r: ChallengeScore, breakers: readonly TieBreaker[] = ties) {
  if (l.challengeId !== r.challengeId || l.version !== r.version)
    throw Error("Different challenges cannot be compared");
  if (l.points !== r.points) return r.points - l.points;
  for (const b of breakers) {
    const d =
      b === "solved"
        ? r.solved - l.solved
        : b === "fewer-wrong"
          ? l.wrong - r.wrong
          : b === "fewer-hints"
            ? l.hints - r.hints
            : l.elapsedMs - r.elapsedMs;
    if (d) return d;
  }
  return 0;
}
/** Explanations to disclose once the participant can no longer answer. */
export const challengeReview = (key: ChallengeKey) =>
  key.exercises.map(({ itemId, exercise }) => ({
    itemId,
    fen: exercise.fen,
    answer: exercise.answer,
    alternatives: exercise.alternatives,
    explanation: exercise.explanation,
    conceptIds: exercise.conceptIds,
    source: exercise.source,
  }));
