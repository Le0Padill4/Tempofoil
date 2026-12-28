import { DEFAULT_POSITION } from "chess.js";
import type { Analysis, Assessment } from "./analysis";
import type { Exercise } from "./courses";
import { positionKey } from "./eco";
import { evidencePolicy, recurringErrorKey, supportedError, uniqueReports } from "./evidence";
import { aggregate, sampleTime } from "./insights";
import { openingHistory, personalDrills, type Study, type Attempt, type Report } from "./learning";
import type { Choice, PersonalStats } from "./personal-stats";
import type { PersonalLine } from "./repertoire";

type Group = PersonalStats["mine"][number];
type Reports = Record<string, Analysis>;
export function repertoireIndex(lines: PersonalLine[]) {
  const byPosition = new Map<string, Exercise[]>();
  for (const drill of lines.flatMap(personalDrills)) {
    const key = positionKey(drill.fen);
    const group = byPosition.get(key);
    if (group) group.push(drill);
    else byPosition.set(key, [drill]);
  }
  return byPosition;
}

function frequencies<T>(values: T[], key: (value: T) => string) {
  const counts = new Map<string, { item: T; count: number }>();
  for (const value of values) {
    const id = key(value);
    const current = counts.get(id);
    if (current) current.count++;
    else counts.set(id, { item: value, count: 1 });
  }
  return [...counts.values()].sort((a, b) => b.count - a.count);
}
const errorAt = (choice: Choice, from: number, reports: Reports) => {
  const moves = reports[choice.game.id]?.moves ?? [];
  return moves.slice(from, evidencePolicy.openingPlies).filter((m) => supportedError(choice.row, m));
};
export function describeChoice({ sample, target }: Group, stats: PersonalStats, reports: Reports) {
  const exits = sample.flatMap(({ game, index }) => {
    const exit = stats.firstExits.get(game.id);
    const move = exit && openingHistory(game)[exit.index];
    return exit && move && exit.index >= index ? [{ ...exit, fen: move.before }] : [];
  });
  const replies = sample.flatMap(({ game, index }) => (game.moves[index + 1] ? [game.moves[index + 1]] : []));
  const errors = sample.flatMap((c) => errorAt(c, c.index, reports).map((m) => ({ m, game: c.game })));
  const seen = new Set<string>();
  const common = frequencies(
    errors.filter(({ m, game }) => {
      const key = game.id + "|" + recurringErrorKey(m);
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    }),
    ({ m }) => recurringErrorKey(m),
  )[0];
  const ply = target.index + Number(target.move.color !== target.game.color);
  const fen = ply === target.index ? target.move.before : target.move.after;
  return {
    fen,
    ply,
    exit: frequencies(exits, recurringErrorKey)[0],
    replies: frequencies(replies, (m) => m).slice(0, 3),
    responded: replies.length,
    critical: common,
    errorGames: new Set(errors.map(({ game }) => game.id)).size,
  };
}

const minimum = 5;
const initialKey = positionKey(DEFAULT_POSITION);
const score = (sample: Choice[]) => aggregate(sample.map((c) => c.row)).score;
function improvement({ sample }: Group) {
  const dated = sample.filter((c) => sampleTime(c.game) > 0 && c.game.confidence !== "conflict");
  if (dated.length < 2 * minimum) return;
  const cut = Math.floor(dated.length / 2);
  // Do not impose a chronology between games with the same timestamp.
  if (sampleTime(dated[cut - 1].game) === sampleTime(dated[cut].game)) return;
  const now = score(dated.slice(0, cut)),
    before = score(dated.slice(cut));
  if (now === null || before === null || now <= before) return;
  return { now, before, recent: cut, earlier: dated.length - cut };
}

function strength(group: Group, reports: Reports) {
  const reliable: Assessment[] = [];
  let high = 0,
    assessed = 0;
  for (const c of group.sample) {
    const ply = c.index + Number(c.move.color !== c.game.color);
    const m = reports[c.game.id]?.moves[ply];
    if (
      !m ||
      m.color !== c.game.color ||
      m.depth < evidencePolicy.minDepth ||
      m.grade === "uncertain" ||
      m.grade === "forced"
    )
      continue;
    assessed++;
    if (m.grade === "optimal" || m.grade === "sound") reliable.push(m);
    if (errorAt(c, ply, reports).some((m) => (m.expectedLoss ?? m.loss / 100) >= 0.1)) high++;
  }
  return { group, reliable: reliable.length, assessed, high };
}

