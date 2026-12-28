import type { Exercise, Color, Text } from "../domain/courses";
import { type AtlasLine, type Continuation, positionKey } from "../domain/eco";
import { uniqueReports, supportedError, evidencePolicy } from "../domain/evidence";
import { controlGroup } from "../domain/insights";
import { type Report, openingHistory } from "../domain/learning";
import { directDrill } from "../domain/personal-stats";
import { completion } from "../domain/transfer";
import { coachPeriods, type Interval, motif } from "../domain/personalCoach";
import { estimateSeconds } from "./duration";
import { activeMemory } from "./learner";
import type { Profile } from "./profile";

type Catalog = {
  lookup: (fen: string) => AtlasLine | undefined;
  continuations: (fen: string) => Continuation[];
};
type Point = { row: Report; ply: number };
type Topic = {
  kind: "response" | "opening" | ReturnType<typeof motif>;
  color: Color;
  label?: Text;
  move?: string;
  events: Map<string, Point>;
  strength: number;
};
export type Advice = {
  id: string;
  kind: Topic["kind"] | "review";
  label?: Text;
  move?: string;
  color: Color;
  count: number;
  sample: number;
  sources: Point[];
  items: Exercise[];
  minutes: number;
};
export function personalCoach(
  p: Profile,
  selected: Report[],
  catalog: Catalog,
  now: number,
  days: Interval,
  side: Color | "both" = "both",
) {
  const rows = uniqueReports(selected, side).filter((r) => r.game.provider !== "demo");
  const games = new Map(rows.map((row) => [row.game.id, row.game]));
  const relevant = (fen: string, source?: string) => {
    const color = fen.split(" ")[1];
    return (side === "both" || color === side) && (!source || games.get(source)?.color === color);
  };
  const history = p.study.history
    .filter(
      (a) => a.at <= now && (a.decision ? relevant(a.decision.fen, a.decision.source) : side === "both"),
    )
    .sort((a, b) => a.at - b.at);
  const periods = coachPeriods(rows, p.analyses, history, p.lines, now, days);
  const { current } = periods;
  const seconds = estimateSeconds({ study: { history, memory: {} } });
  const tempo = p.tempo;
  const topics = new Map<string, Topic>();
  const last = new Map(history.map((a) => [a.key, a]));
  const cards = Object.entries(activeMemory(p)).filter(([, m]) =>
    relevant(m.exercise.fen, m.exercise.source),
  );
  const focus = cards
    .filter(([key, m]) => {
      const attempt = last.get(key);
      return attempt && (+m.card.dueAt <= now || attempt.assisted || !attempt.correct);
    })
    .sort((a, b) => +a[1].card.dueAt - +b[1].card.dueAt);
  const level = p.ratingKnown === false ? 1 : p.elo < 1000 ? 1 : p.elo < 1650 ? 2 : 3;
  const challenging =
    current.attempts >= 3 &&
    (current.first / current.attempts < 0.6 || current.assists / current.attempts > 0.3);
  const needsRecall = current.recalls >= 3 && current.retained / current.recalls < 0.6;
  const needsApplication =
    (current.prepared >= 3 && current.adherent / current.prepared < 0.6) ||
    (current.encounters >= 3 && current.applied / current.encounters < 0.6);
  const limit = Math.max(
    1,
    Math.min(challenging || needsRecall ? 2 : level + 2, Math.floor((p.minutes * 60) / seconds)),
  );
  const recent = rows
    .sort((a, b) => (completion(b.game) ?? b.game.date) - (completion(a.game) ?? a.game.date))
    .slice(0, 100);
  let analyzed = 0;
  for (const row of recent) {
    const g = row.game;
    const color = g.color;
    const age = completion(g) ?? g.date;
    const weight =
      (tempo && controlGroup(g.timeControl) === tempo ? 1.25 : 1) +
      (age && age <= now ? 0.5 * Math.exp(-(now - age) / 86400000 / 90) : 0);
    const add = (
      id: string,
      ply: number,
      strength: number,
      kind: Topic["kind"],
      label?: Text,
      move?: string,
    ) => {
      const key = color + "/" + id;
      const topic = topics.get(key) ?? { kind, label, move, color, events: new Map(), strength: 0 };
      if (topic.events.has(g.id)) return;
      topic.events.set(g.id, { row, ply });
      topic.strength += weight * strength;
      topics.set(key, topic);
    };
    const a = p.analyses[g.id];
    if (
      a?.moves.some((m) => m.color === color && m.grade !== "uncertain" && m.depth >= evidencePolicy.minDepth)
    )
      analyzed++;
    for (const m of a?.moves ?? []) {
      if (!supportedError(row, m)) continue;
      const kind = motif(m);
      const priority = kind === "mate" ? 12 : 4;
      add(kind, m.ply - 1, priority + Math.min(4, m.loss / 10), kind);
    }
    const moves = openingHistory(g);
    const line = row.opening && catalog.lookup(row.opening.fen);
    if (line) {
      const index = moves.findIndex((m) => positionKey(m.after) === positionKey(line.fen));
      const ply = moves[index]?.color === color ? index : index + 1;
      const own = ply < moves.length ? ply : ply - 2;
      if (index >= 0 && own >= 0 && moves[own].color === color) {
        add("line/" + line.id, own, 1.5 / (1 + Math.max(0, line.difficulty - level) * 0.4), "opening", {
          en: line.name,
          es: line.nameEs,
        });
      }
    }
    for (let i = 1; i < Math.min(moves.length, evidencePolicy.openingPlies); i++) {
      if (moves[i].color !== color) continue;
      const reply = moves[i - 1];
      const matched = catalog.lookup(reply.after);
      add(
        "reply/" + positionKey(reply.before) + "/" + reply.san,
        i,
        (needsApplication ? 1.7 : 1) + i / 40,
        "response",
        matched && { en: matched.name, es: matched.nameEs },
        reply.san,
      );
    }
  }
  const picks: Advice[] = [];
  const used = new Set<string>();
  const accept = (q: Exercise | undefined, items: Exercise[]) => {
    if (!q || used.has(positionKey(q.fen))) return;
    used.add(positionKey(q.fen));
    items.push(q);
  };
  const duration = (items: Exercise[]) => Math.ceil((items.length * seconds) / 60);
  if (focus.length) {
    const color = focus[0][1].exercise.fen.split(" ")[1] === "w" ? "w" : "b";
    const items: Exercise[] = [];
    for (const [, m] of focus) {
      if (m.exercise.fen.split(" ")[1] === color) accept(m.exercise, items);
      if (items.length === limit) break;
    }
    const sameSide = (entry: (typeof cards)[number]) => entry[1].exercise.fen.split(" ")[1] === color;
    picks.push({
      id: "review",
      kind: "review",
      color,
      count: focus.filter(sameSide).length,
      sample: cards.filter(sameSide).length,
      sources: [],
      items,
      minutes: duration(items),
    });
  }
  // A verified mate in one is more actionable than another high-frequency line.
  const sorted = [...topics].sort(
    (a, b) =>
      Number(b[1].kind === "mate") - Number(a[1].kind === "mate") ||
      b[1].strength - a[1].strength ||
      a[0].localeCompare(b[0]),
  );
  const checked = new Set<string>();
  for (const [id, topic] of sorted) {
    const items: Exercise[] = [];
    const sources: Point[] = [];
    for (const point of topic.events.values()) {
      const { row, ply } = point;
      const key = row.game.id + "/" + ply;
      if (checked.has(key)) continue;
      checked.add(key);
      const a = p.analyses[row.game.id]?.moves[ply];
      if (a && a.depth < evidencePolicy.minDepth) continue;
      const fen = a?.fen ?? openingHistory(row.game)[ply]?.before;
      if (!fen || used.has(positionKey(fen))) continue;
      const before = items.length;
      accept(directDrill(row.game, ply, p.analyses, catalog), items);
      if (before !== items.length) sources.push(point);
      if (items.length === limit) break;
    }
    if (!items.length) continue;
    const { kind, color, label, move, events } = topic;
    const sample = kind === "response" || kind === "opening" ? recent.length : analyzed;
    picks.push({
      id,
      kind,
      color,
      label,
      move,
      sources,
      items,
      minutes: duration(items),
      count: events.size,
      sample,
    });
    if (picks.length === 3) break;
  }
  return {
    periods,
    picks,
    seconds,
    needsApplication,
    needsRecall,
    challenging,
    estimated: !history.some((a) => a.activeSeconds),
    sample: recent.length,
    analyzed,
  };
}
