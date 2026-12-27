import { it, expect } from "vitest";
import { parsePgn, mergeGames } from "../src/infrastructure/import";

const pgn = `[Event "Rated rapid"]
[White "Alice"]
[Black "Bob"]
[BlackElo "1234"]
[UTCDate "2026.10.07"]
[UTCTime "13:02:03"]
[Result "0-1"]
[TimeControl "600+5"]
[Link "javascript:alert(1)"]

1.f3 {[%clk 0:09:58] <img src=x>} e5 (1... d5 (1... c5) 2. g4) 2.g4?? $4 Qh4# 0-1`;
it("validates moves, preserves text and metadata and ignores unsafe links", () => {
  const result = parsePgn(pgn, "w", "bOb");
  expect(result.games[0]).toMatchObject({
    color: "b",
    white: "Alice",
    blackRating: 1234,
    rated: true,
    date: Date.UTC(2026, 9, 7, 13, 2, 3),
    result: "0-1",
    timeControl: "600+5",
    moves: ["f3", "e5", "g4", "Qh4#"],
    pgn,
  });
  expect(result.games[0].url).toBeUndefined();
  expect(parsePgn(pgn, "w", "other").issues).toEqual(["username"]);
});
it("parses multi-PGN and deduplicates equivalent annotations without replacing imported data", () => {
  const result = parsePgn(
    [pgn, pgn.replace("??", "!"), '[Event "New"]\n\n1. d4 d5 1/2-1/2'].join("\r\n\r\n"),
  );
  expect(result.games).toHaveLength(2);
  expect(result.games[0].pgn).toEqual(pgn);
  expect(mergeGames(result.games, result.games)).toEqual(result.games);
});
it.each([
  ["1. e4 e5 *", "unfinished"],
  ['[Result "1-0"]\n\n1. e4 { 1-0 }', "unfinished"],
  ['[Result "*"]\n\n1. e4 1-0', "unfinished"],
  ['[Result "1-0"]\n\n1. e4 0-1', "unfinished"],
  ["1. e4 e5 (1... c5 1-0)", "unfinished"],
  ["1. h5 0-1", "malformed"],
  ["1. f3 e5 2. g4 Qh4# 1-0", "malformed"],
  ["1. -- e5 0-1", "malformed"],
  ['[Variant "Chess960"]\n\n1. d4 d5 0-1', "variant"],
  ['[SetUp "1"]\n\n1. e4 c5 0-1', "malformed"],
  ["1. f3 e5 { 0-1", "malformed"],
])("rejects incomplete/nonstandard records %s", (text, issue) => {
  expect(parsePgn(text)).toMatchObject({ games: [], skipped: 1, issues: [issue] });
});
it("supports FEN starts, promotions, castling and en passant", () => {
  expect(parsePgn('[SetUp "1"]\n[FEN "8/P7/7k/8/8/8/1K6/8 w - - 0 1"]\n\n1.a8=Q 1-0').games[0].moves).toEqual(
    ["a8=Q"],
  );
  expect(parsePgn("1.e4 e5 2.Nf3 Nc6 3.Bc4 Bc5 4.0-0 1-0").games[0].moves.at(-1)).toBe("O-O");
  expect(parsePgn("1. e4 a6 2. e5 d5 3. exd6 1-0").games[0].moves.at(-1)).toBe("exd6");
});
it("caps input before parsing and reports a partial archive", () => {
  expect(() => parsePgn("A".repeat(5 * 1024 * 1024 + 1))).toThrow("tooLarge");
  const start = performance.now();
  const report = parsePgn(
    Array.from({ length: 510 }, (_, i) => pgn.replace("Alice", `Alice${i}`)).join("\n\n"),
  );
  expect(report.games.length).toBe(500);
  expect(report.skipped).toBe(10);
  expect(report.incomplete).toBe(true);
  console.log("500 PGNs, 4 plies each, ms", Math.round(performance.now() - start));
});
it("rejects a FEN where the non-moving king is in check or castling rights lack a rook", () => {
  expect(parsePgn('[FEN "4k3/8/8/8/4R3/8/8/4K3 w - - 0 1"]\n\n1. Ra4 1-0').issues).toEqual(["malformed"]);
  expect(parsePgn('[FEN "4k3/8/8/8/8/8/8/4K3 w K - 0 1"]\n\n1. Kf2 1-0').issues).toEqual(["malformed"]);
});
