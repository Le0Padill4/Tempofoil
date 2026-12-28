import { test, expect } from "vitest";
import { initial, migrate } from "../src/application/profile";
import { checkpoint } from "../src/application/training";
import { freshAttempt } from "../src/application/practice";
import { mergeLibrary } from "../src/application/learner";
import { parseOne, mergeGames } from "../src/infrastructure/import";
import { lesson } from "../src/domain/education";
import { review, reports } from "../src/domain/learning";
import { transfer, weekly } from "../src/domain/transfer";
import { atlas } from "../src/infrastructure/eco";
const at = Date.UTC(2026, 4, 15, 10);
function game(time: string, color: "w" | "b" = "w", moves = "1. d4 d5 2. e4 c6 3. e5 Bf5 1-0") {
  return parseOne(
    '[White "W' +
      time +
      '"]\n[Black "B"]\n[Date "2026.05.15"]\n[StartTime "' +
      time +
      '"]\n[EndDate "2026.05.15"]\n[EndTime "' +
      time +
      '"]\n[Timezone "UTC"]\n\n' +
      moves,
    color,
  );
}
const line = atlas.find((l) => l.moves.join(" ") === "e4 c6 d4 d5 e5");
if (!line) throw Error("Missing Caro");
const q = lesson(line, "w", "recall")[2];
const p = initial("es");
const { history } = review(p.study, q, true, false, at);
const matches = [
  game("09:00:00"),
  game("10:00:00"),
  game("10:00:01"),
  game("11:00:00", "b"),
  game(""),
  game("12:00:00", "w", "1. e4 c6 2. d4 d5 3. exd5 cxd5 1-0"),
];
const rows = reports(matches, {}, [], () => line);
test("legal transpositions transfer only after successful completion with matching side and finish time", () => {
  const r = transfer(history, [...rows, rows[2]], {}, at + 86400000);
  expect(r.trained).toBe(1);
  expect(r.returned).toBe(1);
  expect(r.selected).toHaveLength(5);
  expect(r.unknown).toBe(1);
  expect(r.encounters.map((x) => [x.san, x.applied, x.error])).toEqual([
    ["exd5", false, false],
    ["e5", true, false],
  ]);
  expect(transfer(history, rows, {}, at + 86400000, 10, at + 2000).applied).toBe(0);
  expect(weekly(rows, {}, [], at + 86400000, history).games).toBe(5);
  expect(weekly(rows, {}, [], at + 86400000, history).weak).toBeUndefined();
});
test("ambiguous response sets, failed attempts, demos and legacy unknown times do not imply improvement", () => {
  expect(transfer(review(p.study, q, false, false, at).history, rows, {}, at + 86400000).trained).toBe(0);
  const alternate = review({ ...p.study, history }, { ...q, solutions: ["exd5"] }, true, false, at + 1);
  expect(transfer(alternate.history, rows, {}, at + 86400000).ambiguous).toBe(2);
  expect(
    transfer(
      history,
      rows.map((r) => ({ ...r, game: { ...r.game, provider: "demo" } })),
      {},
      at + 86400000,
    ).selected,
  ).toEqual([]);
  expect(mergeGames([{ ...matches[0], completedAt: undefined }], matches)[4].completedAt).toBeDefined();
  expect(migrate({ ...p, study: { ...p.study, history }, games: matches }).study.history[0].decision).toEqual(
    history[0].decision,
  );
});
test("retry completion adds no XP and deleting the source forgets its snapshot", () => {
  const exercise = { ...q, source: matches[0].id };
  const task = { mode: "daily" as const, items: [exercise] };
  const a = { ...freshAttempt(), tries: 1, answer: "exd5" };
  const failed = { ...p, ...checkpoint(p, task, at, 0, a, { exercise, correct: false, assisted: false }) };
  const solved = { ...failed, ...checkpoint(failed, task, at + 5000, 0, { ...a, answer: "e5" }) };
  expect(solved.study.history).toHaveLength(1);
  expect(solved.study.history[0].decision?.completed).toBe(at + 5000);
  expect(solved.study.history[0].xp).toBe(0);
  expect(mergeLibrary(solved, [], undefined).study?.history[0].decision).toBeUndefined();
});
