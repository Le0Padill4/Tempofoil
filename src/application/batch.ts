import type { Profile } from "./profile";
import type { Game } from "../domain/game";
import type { Analysis } from "../domain/analysis";
import { applyReview } from "./learner";

export function queueFor(games: Game[], sync?: Profile["sync"]): Profile["batch"] {
  const ids = games
    .filter(
      (g) =>
        g.provider !== "demo" &&
        (!sync
          ? g.provider === "pgn"
          : g.provider === sync.provider &&
            (g.color === "w" ? g.white : g.black).toLowerCase() === sync.username.toLowerCase()),
    )
    .sort((a, b) => b.date - a.date || a.id.localeCompare(b.id))
    .slice(0, 100)
    .map((g) => g.id);
  return ids.length ? { ids, state: "working" } : undefined;
}

export function remaining(p: Profile, priority?: string) {
  const byId = new Map(p.games.map((g) => [g.id, g]));
  const list = (p.batch?.ids ?? []).flatMap((id) => byId.get(id) ?? []);
  const pending = list.filter((g) => !p.analyses[g.id]);
  const first = pending.find((g) => g.id === priority) ?? pending[0];
  return { list, first, done: list.length - pending.length };
}

export function commitResult(p: Profile, game: Game, a: Analysis, at: number) {
  if (
    p.batch?.state !== "working" ||
    !p.batch.ids.includes(game.id) ||
    !p.games.includes(game) ||
    p.analyses[game.id]
  )
    return;
  return applyReview(p, game, a, at);
}
