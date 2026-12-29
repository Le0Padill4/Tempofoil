import { verdicts } from "../domain/exercise-verdict";
import { academySchema } from "./academy";
import { z } from "zod";
import { Chess } from "chess.js";
import { gameSchema, validViews, validGameId } from "../domain/game";
import { analysisSchema, settingsSchema, PRESETS } from "../domain/analysis";
import { lineSchema } from "../domain/repertoire";
import type { Study } from "../domain/learning";
import { exerciseKey, legacyExerciseKey, replay, type Lang } from "../domain/courses";
import { batchParser } from "../domain/pgn";
const word = z.string().max(1500);
const text = z.object({ en: word, es: word });
export const exerciseSchema = z
  .object({
    fen: z.string().max(120),
    solutions: z.array(z.string().min(2).max(12)).min(1).max(256),
    title: text,
    detail: text,
    hint: text,
    kind: z.enum(["opening", "tactic", "ending", "game", "personal"]),
    last: word.optional(),
    line: word.optional(),
    ply: z.int().nonnegative().optional(),
    source: word.optional(),
    applied: z.boolean().optional(),
    objective: z.enum(["decision", "exact", "recognition", "tactic"]).optional(),
    correction: z.boolean().optional(),
    order: z.array(z.string().min(2).max(12)).max(256).optional(),
  })
  .refine((q) => {
    try {
      if (q.order) {
        if (q.order.length !== q.ply || !q.line?.startsWith("shuffle-")) return false;
        const b = new Chess();
        for (const san of q.order) b.move(san, { strict: true });
        if (b.fen() !== q.fen) return false;
      }
      const legal = new Chess(q.fen).moves();
      return q.solutions.every((m) => legal.includes(m));
    } catch {
      return false;
    }
  });
const memorySchema = z.object({
  demoMiss: z.boolean().optional(),
  exercise: exerciseSchema,
  card: z.object({
    cardId: word,
    stability: z.number().nonnegative(),
    stabilityFast: z.number().nonnegative(),
    difficulty: z.number().min(0).max(10),
    state: z.union([z.literal(0), z.literal(1), z.literal(2), z.literal(3)]),
    scheduleStatus: z.enum(["new", "learning", "review"]),
    dueAt: z.coerce.date(),
    lastReviewAt: z.coerce.date().nullable(),
    reps: z.int().nonnegative(),
    lapses: z.int().nonnegative(),
    learningStep: z.int().nonnegative(),
    scheduledDays: z.number().nonnegative(),
  }),
});
const mode = z.enum(["daily", "guided", "recall", "timed", "mixed"]);
export type Mode = z.infer<typeof mode>;
const attempt = z.object({
  verdict: z.enum(verdicts).optional(),
  assisted: z.boolean().optional(),
  answer: z.string().max(12),
  hint: z.int().min(0).max(4),
  flip: z.boolean(),
  autoReply: z.boolean().optional(),
  replyShown: z.boolean().optional(),
  tries: z.int().nonnegative(),
  remaining: z.int().min(0).max(30),
  wins: z.int().nonnegative(),
});
export type Attempt = z.infer<typeof attempt>;
const checkpoint = z
  .object({
    day: z.int(),
    items: z.array(exerciseSchema),
    index: z.int().nonnegative(),
    attempt: attempt.optional(),
    missed: z.array(z.int().nonnegative()).optional(),
    evidence: z.record(z.string().regex(/^\d+$/), z.int().nonnegative()).optional(),
    startedAtSecond: z.int().nonnegative().optional(),
    elapsed: z.int().nonnegative().optional(),
    paused: z.boolean().optional(),
    masteryTest: z.boolean().optional(),
    budget: z.int().positive().optional(),
    lastSolution: z.string().max(12).optional(),
  })
  .refine(
    (c) =>
      c.index <= c.items.length &&
      !c.missed?.some((index) => index >= c.items.length) &&
      (!c.attempt?.answer ||
        (c.items[c.index] && new Chess(c.items[c.index].fen).moves().includes(c.attempt.answer))),
  );
