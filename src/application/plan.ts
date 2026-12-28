import type { Profile } from "./profile";
import { distinct, type Report, type Study } from "../domain/learning";
import type { AtlasLine } from "../domain/eco";
import type { Exercise, Color } from "../domain/courses";
import {
  evidencePolicy,
  uniqueReports,
  supportedError,
  recurringErrorKey,
  type Policy,
} from "../domain/evidence";

type Options = { color?: Color | "both"; memory?: Study["memory"]; policy?: Policy };
type Group = {
  line: AtlasLine;
  count: number;
  points: number;
  errors: number;
  affected: number;
  score: number;
  color: Color | "both";
  due: number;
  mastered: number;
  cards: number;
  recurring: number;
  largestLoss: number;
  byColor: Record<Color, number>;
};
export function propose(
  rows: Report[],
  elo: number,
  identify: (fen: string) => AtlasLine | undefined,
  now: number,
  { color, memory = {}, policy = evidencePolicy }: Options = {},
) {
  const groups = new Map<string, Group>();
  const repetitions = new Map<string, number>();
  // Precompute retention once. Preserve course and color even at transpositions.
  const retention = new Map<string, { cards: number; mastered: number; due: number }>();
  for (const { card, exercise: q } of Object.values(memory)) {
    if (!q.line?.startsWith("eco-")) continue;
    const key = q.line.slice(4) + (color ? "/" + q.fen.split(" ")[1] : "");
    const values = retention.get(key) ?? { cards: 0, mastered: 0, due: 0 };
    values.cards++;
    if (card.scheduledDays >= policy.retentionDays) values.mastered++;
    if (+card.dueAt <= now) values.due++;
    retention.set(key, values);
  }
  for (const row of uniqueReports(rows, color)) {
    const { game, opening, errors } = row;
    if (!opening) continue;
    const line = identify(opening.fen);
    if (!line) continue;
    // Explicit filters yield one recommendation per playing side. Unfiltered
    // legacy report callers get the combined result and its breakdown.
    const key = line.id + (color ? "/" + game.color : "");
    const group: Group = groups.get(key) ?? {
      line,
      count: 0,
      points: 0,
      errors: 0,
      score: 0,
      color: game.color,
      byColor: { w: 0, b: 0 },
      affected: 0,
      recurring: 0,
      largestLoss: 0,
      ...(retention.get(key) ?? { cards: 0, mastered: 0, due: 0 }),
    };
    if (group.color !== game.color) group.color = "both";
    group.byColor[game.color]++;
    group.count++;
    group.points +=
      game.result === "1/2-1/2" ? 0.5 : (game.result === "1-0") === (game.color === "w") ? 1 : 0;
    const early = errors.filter((e) => e.phase === "opening" && supportedError(row, e, policy));
    const seen = new Set<string>();
    let pressure = 0;
    for (const m of early) {
      const decision = key + "@" + recurringErrorKey(m);
      if (seen.has(decision)) continue;
      seen.add(decision);
      const repeats = (repetitions.get(decision) ?? 0) + 1;
      repetitions.set(decision, repeats);
      if (repeats >= policy.recurringGames) group.recurring = Math.max(group.recurring, repeats);
      group.largestLoss = Math.max(group.largestLoss, m.loss);
      const confidence = Math.min(1, m.depth / policy.confidenceDepth) * (m.checked ? 1 : 0.75);
      pressure += confidence * Math.min(3, m.loss / 10);
    }
    group.errors += seen.size;
    if (seen.size) group.affected++;
    const age = game.date ? Math.max(0, now - game.date) / 86400000 : Infinity;
    group.score += 1 + 0.5 * Math.exp(-age / policy.recencyDays) + Math.min(4, pressure);
    groups.set(key, group);
  }
  const level = elo < 1000 ? 1 : elo < 1650 ? 2 : 3;
  for (const g of groups.values()) {
    const recurring = g.recurring >= policy.recurringGames ? g.recurring : 0;
    const retained = g.cards ? g.mastered / g.cards : 0;
    g.score =
      ((g.score + recurring + g.affected / (g.count + 2)) * (1 - 0.4 * retained) + Math.min(3, g.due)) /
      (1 + 0.2 * Math.max(0, g.line.difficulty - level));
  }
  return [...groups.values()].sort(
    (a, b) => b.score - a.score || a.line.id.localeCompare(b.line.id) || a.color.localeCompare(b.color),
  );
}

export function blend(
  plan: Profile["trainingPlan"],
  count: number,
  elo: number,
  get: (id: string, color: Color, elo: number) => Exercise[],
) {
  if (!plan) return [];
  const colors: Color[] = plan.color === "both" ? ["w", "b"] : [plan.color];
  const sets = plan.ids.flatMap((id, i) =>
    colors.filter((side) => !plan.sides?.[i] || plan.sides[i] === side).map((side) => get(id, side, elo)),
  );
  const items: Exercise[] = [];
  const depth = elo < 1000 ? 2 : elo < 1600 ? 4 : 8;
  for (let i = 0; i < depth; i++) for (const exercises of sets) if (exercises[i]) items.push(exercises[i]);
  return distinct(items).slice(0, count);
}
