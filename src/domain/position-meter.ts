import { Chess, type Color } from "chess.js";
import { terminal, type Evaluation } from "./analysis";
import type { Lang } from "./courses";

type Reading = Pick<Evaluation, "cp" | "mate" | "terminal">;

/** Already signed for White. The opening catalog packs mate as ±(30000 − moves). */
export function positionScore(fen: string, estimate?: number): Reading | undefined {
  const end = terminal(new Chess(fen));
  if (end) return end;
  if (estimate === undefined || !Number.isFinite(estimate)) return;
  const value = Math.abs(estimate);
  if (value > 29000 && value < 30000) {
    const sign = Math.sign(estimate);
    return { cp: sign * 10000, mate: sign * (30000 - value) };
  }
  if (value < 10000) return { cp: estimate };
}

/** A bounded display scale, not a win probability. Keep the graph and meter in sync. */
export function whiteShare(score: Reading) {
  if (score.mate !== undefined) return score.cp > 0 ? 100 : 0;
  return 50 + 46 * Math.tanh(score.cp / 400);
}

export function meterReading(score: Reading, orientation: Color, lang: Lang) {
  const es = lang === "es";
  const { cp, mate, terminal } = score;
  const tenths = Math.round(Math.abs(cp) / 10);
  const side = cp < 0 ? "b" : "w";
  const equal = mate === undefined && tenths === 0;
  const name = side === "w" ? (es ? "Blancas" : "White") : es ? "Negras" : "Black";
  const sign = cp < 0 ? "−" : "+";
  let value: string;
  let label: string;
  let detail: string;
  if (mate !== undefined) {
    value = mate === 0 ? "#" : sign + "M" + Math.abs(mate);
    label = name;
    const result =
      mate === 0 ? (es ? "Jaque mate" : "Checkmate") : (es ? "Mate en " : "Mate in ") + Math.abs(mate);
    detail = name + " · " + result;
  } else if (equal) {
    value = "0.0";
    label = terminal ? (es ? "Tablas" : "Draw") : es ? "Igualada" : "Even";
    detail = label + " · " + value;
  } else {
    value = sign + (tenths / 10).toFixed(1);
    label = name;
    const advantage = es ? "Ventaja de las " + name.toLowerCase() : name + " advantage";
    detail = advantage + " · " + sign + (Math.abs(cp) / 100).toFixed(2);
  }
  return {
    white: whiteShare(score),
    leader: equal ? "even" : side,
    bottom: equal || side === orientation,
    value,
    label,
    description: (es ? "Evaluación" : "Evaluation") + " · " + detail,
  };
}
