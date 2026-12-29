import type { Color } from "chess.js";
import type { Assessment } from "./analysis";

export const ACCURACY_VERSION = "tempofoil-accuracy/2";
type Confidence = "low" | "moderate" | "high";

export function graded(m: Assessment) {
  return m.grade !== "forced" && m.grade !== "uncertain" && m.depth >= 5 && Number.isFinite(m.loss);
}

// A weighted arithmetic mean limits dilution by quiet moves. A regularized
// harmonic mean keeps one large miss visible without zeroing an entire game.
// Both are order independent, so filtering and combining reports is safe.
export function accuracyDetail(moves: readonly Assessment[], color?: Color) {
  let eligible = 0,
    excluded = 0,
    minimumDepth = Infinity;
  let total = 0,
    weight = 0,
    reciprocal = 0,
    low = 0,
    worst = 0;
  for (const m of moves) {
    if (color && color !== m.color) continue;
    if (!graded(m)) {
      excluded++;
      continue;
    }
    minimumDepth = Math.min(minimumDepth, m.depth);
    eligible++;
    if (m.depth < 12 || (m.stability === "limited" && m.loss >= 5) || m.stability === "changed") low++;
    const loss = Math.max(0, Math.min(100, m.loss));
    worst = Math.max(worst, loss);
    const quality = Math.exp(-loss / 18);
    // Old reports lack paired evaluations. Keep their original move weighting
    // and arithmetic mean when none of the moves has evidence for v2.
    const swing = m.played && m.expectedLoss !== undefined ? Math.min(loss / 20, 1) : 0;
    const w = 1 + 0.5 * swing;
    weight += w;
    total += w * quality;
    reciprocal += w / (quality + 0.25);
  }
  const arithmetic = weight ? total / weight : 0;
  const harmonic = reciprocal ? weight / reciprocal - 0.25 : 0;
  const quality = weight === eligible ? arithmetic : (arithmetic + harmonic) / 2;
  const confidence: Confidence =
    eligible < 8 || low > eligible / 4 || excluded > eligible
      ? "low"
      : eligible >= 16 && !low && minimumDepth >= 14 && excluded <= eligible / 4
        ? "high"
        : "moderate";
  return {
    value: eligible ? Math.max(0, Math.min(100, Math.round(100 * quality))) : null,
    eligible,
    excluded,
    minimumDepth: eligible ? minimumDepth : 0,
    confidence,
    worst,
  };
}
