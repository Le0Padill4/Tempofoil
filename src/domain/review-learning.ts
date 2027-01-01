import { decisionBoard, type DecisionInput } from "./review/review-lines";
import { Chess } from "chess.js";
import type { Assessment, Evaluation, Score } from "./analysis";
import { equivalent, expectedLoss, ordinary, reviewKind } from "./classification";
import { immediateContrast, reviewAdvice } from "./review-facts";

/** The catalog identifies a move's provenance. Quality is an independent engine judgement. */
export function qualityOf(move: Assessment, root: Evaluation) {
  if (move.grade === "forced" || move.grade === "uncertain") return move.grade;
  if (!move.played) return reviewKind(move) === "book" ? "uncertain" : (reviewKind(move) ?? "uncertain");
  const tied = equivalent(root, move.played, move.color);
  if (move.san !== move.best && tied) return "equivalent";
  const quality = reviewKind(move);
  return quality && quality !== "book"
    ? quality
    : ordinary(expectedLoss(root, move.played, move.color), move.best === move.san);
}

export type Track = {
  kind: "record" | "reply" | "punishment" | "best" | "other";
  moves: string[];
  score?: Score;
  equivalent?: boolean;
};
export type Replay = { tracks: Track[]; choice: number; at: number; replyOnly?: boolean };

/** A path is constructed at exactly one immutable pre-move position.
 * Neither an original opponent response nor an illegal remote tail can
 * silently be appended to a proposed improvement. */
export function replayTracks(
  move: Assessment,
  root: Evaluation,
  recorded: string[],
  prefix?: DecisionInput["prefix"],
) {
  const tracks: Track[] = [];
  const add = (t: Track) => {
    if (!t.moves.length) return;
    try {
      const board = decisionBoard({ move, root, prefix });
      for (const san of t.moves) {
        if (board.isGameOver()) return;
        const step = board.move(san, { strict: true });
        if (step.san !== san || step.from === step.to) return;
      }
      tracks.push(t);
    } catch {
      // Discard a line from a stale or corrupted report.
      return;
    }
  };
  if (recorded[0] === move.san) add({ kind: "record", moves: recorded.slice(0, 12), score: move.played });
  if (move.grade === "uncertain" || root.depth !== move.depth || root.lines[0]?.san !== move.best)
    return tracks;
  if (move.playedPV && move.playedPV.length > 1 && move.playedPV[0] === move.san)
    add({ kind: "punishment", moves: move.playedPV, score: move.played });
  for (const [i, line] of root.lines.entries()) {
    if (!line.pv.length || line.pv[0] !== line.san) continue;
    add({
      kind: i === 0 ? "best" : "other",
      moves: line.pv,
      score: line,
      equivalent: i > 0 && equivalent(root, line, move.color),
    });
  }
  return tracks;
}

export function observedResponse(m: Assessment, recorded: string[], next?: Assessment) {
  const actual = recorded[1],
    proposed = m.playedPV?.[1];
  if (!actual) return "end";
  if (!proposed || m.grade === "uncertain") return "unknown";
  if (actual === proposed) return "same";
  const after = new Chess(m.fen).move(m.san, { strict: true }).after;
  if (!next || next.fen !== after || next.san !== actual || next.grade === "uncertain") return "other";
  if (next.solutions.includes(actual) || next.best === actual || next.grade === "forced") return "supported";
  if (next.checked && next.loss >= 5) return "weaker";
  return "other";
}

