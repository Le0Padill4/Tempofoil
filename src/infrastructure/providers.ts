import { z } from "zod";
import { type Game, gameSchema, normalizePlayer, normalizeGameUrl, providerIdentity } from "../domain/game";
import { GameIndex } from "../domain/game-identity";
import { archiveCache } from "./archive-cache";
import { type ImportResult, type parseOne, recordSkip } from "./import";

import { batchParser } from "../domain/pgn";
export type Sync = {
  provider: "chess.com" | "lichess";
  username: string;
  at: number;
  incomplete: boolean;
  limit: number;
  auto?: boolean;
  checkedAt?: number;
  retryAt?: number;
  historySince?: number;
};
type Options = {
  limit?: number;
  since?: number;
  known?: Game[];
  historySince?: number;
  signal?: AbortSignal;
  onProgress?: (count: number) => void;
};

// Sort before truncation. Historical archives can be unordered or overlap.
// Bad dates are kept for the normal validator and never displace eligible games.
function endSeconds(row: unknown) {
  const end = (row as { end_time?: unknown } | null)?.end_time;
  return typeof end === "number" && Number.isSafeInteger(end) && end > 0 ? end : 0;
}
function tie(row: unknown) {
  const g = row as { url?: unknown; pgn?: unknown } | null;
  return typeof g?.url === "string" ? g.url : typeof g?.pgn === "string" ? g.pgn : "";
}
const chessPlayer = z
  .object({
    username: z.string().max(128).optional(),
    rating: gameSchema.shape.whiteRating.catch(undefined),
    result: z.string().max(64).optional(),
    title: z.string().max(32).optional(),
  })
  .nullish()
  .catch(undefined);
const pct = z.number().min(0).max(100).optional().catch(undefined);
const chessRecord = z.object({
  rules: z.string(),
  end_time: z.number().int().positive(),
  start_time: z.int().positive().nullish().catch(undefined),
  rated: z.boolean().optional().catch(undefined),
  pgn: z.string(),
  url: z.string().max(2048).optional().catch(undefined),
  time_control: z.string().max(64).optional().catch(undefined),
  time_class: gameSchema.shape.timeClass.catch(undefined),
  eco: z.string().max(512).optional().catch(undefined),
  opening: gameSchema.shape.opening.catch(undefined),
  accuracies: z.object({ white: pct, black: pct }).optional().catch(undefined),
  white: chessPlayer,
  black: chessPlayer,
});
const lichessPlayer = z
  .object({
    rating: gameSchema.shape.whiteRating.catch(undefined),
    ratingDiff: gameSchema.shape.whiteRatingDiff.catch(undefined),
    user: z.object({ title: z.string().optional(), name: z.string().optional() }).optional().catch(undefined),
  })
  .optional()
  .catch(undefined);
const lichessRecord = z.object({
  players: z.object({ white: lichessPlayer, black: lichessPlayer }).optional().catch(undefined),
  id: z.string().regex(/^[a-zA-Z0-9]{8}$/),
  variant: z.string(),
  rated: z.boolean(),
  status: z.string(),
  pgn: z.string(),
  createdAt: z.number().int().positive(),
  lastMoveAt: z.number().int().positive().optional(),
  clocks: gameSchema.shape.clockCs.catch(undefined),
});

