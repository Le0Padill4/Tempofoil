import { Chess } from "chess.js";
import { expect, test } from "vitest";
import { assess, type Evaluation, type Analysis, ENGINE_VERSION, PRESETS } from "../src/domain/analysis";
import { detectConcepts, recurringPatterns, type Concept } from "../src/domain/error-patterns";
import { reports } from "../src/domain/learning";
import { parseOne } from "../src/domain/pgn";
import { identify, isBookMove } from "../src/infrastructure/eco";

// Controlled evaluation scores isolate the detector, not the quality of these moves.
// All positions, side-to-move and tactical sequences are replayed by chess.js.
function example(setup: string, played: string, better: string) {
  const b = setup.includes("/") ? new Chess(setup) : new Chess();
  const history = setup.includes("/")
    ? []
    : setup
        .split(" ")
        .filter(Boolean)
        .map((s) => b.move(s, { strict: true }));
  const before = b.fen();
  const actual = played.split(" ").map((s) => b.move(s, { strict: true }));
  const board = new Chess(before);
  const pv = better.split(" ").map((s) => board.move(s, { strict: true }));
  const top = pv[0];
  const root: Evaluation = {
    depth: 10,
    cp: 620,
    lines: [
      {
        san: top.san,
        uci: top.lan,
        pv: pv.map((m) => m.san),
        cp: 620,
        mate: board.isCheckmate() ? 1 : undefined,
      },
    ],
  };
  const m = assess(actual[0], history.length + 1, root, { cp: -140 }, false, {
    checked: true,
    playedPV: actual.map((m) => m.san),
    book: false,
  });
  const prior = history.at(-2);
  const last = prior
    ? { ...m, san: prior.san, uci: prior.lan, fen: prior.before, color: prior.color, ply: m.ply - 2 }
    : undefined;
  return { m, root, last };
}
const mate = "e4 e5 Bc4 Nc6 Qh5 Nf6";
const safety = "k2r4/pp6/8/8/8/8/P5PP/RNB1K2R w K - 0 1";
const cases: [Concept[], string, string, string][] = [
  [["loose", "threat"], "k2r4/8/8/8/8/8/3Q3P/6K1 w - - 0 1", "h3 Rxd2", "Qc3"],
  [["mate", "tactic"], mate, "Qd1", "Qxf7#"],
  [["fork"], "5k2/8/8/8/3n4/8/7P/R3K3 w - - 0 1", "h3 Nc2+ Kd2 Nxa1", "Ra4"],
  [["pin"], "4k3/8/2n5/8/8/8/7P/4KB2 w - - 0 1", "h3 Nd4", "Bb5"],
  [["skewer"], "8/3r4/2k5/8/8/8/7P/4KB2 w - - 0 1", "h3 Rd1+", "Bb5+"],
  [["queen", "develop"], "e3 e5", "Qh5 Nf6 Qd1", "Nf3"],
  [["castle", "pawn"], safety, "h3 Re8+", "O-O Rd2"],
  [["repeat", "develop"], "e4 e5 Nf3 Nc6", "Ng1 Nf6", "Bc4"],
  [["center"], "e4 d5", "h3 d4", "d4"],
  [["develop"], "", "a3 Nf6", "Nc3"],
  [["pawn", "safety"], "f3 e5", "g4 Qh4#", "e4 d5"],
  [["exchange"], "e4 e5 Nf3 Nc6", "Nxe5 Nxe5", "Bc4"],
  [["opening"], "e4 e5 Nf3 Nc6", "Ng1 Nf6", "Bc4"],
];
for (const [expected, setup, played, better] of cases) {
  test(`evidence for ${expected} and rejection of shallow, forced, stale and equivalent lines`, () => {
    const { m, root, last } = example(setup, played, better);
    const tags = detectConcepts(m, root, last, isBookMove);
    for (const tag of expected) expect(tags).toContain(tag);
    for (const altered of [
      { checked: false },
      { depth: 7 },
      { grade: "forced" as const },
      { solutions: [m.san, m.best] },
      { played: { cp: 990 } },
      { playedPV: [m.san, "Qxh8#"] },
    ]) {
      expect(detectConcepts({ ...m, ...altered }, root, last, isBookMove)).toEqual(new Set());
    }
    expect(detectConcepts(m, { ...root, lines: [] }, last, isBookMove)).toEqual(new Set());
  });
}
test("no queen penalty for a check or theory, no castling claim when it still permits check", () => {
  const check = example("e4 f5", "Qh5+ g6 Qd1", "Nf3");
  expect(detectConcepts(check.m, check.root)).not.toContain("queen");
  const book = example("e4 e5", "Qh5 Nf6 Qd1", "Nf3");
  expect(detectConcepts({ ...book.m, book: true }, book.root)).not.toContain("queen");
  const danger = example(safety.replace("P5PP", "P6P"), "h3 Re8+", "O-O Rd2");
  expect(detectConcepts(danger.m, danger.root)).not.toContain("castle");
  const retreat = example("d4 e5 Nf3 e4", "Ng1 Nf6", "Nc3");
  expect(detectConcepts(retreat.m, retreat.root, retreat.last)).not.toContain("repeat");
});
test("a fork must win a piece, an undefended capture must not be recapturable", () => {
  const fork = example("5k2/8/8/8/3n4/8/7P/R3K3 w - - 0 1", "h3 Nc2+ Kd2", "Ra4");
  expect(detectConcepts(fork.m, fork.root)).not.toContain("fork");
  const defense = example("k2r4/8/8/8/8/8/3Q3P/4K3 w - - 0 1", "h3 Rxd2", "Qc3");
  expect(detectConcepts(defense.m, defense.root)).not.toContain("loose");
});
test("one occurrence per game, themes require multiple distinct positions and time windows need enough dates", () => {
  const analyses: Record<string, Analysis> = {};
  const games = Array.from({ length: 10 }, (_, i) => {
    const prefix = i === 2 ? "a3 a6 " : "";
    const setup = prefix + mate;
    const g = parseOne(`[White "Ana"]\n[Black "Rival${i}"]\n\n${setup} Qd1 1/2-1/2`, "w");
    const { m, root } = example(setup, "Qd1", "Qxf7#");
    const positions: Evaluation[] = [];
    positions[m.ply - 1] = root;
    analyses[g.id] = {
      engine: ENGINE_VERSION,
      settings: PRESETS.standard,
      positions,
      moves: i < 3 ? [m, m] : [],
      accuracy: { w: null, b: null },
    };
    return { ...g, date: Date.UTC(2026, 1, i + 1) };
  });
  const rows = reports(games, analyses, [], identify);
  const same = recurringPatterns([rows[0], rows[0], rows[1]], analyses, isBookMove);
  expect(same.exact[0].items).toHaveLength(2);
  expect(same.exact[0].change).toBeUndefined();
  expect(same.thematic).toHaveLength(0);
  const all = recurringPatterns(rows, analyses, isBookMove);
  expect(all.exact[0].items).toHaveLength(2);
  const theme = all.thematic.find((p) => p.concept === "mate");
  expect(theme?.items).toHaveLength(3);
  expect(theme?.positions).toBe(2);
  expect(theme?.change).toEqual({ before: { n: 3, total: 5 }, now: { n: 0, total: 5 } });
});
test("an equal knight trade is not a hanging piece even when the resulting position scores badly", () => {
  const exchange = example("3q2k1/8/5n2/3N4/8/8/6PP/6K1 w - - 0 1", "Nxf6+ Qxf6", "Nc3");
  expect(exchange.m.materialSwing).toBe(0);
  const tags = detectConcepts(exchange.m, exchange.root);
  expect(tags.has("loose")).toBe(false);
  expect(tags.has("exchange")).toBe(false);
});
test("a double attack with compensation in the continuation cannot establish material loss", () => {
  const fork = example("5k2/8/8/8/3n4/8/7P/R3K3 w - - 0 1", "h3 Nc2+ Kd2 Nxa1", "Ra4");
  expect(detectConcepts({ ...fork.m, materialSwing: 0 }, fork.root)).not.toContain("fork");
});