/** A concrete retreat can solve one problem while missing a stronger resource. */
export function retreat(move: Assessment) {
  const before = new Chess(move.fen);
  const actual = before.move(move.san, { strict: true });
  const enemy = before.turn();
  if (actual.promotion || actual.isKingsideCastle() || actual.isQueensideCastle()) return;
  const original = new Chess(actual.before);
  const attackers = original.attackers(actual.from, enemy);
  if (!attackers.length || before.isAttacked(actual.to, enemy)) return;
  const [en, es] = {
    q: ["queen", "la dama"],
    r: ["rook", "la torre"],
    p: ["pawn", "el peón"],
    k: ["king", "el rey"],
    n: ["knight", "el caballo"],
    b: ["bishop", "el alfil"],
  }[actual.piece];
  const knight = attackers.length === 1 && original.get(attackers[0])?.type === "n";
  return {
    en: `Moving the ${en} from ${actual.from} to ${actual.to} escapes the attack ${knight ? "by the knight on" : "from"} ${attackers.join(", ")}.`,
    es: `Al ir de ${actual.from} a ${actual.to}, ${es} escapa del ataque ${knight ? "del caballo de" : "desde"} ${attackers.join(", ")}.`,
  };
}
export function issueAt(
  m: Assessment,
  root: Evaluation,
  evidence?: { facts: ReturnType<typeof reviewAdvice>; contrast: ReturnType<typeof immediateContrast> },
) {
  if (m.loss < 5 || m.grade === "forced" || m.grade === "uncertain") return;
  const facts = evidence ? evidence.facts : reviewAdvice(m, root);
  if (!facts) return;
  const sign = m.color === "w" ? 1 : -1;
  if (root.mate && root.cp * sign > 0) return "missedMate";
  if (m.played?.mate && m.played.cp * sign < 0) return "king";
  if (m.classification === "miss") return "opportunity";
  const contrast = evidence ? evidence.contrast : immediateContrast(m, root);
  if (contrast) return contrast.reply.san.endsWith("#") ? "king" : "hanging";
  if ((m.materialSwing ?? 0) < 0) return facts.played[0].captured ? "exchange" : "material";
  const motif = facts.consequences[0]?.motif;
  if (motif && motif !== "strategy") return motif;
  const played = new Chess(facts.played[0].after);
  const best = new Chess(facts.best[0].after);
  if (played.inCheck() !== best.inCheck() && best.inCheck()) return "forcing";
  if (new Chess(m.fen).inCheck()) return "defense";
  if (m.phase === "endgame") return "ending";
  const home = m.color === "w" ? "1" : "8";
  const develops = ({ piece, from, to }: (typeof facts.played)[number]) =>
    ["n", "b"].includes(piece) && from[1] === home && to[1] !== home;
  if (m.phase === "opening" && !develops(facts.played[0]) && develops(facts.best[0])) return "development";
  if (
    (["d4", "e4", "d5", "e5"] as const).some(
      (s) => best.isAttacked(s, m.color) && !played.isAttacked(s, m.color),
    )
  )
    return "centre";
  if (!m.book && m.phase === "opening") return "opening";
  return "strategy";
}

// A cue for study, not a claim that an opening or motif caused the result.
export const issueLabels: Record<NonNullable<ReturnType<typeof issueAt>>, [string, string]> = {
  missedMate: ["Missed mate", "Mate omitido"],
  king: ["King safety", "Seguridad del rey"],
  opportunity: ["Missed tactic", "Oportunidad táctica"],
  exchange: ["Exchange sequence", "Secuencia de cambios"],
  material: ["Material loss in the line", "Pérdida de material en la línea"],
  hanging: ["Loose piece", "Pieza sin defensa inmediata"],
  fork: ["Double attack", "Ataque doble"],
  pin: ["Pin", "Clavada"],
  skewer: ["Skewer", "Enfilada"],
  discovery: ["Discovered attack", "Ataque descubierto"],
  overload: ["Overloaded defender", "Sobrecarga"],
  mate: ["Checkmate", "Jaque mate"],
  "back-rank": ["Back rank", "Última fila"],
  queen: ["Queen placement", "Posición de la dama"],
  pawns: ["Pawn weaknesses", "Debilidades de peones"],
  break: ["Pawn break", "Ruptura de peones"],
  strategy: ["Positional planning", "Plan de juego"],
  forcing: ["Forcing check", "Jaque de la variante"],
  defense: ["Defense in check", "Defensa ante el jaque"],
  ending: ["Endgame technique", "Técnica de finales"],
  development: ["Minor-piece development", "Desarrollo de piezas menores"],
  centre: ["Central control", "Control del centro"],
  opening: ["Opening decisions", "Decisiones de apertura"],
};
