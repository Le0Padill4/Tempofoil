import { Chess } from "chess.js";
import type { Exercise } from "./courses";
import { equivalent, expectedLoss, ordinary } from "./classification";
import type { Evaluation, Assessment } from "./analysis";

export const verdicts = [
  "solution",
  "mate",
  "equivalent",
  "good",
  "lessPrecise",
  "outside",
  "missedMate",
  "inaccuracy",
  "mistake",
  "blunder",
] as const;
export type Verdict = (typeof verdicts)[number];
export type Finding = Verdict | "illegal" | "unknown";
export const acceptedMove = (v?: Finding) =>
  v === "solution" || v === "mate" || v === "equivalent" || v === "good" || v === "lessPrecise";
export function exerciseGoal(q: Exercise) {
  if (
    q.objective === "exact" ||
    (!q.applied &&
      (q.kind === "opening" || q.kind === "personal") &&
      q.objective !== "decision" &&
      q.objective !== "tactic")
  )
    return "sequence";
  if (
    q.solutions.length &&
    q.solutions.every((s) => s.endsWith("#") && new Chess(new Chess(q.fen).move(s).after).isCheckmate())
  )
    return "mate";
  if (q.kind === "game") return "review";
  if (q.kind === "tactic" || q.objective === "tactic") return "tactic";
  return q.kind === "ending" || q.applied ? "plan" : "best";
}

/** A negative answer needs evidence too. A failed memory test says nothing about move quality. */
export function immediateVerdict(q: Exercise, san: string): Finding {
  const game = new Chess(q.fen);
  if (!game.moves().includes(san)) return "illegal";
  if (q.solutions.includes(san)) return "solution";
  const goal = exerciseGoal(q);
  if (goal === "sequence") return "outside";
  game.move(san);
  if (game.isCheckmate()) return "mate";
  if (goal === "mate") return "missedMate";
  return "unknown";
}
export function searchedVerdict(q: Exercise, san: string, root: Evaluation, a: Assessment): Finding {
  const top = root.lines[0];
  if (
    !top ||
    !a.played ||
    a.san !== san ||
    a.fen !== q.fen ||
    a.color !== new Chess(q.fen).turn() ||
    a.uci !== new Chess(q.fen).move(san, { strict: true }).lan ||
    a.depth !== root.depth ||
    a.depth < 12 ||
    a.grade === "uncertain" ||
    a.stability === "limited" ||
    top.san !== a.best
  )
    return "unknown";
  const loss = expectedLoss(top, a.played, a.color);
  if (expectedLoss(a.played, top, a.color) > 0.02) return "unknown";
  if (top.san === san || equivalent(top, a.played, a.color)) return "equivalent";
  if (top.mate !== undefined && top.cp * (a.color === "w" ? 1 : -1) > 0) {
    if (a.played.mate !== undefined && a.played.cp * top.cp > 0) return "good";
    if (loss < 0.05) return "unknown";
  }
  if (loss >= 0.05 && !a.checked) return "unknown";
  const goal = exerciseGoal(q);
  if (loss < 0.05) {
    if (goal === "tactic" || goal === "best") return "unknown";
    // A nearly equal score in a decided position may hide a thrown-away piece.
    if ((a.cpLoss ?? 0) > 120) return "unknown";
    return loss < 0.02 || goal === "plan" ? "good" : "lessPrecise";
  }
  const label = ordinary(loss, false);
  return label === "mistake" || label === "blunder" ? label : "inaccuracy";
}
