import { z } from "zod";
const instant = z.int().positive().max(8640000000000000);
const percentage = z.number().min(0).max(100);
const accuracy = z.object({ white: percentage.optional(), black: percentage.optional() });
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
  accuracies: accuracy.optional(),
  timeClass: z.enum(["bullet", "blitz", "rapid", "daily"]).optional(),
  providerId: z
    .string()
    .regex(/^(?:chess-(?:live|daily)-[a-zA-Z0-9-]{1,64}|lichess-[a-zA-Z0-9]{8})$/)
    .optional(),
  eco: z
    .string()
    .regex(/^[A-E]\d{2}$/)
    .optional(),
  opening: z.string().min(1).max(200).optional(),
  termination: z.string().min(1).max(200).optional(),
  bot: z.boolean().optional(),
  // A matching personal PGN may already contain private notes. Never replace
  // that score sheet to acquire the archive's original clocks.
  sourcePgn: z.string().max(131072).optional(),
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
  whiteRatingDiff: z.int().min(-9999).max(9999).optional(),
  blackRatingDiff: z.int().min(-9999).max(9999).optional(),
  whiteRating: z.number().int().min(0).max(9999).optional(),
  blackRating: z.number().int().min(0).max(9999).optional(),
  result: z.enum(["1-0", "0-1", "1/2-1/2"]),
  fen: z.string().min(1).max(128),
  moves: z.array(z.string().min(1).max(16)).min(1).max(1000),
  pgn: z.string().max(131072),
  // Only manual PGN choices opt in. Earlier libraries follow the active
  // public account, preserving their original profile-switch behaviour.
  localSide: z.enum(["w", "b"]).optional(),
  // A study setting for PGNs missing TimeControl, never provider metadata.
  ratingPace: z.enum(["bullet", "blitz", "rapid", "classical"]).optional(),
  // Additional views only. RC1's top-level fields remain the active view.
  perspectives: z.array(perspectiveSchema).max(5).optional(),
});

