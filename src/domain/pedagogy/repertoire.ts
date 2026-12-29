import { Chess, type Color, DEFAULT_POSITION, type Move } from "chess.js";
import { positionKey } from "../eco.ts";
import { replayLine } from "./board.ts";
import { type Text, text, unique } from "./contracts.ts";
import { type EducationalExercise, stableId } from "./exercise.ts";
import { movePoints } from "./explain.ts";
import type { LearningEvent } from "./mastery.ts";
import { matchProfile, type OpeningProfile } from "./opening.ts";
import { namedStructures, pawnBreaks } from "./structure.ts";
import { localized } from "./words.ts";

/** Structural subset of the stored `PersonalLine`. Nothing here is persisted. */
export type RepertoireLine = { id: string; name: string; color: Color; moves: string[] };
/** How often a real opponent played a reply, supplied by the existing import. */
export type ObservedReply = { fen: string; san: string; games: number; lastAt?: number };
/** Named catalog continuations at a position. `lines` counts catalog rows, not popularity. */
export type CatalogReply = { san: string; name?: Text; lines: number; flagged: boolean };
export type CatalogLookup = (fen: string) => CatalogReply[];

type Edge = { san: string; to: string; lines: string[] };
export type RepertoireNode = {
  key: string;
  fen: string;
  turn: Color;
  edges: Edge[];
  /** Different move orders that arrive here, SAN paths in saved order. */
  orders: string[];
  depth: number;
  /** A saved line ends exactly here. */
  leafOf: string[];
};
export type RepertoireGraph = {
  color: Color;
  nodes: Map<string, RepertoireNode>;
  root: string;
  invalid: string[];
};

/** Position graph: transpositions share a node and repeated positions stay finite. */
export function repertoireGraph(lines: readonly RepertoireLine[], color: Color): RepertoireGraph {
  const nodes = new Map<string, RepertoireNode>();
  const node = (fen: string, depth: number) => {
    const key = positionKey(fen);
    let n = nodes.get(key);
    if (!n) {
      n = { key, fen, turn: fen.split(" ")[1] === "w" ? "w" : "b", edges: [], orders: [], depth, leafOf: [] };
      nodes.set(key, n);
    }
    n.depth = Math.min(n.depth, depth);
    return n;
  };
  const root = node(DEFAULT_POSITION, 0);
  const invalid: string[] = [];
  for (const line of lines) {
    if (line.color !== color) continue;
    const moves = replayLine(DEFAULT_POSITION, line.moves);
    if (!moves?.length) {
      invalid.push(line.id);
      continue;
    }
    let at = root;
    for (const [i, m] of moves.entries()) {
      const to = node(m.after, i + 1);
      const order = line.moves.slice(0, i + 1).join(" ");
      if (!to.orders.includes(order)) to.orders.push(order);
      const edge = at.edges.find((e) => e.san === m.san);
      if (edge) {
        if (!edge.lines.includes(line.id)) edge.lines.push(line.id);
      } else at.edges.push({ san: m.san, to: to.key, lines: [line.id] });
      at = to;
    }
    if (!at.leafOf.includes(line.id)) at.leafOf.push(line.id);
  }
  return { color, nodes, root: root.key, invalid };
}

export type KnowledgeGap = {
  fen: string;
  key: string;
  reply: string;
  name?: Text;
  /** Games in which a real opponent played it. Zero means catalog knowledge only. */
  observed: number;
  catalogLines: number;
  flagged: boolean;
  depth: number;
  reasons: Text[];
};
export type BranchPoint = { fen: string; key: string; replies: string[]; prepared: number; depth: number };
export type MoveOrderNote = { fen: string; key: string; orders: string[]; note: Text };
export type ForgottenDecision = {
  fen: string;
  san: string[];
  misses: number;
  attempts: number;
  lines: string[];
};
export type RepertoireReport = {
  color: Color;
  lines: number;
  positions: number;
  decisions: number;
  /** Share of observed opponent replies that are prepared. Undefined without observations. */
  observedCoverage?: { prepared: number; total: number };
  catalogCoverage: { prepared: number; total: number };
  gaps: KnowledgeGap[];
  branchPoints: BranchPoint[];
  moveOrders: MoveOrderNote[];
  /** Two different replies saved for the same position. */
  conflicts: { fen: string; replies: string[]; lines: string[] }[];
  forgotten: ForgottenDecision[];
  known: number;
  invalid: string[];
};

