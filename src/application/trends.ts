import type { Profile } from "./profile";
import { activeMemory } from "./learner";
import { controlGroup } from "../domain/insights";
import { completion, indicators, transfer } from "../domain/transfer";
import {
  uniqueReports,
  supportedError,
  observedCoverage,
  recurringErrorKey,
  evidencePolicy,
} from "../domain/evidence";
import type { Report, Attempt } from "../domain/learning";

export const windows = [7, 30, 90] as const;
const average = (a: number[]) => (a.length ? a.reduce((x, y) => x + y, 0) / a.length : undefined);
const success = (a: Attempt) => a.correct && !a.assisted;
export function trends(
  p: Profile,
  reports: Report[],
  now: number,
  days: number,
  color: string,
  pace: string,
  family: string,
) {
  const begin = now - days * 86400000;
  const source = uniqueReports(reports).filter(({ game: g }) => g.provider !== "demo");
  const filtered = source.filter(
    (r) =>
      (!color || r.game.color === color) &&
      (!pace || controlGroup(r.game.timeControl) === pace) &&
      (!family || r.opening?.family === family),
  );
  const eligible = filtered.filter(
    ({ game: g }) => !!completion(g) && g.confidence !== "conflict" && (completion(g) ?? 0) <= now,
  );
  const rows = eligible
    .filter((r) => Number(completion(r.game)) > begin)
    .sort((a, b) => Number(completion(b.game)) - Number(completion(a.game)));
  const previous = eligible.filter(
    (r) => Number(completion(r.game)) <= begin && Number(completion(r.game)) > 2 * begin - now,
  );
  const analyzed = rows.filter((r) => p.analyses[r.game.id]);
  const moves = analyzed.flatMap((r) =>
    p.analyses[r.game.id].moves
      .filter(
        (m) => m.color === r.game.color && m.grade !== "uncertain" && m.grade !== "forced" && m.depth >= 6,
      )
      .map((m) => ({ m, r })),
  );
  const errors = new Map<string, Set<string>>();
  for (const { m, r } of moves)
    if (supportedError(r, m)) {
      const key = recurringErrorKey(m);
      const games = errors.get(key) ?? new Set<string>();
      games.add(r.game.id);
      errors.set(key, games);
    }
  const repeated = moves.filter(
    ({ m, r }) =>
      supportedError(r, m) && (errors.get(recurringErrorKey(m))?.size ?? 0) >= evidencePolicy.recurringGames,
  );
  const rated = rows.filter(
    ({ game: g }) => g.rated !== false && (g.color === "w" ? g.whiteRating : g.blackRating),
  );
  const ratings = new Map<string, { elo: number; r: Report }[]>();
  for (const r of rated) {
    const g = r.game;
    const key = [g.provider, g.color === "w" ? g.white : g.black, controlGroup(g.timeControl)].join(" · ");
    const series = ratings.get(key) ?? [];
    series.push({ elo: Number(g.color === "w" ? g.whiteRating : g.blackRating), r });
    ratings.set(key, series);
  }
  const counts = indicators(rows, p.analyses, p.lines);
  const coverage = observedCoverage(rows, p.lines, {}, now);
  const observed = transfer(p.study.history, source, p.analyses, now, Infinity, begin + 1);
  const ids = new Set(rows.map((r) => r.game.id));
  const matches = observed.encounters.filter((e) => ids.has(e.game.id));
  const families = new Set(
    [...rows, ...previous].map((r) => r.opening?.family).filter((x): x is string => !!x),
  );
  const byFamily = [...families]
    .map((name) => {
      const group = (list: Report[]) => list.filter((r) => r.opening?.family === name);
      const current = group(rows),
        prior = group(previous);
      const score = (list: Report[]) =>
        average(
          list.map(({ game: g }) =>
            g.result === "1/2-1/2" ? 50 : (g.result === "1-0") === (g.color === "w") ? 100 : 0,
          ),
        );
      return { name, current, prior, a: score(current), b: score(prior) };
    })
    .sort((a, b) => b.current.length - a.current.length);
  const history: Attempt[] = [],
    reviews: Attempt[] = [];
  const prior = new Map<string, number>();
  for (const a of [...p.study.history].sort((a, b) => a.at - b.at)) {
    if (a.at > now) continue;
    const last = prior.get(a.key);
    prior.set(a.key, a.at);
    if (a.at <= begin) continue;
    history.push(a);
    if (a.due && last !== undefined && a.at - last >= 86400000) reviews.push(a);
  }
  const outcomes = (list: Report[]) => {
    const draws = list.filter((r) => r.game.result === "1/2-1/2").length;
    const wins = list.filter(
      (r) => r.game.result !== "1/2-1/2" && (r.game.result === "1-0") === (r.game.color === "w"),
    ).length;
    return { wins, draws, losses: list.length - wins - draws };
  };
  return {
    source,
    rows,
    previous,
    counts,
    analyzed,
    moves,
    repeated,
    ratings,
    matches,
    byFamily,
    coverage,
    history,
    reviews,
    success,
    unknown: filtered.length - eligible.length,
    outcomes,
    loss: average(moves.flatMap(({ m }) => (m.expectedLoss === undefined ? [] : [m.expectedLoss * 100]))),
    seconds: average(history.flatMap((a) => a.activeSeconds ?? [])),
    active: activeMemory(p),
  };
}
