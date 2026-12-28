import { supportedError, recurringErrorKey, evidencePolicy } from "./evidence";
import type { Move } from "chess.js";
import { accuracy, type Analysis, type Assessment } from "./analysis";
import { type AtlasLine, type Continuation, positionKey } from "./eco";
import type { Exercise } from "./courses";
import { lesson } from "./education";
import type { Game } from "./game";
import { aggregate, groups } from "./insights";
import { fromError, openingHistory, type Report } from "./learning";

type Reports = Record<string, Analysis>;
interface Catalog {
  lookup: (fen: string) => AtlasLine | undefined;
  continuations: (fen: string) => Continuation[];
}
interface Event {
  game: Game;
  index: number;
  move: Move;
}
export interface Choice extends Event {
  line: AtlasLine;
  row: Report;
}
export interface Signal {
  game: Game;
  index: number;
  assessment?: Assessment;
  count: number;
  san: string;
}

const bands = ["<1000", "1000–1399", "1400–1799", "1800+", "?"];
export function ratingBand(game: Game) {
  const rating = game.color === "w" ? game.blackRating : game.whiteRating;
  if (!rating) return "?";
  return rating < 1000 ? "<1000" : rating < 1400 ? "1000–1399" : rating < 1800 ? "1400–1799" : "1800+";
}

function metrics(rows: Report[], reports: Reports) {
  const grades: Assessment[] = [];
  let cp = 0,
    sampled = 0,
    analyzed = 0;
  for (const { game } of rows) {
    const report = reports[game.id];
    if (!report) continue;
    analyzed++;
    for (const m of report.moves.slice(0, 20)) {
      if (m.color === game.color && m.grade !== "forced" && m.grade !== "uncertain") grades.push(m);
    }
    // Compare the same horizon, always from the player’s point of view. Missing boards
    // and mates have no centipawn mean and are excluded from that denominator.
    const end = report.positions[20];
    if (end && end.mate === undefined && end.depth >= 5) {
      cp += end.cp * (game.color === "w" ? 1 : -1);
      sampled++;
    }
  }
  const result = aggregate(rows);
  const size = rows.length;
  const percent = (n: number) => (size ? Math.round((n * 100) / size) : null);
  return {
    ...result,
    size,
    analyzed,
    graded: grades.length,
    accuracy: accuracy(grades),
    winRate: percent(result.wins),
    drawRate: percent(result.draws),
    lossRate: percent(result.losses),
    meanCp: sampled ? Math.round(cp / sampled) : null,
    sampled,
  };
}

function summarize(decisions: Map<string, Choice[]>, reports: Reports) {
  return [...decisions.values()]
    .map((group) => {
      const sample = group.slice().sort((a, b) => b.game.date - a.game.date);
      const target =
        sample.find(({ game, index, move }) => {
          const m = reports[game.id]?.moves[move.color === game.color ? index : index + 1];
          return m?.color === game.color && m.solutions.length;
        }) ??
        sample.find(({ move, game, index }) => move.color === game.color || index + 1 < game.moves.length) ??
        sample[0];
      return {
        target,
        stats: metrics(
          group.map((entry) => entry.row),
          reports,
        ),
      };
    })
    .sort(
      (a, b) =>
        b.stats.size - a.stats.size ||
        a.target.index - b.target.index ||
        a.target.line.name.localeCompare(b.target.line.name),
    );
}

function occurrences() {
  const values = new Map<string, Signal>();
  const seen = new Set<string>();
  function add(key: string, point: Omit<Signal, "count">) {
    const id = point.game.id + "|" + key;
    if (seen.has(id)) return;
    seen.add(id);
    const old = values.get(key);
    if (old && old.game.date >= point.game.date) old.count++;
    else values.set(key, { ...point, count: (old?.count ?? 0) + 1 });
  }
  const sorted = () =>
    [...values.values()].sort((a, b) => b.count - a.count || b.game.date - a.game.date || a.index - b.index);
  return { add, sorted };
}

