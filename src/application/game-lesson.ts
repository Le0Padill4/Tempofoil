import { Chess, DEFAULT_POSITION, type Move } from "chess.js";
import type { Profile } from "./profile";
import type { Game } from "../domain/game";
import { positionKey, type AtlasLine } from "../domain/eco";
import { activeFor } from "../domain/game";
import { recurringErrorKey, supportedError } from "../domain/evidence";
import type { Analysis, Assessment } from "../domain/analysis";
import { fullLesson } from "./opening-library";
import { trainable } from "./game-review";

export type HistoryProfile = Pick<
  Profile,
  "study" | "deepStudy" | "pausedCourses" | "games" | "sync" | "analyses"
> &
  Partial<Pick<Profile, "elo" | "ratingKnown" | "batch">>;

type Witness = { line: AtlasLine; at: number; san: string; ply: number; repaired?: boolean };
type Cursor = NonNullable<HistoryProfile["deepStudy"]>;
const signatures = new WeakMap<Cursor, Move[]>();

// Signatures are immutable snapshots, not necessarily in the same move order
// as the game. Never play the theoretical LAN on the PGN's different board.
function signatureMoves(c: Cursor) {
  const cached = signatures.get(c);
  if (cached) return cached;
  const board = new Chess();
  const result: Move[] = [];
  for (const lan of c.signature?.split(" ") ?? []) {
    if (!/^[a-h][1-8][a-h][1-8][nbrq]?$/.test(lan)) break;
    try {
      result.push(board.move({ from: lan.slice(0, 2), to: lan.slice(2, 4), promotion: lan[4] }));
    } catch {
      // A stale or damaged suffix provides no evidence for later moves.
      break;
    }
  }
  signatures.set(c, result);
  return result;
}

// Only decisions reached in the same seat provide evidence. Merely opening a
// course, jumping to a later ply or starting a challenge does not imply study.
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
    for (const san of q.solutions)
      record(q.fen, { line, at, san, ply: q.ply, repaired: q.line.startsWith("deep-") });
  }
  for (const active of [p.deepStudy, ...(p.pausedCourses ?? [])]) {
    for (const c of [active, active?.returnTo]) {
      if (
        !c?.signature ||
        c.color !== game.color ||
        game.fen !== DEFAULT_POSITION ||
        (!c.ply && !c.answer) ||
        !["learn", "compare", "recall", "random"].includes(c.mode)
      )
        continue;
      const line = lookup(c.id);
      if (!line) continue;
      const viewed = c.mode === "learn" || c.mode === "compare" ? c.viewed : undefined;
      const path = signatureMoves(c);
      for (let i = c.start; i < Math.min(path.length, c.ply + Number(!!c.answer)); i++) {
        const candidate = path[i];
        if (
          (viewed && !viewed.includes(i)) ||
          (!c.rescue && line.warnings[i]) ||
          (i === c.ply && c.answer !== candidate.san)
        )
          continue;
        record(candidate.before, { line, at: c.at, san: candidate.san, ply: i, repaired: c.rescue });
      }
    }
  }
  let lastStudied: number | undefined, matched: Witness | undefined;
  let difference: { index: number; move: Move; expected: Witness } | undefined;
  let transposed = false;
  for (const [index, move] of moves.entries()) {
    const key = positionKey(move.before);
    const choices = witnesses.get(key);
    if (!choices) continue;
    witnesses.delete(key);
    const hit = choices.get(move.san);
    // If both orders reach the same later board in this very course, treat
    // that prefix as a transposition. Keep the first unresolved difference.
    if (difference) {
      const prior = difference.expected;
      if (![...choices.values()].some((w) => w.line.id === prior.line.id && w.ply > prior.ply)) continue;
      transposed = true;
      difference = undefined;
    }
    if (hit) {
      matched = hit;
      lastStudied = index;
      continue;
    }
    const expected = [...choices.values()].sort((a, b) => b.at - a.at)[0];
    if (expected) difference = { index, move, expected };
  }
  return { lastStudied, difference, matched, transposed };
}

export type StudyTrace = ReturnType<typeof studyTrace>;

// A lesson ply is not necessarily the PGN ply. Preserve the course's own
// position and color even if the game transposed or has a different ECO label.
export function courseFromGame(
  trace: StudyTrace,
  color: Game["color"],
  fallback?: AtlasLine,
  practice = false,
) {
  // Knowing a common first move does not replace a more specific course.
  const relevant = !fallback || (trace?.lastStudied ?? -1) + 1 >= fallback.moves.length;
  const target = trace?.difference?.expected ?? (relevant ? trace?.matched : undefined);
  const line = target?.line ?? fallback;
  if (!line) return;
  const mode = practice ? "practice" : target?.repaired ? "review-fixed" : "review";
  return fullLesson(line.id, color) + "/" + mode + "-" + (target?.ply ?? 0);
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
