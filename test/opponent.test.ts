import { it, expect } from "vitest";
import { Chess } from "chess.js";
import { opponentModel, seeded, styles } from "../src/application/opponent";
import { practiceFor } from "../src/infrastructure/variationPractice";
import { reports } from "../src/domain/learning";
import { makeLine } from "../src/domain/repertoire";
import { parseOne } from "../src/domain/pgn";
import { identify } from "../src/infrastructure/eco";
import { assess } from "../src/domain/analysis";
import { replay } from "../src/domain/courses";

const first = practiceFor("c10facbb8c987e48", "w")?.root.next.get("d4");
if (!first) throw Error("London fixture missing");
const london = first;
const games = ["d5", "d5", "Nf6", "a6"].map((move, i) => ({
  ...parseOne(`1. d4 ${move} 2. Bf4 1-0`, "w"),
  id: `game-${i}`,
  blackRating: i ? 2000 : 1200,
  timeControl: i ? "60" : "600",
}));
const rows = reports([...games, { ...games[0], color: "b", id: "other" }], {}, [], identify);
const line = makeLine("London", "w", ["d4", "d5", "Bf4"]);
const opts = { elo: 1200, tempo: "rapid" as const, lines: [line] };
it("does not fake personal samples from branch counts or demo games", () => {
  const model = opponentModel([{ ...rows[0], game: { ...games[0], provider: "demo" } }], opts, "w");
  expect(model.games).toBe(0);
  const result = model.choose(london, "common", london.line.family, seeded(5));
  expect(result).toMatchObject({ count: 0, total: 0, weight: 0.5 });
  expect(model.choose(london, "weak", london.line.family, seeded(5))?.match).toBe(false);
});
it("weights observed opponent replies and filters by color and unique game", () => {
  const model = opponentModel([...rows, rows[0]], opts, "w");
  expect(model.games).toBe(4);
  const draws = Array.from({ length: 100 }, (_, i) =>
    model.choose(london, "common", london.line.family, () => i / 100),
  );
  expect(draws.find((d) => d?.san === "d5")).toMatchObject({
    count: 2,
    total: 4,
    weight: expect.closeTo(0.5 + 2 + 1 + 0.5 / 3),
  });
  expect(draws.find((d) => d?.san === "a6")?.fen).toBe(replay(["d4", "a6"])[1].after);
  const black = opponentModel(rows, opts, "b");
  expect(black.games).toBe(1);
  expect(black.branch()).toBeUndefined();
  expect(model.branch()).toBe(line);
});
it("does not draw saved decisions when an unprepared alternative is available", () => {
  const model = opponentModel(rows, opts, "w");
  const random = seeded(777);
  for (let i = 0; i < 40; i++)
    expect(model.choose(london, "unprepared", london.line.family, random)?.san).not.toBe("d5");
});
it("prefers an actual verified error over a poor game result", () => {
  const move = replay(games[0].moves)[2],
    alt = new Chess(move.before).move("Nf3");
  const error = assess(
    move,
    3,
    { cp: 0, depth: 12, lines: [{ cp: 0, san: alt.san, uci: alt.lan, pv: [alt.san] }] },
    { cp: -220 },
    false,
    { checked: true },
  );
  const model = opponentModel([{ ...rows[0], errors: [error] }, ...rows.slice(1)], opts, "w");
  expect(model.choose(london, "weak", london.line.family, () => 0.99)).toMatchObject({
    san: "d5",
    errors: 1,
  });
});
it("replays every seeded style and emits only legal replies", () => {
  const model = opponentModel(rows, opts, "w");
  for (const style of styles) {
    const play = () => {
      const random = seeded(42);
      return Array.from({ length: 12 }, () => model.choose(london, style, london.line.family, random)?.san);
    };
    const sample = play();
    expect(play()).toEqual(sample);
    const legal = new Chess(london.fen).moves();
    expect(sample.every((s) => s && legal.includes(s))).toBe(true);
  }
});
