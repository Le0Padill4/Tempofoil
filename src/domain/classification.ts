import { Chess, type Color, type Move, type PieceSymbol } from "chess.js";
import type { Assessment, Evaluation, Line, Score } from "./analysis";

export const CLASSIFIER_VERSION = "tempofoil-wdl/4";
export const CLASSIFICATIONS = [
  "brilliant",
  "great",
  "tricky",
  "best",
  "excellent",
  "good",
  "book",
  "inaccuracy",
  "mistake",
  "miss",
  "blunder",
] as const;
export type Classification = (typeof CLASSIFICATIONS)[number];
// Preserve the original assessment and serialized historical classifiers. A forced or
// inconclusive turn takes precedence over a numeric or book classification.
export const REVIEW_KINDS = [...CLASSIFICATIONS, "forced", "uncertain"] as const;
export type ReviewKind = (typeof REVIEW_KINDS)[number];
export function reviewKind(m?: Pick<Assessment, "grade" | "classification">): ReviewKind | undefined {
  return m?.grade === "forced" || m?.grade === "uncertain" ? m.grade : m?.classification;
}
type Copy = { en: string; es: string };
export interface Evidence {
  book?: boolean;
  checked?: boolean;
  stability?: Assessment["stability"];
  // Explicitly requested a second search, but no additional completed depth was reached.
  inconclusive?: boolean;
  playedPV?: string[];
  defense?: Evaluation;
}

// Both cp and WDL leave the adapter in White's frame. WDL is not a human Elo forecast.
export function expectedScore(score: Score, mover: Color) {
  const sign = mover === "w" ? 1 : -1;
  if (score.mate !== undefined) return score.cp * sign > 0 ? 1 : 0;
  if (score.wdl) {
    const [wins, draws, losses] = score.wdl;
    const total = wins + draws + losses;
    if (total && score.wdl.every((v) => Number.isFinite(v) && v >= 0))
      return ((mover === "w" ? wins : losses) + 0.5 * draws) / total;
  }
  return 1 / (1 + Math.exp((-score.cp * sign) / 210));
}

export function expectedLoss(best: Score, played: Score, color: Color) {
  // Comparing an engine WDL with a cp fallback can manufacture a loss even
  // at identical scores. Use the same scale on both nonterminal branches.
  if (!!best.wdl !== !!played.wdl && best.mate === undefined && played.mate === undefined) {
    best = { cp: best.cp };
    played = { cp: played.cp };
  }
  // Keep exact WDL half-points on classification boundaries despite binary rounding.
  return Math.max(0, Math.round((expectedScore(best, color) - expectedScore(played, color)) * 1e12) / 1e12);
}
export function ordinary(loss: number, equivalent: boolean): Classification {
  if (equivalent) return "best";
  if (loss < 0.02) return "excellent";
  if (loss < 0.05) return "good";
  if (loss < 0.1) return "inaccuracy";
  if (loss < 0.2) return "mistake";
  return "blunder";
}

export function equivalent(best: Score, candidate: Score, color: Color) {
  if (best.mate !== undefined || candidate.mate !== undefined) {
    return (
      best.mate !== undefined &&
      candidate.mate !== undefined &&
      Math.sign(best.cp) === Math.sign(candidate.cp) &&
      (best.cp * (color === "w" ? 1 : -1) > 0 || best.mate === candidate.mate)
    );
  }
  // WDL saturates in won/lost games. Never accept a large material concession on that basis.
  return Math.abs(best.cp - candidate.cp) <= 40 && expectedLoss(best, candidate, color) < 0.02;
}

const price: Record<PieceSymbol, number> = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 100 };
function gain(m: Move) {
  return (m.captured ? price[m.captured] : 0) + (m.promotion ? price[m.promotion] - 1 : 0);
}
function balance(moves: Move[], mover: Color) {
  return moves.reduce((sum, m) => sum + (m.color === mover ? 1 : -1) * gain(m), 0);
}
export function verifiedLine(fen: string, pv: readonly string[]) {
  const board = new Chess(fen);
  try {
    return pv.slice(0, 6).map((san) => board.move(san, { strict: true }));
  } catch {
    // Older data may contain a valid first move but a stale continuation.
    return [];
  }
}
function validCandidate(fen: string, line: Line) {
  if (line.pv[0] !== line.san) return false;
  const [head] = verifiedLine(fen, line.pv);
  return head?.lan === line.uci;
}

