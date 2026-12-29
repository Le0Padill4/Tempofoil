import { Chess } from "chess.js";
import type { Evaluation, Assessment } from "../domain/analysis";
import type { DecisionSearch } from "./grade-exercise";
import type { DecisionInput } from "../domain/review/review-lines";
import { candidates } from "./game-review";

/** Both comparisons include the original reversible history, not just a child FEN. */
export async function compareDecision(
  search: DecisionSearch,
  input: DecisionInput,
  san: string,
  signal: AbortSignal,
) {
  const history = input.history ?? [];
  const fen = input.startFen ?? input.move.fen;
  const settings = { depth: 14, timeMs: 1300, multiPV: 3 };
  const evaluate = (s: string) => search.decision(fen, [...history, s], history.length, settings, signal);
  const trial = await evaluate(san);
  signal.throwIfAborted();
  const original = san === input.move.san ? trial : await evaluate(input.move.san);
  signal.throwIfAborted();
  const candidate = (a: Assessment, expected: string): Evaluation => {
    const move = new Chess(input.move.fen).move(expected, { strict: true });
    if (
      a.color !== move.color ||
      a.san !== move.san ||
      a.uci !== move.lan ||
      a.fen !== input.move.fen ||
      !a.played ||
      !a.playedPV ||
      a.playedPV[0] !== a.san ||
      a.depth < 5
    )
      throw Error("No comparable line");
    return { ...a.played, depth: a.depth, lines: [{ ...a.played, san: a.san, uci: a.uci, pv: a.playedPV }] };
  };
  candidate(original.assessment, input.move.san);
  const alternative = candidate(trial.assessment, san);
  if (!candidates(input.move.fen, alternative).length || original.assessment.fen !== input.move.fen)
    throw Error("Incompatible root");
  return { root: original.root, move: original.assessment, alternative };
}
