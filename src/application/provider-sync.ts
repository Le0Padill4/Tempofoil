import type { Game } from "../domain/game";
import type { Profile } from "./profile";
import { handle, links } from "./public-profiles";
import { mergeLibrary } from "./learner";
import { queueFor } from "./batch";

export type ProviderLink = NonNullable<Profile["sync"]>;
export type RequestProfile = Pick<ProviderLink, "provider" | "username" | "limit" | "auto">;
type Page = {
  games: Game[];
  skipped: number;
  issues: string[];
  incomplete: boolean;
  more?: boolean;
  unchanged?: number;
};
type Ports = {
  read: () => Profile;
  fetch: (since: number, known: Game[]) => Promise<Page>;
  merge: (known: Game[], incoming: Game[]) => Game[];
  // The new cursor and corresponding games are a SINGLE durable transaction.
  write: (before: Profile, after: Profile) => Promise<void>;
  signal: AbortSignal;
  now: () => number;
};
export function updateLink(p: Profile, sync: ProviderLink) {
  return { sync, linkedProfiles: links(p, sync) };
}
export function syncWindow(old: ProviderLink | undefined, requested: RequestProfile) {
  if (
    !old ||
    old.username !== requested.username ||
    old.provider !== requested.provider ||
    (!old.incomplete && old.limit !== requested.limit)
  )
    return 0;
  return Math.max(0, old.at - 2 * 86400000);
}
export async function pullFinished(requested: RequestProfile, ports: Ports) {
  const { read, write, fetch, merge, signal, now } = ports;
  const prev = read().sync;
  const old =
    prev?.provider === requested.provider && prev.username === requested.username ? prev : undefined;
  const since = syncWindow(old, requested);
  const start = now();
  let added = 0,
    updated = 0,
    unchanged = 0,
    skipped = 0,
    page = 0;
  const issues = new Set<string>();
  let expected = prev;
  for (;;) {
    signal.throwIfAborted();
    const result = await fetch(since, read().games);
    signal.throwIfAborted();
    const p = read();
    if (expected !== p.sync) throw Error("cancelled");
    const games = result.games.length ? merge(p.games, result.games) : p.games;
    const increase = games.length - p.games.length;
    added += increase;
    updated += result.games.length - increase;
    if (!page++) unchanged = result.unchanged ?? 0;
    skipped = Math.max(skipped, result.skipped);
    for (const i of result.issues) issues.add(i);
    // A stalled provider must not spin, nor mark an unfinished window successful.
    const more = !!result.more && result.games.length > 0 && page < 50 && !result.incomplete;
    const incomplete = result.incomplete || !!result.more;
    const sync: ProviderLink = {
      ...requested,
      historySince: since
        ? (old?.historySince ?? 0)
        : result.games.length >= requested.limit
          ? Math.min(...result.games.map((g) => g.date))
          : 0,
      at: incomplete ? (old?.at ?? 0) : start,
      checkedAt: now(),
      incomplete,
    };
    const switched = !p.sync || handle(p.sync) !== handle(sync);
    const library = result.games.length || switched ? mergeLibrary(p, games, sync) : {};
    const next = { ...p, ...library, ...updateLink(p, sync) };
    if (switched || !p.batch || increase > 0 || result.games.some((g) => !p.analyses[g.id])) {
      const batch = queueFor(next.games, sync);
      next.batch = batch && !switched && p.batch?.state === "paused" ? { ...batch, state: "paused" } : batch;
    }
    await write(p, next);
    expected = sync;
    if (!more)
      return { added, updated, unchanged, skipped, incomplete, issues: [...issues], total: added + updated };
  }
}
