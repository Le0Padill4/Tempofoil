import { describe, expect, it } from "vitest";
import { eventsFromHistory, sourcePrefix, toScheduled } from "../../src/application/pedagogy/history";
import { exerciseKey } from "../../src/domain/courses";
import { review, type Study } from "../../src/domain/learning";
import type { EducationalExercise } from "../../src/domain/pedagogy/exercise";
import {
  conceptMastery,
  creditedXp,
  type LearningEvent,
  masteryPolicy,
} from "../../src/domain/pedagogy/mastery";
import { buildTrainingPlan, weeklyReport } from "../../src/domain/pedagogy/plan";

const day = 86400000;
const t0 = Date.UTC(2026, 0, 5, 12);
const event = (over: Partial<LearningEvent> = {}): LearningEvent => ({
  at: t0,
  itemId: "i1",
  conceptIds: ["fork"],
  position: "p1",
  correct: true,
  hintLevel: 0,
  attempt: 1,
  context: "lesson",
  ...over,
});
const state = (events: LearningEvent[], now = t0 + 60 * day) => conceptMastery("fork", events, now).state;

describe("Concept mastery", () => {
  it("separates exposure, help, independence, retention, transfer and use", () => {
    expect(state([])).toBe("new");
    expect(state([event({ context: "view" })])).toBe("exposed");
    expect(state([event({ hintLevel: 3 })])).toBe("assisted");
    expect(state([event()])).toBe("demonstrated");
    const two = [event(), event({ itemId: "i2", position: "p2" })];
    expect(state(two)).toBe("independent");
    const kept = [...two, event({ at: t0 + 5 * day })];
    expect(state(kept)).toBe("retained");
    const moved = [...kept, event({ at: t0 + 6 * day, itemId: "i3", position: "p3", context: "transfer" })];
    expect(state(moved)).toBe("transferred");
    const used = [...moved, event({ at: t0 + 9 * day, itemId: "game", position: "p9", context: "game" })];
    expect(state(used)).toBe("applied");
  });
  it("asks for review after a miss and remembers the peak", () => {
    const m = conceptMastery("fork", [event(), event({ at: t0 + day, correct: false })], t0 + 2 * day);
    expect(m).toMatchObject({ state: "needs-review", peak: "demonstrated" });
  });
  it("ignores future events and repeated same-day answers", () => {
    expect(state([event({ at: t0 + day })], t0)).toBe("new");
    const spam = Array.from({ length: 20 }, (_, i) => event({ at: t0 + i * 60000, attempt: i + 1 }));
    expect(state(spam)).toBe("demonstrated");
    expect(conceptMastery("fork", spam, t0 + day).cleanFirstTries).toBe(1);
  });
  it("pays XP once per item and never for help or retries", () => {
    const first = event();
    expect(creditedXp(first, [])).toBe(masteryPolicy.xp);
    expect(creditedXp(event({ at: t0 + 3600000 }), [first])).toBe(0);
    expect(creditedXp(event({ hintLevel: 1 }), [])).toBe(0);
    expect(creditedXp(event({ attempt: 2 }), [])).toBe(0);
    expect(creditedXp(event({ at: t0 + 4 * day }), [first])).toBe(masteryPolicy.xp);
  });
});

const exercise: EducationalExercise = {
  id: "fork-1",
  version: 1,
  kind: "single",
  fen: "r3k3/8/8/1N6/8/8/8/4K3 w q - 0 1",
  orientation: "w",
  objective: { en: "Attack two pieces.", es: "Ataca dos piezas." },
  conceptIds: ["fork"],
  answer: { type: "move", solutions: ["Nc7+"] },
  alternatives: [],
  explanation: { en: "It attacks king and rook.", es: "Ataca rey y torre." },
  difficulty: 1,
  evidence: "board",
  source: { type: "academy", ref: "l" },
};
describe("Bridge to the existing scheduler", () => {
  it("stores the exercise in FSRS and reads it back as an event", () => {
    const q = toScheduled(exercise);
    if (!q) throw Error("move exercise expected");
    expect(q.source).toBe(sourcePrefix + "fork-1");
    let study: Study = { memory: {}, history: [] };
    study = review(study, q, false, false, t0);
    study = review(study, q, true, false, t0 + 60000);
    study = review(study, q, true, false, t0 + 9 * day);
    expect(Object.keys(study.memory)).toEqual([exerciseKey(q)]);
    const events = eventsFromHistory(study.history, (id) => (id === "fork-1" ? ["fork"] : undefined));
    expect(events.map((e) => [e.itemId, e.attempt, e.correct])).toEqual([
      ["fork-1", 1, false],
      ["fork-1", 2, true],
      ["fork-1", 1, true],
    ]);
    expect(events.every((e) => e.conceptIds[0] === "fork")).toBe(true);
  });
  it("derives concepts from old attempts and skips rows without a position", () => {
    const old = {
      at: t0,
      key: "k",
      correct: true,
      assisted: true,
      xp: 0,
      due: true,
      decision: { fen: exercise.fen, solutions: ["Nc7+"], kind: "tactic" as const },
    };
    const [e, ...rest] = eventsFromHistory([old, { ...old, key: "z", decision: undefined }]);
    expect(rest).toEqual([]);
    expect(e.conceptIds.length).toBeGreaterThan(0);
    expect(e.hintLevel).toBe(3);
  });
  it("does not schedule answers that are not moves", () => {
    expect(toScheduled({ ...exercise, answer: { type: "squares", squares: ["c7"] } })).toBeUndefined();
  });
});

describe("Plans and reports", () => {
  it("puts pending reviews first and stays inside the time budget", () => {
    const plan = buildTrainingPlan({
      days: 3,
      minutesPerDay: 20,
      ranked: [],
      lessons: [],
      catalog: [],
      concepts: [],
      due: Array.from({ length: 14 }, (_, i) => ({ id: "c" + i, day: -1 })),
    });
    expect(plan.days).toHaveLength(3);
    expect(plan.days[0].blocks[0]).toMatchObject({ type: "review" });
    expect(plan.days[0].blocks[0].refs).toHaveLength(10);
    expect(plan.days[1].blocks[0].refs).toHaveLength(4);
    for (const d of plan.days) expect(d.minutes).toBeLessThanOrEqual(20);
  });
  it("reports only what was recorded", () => {
    const empty = weeklyReport([], t0);
    expect(empty.activity.answers).toBe(0);
    expect(empty.summary).toHaveLength(1);
    const r = weeklyReport(
      [event({ at: t0 - day }), event({ at: t0 - day, itemId: "x", correct: false })],
      t0,
    );
    expect(r.activity).toMatchObject({ days: 1, answers: 2, cleanFirstTries: 1, xp: masteryPolicy.xp });
    expect(r.advanced).toEqual([{ conceptId: "fork", from: "new", to: "demonstrated" }]);
  });
});
