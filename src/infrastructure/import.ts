import type { Game } from "../domain/game";
import { parseOne, batchParser } from "../domain/pgn";
export { parseOne };
export type ImportResult = {
  games: Game[];
  skipped: number;
  incomplete: boolean;
  issues: string[];
};

const maxBytes = 5 * 1024 * 1024;
const maxGames = 500;

export function recordSkip(report: ImportResult, error: unknown) {
  const allowed = ["unfinished", "malformed", "variant", "tooLarge", "username", "limit"];
  const issue = error instanceof Error && allowed.includes(error.message) ? error.message : "malformed";
  if (!report.issues.includes(issue)) report.issues.push(issue);
  report.skipped++;
  if (issue === "tooLarge" || issue === "malformed" || issue === "limit") report.incomplete = true;
}

export function parsePgn(text: string, color: "w" | "b" = "w", username?: string): ImportResult {
  if (text.length > maxBytes || new TextEncoder().encode(text).length > maxBytes) throw Error("tooLarge");
  const report: ImportResult = { games: [], issues: [], skipped: 0, incomplete: false };
  const read = batchParser();
  const chunks = text
    .trim()
    .split(/\r?\n(?=[ \t]*\[Event\s+")|\r?\n[ \t]*\r?\n(?=[ \t]*\[(?:White|Site|Date|Result)\s+")/i);
  for (const [i, part] of chunks.entries()) {
    if (i >= maxGames) {
      recordSkip(report, Error("limit"));
      report.skipped += chunks.length - i - 1;
      break;
    }
    try {
      report.games.push(read(part.trim(), color, username?.trim()));
    } catch (e) {
      recordSkip(report, e);
    }
  }
  report.games = mergeGames([], report.games);
  return report;
}

export function mergeGames(existing: Game[], incoming: Game[]): Game[] {
  const byId = new Map(existing.map((g) => [g.id, g]));
  for (const game of incoming) {
    const stored = byId.get(game.id);
    if (stored && !stored.completedAt && game.completedAt && stored.provider === game.provider)
      byId.set(game.id, { ...stored, completedAt: game.completedAt });
    if (!stored || (stored.provider === "pgn" && game.provider !== "pgn")) byId.set(game.id, game);
  }
  return [...byId.values()].sort((a, b) => b.date - a.date || a.id.localeCompare(b.id));
}