export function personalStats(rows: Report[], reports: Reports, index: Catalog) {
  const mine = new Map<string, Choice[]>(),
    theirs = new Map<string, Choice[]>();
  const misses = occurrences(),
    repeated = occurrences(),
    departures = occurrences();
  let missCount = 0;
  let classified = 0;
  const distinct = [...new Map(rows.map((r) => [r.game.id, r])).values()];
  for (const row of distinct) {
    const { game } = row;
    if (reports[game.id]?.classifier) classified++;
    const history = openingHistory(game);
    const names = new Set<string>();
    const start = index.lookup(game.fen);
    if (start) names.add(start.name);
    let following = true;
    for (const [i, m] of history.entries()) {
      const line = index.lookup(m.after);
      // A family name can recur on the next ply under a different ECO. The player
      // who first established that label in this particular game keeps the credit.
      if (line && !names.has(line.name)) {
        names.add(line.name);
        const table = m.color === game.color ? mine : theirs;
        const matches = table.get(line.id) ?? [];
        matches.push({ row, game, line, index: i, move: m });
        table.set(line.id, matches);
      }
      if (!following) continue;
      const edges = index.continuations(m.before);
      if (!edges.some((e) => e.san === m.san)) {
        following = false;
        if (edges.length && m.color === game.color)
          departures.add(positionKey(m.before) + " " + m.san, {
            game,
            index: i,
            san: m.san,
            assessment: reports[game.id]?.moves[i],
          });
      }
    }
    for (const a of reports[game.id]?.moves ?? []) {
      if (!supportedError(row, a)) continue;
      const signal = { game, index: a.ply - 1, san: a.san, assessment: a };
      if (a.classification === "miss") {
        missCount++;
        misses.add(recurringErrorKey(a), signal);
      }
      if (["slip", "mistake", "major"].includes(a.grade)) repeated.add(recurringErrorKey(a), signal);
    }
  }
  const band = (key: (r: Report) => string) =>
    groups(distinct, key).map(([label, group]) => ({ label, ...metrics(group, reports) }));
  // A separate one-family-per-game comparison. Family labels do not imply who chose a line.
  const families = groups(
    distinct.filter((r) => r.opening),
    (r) => r.opening?.family ?? "",
  )
    .map(([name, members]) => {
      const reference = members[0].opening;
      const target = reference && index.lookup(reference.fen);
      return { name, target, ...metrics(members, reports) };
    })
    .filter((s) => s.size >= 5)
    .sort((a, b) => (b.score ?? 0) - (a.score ?? 0));
  const last = families.at(-1);
  const comparison = last && last.score !== families[0].score ? { best: families[0], weak: last } : undefined;
  return {
    overall: metrics(distinct, reports),
    mine: summarize(mine, reports),
    theirs: summarize(theirs, reports),
    colors: band((r) => r.game.color),
    ratings: band((r) => ratingBand(r.game)).sort((a, b) => bands.indexOf(a.label) - bands.indexOf(b.label)),
    comparison,
    departures: departures.sorted(),
    repeated: repeated.sorted().filter((s) => s.count >= evidencePolicy.recurringGames),
    misses: misses.sorted(),
    missCount,
    classified,
  };
}
export type PersonalStats = ReturnType<typeof personalStats>;

export function directDrill(
  game: Game,
  ply: number,
  reports: Reports,
  catalog: Catalog,
): Exercise | undefined {
  const history = openingHistory(game);
  const m = history[ply];
  const analysis = reports[game.id]?.moves[ply];
  if (analysis && analysis.color === game.color && analysis.ply === ply + 1) {
    // Use the previous move from the original recorded game, including late tactical decisions.
    const q = fromError(game, analysis);
    if (q) return { ...q, last: reports[game.id].moves[ply - 1]?.uci };
    return;
  }
  if (!m || m.color !== game.color) return;
  const edges = catalog.continuations(m.before);
  const current = edges.find((edge) => edge.san === m.san) ?? edges[0];
  const line = current?.lines.reduce((shortest, next) =>
    next.moves.length < shortest.moves.length ? next : shortest,
  );
  if (!line) return;
  const path = line.keys.findIndex(
    (key, i) => key === positionKey(m.before) && line.moves[i] === current.san,
  );
  const q = lesson(line, game.color, "recall").find((item) => item.ply === path);
  if (!q) return;
  return {
    ...q,
    title: { en: "Recall a continuation", es: "Recuerda una continuación" },
    detail: { en: "From your game", es: "De tu partida" },
    fen: m.before,
    ply,
    source: game.id,
    line: path === ply ? q.line : undefined,
    last: history[ply - 1]?.lan,
  };
}
