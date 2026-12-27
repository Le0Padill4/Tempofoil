import { Chess, DEFAULT_POSITION } from "chess.js";
import { expect, it } from "vitest";
import { boardPosition, displacement, readMove } from "../src/domain/board";

it("exposes legal moves and check without advancing the parent game", () => {
  const { targets } = boardPosition(DEFAULT_POSITION);
  expect(
    targets("e2")
      .map((m) => m.san)
      .sort(),
  ).toEqual(["e3", "e4"]);
  expect(targets("e7")).toEqual([]);
  expect(targets("e1")).toEqual([]);
  expect(readMove(DEFAULT_POSITION, "e2e5")).toBeUndefined();
  const checked = boardPosition("3kr3/8/8/8/8/8/P7/4K3 w - - 0 1");
  expect(checked.check).toBe("e1");
  expect(checked.targets("a2")).toEqual([]);
  expect(checked.targets("e1").some((m) => m.to === "e2")).toBe(false);
});

it("moves both castling pieces and never infers a path across a scrub or branch change", () => {
  const c = new Chess("r3k2r/8/8/8/8/8/8/R3K2R w KQkq - 0 1");
  const white = c.move("O-O");
  const black = c.move("O-O-O");
  expect(displacement(white.before, white.after, white.lan)).toEqual([
    { from: "e1", to: "g1" },
    { from: "h1", to: "f1" },
  ]);
  expect(displacement(black.before, black.after, black.lan)).toEqual([
    { from: "e8", to: "c8" },
    { from: "a8", to: "d8" },
  ]);
  expect(displacement(white.before, black.after, black.lan)).toEqual([]);
  expect(displacement(white.before, black.after, white.lan)).toEqual([]);
});

it("handles en passant as a capture and offers all four options per promotion destination", () => {
  const enPassant = boardPosition("4k3/8/8/3pP3/8/8/8/4K3 w - d6 0 15")
    .targets("e5")
    .find((m) => m.to === "d6");
  expect(enPassant?.captured).toBe("p");
  expect(enPassant?.isEnPassant()).toBe(true);
  for (const [fen, sq] of [
    ["1r2k3/P7/8/8/8/8/8/4K3 w - - 0 1", "a7"],
    ["4k3/8/8/8/8/8/7p/4K1R1 b - - 0 1", "h2"],
  ] as const) {
    const moves = boardPosition(fen).targets(sq);
    expect(moves).toHaveLength(8);
    expect(new Set(moves.map((m) => m.promotion))).toEqual(new Set(["q", "r", "n", "b"]));
  }
});
