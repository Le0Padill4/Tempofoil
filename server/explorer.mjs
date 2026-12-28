import { Chess } from "chess.js";
import { z } from "zod";
import { AccountError } from "./http-error.mjs";

const month = z.string().regex(/^(?:19[5-9]\d|20\d\d)-(0[1-9]|1[0-2])$/);
const input = z
  .object({
    fen: z
      .string()
      .min(15)
      .max(110)
      .regex(/^[1-8PRNBQKprnbqk/]+ [wb] (?:-|K?Q?k?q?) (?:-|[a-h][36]) \d+ \d+$/),
    ratings: z.enum(["0", "1000", "1200", "1400", "1600", "1800", "2000", "2200", "2500"]).optional(),
    speeds: z.enum(["bullet", "blitz", "rapid", "classical", "correspondence"]).optional(),
    since: month.optional(),
    until: month.optional(),
  })
  .strict();
const count = z.int().nonnegative().max(1e12);
const totals = z.object({ white: count, draws: count, black: count });
const response = totals.extend({
  moves: z.array(totals.extend({ san: z.string().min(2).max(12), uci: z.string().min(4).max(5) })).max(32),
});
const fail = (status, code) => {
  throw new AccountError(status, code);
};
async function read(res) {
  if (!res.body) fail(502, "unavailable");
  const limit = 65536;
  const body = [];
  let size = 0;
  for await (const chunk of res.body) {
    size += chunk.length;
    if (size > limit) fail(502, "unavailable");
    body.push(chunk);
  }
  return response.parse(JSON.parse(Buffer.concat(body).toString("utf8")));
}

// Only the authenticated server sends a bearer token. Do not forward headers,
// interpolate hosts or expose an upstream PGN, account, player list or game ID.
export function explorer(fetcher = fetch, operator = process.env.LICHESS_EXPLORER_TOKEN) {
  let pause = 0,
    busy = false,
    windowStart = 0,
    requests = 0;
  const cache = new Map();
  return async (req, url, sessionToken) => {
    if (
      req.method !== "GET" ||
      req.headers["x-tempofoil"] !== "1" ||
      (req.headers["sec-fetch-site"] && req.headers["sec-fetch-site"] !== "same-origin")
    )
      fail(403, "invalid");
    const token = sessionToken || operator;
    if (!token) fail(503, "notConfigured");
    const params = Object.fromEntries(url.searchParams);
    const parsed = input.safeParse(params);
    if (
      !parsed.success ||
      url.searchParams.size !== Object.keys(params).length ||
      (params.since && params.until && params.since > params.until)
    )
      fail(400, "invalid");
    let board;
    try {
      board = new Chess(params.fen);
      const inactive = board.turn() === "w" ? "b" : "w";
      const king = board.findPiece({ type: "k", color: inactive })[0];
      if (board.isAttacked(king, board.turn())) fail(400, "invalid");
    } catch {
      fail(400, "invalid");
    }
    const query = new URLSearchParams({
      ...parsed.data,
      fen: board.fen(),
      variant: "standard",
      topGames: "0",
      recentGames: "0",
      moves: "16",
    });
    const key = query.toString();
    const now = Date.now();
    if (now - windowStart >= 60000) {
      requests = 0;
      windowStart = now;
    }
    if (++requests > 30 || now < pause) fail(429, "rate");
    // Only anonymous counts are cacheable. Session credentials never share a cache entry.
    const existing = !sessionToken && cache.get(key);
    if (existing && existing.until > now) return existing.data;
    if (busy) fail(503, "busy");
    busy = true;
    try {
      const result = await fetcher(`https://explorer.lichess.org/lichess?${key}`, {
        method: "GET",
        redirect: "error",
        credentials: "omit",
        referrerPolicy: "no-referrer",
        headers: {
          Authorization: `Bearer ${token}`,
          Accept: "application/json",
          "User-Agent": "Tempofoil/1.3 (opening statistics)",
        },
        signal: AbortSignal.timeout(12000),
      });
      if (!result.ok) {
        await result.body?.cancel();
        if (result.status === 429) {
          const wait = Number(result.headers.get("retry-after"));
          pause = Date.now() + Math.max(60, Number.isFinite(wait) ? wait : 60) * 1000;
          fail(429, "rate");
        }
        if ([401, 403].includes(result.status)) fail(401, "unauthorized");
        fail(502, "unavailable");
      }
      const data = await read(result);
      // Lichess may encode castling as a king move to the rook's square.
      // Accept that alias only for an actual legal castle from this position.
      const valid = new Map();
      for (const move of board.moves({ verbose: true })) {
        if (move.isKingsideCastle() || move.isQueensideCastle()) {
          const rank = move.color === "w" ? "1" : "8";
          const corner = (move.isKingsideCastle() ? "h" : "a") + rank;
          const rook = board.get(corner);
          if (move.from !== `e${rank}` || rook?.type !== "r" || rook.color !== move.color) continue;
          valid.set(move.from + corner, move);
        }
        valid.set(move.lan, move);
      }
      for (const entry of data.moves) {
        const move = valid.get(entry.uci);
        if (!move || move.san !== entry.san) fail(502, "unavailable");
        entry.uci = move.lan;
      }
      if (
        new Set(data.moves.map((m) => m.uci)).size !== data.moves.length ||
        ["white", "draws", "black"].some((k) => data.moves.reduce((sum, m) => sum + m[k], 0) > data[k])
      )
        fail(502, "unavailable");
      if (!sessionToken) {
        if (cache.size >= 64) cache.delete(cache.keys().next().value);
        cache.set(key, { data, until: now + 300000 });
      }
      return data;
    } catch (e) {
      if (e instanceof AccountError) throw e;
      fail(502, "unavailable");
    } finally {
      busy = false;
    }
  };
}
