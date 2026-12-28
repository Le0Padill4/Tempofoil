import { DEFAULT_POSITION } from "chess.js";
import { expect, test } from "vitest";
import { positionKey } from "../src/domain/eco";
import { reports } from "../src/domain/learning";
import {
  atPosition,
  findPosition,
  inSample,
  noFilter,
  opponentSample,
  pathsFor,
  preparationIndex,
} from "../src/domain/observedOpenings";
import { parseOne } from "../src/domain/pgn";
import { makeLine, replay } from "../src/domain/repertoire";
import { identify, lookup, through } from "../src/infrastructure/eco";

const game = (month: string, moves: string, result: string) =>
  parseOne(
    '[White "Local"]\n[WhiteElo "1250"]\n[Black "Rival"]\n[BlackElo "1870"]\n[TimeControl "600"]\n[Date "2026.' +
      month +
      '.10"]\n\n' +
      moves +
      " " +
      result,
    "w",
  );
const a = game("05", "1.e4 c6 2.d4 d5 3.e5 Bf5", "1-0");
const b = game("01", "1.d4 d5 2.e4 c6 3.e5 Bf5", "0-1");
const fen = replay(a.moves)[5].fen;
test("position totals deduplicate, preserve move orders and apply the player's rating, UTC month and time group", () => {
  const rows = reports([a, b, a, { ...a, id: "demo", provider: "demo" }], {}, [], identify);
  const sample = atPosition(rows, fen, noFilter);
  expect(sample.totals).toEqual({ white: 1, draws: 0, black: 1 });
  expect(sample.counts.get("Bf5")).toEqual(sample.totals);
  const paths = pathsFor(fen, through(fen), sample.orders);
  expect(paths).toContainEqual(a.moves.slice(0, 5));
  expect(paths).toContainEqual(b.moves.slice(0, 5));
  expect(findPosition("bad/fen")).toBeUndefined();
  expect(findPosition(fen)).toBe(fen);
  expect(inSample(a, { ...noFilter, ratings: "1200", speeds: "rapid" })).toBe(true);
  expect(inSample(b, { ...noFilter, ratings: "1800" })).toBe(false);
  expect(atPosition(rows, fen, { ...noFilter, since: "2026-05" }).totals.black).toBe(0);
  expect(atPosition(rows, fen, { ...noFilter, until: "2026-01" }).totals.white).toBe(0);
});
test("opponent estimates retain individual histories at transpositions, separate cohorts and detect repertoire overlap", () => {
  const games = [a, b, a].map((g) => ({ ...g, color: "b" as const }));
  const prep = preparationIndex([makeLine("Advance", "w", a.moves)]);
  const s = opponentSample(games, "b", prep, lookup, Date.UTC(2026, 5, 1));
  expect([s.sample, s.recent, s.older]).toEqual([2, 1, 1]);
  expect(s.ranked.find((q) => q.san === "Bf5")?.routes.size).toBe(2);
  expect(s.ranked.find((q) => q.at.join(" ") === "e4 c6")?.prepared).toEqual(["d4"]);
  expect(s.model.get(positionKey(fen))).toEqual(["Bf5", "Bf5"]);
  expect(s.model.has(positionKey(DEFAULT_POSITION))).toBe(false);
  expect(opponentSample(games, "w", prep, lookup, Date.now()).sample).toBe(0);
});
