import { Chess, type Square } from "chess.js";
import { firstChange, londonDetour, londonEffect, numbered } from "../src/application/whiteCourse";
import { expect, test } from "vitest";
import { freshAttempt, lessonFrame, submitMove } from "../src/application/practice";
import { initial, migrate } from "../src/application/profile";
import { checkpoint } from "../src/application/training";
import { exerciseKey, replay } from "../src/domain/courses";
import { lesson } from "../src/domain/education";
import { londonLines } from "../src/domain/london";
import { byId } from "../src/infrastructure/eco";

test("The white London course starts with the full main line before four different replies", () => {
  expect(londonLines.map((line) => line.id)).toEqual([
    "c10facbb8c987e48",
    "823a17da3e67004d",
    "afc95f7cbfa3f22e",
    "896632988a647cc6",
    "8e9ba771b779dbe1",
  ]);
  expect(londonLines[0].moves.join(" ")).toBe("d4 d5 Nf3 Nf6 Bf4 c5 e3 Nc6 Nbd2 e6 c3");
  for (const lang of ["es", "en"] as const) {
    expect(new Set(londonLines.map((line) => line.title[lang].trim())).size).toBe(londonLines.length);
  }
});

test.each(londonLines)(
  "London $id has bilingual instruction for both sides and one concept check",
  (line) => {
    const { plan, title, notes, moves, check } = line;
    expect(moves).toEqual(byId.get(line.id)?.moves);
    expect(moves[0]).toBe("d4");
    expect(moves).toContain("Bf4");
    expect(notes).toHaveLength(moves.length);
    expect(check.choices).toHaveLength(3);
    expect(Number.isInteger(check.correct)).toBe(true);
    expect(check.correct).toBeGreaterThanOrEqual(0);
    expect(check.correct).toBeLessThan(check.choices.length);
    for (const lang of ["es", "en"] as const) {
      const choices = check.choices.map((choice) => choice[lang].trim().toLowerCase());
      expect(new Set(choices).size).toBe(3);
      for (const text of [title, plan, ...notes, check.question, ...check.choices, check.reason]) {
        expect(text[lang].trim()).not.toBe("");
        expect(text[lang]).not.toMatch(/\b(undefined|null|TODO|placeholder)\b/);
      }
    }
  },
);

test.each(londonLines)("London $id repeats the same white decisions from move one after reload", (line) => {
  const source = byId.get(line.id);
  if (!source) throw Error(`Missing London line ${line.id}`);
  let profile = initial("es");
  let now = Date.UTC(2026, 0, 1);
  const decisions = Math.ceil(source.moves.length / 2);
  for (const mode of ["guided", "recall"] as const) {
    const board = new Chess();
    const items = lesson(source, "w", mode, 1200);
    expect(items).toHaveLength(decisions);
    let previousReply: string | undefined;
    for (const [i, q] of items.entries()) {
      const ply = i * 2;
      const san = source.moves[ply];
      expect(source.warnings[ply]).toBeFalsy();
      expect(q.line).toBe(`eco-${line.id}`);
      expect(q.ply).toBe(ply);
      expect(q.solutions).toEqual([san]);
      expect(q.fen).toBe(board.fen());
      expect(q.last).toBe(previousReply);
      expect(board.turn()).toBe("w");
      if (mode === "recall") {
        const frame = lessonFrame(q, "", false);
        expect(frame.idea).toBeUndefined();
        expect(frame.arrows).toEqual([]);
      }
      const { attempt, assisted, correct, record } = submitMove(q, mode, freshAttempt(), san);
      expect(record && correct).toBe(true);
      expect(assisted).toBe(mode === "guided");
      const session = { items, mode, attempt };
      const answer = checkpoint(profile, session, now++, i, attempt, { exercise: q, correct, assisted });
      profile = migrate(JSON.parse(JSON.stringify({ ...profile, ...answer })));
      expect(profile.drill).toMatchObject({ mode, index: i, attempt: { answer: san } });
      expect(profile.study.memory[exerciseKey(q)].exercise.fen).toBe(q.fen);
      const played = board.move(san, { strict: true });
      expect(lessonFrame(q, attempt.answer, false).fen).toBe(played.after);
      expect(board.turn()).toBe("b");
      const next = checkpoint(profile, session, now++, i + 1, freshAttempt());
      profile = migrate(JSON.parse(JSON.stringify({ ...profile, ...next })));
      const reply = source.moves[ply + 1];
      if (reply) {
        previousReply = board.move(reply, { strict: true }).lan;
        expect(profile.drill?.items[i + 1].fen).toBe(board.fen());
      }
    }
    expect(board.fen()).toBe(source.fen);
    expect(profile.drill?.lastSolution).toBe(source.moves.at(-1));
    expect(Object.keys(profile.study.memory)).toHaveLength(decisions);
  }
  expect(profile.study.history).toHaveLength(2 * decisions);
});

