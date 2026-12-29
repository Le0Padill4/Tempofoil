import { accuracy, type Analysis, type Assessment } from "./analysis";
import { exerciseKey, type Exercise } from "./courses";
import { positionKey, type Opening } from "./eco";
import { type Concept, detectConcepts } from "./error-patterns";
import { evidencePolicy, recurringErrorKey, supportedError, uniqueReports } from "./evidence";
import type { Game } from "./game";
import { controlGroup, sampleTime } from "./insights";
import { fromError, type Report, type Study } from "./learning";
import { postMoveSeconds } from "./pgn";
import { transfer } from "./transfer";
import { analyze } from "./understanding/facts";

type Hit = { game: Game; move: Assessment; opening?: Opening };
export type Pattern = Concept | "isolated" | "doubled" | "shelter" | "trapped" | "calculation";
type Clock = { before: number; low: boolean; spent?: number };
type Catalog = {
  exact: (moves: string[]) => Opening[];
  book: (fen: string, san: string) => boolean;
  lookup: (fen: string) => Opening | undefined;
};
type Decision = Hit & { error: boolean; clock?: Clock };

// A clock attached to a move is the remaining time AFTER it. Only the
// player's previous own clock can describe the time available before acting.
// Never infer move times from the imported timestamp or from the result.
export function decisionClock(
  control: string,
  readings: (number | null)[] | undefined,
  ply: number,
): Clock | undefined {
  if (!readings || ply < 3 || !/^\d{1,6}(?:\+\d{1,4})?$/.test(control)) return;
  const [base, increment = 0] = control.split("+").map(Number);
  const before = readings[ply - 3],
    after = readings[ply - 1];
  if (
    !base ||
    before == null ||
    !Number.isFinite(before) ||
    before <= 0 ||
    before > base + increment * Math.ceil((ply - 2) / 2) + 1 ||
    (after != null && (!Number.isFinite(after) || after < 0))
  )
    return;
  const spent = after == null ? undefined : before + increment - after;
  if (spent !== undefined && spent < -1) return;
  return {
    before,
    low: before <= Math.min(30, base / 10),
    spent: spent === undefined ? undefined : Math.max(0, spent),
  };
}

function breakdown(rows: Decision[], take: (d: Decision) => string | undefined) {
  const groups = new Map<string, Decision[]>();
  for (const d of rows) {
    const key = take(d);
    if (key === undefined) continue;
    const group = groups.get(key) ?? [];
    group.push(d);
    groups.set(key, group);
  }
  return Array.from(groups, ([key, items]) => {
    const mistakes = items.filter((i) => i.error);
    const elapsed = items
      .flatMap((i) => (i.clock?.spent === undefined ? [] : [i.clock.spent]))
      .sort((a, b) => a - b);
    const mid = Math.floor(elapsed.length / 2);
    return {
      key,
      games: new Set(items.map((d) => d.game.id)).size,
      total: items.length,
      errors: mistakes.length,
      accuracy: accuracy(items.map((d) => d.move)),
      timed: elapsed.length,
      median: elapsed.length ? (elapsed[mid] + elapsed[Math.floor((elapsed.length - 1) / 2)]) / 2 : undefined,
      mistakes,
    };
  });
}
export type Segment = ReturnType<typeof breakdown>[number];

