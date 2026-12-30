export type Clock = { before: number; low: boolean; spent?: number };

// A clock attached to a move is the remaining time AFTER it. Only the
// player's previous own clock can describe the time available before acting.
// Never infer move times from the imported timestamp or from the result.
export function decisionClock(
  control: string,
  readings: (number | null)[] | undefined,
  ply: number,
): Clock | undefined {
  if (!readings || ply < 3 || !/^\d{1,6}(?:\+\d{1,4})?$/.test(control)) return;
  const [base, increment = 0] = control.split("+").map(Number);
  const before = readings[ply - 3],
    after = readings[ply - 1];
  if (
    !base ||
    before == null ||
    !Number.isFinite(before) ||
    before <= 0 ||
    before > base + increment * Math.ceil((ply - 2) / 2) + 1 ||
    (after != null && (!Number.isFinite(after) || after < 0))
  )
    return;
  const spent = after == null ? undefined : before + increment - after;
  if (spent !== undefined && spent < -1) return;
  return {
    before,
    low: before <= Math.min(30, base / 10),
    spent: spent === undefined ? undefined : Math.max(0, spent),
  };
}
