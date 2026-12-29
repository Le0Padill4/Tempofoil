import type { Color, Square } from "chess.js";
import type { Evaluation } from "../../../domain/analysis";
import type { ReviewKind } from "../../../domain/classification";
import type { Lang } from "../../../domain/courses";
import type { Game } from "../../../domain/game";
import type { Attempt } from "../../../domain/learning";
import type { PersonalLine } from "../../../domain/repertoire";
import type { responses } from "./validation";

export type LearningFacts = {
  opportunities?: { id: string; kind: "resume" | "due" | "repeat" | "game" | "new"; weight: number }[];
  completedSubjects?: string[];
  choices?: { id: string; fen: string; gameId?: string; ply?: number; openingId?: string; kind: string }[];
  games?: (Pick<Game, "id" | "fen" | "moves" | "color" | "result" | "timeControl" | "completedAt"> & {
    openingId?: string;
    accuracy?: number;
    errors?: number[];
  })[];
  lessons?: {
    id: string;
    version: string;
    concepts: string[];
    completed: string[];
    attempts?: number;
    hints?: number;
    at: number;
  }[];
  training?: Pick<Attempt, "key" | "at" | "correct" | "assisted" | "due">[];
  repertoire?: Pick<PersonalLine, "id" | "color" | "moves">[];
};
export type LearningInput = {
  lang: Lang;
  fen?: string;
  startFen?: string;
  history?: string[];
  color?: Color;
  openingId?: string;
  elo?: number;
  objective?: string;
  question?: string;
  move?: string;
  alternative?: string;
  evaluation?: Evaluation;
  classification?: ReviewKind;
  hint?: number;
  exerciseId?: string;
  lessonId?: string;
  conceptId?: string;
  branchId?: string;
  version?: string;
  minutes?: 5 | 10 | 15 | 30;
  days?: 7 | 30 | 90;
  answer?: string;
  attempts?: { answer: string; hints: number; at: number }[];
  facts?: LearningFacts;
  hidden?: string[];
};
export type LearningContext = Omit<LearningInput, "hidden"> & {
  turn?: Color;
  uci?: string;
  alternativeUci?: string;
  perspective: "white";
};
export type Capability = keyof typeof responses;
export type LearningOutput = { [K in Capability]: (typeof responses)[K]["_output"] };
export type LearningExercise = LearningOutput["generatePersonalExercise"];
export type LessonInfo = LearningOutput["listLessons"]["lessons"][number];
export type Activity = LearningOutput["recommendNextLesson"];
export type Feedback = LearningOutput["explainPosition"];
export type TeachingArrow = { from: Square; to: Square };
export const contractVersion = 1;
// This is a local port. The browser is never a trusted challenge authority.
export type BrowserCapability = Exclude<
  Capability,
  "generateChallenge" | "validateChallengeAnswer" | "calculateChallengeScore"
>;
export type LearningEngine = {
  version: number;
  methods: {
    [K in BrowserCapability]?: (
      input: LearningContext,
      signal: AbortSignal,
    ) => LearningOutput[K] | Promise<LearningOutput[K]>;
  };
  needsNetwork?: BrowserCapability[];
};
export type LearningError = "unavailable" | "invalid" | "offline" | "incompatible" | "cancelled" | "failed";
export type LearningResult<K extends BrowserCapability> =
  { status: "ready"; data: LearningOutput[K] } | { status: LearningError; data?: undefined };
export function capability(engine: LearningEngine | undefined, name: BrowserCapability) {
  if (!engine) return "unavailable";
  if (engine.version !== contractVersion) return "incompatible";
  return typeof engine.methods?.[name] === "function" ? "available" : "unavailable";
}
