import { z } from "zod";
import { type Game, gameSchema } from "../domain/game";
import { type ImportResult, mergeGames, parseOne, recordSkip } from "./import";

export type Sync = {
  provider: "chess.com" | "lichess";
  username: string;
  at: number;
  incomplete: boolean;
  limit: number;
};
type Options = {
  limit?: number;
  since?: number;
  signal?: AbortSignal;
  onProgress?: (count: number) => void;
};

// Sort before truncation. Historical archives can be unordered or overlap.
// Bad dates are kept for the normal validator and never displace eligible games.
function endSeconds(row: unknown) {
  const end = (row as { end_time?: unknown } | null)?.end_time;
  return typeof end === "number" && Number.isSafeInteger(end) && end > 0 ? end : 0;
}
const chessRecord = z.object({
  rules: z.string(),
  end_time: z.number().int().positive(),
  start_time: z.int().positive().nullish().catch(undefined),
  rated: z.boolean().optional(),
  pgn: z.string(),
  url: gameSchema.shape.url,
  time_control: z.string().max(64).optional(),
});
const lichessRecord = z.object({
  id: z.string().regex(/^[a-zA-Z0-9]{8}$/),
  variant: z.string(),
  rated: z.boolean(),
  status: z.string(),
  pgn: z.string(),
  createdAt: z.number().int().positive(),
  lastMoveAt: z.number().int().positive().optional(),
  clocks: gameSchema.shape.clockCs.catch(undefined),
});

function parseRemote(record: unknown, name: string, platform: Sync["provider"]): Game {
  if (platform === "chess.com") {
    const r = chessRecord.parse(record);
    if (r.rules !== "chess") throw Error("variant");
    const g = parseOne(r.pgn.trim(), "w", name);
    const completedAt = r.end_time * 1000;
    const startedAt = r.start_time ? r.start_time * 1000 : g.startedAt;
    return gameSchema.parse({
      ...g,
      provider: platform,
      url: r.url,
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
      rated: r.rated,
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
  const g = parseOne(r.pgn.trim(), "w", name);
  return gameSchema.parse({
    ...g,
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

async function request(url: string, signal: AbortSignal, onLine?: (s: string) => void) {
  const api = new URL(url);
  const host = api.host;
  const relay = typeof window !== "undefined" && import.meta.env.VITE_DIRECT_IMPORT !== "1";
  const path = relay
    ? `/api/public/${host === "lichess.org" ? "lichess" : "chess"}${api.pathname}${api.search}`
    : url;
  const hosted = relay && import.meta.env.VITE_DEVICE_DEMO === "1";
  const endpoint = hosted ? "/api/archive?path=" + encodeURIComponent(path) : path;
  const attempts = 3;
  for (let n = 0; n < attempts; n++) {
    signal.throwIfAborted();
    if (cooldown(host) > Date.now()) throw Error("rate");
    try {
      const result = await fetch(endpoint, {
        signal: AbortSignal.any([signal, AbortSignal.timeout(45000)]),
        headers: {
          Accept: onLine ? "application/x-ndjson" : "application/json",
          ...(relay ? { "X-Tempofoil": "1" } : {}),
          ...(typeof window === "undefined"
            ? { "User-Agent": "Tempofoil/0.1 (public archive integration test)" }
            : {}),
        },
        credentials: hosted ? "same-origin" : "omit",
        redirect: "error",
        referrerPolicy: "no-referrer",
      });
      if (result.ok) return await readBody(result, onLine);
      await result.body?.cancel();
      if (result.status === 429) {
        const seconds = Number(result.headers.get("retry-after")) || 60;
        try {
          localStorage.setItem(`tempofoil:pause:${host}`, String(Date.now() + Math.max(seconds, 60) * 1000));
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

async function fetchHistory(provider: Sync["provider"], name: string, options: Options) {
  const { signal = new AbortController().signal, onProgress } = options;
  const limit = Math.min(500, Math.max(1, Math.trunc(options.limit || 100)));
  const since = Math.max(0, Math.trunc(options.since || 0));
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
      const game = parseRemote(record, name, provider);
      if (game.date < since || ids.has(game.id)) return;
      ids.add(game.id);
      report.games.push({ ...game, importedAt });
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
        games.sort((a, b) => endSeconds(a) - endSeconds(b));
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
    recordSkip(report, Error("limit"));
    report.games.length = limit;
  }
  report.games = mergeGames([], report.games);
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