const drill = checkpoint.safeExtend({
  mode: mode.exclude(["daily"]),
  origin: z
    .string()
    .max(200)
    .regex(
      /^(today|home|learn|openings(\/(eco|learn|black))?(\/[a-zA-Z0-9_:-]+)?|training|practice|games|insights|analysis(\/[a-zA-Z0-9_:-]+){1,2}(\/solution)?|plans|path|tactics|workshop|academy(\/[a-zA-Z0-9_%:.-]+)?|prepare|explore(\/[a-zA-Z0-9_:-]+)?|trends|progress|puzzles|repertoire(\/[a-zA-Z0-9_:-]+\/[0-9]+)?)$/,
    )
    .catch("practice"),
});
const linked = z.object({
  username: z.string().min(1).max(64),
  provider: z.enum(["chess.com", "lichess"]),
  at: z.int().nonnegative(),
  incomplete: z.boolean(),
  auto: z.boolean().optional(),
  historySince: z.int().nonnegative().optional(),
  checkedAt: z.int().nonnegative().optional(),
  retryAt: z.int().nonnegative().optional(),
  limit: z.int().positive().max(500),
});
const courseSpot = z.object({
  id: z.string().regex(/^[a-z0-9-]{1,32}$/),
  color: z.enum(["w", "b"]),
  mode: z.enum(["learn", "recall", "transition", "random", "compare", "challenge", "tactics", "model"]),
  ply: z.int().min(0).max(128),
  start: z.int().min(0).max(128),
  hint: z.int().min(0).max(4),
  tries: z.int().min(0),
  answer: z.string().max(12),
  assisted: z.boolean(),
  rescue: z.boolean(),
  done: z.boolean(),
  at: z.int().nonnegative(),
  version: z.string().max(64),
  signature: z.string().max(1100).optional(),
  parent: z
    .string()
    .regex(/^[a-z0-9-]{1,32}$/)
    .optional(),
  viewed: z.array(z.int().min(0).max(127)).max(128).optional(),
  flipped: z.boolean().optional(),
  paused: z.boolean().optional(),
  visited: z.array(z.string().max(32)).max(4000).optional(),
  family: z.string().max(64).optional(),
});
export const courseCursor = courseSpot.extend({ returnTo: courseSpot.optional() });
const data = z.object({
  version: z.literal(2),
  lang: z.enum(["en", "es"]),
  light: z.boolean(),
  audio: z.boolean().optional(),
  haptics: z.boolean().optional(),
  lastWorkout: z.enum(["daily", "lesson", "academy"]).optional(),
  systemTheme: z.boolean().optional(),
  pieces: z.enum(["tempo", "club"]).optional(),
  notationLang: z.enum(["en", "es"]).optional(),
  palette: z.enum(["classic", "ocean", "olive"]).optional(),
  board: z.enum(["classic", "jade", "blue", "sage", "walnut", "navy", "linen"]).optional(),
  onboarded: z.boolean().optional(),
  onboarding: z
    .object({
      version: z.literal(1),
      step: z.enum(["level", "choice", "import", "diagnosis"]),
      method: z.enum(["chess.com", "lichess", "pgn"]).optional(),
      handle: z.string().max(64).optional(),
      limit: z.int().min(1).max(500).optional(),
      pending: z.boolean().optional(),
    })
    .optional(),
  pathSettings: z
    .object({
      daily: z.int().min(1).max(100),
      weekly: z.int().min(1).max(700),
      gamification: z.boolean(),
      recovery: z.boolean(),
      focus: z.string().max(128).optional(),
      side: z.enum(["w", "b"]).optional(),
    })
    .optional(),
  ratingKnown: z.boolean().optional(),
  tempo: z.enum(["rapid", "blitz", "bullet", "daily"]).optional(),
  favorites: z.array(z.string().max(128)).max(20000).optional(),
  recent: z.array(z.string().max(128)).max(100).optional(),
  trainingPlan: z
    .object({
      ids: z.array(z.string().max(128)).max(100),
      sides: z
        .array(z.enum(["w", "b"]))
        .max(100)
        .optional(),
      color: z.enum(["w", "b", "both"]),
    })
    .optional(),
  batch: z
    .object({
      // The automatic window and explicit local PGNs each have a bounded lane.
      protected: z.array(z.string().max(128)).max(200).optional(),
      ids: z.array(z.string().max(128)).max(200),
      state: z.enum(["working", "paused", "failed", "cancelled"]),
    })
    .optional(),
  contrast: z.boolean(),
  elo: z.int().min(100).max(3500),
  decisions: z.int().min(1).max(100).optional(),
  sessionSeconds: z.int().min(1).max(86400).optional(),
  minutes: z.number().refine((n) => [5, 10, 15, 30].includes(n)),
  settings: settingsSchema,
  cues: z
    .array(
      z.object({
        fen: z.string().max(128),
        at: z.int().nonnegative(),
        solutions: exerciseSchema.shape.solutions.optional(),
      }),
    )
    .max(100)
    .optional(),
  lastReview: z.object({ id: z.string().max(128), ply: z.int().min(0).max(1000) }).optional(),
  games: z.array(gameSchema),
  sync: linked.optional(),
  linkedProfiles: z.array(linked).optional(),
  lines: z.array(lineSchema).max(2000),
  analyses: z.record(z.string(), analysisSchema),
  bookmarks: z.record(z.string(), z.array(z.int().nonnegative())),
  study: z.object({
    memory: z.record(z.string(), memorySchema),
    history: z.array(
      z.object({
        key: z.string().max(16384),
        at: z.int().nonnegative(),
        correct: z.boolean(),
        assisted: z.boolean(),
        due: z.boolean(),
        decision: z
          .object({
            fen: exerciseSchema.shape.fen,
            solutions: exerciseSchema.shape.solutions,
            objective: exerciseSchema.shape.objective,
            kind: exerciseSchema.shape.kind,
            source: word.optional(),
            ply: z.int().nonnegative().optional(),
            applied: z.boolean().optional(),
            line: word.optional(),
            completed: z.int().nonnegative().optional(),
          })
          .refine((d) => {
            try {
              const moves = new Chess(d.fen).moves();
              return d.solutions.every((s) => moves.includes(s));
            } catch {
              return false;
            }
          })
          .optional(),
        masteryTest: z.boolean().optional(),
        hinted: z.boolean().optional(),
        retrieval: z.enum(["guided", "assisted", "independent", "delayed"]).optional(),
        activeSeconds: z.int().nonnegative().optional(),
        xp: z.int().min(0).max(10),
      }),
    ),
  }),
  saved: z.array(exerciseSchema),
  session: checkpoint.refine((c) => c.items.length <= 100).optional(),
  drill: drill.optional(),
  pausedDrills: z.array(drill).optional(),
  academy: academySchema.optional(),
  deepStudy: courseCursor.optional(),
  pausedCourses: z.array(courseCursor).optional(),
});
export type Profile = Omit<z.infer<typeof data>, "study"> & { study: Study };
export function initial(lang: Lang): Profile {
  return {
    version: 2,
    lang,
    light: false,
    palette: "olive",
    board: "blue",
    contrast: false,
    elo: 1200,
    minutes: 5,
    settings: PRESETS.quick,
    games: [],
    lines: [],
    analyses: {},
    bookmarks: {},
    study: { memory: {}, history: [] },
    saved: [],
  };
}
export function migrate(input: unknown, inspectParsed?: (p: Profile) => void): Profile {
  const version = z.object({ version: z.int() }).parse(input).version;
  const p = data.parse(
    version === 1 ? { ...initial("en"), palette: "classic", ...(input as object), version: 2 } : input,
  );
  inspectParsed?.(p);
  for (const game of p.games)
    if (!game.completedAt && game.provider === "chess.com" && game.date) game.completedAt = game.date;
  const ids = new Set(p.games.map((g) => g.id));
  if (
    ids.size !== p.games.length ||
    new Set(p.lines.map((line) => line.id)).size !== p.lines.length ||
    Object.keys(p.analyses).some((id) => !ids.has(id)) ||
    Object.keys(p.bookmarks).some((id) => !ids.has(id))
  )
    throw Error("orphan");
  const parseOne = batchParser();
  for (const g of p.games) {
    const parsed = parseOne(g.pgn, g.color);
    if (
      !validViews(g) ||
      parsed.white !== g.white ||
      parsed.black !== g.black ||
      !validGameId(g, parsed.id) ||
      parsed.fen !== g.fen ||
      parsed.result !== g.result ||
      parsed.moves.join(" ") !== g.moves.join(" ")
    )
      throw Error("game");
    const a = p.analyses[g.id];
    if (a) {
      const moves = replay(g.moves, g.fen);
      if (
        a.moves.length !== moves.length ||
        a.moves.some(
          (m, i) => m.san !== moves[i].san || m.fen !== moves[i].before || m.color !== moves[i].color,
        )
      )
        throw Error("analysis");
    }
  }
  const games = new Map(p.games.map((g) => [g.id, g]));
  const exercises = [
    ...p.saved,
    ...(p.session?.items ?? []),
    ...(p.drill?.items ?? []),
    ...(p.pausedDrills ?? []).flatMap((d) => d.items),
    ...Object.values(p.study.memory).map((m) => m.exercise),
  ];
  for (const q of exercises) {
    if (!q.source) {
      if (q.kind === "game") throw Error("missing source");
      continue;
    }
    const game = games.get(q.source);
    if (!game || q.ply === undefined || q.ply >= game.moves.length) throw Error("source");
    if (q.kind === "game") {
      const actual = p.analyses[game.id]?.moves[q.ply];
      if (!actual || actual.fen !== q.fen || q.solutions.some((m) => !actual.solutions.includes(m)))
        throw Error("solution");
    } else {
      const start = q.ply ? replay(game.moves.slice(0, q.ply), game.fen).at(-1)?.after : game.fen;
      if (start !== q.fen) throw Error("source");
    }
  }
  // RC1 stored a single schedule even when several objectives used one board.
  // Assign that schedule once, to its recorded exercise. An older attempt without
  // a decision cannot be attributed to a line, so keep its key and XP verbatim.
  const memory = new Map<string, z.infer<typeof memorySchema>>();
  for (const [key, entry] of Object.entries(p.study.memory)) {
    const next = exerciseKey(entry.exercise);
    if ((key !== next && key !== legacyExerciseKey(entry.exercise)) || memory.has(next))
      throw Error("memory");
    memory.set(next, entry);
  }
  p.study.memory = Object.fromEntries(memory);
  for (const attempt of p.study.history) {
    const q = attempt.decision;
    if (!q) continue;
    const next = exerciseKey(q);
    if (attempt.key !== next && attempt.key !== legacyExerciseKey(q)) throw Error("decision");
    attempt.key = next;
  }
  return p;
}
