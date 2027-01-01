import type { Chess, Move, Color } from "chess.js";
import { terminal, type Analysis, type Assessment, type Evaluation, type Settings } from "./analysis";
import { expectedLoss } from "./classification";

export type DecisionSearch = {
  index: number;
  move: Move;
  position: string;
  following: string;
  forced: boolean;
  after?: Evaluation;
};
export type EvaluatedDecision = { root: Evaluation; assessment: Assessment };
export type ReviewJob = {
  /** Zero-based decision indices, already ordered by priority. */
  first?: number[];
  /** Earlier pass of exactly this game. Never a different player's position. */
  preview?: Analysis;
  /** Owned by this one review, reusable only with identical history and settings. */
  completed?: Map<number, EvaluatedDecision>;
};

// An archived game may continue after a claimable draw. Only moves since the last
// capture or pawn advance can affect repetition at this root.
export function prepareReview(board: Chess, moves: readonly string[]) {
  if (!moves.length || moves.length > 2048) throw Error("Game length out of bounds");
  const jobs: DecisionSearch[] = [];
  let origin = board.fen();
  let history: string[] = [];
  const position = () => "position fen " + origin + (history.length ? " moves " + history.join(" ") : "");
  let result = terminal(board);
  for (const [index, san] of moves.entries()) {
    if (result && result.terminal !== "fifty" && result.terminal !== "repetition") {
      throw Error("Moves after game over");
    }
    const current = position();
    const forced = board.moves().length === 1;
    const move = board.move(san, { strict: true });
    if (move.san !== san || move.from === move.to) throw Error("Expected canonical legal SAN");
    result = terminal(board);
    if (move.captured || move.piece === "p") {
      origin = move.after;
      history = [];
    } else history.push(move.lan);
    const after =
      index === moves.length - 1 || (result?.terminal !== "fifty" && result?.terminal !== "repetition")
        ? result
        : undefined;
    jobs.push({ index, move, position: current, forced, after, following: position() });
  }
  return { jobs, final: result, last: position() };
}

export function verificationBudget(settings: Settings, attained: number): Settings {
  const deep = settings.depth >= 18;
  return {
    depth: Math.min(22, Math.max(deep ? 22 : 8, attained + 2)),
    timeMs: Math.min(10000, Math.max(deep ? 4000 : 500, settings.timeMs * 2)),
    multiPV: Math.max(2, settings.multiPV),
  };
}

type Choice = { root: Evaluation; played: Pick<Evaluation, "cp" | "wdl" | "mate"> };

// A large swing is material when it changes the interpretation of the decision.
// Do not treat a change in the order of equivalent moves as an unstable score.
export function compareIterations(first: Choice, second: Choice, turn: Color) {
  const delta = (choice: Choice) => expectedLoss(choice.root, choice.played, turn);
  const a = delta(first),
    b = delta(second);
  const mateSign = (s: Choice["played"]) => (s.mate === undefined ? 0 : Math.sign(s.cp));
  // Work in units of one ten-thousandth of an expected point to make
  // boundary checks symmetric for White and Black despite rounding.
  const gap = Math.round(Math.abs(a - b) * 10000);
  const shift =
    gap >= 1200 ||
    (a >= 0.05 !== b >= 0.05 && gap >= 300) ||
    (a >= 0.1 !== b >= 0.1 && gap >= 500) ||
    (a >= 0.2 !== b >= 0.2 && gap >= 800);
  // A zero loss in both searches can still hide a reversal: a move
  // previously tied for first suddenly appears to be the only resource.
  // Do not award a special label on that single horizon.
  const previous = first.root.lines[1],
    runner = second.root.lines[1];
  const isolated =
    runner &&
    b === 0 &&
    expectedLoss(second.root, runner, turn) >= 0.15 &&
    (first.root.lines[0]?.uci !== second.root.lines[0].uci ||
      (previous && expectedLoss(first.root, previous, turn) < 0.02));
  const changed =
    shift ||
    isolated ||
    mateSign(first.root) !== mateSign(second.root) ||
    mateSign(first.played) !== mateSign(second.played);
  const uncertain = !!changed && (a >= 0.05 || b >= 0.05) && Math.min(a, b) < 0.1;
  return { stability: changed ? ("changed" as const) : ("consistent" as const), uncertain };
}

/** Candidates for the third pass. A catalog departure alone is never an
 * error. A first deviation is revisited only if the comparison matters. */
export function criticalIndices(moves: Assessment[], positions: Evaluation[]) {
  return moves
    .flatMap((m, i) => {
      if (m.grade === "forced" || m.san.endsWith("#")) return [];
      const root = positions[i];
      const runner = root.lines[1];
      const only = runner && expectedLoss(root, runner, m.color) >= 0.12;
      const departure = !m.book && moves[i - 1]?.book && m.loss >= 2;
      const swing = (m.cpLoss ?? 0) >= 120 || (m.materialSwing ?? 0) <= -2;
      const candidate =
        m.classification &&
        ["brilliant", "tricky", "great", "miss", "blunder", "mistake"].includes(m.classification);
      const tactic =
        !!m.playedPV?.[1]?.includes("x" + m.uci.slice(2, 4)) &&
        (/^[NBRQ]/.test(m.san) || m.san.endsWith("+"));
      if (
        candidate ||
        m.grade === "uncertain" ||
        m.stability === "changed" ||
        m.loss >= 5 ||
        m.played?.mate !== undefined ||
        root.mate !== undefined ||
        departure ||
        swing ||
        only ||
        tactic
      )
        return [i];
      return [];
    })
    .sort((a, b) => moves[b].loss - moves[a].loss || a - b);
}

export function criticalSettings(m: Assessment, root: Evaluation): Settings {
  const unstable = m.stability === "changed" || m.grade === "uncertain";
  const tactical = root.mate !== undefined || m.played?.mate !== undefined;
  return {
    depth: Math.min(22, Math.max(18, m.depth + 1, unstable ? 20 : 18)),
    multiPV: 3,
    timeMs: unstable ? 3800 : tactical ? 2100 : 2800,
  };
}
