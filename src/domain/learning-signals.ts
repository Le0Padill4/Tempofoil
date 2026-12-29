import { graded } from "./accuracy";
import type { Analysis, Assessment } from "./analysis";
import { expectedScore, verifiedLine } from "./classification";
import { evidencePolicy, supportedError, uniqueReports } from "./evidence";
import { controlGroup, sampleTime } from "./insights";
import { decisionClock, decisionTopics } from "./learner-patterns";
import type { Attempt, Report } from "./learning";
import { patterns } from "./personalTactics";
import { postMoveSeconds } from "./pgn";
import { completion } from "./transfer";

type Decision = { row: Report; move: Assessment; error: boolean; analysis: Analysis };
type Metrics = {
  total: number;
  errors: number;
  games: Set<string>;
  failures: Set<string>;
  first?: Decision;
  example?: Decision;
};
type Series = { key: string; all: Metrics; recent: Metrics; now: Metrics; prior: Metrics };
type Window = "now" | "prior" | undefined;
export type ReportsById = Record<string, Analysis>;
const metrics = (): Metrics => ({ total: 0, errors: 0, games: new Set(), failures: new Set() });

function record(map: Map<string, Series>, key: string, d: Decision, recent: boolean, window: Window) {
  const series = map.get(key) ?? { key, all: metrics(), recent: metrics(), now: metrics(), prior: metrics() };
  map.set(key, series);
  function count(m: Metrics) {
    m.total++;
    m.first ??= d;
    m.games.add(d.row.game.id);
    if (d.error) {
      m.errors++;
      m.failures.add(d.row.game.id);
      m.example ??= d;
    }
  }
  count(series.all);
  if (recent) count(series.recent);
  if (window) count(series[window]);
}

// Compare chronological halves within the latest 100. Do not split equal
// completion times or place undated PGNs into an apparent improvement trend.
export function learningSignals(rows: Report[], analyses: ReportsById, compact = false) {
  const sample = uniqueReports(rows)
    .filter((r) => r.game.provider !== "demo")
    .sort((a, b) => sampleTime(b.game) - sampleTime(a.game) || a.game.id.localeCompare(b.game.id));
  if (compact) sample.splice(100);
  const dated = sample
    .slice(0, 100)
    .filter(
      (r) =>
        r.game.confidence !== "conflict" &&
        completion(r.game) &&
        sampleTime(r.game) === completion(r.game) &&
        (r.game.startedAt ?? 0) <= sampleTime(r.game),
    );
  const cutoff = dated.length ? sampleTime(dated[Math.floor(dated.length / 2)].game) : undefined;
  const keys = new Set(dated.map((r) => r.game.id));
  let considered = 0;
  const segments = new Map<string, Series>();
  const eligible: { d: Decision; recent: boolean; window: Window }[] = [];
  for (const [i, row] of sample.entries()) {
    const { game, opening } = row;
    const a = analyses[game.id];
    if (!a || a.pipeline?.stage === "preliminary" || a.moves.length !== game.moves.length) continue;
    const clock = postMoveSeconds(game);
    const recent = i < 100;
    const window = keys.has(game.id) && cutoff ? (sampleTime(game) > cutoff ? "now" : "prior") : undefined;
    for (const [index, m] of a.moves.entries()) {
      if (m.color === game.color) considered++;
      const root = a.positions[index];
      const best = root?.lines[0];
      if (
        !graded(m) ||
        m.ply !== index + 1 ||
        m.color !== game.color ||
        game.moves[index] !== m.san ||
        m.depth < evidencePolicy.confidenceDepth ||
        m.stability === "changed" ||
        !best ||
        best.san !== m.best ||
        root.depth !== m.depth ||
        !m.played ||
        !m.solutions.includes(m.best)
      )
        continue;
      const error = supportedError(row, m);
      if (
        (!error && m.grade !== "optimal" && m.grade !== "sound") ||
        (error && (!m.checked || m.stability === "limited"))
      )
        continue;
      const d = { row, move: m, error, analysis: a };
      if (!compact) eligible.push({ d, recent, window });
      const add = (key: string) => record(segments, key, d, recent, window);
      add("all");
      add(m.phase);
      const pace = game.timeClass ?? controlGroup(game.timeControl);
      if (pace !== "?") add(pace);
      // Group by games that reached the named line. Never attribute a later
      // endgame mistake to the opening, or combine the player's two seats.
      if (opening && m.phase === "opening") add("line:" + game.color + ":" + opening.moves.join(" "));
      if (decisionClock(game.timeControl, clock, m.ply)?.low) add("clock");
      if (expectedScore(best, game.color) >= 0.9) add("conversion");
      if (
        best.mate !== undefined &&
        expectedScore(best, game.color) === 1 &&
        best.san.endsWith("#") &&
        verifiedLine(m.fen, [best.san])[0]?.lan === best.uci
      )
        add("mate");
      const home = game.color === "w" ? "1" : "8";
      if (
        m.phase === "opening" &&
        /^[NB][a-h][1-8]$/.test(m.best) &&
        best.uci[1] === home &&
        best.uci[3] !== home
      )
        add("development");
    }
  }
  const series = Array.from(segments.values()).sort(
    (a, b) =>
      b.recent.failures.size - a.recent.failures.size ||
      b.recent.errors - a.recent.errors ||
      b.all.errors - a.all.errors,
  );
  const recurring = series.filter((s) => s.recent.failures.size >= 2);
  const focus =
    recurring.find((s) => s.key === "mate") ??
    recurring.find((s) => ["clock", "conversion", "development"].includes(s.key)) ??
    recurring.find((s) => ["opening", "middlegame", "endgame"].includes(s.key));
  return {
    sample,
    eligible,
    series,
    focus,
    opening: recurring.find((s) => s.key.startsWith("line:")),
    total: segments.get("all"),
    excluded: considered - (segments.get("all")?.all.total ?? 0),
  };
}

