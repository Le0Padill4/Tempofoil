import { Chess, type Square } from "chess.js";
import { expect, test } from "vitest";
import { coach } from "../src/domain/coach";
import { book, puzzles, replay, type Exercise } from "../src/domain/courses";
import { extras } from "../src/domain/extras";

function position(line: string): Exercise {
  const result = replay(line.split(" ")).at(-1);
  if (!result) throw Error("Missing fixture");
  return { ...book[0], fen: result.before, solutions: [result.san] };
}

test("The Italian and Spanish require distinct plans from the very same board", () => {
  const italian = position("e4 e5 Nf3 Nc6 Bc4");
  const spanish = { ...italian, solutions: ["Bb5", "Bc4"] };
  expect(coach(italian, "es")).toMatchObject({
    marks: ["f7", "d5"],
    why: expect.stringMatching(/alfil ataca f7.*d5/),
    piece: expect.stringContaining("alfil de f1"),
    check: { answer: "f7" },
  });
  expect(coach(spanish, "es")).toMatchObject({
    marks: ["c6", "e5"],
    why: expect.stringMatching(/caballo de c6.*e5/),
    check: { answer: "e5" },
  });
  expect(coach(spanish, "en").goal).toContain("defender");
  expect(coach(italian, "en").why).toContain("bishop attacks f7");
  // A similarly placed bishop does not necessarily have a clear diagonal.
  const blocked = coach(position("e4 e6 Bc4"), "es");
  expect(blocked.why).toMatch(/atacas el peón de e6.*d7, f7/);
  expect(blocked.marks).not.toContain("f7");
});

test("Teaching content follows the actual position and the solution rather than the label or previous order", () => {
  const caro = position("e4 c6 d4 d5 e5");
  const transposed = position("d4 d5 e4 c6 e5");
  expect(coach(caro, "es")).toEqual(coach(transposed, "es"));
  expect(coach(caro, "en").check?.answer).toBe("d4");
  expect(coach(caro, "es").why).toMatch(/f6.*d4/);
  const forced = position("f3 e5 g4 Qh4#");
  const q = { ...forced, hint: { en: "The historical move is g4", es: "El error es g4" } };
  expect(coach(q, "es").check?.answer).toBe("h4");
  expect(coach(position("e4 e5 Bc4 Nc6 Qh5 Nf6 Qxf7#"), "es").check?.answer).toBe("c4");
  expect(coach(q, "es").why).toContain("mate");
  expect(coach(q, "es").goal).not.toContain("g4");
  expect(coach(q, "es").marks).toEqual(["e1", "h4"]);
});

test.each([
  ["e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 a6", /b5.*caballos/],
  ["d4 d5 c4", /d5.*e4/],
  ["d4 d5 Nf3 Nf6 Bf4", /e5.*d4.*e3/],
  ["e4 e6 d4 d5 e5 c5", /d4.*e5/],
  ["e4 c6 d4 d5 e5 Bf5", /e4.*e6/],
  ["e4 e5 Nf3 Nc6 Bc4 Nf6 d3 Bc5 O-O", /rey a g1.*torre.*f1/],
  ["e4 a6 e5 d5 exd6", /d5 al paso/],
])("Positional feedback is specific to %s", (line, expected) => {
  expect(coach(position(line), "es").why).toMatch(expected);
});

test("The two hints never expose SAN or destination. Each control quiz has exactly one defensible answer", () => {
  const slots = new Set<number>();
  for (const q of [...book, ...puzzles, ...extras]) {
    const board = new Chess(q.fen);
    const m = board.move(q.solutions[0]);
    const es = coach(q, "es");
    const en = coach(q, "en");
    expect(es.goal).not.toEqual(en.goal);
    expect(es.marks).toEqual(en.marks);
    expect(es.check?.choices).toEqual(en.check?.choices);
    for (const r of [es, en]) {
      expect(r.goal).not.toMatch(/[a-h][1-8]|O-O/);
      expect(r.piece).toContain(m.from);
      expect(r.piece).not.toContain(m.to);
      expect(r.why).not.toMatch(/undefined|null/);
      expect(r.why.split(" ").length).toBeLessThanOrEqual(30);
      expect(r.marks.length).toBeGreaterThan(0);
      expect(r.marks.every((sq) => /^[a-h][1-8]$/.test(sq))).toBe(true);
      const quiz = r.check;
      if (!quiz) throw Error(q.fen);
      const { choices, answer, prompt } = quiz;
      expect(new Set(choices).size).toBe(3);
      expect(choices).toContain(answer);
      expect(answer).toMatch(/^[a-h][1-8]$/);
      slots.add(choices.indexOf(answer));
      if (prompt.startsWith("Which square does")) {
        const controlled = choices.filter((sq) => board.attackers(sq as Square, m.color).includes(m.to));
        expect(controlled).toEqual([answer]);
      }
    }
  }
  expect(slots.size).toBe(3);
});

test("Recapture questions respect pins and do not mistake pressure for legality", () => {
  const pinned = { ...book[0], fen: "4k3/4n3/8/3p4/2P5/8/8/4R1K1 w - - 0 1", solutions: ["cxd5"] };
  expect(coach(pinned, "es").why).toMatch(/e7.*jaque/);
  expect(coach(pinned, "es").marks).toEqual(["d5", "e7"]);
  const free = { ...pinned, fen: "4k3/4n3/8/3p4/2P5/8/8/R5K1 w - - 0 1" };
  expect(coach(free, "en").why).toMatch(/recapture from e7/);
  expect(coach(free, "es").check?.answer).toBe("e7");
});
