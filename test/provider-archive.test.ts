import { pullFinished } from "../src/application/provider-sync";
import type { Profile } from "../src/application/profile";
import { afterEach, expect, it, vi } from "vitest";
import { initial, migrate } from "../src/application/profile";
import { normalizeGameUrl, withoutPlayer, type Game, forProfile } from "../src/domain/game";
import { postMoveSeconds } from "../src/domain/pgn";
import { importGames, providerRetryAt } from "../src/infrastructure/providers";
import { mergeGames, parseOne } from "../src/infrastructure/import";

const month = Date.UTC(2026, 0, 1);
const base = "https://api.chess.com/pub/player/nora/games/";
const pgn = '[White "Nora"]\n[Black "Rui"]\n[Result "1-0"]\n\n1. e4 e5 1-0';
const row = (id: number, time = month + 30000) => ({
  pgn,
  rules: "chess",
  url: "https://www.chess.com/game/live/" + id,
  end_time: time / 1000,
  time_class: "rapid",
  time_control: "600+5",
  rated: true,
});
function history(games: unknown[], previous?: unknown[]) {
  const months = previous ? [base + "2025/12", base + "2026/01"] : [base + "2026/01"];
  const fetcher = vi.fn(async (url: string) =>
    Response.json(
      url === base + "archives" ? { archives: months } : { games: url.endsWith("01") ? games : previous },
    ),
  );
  vi.stubGlobal("fetch", fetcher);
  return fetcher;
}
const fetchPage = (known: Game[], since = month, limit = 100) =>
  importGames("chess.com", "nora", { known, since, limit });
function roundTrip(games: Game[]) {
  return migrate(JSON.parse(JSON.stringify({ ...initial("es"), games }))).games;
}

afterEach(() => {
  vi.unstubAllGlobals();
  vi.useRealTimers();
});

it("resumes 105 unseen games across a restart using the same cursor, including equal timestamps", async () => {
  const records = Array.from({ length: 105 }, (_, i) => row(i));
  history(records);
  const initial = await importGames("chess.com", "nora", { limit: 100, known: [] });
  expect(initial.games).toHaveLength(100);
  expect(initial.more).toBeUndefined();
  const first = await fetchPage([]);
  expect(first.games).toHaveLength(100);
  expect(first).toMatchObject({ more: true, incomplete: false });
  records.reverse();
  const stored = roundTrip(first.games);
  const next = await fetchPage(stored);
  expect(next.games).toHaveLength(5);
  expect(next).toMatchObject({ unchanged: 100, incomplete: false });
  expect(next.more).toBeUndefined();
  const all = roundTrip(mergeGames(stored, next.games));
  expect(new Set(all.map((g) => g.id)).size).toBe(105);
  expect(all.map((g) => g.id)).toEqual(all.map((g) => g.id).sort((a, b) => a.localeCompare(b)));
  expect(await fetchPage(all)).toMatchObject({ games: [], unchanged: 105, incomplete: false });
});

it("reconciles a delayed UTC previous-month publication and enrichment after saving a local annotated PGN", async () => {
  const local = parseOne(
    pgn
      .replace("[Result", '[Link "https://chess.com/live/game/23/?tab=analysis#board"]\n[Result')
      .replace("e4", "e4 {My private note}"),
    "b",
  );
  const past: unknown[] = [];
  const fetcher = history([row(24)], past);
  const first = await fetchPage([local], month + 5 * 86400000);
  expect(first.games).toHaveLength(1);
  const known = mergeGames([local], first.games);
  const pgnClocks = pgn.replace("e4", "e4 {[%clk 0:09:57]}");
  const remote = {
    ...row(23, month - 60000),
    pgn: pgnClocks,
    white: { rating: 1188 },
    black: { rating: 1200 },
    eco: "https://www.chess.com/openings/Kings-Pawn",
    accuracies: { white: 88.89, black: 101 },
  };
  past.push(remote);
  const second = await fetchPage(known, month + 5 * 86400000);
  expect(fetcher.mock.calls.map(([url]) => url)).toContain(base + "2025/12");
  expect(second.games).toHaveLength(1);
  const merged = roundTrip(mergeGames(known, second.games));
  const game = merged.find((g) => g.id === local.id);
  expect(game).toMatchObject({
    pgn: local.pgn,
    sourcePgn: pgnClocks,
    providerId: "chess-live-23",
    provider: "chess.com",
    color: "w",
    timeClass: "rapid",
    timeControl: "600+5",
    rated: true,
    whiteRating: 1188,
    blackRating: 1200,
    opening: "Kings Pawn",
    accuracies: { white: 88.89 },
  });
  expect(game?.accuracies?.black).toBeUndefined();
  if (!game) throw Error("missing");
  expect(postMoveSeconds(game)).toEqual([597, null]);
  remote.accuracies.black = 0;
  const enriched = await fetchPage(merged, month + 5 * 86400000);
  expect(enriched.games[0]).toMatchObject({ id: local.id, accuracies: { white: 88.89, black: 0 } });
  const completed = roundTrip(mergeGames(merged, enriched.games));
  expect(await fetchPage(completed, month + 5 * 86400000)).toMatchObject({ games: [], unchanged: 2 });
  const detached = roundTrip(withoutPlayer(completed, { provider: "chess.com", username: "nora" }));
  expect(detached).toHaveLength(1);
  expect(detached[0]).toMatchObject({ provider: "pgn", color: "b", id: local.id, pgn: local.pgn });
  expect(detached[0].accuracies).toBeUndefined();
});

