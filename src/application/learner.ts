import { supportedError } from "../domain/evidence";
import { type Exercise, exerciseKey } from "../domain/courses";
import type { Analysis } from "../domain/analysis";
import type { Game } from "../domain/game";
import { fromError, newMemory, type Report } from "../domain/learning";
import type { Profile } from "./profile";

export function studyPool(rows: Report[], sync: Profile["sync"]) {
  const real = rows.filter(
    ({ game: g }) =>
      g.provider === "pgn" ||
      (g.provider !== "demo" &&
        (!sync ||
          (sync.provider === g.provider &&
            sync.username.toLowerCase() === (g.color === "w" ? g.white : g.black).toLowerCase()))),
  );
  return { real, relevant: real.length ? real : rows.filter((r) => r.game.provider === "demo") };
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
  return {
    games,
    sync,
    session: p.session?.items.every(keep) ? p.session : undefined,
    drill: p.drill?.items.every(keep) ? p.drill : undefined,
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
    if (assessment) return fromError(game, assessment);
  }
  const saved = p.saved.flatMap((q) => refresh(q) ?? []);
  for (const [key, entry] of Object.entries(memory)) {
    if (!linked(entry.exercise)) continue;
    const exercise = refresh(entry.exercise);
    if (exercise) memory[key] = { ...entry, exercise };
    else delete memory[key];
  }
  // An inconclusive new search must never silently destroy previously validated work.
  if (
    (saved.length < p.saved.length || Object.keys(memory).length < Object.keys(p.study.memory).length) &&
    !confirmRemoval()
  )
    return {};
  const losses = analysis.moves.filter((m) => supportedError({ game }, m)).sort((a, b) => b.loss - a.loss);
  for (const m of losses) {
    const exercise = fromError(game, m);
    if (!exercise) continue;
    const key = exerciseKey(exercise);
    memory[key] ??= newMemory(exercise, at);
  }
  return {
    study: { memory, history: p.study.history },
    analyses: { ...p.analyses, [game.id]: analysis },
    saved,
    session: p.session?.items.some(linked) ? undefined : p.session,
    drill: p.drill?.items.some(linked) ? undefined : p.drill,
  };
}
