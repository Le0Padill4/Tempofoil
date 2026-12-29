import { DEFAULT_POSITION } from "chess.js";
import type { Game } from "../domain/game";
import type { AtlasLine } from "../domain/eco";
import { positionKey } from "../domain/eco";
import { aggregate, groups } from "../domain/insights";
import { reports, openingHistory } from "../domain/learning";
import { opponentSample, type Index } from "../domain/observedOpenings";
import type { LearningFacts } from "./integrations/learning-engine";
import { completion } from "../domain/transfer";

// Descriptive Wilson 95% interval, not a forecast. See NIST/SEMATECH e-Handbook 7.2.4.1
// https://www.itl.nist.gov/div898/handbook/prc/section2/prc241.htm
export function frequencyRange(count: number, n: number) {
  if (!(n > 0 && count >= 0 && count <= n)) return;
  const z = 1.95996398454;
  const proportion = count / n;
  const center = proportion + (z * z) / (2 * n);
  const half = z * Math.sqrt((proportion * (1 - proportion) + (z * z) / (4 * n)) / n);
  const pct = (x: number) => Math.round((100 * x) / (1 + (z * z) / n));
  return [pct(center - half), pct(center + half)];
}
export function opponentArchive(games: Game[]) {
  const eligible = [
    ...new Map(
      games.filter((g) => g.provider !== "demo" && g.fen === DEFAULT_POSITION).map((g) => [g.id, g]),
    ).values(),
  ];
  const controls = new Map<string, number>();
  for (const g of eligible) controls.set(g.timeControl, (controls.get(g.timeControl) ?? 0) + 1);
  return { eligible, controls: [...controls].sort((a, b) => b[1] - a[1]) };
}
type Lookup = (fen: string) => AtlasLine | undefined;
export function opponentProfile(
  games: Game[],
  index: Index,
  lookup: Lookup,
  identify: (fens: string[]) => AtlasLine | undefined,
  now: number,
) {
  return (["w", "b"] as const).map((color) => {
    const base = opponentSample(games, color, index, lookup, now);
    const rows = reports(
      games.filter((g) => g.color === color),
      {},
      [],
      identify,
    );
    const families = groups(rows, (r) => r.opening?.family ?? "").map(([name, series]) => ({
      name,
      count: series.length,
      ...aggregate(series),
    }));
    const positions = new Map<string, { before: string; after: string }>();
    for (const { game } of rows) {
      for (const [i, m] of openingHistory(game).slice(0, 20).entries())
        if (m.color === color) positions.set(game.moves.slice(0, i + 1).join(" "), m);
    }
    const ranked = base.ranked.map((choice, i) => {
      const move = positions.get(choice.at.join(" "));
      if (!move) throw Error("missing opponent move");
      const opportunities = base.model.get(positionKey(move.before))?.length ?? 0;
      // A transposition may have a different full-move counter and last move.
      const fen = move.after;
      return {
        ...choice,
        fen,
        opportunities,
        range: frequencyRange(choice.count, opportunities),
        id: color + "-" + i,
      };
    });
    const facts = (): LearningFacts => ({
      games: rows.map(({ game: g, opening }) => ({
        id: g.id,
        fen: g.fen,
        moves: g.moves,
        color: g.color,
        result: g.result,
        timeControl: g.timeControl,
        completedAt: g.confidence === "conflict" ? undefined : completion(g),
        openingId: opening?.eco,
      })),
      choices: ranked.map((q) => ({ id: q.id, fen: q.fen, kind: "opening", openingId: q.name?.id })),
    });
    return { ...base, color, ranked, families, results: aggregate(rows), facts };
  });
}
export type OpponentSide = ReturnType<typeof opponentProfile>[number];
