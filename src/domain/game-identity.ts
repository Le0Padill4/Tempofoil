import { combineGame, providerIdentity, type Game, player } from "./game";

// A PGN's local key may predate the availability of the provider URL. Use a
// unique, exact instant as secondary evidence, never a date or a result alone.
function witnesses(g: Game) {
  const keys: string[] = [];
  if (g.provider === "demo" || g.white === "?" || g.black === "?") return keys;
  const core = JSON.stringify([player(g, "w"), player(g, "b"), g.fen, g.result, g.moves]);
  for (const v of [g, ...(g.perspectives ?? [])]) {
    if (v.confidence === "conflict") continue;
    if (v.startedAt) keys.push("start" + v.startedAt + core);
    if (v.completedAt) keys.push("end" + v.completedAt + core);
  }
  return keys;
}
function aliases(g: Game) {
  return new Set([g, ...(g.perspectives ?? [])].flatMap((v) => providerIdentity(v.url) ?? []));
}

// Include only metadata changed by combineGame. Avoid comparing property order
// after a profile has been serialized and re-parsed by its schema.
function snapshot(g: Game) {
  return JSON.stringify([
    g.localSide,
    g.whiteRatingDiff,
    g.blackRatingDiff,
    g.whiteRating,
    g.blackRating,
    [g, ...(g.perspectives ?? [])].map((v) => [
      v.provider,
      v.color,
      v.date,
      v.importedAt,
      v.startedAt,
      v.completedAt,
      v.confidence,
      v.lastMoveAt,
      v.clockCs,
      v.rated,
      v.timeControl,
      v.url,
      v.bot,
      v.timeClass,
      v.providerId,
      v.termination,
      v.opening,
      v.eco,
      v.accuracies?.white,
      v.accuracies?.black,
      v.sourcePgn,
    ]),
  ]);
}
export class GameIndex {
  private readonly records = new Map<string, Game>();
  private readonly identities = new Map<string, Set<string>>();
  constructor(known: Game[]) {
    for (const game of known) this.record(game);
  }
  private record(game: Game) {
    this.records.set(game.id, game);
    for (const witness of [...aliases(game), ...witnesses(game)]) {
      const ids = this.identities.get(witness) ?? new Set<string>();
      ids.add(game.id);
      this.identities.set(witness, ids);
    }
  }
  private find(incoming: Game) {
    const direct = this.records.get(incoming.id);
    if (direct) return direct;
    const ids = aliases(incoming);
    const matching = (keys: Iterable<string>) => {
      const matches = new Set<string>();
      for (const key of keys) for (const id of this.identities.get(key) ?? []) matches.add(id);
      return matches;
    };
    const canonical = matching(ids);
    if (canonical.size) return canonical.size === 1 ? this.records.get([...canonical][0]) : undefined;
    const others = matching(witnesses(incoming));
    if (others.size !== 1) return;
    const prior = this.records.get([...others][0]);
    if (!prior || (ids.size && aliases(prior).size)) return;
    if (prior.provider !== "pgn" && incoming.provider !== "pgn" && prior.provider !== incoming.provider)
      return;
    if (prior.startedAt && incoming.startedAt && prior.startedAt !== incoming.startedAt) return;
    if (prior.completedAt && incoming.completedAt && prior.completedAt !== incoming.completedAt) return;
    return prior;
  }
  put(incoming: Game) {
    // Older PGN keys ignored Site. Keep already-referenced IDs stable but
    // disambiguate a new game with a different canonical provider URL.
    const direct = this.records.get(incoming.id);
    const canonical = providerIdentity(incoming.url);
    if (direct && canonical && aliases(direct).size && !aliases(direct).has(canonical))
      incoming = { ...incoming, id: canonical };
    const prior = this.find(incoming);
    const merged = prior ? combineGame(prior, { ...incoming, id: prior.id }) : incoming;
    if (prior && snapshot(prior) === snapshot(merged)) return { game: prior, changed: false };
    this.record(merged);
    return { game: merged, changed: true };
  }
  sorted() {
    return [...this.records.values()].sort((a, b) => b.date - a.date || a.id.localeCompare(b.id));
  }
}
