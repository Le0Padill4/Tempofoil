import { Chess } from "chess.js";
import {
  type Analysis,
  type Assessment,
  type Evaluation,
  accuracy,
  analysisSchema,
  assess,
  CLASSIFIER_VERSION,
  improvesDecision,
  reportStage,
  strongerReport,
} from "./analysis";
import { criticalIndices, type EvaluatedDecision } from "./review-search";

type History = { fen: string; moves: readonly string[] };

export function betterDecision(previous: EvaluatedDecision | undefined, candidate: EvaluatedDecision) {
  if (!previous || improvesDecision(previous.assessment, previous.root, candidate.assessment, candidate.root))
    return candidate;
  return previous;
}

function verifiedMove(move: Assessment) {
  return move.depth >= 18 && move.checked && move.grade !== "uncertain" && move.stability !== "limited";
}
function standardMove(move: Assessment, root: Evaluation) {
  return (
    move.depth >= 14 && move.grade !== "uncertain" && (move.grade === "forced" || root.lines.length >= 2)
  );
}

export function insufficientIndices(report: Analysis) {
  const critical = new Set([
    ...criticalIndices(report.moves, report.positions),
    ...(report.pipeline?.critical ?? []),
  ]);
  return report.moves.flatMap((m, i) =>
    !standardMove(m, report.positions[i]) || (critical.has(i) && !verifiedMove(m)) ? [i] : [],
  );
}

// A disagreement between preview and standard searches is itself a reason
// to verify a move, even when the newer result is no longer an error.
export function summarizeAnalysis(
  report: Analysis,
  pass?: "preliminary" | "standard" | "finished",
): Analysis {
  const { moves, positions } = report;
  const critical = criticalIndices(moves, positions);
  const seen = new Set(critical);
  for (const index of report.pipeline?.critical ?? []) {
    if (!seen.has(index) && moves[index]?.grade !== "forced" && !moves[index]?.san.endsWith("#")) {
      critical.push(index);
      seen.add(index);
    }
  }
  const verified = critical.filter((i) => verifiedMove(moves[i]));
  const enough = moves.every((m, i) => standardMove(m, positions[i]));
  const stage =
    pass === "standard" || pass === "preliminary"
      ? pass
      : enough && verified.length === critical.length
        ? "verified"
        : pass === "finished"
          ? "insufficient"
          : enough || report.pipeline?.stage === "standard"
            ? "standard"
            : "preliminary";
  return {
    ...report,
    pipeline: { version: 1, stage, critical, verified },
    accuracy: { w: accuracy(moves, "w"), b: accuracy(moves, "b") },
  };
}

function aligned(position: Evaluation) {
  const primary = position.lines[0];
  return (
    !primary ||
    (primary.cp === position.cp &&
      primary.mate === position.mate &&
      primary.wdl?.join(",") === position.wdl?.join(","))
  );
}

/** Select indivisible decision/evaluation pairs, never average or splice scores.
 * Caller provides the immutable history for the game ID currently being saved.
 * Legacy classifiers retain their original data in previousReports. */
export function mergeAnalysis(
  previous: Analysis | undefined,
  next: Analysis,
  game: History,
): Analysis | undefined {
  if (
    !strongerReport(previous, next) ||
    next.moves.length !== game.moves.length ||
    next.moves[0]?.fen !== game.fen ||
    next.moves.some((m, i) => m.san !== game.moves[i]) ||
    !next.positions.every(aligned) ||
    !analysisSchema.safeParse(next).success
  )
    return;
  if (!previous) return next;
  if (previous.classifier !== next.classifier && next.classifier !== CLASSIFIER_VERSION) return;
  const positions = next.positions.slice();
  const moves = next.moves.slice();
  const board = previous.classifier !== next.classifier ? new Chess(game.fen) : undefined;
  for (const [i, old] of previous.moves.entries()) {
    const played = board?.move(game.moves[i], { strict: true });
    const before = previous.positions[i];
    if (!improvesDecision(old, before, moves[i], positions[i]) && aligned(before)) {
      positions[i] = before;
      if (played) {
        if (!old.played) return;
        moves[i] = assess(played, i + 1, before, old.played, old.grade === "forced", {
          book: old.book,
          checked: old.checked,
          stability: old.stability,
          playedPV: old.playedPV,
          inconclusive: old.grade === "uncertain",
        });
      } else moves[i] = old;
    }
    const phase = moves[i - 1]?.phase;
    if (phase === "endgame" || (phase === "middlegame" && moves[i].phase === "opening"))
      moves[i] = { ...moves[i], phase };
  }
  const end = moves.length;
  const prior = previous.positions[end];
  if (prior.depth > positions[end].depth && aligned(prior) && !positions[end].terminal)
    positions[end] = prior;
  const stage = next.pipeline?.stage;
  const earlier = reportStage(previous);
  const pass =
    stage === "verified" || stage === "insufficient" || earlier === "verified" || earlier === "insufficient"
      ? "finished"
      : stage === "standard"
        ? "standard"
        : undefined;
  return summarizeAnalysis({ ...next, moves, positions }, pass);
}
