import { decisionClock } from "./decision-clock.ts";

// Shared by the offline CC0 calibration and the browser. Scores at consecutive
// positions must be from White's point of view, including when Black moves.
export const MIN_RATING_DECISIONS = 10;
export const LOSS_FEATURES = 10;
export type RatingSpeed = "bullet" | "blitz" | "rapid" | "classical";
export function referenceSpeed(tc: string, fallback?: RatingSpeed | "daily") {
  if (/^\d+\//.test(tc) || fallback === "daily") return "daily" as const;
  if (!/^\d+(?:\+\d+)?$/.test(tc)) return fallback ?? ("?" as const);
  const [base, increment = 0] = tc.split("+").map(Number);
  const seconds = base + 40 * increment;
  if (!Number.isSafeInteger(seconds) || seconds < 30) return "?" as const;
  return seconds < 180 ? "bullet" : seconds < 480 ? "blitz" : seconds < 1500 ? "rapid" : "classical";
}

// Lichess Win% logistic scale. This transform is separate from the WDL classifier.
export function chance(cp: number) {
  return 1 / (1 + Math.exp(-0.00368208 * cp));
}
export type DecisionQuality = {
  ply: number;
  before: number;
  after: number;
  forced: boolean;
  respondingToCheck: boolean;
  unreliable?: boolean;
};
export type Timing = {
  control: string;
  readings: (number | null)[];
  moves: readonly string[];
};

// Reference PGNs record clocks in whole seconds. Round the readings before
// taking their difference. Only this player's previous clock is relevant.
function timingFeatures(timing: Timing, plies: number[]) {
  const { control, readings, moves } = timing;
  const [base, increment = 0] = control.split("+").map(Number);
  if (!base || !/^\d{1,6}(?:\+\d{1,4})?$/.test(control) || readings.length !== moves.length) return;
  const rounded = readings.map((t) => (t == null ? null : Math.round(t)));
  let early = 0,
    late = 0,
    capture = 0,
    quiet = 0;
  let earlyFast = 0,
    lateFast = 0,
    zeros = 0,
    squares = 0;
  let starters = 0,
    captures = 0;
  for (const ply of plies) {
    // Reject incomplete or impossible clocks instead of assigning zero time.
    const raw = decisionClock(control, readings, ply);
    if (raw?.spent === undefined || (readings[ply - 1] ?? Infinity) > raw.before + increment + 0.01) return;
    const seconds = decisionClock(control, rounded, ply)?.spent;
    if (seconds === undefined) return;
    const pace = Math.log1p((40 * Math.min(base / 4, seconds)) / (base + 40 * increment));
    if (ply <= 20) {
      starters++;
      early += pace;
      earlyFast += Number(seconds <= 1);
    } else {
      late += pace;
      lateFast += Number(seconds <= 1);
    }
    if (moves[ply - 1].includes("x")) {
      captures++;
      capture += pace;
    } else quiet += pace;
    squares += pace * pace;
    zeros += Number(seconds === 0);
  }
  const n = plies.length;
  if (zeros === n || starters === 0 || starters === n) return;
  return [
    early / starters,
    late / (n - starters),
    capture / Math.max(captures, 1),
    quiet / Math.max(n - captures, 1),
    earlyFast / starters,
    lateFast / (n - starters),
    squares / n,
    zeros / n,
  ];
}

export function quality(decisions: readonly DecisionQuality[], timing?: Timing) {
  const plies: number[] = [];
  let count = 0,
    missing = 0;
  const totals = Array<number>(9).fill(0);
  let worst = 0;
  for (const d of decisions) {
    if (d.ply <= 4 || d.forced) continue;
    if (d.unreliable || !Number.isFinite(d.before) || !Number.isFinite(d.after)) {
      missing++;
      continue;
    }
    const sign = d.ply % 2 ? 1 : -1;
    const before = chance(sign * d.before),
      after = chance(sign * d.after);
    // Don't pad a score with won/lost positions. A thrown win still counts.
    if (before < 0.08 || (before > 0.92 && after > 0.92)) continue;
    const loss = Math.max(0, before - after);
    const magnitude = Math.log1p(35 * loss);
    count++;
    if (timing) plies.push(d.ply);
    worst = Math.max(worst, loss);
    totals[0] += magnitude;
    totals[1] += Number(loss >= 0.02);
    totals[2] += Number(loss >= 0.1);
    totals[3] += Number(loss >= 0.2);
    totals[4] += Math.min(loss, 0.05);
    totals[5] += d.ply <= 20 ? magnitude : 0;
    totals[6] += d.ply > 20 && d.ply <= 40 ? magnitude : 0;
    totals[7] += d.respondingToCheck ? magnitude : 0;
    totals[8] += before >= 0.35 && before <= 0.65 ? magnitude : 0;
  }
  // Keep doubtful evidence from artificially inflating the estimate.
  if (count < MIN_RATING_DECISIONS || missing > count / 5) return { count };
  const features = [...totals.map((v) => v / count), worst];
  const times = timing && timingFeatures(timing, plies);
  return { count, features, timed: times && [...features, ...times] };
}

export interface RatingModel {
  intercept: number;
  weights: number[];
  anchors: number[][];
  peers: number[][];
  mae: number;
  sample: number;
  within200: number;
}

export function signal(model: Pick<RatingModel, "intercept" | "weights">, features: number[]) {
  return model.weights.reduce((s, b, i) => s + b * features[i], model.intercept);
}

// Neighbouring median ratings are interpolated. No extrapolation beyond
// demonstrated strength, even after a perfect or unusually poor game.
export function predict(model: Pick<RatingModel, "intercept" | "weights" | "anchors">, features: number[]) {
  const x = signal(model, features);
  const knots = model.anchors;
  let value = knots[0][1];
  for (let i = 1; i < knots.length; i++) {
    const [lo, a] = knots[i - 1],
      [hi, b] = knots[i];
    if (x <= lo) break;
    value = x >= hi ? b : a + ((x - lo) * (b - a)) / (hi - lo);
  }
  return Math.round(value / 25) * 25;
}
