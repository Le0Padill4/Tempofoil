import type { Analysis, Assessment } from "./analysis";
import { graded } from "./accuracy";
import { expectedLoss, expectedScore } from "./classification";
import { player, type Game } from "./game";
import { controlGroup, sampleTime } from "./insights";
import { decisionClock } from "./decision-clock";
import { postMoveSeconds } from "./pgn";

export const PERFORMANCE_VERSION = "tempofoil-relative/1";
const MIN_DECISIONS = 10;
const MIN_HISTORY = 5;
const MAX_HISTORY = 20;
export type PersonalReports = {
  games: readonly Game[];
  analyses: Readonly<Record<string, Analysis>>;
};
const pace = (game: Game) => game.timeClass ?? controlGroup(game.timeControl);

// Compare only decisions in similar contexts. Use the options known at
// the root to determine complexity BEFORE examining the played move.
function context(m: Assessment, analysis: Analysis) {
  const root = analysis.positions[m.ply - 1];
  if (
    !root ||
    root.depth !== m.depth ||
    m.depth < 12 ||
    !m.played ||
    !graded(m) ||
    (m.stability === "limited" && m.loss >= 5) ||
    m.stability === "changed"
  )
    return;
  const [best, other] = root.lines;
  if (!best || !other || best.san === other.san || m.best !== best.san) return;
  const top = expectedScore(best, m.color);
  const second = expectedScore(other, m.color);
  if (top < 0.05 || second > 0.95 || second > top + 0.03) return;
  return m.phase + (expectedLoss(best, other, m.color) >= 0.1 ? "-critical" : "-choice");
}

function opportunities(game: Game, analysis: Analysis) {
  if (analysis.pipeline?.stage === "preliminary" || analysis.moves.length !== game.moves.length) return [];
  const list = [];
  for (const m of analysis.moves) {
    if (m.color !== game.color || game.moves[m.ply - 1] !== m.san) continue;
    const key = context(m, analysis);
    if (key) list.push({ key, loss: m.loss, ply: m.ply });
  }
  return list;
}
type Status =
  "bot" | "short" | "evidence" | "undated" | "unknown" | "history" | "match" | "higher" | "similar" | "lower";
export type PerformanceResult = {
  status: Status;
  speed: ReturnType<typeof pace>;
  decisions: number;
  compared: number;
  previous: number;
  pressure: number;
  clocks: number;
  loss?: number;
  usual?: number;
};

// One identity, platform, pace and analysis generation, strictly before this game.
export function comparableGames(game: Game, analysis: Analysis, history: PersonalReports, group = pace) {
  const at = sampleTime(game),
    actor = player(game),
    speed = group(game);
  if (
    !at ||
    game.confidence === "conflict" ||
    !actor ||
    speed === "?" ||
    (game.provider === "pgn" && ["?", "white", "black", "anonymous", "guest"].includes(actor))
  )
    return [];
  return history.games
    .filter(
      (g) =>
        g.id !== game.id &&
        g.provider === game.provider &&
        player(g) === actor &&
        !g.bot &&
        g.confidence !== "conflict" &&
        group(g) === speed &&
        sampleTime(g) > 0 &&
        sampleTime(g) < at &&
        history.analyses[g.id]?.engine === analysis.engine &&
        history.analyses[g.id]?.classifier === analysis.classifier,
    )
    .sort((a, b) => sampleTime(b) - sampleTime(a) || a.id.localeCompare(b.id));
}

// The unit is expected points lost per 100, not an estimate in rating units.
// No dependence on the game's result, rating change, or learning level.
export function relativePerformance(
  game: Game,
  analysis: Analysis | undefined,
  history?: PersonalReports,
): PerformanceResult {
  const speed = pace(game);
  const base: PerformanceResult = {
    speed,
    decisions: 0,
    compared: 0,
    previous: 0,
    status: "evidence",
    pressure: 0,
    clocks: 0,
  };
  const skip = (status: Status) => ({ ...base, status });
  if (game.bot || game.provider === "demo") return skip("bot");
  if (game.moves.length < MIN_DECISIONS * 2 - 1) return skip("short");
  if (!analysis) return base;
  const current = opportunities(game, analysis);
  base.decisions = current.length;
  if (current.length < MIN_DECISIONS) return base;
  const times = postMoveSeconds(game);
  for (const row of current) {
    const clock = decisionClock(game.timeControl, times, row.ply);
    if (clock) {
      base.clocks++;
      base.pressure += Number(clock.low);
    }
  }
  if (speed === "?") return skip("unknown");
  const at = sampleTime(game);
  if (!at || game.confidence === "conflict") return skip("undated");
  if (!history) return skip("history");
  const actor = player(game);
  if (!actor || (game.provider === "pgn" && ["?", "white", "black", "anonymous", "guest"].includes(actor)))
    return skip("unknown");
  const previous = comparableGames(game, analysis, history);
  const byContext = new Map<string, number[]>();
  const seen = new Set<string>();
  for (const past of previous) {
    if (seen.has(past.id)) continue;
    seen.add(past.id);
    const samples = opportunities(past, history.analyses[past.id]);
    if (samples.length < MIN_DECISIONS) continue;
    const groups = new Map<string, number[]>();
    for (const row of samples) {
      const group = groups.get(row.key) ?? [];
      group.push(row.loss);
      groups.set(row.key, group);
    }
    // Each earlier game has equal weight within a stratum.
    for (const [key, values] of groups) {
      const means = byContext.get(key) ?? [];
      means.push(average(values));
      byContext.set(key, means);
    }
    if (++base.previous >= MAX_HISTORY) break;
  }
  if (base.previous < MIN_HISTORY) return skip("history");
  const observed = [],
    reference = [];
  for (const row of current) {
    const means = byContext.get(row.key);
    if (!means || means.length < 3) continue;
    observed.push(row.loss);
    reference.push(average(means));
  }
  base.compared = observed.length;
  if (observed.length < MIN_DECISIONS || observed.length < 0.7 * current.length) return skip("match");
  const loss = average(observed);
  const usual = average(reference);
  // A descriptive tolerance in points. No confidence interval or claim of significance.
  const band = Math.max(1, usual * 0.15);
  return {
    ...base,
    status: loss < usual - band ? "higher" : loss > usual + band ? "lower" : "similar",
    loss,
    usual,
  };
}
function average(values: number[]) {
  return values.reduce((a, b) => a + b, 0) / values.length;
}
