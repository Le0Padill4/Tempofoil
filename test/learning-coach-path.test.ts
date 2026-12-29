import { readFileSync } from "node:fs";
import { gunzipSync } from "node:zlib";
import { Chess } from "chess.js";
import { it, expect } from "vitest";
import { initial, migrate } from "../src/application/profile";
import { openCourse } from "../src/application/deep-course";
import { pathHistory, pathDeck, studyQuestions } from "../src/application/learning-path";
import { lessonOptions } from "../src/application/lesson-suggestion";
import { exerciseKey } from "../src/domain/courses";
import { parseOne } from "../src/domain/pgn";
import type { Pack } from "../src/domain/deep-study";
import { type Report, review } from "../src/domain/learning";
import { packages, edition } from "../src/infrastructure/study-packs";
import { lessonLine, exact } from "../src/infrastructure/eco";
import { bookFor } from "../src/infrastructure/whiteBook";
import { askLearning, localTeacher } from "../src/infrastructure/integrations/learning-engine";
import type { LearningFacts } from "../src/application/integrations/learning-engine";

const now = Date.UTC(2026, 11, 17, 12);
const line = bookFor("w").families.find((f) => f.key === "Italian Game")?.main;
if (!line) throw Error("Italian Game unavailable");
function track(id: string) {
  const group = packages.find((p) => p.lines.includes(id));
  const pack: Pack = JSON.parse(gunzipSync(readFileSync("public/study/" + group?.id + ".gz")).toString());
  return pack.lines[id];
}
const italian = track(line.id);
const getNext = async (facts: LearningFacts) => {
  const result = await askLearning(
    localTeacher,
    "recommendNextLesson",
    { lang: "es", elo: 1200, facts },
    new AbortController().signal,
    false,
  );
  if (!result.data) throw Error(result.status);
  return result.data;
};
it.each(["w", "b"] as const)(
  "teaches, recalls, applies, extends, reviews, and tests the real deep track as %s",
  (side) => {
    const p = initial("es");
    const { model } = pathHistory(p, [], now, lessonLine);
    const deck = pathDeck(p, side, line, model, exact, undefined, italian);
    expect(deck.recall.length).toBeGreaterThanOrEqual(20);
    expect(deck.deep).toBe(true);
    expect(deck.exam).toHaveLength(5);
    expect(new Set(deck.exam.map((q) => q.fen)).size).toBe(deck.exam.length);
    for (const axis of [deck.learn, deck.recall, deck.apply, deck.extension, deck.review, deck.exam]) {
      expect(axis.length).toBeGreaterThan(0);
      for (const q of axis) {
        expect(q.line).toBe("deep-" + line.id);
        const board = new Chess(q.fen);
        expect(board.turn()).toBe(side);
        expect(q.solutions.length).toBeGreaterThan(0);
        for (const san of q.solutions) expect(board.moves()).toContain(san);
      }
    }
    const card = deck.recall[4];
    p.study = review(p.study, card, false, false, now - 200000);
    const preserved = migrate(JSON.parse(JSON.stringify(p)));
    const after = pathHistory(preserved, [], now, lessonLine).model;
    expect(after.group("family")[0]).toMatchObject({ label: line.familyEs, review: 1 });
    expect(after.group("opening")[0].label).toContain(line.eco);
    const retry = pathDeck(preserved, side, line, after, exact, undefined, italian, true);
    expect(retry.recommend).toBe(4);
    expect(exerciseKey(retry.review[0])).toEqual(exerciseKey(card));
    expect(retry.exam[0].fen).toEqual(card.fen);
    expect(retry.passed).toBe(0);
  },
);
it("tests the corrected continuation of historical mistakes without memorizing Fool’s mate", () => {
  const id = "c778c569b3e5aabd",
    fools = lessonLine(id);
  if (!fools) throw Error("missing Fool’s mate");
  const deck = studyQuestions(fools, "w", track(id));
  expect(deck.recall[1].solutions).not.toContain("g4");
  expect(deck.recall.length).toBeGreaterThanOrEqual(20);
});
it("uses interrupted first, then due, repeated mistakes, imported errors and new studies, offline", async () => {
  const p = initial("es");
  const game = parseOne("1. f3 e5 2. g4 Qh4# 0-1", "w");
  const board = new Chess();
  board.move("f3");
  board.move("e5");
  const row: Report = {
    game,
    covered: 0,
    total: 0,
    errors: [
      {
        fen: board.fen(),
        ply: 3,
        uci: "g2g4",
        color: "w",
        san: "g4",
        best: "e4",
        solutions: ["e4"],
        depth: 12,
        grade: "major",
        phase: "opening",
        loss: 80,
        explanation: { es: "Evita el mate", en: "Stop mate" },
      },
    ],
  };
  const options = () => lessonOptions(p, [row], now, new Set());
  const q = studyQuestions(line, "w", italian).recall[0];
  p.favorites = [line.id];
  expect((await getNext(options().facts)).kind).toBe("game");
  expect(
    (await getNext(lessonOptions(p, [{ ...row, game: { ...game, provider: "demo" } }], now, new Set()).facts))
      .kind,
  ).toBe("opening");
  p.study = review(p.study, q, false, false, now - 5000);
  p.study = review(p.study, q, false, false, now - 2000);
  expect((await getNext(options().facts)).kind).toBe("mistake");
  p.study.memory[exerciseKey(q)].card.dueAt = new Date(now);
  expect((await getNext(options().facts)).kind).toBe("review");
  p.deepStudy = { ...openCourse(line.id, "b", edition, italian), ply: 3, at: now };
  const pool = options();
  expect(pool.targets.get((await getNext(pool.facts)).id)).toMatchObject({ opening: line.id, side: "b" });
  expect(JSON.stringify(pool.facts)).not.toContain(game.id);
  expect(JSON.stringify(pool.facts)).not.toContain("fsrs:");
  expect(JSON.stringify(pool.facts)).not.toContain(q.fen);
  const lesson = await getNext({ completedSubjects: ["subject-fundamentals"] });
  expect(lesson.lessonId).toBeDefined();
  expect(lesson.lessonId).not.toEqual("subject-fundamentals");
});