it("matches only a unique replay and reliable timestamp, retaining distinct canonical games", async () => {
  const local = parseOne(
    pgn.replace("[Result", '[UTCDate "2026.01.01"]\n[UTCTime "00:00:01"]\n[Result'),
    "b",
  );
  const dated = { ...row(23), start_time: month / 1000 + 1 };
  history([dated]);
  const result = await fetchPage([local]);
  expect(result.games[0].id).toBe(local.id);
  const records = await fetchPage([]);
  const provider = records.games[0];
  const ordinary = parseOne(pgn, "b");
  expect(mergeGames([provider], [ordinary])).toHaveLength(2);
  const other = { ...dated, url: row(24).url };
  history([dated, other]);
  const both = await fetchPage([]);
  expect(both.games).toHaveLength(2);
  expect(mergeGames(both.games, [local])).toHaveLength(3);
  const latter = roundTrip(mergeGames([provider], [local]));
  expect(latter).toHaveLength(1);
  expect(latter[0].id).toBe(provider.id);
  expect(forProfile(latter[0], { provider: "chess.com", username: "nora" }).provider).toBe("chess.com");
  expect(roundTrip(withoutPlayer(latter, { provider: "chess.com", username: "nora" }))[0].id).toBe(
    provider.id,
  );
});

it("keeps metadata optional, validates usernames, enforces game URL allowlist, and rejects live PGNs", async () => {
  history([
    {
      ...row(1),
      pgn: pgn.replace("[Result", '[BlackTitle "BOT"]\n[ECO "C20"]\n[Termination "White won"]\n[Result'),
      accuracies: { white: "98", black: -1 },
      white: { rating: -3 },
      time_class: "invalid",
    },
    { ...row(2), white: { username: "Alice" } },
    { ...row(3), pgn: pgn.replace("1-0", "*") },
  ]);
  const page = await fetchPage([]);
  expect(page.games).toHaveLength(1);
  expect(page.games[0]).toMatchObject({ bot: true, eco: "C20", termination: "White won" });
  expect(page.games[0].accuracies).toBeUndefined();
  expect(page.games[0].whiteRating).toBeUndefined();
  expect(page.games[0].timeClass).toBeUndefined();
  expect(page.issues).toEqual(["malformed", "unfinished"]);
  expect(normalizeGameUrl("https://chess.com@evil.example/game/live/1")).toBeUndefined();
  expect(normalizeGameUrl("https://www.chess.com/analysis/game/daily/42/analysis?ref=foo")).toBe(
    "https://www.chess.com/game/daily/42",
  );
});

it("uses a fresh response, revalidates stale content, and never fabricates data after a 304 without a body", async () => {
  vi.useFakeTimers();
  const headers = {
    "cache-control": "private, max-age=120",
    etag: '"a"',
    "last-modified": new Date(month).toUTCString(),
  };
  const get = vi
    .fn()
    .mockResolvedValueOnce(Response.json({ archives: [] }, { headers }))
    .mockResolvedValueOnce(new Response(null, { status: 304, headers }))
    .mockResolvedValueOnce(new Response(null, { status: 304, headers }));
  vi.stubGlobal("fetch", get);
  const reload = () => importGames("chess.com", "cachecheck");
  expect((await reload()).games).toEqual([]);
  await reload();
  expect(get).toHaveBeenCalledTimes(1);
  await vi.advanceTimersByTimeAsync(120001);
  expect((await reload()).games).toEqual([]);
  expect(get.mock.calls[1][1].headers).toMatchObject({
    "If-None-Match": '"a"',
    "If-Modified-Since": headers["last-modified"],
  });
  await expect(importGames("chess.com", "cachecheck2")).rejects.toThrow("unavailable");
});

