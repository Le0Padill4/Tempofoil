import { Chess, type Color, type Move } from "chess.js";
import { accuracyDetail } from "./accuracy";
import { z } from "zod";
import {
  CLASSIFICATIONS,
  CLASSIFIER_VERSION,
  decision,
  equivalent,
  expectedLoss,
  type Evidence,
} from "./classification";
export {
  CLASSIFICATIONS,
  CLASSIFIER_VERSION,
  expectedLoss,
  expectedScore,
  type Classification,
} from "./classification";

export const ENGINE_VERSION = "Stockfish 19.0.2 Lite / 1";
export const settingsSchema = z.object({
  depth: z.int().min(1).max(22),
  multiPV: z.int().min(1).max(3),
  timeMs: z.int().min(25).max(10000),
});
export type Settings = z.infer<typeof settingsSchema>;
export const BATCH_SETTINGS = { depth: 6, multiPV: 1, timeMs: 100 } satisfies Settings;
export const PRESETS = {
  quick: { depth: 12, multiPV: 1, timeMs: 350 },
  standard: { depth: 14, multiPV: 2, timeMs: 850 },
  deep: { depth: 18, multiPV: 3, timeMs: 2600 },
} satisfies Record<string, Settings>;

const depthSchema = z.int().min(0).max(22);
const sanSchema = z.string().regex(/^[a-hKQRBNO1-8x=+#-]{2,12}$/);
const uciSchema = z.string().regex(/^[a-h][1-8][a-h][1-8][qrbn]?$/);
const count = z.int().min(0).max(1000);
const wdl = z.tuple([count, count, count]).refine(([w, d, l]) => w + d + l > 0);
const score = z.object({
  wdl: wdl.optional(),
  cp: z.int().min(-10000).max(10000),
  mate: z.int().min(-500).max(500).optional(),
});
const percentage = z.number().min(0).max(100);
const lineSchema = score.extend({ uci: uciSchema, san: sanSchema, pv: z.array(sanSchema).min(1).max(16) });
export const evaluationSchema = score.extend({
  depth: depthSchema,
  lines: z.array(lineSchema).max(3),
  terminal: z.enum(["mate", "stalemate", "insufficient", "repetition", "fifty"]).optional(),
});
export const assessmentSchema = z.object({
  ply: z.int().positive(),
  fen: z.string().max(120),
  san: sanSchema,
  uci: uciSchema,
  color: z.enum(["w", "b"]),
  best: sanSchema,
  played: score.optional(),
  solutions: z.array(sanSchema).max(3),
  loss: percentage,
  classification: z.enum(CLASSIFICATIONS).optional(),
  book: z.boolean().optional(),
  checked: z.boolean().optional(),
  stability: z.enum(["consistent", "changed", "limited"]).optional(),
  expectedLoss: z.number().min(0).max(1).optional(),
  cpLoss: z.int().min(0).max(20000).optional(),
  playedPV: z.array(sanSchema).max(16).optional(),
  materialSwing: z.int().min(-100).max(100).optional(),
  tactical: z.object({ en: z.string().max(512), es: z.string().max(512) }).optional(),
  grade: z.enum(["optimal", "sound", "slip", "mistake", "major", "forced", "uncertain"]),
  phase: z.enum(["opening", "middlegame", "endgame"]),
  depth: depthSchema,
  explanation: z.object({ en: z.string().max(512), es: z.string().max(512) }),
});
const indices = z.array(z.int().min(0).max(2047)).max(2048);
export const pipelineSchema = z.object({
  version: z.literal(1),
  stage: z.enum(["preliminary", "standard", "verified", "insufficient"]),
  // Both lists refer to zero-based decision indices, never graph samples.
  critical: indices,
  verified: indices,
});
const reportSchema = z
  .object({
    engine: z.literal(ENGINE_VERSION),
    classifier: z
      .enum(["tempofoil-wdl/2", "tempofoil-wdl/3", "tempofoil-wdl/4", "tempofoil-wdl/5", CLASSIFIER_VERSION])
      .optional(),
    pipeline: pipelineSchema.optional(),
    settings: settingsSchema,
    positions: z.array(evaluationSchema).max(2049),
    moves: z.array(assessmentSchema).max(2048),
    accuracy: z.object({ w: percentage.nullable(), b: percentage.nullable() }),
  })
  .refine((a) => {
    if (!a.moves.length || a.positions.length !== a.moves.length + 1) return false;
    if (a.pipeline) {
      const { critical, verified, stage } = a.pipeline;
      const unique = new Set(critical);
      if (
        unique.size !== critical.length ||
        new Set(verified).size !== verified.length ||
        critical.some((i) => i >= a.moves.length) ||
        verified.some((i) => !unique.has(i) || a.moves[i].depth < 18) ||
        (stage === "verified" && (critical.length !== verified.length || a.moves.some((m) => m.depth < 14)))
      )
        return false;
    }
    try {
      // A restored snapshot must not inject an illegal choice into an interactive board.
      const replay = new Chess(a.moves[0].fen);
      return a.positions.every((position, i) => {
        const move = a.moves[i];
        const first = position.lines[0];
        if (
          move &&
          (move.ply !== i + 1 ||
            move.fen !== replay.fen() ||
            move.color !== replay.turn() ||
            first?.san !== move.best ||
            move.depth !== position.depth ||
            (move.playedPV?.length && move.playedPV[0] !== move.san) ||
            !move.solutions.every((s) => position.lines.some((l) => l.san === s)))
        )
          return false;
        if (
          !position.lines.every((l) => {
            if (l.san !== l.pv[0]) return false;
            const candidate = new Chess(replay.fen()).move(l.san, { strict: true });
            return candidate.san === l.san && candidate.lan === l.uci;
          })
        )
          return false;
        return !move || replay.move(move.san, { strict: true }).lan === move.uci;
      });
    } catch {
      return false;
    }
  });
// Keep the last full calculation for each prior classifier and the most
// recent completed report of this classifier. Never nest previous reports.
export const analysisSchema = reportSchema
  .safeExtend({
    previousReports: z.array(reportSchema).max(4).optional(),
  })
  .refine(
    (a) =>
      !a.previousReports ||
      a.previousReports.every(
        (old) =>
          old.moves.length === a.moves.length &&
          old.moves.every((m, i) => m.fen === a.moves[i].fen && m.san === a.moves[i].san),
      ),
  );
export function preserveReports(old: Analysis | undefined, next: Analysis): Analysis {
  if (!old || old === next) return next;
  const { previousReports = [], ...record } = old;
  const transient = old.pipeline?.stage === "preliminary" || old.pipeline?.stage === "standard";
  const history = transient
    ? previousReports
    : [record, ...previousReports.filter((x) => x.classifier !== old.classifier)].slice(0, 4);
  return history.length ? { ...next, previousReports: history } : next;
}
export type Line = z.infer<typeof lineSchema>;
export type Evaluation = z.infer<typeof evaluationSchema>;
export type Assessment = z.infer<typeof assessmentSchema>;
export type Analysis = z.infer<typeof analysisSchema>;
export type Score = z.infer<typeof score>;

/** All public score values are from White's perspective. Mate distance in full moves. */
export function whiteScore(turn: Color, kind: "cp" | "mate", score: number): Score {
  const value = turn === "w" ? score : -score;
  return kind === "cp"
    ? { cp: Math.max(-9999, Math.min(9999, value)) }
    : { cp: Math.sign(value) * 10000, mate: value };
}
export function terminal(game: Chess): Evaluation | undefined {
  if (game.isCheckmate())
    return { cp: game.turn() === "w" ? -10000 : 10000, mate: 0, depth: 0, terminal: "mate", lines: [] };
  const reason = game.isStalemate()
    ? "stalemate"
    : game.isInsufficientMaterial()
      ? "insufficient"
      : game.isThreefoldRepetition()
        ? "repetition"
        : game.isDrawByFiftyMoves()
          ? "fifty"
          : undefined;
  if (reason) return { cp: 0, wdl: [0, 1000, 0], depth: 0, terminal: reason, lines: [] };
}

/** Catalog membership is evidence, not the end of the strategic opening.
 * A known position may still be a developed middlegame, or an early endgame. */
export function phaseOf(fen: string, ply: number, known = false): Assessment["phase"] {
  const board = new Chess(fen);
  let material = 0,
    queens = 0,
    idle = 0,
    sheltered = 0,
    central = 0;
  for (const rank of board.board())
    for (const p of rank) {
      if (!p) continue;
      const [file, row] = p.square;
      const home = p.color === "w" ? "1" : "8";
      if (p.type === "q") {
        queens++;
        material += 9;
      }
      if (p.type === "r") material += 5;
      if (p.type === "n" || p.type === "b") {
        material += 3;
        if (row === home && (p.type === "n" ? "bg" : "cf").includes(file)) idle++;
      }
      if (p.type === "k" && row === home && "bcg".includes(file)) sheltered++;
      if (p.type === "p" && "cdef".includes(file) && row !== (p.color === "w" ? "2" : "7")) central++;
    }
  if (material <= 20 || (!queens && material <= 26)) return "endgame";
  const developed = idle <= 2 && (sheltered === 2 || central >= 4 || material <= 48);
  const openingLimit = (known ? 26 : 16) + (idle >= 4 ? 4 : 0);
  return ply <= openingLimit && !developed && (ply <= 8 || material > 36) ? "opening" : "middlegame";
}

export function reportStage(a?: Analysis) {
  if (!a) return "pending" as const;
  // Finished legacy pipelines are historical evidence, not a request to re-run
  // the entire library whenever the educational rubric changes.
  if (a.pipeline) return a.pipeline.stage;
  if (a.moves.every((m) => m.depth >= 18 && m.grade !== "uncertain") && a.settings.multiPV >= 2)
    return "verified" as const;
  if (a.settings.depth >= 14 && a.settings.multiPV >= 2 && a.moves.every((m) => m.depth >= 14))
    return "standard" as const;
  return "preliminary" as const;
}

// A comparison always travels with its own root and alternatives. Replacing
// a single line would compare scores from different MultiPV searches.
export function improvesDecision(old: Assessment, before: Evaluation, next: Assessment, after: Evaluation) {
  if (next.depth !== after.depth || next.depth < old.depth) return false;
  if (old.grade !== "uncertain" && next.grade === "uncertain" && old.checked) return false;
  if (next.depth > old.depth) return true;
  if ((old.grade === "uncertain") !== (next.grade === "uncertain")) return next.grade !== "uncertain";
  if (!!old.checked !== !!next.checked) return !!next.checked;
  if ((old.stability === "consistent") !== (next.stability === "consistent"))
    return next.stability === "consistent";
  if (after.lines.length !== before.lines.length) return after.lines.length > before.lines.length;
  if (old.best !== next.best) return false;
  if (!!before.wdl !== !!after.wdl) return !!after.wdl;
  const recorded = old.playedPV?.length ?? 0;
  const proposed = next.playedPV?.length ?? 0;
  const previousPV = before.lines[0]?.pv.length ?? 0;
  const nextPV = after.lines[0]?.pv.length ?? 0;
  return proposed >= recorded && nextPV >= previousPV && (proposed > recorded || nextPV > previousPV);
}

// True means that at least one pair can improve. Always publish through
// mergeAnalysis so a gain at another index never demotes this one.
export function strongerReport(previous: Analysis | undefined, next: Analysis) {
  if (!previous) return true;
  if (next.engine !== previous.engine || next.moves.length !== previous.moves.length) return false;
  let gain = false;
  for (const [i, old] of previous.moves.entries()) {
    const m = next.moves[i];
    if (m.fen !== old.fen || m.san !== old.san || m.uci !== old.uci || m.color !== old.color) return false;
    if (improvesDecision(old, previous.positions[i], m, next.positions[i])) gain = true;
  }
  const prior = reportStage(previous);
  const stage = next.pipeline?.stage;
  return (
    gain ||
    next.positions[next.moves.length]?.depth > previous.positions[next.moves.length]?.depth ||
    (previous.classifier !== next.classifier &&
      next.classifier === CLASSIFIER_VERSION &&
      next.moves.every((m, i) => m.depth >= previous.moves[i].depth)) ||
    (prior === "preliminary" && stage === "standard") ||
    ((prior === "standard" || prior === "preliminary") && (stage === "verified" || stage === "insufficient"))
  );
}

/** Legacy loss values in 0–100 points for history, recommendations and existing exports. */
export function lossOf(best: Score, played: Score, color: Color) {
  return Math.round(expectedLoss(best, played, color) * 1e6) / 1e4;
}
export function classify(loss: number): Assessment["grade"] {
  if (loss < 1) return "optimal";
  if (loss < 5) return "sound";
  if (loss < 10) return "slip";
  if (loss < 20) return "mistake";
  return "major";
}
export function accuracy(moves: Assessment[], color?: Color) {
  return accuracyDetail(moves, color).value;
}
export function principle(best: Line, fen: string) {
  const b = best.san;
  const square = best.uci.slice(2, 4);
  if (b.endsWith("#")) return ["delivers checkmate", "da jaque mate"];
  if (b.includes("=")) return ["promotes a pawn", "corona un peón"];
  if (b.startsWith("O-O"))
    return ["castles, moving the king and rook together", "permite enrocar y activar la torre"];
  if (b.endsWith("+")) return ["gives check, forcing a response", "da jaque y obliga a responder"];
  const after = new Chess(fen);
  const move = after.move(b);
  if (move.captured) {
    const recaptures = after
      .moves({ verbose: true })
      .filter((m) => m.to === move.to)
      .map((m) => m.san);
    if (recaptures.length)
      return [
        `captures on ${square}. Check a possible recapture with ${recaptures[0]}`,
        `captura en ${square}. Examina una posible recaptura con ${recaptures[0]}`,
      ];
    return [
      `captures on ${square} without allowing an immediate recapture there`,
      `captura en ${square} sin permitir una recaptura inmediata en esa casilla`,
    ];
  }
  const touched = after
    .board()
    .flat()
    .flatMap((p) => (p && after.attackers(p.square, move.color).includes(move.to) ? [p] : []));
  const attacks = touched.filter((p) => p.color !== move.color).map((p) => p.square);
  if (attacks.length)
    return [
      `puts pressure on ${attacks.join(", ")} from ${square}`,
      `presiona ${attacks.join(", ")} desde ${square}`,
    ];
  const supports = touched
    .filter((p) => p.color === move.color && p.type !== "k" && after.isAttacked(p.square, after.turn()))
    .map((p) => p.square);
  if (supports.length)
    return [`defends ${supports.join(", ")} under attack`, `defiende ${supports.join(", ")}, bajo ataque`];
  const center = (["d4", "e4", "d5", "e5"] as const).filter((s) =>
    after.attackers(s, move.color).includes(move.to),
  );
  if (center.length)
    return [`controls ${center.join(", ")} from ${square}`, `controla ${center.join(", ")} desde ${square}`];
  if (b.startsWith("N"))
    return [
      `brings the knight to ${square}. Look for forks from this square`,
      `lleva el caballo a ${square}. Busca ataques dobles`,
    ];
  if (b.startsWith("B"))
    return [
      `places the bishop on ${square}. Trace the diagonals for pins`,
      `sitúa el alfil en ${square}. Revisa las diagonales en busca de clavadas`,
    ];
  if (b.startsWith("R"))
    return [
      `moves the rook to ${square}. Look down the file for targets`,
      `lleva la torre a ${square}. Busca objetivos en la columna`,
    ];
  if (b.startsWith("K"))
    return [
      `moves the king to ${square}. Count the available escape squares`,
      `lleva el rey a ${square}. Cuenta las casillas de escape`,
    ];
  if (b.startsWith("Q"))
    return [
      `moves the queen to ${square}. Look for threats along the file and diagonals`,
      `lleva la dama a ${square}. Busca amenazas en la columna y las diagonales`,
    ];
  return [
    `advances a pawn to ${square}. Compare the squares it controls before and after`,
    `avanza un peón a ${square}. Compara las casillas que controla antes y después`,
  ];
}
function explain(move: Move, best: Line, played: Score, grade: Assessment["grade"]) {
  if (grade === "forced")
    return {
      en: "Only one legal move. This turn is excluded from precision.",
      es: "Única jugada legal. Este turno se excluye de la precisión.",
    };
  if (grade === "uncertain")
    return {
      en: "Insufficient search evidence. Try a deeper review.",
      es: "La búsqueda no fue concluyente. Prueba un análisis más profundo.",
    };
  const sign = move.color === "w" ? 1 : -1;
  const prefix =
    grade === "optimal" || grade === "sound"
      ? { en: "A good choice.", es: "Buena elección." }
      : { en: "Compare the alternatives.", es: "Compara las alternativas." };
  const b = best.san;
  if (played.mate !== undefined && played.cp * sign < 0 && best.mate === undefined) {
    const mate = new Chess(move.after).moves().find((reply) => reply.endsWith("#"));
    if (mate)
      return {
        en: `${move.san} allows ${mate}. Before moving, check all attacks on your king. Compare ${b}, which avoids this immediate mate.`,
        es: `${move.san} permite ${mate}. Antes de mover, revisa los ataques sobre tu rey. Compara ${b}, que evita ese mate inmediato.`,
      };
    return {
      en: `${move.san} allows a forced mate. Try ${b} to avoid that line.`,
      es: `${move.san} permite un mate forzado. Prueba ${b} para evitar esa línea.`,
    };
  }
  if (best.mate !== undefined && best.cp * sign > 0)
    return {
      en: `${b} leads to forced mate in ${Math.abs(best.mate)}. Follow the checks and count escape squares.`,
      es: `${b} lleva al mate forzado en ${Math.abs(best.mate)}. Sigue los jaques y cuenta las casillas de escape.`,
    };
  const reason = principle(best, move.before);
  const next = best.pv[1];
  return {
    en: `${prefix.en} ${b} ${reason[0]}.${next ? ` One reply is ${next}.` : ""}`,
    es: `${prefix.es} ${b} ${reason[1]}.${next ? ` Una respuesta es ${next}.` : ""}`,
  };
}

/** best and played belong to the SAME root, side and completed UCI depth. */
export function assess(
  move: Move,
  ply: number,
  root: Evaluation,
  played: Score,
  forced: boolean,
  evidence: Evidence = {},
): Assessment {
  const best = root.lines[0];
  if (!best) throw Error("Missing principal line");
  const color = move.color;
  const loss = lossOf(best, played, color);
  const uncertain =
    root.depth < 5 ||
    evidence.inconclusive ||
    expectedLoss(played, best, color) > 0.03 ||
    (best.san === move.san && loss > 0);
  const grade = forced ? "forced" : uncertain ? "uncertain" : classify(loss);
  const solutions =
    grade === "uncertain" ? [] : root.lines.filter((l) => equivalent(best, l, color)).map((l) => l.san);
  const assessment = grade === "uncertain" ? {} : decision(move, root, played, evidence, forced);
  return {
    ...assessment,
    stability: evidence.stability,
    expectedLoss: expectedLoss(best, played, color),
    cpLoss:
      best.mate === undefined && played.mate === undefined
        ? Math.max(0, (best.cp - played.cp) * (color === "w" ? 1 : -1))
        : undefined,
    checked: evidence.checked,
    book: evidence.book,
    playedPV: evidence.playedPV,
    ply,
    fen: move.before,
    san: move.san,
    uci: move.lan,
    color,
    best: best.san,
    played: { cp: played.cp, mate: played.mate, wdl: played.wdl },
    solutions,
    loss,
    grade,
    phase: phaseOf(move.before, ply, evidence.book),
    depth: root.depth,
    explanation: explain(move, best, played, grade),
  };
}
