import { sameSeat } from "./learner";
import { distinct, dueList, workout, type Recommendation, type Study } from "../domain/learning";
import { exerciseKey, type Exercise } from "../domain/courses";
import type { Profile } from "./profile";
import type { Advice } from "./personalCoach";
import { estimateSeconds } from "./duration";

// The resume target must never change when a worker finishes a new game.
export function resumeTarget(p: Pick<Profile, "drill" | "session" | "lastWorkout">) {
  const drill = p.drill && p.drill.index < p.drill.items.length ? p.drill : undefined;
  const daily = p.session && p.session.index < p.session.items.length ? p.session : undefined;
  if (drill && (!daily || p.lastWorkout !== "daily")) return { route: "lesson", saved: drill };
  if (daily) return { route: "today", saved: daily };
}

export function previousPlayer(p: Pick<Profile, "games" | "sync">, items: Exercise[], index: number) {
  const games = new Map(p.games.map((g) => [g.id, g]));
  for (const q of items.slice(index)) {
    if (!q.source) continue;
    const game = games.get(q.source);
    if (!sameSeat(q, game, p.sync)) {
      const white = q.fen.split(" ")[1] === "w";
      return { white, name: white ? game?.white : game?.black };
    }
  }
}
export function guide(
  p: Profile,
  memory: Study["memory"],
  ranked: Recommendation[],
  now: number,
  planned: Exercise[],
  picks: Advice[],
) {
  const resume = resumeTarget(p);
  if (resume)
    return { ...resume, items: resume.saved.items, index: resume.saved.index, budget: resume.saved.budget };
  const seconds = p.sessionSeconds;
  const count =
    p.decisions ??
    (seconds ? Math.min(15, Math.max(3, Math.floor(seconds / Math.max(45, estimateSeconds(p))))) : 5);
  const due = dueList(memory, now);
  const eligible = (q: Exercise) => !memory[exerciseKey(q)] || +memory[exerciseKey(q)].card.dueAt <= now;
  const advice = picks.find((pick) => pick.items.some(eligible));
  const focus = advice?.items.filter(eligible) ?? [];
  const base = workout(memory, ranked, count, now, planned);
  const distinctPool = distinct([
    ...focus.slice(0, 1),
    ...due.slice(0, Math.ceil(count / 3)),
    ...planned.filter(eligible).slice(0, 1),
    ...ranked
      .filter((r) => r.loss > 0 && eligible(r.exercise))
      .slice(0, 1)
      .map((r) => r.exercise),
    ...picks.slice(1).flatMap((a) => a.items.filter(eligible).slice(0, 1)),
    ...focus,
    ...base,
  ]);
  return {
    items: distinctPool.slice(0, count),
    index: 0,
    budget: seconds,
    advice,
    route: "today",
    saved: undefined,
  };
}
