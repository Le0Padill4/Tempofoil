import { afterEach, describe, expect, it, vi } from "vitest";
import { initial, migrate } from "../src/application/profile";
import { mergeQueue, nextAnalysis, queueFor } from "../src/application/batch";
import { mergeLibrary } from "../src/application/learner";
import { pullFinished } from "../src/application/provider-sync";
import { chooseSeats } from "../src/application/pgn-seats";
import { arrived, expectFinished, nextCheck } from "../src/application/post-game";
import { identifyColor, type Game } from "../src/domain/game";
import { parseOne, parsePgn, mergeImport, mergeGames } from "../src/infrastructure/import";
import { archiveRefreshAt, importGames } from "../src/infrastructure/providers";

const now = Date.UTC(2026, 8, 10, 20);
const sync = { username: "nube", provider: "chess.com" as const, limit: 100, at: now, incomplete: false };
const link = (id: number) => "https://www.chess.com/game/live/" + id;
function pgn(id: number, white = "Sol", black = "NuBe") {
  return `[Event "Fixture"]\n[White "${white}"]\n[Black "${black}"]\n[Link "${link(id)}"]\n\n1.e4 {nota} e5 0-1`;
}
function remote(id: number): Game {
  const game = parseOne(pgn(id).replace(" {nota}", ""), "w", "nube");
  return { ...game, id: "chess-live-" + id, provider: "chess.com", date: now + id, completedAt: now + id };
}
afterEach(() => {
  vi.unstubAllGlobals();
  vi.useRealTimers();
});
describe("per-game identity", () => {
  it("requires an unambiguous, normalized match and never infers ownership from a missing header", () => {
    expect(identifyColor(" NuBE ", "Sol", "nUbE ")).toBe("w");
    expect(identifyColor("Sol", " NuBe  ", " Nube")).toBe("b");
    for (const [white, black] of [
      ["Nube", "Nube "],
      ["?", "?"],
      ["Sol", "Luna"],
    ]) {
      expect(identifyColor(white, black, "nube")).toBeUndefined();
      expect(() => parseOne(pgn(100, white, black), "w", "nube")).toThrow("username");
    }
    expect(() => parseOne("1.e4 e5 0-1", "w", "?")).toThrow("username");
  });
  it("keeps the collection pending until all ambiguous games have an explicit side", () => {
    const { games } = parsePgn(
      [pgn(1), pgn(2, " NUBE ", "Sol"), pgn(3, "Sol", "Río"), pgn(1), pgn(4, "Nube", "Nube")].join("\n\n"),
    );
    const unresolved = chooseSeats(games, "auto", " nUbE ");
    expect(unresolved.ready).toEqual([]);
    expect(unresolved.missing).toHaveLength(2);
    const choices = Object.fromEntries(
      unresolved.missing.map((g) => [g.id, g.white === "Sol" ? "b" : "w"] as const),
    );
    const { ready } = chooseSeats(games, "auto", "nube", choices);
    expect(ready).toHaveLength(4);
    expect(ready.find((g) => g.url === link(1))?.color).toBe("b");
    expect(ready.find((g) => g.url === link(2))?.color).toBe("w");
    expect(ready.find((g) => g.url === link(3))?.color).toBe("b");
    expect(ready.find((g) => g.url === link(4))?.color).toBe("w");
  });
  it("retains a manual perspective distinct from the provider's, without attaching a different player to the account", () => {
    const local = chooseSeats([parseOne(pgn(11), "b")], "w", "nube").ready;
    const known = mergeGames(local, [remote(11)]);
    const saved = migrate({ ...initial("es"), ...mergeLibrary(initial("es"), known, sync) });
    expect(saved.games).toHaveLength(1);
    expect(saved.games[0]).toMatchObject({ color: "w", provider: "pgn", id: local[0].id });
    expect(saved.games[0].perspectives).toMatchObject([{ color: "b", provider: "chess.com" }]);
    expect(mergeGames(saved.games, [remote(11)])).toEqual(saved.games);
  });
  it("rejects inconsistent ownership from either provider, including double matches", async () => {
    vi.stubGlobal(
      "fetch",
      vi
        .fn()
        .mockResolvedValueOnce(
          Response.json({ archives: ["https://api.chess.com/pub/player/nube/games/2026/09"] }),
        )
        .mockResolvedValueOnce(
          Response.json({
            games: [pgn(21), pgn(22, "Nube", "Nube"), pgn(23)].map((pgn, i) => ({
              rules: "chess",
              pgn,
              end_time: now / 1000,
              black: { username: i === 0 ? "Otro" : " NuBE " },
            })),
          }),
        ),
    );
    const report = await importGames("chess.com", "NuBE");
    expect(report.games).toMatchObject([{ color: "b", url: link(23) }]);
    expect(report.skipped).toBe(2);
    const json = (id: string, name: string) =>
      JSON.stringify({
        id,
        variant: "standard",
        status: "resign",
        rated: false,
        pgn: pgn(31),
        createdAt: now,
        players: { black: { user: { name } } },
      });
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValueOnce(new Response(json("AAAABBBB", "Sol") + "\n" + json("CCCCDDDD", "Nube"))),
    );
    const lichess = await importGames("lichess", " nube ");
    expect(lichess.games).toMatchObject([{ color: "b", url: "https://lichess.org/CCCCDDDD" }]);
    expect(lichess.skipped).toBe(1);
  });
});
describe("durable, shared schedule", () => {
  const games = Array.from({ length: 40 }, (_, i) => remote(i));
  const manual = parseOne(pgn(99), "b");
  const profile = { ...initial("es"), games, sync, batch: queueFor(games, sync) };
  it("40 pending + one manual PGN + a later provider copy preserve every task, bookmark and study record", async () => {
    const imported = mergeImport(games, [manual]);
    const batch = mergeQueue(profile, imported.games, sync, imported.imported);
    let active = migrate({ ...profile, games: imported.games, batch, bookmarks: { [manual.id]: [1] } });
    expect(batch?.ids).toHaveLength(41);
    expect(nextAnalysis(active).first?.id).toBe(manual.id);
    expect(nextAnalysis(active, games[2].id).first?.id).toBe(games[2].id);
    expect(nextAnalysis(active, undefined, true).first?.id).toBe(manual.id);
    const originalStudy = active.study;
    const page = { games: [remote(99)], skipped: 0, issues: [], incomplete: false };
    await pullFinished(sync, {
      read: () => active,
      write: async (_, next) => {
        active = migrate(next);
      },
      fetch: async () => page,
      merge: mergeGames,
      signal: new AbortController().signal,
      now: () => now + 123,
    });
    expect(active.games).toHaveLength(41);
    expect(active.games.find((g) => g.id === manual.id)).toMatchObject({
      provider: "chess.com",
      color: "b",
      pgn: manual.pgn,
    });
    expect(active.study).toEqual(originalStudy);
    expect(active.bookmarks[manual.id]).toEqual([1]);
    expect(new Set(active.batch?.ids).size).toBe(41);
    expect(active.batch?.ids.slice(1)).toEqual(profile.batch?.ids);
    const reprioritized = mergeImport(active.games, [manual]);
    expect(reprioritized.imported[0].id).toBe(manual.id);
  });
  it.each(["paused", "cancelled", "failed"] as const)(
    "a %s batch survives an import and a restart including protected positions",
    (state) => {
      const batch = { state, ids: games.map((g) => g.id), protected: [games[3].id] };
      const all = [manual, ...games];
      const next = mergeQueue({ ...profile, batch }, all, sync, [manual]);
      expect(migrate({ ...profile, games: all, batch: next }).batch).toMatchObject({
        state,
        protected: batch.protected,
      });
      expect(next?.ids).toHaveLength(41);
    },
  );
  it("retains the 100-game provider window during an explicit manual request", () => {
    const all = [manual, ...Array.from({ length: 105 }, (_, i) => remote(100 + i))];
    const next = mergeQueue(profile, all, sync, [manual]);
    expect(next?.ids[0]).toBe(manual.id);
    expect(next?.ids.slice(1)).toEqual(queueFor(all, sync)?.ids);
    expect(migrate({ ...profile, games: all, batch: next }).batch?.ids).toHaveLength(101);
  });
});
describe("bounded post-game checks", () => {
  it("stops after four rechecks, gives cache and rate limits precedence, and distinguishes delayed older games", () => {
    const watch = expectFinished([remote(50)], sync, now);
    expect(arrived(watch, [remote(49), remote(50)], sync)).toBe(false);
    expect(arrived(watch, [remote(51)], sync)).toBe(true);
    expect(arrived(watch, [{ ...remote(52), completedAt: now + 50 }], sync)).toBe(true);
    expect(arrived(watch, [remote(53)], { ...sync, username: "sol" })).toBe(false);
    expect(nextCheck(watch, now, now + 120000)?.at).toBe(now + 120000);
    expect(nextCheck(watch, now, now + 600000)).toBeUndefined();
    let next: typeof watch | undefined = watch;
    for (const ms of [15000, 45000, 105000, 225000]) {
      if (!next) throw Error("premature timeout");
      next = nextCheck(next, next.at, 0);
      expect(next?.at).toBe(now + ms);
    }
    if (!next) throw Error("missing check");
    expect(nextCheck(next, next.at, 0)).toBeUndefined();
  });
  it("uses the current archive freshness, not the longer month-list lifetime", async () => {
    vi.useFakeTimers();
    vi.setSystemTime(now);
    const fetcher = vi
      .fn()
      .mockResolvedValueOnce(
        Response.json(
          { archives: ["https://api.chess.com/pub/player/nube/games/2026/09"] },
          { headers: { "Cache-Control": "max-age=600" } },
        ),
      )
      .mockResolvedValueOnce(
        Response.json({ games: [] }, { headers: { "Cache-Control": "private, max-age=75", Age: "5" } }),
      );
    vi.stubGlobal("fetch", fetcher);
    await importGames("chess.com", "nube");
    expect(archiveRefreshAt("nube", now)).toBe(now + 70000);
    await importGames("chess.com", "nube");
    expect(fetcher).toHaveBeenCalledTimes(2);
  });
});
