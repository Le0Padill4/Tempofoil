import { exerciseKey, type Exercise } from "./courses";
import type { Attempt } from "./learning";

// The queue may have been shortened by the clock. Only count actual first
// submissions that still match the exact scheduled decision after a sync.
export function sessionOutcomes(
  items: Exercise[],
  evidence: Record<string, number> | undefined,
  history: Attempt[],
) {
  return items.flatMap((q, index) => {
    const at = evidence?.[index];
    if (at === undefined) return [];
    const key = exerciseKey(q);
    const entry = history.findLast((a) => a.at === at && a.key === key);
    if (!entry) return [];
    const clean = entry.correct && !entry.assisted;
    const prior = clean ? history.findLast((a) => a.key === key && a.at < at) : undefined;
    return [
      {
        q,
        solved: entry.correct || entry.decision?.completed !== undefined,
        clean,
        assisted: entry.correct && entry.assisted,
        improved: !!prior && (!prior.correct || prior.assisted),
      },
    ];
  });
}