test("Each London recap describes the position reached on its own branch", () => {
  const [main, capture, castle, blocked, queen] = londonLines;
  const end = (line: typeof main) => new Chess(replay(line.moves).at(-1)?.after);
  const answer = ({ check }: typeof main) => check.choices[check.correct];
  expect(main.moves.indexOf("Bf4")).toBeLessThan(main.moves.indexOf("e3"));
  expect(end(main).attackers("d4", "w")).toEqual(expect.arrayContaining(["c3", "e3"]));
  expect(answer(capture).es).toBe("e5");
  expect(end(capture).attackers("e5", "w")).toEqual(["f4"]);
  expect(answer(castle).en).toBe(castle.moves.at(-1));
  expect(end(castle).get("f1")).toBeUndefined();
  expect(end(castle).get("g1")).toBeUndefined();
  expect(answer(blocked).es).toContain("c8");
  expect(end(blocked).attackers("f5", "b")).not.toContain("c8");
  const board = end(queen);
  expect(board.attackers("b2", "b")).toContain("b6");
  expect(board.attackers("b2", "w")).toEqual([]);
  board.move("Qxb2", { strict: true });
  board.move("N" + answer(queen).es, { strict: true });
  expect(board.attackers("c7", "w")).toEqual(expect.arrayContaining(["b5", "f4"]));
});

test("A legal b4 detour does not play Black's reply or move the learner away from the start", () => {
  const source = byId.get(londonLines[0].id);
  if (!source) throw Error("Missing London main line");
  const [q] = lesson(source, "w", "recall");
  expect(new Chess(q.fen).moves()).toContain("b4");
  const outside = submitMove(q, "recall", freshAttempt(), "b4");
  expect(outside.correct).toBe(false);
  expect(lessonFrame(q, outside.attempt.answer, false)).toMatchObject({ side: "w", fen: q.fen });
  const retry = submitMove(q, "recall", outside.attempt, "d4");
  expect(retry).toMatchObject({ correct: true, record: false, attempt: { wins: 0 } });
});

test("Teaching arrows describe the real board and no blind title gives away a move", () => {
  for (const l of londonLines) {
    for (const [i, move] of replay(l.moves).entries()) {
      if (i % 2) continue;
      const game = new Chess(move.after);
      for (const lang of ["es", "en"] as const) {
        const text = l.recall[lang];
        expect(text).not.toMatch(/\b[A-Z]?[a-h][1-8]\b/);
        const impact = londonEffect(move.san, lang);
        if (!impact) continue;
        for (const path of impact.arrows) {
          expect(game.attackers(path.slice(2) as Square, "w")).toContain(path.slice(0, 2));
        }
      }
    }
  }
  expect(londonDetour(0, "b4", "d4", "es")).toContain("Polaca");
  expect(londonDetour(2, "Nf3", "Bf4", "es")).toContain("clásico");
  expect(londonDetour(2, "Bf4", "Nf3", "es")).toContain("otro orden");
  expect(numbered("Nbd2", 8, "es")).toBe("5.Cbd2");
  expect(numbered("Nf6", 3, "en")).toBe("2…Nf6");
  expect(firstChange(londonLines[1].moves, londonLines[0].moves, "es")).toBe("2.Af4 en lugar de Cf3");
});
