import { Chess, type Color, type Move } from "chess.js";
import { z } from "zod";
import {
  CLASSIFICATIONS,
  CLASSIFIER_VERSION,
  decision,
  equivalent,
  expectedLoss,
  expectedScore,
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
export const analysisSchema = z
  .object({
    engine: z.literal(ENGINE_VERSION),
    classifier: z.enum(["tempofoil-wdl/2", CLASSIFIER_VERSION]).optional(),
    settings: settingsSchema,
    positions: z.array(evaluationSchema).max(2049),
    moves: z.array(assessmentSchema).max(2048),
    accuracy: z.object({ w: percentage.nullable(), b: percentage.nullable() }),
  })
  .refine((a) => {
    if (!a.moves.length || a.positions.length !== a.moves.length + 1) return false;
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
  if (reason) return { cp: 0, depth: 0, terminal: reason, lines: [] };
}

export function phaseOf(fen: string, ply: number): Assessment["phase"] {
  const material = Array.from(fen.split(" ")[0].toLowerCase()).reduce(
    (n, c) => n + (c === "q" ? 9 : c === "r" ? 5 : c === "b" || c === "n" ? 3 : 0),
    0,
  );
  if (material <= 20) return "endgame";
  return ply <= 20 ? "opening" : "middlegame";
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
  const grades = moves.filter(
    (m) => (!color || m.color === color) && m.grade !== "forced" && m.grade !== "uncertain",
  );
  if (!grades.length) return null;
  return Math.round((100 * grades.reduce((n, m) => n + Math.exp(-m.loss / 18), 0)) / grades.length);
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
    expectedScore(played, color) - expectedScore(best, color) > 0.03 ||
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
    phase: phaseOf(move.before, ply),
    depth: root.depth,
    explanation: explain(move, best, played, grade),
  };
}
