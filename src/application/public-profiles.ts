import { withoutPlayer } from "../domain/game";
import { mergeLibrary } from "./learner";
import type { Profile } from "./profile";
type Link = NonNullable<Profile["sync"]>;
export const handle = (s: Link) => s.provider + "/" + s.username.toLowerCase();
export function links(p: Profile, next?: Link) {
  const result = new Map<string, Link>();
  for (const s of [...(p.linkedProfiles ?? []), p.sync, next]) if (s) result.set(handle(s), s);
  return [...result.values()];
}
export function detach(p: Profile, target: Link, remove = false): Partial<Profile> {
  const active = p.sync && handle(p.sync) === handle(target);
  const games = remove ? withoutPlayer(p.games, target) : p.games;
  const changes = remove ? mergeLibrary(p, games, active ? undefined : p.sync) : {};
  return {
    ...changes,
    linkedProfiles: links(p).filter((s) => handle(s) !== handle(target)),
    ...(active ? { sync: undefined, batch: undefined } : remove ? { batch: undefined } : {}),
  };
}
