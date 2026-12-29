import type { Chess, Move, Color } from "chess.js";
import { terminal, type Assessment, type Evaluation, type Settings } from "./analysis";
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
  const shift = Math.abs(a - b) >= 0.12 || (a >= 0.05 !== b >= 0.05 && Math.abs(a - b) >= 0.03);
  const changed =
    shift ||
    mateSign(first.root) !== mateSign(second.root) ||
    mateSign(first.played) !== mateSign(second.played);
  const uncertain = changed && (a >= 0.05 || b >= 0.05) && Math.min(a, b) < 0.1;
  return { stability: changed ? ("changed" as const) : ("consistent" as const), uncertain };
}
