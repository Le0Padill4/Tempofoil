import type { AtlasLine, Continuation } from "../domain/eco";
import type { Game } from "../domain/game";
import type { Move } from "chess.js";

interface Index {
  exact?: (path: string[]) => AtlasLine[];
  lookup: (fen: string) => AtlasLine | undefined;
  continuations: (fen: string) => Continuation[];
}

/** Only steps actually on-screen can identify the opening. Moving back discards later names. */
export function theory(moves: readonly Move[], start: string, index: Index) {
  let last = index.lookup(start),
    namedAt = 0,
    bookEnd = 0;
  let departure: { move: Move; index: number; choices: Continuation[] } | undefined;
  for (const [i, m] of moves.entries()) {
    const line = index.lookup(m.after);
    if (line) {
      last = line;
      namedAt = i + 1;
    }
    if (departure) continue;
    const choices = index.continuations(m.before);
    if (!choices.some((edge) => edge.san === m.san)) departure = { move: m, index: i, choices };
    else bookEnd = i + 1;
  }
  const current = moves.at(-1)?.after ?? start;
  if (last && namedAt && index.exact) {
    const key = last.keys.at(-1);
    const match = index
      .exact(moves.slice(0, namedAt).map((m) => m.san))
      .find((line) => line.moves.length === namedAt && line.keys.at(-1) === key);
    if (match) last = match;
  }
  return {
    last,
    namedAt,
    bookEnd,
    departure,
    current,
    choices: index.continuations(current),
    transposed:
      last &&
      last.moves.join(" ") !==
        moves
          .slice(0, namedAt)
          .map((m) => m.san)
          .join(" "),
  };
}
export function sameOpening(games: Game[], line: AtlasLine) {
  return games.filter((g) => g.fen === line.fens[0] && line.moves.every((m, i) => g.moves[i] === m));
}
