import { accuracy, type Analysis, type Assessment } from "./analysis";
import { positionKey } from "./eco";
import { type Report, type Attempt, openingHistory, personalDrills } from "./learning";
import { replay } from "./courses";
import {
  uniqueReports,
  supportedError,
  observedCoverage,
  recurringErrorKey,
  evidencePolicy,
} from "./evidence";
import type { Game } from "./game";
import type { PersonalLine } from "./repertoire";

type Decision = NonNullable<Attempt["decision"]>;
export function completion(g: Game) {
  return g.completedAt ?? (g.provider === "chess.com" ? g.date : undefined);
}
// A game must have started strictly after the lesson. In particular the
// finish, archive cursor, import and clock countdown are not decision times.
export function timingIssue(g: Game, lesson: number) {
  const end = completion(g);
  if (!end) return "finish";
  if (g.confidence === "conflict" || (g.startedAt && g.startedAt > end)) return "conflict";
  if (!g.startedAt || !g.startSource || !g.confidence || g.confidence === "unknown") return "start";
  if (g.startedAt <= lesson) return "overlap";
}
export function afterPractice(g: Game, lesson: number) {
  return !timingIssue(g, lesson);
}
const allMoves = new WeakMap<Game, ReturnType<typeof replay>>();
function turns(g: Game) {
  if (g.moves.length <= 52) return openingHistory(g);
  let moves = allMoves.get(g);
  if (!moves) {
    moves = replay(g.moves, g.fen);
    allMoves.set(g, moves);
  }
  return moves;
}

