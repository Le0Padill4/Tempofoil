import { supportedError, uniqueReports, recurringErrorKey, evidencePolicy } from "./evidence";
import type { Game } from "./game";
import type { Report } from "./learning";

export function aggregate(rows: Report[]) {
  let wins = 0,
    draws = 0,
    covered = 0,
    total = 0;
  for (const row of rows) {
    const { game } = row;
    if (game.result === "1/2-1/2") draws++;
    else if ((game.result === "1-0") === (game.color === "w")) wins++;
    covered += row.covered;
    total += row.total;
  }
  return {
    wins,
    draws,
    losses: rows.length - wins - draws,
    covered,
    total,
    score: rows.length ? Math.round(((wins + draws * 0.5) / rows.length) * 100) : null,
    coverage: total ? Math.round((100 * covered) / total) : null,
  };
}

export function groups(rows: Report[], key: (r: Report) => string) {
  const map = new Map<string, Report[]>();
  for (const row of rows) {
    const id = key(row);
    const members = map.get(id);
    if (members) members.push(row);
    else map.set(id, [row]);
  }
  return [...map].sort((a, b) => b[1].length - a[1].length || a[0].localeCompare(b[0]));
}

// Count each game once for each signal. Position plus played SAN matters:
// two different deviations from the same position are not the same habit.
export function repeatedFirst(rows: Report[], mode: "error" | "departure") {
  const first = uniqueReports(rows).flatMap((row) => {
    const error = row.errors.find((e) => e.phase === "opening" && supportedError(row, e));
    const q = mode === "departure" ? row.departure : error;
    if (!q || q.ply === undefined) return [];
    const ply = q.ply - (mode === "error" ? 1 : 0);
    const move = row.game.moves[ply];
    return move ? [{ row, move, ply, key: recurringErrorKey({ fen: q.fen, san: move }) }] : [];
  });
  const counts = new Map<string, number>();
  for (const point of first) counts.set(point.key, (counts.get(point.key) || 0) + 1);
  return first
    .map((p) => ({ ...p, count: counts.get(p.key) || 0 }))
    .filter((p) => p.count >= evidencePolicy.recurringGames)
    .sort((a, b) => b.count - a.count || a.ply - b.ply || b.row.game.date - a.row.game.date)[0];
}

export function monthly(rows: Report[]) {
  return groups(
    rows.filter((r) => r.game.date > 0),
    (r) => new Date(r.game.date).toISOString().slice(0, 7),
  )
    .sort((a, b) => b[0].localeCompare(a[0]))
    .slice(0, 6)
    .map(([period, series]) => ({ period, size: series.length, ...aggregate(series) }));
}

export const initialFilters = { limit: 100, from: "", to: "", color: "", rated: "", time: "", source: "" };
export type Filters = typeof initialFilters;

export function controlGroup(tc: string) {
  if (/^\d+\/\d+/.test(tc)) return "daily";
  if (!/^\d+(\+\d+)?$/.test(tc)) return "?";
  const [base, increment = 0] = tc.split("+").map(Number);
  const seconds = base + 40 * increment;
  return seconds < 180 ? "bullet" : seconds < 600 ? "blitz" : seconds < 1800 ? "rapid" : "classical";
}

// Keep provider cursors stable. PGN games may have started days before
// completion. Prefer a known, consistent finish for sample prioritization.
export function sampleTime(game: Game) {
  return game.confidence !== "conflict" &&
    game.completedAt &&
    (!game.startedAt || game.startedAt <= game.completedAt)
    ? game.completedAt
    : game.date;
}

export function filter(games: Game[], f: Filters): Game[] {
  const start = f.from ? Date.parse(`${f.from}T00:00:00Z`) : 0;
  const end = f.to ? Date.parse(`${f.to}T23:59:59.999Z`) : Infinity;
  return games
    .filter((g) => {
      if ((f.from || f.to) && (!g.date || g.date < start || g.date > end)) return false;
      if (f.color && g.color !== f.color) return false;
      if (f.rated && g.rated !== (f.rated === "rated")) return false;
      if (f.time && controlGroup(g.timeControl) !== f.time) return false;
      return !f.source || g.provider === f.source;
    })
    .sort((a, b) => sampleTime(b) - sampleTime(a))
    .slice(0, f.limit || games.length);
}