export function analyzeRepertoire(
  lines: readonly RepertoireLine[],
  color: Color,
  catalog: CatalogLookup,
  observed: readonly ObservedReply[] = [],
  events: readonly LearningEvent[] = [],
  maxDepth = 16,
): RepertoireReport {
  const graph = repertoireGraph(lines, color);
  const seen = new Map<string, ObservedReply[]>();
  for (const o of observed) {
    const key = positionKey(o.fen);
    seen.set(key, [...(seen.get(key) ?? []), o]);
  }
  const gaps: KnowledgeGap[] = [];
  const branchPoints: BranchPoint[] = [];
  const moveOrders: MoveOrderNote[] = [];
  const conflicts: RepertoireReport["conflicts"] = [];
  const forgotten: ForgottenDecision[] = [];
  let observedPrepared = 0,
    observedTotal = 0,
    catalogPrepared = 0,
    catalogTotal = 0,
    decisions = 0,
    known = 0;
  const recall = new Map<string, LearningEvent[]>();
  for (const e of events)
    if (e.context !== "view" && e.attempt === 1)
      recall.set(e.position, [...(recall.get(e.position) ?? []), e]);
  const answerable = (key: string) => (graph.nodes.get(key)?.edges.length ?? 0) > 0;
  for (const n of graph.nodes.values()) {
    if (n.orders.length > 1)
      moveOrders.push({
        fen: n.fen,
        key: n.key,
        orders: n.orders,
        note: text(
          `${n.orders.length} move orders reach this position. The plan is the same, but each order allows different replies on the way.`,
          `${n.orders.length} órdenes llevan a esta posición. El plan es el mismo, pero cada orden permite respuestas distintas por el camino.`,
        ),
      });
    if (n.turn === color) {
      if (!n.edges.length) continue;
      decisions++;
      if (n.edges.length > 1)
        conflicts.push({
          fen: n.fen,
          replies: n.edges.map((e) => e.san),
          lines: unique(n.edges.flatMap((e) => e.lines)),
        });
      const tries = recall.get(n.key) ?? [];
      const misses = tries.filter((e) => !e.correct || e.hintLevel > 0).length;
      if (tries.some((e) => e.correct && e.hintLevel === 0) && tries.at(-1)?.correct) known++;
      if (misses >= 2 || (tries.length && !tries.at(-1)?.correct))
        forgotten.push({
          fen: n.fen,
          san: n.edges.map((e) => e.san),
          misses,
          attempts: tries.length,
          lines: unique(n.edges.flatMap((e) => e.lines)),
        });
      continue;
    }
    if (n.depth > maxDepth) continue;
    const board = new Chess(n.fen);
    const next = new Map(board.moves({ verbose: true }).map((m): [string, Move] => [m.san, m]));
    const replies = new Map<string, { games: number; catalog?: CatalogReply }>();
    for (const o of seen.get(n.key) ?? [])
      if (next.has(o.san)) replies.set(o.san, { games: (replies.get(o.san)?.games ?? 0) + o.games });
    // Behind the last saved move only observed replies are gaps. Listing the whole catalog there is noise.
    if (n.edges.length)
      for (const c of catalog(n.fen))
        if (next.has(c.san)) replies.set(c.san, { games: replies.get(c.san)?.games ?? 0, catalog: c });
    const prepared: string[] = [];
    for (const [san, info] of replies) {
      const m = next.get(san);
      if (!m) continue;
      const ready = answerable(positionKey(m.after));
      if (ready) prepared.push(san);
      if (info.games) {
        observedTotal += info.games;
        if (ready) observedPrepared += info.games;
      }
      if (info.catalog && !info.catalog.flagged) {
        catalogTotal++;
        if (ready) catalogPrepared++;
      }
      if (ready) continue;
      const reasons: Text[] = [];
      if (info.games)
        reasons.push(
          text(
            `Your opponents played it in ${info.games} ${info.games === 1 ? "game" : "games"}.`,
            `Tus rivales la jugaron en ${info.games} ${info.games === 1 ? "partida" : "partidas"}.`,
          ),
        );
      if (info.catalog)
        reasons.push(
          text(
            `The catalog has ${info.catalog.lines} named ${info.catalog.lines === 1 ? "line" : "lines"} after it. That is not a measure of popularity.`,
            `El catálogo tiene ${info.catalog.lines} ${info.catalog.lines === 1 ? "línea con nombre" : "líneas con nombre"} tras ella. Eso no mide su popularidad.`,
          ),
        );
      gaps.push({
        fen: m.after,
        key: positionKey(m.after),
        reply: san,
        name: info.catalog?.name,
        observed: info.games,
        catalogLines: info.catalog?.lines ?? 0,
        flagged: info.catalog?.flagged ?? false,
        depth: n.depth + 1,
        reasons,
      });
    }
    if (n.edges.length > 1 || replies.size > 1)
      branchPoints.push({
        fen: n.fen,
        key: n.key,
        replies: unique([...n.edges.map((e) => e.san), ...replies.keys()]),
        prepared: prepared.length,
        depth: n.depth,
      });
  }
  // Observations come first and are never mixed with catalog size.
  gaps.sort(
    (l, r) =>
      r.observed - l.observed ||
      Number(l.flagged) - Number(r.flagged) ||
      r.catalogLines - l.catalogLines ||
      l.depth - r.depth ||
      l.reply.localeCompare(r.reply),
  );
  return {
    color,
    lines: lines.filter((l) => l.color === color).length,
    positions: graph.nodes.size,
    decisions,
    observedCoverage: observedTotal ? { prepared: observedPrepared, total: observedTotal } : undefined,
    catalogCoverage: { prepared: catalogPrepared, total: catalogTotal },
    gaps,
    branchPoints: branchPoints.sort((l, r) => r.replies.length - l.replies.length || l.depth - r.depth),
    moveOrders,
    conflicts,
    forgotten: forgotten.sort((l, r) => r.misses - l.misses),
    known,
    invalid: graph.invalid,
  };
}

