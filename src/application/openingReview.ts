import { newMemory, type Study } from "../domain/learning";
import { exerciseKey, type Exercise, type Color } from "../domain/courses";
import { walk, type Branch } from "./variationTree";

// Demonstrations may queue a review but never give grades or change stability.
export function queueDemonstration(study: Study, q: Exercise, at: number): Study {
  const key = exerciseKey(q);
  const prior = study.memory[key];
  if (prior?.demoMiss) return study;
  return { ...study, memory: { ...study.memory, [key]: { ...(prior ?? newMemory(q, at)), demoMiss: true } } };
}

// A retry within the same attempt is not graded again. Only a later,
// unaided first try retires a mistake. Keep independent FSRS due dates.
export function missedOpenings(study: Study) {
  const pending = new Map<string, Exercise>();
  for (const a of study.history) {
    if (a.correct) {
      if (!a.assisted) pending.delete(a.key);
    } else {
      const q = study.memory[a.key]?.exercise;
      if (q?.kind === "opening" || q?.kind === "personal") {
        pending.delete(a.key);
        pending.set(a.key, q);
      }
    }
  }
  for (const [key, m] of Object.entries(study.memory)) {
    if (m.demoMiss && m.exercise.kind === "opening") pending.set(key, m.exercise);
  }
  return [...pending.values()];
}

export function nextMistake(items: Exercise[], root: Branch, color: Color) {
  for (const q of items) {
    if (q.fen.split(" ")[1] !== color || q.line !== "shuffle-" + root.line.id || !q.order) continue;
    const position = walk(root, q.order)?.at(-1);
    if (position?.fen === q.fen && position.next.size && q.solutions.some((s) => position.next.has(s)))
      return q.order;
  }
}
