import { afterEach, it, expect, vi } from "vitest";
import { importGames } from "../src/infrastructure/providers";

const base = "https://api.chess.com/pub/player/learner/games/";
const pgn = '[Black "Learner"]\n[White "Sparring"]\n[Result "1-0"]\n\n1. e4 e5 1-0';
const game = { pgn, rules: "chess", end_time: Date.UTC(2025, 11, 31) / 1000, rated: true };
const months = { archives: [`${base}2025/12`, `${base}2026/01`] };
const next = { ...game, pgn: pgn.replace("e4 e5", "d4 d5"), end_time: Date.UTC(2026, 0, 2) / 1000 };
const json = (value: unknown) => Response.json(value);

afterEach(() => {
  vi.unstubAllGlobals();
  vi.useRealTimers();
});
it("requests newest month first, excludes variants and ongoing games, merges archive boundaries", async () => {
  const http = vi
    .fn()
    .mockResolvedValueOnce(json(months))
    .mockResolvedValueOnce(
      json({ games: [next, { ...game, rules: "chess960" }, { ...game, pgn: "1.e4 *" }] }),
    )
    .mockResolvedValueOnce(json({ games: [game, game] }));
  vi.stubGlobal("fetch", http);
  const report = await importGames("chess.com", "Learner", { limit: 2 });
  expect(http.mock.calls.map((call) => call[0])).toEqual([
    `${base}archives`,
    `${base}2026/01`,
    `${base}2025/12`,
  ]);
  expect(report.games.map((g) => g.date)).toEqual([next.end_time * 1000, game.end_time * 1000]);
  expect(report.games[0]).toMatchObject({ provider: "chess.com", color: "b", rated: true });
  expect(report.skipped).toBe(2);
});
it("respects the incremental time cursor and shows a partial failure", async () => {
  const http = vi
    .fn()
    .mockResolvedValueOnce(json(months))
    .mockResolvedValueOnce(json({ games: [next] }));
  vi.stubGlobal("fetch", http);
  const report = await importGames("chess.com", "Learner", { since: Date.UTC(2026, 0, 1) });
  expect(report.games.length).toBe(1);
  expect(http).toHaveBeenCalledTimes(2);
  http
    .mockResolvedValueOnce(json(months))
    .mockResolvedValueOnce(json({ games: [next] }))
    .mockResolvedValueOnce(new Response(null, { status: 429 }));
  expect(await importGames("chess.com", "Learner")).toMatchObject({ incomplete: true, issues: ["rate"] });
});
it("rejects invalid names and never navigates to an injected endpoint", async () => {
  const http = vi.fn().mockResolvedValueOnce(json({ archives: ["https://example.com/2026/01"] }));
  vi.stubGlobal("fetch", http);
  await expect(importGames("chess.com", "../test")).rejects.toThrow("username");
  await expect(importGames("chess.com", "Learner")).rejects.toThrow("unavailable");
  expect(http).toHaveBeenCalledTimes(1);
  expect(http.mock.calls[0][1]).toMatchObject({ redirect: "error", credentials: "omit" });
});
it("streams split UTF-8 records, rejects live status, duplicates, variants, malformed NDJSON", async () => {
  const record = {
    pgn: pgn.replace("Sparring", "Éric"),
    id: "abcd1234",
    rated: false,
    status: "resign",
    createdAt: 1700000000000,
    variant: "standard",
  };
  const payload = `${[record, record, { ...record, status: "started" }, { ...record, variant: "horde" }]
    .map((g) => JSON.stringify(g))
    .join("\n")}\n{bad-json}`;
  const bytes = new TextEncoder().encode(payload);
  const stream = new ReadableStream({
    start(c) {
      for (const b of bytes) c.enqueue(new Uint8Array([b]));
      c.close();
    },
  });
  const http = vi.fn().mockResolvedValueOnce(new Response(stream));
  vi.stubGlobal("fetch", http);
  const report = await importGames("lichess", "learner", { since: 1650000000000, limit: 20 });
  expect(report.games.length).toBe(1);
  expect(report.games[0]).toMatchObject({ color: "b", white: "Éric", rated: false });
  expect(report.skipped).toBe(3);
  expect(report.incomplete).toBe(true);
  expect(http.mock.calls[0][0]).toContain("ongoing=false");
  expect(http.mock.calls[0][0]).toContain("since=1650000000000");
});
it("rate limit pauses further attempts for at least a minute", async () => {
  vi.useFakeTimers();
  const local = new Map();
  vi.stubGlobal("localStorage", { getItem: local.get.bind(local), setItem: local.set.bind(local) });
  const http = vi
    .fn()
    .mockResolvedValueOnce(new Response(null, { status: 429 }))
    .mockResolvedValueOnce(new Response(null, { status: 404 }));
  vi.stubGlobal("fetch", http);
  await expect(importGames("lichess", "learner")).rejects.toThrow("rate");
  await vi.advanceTimersByTimeAsync(59000);
  await expect(importGames("lichess", "learner")).rejects.toThrow("rate");
  expect(http).toHaveBeenCalledTimes(1);
  await vi.advanceTimersByTimeAsync(1001);
  await expect(importGames("lichess", "learner")).rejects.toThrow("notFound");
});
it("retries transient errors serially, prevents concurrency and permits cancellation", async () => {
  vi.useFakeTimers();
  const http = vi
    .fn()
    .mockResolvedValueOnce(new Response(null, { status: 503 }))
    .mockResolvedValueOnce(json({ archives: [] }));
  vi.stubGlobal("fetch", http);
  const first = importGames("chess.com", "learner");
  await expect(importGames("chess.com", "learner")).rejects.toThrow("busy");
  await vi.advanceTimersByTimeAsync(600);
  expect((await first).games).toHaveLength(0);
  expect(http).toHaveBeenCalledTimes(2);
  const ctl = new AbortController();
  http.mockResolvedValueOnce(new Response(null, { status: 502 }));
  const cancelled = importGames("chess.com", "learner", { signal: ctl.signal });
  await vi.advanceTimersByTimeAsync(1);
  ctl.abort();
  await expect(cancelled).rejects.toMatchObject({ name: "AbortError" });
});
it("warns about incremental overflow instead of advancing past unseen records", async () => {
  const http = vi
    .fn()
    .mockResolvedValueOnce(json(months))
    .mockResolvedValueOnce(json({ games: [next] }))
    .mockResolvedValueOnce(json({ games: [game] }));
  vi.stubGlobal("fetch", http);
  const since = Date.UTC(2025, 11, 1);
  const report = await importGames("chess.com", "Learner", { limit: 1, since });
  expect(report.games).toHaveLength(1);
  expect(report.games[0].date).toBe(next.end_time * 1000);
  expect(report).toMatchObject({ incomplete: true, issues: ["limit"] });
  const records = [next, game].map((item, i) =>
    JSON.stringify({
      id: `abcdefg${i}`,
      rated: true,
      variant: "standard",
      status: "resign",
      pgn: item.pgn,
      createdAt: item.end_time * 1000,
    }),
  );
  http.mockResolvedValueOnce(new Response(records.join("\n")));
  expect(await importGames("lichess", "Learner", { limit: 1, since })).toMatchObject({
    incomplete: true,
    issues: ["limit"],
  });
});
