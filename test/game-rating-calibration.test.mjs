import { describe, expect, it } from "vitest";
import { whiteEvaluation, tagged, extract } from "../scripts/game-rating/sample.mjs";
import { metrics, evaluate } from "../scripts/game-rating/fit.mjs";

describe("independent rating calibration", () => {
  it("reads the sign from the mating move even when #0 carries no sign", () => {
    expect(whiteEvaluation("Qxf7#", 7, "#0")).toBe(10000);
    expect(whiteEvaluation("Qh4#", 4, "#0")).toBe(-10000);
    expect(whiteEvaluation("Qh4#", 4)).toBe(-10000);
    expect(whiteEvaluation("Qh4+", 4, "#0")).toBeUndefined();
    expect(whiteEvaluation("d4", 1, "#-2")).toBe(-10000);
    expect(whiteEvaluation("e5", 2, "-0.04")).toBe(-4);
  });
  it("keeps the evaluation and clock on their original legal ply", () => {
    const san =
      "e4 e5 Nf3 Nc6 Bc4 Bc5 c3 Nf6 d4 exd4 cxd4 Bb4+ Bd2 Bxd2+ Nbxd2 d5 exd5 Nxd5 O-O O-O Re1 Be6 Ne4 h6".split(
        " ",
      );
    const moves = san
      .map(
        (m, i) =>
          1 +
          Math.floor(i / 2) +
          (i % 2 ? "... " : ". ") +
          m +
          " { [%eval 0.03] [%clk 0:09:" +
          (59 - i) +
          "] }",
      )
      .join(" ");
    const pgn = [
      '[White "Nube"]',
      '[Black "Brisa"]',
      '[Site "sample"]',
      '[UTCDate "2026.02.03"]',
      '[TimeControl "600+0"]',
      '[WhiteElo "1234"]',
      '[BlackElo "1212"]',
      '[Result "1/2-1/2"]',
      "",
      moves + " 1/2-1/2",
    ].join("\n");
    const game = tagged(pgn, "2026-02");
    expect(game.san).toEqual(san);
    expect(game.cp).toEqual(san.map(() => 3));
    expect(game.readings[7]).toBe(592);
    const row = extract(game);
    expect(row.features).toHaveLength(17);
    expect(row.timed).toHaveLength(36);
    expect(tagged(pgn.replace("[%eval 0.03]", ""), "2026-02")).toBeUndefined();
    expect(tagged(pgn, "2026-03")).toBeUndefined();
    expect(tagged('[BlackTitle "BOT"]\n' + pgn, "2026-02")).toBeUndefined();
    expect(extract({ ...game, san: ["Qh4", ...san.slice(1)] })).toBeUndefined();
  });
  it("reports no interval for a singleton or predictions for an empty sample", () => {
    expect(metrics([])).toEqual({ n: 0 });
    expect(metrics([{ rating: 1700, baseline: 1800, error: -40, inBand: false }])).toEqual({
      n: 1,
      mae: 40,
      medianError: 40,
      p90: 40,
      within200: 100,
      over500: 0,
      bias: -40,
      gain: 60,
      baseline: 100,
      gain95: undefined,
      coverage: 0,
    });
  });
  it("reports absolute distances with inclusive 200 and strict 500 boundaries", () => {
    const sample = [-750, -500, -200, 45, 200, 210, 345, 500, 501, 699];
    const rows = sample.map((error) => ({ error, rating: 1200, baseline: 1200, inBand: false }));
    expect(metrics(rows)).toMatchObject({ medianError: 345, p90: 699, within200: 30, over500: 30 });
  });
  it("excludes repeated opponents across all splits and drops uninformative clocks", () => {
    const samples = ["2025-09", "2026-06", "2026-11", "2026-11", "2026-11"].map((month, j) => {
      const rows = ["bullet", "blitz", "rapid", "classical"].flatMap((speed) =>
        Array.from({ length: j ? 400 : 1000 }, (_, i) => {
          const key = j + speed + i;
          const features = Array(17).fill((i % 100) / 100);
          return {
            speed,
            rating: 2300 - (i % 100) * 10,
            side: i % 2,
            features,
            timed: [...features, ...Array(19).fill(0.1)],
            actors: [key + "a", key + "b"],
          };
        }),
      );
      if (j > 0) rows.push({ ...rows[0], actors: ["fresh" + j, "0rapid0b"] });
      return { log: { month }, confirmation: j === 3, heldOut: j === 4, rows };
    });
    const { models, checks } = evaluate(samples);
    expect(checks.players).toBe(20800);
    expect(checks.summary.n).toBe(1600);
    expect(checks.previous.n).toBe(checks.summary.n);
    expect(checks.sources.map((x) => x.kept)).toEqual([4000, 1600, 1600, 1600, 1600]);
    expect(models.rapid.timed).toBeUndefined();
    expect(checks.summary.mae).toBeLessThan(checks.summary.baseline);

    // A disjoint batch with very different labels must not influence model
    // choice, intervals or any error shown to the player. Reject the repeated
    // pair even when it appears in this last, reporting-only group.
    const audit = {
      log: { month: "2026-11" },
      audit: true,
      rows: [
        ...samples[4].rows.slice(0, 100).map((row, i) => ({
          ...row,
          rating: 600,
          actors: ["audit-a" + i, "audit-b" + i],
        })),
        samples[4].rows[0],
      ],
    };
    const audited = evaluate([...samples, audit]);
    expect(audited.checks.audit).toMatchObject({ n: 100, over500: 100 });
    expect(audited.models).toEqual(models);
    expect(audited.checks.previous).toEqual(checks.previous);
    expect(audited.checks.summary).toEqual(checks.summary);
  });
});