/** Exercises for one concrete opponent reply. The answer is the saved move, stated as such. */
export function repertoireExercises(
  lines: readonly RepertoireLine[],
  color: Color,
  fen: string,
  name?: Text,
): EducationalExercise[] {
  const graph = repertoireGraph(lines, color);
  const n = graph.nodes.get(positionKey(fen));
  if (n?.turn !== color || !n.edges.length) return [];
  const solutions = n.edges.map((e) => e.san);
  const m = new Chess(n.fen).moves({ verbose: true }).find((x) => x.san === solutions[0]);
  if (!m) return [];
  return [
    {
      id: stableId("repertoire", color, n.key, ...solutions),
      version: 1,
      kind: "opening",
      fen: n.fen,
      orientation: color,
      objective: name
        ? text(
            `Recall the reply you saved against ${name.en}.`,
            `Recuerda la respuesta que guardaste contra ${name.es}.`,
          )
        : text(
            "Recall the reply you saved for this position.",
            "Recuerda la respuesta que guardaste para esta posición.",
          ),
      conceptIds: ["opening-move-order"],
      answer: { type: "move", solutions },
      alternatives: [],
      explanation: localized(movePoints(m)[0].text),
      difficulty: n.depth <= 6 ? 2 : n.depth <= 12 ? 3 : 4,
      evidence: "editorial",
      source: { type: "catalog", ref: n.edges[0].lines[0], ply: n.depth },
      stage: "independent",
    },
  ];
}

export type TransitionLesson = {
  fen: string;
  line: string;
  plans: { side: Color; text: Text }[];
  breaks: string[];
  structures: string[];
  /** Where the plan text comes from. */
  provenance: "editorial" | "board";
  task: Text;
};
/** What to do when the saved line ends: editorial plans if they exist, always real pawn breaks. */
export function transitionLessons(
  lines: readonly RepertoireLine[],
  color: Color,
  profiles: readonly OpeningProfile[],
  identify: (fens: string[]) => string | undefined,
): TransitionLesson[] {
  return lines
    .filter((l) => l.color === color)
    .flatMap((l) => {
      const moves = replayLine(DEFAULT_POSITION, l.moves);
      const last = moves?.at(-1);
      if (!moves || !last) return [];
      const board = new Chess(last.after);
      if (board.isGameOver()) return [];
      const opening = identify([DEFAULT_POSITION, ...moves.map((m) => m.after)]);
      const profile = opening ? matchProfile(profiles, opening) : undefined;
      const breaks = pawnBreaks(board).map((m) => m.san);
      return [
        {
          fen: last.after,
          line: l.id,
          plans: profile?.plans ?? [],
          breaks,
          structures: namedStructures(board).map((s) => s.name),
          provenance: profile ? ("editorial" as const) : ("board" as const),
          task: localized(
            breaks.length
              ? text(
                  `Your saved line ends here. Decide whether ${breaks[0]} is ready or needs preparation.`,
                  `Tu línea guardada termina aquí. Decide si ${breaks[0]} ya se puede jugar o hay que prepararla.`,
                )
              : text(
                  "Your saved line ends here. Name your least active piece and a better square for it.",
                  "Tu línea guardada termina aquí. Di cuál es tu pieza menos activa y una casilla mejor para ella.",
                ),
          ),
        },
      ];
    });
}