// Scan lazily so opening Hoy never entails replaying a game archive. The
// numerator is a verified error in that context, not an inferred thought.
const motifCache = new WeakMap<Analysis, Map<number, string[]>>();
export function* tacticalSignals(signals: ReturnType<typeof learningSignals>) {
  const segments = new Map<string, Series>();
  for (const { d, recent, window } of signals.eligible) {
    const m = d.move;
    const cache = motifCache.get(d.analysis) ?? new Map<number, string[]>();
    let tags = cache.get(m.ply);
    if (!tags) {
      const pv = verifiedLine(m.fen, [m.best]);
      tags = Array.from(patterns(pv, [])).filter((t) =>
        ["fork", "pin", "discovery", "loose", "break", "skewer"].includes(t),
      );
      // These are observed outcomes within errors only. Keep their absolute
      // counts separate from opportunities, which also include good choices.
      if (d.error) {
        for (const topic of decisionTopics(m, d.analysis) ?? []) tags.push("observed:" + topic);
      }
      cache.set(m.ply, tags);
      motifCache.set(d.analysis, cache);
    }
    for (const tag of tags) record(segments, tag, d, recent, window);
    yield;
  }
  return [...segments.values()];
}

export function practiceOutcomes(history: Attempt[], rows: Report[]) {
  const ids = new Set(rows.map((r) => r.game.id));
  const known = new Set<string>(),
    lapsed = new Set<string>(),
    failed = new Set<string>(),
    repeated = new Set<string>();
  let independent = 0,
    assisted = 0,
    missed = 0;
  for (const a of history
    .filter((a) => a.decision?.source && ids.has(a.decision.source))
    .sort((a, b) => a.at - b.at)) {
    if (!a.correct) {
      missed++;
      if (failed.has(a.key)) repeated.add(a.key);
      failed.add(a.key);
      if (a.due && known.has(a.key)) lapsed.add(a.key);
      known.delete(a.key);
    } else if (a.assisted || a.hinted) assisted++;
    else {
      independent++;
      known.add(a.key);
    }
  }
  return { independent, assisted, missed, lapsed: lapsed.size, repeated: repeated.size };
}
