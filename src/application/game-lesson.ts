import { Chess, DEFAULT_POSITION, type Move } from "chess.js";
import type { Profile } from "./profile";
import type { Game } from "../domain/game";
import { positionKey, type AtlasLine } from "../domain/eco";
import { activeFor } from "../domain/game";
import { recurringErrorKey, supportedError } from "../domain/evidence";
import type { Analysis, Assessment } from "../domain/analysis";
import { trainable } from "./game-review";

export type HistoryProfile = Pick<
  Profile,
  "study" | "deepStudy" | "pausedCourses" | "games" | "sync" | "analyses"
> &
  Partial<Pick<Profile, "elo" | "ratingKnown" | "batch">>;

type Witness = { line: AtlasLine; at: number; san: string; ply: number };
// Only compare decisions actually reached in this seat. Never infer that an
// entire course has been studied because the learner opened its first page.
export function studyTrace(
  game: Game,
  moves: Move[],
  p: HistoryProfile,
  lookup: (id: string) => AtlasLine | undefined,
) {
  if (!activeFor(game, p.sync)) return;
  const witnesses = new Map<string, Map<string, Witness>>();
  const visited = new Set(moves.map((m) => positionKey(m.before)));
  function record(before: string, example: Witness) {
    const key = positionKey(before);
    if (!visited.has(key)) return;
    const options = witnesses.get(key) ?? new Map<string, Witness>();
    const old = options.get(example.san);
    if (!old || old.at < example.at) options.set(example.san, example);
    witnesses.set(key, options);
  }
  for (const { decision: q, at } of p.study.history) {
    if (
      !q?.line ||
      q.kind !== "opening" ||
      q.applied ||
      q.objective !== "exact" ||
      q.ply === undefined ||
      q.fen.split(" ")[1] !== game.color
    )
      continue;
    const id = q.line.match(/^(?:deep|eco)-([a-z0-9-]+)$/)?.[1];
    const line = id && lookup(id);
    if (!line) continue;
    for (const san of q.solutions) record(q.fen, { line, at, san, ply: q.ply });
  }
  // The saved course signature also includes the opponent's moves. The
  // current unanswered ply and any skipped setup before start are excluded.
  for (const c of [p.deepStudy, ...(p.pausedCourses ?? [])]) {
    if (!c?.signature || c.color !== game.color || c.rescue || (!c.ply && !c.answer)) continue;
    const line = lookup(c.id);
    if (!line || game.fen !== DEFAULT_POSITION) continue;
    const order = c.signature.split(" ");
    for (let i = 0; i < Math.min(order.length, c.ply + Number(!!c.answer), moves.length); i++) {
      const actual = moves[i];
      const same = actual.lan === order[i];
      if (i >= c.start) {
        const candidate = same
          ? actual
          : new Chess(actual.before).moves({ verbose: true }).find((m) => m.lan === order[i]);
        if (candidate && !line.warnings[i] && (i < c.ply || c.answer === candidate.san))
          record(actual.before, { line, at: c.at, san: candidate.san, ply: i });
      }
      if (!same) break;
    }
  }
  let lastStudied: number | undefined;
  for (const [index, move] of moves.entries()) {
    const choices = witnesses.get(positionKey(move.before));
    if (!choices) continue;
    // Returning to the same board later in the game is not another first departure.
    witnesses.delete(positionKey(move.before));
    if (choices.has(move.san)) {
      lastStudied = index;
      continue;
    }
    const expected = [...choices.values()].sort((a, b) => b.at - a.at)[0];
    if (expected) return { lastStudied, difference: { index, move, expected } };
  }
  return { lastStudied };
}

export function studiedDeparture(...args: Parameters<typeof studyTrace>) {
  return studyTrace(...args)?.difference;
}

export function reviewPriorities(game: Game, analysis: Analysis, history?: HistoryProfile) {
  const issues = analysis.moves.filter(
    (m) =>
      supportedError({ game }, m) &&
      trainable(m, m.fen, game.moves[m.ply - 1], analysis.positions[m.ply - 1]),
  );
  const counts = new Map(issues.map((m) => [recurringErrorKey(m), new Set([game.id])]));
  if (history && issues.length && activeFor(game, history.sync)) {
    for (const other of history.games) {
      if (other.id === game.id || other.color !== game.color || !activeFor(other, history.sync)) continue;
      for (const m of history.analyses[other.id]?.moves ?? []) {
        if (supportedError({ game: other }, m)) counts.get(recurringErrorKey(m))?.add(other.id);
      }
    }
  }
  const count = (m: Assessment) => counts.get(recurringErrorKey(m))?.size ?? 0;
  const repeated = issues
    .filter((m) => count(m) > 1)
    .sort((a, b) => count(b) - count(a) || b.loss - a.loss)[0];
  const major = issues.find((m) => m.loss >= 10);
  const priority = (m: Assessment) =>
    m.loss +
    Math.min(3, Math.max(0, count(m) - 1)) * 14 +
    (m.best.endsWith("#") ? 50 : m.classification === "miss" ? 25 : 0) +
    (m.phase === "opening" ? 7 : 0) +
    (m.played?.mate ? 16 : 0);
  const choices = issues.slice().sort((a, b) => priority(b) - priority(a));
  // A hard resource that succeeded can be worth retrieving a second time.
  const reinforcement = analysis.moves.find(
    (m) =>
      game.color === m.color &&
      m.depth >= 14 &&
      m.checked &&
      (m.classification === "great" || m.classification === "brilliant") &&
      m.solutions.includes(m.san) &&
      trainable(m, m.fen, game.moves[m.ply - 1], analysis.positions[m.ply - 1]),
  );
  if (reinforcement) choices.push(reinforcement);
  const seen = new Set<string>();
  const picks = choices
    .filter((m) => {
      const key = positionKey(m.fen);
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    })
    .slice(0, 3);
  return { first: issues[0], major, picks, repeated: repeated && { move: repeated, games: count(repeated) } };
}
