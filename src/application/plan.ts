import type { Profile } from "./profile";
import type { Report } from "../domain/learning";
import type { AtlasLine } from "../domain/eco";
import type { Exercise, Color } from "../domain/courses";
import { distinct } from "../domain/learning";

export function propose(
  rows: Report[],
  elo: number,
  identify: (fen: string) => AtlasLine | undefined,
  now: number,
) {
  const groups = new Map<
    string,
    { line: AtlasLine; count: number; points: number; errors: number; score: number; color: Color }
  >();
  for (const { game, opening, errors } of rows) {
    if (!opening) continue;
    const line = identify(opening.fen);
    if (!line) continue;
    const group = groups.get(line.id) ?? {
      line,
      count: 0,
      points: 0,
      errors: 0,
      score: 0,
      color: game.color,
    };
    group.count++;
    const points = game.result === "1/2-1/2" ? 0.5 : (game.result === "1-0") === (game.color === "w") ? 1 : 0;
    group.points += points;
    const early = errors.filter((e) => e.phase === "opening").length;
    group.errors += early;
    group.score +=
      1 +
      (1 - points) * 0.7 +
      Math.min(early, 3) * 0.8 +
      Math.exp(-Math.max(0, now - game.date) / (90 * 86400000)) * 0.5;
    groups.set(line.id, group);
  }
  const level = elo < 1000 ? 1 : elo < 1650 ? 2 : 3;
  const priority = (g: { score: number; line: AtlasLine }) =>
    g.score / (1 + 0.2 * Math.max(0, g.line.difficulty - level));
  return [...groups.values()].sort((a, b) => priority(b) - priority(a) || a.line.id.localeCompare(b.line.id));
}

export function blend(
  plan: Profile["trainingPlan"],
  minutes: number,
  elo: number,
  get: (id: string, color: Color, elo: number) => Exercise[],
) {
  if (!plan) return [];
  const colors: Color[] = plan.color === "both" ? ["w", "b"] : [plan.color];
  const sets = plan.ids.flatMap((id) => colors.map((side) => get(id, side, elo)));
  const items: Exercise[] = [];
  const depth = elo < 1000 ? 2 : elo < 1600 ? 4 : 8;
  for (let i = 0; i < depth; i++) for (const exercises of sets) if (exercises[i]) items.push(exercises[i]);
  return distinct(items).slice(0, minutes);
}
