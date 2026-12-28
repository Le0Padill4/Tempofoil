import type { Analysis, Assessment } from "./analysis";
import type { Attempt, Report } from "./learning";
import type { PersonalLine } from "./repertoire";
import { observedCoverage, supportedError, evidencePolicy } from "./evidence";
import { completion, transfer } from "./transfer";

export const coachVersion = "local/1";
export type Interval = 1 | 7;
export type Evaluations = Record<string, Analysis>;

// Overlapping calendar days and DST should not create different sample lengths.
// Every boundary is absolute, including the right endpoint and excluding the left.
function windowStats(
  rows: Report[],
  analyses: Evaluations,
  history: Attempt[],
  lines: PersonalLine[],
  start: number,
  end: number,
) {
  const during = (t: number) => t > start && t <= end;
  const timed = rows.filter(
    ({ game }) => game.confidence !== "conflict" && during(completion(game) ?? -Infinity),
  );
  const attempted = history.filter((a) => during(a.at));
  const clean = (a: Attempt) => a.correct && !a.assisted;
  const previous = new Map(history.filter((a) => a.at <= start).map((a) => [a.key, a]));
  const seen = new Set<string>(),
    recovered = new Set<string>();
  const recalls = attempted.filter((a) => {
    const prior = previous.get(a.key);
    if (!prior) seen.add(a.key);
    if (prior && !prior.correct && clean(a) && a.at > prior.at) recovered.add(a.key);
    if (!a.correct) recovered.delete(a.key);
    previous.set(a.key, a);
    return a.due && prior && a.at > prior.at;
  });
  const measured = attempted.flatMap((a) => (a.activeSeconds === undefined ? [] : [a.activeSeconds]));
  const { prepared, adherent } = timed.length
    ? observedCoverage(timed, lines, {}, end)
    : { prepared: 0, adherent: 0 };
  const evidence = transfer(history, rows, analyses, end, Infinity, start + 1);
  const graded = timed.filter((row) =>
    analyses[row.game.id]?.moves.some(
      (m) => m.color === row.game.color && m.grade !== "uncertain" && m.depth >= evidencePolicy.minDepth,
    ),
  );
  return {
    start,
    end,
    games: timed.length,
    analyzed: graded.length,
    errors: graded.filter((row) => analyses[row.game.id].moves.some((m) => supportedError(row, m))).length,
    attempts: attempted.length,
    first: attempted.filter(clean).length,
    seen: seen.size,
    recovered: recovered.size,
    solvedWithHelp: attempted.filter((a) => a.assisted && a.correct).length,
    assists: attempted.filter((a) => a.assisted).length,
    completed: attempted.filter((a) => !!a.decision?.completed && a.decision.completed <= end).length,
    recalls: recalls.length,
    retained: recalls.filter(clean).length,
    measured: measured.length,
    activeSeconds: measured.reduce((n, v) => n + v, 0),
    prepared,
    adherent,
    encounters: evidence.encounters.length,
    applied: evidence.applied,
  };
}

export function coachPeriods(
  rows: Report[],
  analyses: Evaluations,
  history: Attempt[],
  lines: PersonalLine[],
  now: number,
  days: Interval,
) {
  const length = days * 86400000;
  const current = windowStats(rows, analyses, history, lines, now - length, now);
  const previous = windowStats(rows, analyses, history, lines, now - length * 2, now - length);
  const enough = current.attempts >= 5 && previous.attempts >= 5;
  const delta = enough
    ? Math.round((100 * current.first) / current.attempts) -
      Math.round((100 * previous.first) / previous.attempts)
    : undefined;
  return { current, previous, delta };
}

// These are observable properties of an engine-supported reply, not a guess
// about intent or an assertion that an entire combination is forced.
export function motif(move: Assessment) {
  if (move.best.endsWith("#")) return "mate";
  if (move.best.endsWith("+")) return "check";
  if (move.best.includes("=")) return "promotion";
  if (move.best.includes("x")) return "capture";
  return "improve";
}
