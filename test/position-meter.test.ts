import { Chess, DEFAULT_POSITION } from "chess.js";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, it } from "vitest";
import { terminal, whiteScore } from "../src/domain/analysis";
import { meterReading, positionScore, whiteShare } from "../src/domain/position-meter";
import { RatedBoard } from "../src/ui/PositionMeter";

it("keeps the white perspective when changing the side at the bottom", () => {
  const score = whiteScore("b", "cp", 35);
  const normal = meterReading(score, "w", "es");
  const flipped = meterReading(score, "b", "en");
  expect(normal).toMatchObject({ label: "Negras", bottom: false, value: "−0.4" });
  expect(flipped).toMatchObject({ label: "Black", bottom: true, value: "−0.4", white: normal.white });
  expect(normal.description).toContain("−0.35");
  expect(normal.white).toBeLessThan(50);
  const white = meterReading({ cp: 35 }, "b", "es");
  expect(white).toMatchObject({ label: "Blancas", bottom: false, value: "+0.4" });
  expect(white.white + normal.white).toBeCloseTo(100);
});

it("uses a monotonic scale, distinguishes equality from draws and avoids signed zero", () => {
  const widths = [-9999, -100, 0, 100, 9999].map((cp) => whiteShare({ cp }));
  expect(widths).toEqual([...widths].sort((a, b) => a - b));
  expect(widths[0]).toBeGreaterThan(0);
  expect(widths[2]).toBe(50);
  expect(widths[4]).toBeLessThan(100);
  expect(meterReading({ cp: -4 }, "b", "es")).toMatchObject({ value: "0.0", label: "Igualada" });
  expect(meterReading({ cp: 0, terminal: "repetition" }, "b", "es")).toMatchObject({
    value: "0.0",
    label: "Tablas",
  });
});

it("decodes signed catalog mate distances and respects actual terminal positions", () => {
  const game = new Chess();
  for (const san of ["f3", "e5", "g4"]) game.move(san);
  const mate = positionScore(game.fen(), -29999);
  expect(mate).toEqual(whiteScore("b", "mate", 1));
  expect(meterReading(whiteScore("b", "mate", 1), "w", "es")).toMatchObject({
    label: "Negras",
    white: 0,
    value: "−M1",
  });
  expect(positionScore(DEFAULT_POSITION, 29996)).toEqual(whiteScore("w", "mate", 4));
  game.move("Qh4#");
  expect(positionScore(game.fen(), 50)).toEqual(terminal(game));
  expect(positionScore("7k/5K2/6Q1/8/8/8/8/8 b - - 0 1", 250)).toMatchObject({
    cp: 0,
    terminal: "stalemate",
  });
});

it("never displays a default evaluation or a move recommendation on an unscored board", () => {
  for (const estimate of [undefined, Number.NaN, Infinity, -30000]) {
    expect(positionScore(DEFAULT_POSITION, estimate)).toBeUndefined();
  }
  const position = { color: "w", lang: "es", fen: DEFAULT_POSITION, children: createElement("div") } as const;
  const render = (active: boolean, estimate?: number) =>
    renderToStaticMarkup(createElement(RatedBoard, { ...position, active, estimate }));
  expect(render(false)).toContain("Sin evaluar");
  expect(render(false)).not.toContain("meter-white");
  expect(render(true)).toContain("Calculando");
  expect(render(false, 0)).toContain("Igualada");
  expect(render(false, 30)).toContain("+0.3");
  expect(render(true, 30)).not.toContain("Calculando");
  const review = renderToStaticMarkup(
    createElement(RatedBoard, {
      ...position,
      active: false,
      score: { cp: 28, depth: 9, lines: [{ cp: 28, uci: "e2e4", san: "e4", pv: ["e4"] }] },
    }),
  );
  expect(review).toContain("Blancas");
  expect(review).not.toContain("e4");
});