function fork(m: Move) {
  if (m.captured || m.piece === "k" || m.promotion) return [];
  const next = new Chess(m.after);
  const before = new Chess(m.before);
  const targets = next
    .board()
    .flat()
    .filter(
      (p) =>
        p &&
        p.color !== m.color &&
        price[p.type] > price[m.piece] &&
        next.attackers(p.square, m.color).includes(m.to) &&
        !before.attackers(p.square, m.color).includes(m.from),
    );
  return targets.flatMap((p) => (p ? [p.square] : []));
}
export function asksForDefense(m: Move, best: Line, loss: number) {
  if (m.san === best.san || loss < 0.02 || loss >= 0.1 || fork(m).length < 2) return false;
  return fork(new Chess(m.before).move(best.san)).length < 2;
}

export function needsVerification(move: Move, root: Evaluation, played: Score, playedPV: string[]) {
  const best = root.lines[0],
    runner = root.lines[1];
  const loss = expectedLoss(best, played, move.color);
  if (loss >= 0.05 || expectedLoss(played, best, move.color) > 0.03) return true;
  if ((best.cp - played.cp) * (move.color === "w" ? 1 : -1) >= 180) return true;
  if (best.mate !== undefined || played.mate !== undefined) return !move.san.endsWith("#");
  if (runner && expectedLoss(best, runner, move.color) >= 0.12 && best.san === move.san) return true;
  if (move.san === best.san && (move.san.endsWith("+") || move.captured)) return true;
  if (price[move.piece] >= 3 && move.piece !== "k" && playedPV[1]?.includes(`x${move.to}`)) return true;
  return asksForDefense(move, best, loss);
}

interface Decision {
  classification: Classification;
  tactical?: Copy;
  materialSwing?: number;
}

function captureNote(m: Move, pv: readonly Move[], material: number): Copy | undefined {
  const reply = pv[1];
  if (reply?.san.endsWith("#"))
    return {
      en: `After ${m.san}, ${reply.san} ends the game immediately.`,
      es: `Tras ${m.san}, ${reply.san} termina la partida de inmediato.`,
    };
  if (material < 0 && reply) {
    const path = pv.map((x) => x.san).join(" ");
    return {
      en: `In the line ${path} you lose ${-material} material point${material === -1 ? "" : "s"} over these moves.`,
      es: `En la línea ${path} pierdes ${-material} punto${material === -1 ? "" : "s"} de material en esas jugadas.`,
    };
  }
  if (reply?.captured)
    return {
      en: `${reply.san} captures on ${reply.to}. Check the possible recaptures.`,
      es: `${reply.san} captura en ${reply.to}. Revisa las posibles recapturas.`,
    };
  if (reply?.san.endsWith("+"))
    return {
      en: `${reply.san} forces a response to check.`,
      es: `${reply.san} obliga a responder al jaque.`,
    };
}

