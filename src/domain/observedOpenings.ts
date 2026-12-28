import { Chess, type Color, DEFAULT_POSITION } from "chess.js";
import { type AtlasLine, type Continuation, positionKey } from "./eco";
import { supportedError, uniqueReports } from "./evidence";
import type { Game } from "./game";
import { controlGroup } from "./insights";
import { openingHistory, type Report } from "./learning";
import { type PersonalLine, replay } from "./repertoire";

export function decisionFor(edge: Continuation, key: string) {
  const line = edge.lines.reduce((a, b) => (a.moves.length <= b.moves.length ? a : b));
  const ply = line.keys.findIndex((k, i) => k === key && line.moves[i] === edge.san);
  return { line, ply, warning: line.warnings[ply] };
}

export function preparationIndex(lines: PersonalLine[]) {
  const index = new Map<string, Set<string>>();
  for (const line of lines) {
    const path = replay(line.moves);
    for (const [i, san] of line.moves.entries()) {
      if ((i % 2 ? "b" : "w") !== line.color) continue;
      const key = positionKey(path[i].fen),
        list = index.get(key) ?? new Set<string>();
      list.add(san);
      index.set(key, list);
    }
  }
  return index;
}
export type Index = ReturnType<typeof preparationIndex>;
export const bands = [0, 1000, 1200, 1400, 1600, 1800, 2000, 2200, 2500];
export type Filters = { speeds: string; ratings: string; since: string; until: string };
export const noFilter: Filters = { speeds: "", ratings: "", since: "", until: "" };
export function inSample(g: Game, f: Filters) {
  if (g.provider === "demo") return false;
  const elo = g.color === "w" ? g.whiteRating : g.blackRating;
  if (f.ratings && (!elo || String(bands.findLast((b) => b <= elo)) !== f.ratings)) return false;
  if (f.speeds && controlGroup(g.timeControl) !== f.speeds) return false;
  if (f.since || f.until) {
    const at = g.startedAt ?? g.date;
    if (!at || g.confidence === "conflict") return false;
    const month = new Date(at).toISOString().slice(0, 7);
    if ((f.since && month < f.since) || (f.until && month > f.until)) return false;
  }
  return true;
}
export type Totals = { white: number; draws: number; black: number };
export const sum = (t: Totals) => t.white + t.draws + t.black;
const empty = (): Totals => ({ white: 0, draws: 0, black: 0 });
function tally(t: Totals, g: Game) {
  if (g.result === "1-0") t.white++;
  else if (g.result === "0-1") t.black++;
  else t.draws++;
}
type Decision = { game: Game; ply: number };
export function atPosition(rows: Report[], fen: string, f: Filters) {
  const key = positionKey(fen);
  const counts = new Map<string, Totals>();
  const errors: Decision[] = [];
  const totals = empty();
  const orders = new Map<string, string[]>();
  for (const row of uniqueReports(rows)) {
    const { game } = row;
    if (!inSample(game, f)) continue;
    const moves = openingHistory(game);
    const ply = moves.findIndex((m) => positionKey(m.before) === key);
    if (ply < 0 && positionKey(moves.at(-1)?.after ?? game.fen) !== key) continue;
    const order = game.moves.slice(0, ply < 0 ? moves.length : ply);
    if (game.fen === DEFAULT_POSITION) orders.set(order.join(" "), order);
    tally(totals, game);
    if (ply < 0) continue;
    const san = moves[ply].san;
    const count = counts.get(san) ?? empty();
    tally(count, game);
    counts.set(san, count);
    if (row.errors.some((m) => m.ply === ply + 1 && supportedError(row, m))) errors.push({ game, ply });
  }
  return { totals, counts, errors, orders };
}

export function pathsFor(fen: string, through: AtlasLine[], personal: Map<string, string[]>) {
  const orders = new Map(personal);
  const key = positionKey(fen);
  for (const line of through) {
    const ply = line.keys.indexOf(key);
    if (ply < 0) continue;
    const order = line.moves.slice(0, ply);
    orders.set(order.join(" "), order);
  }
  // Adjacent pairs of turns sometimes commute even when the resulting
  // order is absent from the catalog. Label these as calculated examples.
  const first = orders.values().next().value;
  if (first && first.length <= 20) {
    for (let i = 0; i + 3 < first.length && orders.size < 12; i += 2) {
      const path = first.slice();
      path.splice(i, 4, first[i + 2], first[i + 3], first[i], first[i + 1]);
      const label = path.join(" ");
      if (orders.has(label)) continue;
      try {
        const state = replay(path).at(-1);
        if (state && positionKey(state.fen) === key) orders.set(label, path);
      } catch {
        /* A later turn can depend on the earlier one. */
      }
    }
  }
  return [...orders.values()];
}
export function findPosition(value: string) {
  try {
    const board = new Chess(value.trim());
    const opponent = board.turn() === "w" ? "b" : "w";
    if (!board.isAttacked(board.findPiece({ type: "k", color: opponent })[0], board.turn()))
      return board.fen();
  } catch {}
}
type Choice = {
  san: string;
  fen: string;
  at: string[];
  name?: AtlasLine;
  count: number;
  recent: number;
  older: number;
  prepared: string[];
  routes: Map<string, number>;
};
export function opponentSample(
  games: Game[],
  opponent: Color,
  index: Index,
  lookup: (fen: string) => AtlasLine | undefined,
  now: number,
) {
  const sample = [
    ...new Map(
      games
        .filter((g) => g.provider !== "demo" && g.fen === DEFAULT_POSITION && g.color === opponent)
        .map((g) => [g.id, g]),
    ).values(),
  ];
  const choices = new Map<string, Choice>(),
    model = new Map<string, string[]>();
  let recent = 0,
    older = 0;
  for (const game of sample) {
    const when = game.startedAt ?? game.date;
    const age = when && when <= now && game.confidence !== "conflict" ? (now - when) / 86400000 : undefined;
    if (age !== undefined) age <= 90 ? recent++ : older++;
    const seen = new Set<string>();
    for (const [i, m] of openingHistory(game).slice(0, 20).entries()) {
      if (m.color !== opponent) continue;
      const key = positionKey(m.before);
      if (seen.has(key)) continue;
      seen.add(key);
      const alternatives = model.get(key) ?? [];
      alternatives.push(m.san);
      model.set(key, alternatives);
      const id = `${key} ${m.san}`;
      const order = game.moves.slice(0, i + 1);
      const data = choices.get(id) ?? {
        san: m.san,
        fen: m.after,
        at: order,
        name: lookup(m.after),
        count: 0,
        recent: 0,
        older: 0,
        prepared: [...(index.get(positionKey(m.after)) ?? [])],
        routes: new Map<string, number>(),
      };
      data.count++;
      const name = order.join(" ");
      data.routes.set(name, (data.routes.get(name) ?? 0) + 1);
      if ((data.routes.get(name) ?? 0) > (data.routes.get(data.at.join(" ")) ?? 0)) data.at = order;
      if (age !== undefined) age <= 90 ? data.recent++ : data.older++;
      choices.set(id, data);
    }
  }
  const ranked = [...choices.values()].sort(
    (a, b) => b.count - a.count || a.at.length - b.at.length || a.san.localeCompare(b.san),
  );
  return { sample: sample.length, recent, older, ranked, model };
}
