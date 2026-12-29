import { z } from "zod";
const instant = z.int().positive().max(8640000000000000);
const perspectiveSchema = z.object({
  provider: z.enum(["pgn", "chess.com", "lichess", "demo"]),
  color: z.enum(["w", "b"]),
  // date remains the provider's sort cursor. Never infer a start from that cursor.
  date: z.number().int().min(0).max(8640000000000000),
  importedAt: instant.optional(),
  startedAt: instant.optional(),
  completedAt: instant.optional(),
  startSource: z.enum(["pgn-utc", "pgn-offset", "chess-start", "lichess-created"]).optional(),
  finishSource: z.enum(["pgn-utc", "pgn-offset", "chess-end"]).optional(),
  confidence: z.enum(["unknown", "declared", "provider", "conflict"]).optional(),
  // Lichess reports the instant of the last move separately from the result.
  lastMoveAt: instant.optional(),
  // Post-move centiseconds sent by Lichess. Keep them with the provider view.
  clockCs: z.array(z.int().min(0).max(8640000)).max(1000).optional(),
  rated: z.boolean().optional(),
  timeControl: z.string().min(1).max(64),
  url: z
    .string()
    .regex(
      /^https:\/\/(?:www\.chess\.com\/game\/(?:live|daily)\/[a-zA-Z0-9-]{1,64}|lichess\.org\/(?:game\/)?[a-zA-Z0-9]{8})$/,
    )
    .optional(),
});
export const gameSchema = perspectiveSchema.extend({
  id: z.string().regex(/^[A-Za-z0-9_:-]{1,128}$/),
  white: z.string().min(1).max(128),
  black: z.string().min(1).max(128),
  whiteRating: z.number().int().min(0).max(9999).optional(),
  blackRating: z.number().int().min(0).max(9999).optional(),
  result: z.enum(["1-0", "0-1", "1/2-1/2"]),
  fen: z.string().min(1).max(128),
  moves: z.array(z.string().min(1).max(16)).min(1).max(1000),
  pgn: z.string().max(131072),
  // Additional views only. RC1's top-level fields remain the active view.
  perspectives: z.array(perspectiveSchema).max(5).optional(),
});

export type Game = z.infer<typeof gameSchema>;
export type Provider = Game["provider"];
type View = z.infer<typeof perspectiveSchema>;
type Actor = { provider: Provider; username: string };
const key = (v: View) => v.provider + "/" + v.color;
export const player = (g: Game, side = g.color) => (side === "w" ? g.white : g.black).toLowerCase();
function matches(g: Game, v: View, sync: Actor) {
  return v.provider === sync.provider && player(g, v.color) === sync.username.toLowerCase();
}
export function activeFor(g: Game, sync: Actor | undefined) {
  return g.provider === "pgn" || (g.provider !== "demo" && (!sync || matches(g, g, sync)));
}
export function hasPerspective(g: Game, sync?: Actor) {
  const match = (v: View) => (sync ? matches(g, v, sync) : v.provider === "pgn");
  return match(g) || !!g.perspectives?.some(match);
}
function view(g: View): View {
  const {
    provider,
    color,
    date,
    importedAt,
    startedAt,
    completedAt,
    startSource,
    finishSource,
    confidence,
    lastMoveAt,
    clockCs,
    rated,
    timeControl,
    url,
  } = g;
  return {
    provider,
    color,
    date,
    importedAt,
    startedAt,
    completedAt,
    startSource,
    finishSource,
    confidence,
    lastMoveAt,
    clockCs,
    rated,
    timeControl,
    url,
  };
}
function activate(g: Game, active: View, others: View[]) {
  // Clear optional metadata when selecting a serialized view with omitted properties.
  const next = { ...g, ...view(active), perspectives: others.length ? others : undefined };
  return next;
}
export function forProfile(g: Game, sync?: Actor) {
  if (!sync || !g.perspectives?.length || matches(g, g, sync)) return g;
  const target =
    g.perspectives.find((v) => matches(g, v, sync)) ??
    (g.provider === "pgn" ? undefined : g.perspectives.find((v) => v.provider === "pgn"));
  if (!target) return g;
  return activate(g, target, [view(g), ...g.perspectives.filter((v) => v !== target)]);
}
export function combineGame(stored: Game, incoming: Game, strict = false): Game {
  if (stored === incoming) return stored;
  if (
    stored.id !== incoming.id ||
    stored.fen !== incoming.fen ||
    stored.result !== incoming.result ||
    stored.moves.join(" ") !== incoming.moves.join(" ") ||
    player(stored, "w") !== player(incoming, "w") ||
    player(stored, "b") !== player(incoming, "b") ||
    (stored.provider === "demo") !== (incoming.provider === "demo")
  )
    throw Error("diverged");
  if (strict && stored.pgn !== incoming.pgn) throw Error("diverged");
  const views = new Map<string, View>();
  for (const item of [
    view(stored),
    ...(stored.perspectives ?? []),
    ...(incoming.perspectives ?? []),
    view(incoming),
  ]) {
    const prior = views.get(key(item));
    if (!prior) {
      views.set(key(item), item);
      continue;
    }
    const conflict = !!(
      (prior.startedAt && item.startedAt && prior.startedAt !== item.startedAt) ||
      (prior.completedAt && item.completedAt && prior.completedAt !== item.completedAt)
    );
    if (strict && conflict) throw Error("diverged");
    const importedAt =
      prior.importedAt && item.importedAt
        ? Math.min(prior.importedAt, item.importedAt)
        : (prior.importedAt ?? item.importedAt);
    views.set(key(item), {
      ...prior,
      importedAt,
      startedAt: prior.startedAt ?? item.startedAt,
      completedAt: prior.completedAt ?? item.completedAt,
      startSource: prior.startSource ?? item.startSource,
      finishSource: prior.finishSource ?? item.finishSource,
      confidence:
        conflict || prior.confidence === "conflict" || item.confidence === "conflict"
          ? "conflict"
          : prior.startedAt
            ? prior.confidence
            : item.confidence,
      lastMoveAt: prior.lastMoveAt ?? item.lastMoveAt,
      clockCs: prior.clockCs ?? item.clockCs,
      url: prior.url ?? item.url,
    });
  }
  const active = views.get(key(incoming));
  if (!active) throw Error("missing perspective");
  views.delete(key(incoming));
  return activate(stored, active, [...views.values()]);
}
export function validViews(g: Game) {
  const views = [g, ...(g.perspectives ?? [])];
  return (
    new Set(views.map(key)).size === views.length &&
    views.every(
      (v) =>
        (views.length === 1 || v.provider !== "demo") &&
        (v.lastMoveAt === undefined || v.provider === "lichess") &&
        (v.clockCs === undefined || (v.provider === "lichess" && v.clockCs.length === g.moves.length)) &&
        (v.startSource !== "chess-start" || v.provider === "chess.com") &&
        (v.startSource !== "lichess-created" || v.provider === "lichess") &&
        (v.finishSource !== "chess-end" || v.provider === "chess.com"),
    )
  );
}

// Detach only the selected provider view. A local PGN or the other player's
// independently imported view still owns the canonical score sheet.
export function withoutPlayer(games: Game[], target: Actor) {
  return games.flatMap((g) => {
    const views = [view(g), ...(g.perspectives ?? [])];
    const keep = views.filter((v) => !matches(g, v, target));
    return keep.length === views.length ? [g] : keep.length ? [activate(g, keep[0], keep.slice(1))] : [];
  });
}