// These are co-occurring, measurable board changes. Do not attribute the
// score loss to one feature or presume a thought process from the PGN.
function extraTopics(m: Assessment, tags: Set<Pattern>) {
  if (!m.checked || m.depth < 8 || !m.played || !m.solutions.includes(m.best)) return;
  const line = m.playedPV;
  if (!line?.length || line[0] !== m.san) return;
  try {
    if (/^[a-h]x/.test(m.san) || (/^[a-h]/.test(m.san) && m.phase !== "opening")) {
      const played = analyze({ fen: m.fen, san: m.san }).f;
      const better = analyze({ fen: m.fen, san: m.best }).f;
      for (const feature of ["isolated", "doubled"] as const) {
        const count = played.result.shape[feature].length;
        if (count > played.before.shape[feature].length && count > better.result.shape[feature].length)
          tags.add(feature);
      }
      if (
        m.phase !== "endgame" &&
        played.before.shelter.length > played.result.shelter.length &&
        better.result.shelter.length > played.result.shelter.length
      )
        tags.add("shelter");
    }
    if ((m.materialSwing ?? 0) <= -2 && line.length >= 2 && /^[NBRQ]/.test(m.san)) {
      const played = analyze({ fen: m.fen, san: m.san, continuation: line.slice(1, 3) });
      const reply = played.path[0];
      if (reply?.captured && reply.to === played.m.to && reply.captured === played.m.piece)
        tags.add("trapped");
    }
    if ((m.materialSwing ?? 0) <= -2 && line.length >= 4) {
      const a = analyze({ fen: m.fen, san: m.san, continuation: line.slice(1, 4) });
      if (a.path.length >= 3 && a.path[2].captured) tags.add("calculation");
    }
  } catch {
    // A legacy record with a stale PV provides no additional tags.
  }
}

export function decisionTopics(m: Assessment, data: Analysis, book?: Catalog["book"]) {
  const root = data.positions[m.ply - 1];
  if (!root || m.depth !== root.depth || root.lines[0]?.san !== m.best) return;
  const tags = new Set<Pattern>(detectConcepts(m, root, data.moves[m.ply - 3], book));
  extraTopics(m, tags);
  return tags;
}

const strategy = new Set<Pattern>([
  "queen",
  "castle",
  "repeat",
  "center",
  "develop",
  "pawn",
  "isolated",
  "doubled",
  "shelter",
  "trapped",
]);
type Theme = {
  key: string;
  type: "tactic" | "strategy" | "variation";
  topic?: Pattern;
  opening?: Opening;
  items: Hit[];
};
const lineKey = (opening: Opening) => opening.eco + " " + opening.moves.join(" ");
function weakSpots(
  hits: Hit[],
  analyses: Record<string, Analysis>,
  catalog: Catalog,
  samples: Map<string, Set<string>>,
) {
  const patterns = new Map<string, Theme>();
  function record(point: Hit, topic?: Pattern, opening?: Opening) {
    const key = opening ? lineKey(opening) : String(topic);
    const group: Theme = patterns.get(key) ?? {
      key,
      type: opening ? "variation" : topic && strategy.has(topic) ? "strategy" : "tactic",
      topic,
      opening,
      items: [],
    };
    group.items.push(point);
    patterns.set(key, group);
  }
  for (const point of hits) {
    const { game, move: m } = point;
    const data = analyses[game.id];
    const tags = decisionTopics(m, data, catalog.book);
    if (!tags) continue;
    for (const tag of tags) if (tag !== "opening") record(point, tag);
    if (point.opening) record(point, undefined, point.opening);
  }
  return Array.from(patterns.values())
    .flatMap((theme) => {
      const games = new Set(theme.items.map((h) => h.game.id)).size;
      const positions = new Set(theme.items.map((h) => positionKey(h.move.fen))).size;
      if (games < evidencePolicy.recurringGames || (!theme.opening && positions < 2)) return [];
      return [{ ...theme, games, positions, sample: samples.get(theme.key)?.size }];
    })
    .sort((a, b) => b.games - a.games || b.positions - a.positions);
}

