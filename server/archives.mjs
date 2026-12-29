import { Readable, Transform } from "node:stream";
import { pipeline } from "node:stream/promises";
import { AccountError } from "./http-error.mjs";

const cap = 32 * 1024 * 1024;
const publicSpeeds = "ultraBullet,bullet,blitz,rapid,classical,correspondence";

// This endpoint only constructs documented public archives. Never fetch a
// caller-provided URL, forward a client header, or request unfinished games.
export function target(path, query) {
  const chess =
    /^\/api\/public\/chess\/pub\/player\/([a-z0-9_-]{2,32})\/games\/(archives|20\d\d\/(?:0[1-9]|1[0-2]))$/.exec(
      path,
    );
  if (chess && !query.size) {
    return {
      url: `https://api.chess.com/pub/player/${chess[1]}/games/${chess[2]}`,
      type: "application/json",
    };
  }
  const lichess = /^\/api\/public\/lichess\/api\/games\/user\/([a-z0-9_-]{2,32})$/.exec(path);
  const max = query.get("max");
  const since = query.get("since");
  if (!lichess || !max || !/^\d{1,3}$/.test(max) || +max < 1 || +max > 501)
    throw new AccountError(400, "invalid");
  if (since !== null && (!/^\d{13}$/.test(since) || +since < 1356998400070))
    throw new AccountError(400, "invalid");
  const params = new URLSearchParams({
    max,
    finished: "true",
    ongoing: "false",
    pgnInJson: "true",
    moves: "true",
    // Older installations still send false. No value other than these two is accepted.
    clocks: query.get("clocks") === "true" ? "true" : "false",
    evals: "false",
    perfType: publicSpeeds,
  });
  if (since) params.set("since", since);
  if (query.size !== params.size || [...query].some(([key, value]) => params.get(key) !== value))
    throw new AccountError(400, "invalid");
  return { url: `https://lichess.org/api/games/user/${lichess[1]}?${params}`, type: "application/x-ndjson" };
}

export function archives(fetcher = fetch) {
  const channels = new Map();
  return async (req, res, url) => {
    if (
      req.method !== "GET" ||
      req.headers["x-tempofoil"] !== "1" ||
      (req.headers["sec-fetch-site"] && req.headers["sec-fetch-site"] !== "same-origin")
    )
      throw new AccountError(403, "invalid");
    const dest = target(url.pathname, url.searchParams);
    const host = new URL(dest.url).host;
    const state = channels.get(host) || { until: 0, busy: false, count: 0, reset: 0 };
    channels.set(host, state);
    if (state.reset < Date.now()) {
      state.count = 0;
      state.reset = Date.now() + 60000;
    }
    if (state.until > Date.now() || ++state.count > 60) throw new AccountError(429, "rate");
    if (state.busy) throw new AccountError(503, "busy");
    state.busy = true;
    const controller = new AbortController();
    res.once("close", () => {
      if (!res.writableEnded) controller.abort();
    });
    try {
      const upstream = await fetcher(dest.url, {
        credentials: "omit",
        redirect: "error",
        headers: {
          Accept: dest.type,
          "User-Agent": "Tempofoil/0.1 (independent chess study; public archives)",
        },
        signal: AbortSignal.any([controller.signal, AbortSignal.timeout(42000)]),
      });
      if (!upstream.ok || !upstream.body) {
        await upstream.body?.cancel();
        if (upstream.status === 429) {
          state.until = Date.now() + 1000 * Math.max(60, Number(upstream.headers.get("retry-after")) || 60);
          throw new AccountError(429, "rate");
        }
        if ([404, 410].includes(upstream.status)) throw new AccountError(404, "notFound");
        throw new AccountError(upstream.status >= 500 ? 502 : 403, "unavailable");
      }
      if (Number(upstream.headers.get("content-length")) > cap) {
        await upstream.body.cancel();
        throw new AccountError(413, "tooLarge");
      }
      let length = 0;
      const bounded = new Transform({
        transform(chunk, _encoding, done) {
          length += chunk.length;
          if (length > cap) done(new Error("tooLarge"));
          else done(null, chunk);
        },
      });
      res.writeHead(200, { "Content-Type": dest.type, "Cache-Control": "private, max-age=60" });
      await pipeline(Readable.fromWeb(upstream.body), bounded, res);
    } catch (err) {
      if (err instanceof AccountError) throw err;
      throw new AccountError(502, "unavailable");
    } finally {
      state.busy = false;
    }
  };
}
