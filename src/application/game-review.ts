import { whiteShare } from "../domain/position-meter";
import { terminal } from "../domain/analysis";
import { Chess, type Color } from "chess.js";
import type { Analysis, Assessment, Evaluation, Score } from "../domain/analysis";

export function keyMoments(report: Analysis, color: Color) {
  return report.moves.filter(
    (m) => m.color === color && m.grade !== "uncertain" && m.grade !== "forced" && m.loss >= 4,
  );
}
export function strongestLoss(report: Analysis, color: Color) {
  return keyMoments(report, color).sort((a, b) => b.loss - a.loss)[0];
}
export function nextMoment(report: Analysis, color: Color, ply: number) {
  const list = keyMoments(report, color);
  return list.find((m) => m.ply - 1 > ply) ?? list.find((m) => m.ply - 1 < ply);
}
export function trainable(
  move: Assessment | undefined,
  fen: string,
  san: string | undefined,
  loaded?: Evaluation,
) {
  if (
    !move?.depth ||
    move.grade === "uncertain" ||
    !move.solutions.length ||
    move.fen !== fen ||
    move.san !== san
  )
    return false;
  const legal = new Chess(fen).moves();
  return move.solutions.every((s) => legal.includes(s) && loaded?.lines.some((l) => l.san === s));
}
export function variation(root: string, line: string[], last?: string) {
  const board = new Chess(root);
  for (const san of line) last = board.move(san).lan;
  return { fen: board.fen(), last, finished: board.isGameOver() };
}

export type ReviewStage = "before" | "played" | "solution";

/** The cursor is the number of half-moves BEFORE one immutable decision.
 * Both outgoing frames are rebuilt from that same FEN, never from each other. */
export function reviewFrame(move: Assessment, root: Evaluation, stage: ReviewStage) {
  const board = new Chess(move.fen);
  const best = root.lines[0];
  const solution = stage === "solution";
  const index = move.ply - 1;
  if (stage === "before") return { index, fen: move.fen, turn: board.turn(), score: root };
  if (solution && (!best || !trainable(move, move.fen, move.san, root) || !move.solutions.includes(best.san)))
    return;
  const played = board.move(solution ? best.san : move.san, { strict: true });
  const source = solution ? best : move.played;
  // Scores compared at the same search root. If the mating side just moved,
  // the displayed remaining mate distance is one of its moves shorter.
  const end = terminal(board);
  const distance = source?.mate;
  const attackingMove = distance !== undefined && Math.sign(distance) === (move.color === "w" ? 1 : -1);
  const mate = attackingMove ? distance - Math.sign(distance) : distance;
  const score: Evaluation | undefined =
    end ?? (source ? { cp: source.cp, mate, wdl: source.wdl, depth: root.depth, lines: [] } : undefined);
  return {
    index: index + 1,
    fen: board.fen(),
    turn: board.turn(),
    move: played,
    score,
    mark: solution ? ("best" as const) : move.classification,
  };
}

/** Position i is the result of move i-1. Keep the initial sample unlabelled. */
export function evaluationHistory(report: Analysis, perspective: Color) {
  return report.positions.map((evaluation, index) => {
    const move = report.moves[index - 1];
    const phase = report.moves[index]?.phase ?? move?.phase;
    const boundary = index > 0 && phase !== move?.phase;
    const critical = !!move && move.grade !== "forced" && move.grade !== "uncertain" && move.loss >= 5;
    return { index, phase, boundary, critical, move, ...perspectiveReading(evaluation, perspective) };
  });
}
export function perspectiveReading(evaluation: Score, perspective: Color) {
  const sign = perspective === "w" ? 1 : -1;
  const white = whiteShare(evaluation);
  return {
    share: perspective === "w" ? white : 100 - white,
    score: {
      cp: evaluation.cp * sign,
      mate: evaluation.mate === undefined ? undefined : evaluation.mate * sign,
    },
  };
}
