import { Chess, type Color } from "chess.js";
import type { Analysis, Assessment, Evaluation } from "../domain/analysis";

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
