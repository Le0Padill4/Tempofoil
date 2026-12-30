import type { Color, Square } from "chess.js";
import { legalMove } from "./board.ts";
import type { DifficultyLevel, Text } from "./contracts.ts";
import { unique } from "./contracts.ts";

export const stages = [
  "example",
  "demonstration",
  "guided",
  "independent",
  "assessment",
  "transfer",
] as const;
export type Stage = (typeof stages)[number];
export type ExerciseKind =
  | "single"
  | "sequence"
  | "opening"
  | "strategy"
  | "defense"
  | "correction"
  | "transfer"
  | "squares"
  | "choice";
export type ExerciseAnswer =
  /** `line` alternates solver and opponent and starts with the first solution. */
  | { type: "move"; solutions: string[]; line?: string[] }
  | { type: "squares"; squares: Square[] }
  | { type: "choice"; options: { id: string; text: Text }[]; correct: string };
export type EvidenceQuality = "exact" | "tablebase" | "engine" | "board" | "editorial";
export type ExerciseSource = {
  type: "game" | "catalog" | "academy" | "lichess";
  ref: string;
  ply?: number;
};
export type EducationalExercise = {
  id: string;
  version: 1;
  kind: ExerciseKind;
  fen: string;
  orientation: Color;
  objective: Text;
  conceptIds: string[];
  answer: ExerciseAnswer;
  /** Sound moves that do not train this objective. They never count as errors. */
  alternatives: string[];
  /** Editorial level 1 hint. A generated one is used when it is absent. */
  idea?: Text;
  explanation: Text;
  difficulty: DifficultyLevel;
  evidence: EvidenceQuality;
  source: ExerciseSource;
  stage?: Stage;
};
/** What a client may show before the answer. No field allows deriving the solution. */
export type PublicExercise = Omit<EducationalExercise, "answer" | "alternatives" | "explanation" | "idea"> & {
  answer:
    | { type: "move"; moves: number }
    | { type: "squares"; count: number }
    | { type: "choice"; options: { id: string; text: Text }[] };
};
export function publicExercise(e: EducationalExercise): PublicExercise {
  const { answer, alternatives: _a, explanation: _e, idea: _i, ...open } = e;
  return {
    ...open,
    answer:
      answer.type === "move"
        ? { type: "move", moves: answer.line ? Math.ceil(answer.line.length / 2) : 1 }
        : answer.type === "squares"
          ? { type: "squares", count: answer.squares.length }
          : { type: "choice", options: answer.options.map((o) => ({ ...o })) },
  };
}

/** Compact stable hash. It identifies content and has no security purpose. */
export function stableId(prefix: string, ...parts: string[]) {
  let a = 0x811c9dc5,
    b = 0x1b873593;
  for (const c of parts.join("\u0000")) {
    const n = c.codePointAt(0) ?? 0;
    a = Math.imul(a ^ n, 0x01000193) >>> 0;
    b = (Math.imul(b ^ n, 0x85ebca6b) + a) >>> 0;
  }
  return prefix + "-" + a.toString(16).padStart(8, "0") + b.toString(16).padStart(8, "0");
}

export type AnswerInput = { move?: string; squares?: string[]; option?: string };
export type AnswerCheck = {
  valid: boolean;
  correct: boolean;
  /** Position within a multi-move solution, counted in solver moves. */
  step: number;
  complete: boolean;
  /** Scripted opponent reply to play when the sequence goes on. */
  reply?: string;
  fen?: string;
};
/**
 * Check one answer. `step` is the number of solver moves already found. The
 * caller keeps the board: the position is rebuilt from the stored line here.
 */
export function checkAnswer(e: EducationalExercise, input: AnswerInput, step = 0): AnswerCheck {
  const no = (valid: boolean): AnswerCheck => ({ valid, correct: false, step, complete: false });
  const a = e.answer;
  if (a.type === "choice") {
    if (!a.options.some((o) => o.id === input.option)) return no(false);
    const correct = input.option === a.correct;
    return { valid: true, correct, step: Number(correct), complete: correct };
  }
  if (a.type === "squares") {
    const given = unique(input.squares ?? []);
    if (!given.length || !given.every((s) => /^[a-h][1-8]$/.test(s))) return no(false);
    const correct = given.length === a.squares.length && given.every((s) => a.squares.includes(s as Square));
    return { valid: true, correct, step: Number(correct), complete: correct };
  }
  const line = a.line ?? a.solutions.slice(0, 1);
  let fen = e.fen;
  for (const san of line.slice(0, step * 2)) {
    const m = legalMove(fen, san);
    if (!m) return no(false);
    fen = m.after;
  }
  const played = input.move ? legalMove(fen, input.move) : undefined;
  if (!played) return no(false);
  const expected = line[step * 2];
  // A faster or different mate also solves any position whose line ends in mate.
  const mates = played.san.endsWith("#") && (line.at(-1)?.endsWith("#") ?? false);
  if (mates) return { valid: true, correct: true, step: step + 1, complete: true, fen: played.after };
  if (step === 0 && a.solutions.includes(played.san) && played.san !== expected)
    return { valid: true, correct: true, step: 1, complete: true, fen: played.after };
  if (played.san !== expected) return no(true);
  const reply = line[step * 2 + 1];
  const last = line.length <= step * 2 + 2 && (!reply || line.length === step * 2 + 2);
  return {
    valid: true,
    correct: true,
    step: step + 1,
    complete: last,
    reply: last ? undefined : reply,
    fen: played.after,
  };
}
