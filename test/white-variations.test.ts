import { expect, test } from "vitest";
import { whiteVariations } from "../src/application/whiteVariations";
import { replay } from "../src/domain/courses";
import { positionKey } from "../src/domain/eco";
import { lesson } from "../src/domain/education";
import { atlas, exact } from "../src/infrastructure/eco";

function row(san: string) {
  const moves = san.split(" ");
  const match = exact(moves).find((line) => line.moves.length === moves.length);
  if (!match) throw Error("Missing fixture " + san);
  return match;
}

const italian = "e4 e5 Nf3 Nc6 Bc4";
const piano = row(italian + " Bc5");

test("a change in Black's response is offered before a different white choice", () => {
  const classical = row(italian + " Bc5 c3");
  const quiet = row(italian + " Bc5 d3");
  const twoKnights = row(italian + " Nf6 d3");
  const pool = [quiet, twoKnights, classical];
  expect(whiteVariations(classical, pool)).toEqual([twoKnights, quiet]);
  expect(whiteVariations(classical, pool, 1)).toEqual([twoKnights]);
  expect(whiteVariations(classical, pool, 0)).toEqual([]);
});

test("do not suggest a truncated line, the same white turns, a flagged line or a different opening", () => {
  const jerome = row(italian + " Bc5 Bxf7+");
  expect(jerome.warnings.some(Boolean)).toBe(true);
  expect(
    whiteVariations(piano, [piano, row(italian), row(italian + " Nf6"), jerome, row("e4 e5 Nf3 Nc6 Bb5")]),
  ).toEqual([]);
});

test("broad labels keep the named system, even when another opening has a longer shared prefix", () => {
  const chigorin = row("d4 d5 Nc3");
  const other = row("d4 Nf6 Nc3 d5");
  const same = row("d4 d5 Nc3 e6");
  const alien = row("d4 d5 Nf3");
  expect(chigorin.family).toBe(alien.family);
  expect(whiteVariations(chigorin, [other, same, alien])).toEqual([other]);
});

test("a distinct fork starts a full white lesson from move one, with no duplicate outcomes", () => {
  const seed = row(italian);
  const suggestions = whiteVariations(seed, [...atlas, ...atlas]);
  expect(suggestions).toHaveLength(3);
  expect(suggestions).toEqual(whiteVariations(seed, [...atlas].reverse()));
  expect(new Set(suggestions.map((line) => line.moves[5])).size).toBe(suggestions.length);
  for (const line of suggestions) {
    expect(line.family).toBe(seed.family);
    expect(line.warnings.some(Boolean)).toBe(false);
    const tasks = lesson(line, "w", "guided");
    expect(tasks[0].fen).toBe(seed.fens[0]);
    expect(tasks.map((q) => q.solutions[0])).toEqual(line.moves.filter((_, i) => i % 2 === 0));
    expect(tasks.every((q) => q.fen.split(" ")[1] === "w")).toBe(true);
  }
});

test("a transposition to the same final position does not count as a new variation", () => {
  const first = row(italian);
  const moves = "e4 e5 Bc4 Nc6 Nf3".split(" ");
  const keys = [first.keys[0], ...replay(moves).map((m) => positionKey(m.after))];
  const transposed = { ...first, id: "other-order", moves, keys };
  expect(first.keys.at(-1)).toBe(transposed.keys.at(-1));
  expect(whiteVariations(first, [transposed])).toEqual([]);
});
