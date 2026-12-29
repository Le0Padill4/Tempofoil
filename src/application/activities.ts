import { snapshotValue } from "./snapshot-value";
import type { Profile } from "./profile";

type Drill = NonNullable<Profile["drill"]>;
type Daily = NonNullable<Profile["session"]>;
type Slots = Pick<Profile, "session" | "drill" | "pausedDrills" | "lastWorkout">;
export type Activity = { route: "lesson"; saved: Drill } | { route: "today"; saved: Daily };

// Retain complete checkpoints, including the original question order, assistance,
// evidence timestamps and prior seat. Saves with different progress are not duplicates.
export function parked(active: Drill | undefined, queue: (Drill | undefined)[]) {
  if (!queue.some((item) => item && item !== active && item.index < item.items.length)) return undefined;
  const seen = new Set(active ? [snapshotValue(active)] : []);
  const retained: Drill[] = [];
  for (const saved of queue) {
    if (!saved || saved.index >= saved.items.length || saved === active) continue;
    const id = snapshotValue(saved);
    if (seen.has(id)) continue;
    retained.push(saved);
    seen.add(id);
  }
  return retained.length ? retained : undefined;
}

export function keepDrill(p: Profile, next: Drill): Partial<Profile> {
  return {
    drill: next,
    lastWorkout: "lesson",
    pausedDrills: parked(next, [p.drill, ...(p.pausedDrills ?? [])]),
  };
}

// The active slot wins. An older parked lesson remains available after a
// different lesson completes, even if the learner already closed its summary.
export function activities(p: Slots): Activity[] {
  const list: Activity[] = [];
  if (p.drill && p.drill.index < p.drill.items.length) list.push({ route: "lesson", saved: p.drill });
  if (p.session && p.session.index < p.session.items.length) {
    const daily: Activity = { route: "today", saved: p.session };
    if (p.lastWorkout === "daily") list.unshift(daily);
    else list.push(daily);
  }
  for (const saved of p.pausedDrills ?? [])
    if (saved.index < saved.items.length) list.push({ route: "lesson", saved });
  return list;
}

// Academy checkpoints have their own format. Never reinterpret them as daily drills.
export function academyResume(p: Slots & Pick<Profile, "academy">) {
  const lesson = p.academy?.sessions.find((s) => s.id === p.academy?.active);
  if (!lesson || lesson.done) return;
  return { lesson, primary: p.lastWorkout === "academy" || !activities(p).length };
}
