import { day, type Attempt } from "./learning";
export type Goals = {
  focus?: string;
  side?: "w" | "b";
  daily: number;
  weekly: number;
  gamification: boolean;
  recovery: boolean;
};
export const defaults: Goals = { daily: 5, weekly: 25, gamification: true, recovery: false };
export function milestones(
  history: Attempt[],
  now: number,
  goals: Goals,
  family: (id: string) => string | undefined,
) {
  const today = day(now);
  const week = today - ((new Date(now).getDay() + 6) % 7);
  const byDay = new Map<number, Set<string>>();
  const badges = new Map<string, { name: string; at: number }>();
  const openings = new Map<string, Set<string>>();
  const earned = new Set<string>();
  let xp = 0,
    previous = 0,
    weekTotal = 0,
    weekXp = 0,
    reviews = 0;
  const award = (name: string, at: number) => {
    if (!badges.has(name)) badges.set(name, { name, at });
  };
  for (const a of history) {
    if (a.at > now || a.assisted || !a.correct || !a.due || a.xp <= 0) continue;
    const event = a.at + "@" + a.key;
    if (earned.has(event)) continue;
    earned.add(event);
    xp += a.xp;
    const date = day(a.at);
    const done = byDay.get(date) ?? new Set<string>();
    if (!done.has(a.key)) {
      if (date >= week) {
        weekTotal++;
        weekXp += a.xp;
      } else if (date >= week - 7) previous++;
    }
    done.add(a.key);
    byDay.set(date, done);
    award("first", a.at);
    if (earned.size === 25) award("25", a.at);
    if (earned.size === 100) award("100", a.at);
    if (a.masteryTest) award("exam", a.at);
    const line = a.decision?.line?.match(/^(?:eco|deep)-(.+)$/)?.[1];
    if (!line) continue;
    const group = family(line);
    if (!group) continue;
    const keys = openings.get(group) ?? new Set<string>();
    keys.add(line + "@" + a.decision?.ply);
    openings.set(group, keys);
    if (keys.size >= 3) award("family-" + group, a.at);
  }
  const daily = byDay.get(today)?.size ?? 0;
  let cursor = byDay.has(today) ? today : today - 1,
    streak = 0,
    recovered = false;
  while (byDay.has(cursor)) {
    streak++;
    cursor--;
    if (
      !byDay.has(cursor) &&
      byDay.has(cursor - 1) &&
      goals.recovery &&
      !recovered &&
      daily >= goals.daily &&
      today - cursor <= 7
    ) {
      cursor--;
      recovered = true;
    }
  }
  const days = [...byDay.keys()].sort((a, b) => a - b);
  let best = 0,
    running = 0,
    record = 0;
  for (const [i, d] of days.entries()) {
    running = (i > 0 && days[i - 1] === d - 1 ? running : 0) + 1;
    best = Math.max(best, running);
    record = Math.max(record, byDay.get(d)?.size ?? 0);
  }
  const practiced = new Set<string>();
  const uniqueEvents = new Set<string>();
  for (const a of history) {
    const event = a.at + "@" + a.key;
    if (a.at > now || uniqueEvents.has(event)) continue;
    uniqueEvents.add(event);
    if (day(a.at) === today && a.correct && !a.assisted && a.due && practiced.has(a.key)) reviews++;
    practiced.add(a.key);
  }
  return {
    xp,
    level: 1 + Math.floor(xp / 100),
    daily,
    weekTotal,
    weekXp,
    previous,
    streak,
    recovered,
    best,
    record,
    reviews,
    badges: [...badges.values()].sort((a, b) => b.at - a.at),
  };
}
