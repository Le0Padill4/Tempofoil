import { perspective, type Game } from "../domain/game";
import type { ProviderLink } from "./provider-sync";
import { handle } from "./public-profiles";

type Window = { user: string; at: number; until: number; attempt: number; latest: number; tied: string[] };
const delays = [15, 30, 60, 120];

// A delayed publication may also be an old month, or a refresh of one
// accuracy value. Neither is a reason to claim the expected game arrived.
function finish(g: Game, sync: ProviderLink) {
  const view = perspective(g, sync);
  return view?.completedAt ?? view?.date ?? 0;
}
export function latestFinished(games: Game[], sync: ProviderLink) {
  let latest: Game | undefined;
  let at = 0;
  for (const game of games) {
    const completed = finish(game, sync);
    if (completed > at) {
      latest = game;
      at = completed;
    }
  }
  return latest;
}
export function expectFinished(games: Game[], sync: ProviderLink, now: number): Window {
  const latest = games.reduce((at, g) => Math.max(at, finish(g, sync)), 0);
  const tied = games.filter((g) => latest && finish(g, sync) === latest).map((g) => g.id);
  return { user: handle(sync), at: now, until: now + 300000, attempt: 0, latest, tied };
}
export function arrived(watch: Window, games: Game[], sync: ProviderLink) {
  if (watch.user !== handle(sync)) return false;
  const tied = new Set(watch.tied);
  return games.some((g) => {
    const at = finish(g, sync);
    return at > watch.latest || (at > 0 && at === watch.latest && !tied.has(g.id));
  });
}
export function nextCheck(watch: Window, now: number, refreshAt: number) {
  const wait = delays[watch.attempt];
  if (!wait) return;
  const at = Math.max(now + wait * 1000, refreshAt);
  if (at >= watch.until) return;
  return { ...watch, attempt: watch.attempt + 1, at };
}