it("respects HTTP-date Retry-After and no-store", async () => {
  vi.useFakeTimers();
  vi.setSystemTime(month);
  const local = new Map();
  vi.stubGlobal("localStorage", { getItem: local.get.bind(local), setItem: local.set.bind(local) });
  const get = vi
    .fn()
    .mockResolvedValueOnce(
      Response.json({ archives: [] }, { headers: { "cache-control": "no-store,max-age=60", etag: '"a"' } }),
    )
    .mockResolvedValueOnce(
      new Response(null, { status: 429, headers: { "Retry-After": new Date(month + 120000).toUTCString() } }),
    );
  vi.stubGlobal("fetch", get);
  await importGames("chess.com", "nostore");
  await expect(importGames("chess.com", "nostore")).rejects.toThrow("rate");
  expect(get.mock.calls[1][1].headers["If-None-Match"]).toBeUndefined();
  expect(providerRetryAt("chess.com")).toBe(month + 120000);
  await vi.advanceTimersByTimeAsync(61000);
  await expect(importGames("chess.com", "nostore")).rejects.toThrow("rate");
  expect(get).toHaveBeenCalledTimes(2);
});

it("keeps the initial history sample separate from multi-page catch-up in the previous UTC month", async () => {
  const late = Array.from({ length: 105 }, (_, i) => row(i, month - (i + 1) * 1000));
  history([], late);
  const page = (known: Game[]) =>
    importGames("chess.com", "nora", {
      since: month + 5 * 86400000,
      historySince: month - 103000,
      limit: 100,
      known,
    });
  const first = await page([]);
  expect(first.more).toBe(true);
  expect(first.games).toHaveLength(100);
  const second = await page(roundTrip(first.games));
  expect(second.more).toBeUndefined();
  expect(second.games.map((g) => g.id)).toEqual(["chess-live-100", "chess-live-101", "chess-live-102"]);
});

it("commits the cursor only with the last durable page and resumes after a storage failure", async () => {
  const rows = Array.from({ length: 105 }, (_, i) => row(5200 + i));
  history(rows);
  const requested = { provider: "chess.com" as const, username: "nora", auto: true, limit: 100 };
  const date = month + 2 * 86400000;
  let saved: Profile = { ...initial("es"), sync: { ...requested, at: date, incomplete: false } };
  const received: number[] = [];
  let fail = true;
  const run = () =>
    pullFinished(requested, {
      read: () => saved,
      merge: mergeGames,
      signal: new AbortController().signal,
      now: () => date + 90000,
      fetch: async (since, known) => {
        received.push(since);
        return fetchPage(known, since);
      },
      write: async (before, next) => {
        expect(before).toBe(saved);
        if (fail && next.games.length === 105) throw Error("storage");
        migrate(JSON.parse(JSON.stringify(next)));
        saved = next;
      },
    });
  await expect(run()).rejects.toThrow("storage");
  expect(saved.games).toHaveLength(100);
  expect(saved.sync).toMatchObject({ at: date, incomplete: true });
  saved = migrate(JSON.parse(JSON.stringify(saved)));
  fail = false;
  expect(await run()).toMatchObject({ added: 5, incomplete: false });
  expect(received).toEqual([month, month, month]);
  expect(saved.sync).toMatchObject({ at: date + 90000, incomplete: false });
  expect(saved.games).toHaveLength(105);
  expect(saved.batch?.ids).toHaveLength(100);
  expect(await run()).toMatchObject({ added: 0, updated: 0 });
  expect(saved.games).toHaveLength(105);
});

it("only imports explicit rating deltas, independently of the result and later ratings", async () => {
  const local = parseOne(
    pgn.replace("[Result", '[WhiteRatingDiff "+7"]\n[BlackRatingDiff "?"]\n[Result'),
    "b",
  );
  expect(local.whiteRatingDiff).toBe(7);
  expect(local.blackRatingDiff).toBeUndefined();
  const game = {
    pgn,
    id: "abcd1234",
    rated: true,
    status: "resign",
    createdAt: month,
    variant: "standard",
    players: { white: { rating: 1234, ratingDiff: 8 }, black: { rating: 1250, ratingDiff: -8 } },
  };
  vi.stubGlobal("fetch", async () => new Response(JSON.stringify(game) + "\n"));
  const result = await importGames("lichess", "nora", { limit: 1 });
  expect(roundTrip(result.games)[0]).toMatchObject({
    whiteRating: 1234,
    blackRating: 1250,
    whiteRatingDiff: 8,
    blackRatingDiff: -8,
  });
});
