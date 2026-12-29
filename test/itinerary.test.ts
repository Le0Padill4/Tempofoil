import { expect, test } from "vitest";
import { book } from "../src/domain/courses";
import { offeredChoices, bindItinerary } from "../src/application/training-itinerary";
const base = { id: "a", kind: "opening" as const, title: "A", reason: "B" };
test("assignments are bound in engine order, no solutions or stale references", () => {
  const pool = [book[2], book[3]];
  expect(offeredChoices(pool)[0]).not.toHaveProperty("solutions");
  const assignments = bindItinerary(
    [
      { ...base, exerciseId: "choice-1" },
      { ...base, id: "b", exerciseId: "choice-1" },
      { ...base, id: "c", exerciseId: "choice-0" },
      { ...base, id: "d", gameId: "missing" },
      { ...base, id: "e", exerciseId: "choice-99" },
    ],
    pool,
    [],
    false,
  );
  expect(assignments.map((a) => a.exercise)).toEqual([pool[1], pool[0]]);
});
test("curriculum links need an available capability", () => {
  const act = { ...base, lessonId: "lesson-1" };
  expect(bindItinerary([act], [], [], false)).toEqual([]);
  expect(bindItinerary([act], [], [], true)[0].href).toBe("academy/lesson-1");
});
