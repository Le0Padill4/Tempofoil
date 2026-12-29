import type { Exercise } from "../../domain/courses.ts";
import { positionKey } from "../../domain/eco.ts";
import type { Attempt } from "../../domain/learning.ts";
import { legalMove, validFen } from "../../domain/pedagogy/board.ts";
import { unique } from "../../domain/pedagogy/contracts.ts";
import type { EducationalExercise } from "../../domain/pedagogy/exercise.ts";
import { movePoints } from "../../domain/pedagogy/explain.ts";
import type { LearningContext, LearningEvent } from "../../domain/pedagogy/mastery.ts";

/** Marks academy items inside the existing `Exercise.source`, which is a free string. */
export const sourcePrefix = "academy:";
const kinds: Record<EducationalExercise["kind"], Exercise["kind"]> = {
  single: "tactic",
  sequence: "tactic",
  opening: "opening",
  strategy: "tactic",
  defense: "tactic",
  correction: "game",
  transfer: "tactic",
  squares: "tactic",
  choice: "tactic",
};
/**
 * Convert to the exercise the existing FSRS scheduler stores. Only the first
 * decision is scheduled. Square and choice answers have no equivalent there.
 */
export function toScheduled(e: EducationalExercise): Exercise | undefined {
  if (e.answer.type !== "move") return;
  return {
    fen: e.fen,
    solutions: [...e.answer.solutions],
    title: e.objective,
    detail: e.objective,
    hint: e.explanation,
    kind: kinds[e.kind],
    source: sourcePrefix + e.id,
    objective: e.kind === "opening" ? "decision" : "tactic",
  };
}

const hour = 3600000;
/**
 * Read stored attempts as learning events. Old rows have no concept, so it is
 * looked up by exercise id and otherwise derived from the solution on the board.
 */
export function eventsFromHistory(
  history: readonly Attempt[],
  conceptsOf: (exerciseId: string) => string[] | undefined = () => undefined,
): LearningEvent[] {
  const session = new Map<string, { at: number; attempt: number }>();
  const derived = new Map<string, string[]>();
  return history
    .toSorted((l, r) => l.at - r.at)
    .flatMap((a): LearningEvent[] => {
      const d = a.decision;
      if (!d || !validFen(d.fen)) return [];
      const last = session.get(a.key);
      // A new try within the hour belongs to the same session and is not a first attempt.
      const attempt = last && a.at - last.at < hour ? last.attempt + 1 : 1;
      session.set(a.key, { at: a.at, attempt });
      const id = d.source?.startsWith(sourcePrefix) ? d.source.slice(sourcePrefix.length) : undefined;
      let conceptIds = id ? conceptsOf(id) : undefined;
      if (!conceptIds) {
        conceptIds = derived.get(a.key);
        if (!conceptIds) {
          const m = d.solutions[0] ? legalMove(d.fen, d.solutions[0]) : undefined;
          conceptIds = unique([
            ...(d.kind === "opening" || d.kind === "personal" ? ["opening-move-order"] : []),
            ...(m ? (movePoints(m)[0]?.conceptIds ?? []) : []),
          ]);
          derived.set(a.key, conceptIds);
        }
      }
      const context: LearningContext = d.applied || a.masteryTest ? "transfer" : a.due ? "review" : "lesson";
      return [
        {
          at: a.at,
          itemId: id ?? a.key,
          conceptIds,
          position: positionKey(d.fen),
          correct: a.correct,
          // The old model has a single hint, so its real level is unknown. Count it as strong help.
          hintLevel: a.hinted || a.assisted ? 3 : 0,
          attempt,
          context,
        },
      ];
    });
}