function parseRemote(record: unknown, name: string, platform: Sync["provider"], read: typeof parseOne): Game {
  if (platform === "chess.com") {
    const r = chessRecord.parse(record);
    if (r.rules !== "chess") throw Error("variant");
    const g = read(r.pgn.trim(), "w", name);
    for (const side of ["white", "black"] as const) {
      const user = r[side]?.username;
      if (user && normalizePlayer(user) !== normalizePlayer(g[side])) throw Error("malformed");
    }
    const url = [normalizeGameUrl(r.url), g.url].find((x) => x?.startsWith("https://www.chess.com/"));
    const providerId = providerIdentity(url);
    const accuracies =
      r.accuracies?.white !== undefined || r.accuracies?.black !== undefined ? r.accuracies : undefined;
    const slug = /^https:\/\/www\.chess\.com\/openings\/([a-zA-Z0-9_.-]{1,200})$/.exec(r.eco ?? "")?.[1];
    const completedAt = r.end_time * 1000;
    const startedAt = r.start_time ? r.start_time * 1000 : g.startedAt;
    return gameSchema.parse({
      ...g,
      provider: platform,
      id: providerId ?? g.id,
      url,
      providerId,
      accuracies,
      timeClass: r.time_class,
      whiteRating: g.whiteRating ?? r.white?.rating,
      blackRating: g.blackRating ?? r.black?.rating,
      bot: g.bot || r.white?.title === "BOT" || r.black?.title === "BOT" || undefined,
      eco: g.eco ?? gameSchema.shape.eco.safeParse(r.eco).data,
      opening: g.opening ?? r.opening ?? slug?.replaceAll("-", " "),
      termination: g.termination ?? [r.white?.result, r.black?.result].find((s) => s && s !== "win"),
      date: r.end_time * 1000,
      completedAt,
      startedAt,
      startSource: r.start_time ? "chess-start" : g.startSource,
      finishSource: "chess-end",
      confidence:
        g.confidence === "conflict" ||
        (g.startedAt && g.startedAt !== startedAt) ||
        (g.completedAt && g.completedAt !== completedAt) ||
        (startedAt && startedAt > completedAt)
          ? "conflict"
          : !startedAt
            ? "unknown"
            : r.start_time
              ? "provider"
              : "declared",
      rated: r.rated ?? g.rated,
      timeControl: r.time_control || g.timeControl,
    });
  }
  const r = lichessRecord.parse(record);
  if (r.variant !== "standard") throw Error("variant");
  if (
    ![
      "mate",
      "resign",
      "draw",
      "timeout",
      "outoftime",
      "stalemate",
      "cheat",
      "variantEnd",
      "unknownFinish",
    ].includes(r.status)
  )
    throw Error("unfinished");
  const g = read(r.pgn.trim(), "w", name);
  for (const side of ["white", "black"] as const) {
    const user = r.players?.[side]?.user?.name;
    if (user && normalizePlayer(user) !== normalizePlayer(g[side])) throw Error("malformed");
  }
  return gameSchema.parse({
    ...g,
    whiteRating: g.whiteRating ?? r.players?.white?.rating,
    blackRating: g.blackRating ?? r.players?.black?.rating,
    whiteRatingDiff: r.rated ? (r.players?.white?.ratingDiff ?? g.whiteRatingDiff) : undefined,
    blackRatingDiff: r.rated ? (r.players?.black?.ratingDiff ?? g.blackRatingDiff) : undefined,
    bot: r.players?.white?.user?.title === "BOT" || r.players?.black?.user?.title === "BOT" || g.bot,
    startedAt: r.createdAt,
    startSource: "lichess-created",
    lastMoveAt: r.lastMoveAt,
    clockCs: r.clocks?.length === g.moves.length ? r.clocks : undefined,
    confidence:
      g.confidence === "conflict" ||
      (g.startedAt && Math.floor(r.createdAt / 1000) !== g.startedAt / 1000) ||
      (r.lastMoveAt && r.lastMoveAt < r.createdAt) ||
      (g.completedAt && (r.lastMoveAt ?? r.createdAt) > g.completedAt)
        ? "conflict"
        : "provider",
    provider: platform,
    url: `https://lichess.org/${r.id}`,
    providerId: "lichess-" + r.id,
    date: r.lastMoveAt || r.createdAt,
    rated: r.rated,
  });
}

function sleep(ms: number, signal: AbortSignal) {
  signal.throwIfAborted();
  return new Promise<void>((resolve, reject) => {
    const cancel = () => {
      clearTimeout(timeout);
      reject(signal.reason);
    };
    const timeout = setTimeout(() => {
      signal.removeEventListener("abort", cancel);
      resolve();
    }, ms);
    signal.addEventListener("abort", cancel, { once: true });
  });
}

// Browser HTTP cache respects the providers' ETag and freshness policy.
// No service-worker storage of third-party account responses.
const maxBytes = 32 * 1024 * 1024;
async function readBody(response: Response, onLine?: (s: string) => void) {
  if (!response.body || Number(response.headers.get("content-length")) > maxBytes) throw Error("tooLarge");
  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let length = 0;
  let pending = "";
  try {
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      length += value.byteLength;
      if (length > maxBytes) throw Error("tooLarge");
      pending += decoder.decode(value, { stream: true });
      if (onLine) {
        const lines = pending.split("\n");
        pending = lines.pop() || "";
        for (const line of lines) if (line.trim()) onLine(line);
        if (pending.length > 512 * 1024) throw Error("tooLarge");
      }
    }
    pending += decoder.decode();
    if (onLine && pending.trim()) onLine(pending);
    return pending;
  } finally {
    await reader.cancel().catch(() => {});
  }
}

function cooldown(host: string) {
  try {
    return Number(localStorage.getItem(`tempofoil:pause:${host}`)) || 0;
  } catch {
    return 0;
  }
}

export function providerRetryAt(provider: Sync["provider"]) {
  return cooldown(provider === "chess.com" ? "api.chess.com" : "lichess.org");
}

