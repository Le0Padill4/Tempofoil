import { mergeAnalysis } from "../domain/review-merge";
import type { Profile } from "./profile";
import { hasPerspective, perspective, type Game } from "../domain/game";
import { type Analysis, reportStage, preserveReports } from "../domain/analysis";
import { applyReview } from "./learner";

export function queueFor(games: Game[], sync?: Profile["sync"]): Profile["batch"] {
  const ids = games
    .flatMap((game) => {
      const seat = perspective(game, sync);
      if (!seat) return [];
      const date = seat.confidence === "conflict" ? seat.date : (seat.completedAt ?? seat.date);
      return [{ id: game.id, date }];
    })
    .sort((a, b) => b.date - a.date || a.id.localeCompare(b.id))
    .slice(0, 100)
    .map((g) => g.id);
  return ids.length ? { ids, state: "working" } : undefined;
}

// Provider refreshes and explicit PGNs share one worker and one durable
// queue. Never let a one-game import evict the 100-game provider window.
// When two sources refer to one score sheet they use a single canonical ID.
export function mergeQueue(
  p: Pick<Profile, "sync" | "batch" | "games">,
  games: Game[],
  sync: Profile["sync"],
  requested: Game[] = [],
): Profile["batch"] {
  const sameProfile = p.sync?.provider === sync?.provider && p.sync?.username === sync?.username;
  const prior = sameProfile || !p.sync ? p.batch : undefined;
  const provider = sync ? (queueFor(games, sync)?.ids ?? []) : [];
  const ids = new Set(provider);
  const before = new Set(prior?.ids);
  const local = new Set(games.filter((g) => hasPerspective(g)).map((g) => g.id));
  const manual = queueFor(requested)?.ids ?? [];
  const recent = sync ? [] : (queueFor(games)?.ids ?? []);
  const kept = [...before].filter((id) => local.has(id) && !ids.has(id));
  const localIds = [...new Set([...manual, ...kept, ...recent])].slice(0, 100);
  for (const id of localIds) ids.add(id);
  if (!ids.size) return;
  const newest = manual[0] ?? provider[0];
  // One new foreground request gets priority. Existing pending jobs keep
  // their relative order ahead of other newly discovered history.
  const ordered = new Set<string>();
  if (newest && (manual.length || !before.has(newest))) ordered.add(newest);
  for (const id of before) if (ids.has(id)) ordered.add(id);
  for (const id of ids) ordered.add(id);
  const protectedIds = prior?.protected?.filter((id) => ordered.has(id));
  return {
    ids: [...ordered],
    state: prior?.state ?? "working",
    ...(protectedIds?.length ? { protected: protectedIds } : {}),
  };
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
  if (p.batch?.state !== "working" || !p.batch.ids.includes(game.id) || !p.games.includes(game)) return;
  const merged = mergeAnalysis(p.analyses[game.id], a, game);
  if (!merged) return;
  if (p.analyses[game.id] && !compatible(p, game, merged)) return {};
  // Publish both intermediate results, but create FSRS cards only from the
  // final pass. An automatic upgrade must not invalidate saved exercises.
  if (merged.pipeline?.stage === "preliminary" || merged.pipeline?.stage === "standard") {
    return { analyses: { ...p.analyses, [game.id]: preserveReports(p.analyses[game.id], merged) } };
  }
  return applyReview(p, game, merged, at);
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