export type Game = z.infer<typeof gameSchema>;
export type Provider = Game["provider"];
type View = z.infer<typeof perspectiveSchema>;
// Only emit a new URL from recognized components. Ignore tracking query,
// fragment, locale-independent aliases and the legacy order of path segments.
export function normalizeGameUrl(input: unknown): string | undefined {
  if (typeof input !== "string" || input.length > 2048) return;
  const clean = input.trim().split(/[?#]/, 1)[0];
  const chess =
    /^https?:\/\/(?:www\.)?chess\.com\/(?:analysis\/)?(?:game\/(live|daily)|(live|daily)\/game)\/([a-zA-Z0-9-]{1,64})(?:\/analysis)?\/?$/i.exec(
      clean,
    );
  if (chess) return "https://www.chess.com/game/" + (chess[1] || chess[2]).toLowerCase() + "/" + chess[3];
  const lichess =
    /^https?:\/\/(?:www\.)?lichess\.org\/(?:game\/)?([a-zA-Z0-9]{8})(?:\/(?:white|black))?\/?$/i.exec(clean);
  if (lichess) return "https://lichess.org/" + lichess[1];
}
export function providerIdentity(input?: string) {
  const url = normalizeGameUrl(input);
  return url?.startsWith("https://www.chess.com/")
    ? "chess-" + url.slice("https://www.chess.com/game/".length).replace("/", "-")
    : url
      ? "lichess-" + url.slice(-8)
      : undefined;
}
export function validGameId(g: Game, legacyId: string) {
  return g.id === legacyId || [g, ...(g.perspectives ?? [])].some((v) => g.id === providerIdentity(v.url));
}
type Actor = { provider: Provider; username: string };
const key = (v: View) => v.provider + "/" + v.color;
export const normalizePlayer = (name: string) => name.trim().toLowerCase();
export function identifyColor(white: string, black: string, username: string) {
  const name = normalizePlayer(username);
  if (!name || name === "?") return;
  const w = normalizePlayer(white) === name;
  const b = normalizePlayer(black) === name;
  if (w !== b) return w ? ("w" as const) : ("b" as const);
}
export const player = (g: Game, side = g.color) => normalizePlayer(side === "w" ? g.white : g.black);
function matches(g: Game, v: View, sync: Actor) {
  return v.provider === sync.provider && player(g, v.color) === normalizePlayer(sync.username);
}
export function activeFor(g: Game, sync: Actor | undefined) {
  return g.provider === "pgn" || (g.provider !== "demo" && (!sync || matches(g, g, sync)));
}
export function perspective(g: Game, sync?: Actor): View | undefined {
  const match = (v: View) => (sync ? matches(g, v, sync) : v.provider === "pgn");
  return match(g) ? g : g.perspectives?.find(match);
}
export function hasPerspective(g: Game, sync?: Actor) {
  return !!perspective(g, sync);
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
    accuracies,
    timeClass,
    providerId,
    eco,
    opening,
    termination,
    bot,
    sourcePgn,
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
    accuracies,
    timeClass,
    providerId,
    eco,
    opening,
    termination,
    bot,
    sourcePgn,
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
  if (!sync || !g.perspectives?.length) return g;
  if (g.localSide && g.localSide !== identifyColor(g.white, g.black, sync.username)) {
    if (g.provider === "pgn" && g.color === g.localSide) return g;
    const local = g.perspectives.find((v) => v.provider === "pgn" && v.color === g.localSide);
    if (local) return activate(g, local, [view(g), ...g.perspectives.filter((v) => v !== local)]);
  }
  if (matches(g, g, sync)) return g;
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
  const entry = view(incoming);
  if (!strict && incoming.pgn !== stored.pgn) entry.sourcePgn ??= incoming.pgn;
  if (entry.provider === "pgn" && !entry.url && stored.id === providerIdentity(stored.url)) {
    // Keep the stable reference even after detaching the provider perspective.
    entry.url = stored.url;
    entry.providerId = stored.id;
  }
  for (const item of [
    view(stored),
    ...(stored.perspectives ?? []),
    ...(incoming.perspectives ?? []),
    entry,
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
      providerId: prior.providerId ?? item.providerId,
      sourcePgn: prior.sourcePgn ?? item.sourcePgn,
      rated: prior.rated ?? item.rated,
      timeControl: prior.timeControl === "?" ? item.timeControl : prior.timeControl,
      timeClass: prior.timeClass ?? item.timeClass,
      eco: prior.eco ?? item.eco,
      opening: prior.opening ?? item.opening,
      termination: prior.termination ?? item.termination,
      bot: prior.bot ?? item.bot,
      accuracies: item.accuracies
        ? {
            white: item.accuracies.white ?? prior.accuracies?.white,
            black: item.accuracies.black ?? prior.accuracies?.black,
          }
        : prior.accuracies,
    });
  }
  const localSide = incoming.localSide ?? stored.localSide;
  const active =
    localSide && incoming.color !== localSide
      ? (views.get("pgn/" + localSide) ?? views.get(key(incoming)))
      : views.get(key(incoming));
  if (!active) throw Error("missing perspective");
  views.delete(key(active));
  return activate(
    {
      ...stored,
      localSide,
      whiteRatingDiff: stored.whiteRatingDiff ?? incoming.whiteRatingDiff,
      blackRatingDiff: stored.blackRatingDiff ?? incoming.blackRatingDiff,
      whiteRating: stored.whiteRating ?? incoming.whiteRating,
      blackRating: stored.blackRating ?? incoming.blackRating,
    },
    active,
    [...views.values()],
  );
}
export function validViews(g: Game) {
  const views = [g, ...(g.perspectives ?? [])];
  return (
    (!g.localSide || views.some((v) => v.provider === "pgn" && v.color === g.localSide)) &&
    new Set(views.map(key)).size === views.length &&
    views.every(
      (v) =>
        (views.length === 1 || v.provider !== "demo") &&
        (!v.providerId || v.providerId === providerIdentity(v.url)) &&
        (!v.accuracies || v.provider === "chess.com") &&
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
