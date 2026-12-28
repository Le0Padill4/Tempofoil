import type { Color } from "chess.js";
import type { Profile } from "./profile";
import type { Branch } from "./variationTree";
import { positionKey } from "../domain/eco";
import { controlGroup } from "../domain/insights";
import { supportedError, uniqueReports } from "../domain/evidence";
import { openingHistory, type Report } from "../domain/learning";
import { replay } from "../domain/repertoire";

export const styles = [
  "random",
  "common",
  "weak",
  "unprepared",
  "tactical",
  "family",
  "repertoire",
  "unfamiliar",
  "positional",
  "frequency",
  "opponent",
  "adaptive",
] as const;
export type Style = (typeof styles)[number];

type Observation = { count: number; support: number; errors: number; after: string };
export function seeded(seed: number) {
  let state = seed >>> 0;
  return () => {
    state = (Math.imul(1664525, state) + 1013904223) >>> 0;
    return state / 4294967296;
  };
}
function sample<T>(items: T[], weight: (item: T) => number, random: () => number) {
  if (!items.length) return;
  const weights = items.map(weight);
  let target = weights.reduce((a, b) => a + b, 0) * random();
  for (const [i, weight] of weights.entries()) {
    target -= weight;
    if (target < 0) return items[i];
  }
  return items.at(-1);
}
type Preferences = Pick<Profile, "elo" | "ratingKnown" | "tempo" | "lines"> & {
  opponent?: string;
  study?: Profile["study"];
};
function rival(g: Report["game"], side: Color) {
  const name = (side === "w" ? g.black : g.white).trim().toLowerCase();
  return name && name !== "?" ? g.provider + " · " + name : "";
}
export function opponents(rows: Report[], side: Color) {
  return [
    ...new Set(
      rows
        .filter(({ game: g }) => g.provider !== "demo" && g.color === side)
        .map(({ game: g }) => rival(g, side))
        .filter(Boolean),
    ),
  ].sort();
}
export function opponentModel(rows: Report[], prefs: Preferences, side: Color) {
  const history = new Map<string, Map<string, Observation>>();
  const data = uniqueReports(rows, side).filter(
    (r) => r.game.provider !== "demo" && (!prefs.opponent || rival(r.game, side) === prefs.opponent),
  );
  const miss = new Map<string, number>();
  for (const a of prefs.study?.history.slice(-120) ?? []) {
    if (!a.decision || a.decision.fen.split(" ")[1] !== side) continue;
    const key = positionKey(a.decision.fen);
    miss.set(key, Math.max(0, (miss.get(key) ?? 0) + (a.correct ? (a.assisted ? 0.5 : -1) : 1)));
  }
  for (const row of data) {
    const { game } = row;
    const rating = side === "b" ? game.whiteRating : game.blackRating;
    const similar = prefs.ratingKnown !== false && rating ? 1 / (1 + Math.abs(rating - prefs.elo) / 400) : 0;
    const support = 1 + 0.5 * similar + 0.5 * Number(prefs.tempo === controlGroup(game.timeControl));
    const seen = new Set<string>();
    for (const [i, m] of openingHistory(game).entries()) {
      if (m.color === side || i + 1 >= game.moves.length) continue;
      const key = positionKey(m.before);
      if (seen.has(key)) continue;
      seen.add(key);
      const observations = history.get(key) ?? new Map<string, Observation>();
      const event = observations.get(m.san) ?? { count: 0, support: 0, errors: 0, after: m.after };
      event.count++;
      event.support += support;
      if (
        row.errors.some(
          (a) => a.ply === i + 2 && positionKey(a.fen) === positionKey(m.after) && supportedError(row, a),
        )
      )
        event.errors++;
      observations.set(m.san, event);
      history.set(key, observations);
    }
  }
  const prepared = new Set<string>();
  const branches = prefs.lines
    .filter((l) => l.color === side && l.moves.length > (side === "b" ? 1 : 0))
    .map((line) => {
      const route = replay(line.moves);
      let weight = 1;
      for (const [ply, san] of line.moves.entries()) {
        const key = positionKey(route[ply].fen);
        if (ply % 2 === (side === "w" ? 0 : 1)) prepared.add(key);
        else weight += history.get(key)?.get(san)?.support ?? 0;
      }
      return { line, weight };
    });
  function choose(node: Branch, style: Style, family: string, random = Math.random) {
    const observed = history.get(positionKey(node.fen));
    const total = [...(observed?.values() ?? [])].reduce((sum, m) => sum + m.count, 0);
    const includeActual =
      style === "unprepared" ||
      style === "weak" ||
      style === "common" ||
      ["adaptive", "opponent", "frequency"].includes(style);
    const options = new Set(node.next.keys());
    if (includeActual && observed) for (const san of observed.keys()) options.add(san);
    const choices = [...options].flatMap((san) => {
      const event = observed?.get(san);
      const child = node.next.get(san);
      const fen = child?.fen ?? event?.after;
      if (!fen) return [];
      const clear = !prepared.has(positionKey(fen));
      const tactic =
        /[x+#]/.test(san) ||
        (!!child && [...child.next.values()].some((c) => c.source === "correction" || c.san.endsWith("#")));
      const count = event?.count ?? 0;
      const errors = event?.errors ?? 0;
      const match =
        style === "unfamiliar"
          ? count === 0
          : style === "frequency" || style === "opponent"
            ? count > 0
            : style === "positional"
              ? !tactic && /^(O-O|[NB][a-h]|[c-f][3456])/.test(san)
              : style === "unprepared"
                ? clear
                : style === "weak"
                  ? errors > 0
                  : style === "tactical"
                    ? tactic
                    : style === "family"
                      ? child?.line.family === family
                      : true;
      // Uniform support for a distinct continuation is a prior, not a human frequency.
      const base = (event?.support ?? 0) + (child ? 0.5 : 0);
      const weight =
        style === "adaptive"
          ? base * (1 + errors * 2 + Math.min(miss.get(positionKey(fen)) ?? 0, 5) + Number(clear))
          : style === "frequency" || style === "opponent"
            ? count || 1
            : base;
      return [{ san, fen, offBook: !child, source: child?.source, total, count, errors, match, weight }];
    });
    const eligible = choices.filter((c) => c.match);
    return sample(
      eligible.length ? eligible : choices,
      (item) =>
        style === "weak" ? item.errors + 0.5 : style === "family" || style === "random" ? 1 : item.weight,
      random,
    );
  }
  return {
    choose,
    games: data.length,
    branches: branches.length,
    branch: (random = Math.random) => sample(branches, (b) => b.weight, random)?.line,
  };
}
