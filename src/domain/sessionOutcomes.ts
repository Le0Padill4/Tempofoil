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

// A skipped position has no recorded submission. A missing history entry after
// sync is different: don't quietly award it or tell the learner they skipped it.
export function summarizeSession(
  items: Exercise[],
  evidence: Record<string, number> | undefined,
  history: Attempt[],
) {
  const outcomes = sessionOutcomes(items, evidence, history);
  const skipped = items.filter((_, index) => evidence?.[index] === undefined).length;
  const independent = outcomes.filter((r) => r.clean).length;
  const assisted = outcomes.filter((r) => r.assisted).length;
  const corrected = outcomes.filter((r) => r.solved && !r.clean && !r.assisted).length;
  const solved = independent + assisted + corrected;
  return {
    outcomes,
    independent,
    assisted,
    corrected,
    skipped,
    unsolved: outcomes.length - solved,
    unverified: items.length - skipped - outcomes.length,
    complete: solved > 0 && solved === items.length,
  };
}
