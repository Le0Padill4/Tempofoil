import { Chess } from "chess.js";
import { expect, test } from "vitest";
import { initial } from "../src/application/profile";
import { trends } from "../src/application/trends";
import { type Analysis, ENGINE_VERSION, CLASSIFIER_VERSION, PRESETS } from "../src/domain/analysis";
import { reports } from "../src/domain/learning";
import { parseOne } from "../src/domain/pgn";
import { personalStats } from "../src/domain/personal-stats";
import { repeatedFirst } from "../src/domain/insights";
import { identify, lookup, continuations } from "../src/infrastructure/eco";

const now = Date.UTC(2026, 11, 27);
// Synthetic evaluations isolate grouping, including different moves missing the same mate.
function group(...choices: string[]) {
  const p = initial("es");
  choices.forEach((choice, i) => {
    const g = parseOne(
      `[White "Ana"]\n[Black "Fixture${i}"]\n\n1. e4 e5 2. Bc4 Nc6 3. Qh5 Nf6 4. ${choice} 1/2-1/2`,
      "w",
    );
    p.games.push({ ...g, completedAt: now - 1000 * (i + 1) });
    const board = new Chess();
    const data: Analysis = {
      engine: ENGINE_VERSION,
      classifier: CLASSIFIER_VERSION,
      settings: PRESETS.standard,
      positions: [],
      accuracy: { w: 75, b: 100 },
      moves: g.moves.map((san, i) => {
        const m = board.move(san),
          miss = i === 6;
        return {
          ply: i + 1,
          fen: m.before,
          san: m.san,
          uci: m.lan,
          color: m.color,
          best: miss ? "Qxf7#" : san,
          solutions: [miss ? "Qxf7#" : san],
          grade: miss ? "major" : "optimal",
          depth: 10,
          classification: miss ? "miss" : "best",
          checked: true,
          phase: "opening",
          loss: miss ? 56 : 0,
          explanation: { en: "Mate", es: "Mate" },
        };
      }),
    };
    p.analyses[g.id] = data;
  });
  const rows = reports([...p.games, p.games[0]], p.analyses, [], identify);
  return {
    history: trends(p, rows, now, 7, "", "", ""),
    stats: personalStats(rows, p.analyses, { lookup, continuations }),
    first: repeatedFirst(rows, "error"),
  };
}
test("one position, two wrong choices and one shared missed mate are not an exact repeat", () => {
  const { history, stats, first } = group("Qd1", "Qe2");
  expect(history.repeated).toHaveLength(0);
  expect(stats.repeated).toHaveLength(0);
  expect(first).toBeUndefined();
});
test("repeated loss requires separate games and only counts the same move", () => {
  expect(group("Qd1").history.repeated).toHaveLength(0);
  const { history, stats, first } = group("Qd1", "Qe2", "Qd1");
  expect(history.repeated.map(({ m }) => m.san)).toEqual(["Qd1", "Qd1"]);
  expect(stats.repeated).toMatchObject([{ count: 2, san: "Qd1" }]);
  expect(first).toMatchObject({ count: 2, move: "Qd1" });
});
test("identity ignores clocks and ineffective en passant, but respects turn, rights and legal en passant", async () => {
  const { recurringErrorKey } = await import("../src/domain/evidence");
  const key = (fen: string, san = "Nf3") => recurringErrorKey({ fen, san });
  const pos = "r3k2r/8/8/3pP3/8/8/8/R3K1NR w KQkq - 0 8";
  expect(key(pos)).toEqual(key(pos.replace("0 8", "67 74")));
  expect(key(pos)).not.toEqual(key(pos.replace("KQkq", "KQ")));
  expect(key(pos)).not.toEqual(key(pos.replace(" w ", " b ")));
  expect(key(pos)).not.toEqual(key(pos.replace(" - ", " d6 ")));
  const noPawn = pos.replace("3pP3", "3p4");
  expect(key(noPawn)).toEqual(key(noPawn.replace(" - ", " d6 ")));
  const pinned = pos.replace("r3k2r", "r2kr2r").replace("KQkq", "KQ");
  expect(key(pinned)).toEqual(key(pinned.replace(" - ", " d6 ")));
});
