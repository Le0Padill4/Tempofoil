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