export function decision(
  move: Move,
  root: Evaluation,
  played: Score,
  evidence: Evidence,
  forced: boolean,
): Decision {
  const [best, runner] = root.lines;
  const mover = move.color;
  const loss = expectedLoss(best, played, mover);
  const top = move.san === best.san;
  const baseline = ordinary(loss, top || equivalent(best, played, mover));
  const pv = evidence.playedPV?.[0] === move.san ? verifiedLine(move.before, evidence.playedPV) : [];
  const materialSwing = pv.length >= 2 ? balance(pv, mover) : undefined;
  const fallback: Decision = {
    classification: evidence.book && loss < 0.05 ? "book" : baseline,
    tactical: captureNote(move, pv, materialSwing ?? 0),
    materialSwing,
  };
  if (!evidence.checked || forced || root.depth < 8 || move.san.endsWith("#")) return fallback;
  if (!validCandidate(move.before, best)) return fallback;
  const provenMate =
    best.san.endsWith("#") &&
    best.mate !== undefined &&
    new Chess(verifiedLine(move.before, best.pv)[0].after).isCheckmate();
  if (!provenMate && (evidence.stability === "changed" || evidence.stability === "limited")) return fallback;
  const peers = runner && runner.uci !== best.uci && validCandidate(move.before, runner);
  const value = expectedScore(played, mover);
  // Do not interpret a temporary sacrifice followed immediately by recouping
  // the material as a brilliant decision. Require a matching principal line.
  const supported =
    pv.every((m, i) => best.pv[i] === m.san) &&
    pv.length >= 3 &&
    (best.mate !== undefined || (pv.length >= 5 && (materialSwing ?? 0) <= -2));
  const second = peers ? expectedScore(runner, mover) : undefined;
  if (
    top &&
    second !== undefined &&
    value >= 0.48 &&
    second < 0.85 &&
    price[move.piece] >= 3 &&
    move.piece !== "k" &&
    !move.promotion &&
    supported &&
    pv[1].captured === move.piece &&
    pv[1].to === move.to &&
    balance(pv.slice(0, 3), mover) <= -2 &&
    (best.mate !== undefined || pv[2].san.endsWith("+"))
  ) {
    return {
      classification: "brilliant",
      materialSwing,
      tactical: {
        en: `${pv[1].san} accepts the sacrifice on ${move.to}. After ${pv[2].san} the engine still finds compensation.`,
        es: `${pv[1].san} acepta el sacrificio en ${move.to}. Tras ${pv[2].san} el motor aún encuentra compensación.`,
      },
    };
  }
  if (
    top &&
    second !== undefined &&
    value >= 0.4 &&
    value - second >= 0.15 &&
    !equivalent(best, runner, mover)
  ) {
    return {
      classification: "great",
      materialSwing,
      tactical: {
        en: `${best.san} scores ${Math.round((value - second) * 100)} expected points out of 100 more than the next line, ${runner.san}.`,
        es: `${best.san} supera en ${Math.round((value - second) * 100)} puntos esperados de 100 a la segunda opción, ${runner.san}.`,
      },
    };
  }
  const defense = evidence.defense;
  if (defense && defense.depth >= 8 && defense.lines.length >= 2 && asksForDefense(move, best, loss)) {
    const [reply, other] = defense.lines;
    const opponent = mover === "w" ? "b" : "w";
    if (
      reply.uci !== other.uci &&
      validCandidate(move.after, reply) &&
      validCandidate(move.after, other) &&
      expectedLoss(reply, other, opponent) >= 0.15
    ) {
      const squares = fork(move).join(", ");
      return {
        classification: "tricky",
        materialSwing,
        tactical: {
          en: `${move.san} attacks ${squares}. ${reply.san} defends much better than ${other.san}.`,
          es: `${move.san} ataca ${squares}. ${reply.san} defiende mucho mejor que ${other.san}.`,
        },
      };
    }
  }
  if (!top && loss >= 0.2 && expectedScore(best, mover) >= 0.9 && value <= 0.66) {
    const forcedWin =
      best.mate !== undefined &&
      Math.abs(best.mate) > 0 &&
      (Math.abs(best.mate) > 1 ? best.pv.length >= 3 : provenMate);
    const winning = verifiedLine(move.before, best.pv);
    if (forcedWin || (winning.length >= 3 && balance(winning, mover) >= 2)) {
      const path = winning.map((x) => x.san).join(" ");
      return {
        classification: "miss",
        materialSwing,
        tactical: forcedWin
          ? {
              en: `${move.san} misses the forced mate starting with ${best.san}.`,
              es: `${move.san} deja escapar el mate forzado que empieza con ${best.san}.`,
            }
          : {
              en: `${path} wins material in the engine line. ${move.san} gives up the winning advantage.`,
              es: `${path} gana material en la línea del motor. ${move.san} deja escapar la ventaja decisiva.`,
            },
      };
    }
  }
  return fallback;
}
