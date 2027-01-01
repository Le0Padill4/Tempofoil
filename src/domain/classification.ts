import { Chess, type Color, type Move, type PieceSymbol } from "chess.js";
import type { Assessment, Evaluation, Line, Score } from "./analysis";

export const CLASSIFIER_VERSION = "tempofoil-wdl/6";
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

export function comparisonScores(best: Score, played: Score, color: Color) {
  // Comparing an engine WDL with a cp fallback can manufacture a loss even
  // at identical scores. Use the same scale on both nonterminal branches.
  if (!!best.wdl !== !!played.wdl && best.mate === undefined && played.mate === undefined) {
    best = { cp: best.cp };
    played = { cp: played.cp };
  }
  return { best: expectedScore(best, color), played: expectedScore(played, color) };
}

export function expectedLoss(best: Score, played: Score, color: Color) {
  const scores = comparisonScores(best, played, color);
  // Keep exact WDL half-points on classification boundaries despite binary rounding.
  return Math.max(0, Math.round((scores.best - scores.played) * 1e12) / 1e12);
}
export function ordinary(
  loss: number,
  equivalent: boolean,
): "best" | "excellent" | "good" | "inaccuracy" | "mistake" | "blunder" {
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
export function verifiedLine(fen: string, pv: readonly string[], limit = 6) {
  try {
    const board = new Chess(fen);
    const line: Move[] = [];
    for (const san of pv.slice(0, limit)) {
      if (board.isGameOver()) break;
      const move = board.move(san, { strict: true });
      if (move.san !== san || move.from === move.to) return [];
      line.push(move);
    }
    return line;
  } catch {
    // Older data may contain a valid first move but a stale continuation.
    return [];
  }
}
function validCandidate(fen: string, line: Line) {
  if (line.pv[0] !== line.san) return false;
  const moves = verifiedLine(fen, line.pv, 16);
  return moves.length === line.pv.length && moves[0]?.lan === line.uci;
}

// A search line can end halfway through an exchange. A capture on the
// horizon is poor evidence of a lasting gain if it can be taken straight
// back. Test legal replies, including pinned defenders and promotions.
function sustainedGain(line: Move[], side: Color) {
  const last = line.at(-1);
  const net = balance(line, side);
  if (!last || net < 2) return false;
  const end = new Chess(last.after);
  if (end.isDraw()) return false;
  if (last.color !== side || (!last.captured && !last.promotion)) return true;
  return !end.moves({ verbose: true }).some((reply) => reply.to === last.to && net - gain(reply) < 2);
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
  const { best: potential, played: value } = comparisonScores(best, played, mover);
  const continuation =
    evidence.playedPV?.[0] === move.san && top && pv[1]?.captured === move.piece
      ? verifiedLine(move.before, evidence.playedPV, 16)
      : [];
  // Do not interpret a temporary sacrifice followed immediately by recouping
  // the material as a brilliant decision. Require a matching principal line.
  const supported =
    continuation.length === best.pv.length &&
    continuation.length === evidence.playedPV?.length &&
    continuation.every((m, i) => best.pv[i] === m.san) &&
    pv.length >= 3 &&
    (best.mate !== undefined ||
      (pv.length >= 5 &&
        (materialSwing ?? 0) <= -2 &&
        sustainedGain(continuation, mover === "w" ? "b" : "w")));
  // Compare alternatives using a common scale when one WDL is missing.
  const separation = peers ? expectedLoss(best, runner, mover) : undefined;
  const second = peers ? comparisonScores(best, runner, mover).played : undefined;
  if (
    top &&
    second !== undefined &&
    separation !== undefined &&
    separation >= 0.02 &&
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
    separation !== undefined &&
    value >= 0.4 &&
    separation >= 0.15 &&
    !equivalent(best, runner, mover)
  ) {
    return {
      classification: "great",
      materialSwing,
      tactical: {
        en: `${best.san} scores ${Math.round(separation * 100)} expected points out of 100 more than the next line, ${runner.san}.`,
        es: `${best.san} supera en ${Math.round(separation * 100)} puntos esperados de 100 a la segunda opción, ${runner.san}.`,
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
  if (!top && loss >= 0.2 && potential >= 0.9 && value <= 0.66) {
    const forcedWin =
      best.mate !== undefined &&
      Math.abs(best.mate) > 0 &&
      (Math.abs(best.mate) > 1 ? best.pv.length >= 3 : provenMate);
    const winning = verifiedLine(move.before, best.pv, 16);
    if (forcedWin || (winning.length >= 3 && sustainedGain(winning, mover))) {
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

// Near either end of the WDL scale a very different line can score
// almost the same. Preserve the measured loss and explain what changed.
export function outcomeNote(move: Assessment, root: Evaluation): Copy | undefined {
  const best = root.lines[0],
    played = move.played;
  if (
    !played ||
    move.grade === "forced" ||
    move.grade === "uncertain" ||
    move.best === move.san ||
    best?.san !== move.best ||
    root.depth !== move.depth
  )
    return;
  const sign = move.color === "w" ? 1 : -1;
  if (best.mate !== undefined && played.mate !== undefined && Math.sign(best.cp) === Math.sign(played.cp)) {
    const first = Math.abs(best.mate),
      actual = Math.abs(played.mate);
    if (!first || !actual || first === actual) return;
    return best.cp * sign > 0
      ? {
          en: `Both moves force mate. Stockfish sees mate in ${actual} with ${move.san} and in ${first} with ${best.san}.`,
          es: `Ambas jugadas fuerzan mate. Stockfish ve mate en ${actual} con ${move.san} y en ${first} con ${best.san}.`,
        }
      : {
          en: `Both lines allow mate. The opponent needs ${actual} moves after ${move.san} and ${first} after ${best.san}.`,
          es: `Ambas líneas permiten mate. El rival necesita ${actual} jugadas tras ${move.san} y ${first} tras ${best.san}.`,
        };
  }
  const scores = comparisonScores(best, played, move.color);
  if (move.loss >= 2) return;
  if (sign * best.cp > 0 && best.mate !== undefined && played.mate === undefined && scores.played >= 0.98)
    return {
      en: `${move.san} keeps a decisive advantage. Only ${best.san} of these two lines shows a forced mate at this depth.`,
      es: `${move.san} conserva una ventaja decisiva. De estas dos líneas, solo ${best.san} muestra un mate forzado a esta profundidad.`,
    };
  if ((move.cpLoss ?? 0) < 150) return;
  if (scores.played >= 0.98)
    return {
      en: "Both choices retain a decisive advantage, so the drop in expected points is small.",
      es: "Ambas opciones mantienen una ventaja decisiva. Por eso apenas cambia la puntuación esperada.",
    };
  if (scores.best <= 0.02)
    return {
      en: "Both choices leave a serious disadvantage. A small change in expected points can hide a large change in evaluation.",
      es: "Ambas opciones dejan una desventaja decisiva. Una pérdida pequeña en puntos esperados puede ocultar un cambio grande en la evaluación.",
    };
}

// Explain the public rubric from the actual paired scores, never a later
// evaluation on the graph. Special labels carry their own verified line.
export function classificationReason(m: Assessment, root: Evaluation): Copy {
  if (m.grade === "forced")
    return {
      en: "Only one legal choice. It does not count toward accuracy.",
      es: "Solo había una jugada legal. Se excluye del cálculo de precisión.",
    };
  if (m.grade === "uncertain" || !m.played || root.depth !== m.depth || root.lines[0]?.san !== m.best)
    return {
      en: "The paired scores are inconclusive. Try a deeper search.",
      es: "La comparación no es concluyente. Prueba un análisis más profundo.",
    };
  if (m.tactical && m.classification && ["great", "brilliant", "tricky", "miss"].includes(m.classification))
    return m.tactical;
  const tied = equivalent(root, m.played, m.color);
  const loss = expectedLoss(root, m.played, m.color);
  const category = ordinary(loss, tied || m.san === m.best);
  const gap = {
    excellent: "< 2",
    good: "2 ≤ Δ < 5",
    inaccuracy: "5 ≤ Δ < 10",
    mistake: "10 ≤ Δ < 20",
    blunder: "≥ 20",
  } as const;
  const theory = m.book ? { en: "Catalog move. ", es: "Jugada del catálogo. " } : { en: "", es: "" };
  if (category === "best") {
    return m.san === m.best
      ? {
          en: theory.en + "It was Stockfish’s first choice at D" + m.depth + ".",
          es: theory.es + "Fue la primera opción de Stockfish a D" + m.depth + ".",
        }
      : {
          en: theory.en + "At D" + m.depth + " this alternative was equivalent to the first choice.",
          es: theory.es + "A D" + m.depth + " esta alternativa fue equivalente a la primera opción.",
        };
  }
  const pp = Number((loss * 100).toFixed(3));
  return {
    en:
      theory.en + "Expected points lost out of 100 at D" + m.depth + " · " + pp + " (" + gap[category] + ").",
    es:
      theory.es +
      "Pérdida de puntos esperados sobre 100 a D" +
      m.depth +
      " · " +
      String(pp).replace(".", ",") +
      " (" +
      gap[category] +
      ").",
  };
}
