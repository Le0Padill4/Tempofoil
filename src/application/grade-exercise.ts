import { Chess } from "chess.js";
import { positionKey } from "../domain/eco";
import type { Game } from "../domain/game";
import type { Exercise } from "../domain/courses";
import { PRESETS, type Assessment, type Evaluation, type Settings } from "../domain/analysis";
import { immediateVerdict, searchedVerdict, type Finding } from "../domain/exercise-verdict";

export interface DecisionSearch {
  decision(
    fen: string,
    moves: readonly string[],
    index: number,
    settings: Settings,
    signal: AbortSignal,
  ): Promise<{ root: Evaluation; assessment: Assessment }>;
}
export async function gradeExercise(
  q: Exercise,
  san: string,
  search: DecisionSearch,
  signal: AbortSignal,
  game?: Game,
): Promise<Finding> {
  const verdict = immediateVerdict(q, san);
  if (verdict !== "unknown") return verdict;
  try {
    signal.throwIfAborted();
    if (q.source && (!game || game.id !== q.source || q.ply === undefined)) return "unknown";
    const moves = q.source && game ? game.moves.slice(0, q.ply) : [];
    const fen = q.source && game ? game.fen : q.fen;
    const board = new Chess(fen);
    for (const s of moves) board.move(s, { strict: true });
    if (board.fen() !== q.fen || board.isGameOver()) return "unknown";
    const { root, assessment } = await search.decision(
      fen,
      [...moves, san],
      moves.length,
      PRESETS.standard,
      signal,
    );
    signal.throwIfAborted();
    return searchedVerdict(q, san, root, assessment);
  } catch {
    return "unknown";
  }
}

export const assistanceWindow = 10 * 60 * 1000;
type Cue = { fen: string; at: number; solutions?: string[] };
function cueKey(cue: Cue) {
  try {
    return positionKey(cue.fen);
  } catch {
    return;
  }
}
export function recordCue(previous: Cue[] | undefined, fen: string, at: number, solutions?: string[]) {
  const key = positionKey(fen);
  return [
    { fen, at, ...(solutions ? { solutions } : {}) },
    ...(previous ?? []).filter((c) => {
      if (at < c.at || at - c.at >= assistanceWindow) return false;
      const earlier = cueKey(c);
      // Two courses can share a position but demonstrate different moves.
      if (!earlier || earlier !== key) return !!earlier;
      return !!solutions && (!c.solutions || c.solutions.some((move) => !solutions.includes(move)));
    }),
  ].slice(0, 100);
}
export function sawAnswer(previous: Cue[] | undefined, fen: string, at: number, solutions?: string[]) {
  const key = positionKey(fen);
  return !!previous?.some(
    (c) =>
      at >= c.at &&
      at - c.at < assistanceWindow &&
      cueKey(c) === key &&
      (!solutions || !c.solutions || c.solutions.some((s) => solutions.includes(s))),
  );
}