function endpointFor(url: string) {
  const api = new URL(url);
  const host = api.host;
  const relay = typeof window !== "undefined" && import.meta.env.VITE_DIRECT_IMPORT !== "1";
  const path = relay
    ? `/api/public/${host === "lichess.org" ? "lichess" : "chess"}${api.pathname}${api.search}`
    : url;
  const hosted = relay && import.meta.env.VITE_DEVICE_DEMO === "1";
  const endpoint = hosted ? "/api/archive?path=" + encodeURIComponent(path) : path;
  return { host, relay, hosted, endpoint };
}

// The archive list is only needed to discover a new month. Within the
// current UTC month it is the monthly document's freshness that matters.
export function archiveRefreshAt(username: string, now: number) {
  const base = "https://api.chess.com/pub/player/" + normalizePlayer(username) + "/games/";
  const month = new Date(now).toISOString().slice(0, 7).replace("-", "/");
  const current = archiveCache(endpointFor(base + month).endpoint);
  if (current.body !== undefined) return current.freshUntil;
  const list = archiveCache(endpointFor(base + "archives").endpoint);
  if (!list.fresh || list.fresh.toLowerCase().includes(base + month)) return 0;
  return list.freshUntil;
}
async function request(url: string, signal: AbortSignal, onLine?: (s: string) => void) {
  const { host, relay, hosted, endpoint } = endpointFor(url);
  // Avoid triggering CORS preflights when an optional direct browser import
  // relies on the user agent's built-in HTTP cache.
  const cache = !onLine && (relay || typeof window === "undefined") ? archiveCache(endpoint) : undefined;
  const attempts = 3;
  for (let n = 0; n < attempts; n++) {
    signal.throwIfAborted();
    if (cache?.fresh !== undefined) return cache.fresh;
    if (cooldown(host) > Date.now()) throw Error("rate");
    try {
      const result = await fetch(endpoint, {
        signal: AbortSignal.any([signal, AbortSignal.timeout(45000)]),
        headers: {
          Accept: onLine ? "application/x-ndjson" : "application/json",
          ...cache?.headers,
          ...(relay ? { "X-Tempofoil": "1" } : {}),
          ...(typeof window === "undefined"
            ? { "User-Agent": "Tempofoil/0.1 (public archive integration test)" }
            : {}),
        },
        credentials: hosted ? "same-origin" : "omit",
        redirect: "error",
        referrerPolicy: "no-referrer",
      });
      if (result.status === 304 && cache?.body !== undefined) {
        cache.store(result, cache.body);
        return cache.body;
      }
      if (result.ok) {
        const body = await readBody(result, onLine);
        cache?.store(result, body);
        return body;
      }
      await result.body?.cancel();
      if (result.status === 429) {
        const retry = result.headers.get("retry-after") ?? "";
        const until = /^\d{1,10}$/.test(retry) ? Date.now() + Number(retry) * 1000 : Date.parse(retry) || 0;
        try {
          localStorage.setItem(`tempofoil:pause:${host}`, String(Math.max(until, Date.now() + 60000)));
        } catch {}
        throw Error("rate");
      }
      if (result.status === 413) throw Error("tooLarge");
      if (result.status === 404 || result.status === 410) throw Error("notFound");
      if (result.status < 500) throw Error("unavailable");
    } catch (e) {
      signal.throwIfAborted();
      if (e instanceof Error && ["rate", "tooLarge", "notFound", "unavailable"].includes(e.message)) throw e;
    }
    if (n + 1 < attempts) await sleep(600 * 2 ** n, signal);
  }
  throw Error("unavailable");
}

