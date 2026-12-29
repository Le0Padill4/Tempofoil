import type { Profile } from "./profile";
import { hasPerspective, type Game } from "../domain/game";
import { type Analysis, reportStage, strongerReport, preserveReports } from "../domain/analysis";
import { applyReview } from "./learner";

export function queueFor(games: Game[], sync?: Profile["sync"]): Profile["batch"] {
  const ids = games
    .filter((g) => hasPerspective(g, sync))
    .sort((a, b) => b.date - a.date || a.id.localeCompare(b.id))
    .slice(0, 100)
    .map((g) => g.id);
  return ids.length ? { ids, state: "working" } : undefined;
}

// Count games with no result at all, including no first-pass preview.
export function remaining(p: Profile, priority?: string) {
  const byId = new Map(p.games.map((g) => [g.id, g]));
  const list = (p.batch?.ids ?? []).flatMap((id) => byId.get(id) ?? []);
  const pending = list.filter((g) => !p.analyses[g.id]);
  const first = pending.find((g) => g.id === priority) ?? pending[0];
  return { list, first, done: list.length - pending.length };
}

export type BatchProgress = {
  id: string;
  stage: "preliminary" | "standard" | "verifying";
  done: number;
  total: number;
  depth: number;
};

// A D6 result can be opened immediately. It does not satisfy the automatic
// queue, including for older backups with a complete initial sweep.
export function nextAnalysis(p: Profile, priority?: string, synthetic = false) {
  const { list } = remaining(p);
  const protectedIds = new Set(p.batch?.protected);
  const pending = list.filter((g) => {
    if (protectedIds.has(g.id)) return false;
    const stage = reportStage(p.analyses[g.id]);
    if (synthetic) return stage === "pending";
    return stage !== "verified" && stage !== "insufficient";
  });
  const first = pending.find((g) => g.id === priority) ?? pending[0];
  const previous = first ? p.analyses[first.id] : undefined;
  const stage: BatchProgress["stage"] = !previous
    ? "preliminary"
    : reportStage(previous) === "standard"
      ? "verifying"
      : "standard";
  return { list, done: list.length - pending.length, first, previous, stage };
}

function compatible(p: Profile, game: Game, analysis: Analysis) {
  const accepts = (q: Profile["saved"][number]) => {
    if (q.kind !== "game" || q.source !== game.id) return true;
    const m = analysis.moves[q.ply ?? -1];
    return m && m.fen === q.fen && q.solutions.every((s) => m.solutions.includes(s));
  };
  return (
    p.saved.every(accepts) &&
    Object.values(p.study.memory).every((row) => accepts(row.exercise)) &&
    (p.session?.items ?? []).every(accepts) &&
    (p.drill?.items ?? []).every(accepts) &&
    (p.pausedDrills ?? []).every((d) => d.items.every(accepts))
  );
}

export function commitResult(p: Profile, game: Game, a: Analysis, at: number): Partial<Profile> | undefined {
  if (
    p.batch?.state !== "working" ||
    !p.batch.ids.includes(game.id) ||
    !p.games.includes(game) ||
    !strongerReport(p.analyses[game.id], a)
  )
    return;
  // Publish both intermediate results, but create FSRS cards only from the
  // final pass. An automatic upgrade must not invalidate saved exercises.
  if (a.pipeline?.stage === "preliminary" || a.pipeline?.stage === "standard") {
    if (p.analyses[game.id] && !compatible(p, game, a)) return {};
    return { analyses: { ...p.analyses, [game.id]: preserveReports(p.analyses[game.id], a) } };
  }
  return applyReview(p, game, a, at);
}

// Engine evidence depends only on the exact starting FEN and legal move
// history. Identical games share the CPU cost but never user-specific data.
export function publishPass(
  p: Profile,
  game: Game,
  before: Analysis | undefined,
  report: Analysis,
  at: number,
) {
  const batch = p.batch;
  if (
    batch?.state !== "working" ||
    !batch.ids.includes(game.id) ||
    !p.games.includes(game) ||
    p.analyses[game.id] !== before
  )
    return;
  const patch: Partial<Profile> = {};
  const protectedIds = new Set(batch.protected);
  const ids = new Set(batch.ids);
  for (const item of p.games) {
    if (
      !ids.has(item.id) ||
      p.analyses[item.id] !== before ||
      protectedIds.has(item.id) ||
      item.fen !== game.fen ||
      item.moves.length !== game.moves.length ||
      item.moves.some((m, i) => m !== game.moves[i])
    )
      continue;
    const result = commitResult({ ...p, ...patch }, item, report, at);
    if (!result?.analyses) protectedIds.add(item.id);
    else Object.assign(patch, result);
  }
  if (protectedIds.size !== (batch.protected?.length ?? 0))
    patch.batch = { ...batch, protected: [...protectedIds] };
  return patch;
}
