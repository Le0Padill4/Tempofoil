import { it, expect } from "vitest";
import { Chess } from "chess.js";
import { initial, migrate } from "../src/application/profile";
import { pathChoices, pathHistory, pathDeck, beyond } from "../src/application/learning-path";
import { exact, lessonLine } from "../src/infrastructure/eco";
import { bookFor } from "../src/infrastructure/whiteBook";
import { lesson } from "../src/domain/education";
import { exerciseKey } from "../src/domain/courses";
import { review, type Attempt } from "../src/domain/learning";
import { assessRecall, mastery, type Dimension } from "../src/domain/path-mastery";
import { defaults, milestones } from "../src/domain/path-rewards";
import { makeLine } from "../src/domain/repertoire";
import { mergeProfiles } from "../src/application/sync";

const day = 86400000,
  now = new Date(2026, 11, 17, 12).getTime();
const base = bookFor("w").families.find((f) => f.key === "Italian Game")?.main;
if (!base) throw Error("Italian");
const [first, second, third] = lesson(base, "w", "recall");
const seed = review(initial("es").study, first, true, false, now - 18 * day);
const entry = seed.memory[exerciseKey(first)];
const reviewed = { ...entry, card: { ...entry.card, scheduledDays: 14, dueAt: new Date(now + day) } };
const attempts = [18, 10, 2].map((days) => ({ ...seed.history[0], at: now - days * day }));
const tested = attempts.map((a, i) => ({ ...a, masteryTest: i === 2 }));
it("requires spaced independent retrieval and a test or verified transfer, and demotes misses and due cards", () => {
  const grade = (events: Attempt[], transfer = false) => assessRecall(reviewed, events, now, transfer).state;
  expect(grade([])).toBe("fresh");
  expect(grade([{ ...attempts[0], assisted: true }])).toBe("introduced");
  expect(grade([tested[2]], true)).toBe("learning");
  expect(grade([tested[2], tested[2], tested[2]])).toBe("learning");
  expect(grade(attempts)).toBe("retained");
  expect(grade(attempts, true)).toBe("mastered");
  expect(grade(tested)).toBe("mastered");
  expect(grade([...tested, { ...attempts[0], at: now, assisted: true }])).toBe("learning");
  expect(grade([...tested, { ...attempts[0], at: now, correct: false }])).toBe("review");
  expect(assessRecall(reviewed, tested, now + day).state).toBe("review");
});
it("reports all mastery dimensions and requires varied replies at family level", () => {
  const study = { memory: { [exerciseKey(first)]: reviewed }, history: tested };
  const model = mastery(study, now, lessonLine, "es", new Set());
  const dimensions: Dimension[] = [
    "position",
    "decision",
    "variation",
    "opening",
    "family",
    "color",
    "theme",
    "structure",
  ];
  for (const axis of dimensions) expect(model.group(axis)[0]).toMatchObject({ total: 1, mastered: 1 });
  expect(model.group("family")[0].state).toBe("retained");
  expect(model.group("decision")[0].state).toBe("mastered");
  expect(model.fading[0].q).toBe(first);
});
it("does not farm XP, duplicate badges or count a missed day when recovering a streak", () => {
  let s = initial("es").study;
  for (const [i, q] of [first, second, third].entries())
    s = review(s, q, true, false, now - (i === 0 ? 2 * day : 1) + i - 2);
  s = review(s, third, true, false, now);
  const score = milestones(
    [...s.history, ...s.history],
    now,
    { ...defaults, daily: 2, recovery: true },
    (id) => lessonLine(id)?.family,
  );
  expect(score).toMatchObject({
    xp: 30,
    daily: 2,
    record: 2,
    best: 1,
    streak: 2,
    recovered: true,
    reviews: 0,
  });
  expect(score.badges.map((b) => b.name)).toEqual(["family-Italian Game", "first"]);
  expect(milestones(s.history, now, defaults, () => undefined).streak).toBe(1);
});
it("all six nodes produce legal training moves for both colors, preserve optional settings and skip illegal continuation after mate", () => {
  for (const color of ["w", "b"] as const) {
    const p = initial("es");
    p.pathSettings = { ...defaults, side: color, focus: base.id };
    const { model } = pathHistory(p, [], now, lessonLine);
    const line = pathChoices(p, color, lessonLine, base)[0];
    expect(line).toBe(base);
    const deck = pathDeck(p, color, line, model, exact);
    expect(deck.recommend).toBe(0);
    for (const set of [deck.learn, deck.recall, deck.apply, deck.extension, deck.review, deck.exam]) {
      expect(set.length).toBeGreaterThan(0);
      for (const q of set) {
        const b = new Chess(q.fen);
        expect(b.turn()).toBe(color);
        for (const san of q.solutions) expect(b.moves()).toContain(san);
      }
    }
    const clone = migrate(JSON.parse(JSON.stringify(p)));
    expect(mergeProfiles(p, clone, "server").pathSettings).toEqual(p.pathSettings);
  }
  const mate = exact("f3 e5 g4 Qh4#".split(" "))[0];
  expect(beyond(mate, "w")).toEqual([]);
});
it("prioritizes failed cards and uses personal repertoire recall without fabricating continuations", () => {
  const p = initial("en");
  p.lines = [makeLine("Choice", "b", ["d4", "Nf6"])];
  p.study = review(p.study, first, false, false, now - 100);
  const { model } = pathHistory(p, [], now, lessonLine);
  const deck = pathDeck(p, "b", base, model, exact, p.lines[0].id);
  expect(deck.recommend).toBe(4);
  expect(deck.review).toContain(first);
  expect(deck.recall[0].solutions).toEqual(["Nf6"]);
  expect(deck.extension).toEqual([]);
});
