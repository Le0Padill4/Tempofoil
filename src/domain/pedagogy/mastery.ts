import { type Confidence, unique } from "./contracts.ts";

export type LearningContext = "view" | "lesson" | "review" | "transfer" | "game";
/** One observed event. Existing `Attempt` rows are converted by the application adapter. */
export type LearningEvent = {
  at: number;
  itemId: string;
  conceptIds: string[];
  /** Clock-free position, so practice on one board is not mistaken for transfer. */
  position: string;
  correct: boolean;
  /** Highest hint level disclosed before answering, 0 to 4. */
  hintLevel: 0 | 1 | 2 | 3 | 4;
  /** 1 for the first try of a session on this item. */
  attempt: number;
  context: LearningContext;
};
export const masteryStates = [
  "new",
  "exposed",
  "assisted",
  "demonstrated",
  "independent",
  "retained",
  "transferred",
  "applied",
  "needs-review",
] as const;
export type MasteryState = (typeof masteryStates)[number];
export const masteryPolicy = {
  /** Shortest gap between two clean successes that counts as delayed recall. */
  retentionMs: 3 * 86400000,
  /** Clean first tries on different positions before a concept counts as independent. */
  positions: 2,
  xp: 10,
} as const;

const clean = (e: LearningEvent) => e.correct && e.attempt === 1 && e.hintLevel === 0 && e.context !== "view";
export type ConceptMastery = {
  conceptId: string;
  state: MasteryState;
  /** Highest state ever reached, kept when a later miss asks for review. */
  peak: MasteryState;
  firstTries: number;
  cleanFirstTries: number;
  assisted: number;
  /** Items failed on two or more different occasions. */
  repeatedMistakes: string[];
  positions: number;
  delayedRecalls: number;
  /** Longest gap survived by a clean success, in days. */
  stabilityDays: number;
  /** Smoothed clean rate, meant for ordering and not for display as a percentage. */
  score: number;
  confidence: Confidence;
  lastAt?: number;
};

export function conceptMastery(
  conceptId: string,
  events: readonly LearningEvent[],
  now: number,
): ConceptMastery {
  const list = events
    .filter((e) => e.conceptIds.includes(conceptId) && e.at <= now)
    .toSorted((l, r) => l.at - r.at);
  const tries = list.filter((e) => e.context !== "view" && e.attempt === 1);
  const good = list.filter(clean);
  const helped = list.filter((e) => e.correct && !clean(e) && e.context !== "view");
  // A gap is measured between clean successes on the same item.
  let delayedRecalls = 0,
    longest = 0;
  const previous = new Map<string, number>();
  for (const e of list) {
    if (e.context === "view") continue;
    if (!clean(e)) {
      if (!e.correct) previous.delete(e.itemId);
      continue;
    }
    const last = previous.get(e.itemId);
    if (last !== undefined && e.at - last >= masteryPolicy.retentionMs) {
      delayedRecalls++;
      longest = Math.max(longest, e.at - last);
    }
    // Repeating the same day does not reset the clock of the first success.
    if (last === undefined || e.at - last >= masteryPolicy.retentionMs) previous.set(e.itemId, e.at);
  }
  const positions = unique(good.map((e) => e.position)).length;
  const firstClean = good[0];
  const transferred = good.some(
    (e) => e.context === "transfer" && list.some((p) => p.at < e.at && p.position !== e.position && clean(p)),
  );
  // Applied means a later real game, after the concept was solved alone.
  const applied = good.some(
    (e) => e.context === "game" && !!firstClean && firstClean.context !== "game" && e.at > firstClean.at,
  );
  let peak: MasteryState = "new";
  if (list.length) peak = "exposed";
  if (helped.some((e) => e.hintLevel > 0 || e.attempt > 1)) peak = "assisted";
  if (good.length) peak = "demonstrated";
  if (positions >= masteryPolicy.positions) peak = "independent";
  if (delayedRecalls) peak = "retained";
  if (transferred && delayedRecalls) peak = "transferred";
  if (applied && delayedRecalls) peak = "applied";
  const recent = tries.slice(-3);
  const slipping = recent.length > 0 && !recent[recent.length - 1].correct;
  const misses = new Map<string, Set<number>>();
  for (const e of tries)
    if (!e.correct) misses.set(e.itemId, (misses.get(e.itemId) ?? new Set()).add(Math.floor(e.at / 3600000)));
  const n = tries.length;
  return {
    conceptId,
    state: slipping && good.length ? "needs-review" : peak,
    peak,
    firstTries: n,
    cleanFirstTries: good.length,
    assisted: helped.length,
    repeatedMistakes: [...misses].filter(([, s]) => s.size >= 2).map(([id]) => id),
    positions,
    delayedRecalls,
    stabilityDays: Math.floor(longest / 86400000),
    score: (good.length + helped.filter((e) => e.attempt === 1).length * 0.25 + 1) / (n + 2),
    confidence: n >= 12 ? "supported" : n ? "tentative" : "none",
    lastAt: list.at(-1)?.at,
  };
}
export function masteryIndex(events: readonly LearningEvent[], now: number, ids?: readonly string[]) {
  return new Map(
    (ids ?? unique(events.flatMap((e) => e.conceptIds))).map((id) => [id, conceptMastery(id, events, now)]),
  );
}
export const secure = (m: ConceptMastery | undefined) =>
  !!m && ["independent", "retained", "transferred", "applied"].includes(m.state);
/** XP for one event given the earlier history. A retry, a hint or a second clean try the same day earns nothing. */
export function creditedXp(event: LearningEvent, history: readonly LearningEvent[]) {
  if (!clean(event) || event.context === "game") return 0;
  const index = history.indexOf(event);
  const recent = history.some(
    (e, i) =>
      e.itemId === event.itemId &&
      (e.at < event.at || (e.at === event.at && i < index)) &&
      e.context !== "view" &&
      event.at - e.at < masteryPolicy.retentionMs,
  );
  return recent ? 0 : masteryPolicy.xp;
}
