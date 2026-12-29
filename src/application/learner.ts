import { preserveReports, type Analysis } from "../domain/analysis";
import { type Exercise, exerciseKey } from "../domain/courses";
import { supportedError } from "../domain/evidence";
import { activeFor, forProfile, type Game } from "../domain/game";
import { fromError, newMemory, type Report } from "../domain/learning";
import { reviewPriorities } from "./game-lesson";
import type { Profile } from "./profile";

// Pick actual errors by family and side, across transpositions. Do not count a
// departure from the catalog or a provisional engine score as an error.
export function familyReview(
  rows: Report[],
  analyses: Profile["analyses"],
  family: string,
  color: Game["color"],
) {
  return rows
    .flatMap((row) => {
      const a = analyses[row.game.id];
      if (
        row.game.color !== color ||
        row.opening?.family !== family ||
        !a ||
        a.pipeline?.stage === "preliminary" ||
        a.pipeline?.stage === "standard"
      )
        return [];
      return row.errors
        .filter((m) => m.phase === "opening" && supportedError(row, m))
        .map((m) => ({ game: row.game, move: m }));
    })
    .sort((x, y) => y.move.loss - x.move.loss || y.game.date - x.game.date);
}

export function studyPool(rows: Report[], sync: Profile["sync"]) {
  const real = rows.filter(({ game }) => activeFor(game, sync));
  return { real, relevant: real.length ? real : rows.filter((r) => r.game.provider === "demo") };
}

// A saved session may predate a public-profile switch. Preserve the seat
// that posed the question, even when the same game belongs to both people.
export function sameSeat(q: Exercise, game: Game | undefined, sync: Profile["sync"]) {
  if (!q.source) return true;
  if (!game || game.id !== q.source) return false;
  return game.provider === "demo" ? !sync : activeFor(game, sync) && game.color === q.fen.split(" ")[1];
}

// Selecting a public profile changes automatic recommendations, never historical XP.
export function activeMemory(p: Pick<Profile, "games" | "study" | "sync">) {
  const games = new Map(p.games.map((g) => [g.id, g]));
  return Object.fromEntries(
    Object.entries(p.study.memory).filter(([, { exercise: q }]) => {
      if (!q.source) return true;
      return sameSeat(q, games.get(q.source), p.sync);
    }),
  );
}
function scheduleReview(
  p: Profile,
  game: Game,
  analysis: Analysis,
  memory: Profile["study"]["memory"],
  at: number,
) {
  const { picks } = reviewPriorities(game, analysis, p);
  for (const m of picks) {
    const exercise = fromError(game, m);
    if (!exercise) continue;
    const key = exerciseKey(exercise);
    memory[key] ??= newMemory(exercise, at);
  }
}
export function mergeLibrary(p: Profile, games: Game[], sync: Profile["sync"]): Partial<Profile> {
  const kept = new Set(games.map((g) => g.id));
  const keep = (q: Exercise) => !q.source || kept.has(q.source);
  const study = {
    ...p.study,
    history: p.study.history.map((a) =>
      a.decision?.source && !kept.has(a.decision.source) ? { ...a, decision: undefined } : a,
    ),
    memory: Object.fromEntries(Object.entries(p.study.memory).filter(([, m]) => keep(m.exercise))),
  };
  const current = games.map((g) => forProfile(g, sync));
  // A tactic may be independently supported by several games. Deleting
  // the displayed source removes its references, not an equivalent schedule.
  // Never attach the old event itself to a game the learner did not study.
  const removed = new Set(
    Object.keys(p.study.memory).filter(
      (key) => p.study.memory[key].exercise.kind === "game" && !Object.hasOwn(study.memory, key),
    ),
  );
  for (const game of current) {
    if (!removed.size) break;
    if (game.provider === "demo" || !activeFor(game, sync)) continue;
    for (const move of p.analyses[game.id]?.moves ?? []) {
      if (!supportedError({ game }, move)) continue;
      const exercise = fromError(game, move);
      if (!exercise) continue;
      const key = exerciseKey(exercise);
      if (removed.delete(key)) study.memory[key] = { ...p.study.memory[key], exercise };
    }
  }
  const previous = new Map(p.games.map((g) => [g.id, g]));
  for (const g of current) {
    const old = previous.get(g.id);
    if (old && old.color !== g.color && p.analyses[g.id])
      scheduleReview(p, g, p.analyses[g.id], study.memory, Date.now());
  }
  return {
    games: current,
    sync,
    session: p.session?.items.every(keep) ? p.session : undefined,
    drill: p.drill?.items.every(keep) ? p.drill : undefined,
    pausedDrills: p.pausedDrills?.filter((d) => d.items.every(keep)),
    study,
    analyses: Object.fromEntries(Object.entries(p.analyses).filter(([k]) => kept.has(k))),
    bookmarks: Object.fromEntries(Object.entries(p.bookmarks).filter(([k]) => kept.has(k))),
    saved: p.saved.filter(keep),
  };
}

