import { describe, expect, test } from "vitest";
import { decisionsFor, positionProgress } from "../src/application/library-progress";
import { courses, exerciseKey } from "../src/domain/courses";
import { newMemory, review, type Study } from "../src/domain/learning";

const empty: Study = { memory: {}, history: [] };
const now = Date.UTC(2026, 11, 27);
const italian = decisionsFor(courses[0]);
const summary = (study: Study, at = now) => positionProgress(italian, study, at);

describe("opening progress", () => {
  test("review due positions separately before resuming unseen decisions", () => {
    const good = review(empty, italian[0], true, false, now);
    const miss = review(good, italian[3], false, false, now);
    expect(summary(miss).attempted).toBe(2);
    expect(summary(miss).resume[0]).toBe(italian[1]);
    const due = summary(miss, +miss.memory[exerciseKey(italian[3])].card.dueAt);
    expect(due.state).toBe("due");
    expect(due.resume).toEqual([italian[3]]);
  });
  test("guided exposure, queued cards and incompatible lines do not imply mastery", () => {
    const guided = italian.reduce((state, q) => review(state, q, true, true, now), empty);
    expect(summary(guided).learned).toBe(0);
    expect(summary(guided).state).toBe("started");
    const other = review(empty, { ...italian[0], solutions: ["d4"] }, true, false, now);
    other.memory[exerciseKey(italian[1])] = newMemory(italian[1], now);
    expect(summary(other).state).toBe("unseen");
    expect(summary(other).resume).toEqual(italian);
  });
  test("shared positions count once, including clock differences", () => {
    const good = review(empty, italian[0], true, false, now);
    const alternate = { ...italian[0], fen: italian[0].fen.replace(/0 1$/, "4 3") };
    expect(positionProgress([italian[0], alternate], good, now)).toMatchObject({ total: 1, attempted: 1 });
    expect(positionProgress([...italian, ...decisionsFor(courses[1])], good, now).attempted).toBe(1);
  });
});

test("learned requires every position in review and lapses take priority", () => {
  let study = empty;
  let at = now;
  for (let round = 0; round < 3; round++) {
    for (const q of italian) study = review(study, q, true, false, at);
    if (summary(study, at).state === "review") break;
    at = Math.max(...Object.values(study.memory).map((item) => +item.card.dueAt));
  }
  expect(summary(study, at)).toMatchObject({ learned: italian.length, state: "review", resume: [] });
  const first = italian[0];
  const lapse = review(study, first, false, false, at + 500);
  const due = +lapse.memory[exerciseKey(first)].card.dueAt;
  expect(summary(lapse, due)).toMatchObject({ state: "due", resume: [first] });
});
