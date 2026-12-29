import { type Color, DEFAULT_POSITION } from "chess.js";
import { positionKey } from "../eco.ts";
import { replayLine } from "./board.ts";
import { type Confidence, type Text, text } from "./contracts.ts";
import { type CatalogLookup, repertoireGraph, type RepertoireLine } from "./repertoire.ts";

/** Public or imported game of one opponent. `color` is the side the opponent had. */
export type OpponentGame = { id: string; color: Color; moves: string[] };
export type OpponentHabit = {
  fen: string;
  reply: string;
  /** Times played, and times this opponent reached the position. */
  games: number;
  reached: number;
  name?: Text;
  /** Saved answers to this reply. Empty means unprepared. */
  answers: string[];
  depth: number;
  confidence: Confidence;
  reason: Text;
};
export type OpponentPreparation = {
  games: number;
  /** Ordered by how often the reply was seen. This is frequency and never move quality. */
  habits: OpponentHabit[];
  unprepared: OpponentHabit[];
  note: Text;
};
/** What this opponent did in the known positions of your repertoire, and whether you have an answer. */
export function prepareAgainst(
  lines: readonly RepertoireLine[],
  color: Color,
  games: readonly OpponentGame[],
  catalog: CatalogLookup = () => [],
  maxDepth = 20,
): OpponentPreparation {
  const graph = repertoireGraph(lines, color);
  const relevant = [...new Map(games.map((g) => [g.id, g])).values()].filter((g) => g.color !== color);
  const rows = new Map<string, { fen: string; san: string; games: Set<string>; depth: number }>();
  const reached = new Map<string, Set<string>>();
  let used = 0;
  for (const g of relevant) {
    const moves = replayLine(DEFAULT_POSITION, g.moves.slice(0, maxDepth));
    if (!moves) continue;
    used++;
    for (const [i, m] of moves.entries()) {
      const key = positionKey(m.before);
      // Outside the saved lines the comparison says nothing about your preparation.
      if (!graph.nodes.has(key)) break;
      if (m.color === color) continue;
      reached.set(key, (reached.get(key) ?? new Set()).add(g.id));
      const id = key + " " + m.san;
      const row = rows.get(id) ?? { fen: m.before, san: m.san, games: new Set<string>(), depth: i };
      row.games.add(g.id);
      rows.set(id, row);
    }
  }
  const habits = [...rows.values()]
    .map((r): OpponentHabit => {
      const key = positionKey(r.fen);
      const edge = graph.nodes.get(key)?.edges.find((e) => e.san === r.san);
      const total = reached.get(key)?.size ?? 0;
      const n = r.games.size;
      return {
        fen: r.fen,
        reply: r.san,
        games: n,
        reached: total,
        name: catalog(r.fen).find((c) => c.san === r.san)?.name,
        answers: edge ? (graph.nodes.get(edge.to)?.edges.map((e) => e.san) ?? []) : [],
        depth: r.depth,
        confidence: total >= 10 ? "supported" : "tentative",
        reason: text(
          `Played in ${n} of ${total} ${total === 1 ? "game" : "games"} that reached this position.`,
          `Se jugó en ${n} de ${total} ${total === 1 ? "partida" : "partidas"} con esta posición.`,
        ),
      };
    })
    .sort((l, r) => r.games - l.games || l.depth - r.depth || (l.reply < r.reply ? -1 : 1));
  return {
    games: used,
    habits,
    unprepared: habits.filter((h) => !h.answers.length),
    note:
      used >= 10
        ? text(
            "These counts describe past games. They do not predict the next one.",
            "Estos recuentos describen partidas pasadas. No predicen la próxima.",
          )
        : text(
            `There ${used === 1 ? "is 1 usable game" : `are ${used} usable games`}. Take this as a clue and not as a habit.`,
            `Hay ${used} ${used === 1 ? "partida útil" : "partidas útiles"}. Tómalo como una pista y no como un hábito.`,
          ),
  };
}
