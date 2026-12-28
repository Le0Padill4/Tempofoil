import { it, expect } from "vitest";
import { Chess } from "chess.js";
import { opponentModel, seeded, styles, opponents } from "../src/application/opponent";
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
it("separates literal observed draws, named rivals, unseen branches and personal recovery", () => {
  const model = opponentModel(rows, opts, "w");
  const draw = (i: number) => model.choose(london, "frequency", "", () => i / 100)?.san;
  expect(Array.from({ length: 100 }, (_, i) => draw(i)).filter((s) => s === "d5")).toHaveLength(50);
  expect(model.choose(london, "unfamiliar", "", seeded(12))?.count).toBe(0);
  expect(model.choose(london, "positional", "", seeded(41))?.san).not.toMatch(/[x+#]/);
  const rival = opponentModel(
    rows.map((row, i) => ({ ...row, game: { ...row.game, black: "Player" + i } })),
    { ...opts, opponent: "pgn · player2" },
    "w",
  );
  expect(rival.games).toBe(1);
  expect(rival.choose(london, "opponent", "", seeded(88))?.san).toBe("Nf6");
  const after = replay(["d4", "d5"])[1].after;
  const adaptive = opponentModel(
    rows,
    {
      ...opts,
      study: {
        memory: {},
        history: [
          {
            at: 500,
            key: "x",
            correct: false,
            assisted: false,
            xp: 0,
            due: true,
            decision: { fen: after, kind: "opening", solutions: ["Bf4"] },
          },
        ],
      },
    },
    "w",
  );
  const weight = (m: typeof model) =>
    Array.from({ length: 500 }, (_, i) => m.choose(london, "adaptive", "", () => i / 500)).find(
      (s) => s?.san === "d5",
    )?.weight ?? 0;
  expect(weight(adaptive)).toBeGreaterThan(weight(model));
});
it("separates homonymous players from different providers and ignores unknown opponents", () => {
  const sample = (["chess.com", "lichess", "pgn"] as const).map((provider, i) => ({
    ...rows[i],
    game: { ...rows[i].game, provider, black: i === 2 ? "?" : "Rival" },
  }));
  expect(opponents(sample, "w")).toEqual(["chess.com · rival", "lichess · rival"]);
});
