import { Chess } from "chess.js";
import { expect, test } from "vitest";
import { blend, propose } from "../src/application/plan";
import { initial } from "../src/application/profile";
import { subsets } from "../src/application/revision";
import { assess } from "../src/domain/analysis";
import { replay } from "../src/domain/courses";
import { lesson } from "../src/domain/education";
import { evidencePolicy, observedCoverage } from "../src/domain/evidence";
import { type Report, reports, newMemory } from "../src/domain/learning";
import { parseOne } from "../src/domain/pgn";
import { makeLine } from "../src/domain/repertoire";
import { identify, lookup } from "../src/infrastructure/eco";

const at = Date.UTC(2026, 0, 1);
const defeat = parseOne("1. e4 c6 2. d4 d5 3. e5 0-1", "w");
const black = parseOne("1. d4 d5 2. e4 c6 3. e5 1/2-1/2", "b");
const [raw, other, transposed] = reports(
  [defeat, { ...defeat, id: "second", result: "1-0" }, black],
  {},
  [],
  identify,
);
// Synthetic scores isolate planner behavior. They make no strength claim about e5.
const played = replay(defeat.moves)[4];
const alt = new Chess(played.before).move("exd5");
const error = assess(
  played,
  5,
  { cp: 0, depth: 10, lines: [{ cp: 0, san: alt.san, uci: alt.lan, pv: [alt.san] }] },
  { cp: -220 },
  false,
  { checked: true },
);
const first = { ...raw, errors: [error] },
  second = { ...other, errors: [error] };
const load: Parameters<typeof subsets>[3] = (l, c) => lesson(l, c, "puzzle", 1200);
const difficult = (...rows: Report[]) => subsets(initial("es"), rows, at, load, lookup)[6];
const proposal = (...rows: Report[]) => propose(rows, 1200, lookup, at, { color: "both" })[0];

test("unreviewed losses, endgame or middlegame errors and a timeout after a good opening do not raise opening priority", () => {
  const timeout = parseOne('[Termination "Time forfeit"]\n\n1. e4 c6 2. d4 d5 3. e5 0-1', "w");
  const good = assess(
    played,
    5,
    { cp: 200, depth: 10, lines: [{ cp: 200, san: played.san, uci: played.lan, pv: [played.san] }] },
    { cp: 200 },
    false,
    { checked: true },
  );
  for (const row of [
    raw,
    { ...raw, game: timeout, errors: [good] },
    ...(["middlegame", "endgame"] as const).map((phase) => ({ ...raw, errors: [{ ...error, phase }] })),
  ]) {
    expect(difficult(row)).toEqual([]);
    expect(proposal(row)).toMatchObject({ errors: 0, score: proposal(other).score });
  }
});

test("one supported error suggests a review, repeated evidence needs distinct games", () => {
  expect(proposal(first, first)).toMatchObject({ errors: 1, affected: 1, recurring: 0, count: 1 });
  expect(proposal(first).score).toBeGreaterThan(proposal(raw).score);
  expect(difficult(first, first)).toEqual([]);
  expect(proposal(first, second)).toMatchObject({ errors: 2, affected: 2, recurring: 2, count: 2 });
  expect(difficult(first, second).length).toBeGreaterThan(0);
});

test("reject shallow, uncertain, equivalent and opponent moves and apply configured floors", () => {
  for (const m of [
    { ...error, depth: 4 },
    { ...error, grade: "uncertain" as const },
    { ...error, solutions: [error.san] },
    { ...error, color: "b" as const },
  ]) {
    expect(proposal({ ...raw, errors: [m] }).errors).toBe(0);
  }
  expect(propose([first], 1200, lookup, at, { policy: { ...evidencePolicy, minDepth: 12 } })[0].errors).toBe(
    0,
  );
});

test("Caro-Kann Advance separates White's two decisions and Black's transposed draw", () => {
  const rows = [first, second, transposed, first];
  const side = (color: "w" | "b" | "both") => propose(rows, 1200, lookup, at, { color });
  expect(side("w")).toMatchObject([{ color: "w", count: 2, points: 1, errors: 2 }]);
  expect(side("b")).toMatchObject([{ color: "b", count: 1, points: 0.5, errors: 0 }]);
  expect(side("both")).toEqual([...side("w"), ...side("b")]);
  expect(propose(rows, 1200, lookup, at)).toMatchObject([
    { color: "both", count: 3, points: 1.5, byColor: { w: 2, b: 1 } },
  ]);
  const line = side("b")[0].line;
  const drills = blend({ ids: [line.id], sides: ["b"], color: "both" }, 5, 1200, (_, c) => load(line, c));
  expect(drills.length).toBeGreaterThan(0);
  expect(drills.every((q) => q.fen.split(" ")[1] === "b")).toBe(true);
});

test("starter coverage, personal decisions, adherence, seen replies, recognition and review counts are separate", () => {
  expect(observedCoverage([raw, raw], [], {}, at)).toEqual({
    games: 1,
    recognized: 1,
    prepared: 0,
    adherent: 0,
    course: 3,
    total: 3,
    observed: 2,
    unprepared: 2,
    cards: 0,
    mastered: 0,
    due: 0,
  });
  const line = makeLine("Caro", "w", ["e4", "c6", "d4", "d5", "exd5"]);
  const q = load(proposal(raw).line, "w")[0];
  const item = newMemory(q, at);
  const memory = { sample: item };
  expect(observedCoverage([raw], [line], memory, at)).toMatchObject({
    prepared: 3,
    adherent: 2,
    unprepared: 0,
    cards: 1,
    due: 1,
  });
  const weighted = () => propose([raw], 1200, lookup, at, { color: "w", memory })[0].score;
  expect(weighted()).toBeGreaterThan(proposal(raw).score);
  const retained = {
    sample: { ...item, card: { ...item.card, scheduledDays: 14, dueAt: new Date(at + 1) } },
  };
  expect(observedCoverage([raw], [line], retained, at)).toMatchObject({ mastered: 1, due: 0 });
  expect(propose([raw], 1200, lookup, at, { color: "w", memory: retained })[0].score).toBeLessThan(
    proposal(raw).score,
  );
});
