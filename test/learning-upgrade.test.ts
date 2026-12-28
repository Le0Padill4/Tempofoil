import { test, expect } from "vitest";
import { initial, migrate } from "../src/application/profile";
import { freshAttempt } from "../src/application/practice";
import { checkpoint } from "../src/application/training";
import { book } from "../src/domain/courses";
import { firstUnprepared } from "../src/domain/repertoire-lab";
import { makeLine } from "../src/domain/repertoire";
import { parseOne } from "../src/domain/pgn";
test("a path assessment survives checkpoints and reloads with its own evidence", () => {
  const p = initial("es");
  const q = book[0];
  p.pathSettings = { daily: 3, weekly: 17, recovery: true, gamification: false };
  p.drill = { mode: "mixed", masteryTest: true, items: [q], index: 0, origin: "path", day: 2 };
  const at = Date.now();
  const next = checkpoint(
    p,
    p.drill,
    at,
    0,
    { ...freshAttempt(), answer: q.solutions[0] },
    { exercise: q, correct: true, assisted: false },
  );
  const stored = migrate(JSON.parse(JSON.stringify({ ...p, ...next })));
  expect(stored.study.history[0].masteryTest).toBe(true);
  expect(stored.drill).toMatchObject({ masteryTest: true, origin: "path" });
  expect(stored.pathSettings).toEqual(p.pathSettings);
});
test("review starts on the first decision with no prepared response in this exact position", () => {
  const line = makeLine("Caro", "w", ["e4", "c6", "d4", "d5", "e5"]);
  const game = parseOne("1. e4 c6 2. d4 d5 3. Nc3 dxe4 1/2-1/2", "w");
  expect(firstUnprepared(game, [line])).toBe(4);
  expect(firstUnprepared({ ...game, color: "b" }, [line])).toBeUndefined();
});
test("review keeps long personal lines past move ten", () => {
  const prefix = "e4 e5 Nf3 Nc6 Bb5 a6 Ba4 Nf6 O-O Be7 Re1 b5 Bb3 d6 c3 O-O h3 Nb8 d4 Nbd7";
  const g = parseOne(prefix + " a4 1-0", "w");
  expect(firstUnprepared(g, [makeLine("Lopez", "w", [...prefix.split(" "), "Nbd2"])])).toBe(20);
});