// Updating engine evidence is one profile transaction. Never generate attempt history from a loss.
export function applyReview(
  p: Profile,
  game: Game,
  analysis: Analysis,
  at: number,
  confirmRemoval: () => boolean = () => false,
): Partial<Profile> {
  const memory = { ...p.study.memory };
  const linked = (q: Exercise) => q.source === game.id && q.kind === "game";
  function refresh(q: Exercise) {
    if (!linked(q)) return q;
    const assessment = analysis.moves[q.ply ?? -1];
    if (assessment)
      return fromError(
        assessment.color === game.color ? game : { ...game, color: assessment.color },
        assessment,
      );
  }
  // A deeper search can expand the accepted replies without changing the skill.
  // Removing even one reply can invalidate earlier successes, regardless of list size.
  function stillValid(q: Exercise, next: Exercise) {
    return (
      exerciseKey({ ...next, solutions: q.solutions }) === exerciseKey(q) &&
      q.solutions.every((san) => next.solutions.includes(san))
    );
  }
  let destructive = false;
  const saved = p.saved.flatMap((q) => {
    if (!linked(q)) return [q];
    const exercise = refresh(q);
    if (!exercise || !stillValid(q, exercise)) destructive = true;
    return exercise ?? [];
  });

  // Remove stale keys first so a replacement never overwrites a different schedule.
  const transfers = new Map<string, { key: string; exercise: Exercise }[]>();
  for (const [key, entry] of Object.entries(p.study.memory)) {
    if (!linked(entry.exercise)) continue;
    const exercise = refresh(entry.exercise);
    if (exercise && exerciseKey(exercise) === key) {
      memory[key] = { ...entry, exercise };
      continue;
    }
    delete memory[key];
    if (!exercise) {
      destructive = true;
      continue;
    }
    const target = exerciseKey(exercise);
    const candidates = transfers.get(target) ?? [];
    candidates.push({ key, exercise });
    transfers.set(target, candidates);
  }
  for (const [target, candidates] of transfers) {
    const { key, exercise } = candidates[0];
    const previous = p.study.memory[key];
    if (candidates.length === 1 && !p.study.memory[target] && stillValid(previous.exercise, exercise)) {
      memory[target] = { ...previous, exercise };
    } else {
      destructive = true;
      memory[target] ??= newMemory(exercise, at);
    }
  }
  // A recalculation must not discard a paused lesson, its attempt or its
  // index. Replace only compatible entries and keep the original ordering.
  function resume<T extends NonNullable<Profile["session"]>>(slot: T): T | undefined {
    if (!slot.items.some(linked)) return slot;
    const items: Exercise[] = [];
    for (const q of slot.items) {
      const next = refresh(q);
      if (!next || !stillValid(q, next)) {
        destructive = true;
        return;
      }
      items.push(next);
    }
    return { ...slot, items };
  }
  const session = p.session && resume(p.session);
  const drill = p.drill && resume(p.drill);
  const pausedDrills = p.pausedDrills?.flatMap((entry) => resume(entry) ?? []);
  if (destructive && !confirmRemoval()) return {};
  scheduleReview(p, game, analysis, memory, at);
  return {
    study: { memory, history: p.study.history },
    analyses: { ...p.analyses, [game.id]: preserveReports(p.analyses[game.id], analysis) },
    saved,
    session,
    drill,
    pausedDrills,
  };
}