// The initial limit is the desired size of the historical sample. After
// linking it becomes a page budget for *changes*, never a cutoff on catch-up.
function reconcileSince(since: number, historySince = 0) {
  const month = new Date(since);
  const prior = Date.UTC(month.getUTCFullYear(), month.getUTCMonth() - 1, 1);
  // Retain the original history boundary even if page one added many more
  // games. Deriving it from a new oldest game mid-sync could drop late rows.
  return Math.max(prior, historySince);
}
async function fetchHistory(provider: Sync["provider"], name: string, options: Options) {
  const { signal = new AbortController().signal, onProgress } = options;
  const limit = Math.min(500, Math.max(1, Math.trunc(options.limit || 100)));
  const start = Math.max(0, Math.trunc(options.since || 0));
  const incremental = provider === "chess.com" && start > 0 && options.known !== undefined;
  const since = incremental ? reconcileSince(start, options.historySince) : start;
  const index = new GameIndex(options.known ?? []);
  const read = batchParser();
  const unchanged = new Set<string>();
  // Fetch one extra eligible record on incremental sync to avoid silently
  // advancing the cursor when a burst exceeds the requested window.
  const windowSize = since > 0 ? limit + 1 : limit;
  const report: ImportResult = { games: [], issues: [], skipped: 0, incomplete: false };
  const ids = new Set<string>();
  const importedAt = Date.now();
  const append = (record: unknown) => {
    signal.throwIfAborted();
    if (ids.size >= windowSize) return;
    try {
      const parsed = parseRemote(record, name, provider, read);
      if (parsed.date < since) return;
      const { game, changed } = index.put({ ...parsed, importedAt });
      if (ids.has(game.id)) {
        if (changed) report.games[report.games.findIndex((g) => g.id === game.id)] = game;
        return;
      }
      if (incremental && !changed) {
        unchanged.add(game.id);
        return;
      }
      unchanged.delete(game.id);
      ids.add(game.id);
      report.games.push(game);
      onProgress?.(report.games.length);
    } catch (e) {
      recordSkip(report, e);
    }
  };

  try {
    if (provider === "chess.com") {
      const base = `https://api.chess.com/pub/player/${name}/games/`;
      const { archives } = z
        .object({ archives: z.array(z.string()).max(600) })
        .parse(JSON.parse(await request(`${base}archives`, signal)));
      const dates = new Set<string>();
      for (const url of archives) {
        // Never follow a remote URL. Reconstruct only validated YYYY/MM paths.
        const month = url.slice(base.length);
        if (!url.toLowerCase().startsWith(base) || !/^20\d\d\/(0[1-9]|1[0-2])$/.test(month))
          throw Error("unavailable");
        const [y, m] = month.split("/").map(Number);
        if (Date.UTC(y, m, 1) > since) dates.add(month);
      }
      for (const month of [...dates].sort().reverse()) {
        const { games } = z
          .object({ games: z.array(z.unknown()) })
          .parse(JSON.parse(await request(base + month, signal)));
        games.sort((a, b) => endSeconds(a) - endSeconds(b) || tie(b).localeCompare(tie(a)));
        for (let i = games.length - 1; i >= 0 && ids.size < windowSize; i--) {
          const end = games[i] as { end_time?: number } | null;
          if (typeof end?.end_time === "number" && end.end_time * 1000 < since) continue;
          append(games[i]);
          if ((games.length - i) % 6 === 0) await sleep(0, signal);
        }
        if (ids.size >= windowSize) break;
      }
    } else {
      const query = new URLSearchParams({
        max: String(windowSize),
        finished: "true",
        ongoing: "false",
        pgnInJson: "true",
        moves: "true",
        clocks: "true",
        evals: "false",
        perfType: "ultraBullet,bullet,blitz,rapid,classical,correspondence",
      });
      if (since >= 1356998400070) query.set("since", String(since));
      await request(`https://lichess.org/api/games/user/${name}?${query}`, signal, (line) => {
        if (line.length > 512 * 1024) throw Error("tooLarge");
        try {
          append(JSON.parse(line));
        } catch (error) {
          recordSkip(report, error);
        }
      });
    }
  } catch (e) {
    signal.throwIfAborted();
    const code =
      e instanceof Error && ["notFound", "rate", "tooLarge"].includes(e.message) ? e.message : "unavailable";
    if (!report.games.length) throw Error(code);
    report.incomplete = true;
    report.issues.push(code);
  }
  signal.throwIfAborted();
  if (report.games.length > limit) {
    if (incremental) {
      report.more = true;
    } else recordSkip(report, Error("limit"));
    report.games.length = limit;
  }
  if (unchanged.size) report.unchanged = unchanged.size;
  report.games.sort((a, b) => b.date - a.date || a.id.localeCompare(b.id));
  return report;
}

// Serial access across same-origin tabs where available, per-instance otherwise.
const active = new Set<string>();
export async function importGames(
  provider: Sync["provider"],
  username: string,
  options: Options = {},
): Promise<ImportResult> {
  const name = username.trim().toLowerCase();
  if (!["chess.com", "lichess"].includes(provider) || !/^[a-z0-9_-]{2,32}$/.test(name))
    throw Error("username");
  if (active.has(provider)) throw Error("busy");
  active.add(provider);
  try {
    if (typeof navigator !== "undefined" && navigator.locks)
      return await navigator.locks.request(`tempofoil:${provider}`, { ifAvailable: true }, (lock) => {
        if (!lock) throw Error("busy");
        return fetchHistory(provider, name, options);
      });
    return await fetchHistory(provider, name, options);
  } finally {
    active.delete(provider);
  }
}
