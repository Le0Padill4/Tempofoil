import { Chess } from "chess.js";
import type { Lang } from "../../domain/courses";
import { notation } from "../../domain/notation";
import type { LearningOutput } from "../../application/integrations/learning-engine";
import type { LessonState } from "../../application/academy";

export type Lesson = LearningOutput["generateLesson"];
export type Exercise = Lesson["exercises"][number];
export type Feedback = LearningOutput["evaluateStudentMove"];

function legal(board: Chess, san: string) {
  if (san.startsWith("-")) throw Error("Null move");
  const m = board.move(san, { strict: true });
  if (m.san !== san) throw Error("SAN");
  return m;
}
export function frame(fen: string, moves: string[]) {
  try {
    const board = new Chess(fen);
    let last: string | undefined;
    for (const m of moves) last = legal(board, m).lan;
    return { fen: board.fen(), color: board.turn(), last };
  } catch {
    return undefined;
  }
}

// Blindfold and calculation fields accept localized SAN and UCI. Never suggest the answer.
export function readLine(fen: string, raw: string, lang: Lang, multi: boolean) {
  const words = raw.trim().split(/\s+/);
  if (!words.length || words.length > (multi ? 64 : 1)) return;
  const board = new Chess(fen);
  const line: string[] = [];
  for (const word of words) {
    const played = board
      .moves({ verbose: true })
      .find((m) => m.lan === word || notation(m.san, lang) === word);
    if (!played) return;
    legal(board, played.san);
    line.push(played.san);
  }
  return line;
}

// The provider is the sole authority on correctness, completion and any rewards.
export function applied(
  state: LessonState,
  exercise: Exercise,
  result: Feedback,
  answer: string,
  moves: string[],
  at: number,
): LessonState | undefined {
  if (state.solved || state.done) return;
  const accepted = result.verdict === "correct";
  const continuation = accepted ? [...moves, ...(result.replies ?? [])] : [];
  const updated = [...state.moves, ...continuation];
  if (updated.length > 1024 || !frame(exercise.fen, updated) || answer.length > 1200) return;
  const solved = accepted && result.complete === true;
  const completion = solved ? [...new Set([...state.completed, exercise.id])] : state.completed;
  return {
    ...state,
    at,
    attempts: [...state.attempts, { answer, hints: state.hints, at }].slice(-1024),
    moves: updated,
    draft: exercise.kind === "reconstruct" ? state.draft : undefined,
    feedback: result.summary,
    mastery: result.mastery ?? state.mastery,
    dueAt: result.dueAt ?? state.dueAt,
    solved,
    completed: completion,
  };
}
