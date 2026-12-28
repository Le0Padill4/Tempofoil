import { activeMemory } from "./learner";
import { supportedError, uniqueReports, evidencePolicy } from "../domain/evidence";
import type { Profile } from "./profile";
import type { Report } from "../domain/learning";
import { distinct, fromError, dueList } from "../domain/learning";
import type { Exercise } from "../domain/courses";
import type { AtlasLine } from "../domain/eco";

/** Bucket by the player's actual decisions. A category may overlap another, never counted as a second game. */
export function subsets(
  p: Profile,
  rows: Report[],
  at: number,
  train: (line: AtlasLine, color: "w" | "b") => Exercise[],
  lookup: (fen: string) => AtlasLine | undefined,
) {
  const opening: Exercise[] = [],
    blunder: Exercise[] = [],
    miss: Exercise[] = [],
    slip: Exercise[] = [],
    other: Exercise[] = [];
  const groups = new Map<string, { line: AtlasLine; color: "w" | "b"; count: number; losses: number }>();
  for (const row of uniqueReports(rows)) {
    const { game, opening: book, errors } = row;
    for (const m of errors) {
      if (!supportedError(row, m)) continue;
      const q = fromError(game, m);
      if (!q || m.color !== game.color || q.solutions.includes(m.san)) continue;
      if (m.phase === "opening") opening.push(q);
      if (m.classification === "miss") miss.push(q);
      else if (m.classification === "blunder" || (!m.classification && m.grade === "major")) blunder.push(q);
      else if (m.grade === "slip") slip.push(q);
      else other.push(q);
    }
    const line = book && lookup(book.fen);
    if (!line) continue;
    const key = line.id + "/" + game.color;
    const g = groups.get(key) ?? { line, color: game.color, count: 0, losses: 0 };
    g.count++;
    if (errors.some((m) => m.phase === "opening" && supportedError(row, m))) g.losses++;
    groups.set(key, g);
  }
  const frequent = [...groups.values()].sort((a, b) => b.count - a.count);
  const load = (items: typeof frequent) => items.slice(0, 16).flatMap((g) => train(g.line, g.color));
  const selectedMemory = activeMemory(p);
  const recent = new Map(p.study.history.map((a) => [a.key, a]));
  const failed = [...recent.values()]
    .filter((a) => !a.correct)
    .sort((a, b) => b.at - a.at)
    .flatMap((a) => selectedMemory[a.key]?.exercise ?? []);
  const struggles = new Set(
    failed.filter((q) => q.line?.startsWith("eco-")).map((q) => q.line?.slice(4) + "/" + q.fen.split(" ")[1]),
  );
  const weak = frequent
    .filter((g) => g.losses >= evidencePolicy.recurringGames || struggles.has(g.line.id + "/" + g.color))
    .sort((a, b) => b.losses - a.losses);
  const frequentAnswers = load(frequent.filter((g) => g.count >= 2 && g.line.moves.length > 1));
  return [
    opening,
    blunder,
    miss,
    slip,
    other,
    frequentAnswers,
    load(weak),
    failed,
    dueList(selectedMemory, at),
  ].map(distinct);
}
export function performanceSummary(p: Profile, find: (id: string) => AtlasLine | undefined) {
  const clusters = new Map<
    string,
    { name: string; side: string; keys: Set<string>; retained: number; due: number }
  >();
  const now = Date.now();
  for (const [key, { exercise: q, card }] of Object.entries(p.study.memory)) {
    if (!q.line?.startsWith("eco-")) continue;
    const line = find(q.line.slice(4));
    if (!line) continue;
    const side = q.fen.split(" ")[1];
    const name = p.lang === "es" ? line.familyEs : line.family;
    const id = side + name;
    const group = clusters.get(id) ?? { name, side, keys: new Set<string>(), retained: 0, due: 0 };
    group.keys.add(key);
    if (card.scheduledDays >= 14) group.retained++;
    if (+card.dueAt <= now) group.due++;
    clusters.set(id, group);
  }
  return [...clusters.values()].sort((a, b) => b.due - a.due || b.keys.size - a.keys.size);
}
