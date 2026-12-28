import type { AtlasLine } from "../domain/eco";

// A broad family can contain several unrelated openings. Keep the named
// system when it exists, ignoring only the more specific comma suffixes.
const broadFamilies = new Set([
  "Queen's Pawn Game",
  "King's Pawn Game",
  "Indian Defense",
  "Zukertort Opening",
  "Van Geet Opening",
  "Formation",
]);

export function whiteVariations(line: AtlasLine, siblings: readonly AtlasLine[], limit = 3) {
  return nextVariations(line, siblings, 0, limit);
}
export function nextVariations(
  line: AtlasLine,
  siblings: readonly AtlasLine[],
  side: 0 | 1,
  limit = 3,
): AtlasLine[] {
  if (!(limit >= 1) || !line.moves.length) return [];
  const narrow = broadFamilies.has(line.family) && line.name !== line.family;
  const subject = line.name.split(",")[0];
  // Breadth is only a tie-breaker for well-documented alternatives, not
  // an estimate of how frequently a move is played.
  const breadth = new Map<string, number>();
  const options = [];
  const sequences = new Set<string>();
  for (const other of siblings) {
    if (other.id === line.id || other.family !== line.family || other.warnings.some(Boolean)) continue;
    if (narrow && other.name.split(",")[0] !== subject) continue;
    let fork = 0;
    while (fork < other.moves.length && other.moves[fork] === line.moves[fork]) fork++;
    // A final opponent move alone would not add a playable decision.
    const decision = fork + Number(fork % 2 !== side);
    if (!fork || !other.moves[decision]) continue;
    if (broadFamilies.has(line.family) && !narrow && fork < line.moves.length) continue;
    const key = other.moves.join(" ");
    if (sequences.has(key)) continue;
    sequences.add(key);
    const choice = fork + ":" + other.moves[fork];
    breadth.set(choice, (breadth.get(choice) ?? 0) + 1);
    options.push({
      other,
      fork,
      choice,
      reply: Number(fork % 2 !== side),
      response: Number(other.moves[decision] === other.recommendations[decision]?.[1]),
    });
  }
  options.sort(
    (a, b) =>
      b.reply - a.reply ||
      b.fork - a.fork ||
      (breadth.get(b.choice) ?? 0) - (breadth.get(a.choice) ?? 0) ||
      b.response - a.response ||
      a.other.moves.length - b.other.moves.length ||
      a.other.id.localeCompare(b.other.id),
  );
  const forks = new Set<string>();
  const endpoints = new Set([line.keys.at(-1)]);
  const result: AtlasLine[] = [];
  for (const { other, choice } of options) {
    const end = other.keys.at(-1);
    if (forks.has(choice) || endpoints.has(end)) continue;
    result.push(other);
    forks.add(choice);
    endpoints.add(end);
    if (result.length >= Math.floor(limit)) break;
  }
  return result;
}