type Evaluations = Record<string, Analysis>;
type Encounter = {
  game: Game;
  ply: number;
  after: string;
  san: string;
  original?: Game;
  origin?: number;
  decision: Decision;
  applied: boolean;
  error: boolean;
  loss?: number;
  priorLoss?: number;
  repeated: boolean;
};
export function transfer(
  history: Attempt[],
  rows: Report[],
  analyses: Evaluations,
  now: number,
  limit = 100,
  start = 0,
  end = now,
) {
  const games = uniqueReports(rows)
    .map((r) => r.game)
    .filter((g) => g.provider !== "demo");
  const library = new Map(games.map((g) => [g.id, g]));
  const selected = games
    .filter((g) => {
      const at = completion(g);
      return at && at >= start && at <= Math.min(now, end);
    })
    .sort((a, b) => (completion(b) ?? 0) - (completion(a) ?? 0))
    .slice(0, limit);
  let firstLesson = Infinity;
  const training = new Map<string, Decision[]>();
  for (const { decision: d, at } of history) {
    if (!d?.completed || d.completed < at || d.completed > now || (d.source && !library.has(d.source)))
      continue;
    firstLesson = Math.min(firstLesson, d.completed);
    const key = positionKey(d.fen);
    const series = training.get(key) ?? [];
    series.push(d);
    training.set(key, series);
  }
  for (const decisions of training.values())
    decisions.sort((a, b) => (b.completed ?? 0) - (a.completed ?? 0));
  const encounters: Encounter[] = [];
  const returned = new Set<string>(),
    mistakes = new Map<string, Set<string>>();
  let ambiguous = 0;
  const uncertain = { overlap: 0, start: 0, conflict: 0, finish: 0 };
  for (const game of selected) {
    if (!training.size) break;
    const playedAt = completion(game) ?? 0;
    const counted = new Set<string>();
    for (const [ply, m] of turns(game).entries()) {
      if (m.color !== game.color) continue;
      const key = positionKey(m.before);
      const candidates = training
        .get(key)
        ?.filter((d) => d.source !== game.id && (d.completed ?? Infinity) <= playedAt);
      if (!candidates?.length || counted.has(key)) continue;
      counted.add(key);
      // Do not let a rehearsal during this game erase a genuine earlier practice.
      const eligible = candidates.filter((d) => afterPractice(game, d.completed ?? Infinity));
      const d = eligible[0];
      if (!d) {
        const issue = timingIssue(game, candidates[0].completed ?? Infinity);
        if (issue) uncertain[issue]++;
        continue;
      }
      // Multiple incompatible repertoire goals cannot be resolved from a FEN alone.
      if (eligible.some((x) => !x.solutions.some((s) => d.solutions.includes(s)))) {
        ambiguous++;
        continue;
      }
      // Preserve an earlier source when a later rehearsal had the same goal.
      const sourced = eligible.find(
        (x) => x.source && x.ply !== undefined && x.solutions.some((s) => d.solutions.includes(s)),
      );
      const original = sourced?.source ? library.get(sourced.source) : undefined;
      const origin = sourced?.ply;
      const before = original && origin !== undefined ? analyses[original.id]?.moves[origin] : undefined;
      const after = analyses[game.id]?.moves[ply];
      const error = !!after && supportedError({ game }, after);
      const repeated =
        error &&
        !!original &&
        !!before &&
        supportedError({ game: original }, before) &&
        recurringErrorKey(before) === recurringErrorKey(after);
      const applied = d.solutions.includes(m.san) && !error;
      if (error) {
        const id = recurringErrorKey(after);
        const ids = mistakes.get(id) ?? new Set<string>();
        ids.add(game.id);
        if (repeated && original) ids.add(original.id);
        mistakes.set(id, ids);
      }
      returned.add(key);
      encounters.push({
        game,
        ply,
        decision: d,
        origin,
        original,
        san: m.san,
        after: m.after,
        applied,
        error,
        repeated,
        loss: verified(after),
        priorLoss: verified(before),
      });
    }
  }
  return {
    firstLesson: Number.isFinite(firstLesson) ? firstLesson : undefined,
    trained: training.size,
    returned: returned.size,
    selected,
    unknown: games.filter((g) => !completion(g)).length,
    ambiguous,
    uncertain,
    encounters,
    applied: encounters.filter((e) => e.applied).length,
    recurring: [...mistakes.values()].filter((ids) => ids.size >= 2).length,
  };
}
function verified(m?: Assessment) {
  return m && m.depth >= 6 && m.grade !== "uncertain" ? m.loss : undefined;
}
export function indicators(rows: Report[], analyses: Evaluations, lines: PersonalLine[]) {
  const moves = rows.flatMap(
    ({ game: g }) =>
      analyses[g.id]?.moves.filter(
        (m) => m.color === g.color && verified(m) !== undefined && m.grade !== "forced",
      ) ?? [],
  );
  const opening = moves.filter((m) => m.phase === "opening");
  const classified = moves.filter((m) => m.classification);
  const coverage = observedCoverage(rows, lines, {}, 0);
  return {
    n: rows.length,
    opening: opening.length,
    accuracy: accuracy(opening),
    moves: classified.length,
    blunders: classified.filter((m) => m.classification === "blunder").length,
    misses: classified.filter((m) => m.classification === "miss").length,
    prepared: coverage.prepared,
    followed: coverage.adherent,
  };
}
export function weekly(
  rows: Report[],
  analyses: Evaluations,
  lines: PersonalLine[],
  now: number,
  history: Attempt[],
) {
  const from = now - 7 * 86400000;
  const sample = uniqueReports(rows).filter(
    (r) =>
      r.game.provider !== "demo" &&
      (completion(r.game) ?? 0) >= from &&
      (completion(r.game) ?? Infinity) <= now,
  );
  const encounters = transfer(history, rows, analyses, now, Infinity, from).encounters;
  const gains = encounters
    .flatMap((e) =>
      e.applied && e.priorLoss !== undefined && e.loss !== undefined && e.priorLoss > e.loss
        ? [{ e, gain: e.priorLoss - e.loss }]
        : [],
    )
    .sort((a, b) => b.gain - a.gain);
  const errors = new Map<string, Set<string>>(),
    gaps = new Map<string, Set<string>>();
  const prepared = new Set(lines.flatMap(personalDrills).map((q) => positionKey(q.fen)));
  const byOpening = new Map<
    string,
    { name: string; side: string; games: number; affected: number; quality: number }
  >();
  const mark = (table: Map<string, Set<string>>, k: string, g: Game) => {
    const group = table.get(k) ?? new Set();
    group.add(g.id);
    table.set(k, group);
  };
  for (const row of sample) {
    const g = row.game;
    for (const [i, m] of openingHistory(g).slice(0, 20).entries())
      if (i && g.color === m.color && !prepared.has(positionKey(m.before))) {
        mark(gaps, positionKey(m.before), g);
        break;
      }
    const assessed =
      analyses[g.id]?.moves.filter((m) => m.color === g.color && verified(m) !== undefined) ?? [];
    const bad = assessed.filter((m) => supportedError(row, m));
    for (const m of bad) mark(errors, recurringErrorKey(m), g);
    const score = accuracy(assessed.filter((m) => m.phase === "opening"));
    if (!row.opening || score === null) continue;
    const key = g.color + row.opening.family;
    const item = byOpening.get(key) ?? {
      name: row.opening.family,
      side: g.color,
      games: 0,
      affected: 0,
      quality: 0,
    };
    item.games++;
    item.quality += score;
    if (bad.some((m) => m.phase === "opening")) item.affected++;
    byOpening.set(key, item);
  }
  const groups = [...byOpening.values()]
    .filter((x) => x.games >= 3)
    .sort((a, b) => b.quality / b.games - a.quality / a.games);
  const most = (table: Map<string, Set<string>>) =>
    [...table.entries()].sort((a, b) => b[1].size - a[1].size)[0];
  const repeated = most(errors),
    gap = most(gaps);
  return {
    games: sample.length,
    best: groups[0],
    weak: groups.filter((x) => x.affected >= 2).at(-1),
    gain: gains[0],
    repeated: repeated?.[1].size >= evidencePolicy.recurringGames ? repeated : undefined,
    gap,
  };
}
