import { Chess, type Move } from "chess.js";
import { expectedLoss } from "../classification.ts";
import { exchange, legalMove, matingMoves, mobility, replayLine, units, vulnerable } from "./board.ts";
import {
  type ChessEvidence,
  type EducationalArrow,
  type EngineEvidence,
  type EngineLine,
  joinText,
  type Text,
  text,
  usableEngine,
} from "./contracts.ts";
import { moveDelta } from "./delta.ts";
import { movePoints, type Point } from "./explain.ts";
import { threats } from "./motifs.ts";
import { centerControl, pawnStructure } from "./structure.ts";
import { at, localized, squareList, worth } from "./words.ts";

export type MoveProfile = {
  san: string;
  legal: true;
  /** Material the opponent wins at once by exchange count. 0 when nothing hangs. */
  exposed: number;
  won: number;
  allowsMate?: string;
  mates: boolean;
  castles: boolean;
  develops: boolean;
  undeveloped: number;
  mobility: number;
  center: number;
  kingRing: number;
  shield: number;
  threats: string[];
  weakPawns: number;
  weakSquares: number;
  score?: { cp: number; mate?: number };
  /** Expected-score loss against the best listed line, or undefined without a search. */
  loss?: number;
  /** Replayable SAN continuation starting with the move itself. */
  continuation: string[];
};
export type MoveComparison = {
  fen: string;
  moves: MoveProfile[];
  /** Index of the best move with engine support. Undefined without comparable scores. */
  preferred?: number;
  differences: { topic: string; text: Text; favors: number }[];
  summary: Text;
  arrows: EducationalArrow[];
  evidence: ChessEvidence[];
};
const lineOf = (m: Move, engine?: EngineEvidence, extra?: EngineLine[]) =>
  engine?.lines.find((l) => l.san === m.san) ?? extra?.find((l) => l.san === m.san);

function profile(m: Move, engine?: EngineEvidence, extra?: EngineLine[]): MoveProfile & { points: Point[] } {
  const after = new Chess(m.after);
  const d = moveDelta(m);
  const loose = vulnerable(after, m.color).filter((u) => u.type !== "k");
  const own = pawnStructure(after, m.color);
  const l = lineOf(m, engine, extra);
  const best = engine?.lines[0];
  const continuation = l && replayLine(m.before, l.pv) ? l.pv : [m.san];
  return {
    san: m.san,
    legal: true,
    exposed: loose[0]?.loss ?? 0,
    won: m.captured ? worth[m.captured] - exchange(after, m.to) : 0,
    allowsMate: matingMoves(after)[0]?.san,
    mates: after.isCheckmate(),
    castles: d.castles,
    develops: d.develops,
    undeveloped: d.undeveloped.length,
    mobility: units(after)
      .filter((u) => u.color === m.color && u.type !== "k" && u.type !== "p")
      .reduce((n, u) => n + mobility(after, u.square), 0),
    center: centerControl(after, m.color),
    kingRing: d.king.ring,
    shield: d.king.shield,
    threats: threats(m.after, m.color).map((t) => t.move.san),
    weakPawns: own.isolated.length + own.backward.length + own.doubled.length,
    weakSquares: d.weakened.length,
    score: l && { cp: l.cp, mate: l.mate },
    loss: l && best ? expectedLoss(best, l, m.color) : undefined,
    continuation,
    points: movePoints(m),
  };
}