export function openingFindings(
  stats: PersonalStats,
  reports: Reports,
  memory: Study["memory"],
  history: Attempt[] = [],
) {
  const families = [...stats.mineFamilies, ...stats.theirFamilies].filter((g) => g.stats.size >= minimum);
  const choices = [...stats.mine, ...stats.theirs].filter((g) => g.stats.size >= minimum);
  const scored = choices.map((group) => strength(group, reports)).filter((g) => g.assessed >= minimum);
  const weak = [...families, ...choices]
    .filter((g) => (g.stats.score ?? 100) < 40)
    .sort((a, b) => (a.stats.score ?? 0) - (b.stats.score ?? 0) || b.stats.size - a.stats.size)[0];
  const weakResponse = stats.theirs
    .filter((g) => g.stats.size >= minimum && (g.stats.score ?? 100) < 40)
    .sort((a, b) => (a.stats.score ?? 0) - (b.stats.score ?? 0) || b.stats.size - a.stats.size)[0];
  const dependable = scored
    .filter((s) => s.reliable / s.assessed >= 0.8)
    .sort((a, b) => b.reliable / b.assessed - a.reliable / a.assessed || b.assessed - a.assessed)[0];
  const high = scored
    .filter((s) => s.high >= 2 && s.high / s.assessed >= 0.4)
    .sort((a, b) => b.high / b.assessed - a.high / a.assessed || b.assessed - a.assessed)[0];
  const improving = families
    .flatMap((group) => {
      const trend = improvement(group);
      return trend ? [{ group, ...trend }] : [];
    })
    .sort((a, b) => b.now - b.before - (a.now - a.before))[0];
  // An FSRS interval is a forecast. Only count an actual unaided due recall
  // following an unassisted answer at least 14 days earlier. The chosen move
  // isn't stored for multi-answer cards, so never attribute one arbitrarily.
  const last = new Map<string, Attempt>();
  const retained = new Set<string>();
  for (const attempt of history.slice().sort((a, b) => a.at - b.at)) {
    const q = memory[attempt.key]?.exercise;
    if (!q || !(q.kind === "opening" || q.kind === "personal") || q.solutions.length !== 1) continue;
    const prior = last.get(attempt.key);
    const key = recurringErrorKey({ fen: q.fen, san: q.solutions[0] });
    if (!attempt.correct || attempt.assisted) retained.delete(key);
    else if (
      prior?.correct &&
      !prior.assisted &&
      attempt.due &&
      attempt.at - prior.at >= evidencePolicy.retentionDays * 86400000
    )
      retained.add(key);
    last.set(attempt.key, attempt);
  }
  const retainedChoice = [...stats.mine, ...stats.theirs].find(({ sample }) =>
    sample.some((c) => {
      const index = c.index + Number(c.move.color !== c.game.color);
      const m = openingHistory(c.game)[index];
      return m && retained.has(recurringErrorKey({ fen: m.before, san: m.san }));
    }),
  );
  const strong = scored
    .filter((s) => (s.group.stats.score ?? 0) >= 60 && s.reliable / s.assessed >= 0.8)
    .sort((a, b) => (b.group.stats.score ?? 0) - (a.group.stats.score ?? 0))[0];
  const colors = stats.colors
    .filter((m) => m.size >= minimum)
    .sort((a, b) => (b.score ?? 0) - (a.score ?? 0));
  return {
    weak,
    weakResponse,
    dependable,
    high,
    improving,
    retainedChoice,
    strong,
    color: colors.length === 2 && colors[0].score !== colors[1].score ? colors[0] : undefined,
  };
}

// For a named saved branch we require its entire opening sequence and color.
// A transposition can share a tactical card without proving exact recall of this line.
export function strongestRepertoire(rows: Report[], lines: PersonalLine[], reports: Reports) {
  if (!lines.length) return;
  const lengths = [...new Set(lines.map((l) => l.moves.length))];
  const signatures = new Map(lines.map((l) => [l.color + " " + l.moves.join(" "), l]));
  const matches = new Map<PersonalLine, Report[]>();
  for (const row of uniqueReports(rows)) {
    const { game } = row;
    if (positionKey(game.fen) !== initialKey) continue;
    for (const n of lengths) {
      if (n > game.moves.length) continue;
      const line = signatures.get(game.color + " " + game.moves.slice(0, n).join(" "));
      if (!line) continue;
      const sample = matches.get(line) ?? [];
      sample.push(row);
      matches.set(line, sample);
    }
  }
  return [...matches]
    .flatMap(([line, games]) => {
      if (games.length < minimum) return [];
      const score = aggregate(games).score;
      if (score === null || score < 60) return [];
      const plans = games.flatMap(({ game }) => {
        const moves = reports[game.id]?.moves
          .slice(0, line.moves.length)
          .filter((m) => m.color === game.color);
        if (
          !moves?.length ||
          moves.some((m) => m.depth < evidencePolicy.minDepth || m.grade === "uncertain") ||
          moves.every((m) => m.grade === "forced")
        )
          return [];
        return [moves.every((m) => m.grade === "optimal" || m.grade === "sound" || m.grade === "forced")];
      });
      const clean = plans.filter(Boolean).length;
      if (plans.length < minimum || clean / plans.length < 0.8) return [];
      return [{ line, score, size: games.length, clean, analyzed: plans.length }];
    })
    .sort((a, b) => b.score - a.score || b.analyzed - a.analyzed)[0];
}
