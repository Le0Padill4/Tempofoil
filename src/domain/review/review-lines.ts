import { Chess, type Move } from "chess.js";
import { terminal, type Assessment, type Evaluation, type Line } from "../analysis";
import { equivalent, expectedLoss } from "../classification";
import { material, play } from "../understanding/facts";

export interface DecisionInput {
  move: Assessment;
  root: Evaluation;
  /** Ended game only. The first entry is the actual decision. */
  recorded?: readonly string[];
  history?: readonly string[];
  startFen?: string;
  prefix?: readonly Move[];
  /** A search restricted to one candidate at the same root, not its child. */
  alternative?: Evaluation;
}

export function decisionBoard({ move, history, startFen, prefix }: DecisionInput) {
  const reversible = Number(move.fen.split(" ")[4]);
  if (reversible && prefix?.length) {
    const tail = prefix.slice(-reversible);
    const board = new Chess(tail[0].before);
    for (const step of tail) play(board, step.san);
    if (board.fen() !== move.fen) throw Error("Unrelated prefix");
    return board;
  }
  if (reversible && history?.length) {
    const board = new Chess(startFen);
    for (const san of history) play(board, san);
    if (board.fen() !== move.fen) throw Error("Unrelated history");
    return board;
  }
  return new Chess(move.fen);
}

/** Replay independent siblings on one history-bearing board. The engine's claimed
 * score is not evidence for a corrupt or truncated variation. Never append a
 * recorded response to a counterfactual line. */
function trace(board: Chess, moves: readonly string[]) {
  const steps: Move[] = [];
  const color = board.turn();
  let end: Evaluation["terminal"];
  let delta = 0;
  try {
    for (const san of moves.slice(0, 16)) {
      if (end) break;
      const step = board.move(san, { strict: true });
      steps.push(step);
      if (step.san !== san || step.from === step.to) return;
      const gain =
        (step.captured ? material[step.captured] : 0) + (step.promotion ? material[step.promotion] - 1 : 0);
      delta += (step.color === color ? 1 : -1) * gain;
      end = terminal(board)?.terminal;
    }
    if (steps.length) return { steps, end, delta, moves: steps.map((step) => step.san) };
  } catch {
    return;
  } finally {
    for (let i = 0; i < steps.length; i++) board.undo();
  }
}

export type VerifiedTrace = NonNullable<ReturnType<typeof trace>>;

function candidate(board: Chess, line?: Line) {
  if (!line || line.san !== line.pv[0]) return;
  const branch = trace(board, line.pv);
  if (!branch || branch.steps[0].lan !== line.uci) return;
  const sign = branch.steps[0].color === "w" ? 1 : -1;
  if (
    branch.end === "mate" &&
    line.mate !== undefined &&
    Math.sign(line.cp) !== (branch.steps.length % 2 === 1 ? sign : -sign)
  )
    return;
  return branch;
}

export function decisionLines(input: DecisionInput) {
  const { move, root, recorded, alternative } = input;
  let board: Chess;
  try {
    board = decisionBoard(input);
  } catch {
    return;
  }
  if (board.turn() !== move.color || terminal(board)) return;
  const actual = trace(board, [move.san]);
  if (!actual || actual.steps[0].lan !== move.uci) return;
  const record = recorded?.[0] === move.san ? (trace(board, recorded) ?? actual) : actual;
  const first = root.lines[0];
  const trusted =
    move.grade !== "uncertain" &&
    root.depth >= 5 &&
    root.depth === move.depth &&
    first?.san === move.best &&
    !root.terminal &&
    first.cp === root.cp &&
    first.mate === root.mate;
  const best = trusted ? candidate(board, first) : undefined;
  const played =
    best && move.playedPV?.[0] === move.san
      ? trace(board, move.playedPV)
      : best?.moves[0] === move.san
        ? best
        : undefined;
  const options = best
    ? root.lines.slice(1).flatMap((line) => {
        const verified = candidate(board, line);
        return verified
          ? [{ ...verified, equivalent: equivalent(first, line, move.color), score: line }]
          : [];
      })
    : [];
  const test = alternative?.lines[0];
  const trial =
    alternative &&
    alternative.depth >= 5 &&
    !alternative.terminal &&
    test &&
    alternative.cp === test.cp &&
    alternative.mate === test.mate
      ? candidate(board, test)
      : undefined;
  const comparable = trial && test && best && alternative?.depth === root.depth;
  const confidence = !best
    ? "insufficient"
    : root.depth < 14
      ? "preliminary"
      : move.checked && move.stability === "consistent"
        ? "verified"
        : "standard";
  return {
    fen: move.fen,
    color: move.color,
    depth: root.depth,
    record,
    played: played ?? actual,
    best,
    options,
    trial,
    confidence,
    source: best ? first : undefined,
    playedScore: best ? move.played : undefined,
    trialScore: trial ? test : undefined,
    trialDepth: trial ? alternative?.depth : undefined,
    loss: best && move.played ? expectedLoss(first, move.played, move.color) : undefined,
    trialLoss: comparable ? expectedLoss(first, test, move.color) : undefined,
    trialEquivalent: comparable ? equivalent(first, test, move.color) : undefined,
  } as const;
}
export type DecisionLines = NonNullable<ReturnType<typeof decisionLines>>;