/** Differences are stated only when the two boards really differ on that feature. */
export function compareMoves(
  fen: string,
  candidates: readonly string[],
  search?: EngineEvidence,
  extra?: EngineLine[],
): MoveComparison {
  const engine = usableEngine(search, fen);
  const legal = candidates.map((c) => legalMove(fen, c));
  if (legal.length < 2 || legal.some((m) => !m)) throw RangeError("candidates");
  const moves = legal as Move[];
  const full = moves.map((m) => profile(m, engine, extra));
  const [a, b] = full;
  const differences: MoveComparison["differences"] = [];
  const add = (topic: string, favors: number, t: Text) => differences.push({ topic, favors, text: t });
  const pair = (x: number) => [full[x], full[1 - x]] as const;
  for (const i of [0, 1]) {
    const [x, y] = pair(i);
    if (x.mates && !y.mates) add("mate", i, text(`${x.san} is checkmate.`, `${x.san} es jaque mate.`));
    if (y.allowsMate && !x.allowsMate)
      add(
        "mate",
        i,
        text(
          `${y.san} allows ${y.allowsMate}. ${x.san} does not.`,
          `${y.san} permite ${y.allowsMate}. ${x.san} lo evita.`,
        ),
      );
    if (y.exposed - x.exposed >= 1 && !x.mates) {
      const loose = vulnerable(new Chess(moves[1 - i].after), moves[1 - i].color)[0];
      if (loose)
        add(
          "material",
          i,
          text(
            `After ${y.san}, ${at(loose.type, loose.square).en} can be taken. ${x.san} avoids it.`,
            `Tras ${y.san} se puede capturar ${at(loose.type, loose.square).es}. ${x.san} lo evita.`,
          ),
        );
    }
    if (x.won - y.won >= 1)
      add(
        "material",
        i,
        text(`${x.san} wins material by exchange count.`, `${x.san} gana material al contar los cambios.`),
      );
    if (x.castles && !y.castles)
      add("king", i, text(`${x.san} secures the king now.`, `${x.san} pone el rey a salvo ya.`));
    if (x.develops && !y.develops)
      add(
        "development",
        i,
        text(
          `${x.san} brings out a new piece. After ${y.san}, ${y.undeveloped} minor pieces are still at home.`,
          `${x.san} saca una pieza nueva. Tras ${y.san} quedan ${y.undeveloped} piezas menores sin desarrollar.`,
        ),
      );
    const only = x.threats.filter((t) => !y.threats.includes(t));
    if (only.length && !y.threats.length)
      add(
        "threat",
        i,
        text(`${x.san} creates the threat ${only[0]}.`, `${x.san} crea la amenaza ${only[0]}.`),
      );
    if (x.center - y.center >= 2)
      add("center", i, text(`${x.san} controls more of the center.`, `${x.san} controla más el centro.`));
    if (x.mobility - y.mobility >= 5)
      add(
        "mobility",
        i,
        text(
          `Your pieces have ${x.mobility} moves after ${x.san} and ${y.mobility} after ${y.san}.`,
          `Tus piezas tienen ${x.mobility} jugadas tras ${x.san} y ${y.mobility} tras ${y.san}.`,
        ),
      );
    if (y.weakPawns - x.weakPawns >= 1)
      add("structure", i, text(`${y.san} leaves an extra weak pawn.`, `${y.san} deja un peón débil más.`));
    if (y.weakSquares && !x.weakSquares) {
      const s = moveDelta(moves[1 - i]).weakened;
      add(
        "squares",
        i,
        text(
          `${y.san} gives up pawn control of ${squareList(s).en}.`,
          `${y.san} renuncia a defender con peones ${squareList(s).es}.`,
        ),
      );
    }
  }
  const scored = full.map((p, i) => ({ i, loss: p.loss })).filter((p) => p.loss !== undefined);
  let preferred: number | undefined;
  if (scored.length === full.length) {
    scored.sort((l, r) => (l.loss ?? 0) - (r.loss ?? 0));
    preferred = scored[0].i;
  }
  const mate = full.findIndex((p) => p.mates);
  if (mate >= 0) preferred = mate;
  const gap =
    preferred === undefined
      ? undefined
      : Math.max(...scored.map((s) => s.loss ?? 0)) - (scored[0]?.loss ?? 0);
  const relevant = preferred === undefined ? differences : differences.filter((d) => d.favors === preferred);
  const verdict =
    preferred === undefined
      ? text(
          "There is no comparable analysis, so these are differences and not a ranking.",
          "No hay un análisis comparable, así que son diferencias y no una clasificación.",
        )
      : gap !== undefined && gap < 0.02 && mate < 0
        ? text("The engine sees them as practically equal.", "El motor las ve prácticamente iguales.")
        : text(`${full[preferred].san} comes out better.`, `${full[preferred].san} sale mejor.`);
  // An engine gap nobody can see on the first board is reported as such.
  const unexplained =
    preferred !== undefined && !relevant.length && (gap ?? 0) >= 0.05
      ? text(
          "The difference appears later in the line, not in the first position. Replay the continuation.",
          "La diferencia aparece más adelante en la línea, no en la primera posición. Reproduce la continuación.",
        )
      : undefined;
  const quiet =
    !relevant.length && !unexplained
      ? joinText([a, b].map((p) => joinText([text(`${p.san}:`, `${p.san}:`), p.points[0]?.text])))
      : undefined;
  return {
    fen,
    moves: full.map(({ points: _p, ...rest }) => rest),
    preferred,
    differences: differences.map((d) => ({ ...d, text: localized(d.text) })),
    summary: localized(joinText([verdict, ...relevant.slice(0, 2).map((d) => d.text), unexplained, quiet])),
    arrows: moves
      .slice(0, 2)
      .map((m, i) => ({ from: m.from, to: m.to, role: i === (preferred ?? 0) ? "idea" : "line" })),
    evidence: [
      { source: "board", fact: "comparison", fen },
      ...(preferred !== undefined && scored.length
        ? [
            {
              source: "engine" as const,
              fact: "comparison",
              fen,
              depth: engine?.depth,
              line: full[preferred].continuation,
            },
          ]
        : []),
    ],
  };
}
