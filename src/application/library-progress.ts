import { book, type Exercise, exerciseKey, type Line, lineDrills } from "../domain/courses";
import type { Study } from "../domain/learning";

// The same board can occur in more than one course. A saved card for a
// different response cannot establish recall of the move in this line.
const decisions = new Map<string, Exercise[]>();
for (const q of book) {
  if (q.line) decisions.set(q.line, [...(decisions.get(q.line) ?? []), q]);
}
export const decisionsFor = (line: Line) => decisions.get(line.id) ?? lineDrills(line);
export type ProgressFilter = "all" | "unseen" | "started" | "due" | "review";
export function positionProgress(items: Exercise[], study: Study, at: number) {
  const seen = new Set<string>();
  const due: Exercise[] = [];
  const unseen: Exercise[] = [];
  let learned = 0;
  for (const q of items) {
    const key = exerciseKey(q);
    if (seen.has(key)) continue;
    seen.add(key);
    const entry = study.memory[key];
    if (
      !entry?.card.reps ||
      entry.exercise.solutions.length !== 1 ||
      !q.solutions.includes(entry.exercise.solutions[0])
    ) {
      unseen.push(q);
    } else if (+entry.card.dueAt <= at) due.push(q);
    else if (entry.card.scheduleStatus === "review") learned++;
  }
  const total = seen.size;
  const attempted = total - unseen.length;
  const state: ProgressFilter = due.length
    ? "due"
    : !attempted
      ? "unseen"
      : learned === total
        ? "review"
        : "started";
  return { total, attempted, due: due.length, learned, state, resume: due.length ? due : unseen };
}
export type Progress = ReturnType<typeof positionProgress>;

export function commonPrefix(lines: Line[]) {
  const first = lines[0]?.moves ?? [];
  let i = 0;
  while (i < first.length && lines.every((line) => line.moves[i] === first[i])) i++;
  return i;
}
export function divergence(line: Line, family: Line[]) {
  return Math.max(
    0,
    ...family.filter((other) => other.id !== line.id).map((other) => commonPrefix([line, other])),
  );
}

// After the last shared prefix, start on the first decision for this side.
export function branchDrills(lines: Line[]) {
  const distinct = new Map<string, Exercise>();
  for (const line of lines) {
    const fork = divergence(line, lines);
    const q = decisionsFor(line).find((q) => (q.ply ?? 0) >= fork);
    if (q && !distinct.has(exerciseKey(q))) distinct.set(exerciseKey(q), q);
  }
  return Array.from(distinct.values());
}
