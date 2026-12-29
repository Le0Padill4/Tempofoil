import type { LearningOutput } from "./integrations/learning-engine";
import { exerciseKey, type Exercise } from "../domain/courses";
import type { Game } from "../domain/game";

type Activity = LearningOutput["generateTrainingPlan"]["activities"][number];
export type Assignment = { activity: Activity; game?: Game; exercise?: Exercise; href?: string };

// These short IDs only have meaning in a single immutable request. Memory keys
// can contain answers and must not be placed in URLs or UI descriptions.
export function offeredChoices(pool: Exercise[]) {
  return pool.map((q, i) => ({
    id: "choice-" + i,
    fen: q.fen,
    gameId: q.source,
    ply: q.ply === undefined ? undefined : q.ply + 1,
    openingId: q.line,
    kind: q.kind,
  }));
}
// Resolve references, never score or reorder the provider's selections.
// Public game and analysis plies start at 1, exercise offsets at 0.
export function bindItinerary(activities: Activity[], pool: Exercise[], games: Game[], hasLessons: boolean) {
  const seen = new Set<string>();
  const results: Assignment[] = [];
  for (const activity of activities) {
    const game = activity.gameId
      ? games.find((g) => g.id === activity.gameId && g.provider !== "demo")
      : undefined;
    if (activity.gameId && !game) continue;
    if (activity.ply && (!game || game.moves.length < activity.ply)) continue;
    if (activity.lessonId && hasLessons) {
      results.push({ activity, game, href: "academy/" + encodeURIComponent(activity.lessonId) });
      continue;
    }
    if (!activity.exerciseId && !game && !activity.openingId) continue;
    if (activity.kind === "game" && game) {
      results.push({ activity, game, href: "analysis/" + game.id + "/" + ((activity.ply ?? 1) - 1) });
      continue;
    }
    const exercise = pool.find(
      (q, i) =>
        (!activity.exerciseId || activity.exerciseId === "choice-" + i) &&
        (!activity.gameId || activity.gameId === q.source) &&
        (!activity.ply || q.ply === activity.ply - 1) &&
        (!activity.openingId || q.line === activity.openingId || q.line === "eco-" + activity.openingId),
    );
    if (exercise && !seen.has(exerciseKey(exercise))) {
      seen.add(exerciseKey(exercise));
      results.push({ activity, game, exercise });
    }
  }
  return results;
}
