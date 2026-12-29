import { once } from "node:events";
import { createServer } from "node:http";
import { expect, test } from "vitest";
import { createArchiveHandler } from "../server/vercel-archive.mjs";

test("hosted archive only forwards approved finished-game paths and strips client headers", async () => {
  const calls = [];
  const service = createServer(
    createArchiveHandler(async (url, opts) => {
      calls.push({ url, opts });
      if (url.endsWith("2026/11")) return new Response(null, { status: 429 });
      return Response.json({ archives: [] });
    }),
  );
  service.listen(0, "127.0.0.1");
  await once(service, "listening");
  try {
    const base = "http://127.0.0.1:" + service.address().port + "/api/archive?path=";
    const path = "/api/public/chess/pub/player/learner/games/archives";
    const get = (p, extra = {}) =>
      fetch(base + encodeURIComponent(p), { headers: { "x-tempofoil": "1", cookie: "ignored", ...extra } });
    expect((await get(path, { Origin: "https://invalid.example" })).status).toBe(403);
    expect((await get(path, { "x-tempofoil": "0" })).status).toBe(403);
    for (const invalid of [
      "https://example.org/",
      "/api/account",
      path + "?anything=1",
      path.replace("archives", "current"),
    ])
      expect((await get(invalid)).status).toBe(400);
    expect(calls).toHaveLength(0);
    expect(await (await get(path)).json()).toEqual({ archives: [] });
    expect(calls[0].url).toBe("https://api.chess.com/pub/player/learner/games/archives");
    expect(calls[0].opts.headers.cookie).toBeUndefined();
    const limited = await get(path.replace("archives", "2026/11"));
    expect(limited.status).toBe(429);
    expect(limited.headers.get("retry-after")).toBe("60");
    expect((await get(path)).status).toBe(429);
    expect(calls).toHaveLength(2);
  } finally {
    service.close();
  }
});

test("the archive relay revalidates with allowed validators, passes 304 and respects upstream cooldowns", async () => {
  const calls = [];
  const modified = "Tue, 01 Dec 2026 00:00:00 GMT";
  const cacheHeaders = {
    etag: 'W/"monthly-1"',
    "last-modified": modified,
    "cache-control": "public, max-age=90",
    age: "15",
  };
  const service = createServer(
    createArchiveHandler(async (_url, opts) => {
      calls.push(opts.headers);
      if (calls.length === 1) return Response.json({ games: [] }, { headers: cacheHeaders });
      if (calls.length === 2) return new Response(null, { status: 304, headers: cacheHeaders });
      return new Response(null, { status: 429, headers: { "retry-after": "240" } });
    }),
  );
  service.listen(0, "127.0.0.1");
  await once(service, "listening");
  try {
    const base =
      "http://127.0.0.1:" +
      service.address().port +
      "/api/archive?path=" +
      encodeURIComponent("/api/public/chess/pub/player/learner/games/2026/12");
    const get = (headers = {}) =>
      fetch(base, { headers: { "x-tempofoil": "1", authorization: "do-not-forward", ...headers } });
    const data = await get();
    expect(data.headers.get("cache-control")).toBe("private, max-age=75, must-revalidate");
    expect(data.headers.get("etag")).toBe(cacheHeaders.etag);
    expect(data.headers.get("last-modified")).toBe(modified);
    expect(await data.json()).toEqual({ games: [] });
    const hit = await get({ "if-none-match": cacheHeaders.etag, "if-modified-since": modified });
    expect(hit.status).toBe(304);
    expect(await hit.text()).toBe("");
    expect(calls[1]).toMatchObject({ "If-None-Match": cacheHeaders.etag, "If-Modified-Since": modified });
    expect(JSON.stringify(calls)).not.toContain("do-not-forward");
    const rate = await get({ "if-none-match": "*", "if-modified-since": "yesterday" });
    expect(rate.status).toBe(429);
    expect(calls[2]["If-None-Match"]).toBeUndefined();
    expect(calls[2]["If-Modified-Since"]).toBeUndefined();
    expect(rate.headers.get("retry-after")).toBe("240");
    expect(Number((await get()).headers.get("retry-after"))).toBeGreaterThan(60);
    expect(calls).toHaveLength(3);
  } finally {
    service.close();
  }
});