export function learnerPatterns(
  rows: Report[],
  analyses: Record<string, Analysis>,
  study: Study,
  now: number,
  catalog: Catalog,
) {
  const sample = uniqueReports(rows).filter((r) => r.game.provider !== "demo");
  const decisions: Decision[] = [];
  const first: Hit[] = [];
  const samples = new Map<string, Set<string>>();
  for (const row of sample) {
    const { game } = row,
      analysis = analyses[game.id];
    if (!analysis) continue;
    const times = postMoveSeconds(game);
    let found = false;
    let opening: Opening | undefined;
    for (const move of analysis.moves) {
      // Prefer an exact source sequence. The position index recognizes
      // genuine transpositions. Neither may look beyond the current decision.
      if (move.phase !== "opening") opening = undefined;
      else {
        const named = catalog.lookup(move.fen);
        if (named) {
          const prefix = game.moves.slice(0, move.ply - 1);
          opening =
            catalog
              .exact(prefix)
              .find(
                (o) => o.moves.length === prefix.length && positionKey(o.fen) === positionKey(move.fen),
              ) ?? named;
        }
      }
      if (
        move.color !== game.color ||
        game.moves[move.ply - 1] !== move.san ||
        move.grade === "forced" ||
        move.grade === "uncertain" ||
        move.depth < evidencePolicy.minDepth
      )
        continue;
      const error = supportedError(row, move);
      if (opening) {
        const key = lineKey(opening);
        const ids = samples.get(key) ?? new Set<string>();
        ids.add(game.id);
        samples.set(key, ids);
      }
      decisions.push({ game, move, error, opening, clock: decisionClock(game.timeControl, times, move.ply) });
      if (error && !found) {
        first.push({ game, move });
        found = true;
      }
    }
  }
  const costly = decisions.filter((h) => h.error).sort((a, b) => b.move.loss - a.move.loss);
  const repeated = new Map<string, Set<string>>();
  for (const { move, game } of costly) {
    const k = recurringErrorKey(move),
      ids = repeated.get(k) ?? new Set<string>();
    ids.add(game.id);
    repeated.set(k, ids);
  }
  first.sort((a, b) => sampleTime(b.game) - sampleTime(a.game));
  const after = transfer(study.history, sample, analyses, now, Infinity);
  // Repetition can be measured only when the source was itself a verified
  // mistake and both sides of the comparison still have analysis.
  const comparable = after.encounters.filter(({ original, origin, loss }) => {
    if (!original || origin === undefined || loss === undefined) return false;
    const before = analyses[original.id]?.moves[origin];
    return !!before && supportedError({ game: original }, before);
  });
  return {
    games: sample.length,
    analyzed: new Set(decisions.map((d) => d.game.id)).size,
    total: decisions.length,
    initial: decisions.filter((d) => d.move.depth < evidencePolicy.confidenceDepth).length,
    phase: breakdown(decisions, (d) => d.move.phase),
    color: breakdown(decisions, (d) => d.move.color),
    control: breakdown(decisions, (d) => controlGroup(d.game.timeControl)),
    clock: breakdown(decisions, (d) => (d.clock ? (d.clock.low ? "low" : "ample") : undefined)),
    timed: decisions.filter((d) => d.clock).length,
    first,
    costly,
    topics: weakSpots(costly, analyses, catalog, samples),
    repeated: [...repeated.values()].filter((set) => set.size >= evidencePolicy.recurringGames).length,
    applied: after.applied,
    returns: after.encounters.length,
    comparable: comparable.length,
    repeatedLater: comparable.filter((t) => t.repeated).length,
  };
}

// Construct exercises only on request, so opening the report does not replay
// every game to recover the previous move for each possible exercise.
export function errorSession(hits: Hit[], memory: Study["memory"], now: number, limit = 5): Exercise[] {
  const groups = new Map<string, { hit: Hit; games: Set<string> }>();
  for (const hit of hits) {
    if (!supportedError(hit, hit.move)) continue;
    const key = recurringErrorKey(hit.move);
    const g = groups.get(key) ?? { hit, games: new Set<string>() };
    if (hit.move.depth > g.hit.move.depth) g.hit = hit;
    g.games.add(hit.game.id);
    groups.set(key, g);
  }
  const unique = [...groups.values()].sort(
    (a, b) => b.games.size - a.games.size || b.hit.move.loss - a.hit.move.loss,
  );
  const items: Exercise[] = [],
    later: Exercise[] = [];
  const seen = new Set<string>();
  for (const { hit } of unique) {
    const k = positionKey(hit.move.fen);
    if (seen.has(k)) continue;
    const q = fromError(hit.game, hit.move);
    if (!q) continue;
    seen.add(k);
    const card = memory[exerciseKey(q)]?.card;
    if (card && +card.dueAt > now) later.push(q);
    else items.push(q);
    if (items.length >= limit) break;
  }
  return [...items, ...later].slice(0, limit);
}
