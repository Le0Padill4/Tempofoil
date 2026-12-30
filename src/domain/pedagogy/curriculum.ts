import type { Color, Square } from "chess.js";
import type { ConceptId } from "./concept.ts";
import type { DifficultyLevel, Text } from "./contracts.ts";
import {
  type EducationalExercise,
  type EvidenceQuality,
  type ExerciseAnswer,
  type ExerciseKind,
  stableId,
} from "./exercise.ts";

export const academyModules = [
  "fundamentals",
  "tactics",
  "endgames",
  "positional",
  "structures",
  "sacrifices",
  "calculation",
  "visualization",
] as const;
export type AcademyModuleId = (typeof academyModules)[number];

export type WorkedExample = {
  id: string;
  fen: string;
  prompt: Text;
  /** SAN line played on the board, one note per ply (fewer notes are allowed). */
  line: string[];
  notes: Text[];
  squares?: Square[];
  explanation: Text;
  /** Zero-based plies that are deliberately wrong, so the verifier expects a loss there. */
  mistakes?: number[];
  source?: string;
};
/** Machine check for answers that are not moves. */
export type AnswerRule =
  /** Legal destinations of the unit on `from`. */
  | { type: "moves"; from: Square }
  /** Squares attacked by the unit on `from`. */
  | { type: "attacks"; from: Square }
  /** Squares holding the units described. */
  | { type: "units"; color: Color; piece?: "p" | "n" | "b" | "r" | "q" | "k" }
  /** Enemy units attacked by at least one unit of `by`, or undefended when `loose`. */
  | { type: "targets"; by: Color; loose?: boolean }
  /** The correct option claims this verdict for the position. */
  | {
      type: "verdict";
      expect: "white-wins" | "black-wins" | "draw" | "equal" | "white-better" | "black-better";
    };
export type ExerciseSpec = {
  id: string;
  stage: "guided" | "independent" | "assessment" | "transfer";
  fen: string;
  prompt: Text;
  /** Level 1 hint. It must not name the piece's destination square or the move. */
  idea: Text;
  explanation: Text;
  /** Accepted first moves in SAN, best first. */
  solutions?: string[];
  /** Full solution alternating solver and opponent, starting with solutions[0]. */
  line?: string[];
  squares?: Square[];
  options?: { id: string; text: Text }[];
  correct?: string;
  rule?: AnswerRule;
  /**
   * False when other sound moves exist and the prompt itself states the
   * narrower goal. Those moves are then reported as playable alternatives.
   */
  unique?: false;
  concepts?: ConceptId[];
  difficulty?: DifficultyLevel;
  kind?: ExerciseKind;
  source?: string;
};
export type Lesson = {
  id: string;
  module: AcademyModuleId;
  title: Text;
  objectives: Text[];
  /** Lesson ids, inside or outside the module. */
  prerequisites: string[];
  concepts: ConceptId[];
  difficulty: DifficultyLevel;
  minutes: number;
  /** Short paragraphs, one idea each. */
  intro: Text[];
  /** Fully explained first. */
  examples: WorkedExample[];
  /** Same idea, played by the student step by step. */
  demonstration: WorkedExample;
  exercises: ExerciseSpec[];
  summary: Text;
};
export type AcademyModule = { id: AcademyModuleId; title: Text; summary: Text; lessons: Lesson[] };

/** Stored result of the offline verifier for one exercise. */
export type ItemEvidence = {
  hash: string;
  method: "mate" | "tablebase" | "engine" | "rule" | "editorial";
  depth?: number;
  verdict?: string;
  lines?: { san: string; cp: number; mate?: number; pv: string[] }[];
  /** Unlisted moves that are as good as the solution. */
  equals?: string[];
};
export type EvidenceIndex = Record<string, ItemEvidence>;
export const itemHash = (e: ExerciseSpec) =>
  stableId(
    "v",
    e.fen,
    JSON.stringify([
      e.solutions,
      e.line,
      e.squares,
      e.options?.map((o) => o.id),
      e.correct,
      e.rule,
      e.unique,
    ]),
  );

const quality: Record<ItemEvidence["method"], EvidenceQuality> = {
  mate: "exact",
  tablebase: "tablebase",
  engine: "engine",
  rule: "board",
  editorial: "editorial",
};
export function toExercise(lesson: Lesson, e: ExerciseSpec, evidence?: ItemEvidence): EducationalExercise {
  const answer: ExerciseAnswer = e.solutions
    ? { type: "move", solutions: e.solutions, line: e.line }
    : e.squares
      ? { type: "squares", squares: e.squares }
      : { type: "choice", options: e.options ?? [], correct: e.correct ?? "" };
  return {
    id: e.id,
    version: 1,
    kind:
      e.kind ??
      (e.stage === "transfer"
        ? "transfer"
        : answer.type !== "move"
          ? answer.type === "squares"
            ? "squares"
            : "choice"
          : (e.line?.length ?? 0) > 2
            ? "sequence"
            : "single"),
    fen: e.fen,
    orientation: e.fen.split(" ")[1] === "b" ? "b" : "w",
    objective: e.prompt,
    conceptIds: e.concepts ?? lesson.concepts,
    answer,
    alternatives: evidence?.equals ?? [],
    idea: e.idea,
    explanation: e.explanation,
    difficulty: e.difficulty ?? lesson.difficulty,
    evidence: quality[evidence?.method ?? "editorial"],
    source: e.source?.startsWith("lichess:")
      ? { type: "lichess", ref: e.source.slice(8) }
      : { type: "academy", ref: lesson.id },
    stage: e.stage,
  };
}
