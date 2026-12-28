import { whiteShare } from "../domain/position-meter";
import { principle, terminal } from "../domain/analysis";
import { expectedLoss, reviewKind } from "../domain/classification";
import { moveFacts } from "../domain/review-facts";
import { Chess, type Color, type Move } from "chess.js";
import type { Analysis, Assessment, Evaluation, Score } from "../domain/analysis";

export function keyMoments(report: Analysis, color: Color | undefined) {
  return report.moves.filter(
    (m) => (!color || m.color === color) && m.grade !== "uncertain" && m.grade !== "forced" && m.loss >= 4,
  );
}
export function strongestLoss(report: Analysis, color: Color | undefined) {
  return keyMoments(report, color).sort((a, b) => b.loss - a.loss)[0];
}
export function nextMoment(report: Analysis, color: Color | undefined, ply: number) {
  const list = keyMoments(report, color);
  return list.find((m) => m.ply - 1 > ply) ?? list.find((m) => m.ply - 1 < ply);
}
export function reviewSteps(report: Analysis, color?: Color) {
  return report.moves.filter((m) => !color || m.color === color).map((m) => m.ply - 1);
}

/** A single root, one completed search depth and scores in White's frame.
 * Check the whole displayed PV even when reading a persisted report. */
export function candidates(fen: string, evaluation?: Evaluation) {
  if (!evaluation || evaluation.terminal || evaluation.depth < 5) return [];
  const board = new Chess(fen);
  const seen = new Set<string>();
  const [best] = evaluation.lines;
  return evaluation.lines.slice(0, 3).flatMap((line, i) => {
    if ((i > 0 && !seen.has(best.uci)) || seen.has(line.uci) || !line.pv.length) return [];
    const replay = new Chess(fen);
    try {
      for (const [index, san] of line.pv.entries()) {
        const played = replay.move(san, { strict: true });
        if (played.san !== san || (!index && (san !== line.san || played.lan !== line.uci))) return [];
      }
    } catch {
      return [];
    }
    seen.add(line.uci);
    const fact = moveFacts(fen, line.pv)[0];
    const [en, es] = principle(line, fen);
    return [
      {
        line,
        difference: Math.round(expectedLoss(best, line, board.turn()) * 1000) / 10,
        reason: fact ?? { en: line.san + " " + en + ".", es: line.san + " " + es + "." },
      },
    ];
  });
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
/** FEN alone cannot establish threefold repetition. Only the reversible suffix
 * can still repeat, so replay it when long enough to affect a branch. */
function fromHistory(root: string, history: readonly Move[]) {
  const reversible = Number(root.split(" ")[4]);
  if (!reversible || !history.length || history.at(-1)?.after !== root) return new Chess(root);
  const tail = history.slice(-reversible);
  const board = new Chess(tail[0].before);
  for (const m of tail) board.move(m.san, { strict: true });
  return board;
}
export function variation(root: string, line: string[], last?: string, history: readonly Move[] = []) {
  const board = fromHistory(root, history);
  for (const san of line) last = board.move(san).lan;
  return { fen: board.fen(), last, finished: board.isGameOver() };
}

export type ReviewStage = "before" | "played" | "solution";

/** The cursor is the number of half-moves BEFORE one immutable decision.
 * Both outgoing frames are rebuilt from that same FEN, never from each other. */
export function reviewFrame(
  move: Assessment,
  root: Evaluation,
  stage: ReviewStage,
  history: readonly Move[] = [],
) {
  const board = stage === "before" ? new Chess(move.fen) : fromHistory(move.fen, history);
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
    mark: solution ? ("best" as const) : reviewKind(move),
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
