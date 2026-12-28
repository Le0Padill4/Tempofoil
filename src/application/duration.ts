import type { Profile } from "./profile";

// Estimate thinking time from the last 30 first attempts. Trim idle outliers.
export function estimateSeconds(p: Pick<Profile, "study">) {
  const values = p.study.history
    .slice(-60)
    .flatMap((a) => (a.activeSeconds && a.activeSeconds >= 1 ? [a.activeSeconds] : []))
    .slice(-30)
    .sort((a, b) => a - b);
  return values.length ? Math.max(3, Math.round(values[Math.floor(values.length / 2)])) : 25;
}
export function activeDelta(from: number, now: number, lastInput: number, running: boolean) {
  return running ? Math.max(0, Math.min(now, lastInput + 30000) - from) : 0;
}
export function clock(seconds: number) {
  return Math.floor(seconds / 60) + ":" + String(Math.floor(seconds % 60)).padStart(2, "0");
}
