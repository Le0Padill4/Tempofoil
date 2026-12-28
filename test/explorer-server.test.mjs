import { DEFAULT_POSITION } from "chess.js";
import { expect, test, vi } from "vitest";
import { explorer } from "../server/explorer.mjs";

const req = { method: "GET", headers: { "x-tempofoil": "1", "sec-fetch-site": "same-origin" } };
const path = (extra) =>
  new URL(`http://localhost/api/explorer?fen=${encodeURIComponent(DEFAULT_POSITION)}${extra}`);
const data = {
  white: 1,
  draws: 0,
  black: 0,
  moves: [{ white: 1, draws: 0, black: 0, san: "e4", uci: "e2e4" }],
};
test("server limits responses to anonymous aggregates and sends credentials exclusively to the official host", async () => {
  const fetcher = vi.fn(async () => Response.json({ ...data, topGames: [{ white: "example" }] }));
  const aggregate = explorer(fetcher, "fixture");
  const url = path("&speeds=blitz&ratings=1200&since=2026-02");
  expect(await aggregate(req, url)).toEqual(data);
  expect(await aggregate(req, url)).toEqual(data);
  expect(fetcher).toHaveBeenCalledTimes(1);
  expect(fetcher).toHaveBeenCalledWith(
    expect.stringMatching(/^https:\/\/explorer\.lichess\.org\/lichess\?.*topGames=0&recentGames=0/),
    expect.objectContaining({
      redirect: "error",
      headers: expect.objectContaining({ Authorization: "Bearer fixture" }),
    }),
  );
  await aggregate(req, url, "personal");
  expect(fetcher).toHaveBeenCalledTimes(2);
  expect(JSON.stringify(await aggregate(req, url, "another"))).not.toContain("example");
});
test("validation blocks unsupported hosts, headers, invalid filters and dates before any network access", async () => {
  const fetcher = vi.fn();
  const aggregate = explorer(fetcher, "fixture");
  for (const item of [
    "&url=https://example.org",
    "&since=2012-13",
    "&speeds=unknown",
    "&since=2026-02&until=2025-01",
    "&ratings=0&ratings=1000",
    "&ratings=1111",
  ]) {
    await expect(aggregate(req, path(item))).rejects.toThrow("invalid");
  }
  await expect(aggregate({ ...req, headers: { "sec-fetch-site": "cross-site" } }, path(""))).rejects.toThrow(
    "invalid",
  );
  await expect(explorer(fetcher, "")(req, path(""))).rejects.toThrow("notConfigured");
  expect(fetcher).not.toHaveBeenCalled();
});
test("engine-independent responses must contain legal moves and respect rate limits", async () => {
  const fetcher = vi
    .fn()
    .mockResolvedValueOnce(Response.json({ ...data, moves: [{ ...data.moves[0], san: "Qh5" }] }))
    .mockResolvedValueOnce(new Response("", { status: 429 }));
  const query = explorer(fetcher, "fixture");
  await expect(query(req, path(""))).rejects.toThrow("unavailable");
  await expect(query(req, path(""))).rejects.toThrow("rate");
  await expect(query(req, path(""))).rejects.toThrow("rate");
  expect(fetcher).toHaveBeenCalledTimes(2);
});
test("legal castling is normalized from Lichess king-to-rook UCI on either side only", async () => {
  const inspect = (side, rights, moves, white = "R3K2R") => {
    const url = path("");
    url.searchParams.set("fen", `r3k2r/8/8/8/8/8/8/${white} ${side} ${rights} - 0 1`);
    const body = {
      ...data,
      white: moves.length,
      moves: moves.map(([uci, san]) => ({ ...data.moves[0], uci, san })),
    };
    return explorer(async () => Response.json(body), "fixture")(req, url);
  };
  await expect(inspect("w", "KQkq", [["e1h1", "O-O"]], "R3K3")).rejects.toThrow("unavailable");
  for (const [side, rank] of [
    ["w", "1"],
    ["b", "8"],
  ]) {
    const short = `e${rank}h${rank}`,
      long = `e${rank}a${rank}`;
    const result = await inspect(side, "KQkq", [
      [short, "O-O"],
      [long, "O-O-O"],
    ]);
    expect(result.moves.map((m) => m.uci)).toEqual([`e${rank}g${rank}`, `e${rank}c${rank}`]);
    await expect(inspect(side, "-", [[short, "O-O"]])).rejects.toThrow("unavailable");
    await expect(inspect(side, "KQkq", [[short, "O-O-O"]])).rejects.toThrow("unavailable");
    await expect(
      inspect(side, "KQkq", [
        [short, "O-O"],
        [`e${rank}g${rank}`, "O-O"],
      ]),
    ).rejects.toThrow("unavailable");
  }
});
