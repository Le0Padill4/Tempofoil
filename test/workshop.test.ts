import { Chess } from "chess.js";
import { expect, test } from "vitest";
import { initial, migrate } from "../src/application/profile";
import { replay } from "../src/domain/courses";
import { positionKey } from "../src/domain/eco";
import { review } from "../src/domain/learning";
import {
  boardLesson,
  countLessons,
  personalMistakes,
  workshopModes,
  workshopRecall,
} from "../src/domain/workshop";
import { modes, same } from "../src/domain/workshop-lessons";
import { continuations, through } from "../src/infrastructure/eco";

test("15 distinct interactive modes with replayable bilingual prompts, safe FSRS handoffs and no illegal diagrams", () => {
  expect(workshopModes).toHaveLength(15);
  let count = 0;
  const origins = new Set<string>();
  for (const mode of workshopModes) {
    if (mode === "retry") continue;
    expect(countLessons(mode)).toBeGreaterThan(1);
    for (let i = 0; i < countLessons(mode); i++) {
      const { lesson, last, moves, other } = boardLesson(mode, i);
      const id = mode + " " + i;
      for (const item of [modes[mode], lesson.ask, lesson.why, lesson.hint, ...(lesson.choices ?? [])]) {
        expect(item.en.trim(), id).toBeTruthy();
        expect(item.es.trim(), id).toBeTruthy();
      }
      expect(moves.map((m) => m.san).join(" "), id).toEqual(lesson.line);
      expect(moves[0].before).toEqual(last.after);
      expect(lesson.focus.length).toBeGreaterThan(0);
      const q = workshopRecall(mode, i);
      if (lesson.choices) {
        expect(q, id).toEqual([]);
        for (const lang of ["es", "en"] as const)
          expect(new Set(lesson.choices.map((c) => c[lang])).size).toBe(lesson.choices.length);
      } else {
        expect(q.length, id).toEqual(mode === "tactics" ? 2 : 1);
        const p = initial("es");
        for (const [j, a] of q.entries()) {
          expect(a.fen, id).toEqual(moves[j * 2].before);
          p.study = review(p.study, a, true, false, Date.now() + j);
        }
        expect(migrate(JSON.parse(JSON.stringify(p))).study.history, id).toHaveLength(q.length);
      }
      if (lesson.alternate)
        expect(replay([lesson.alternate.san], last.after)[0].san, id).not.toEqual(moves[0].san);
      if (mode === "transpose" && other)
        expect(positionKey(other) === positionKey(last.after)).toBe(lesson.choices?.[0] === same);
      if (mode === "structure" && other) expect(positionKey(other)).not.toBe(positionKey(last.after));
      if (mode === "beyond") {
        expect(through(last.after).length, id).toBeGreaterThan(0);
        expect(continuations(last.after), id).toHaveLength(0);
      }
      if (["tactics", "threat", "mistake"].includes(mode))
        expect(new Chess(moves.at(-1)?.after).isCheckmate(), id).toBe(true);
      if (mode === "mistake" && lesson.choices) {
        const alt = new Chess(last.after);
        alt.move(lesson.choices[1].en);
        expect(
          alt.moves().filter((move) => move.endsWith("#")),
          id,
        ).toEqual([]);
      }
      if (mode === "break") {
        const strike = moves[0];
        expect(strike.piece).toEqual("p");
        expect(new Chess(strike.after).attackers(lesson.focus[1], strike.color), id).toContain(strike.to);
      }
      count++;
      origins.add(mode + ":" + positionKey(last.after));
    }
  }
  expect(count).toBe(43);
  expect(origins.size).toBeGreaterThan(40);
});
test("missing examples cannot become a personal error, failed exercises are deduplicated and profile-filtered", () => {
  const q = workshopRecall("opening", 0)[0];
  let s = review(initial("es").study, q, true, false, 100);
  expect(personalMistakes(s, s.memory, new Set())).toEqual([]);
  s = review(review(s, q, false, false, 200), q, false, false, 300);
  expect(personalMistakes(s, s.memory, new Set())).toEqual([q]);
  expect(personalMistakes(s, {}, new Set())).toEqual([]);
  const personal = { ...q, kind: "game" as const, source: "game-1" };
  const analyzed = review(initial("en").study, personal, false, false, 200);
  expect(personalMistakes(analyzed, analyzed.memory, new Set())).toEqual([]);
  expect(personalMistakes(analyzed, analyzed.memory, new Set(["game-1"]))).toEqual([personal]);
});
