import { positionKey } from "../domain/eco";
import { Chess } from "chess.js";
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
  let returnedAt: number | undefined,
    lastBook = 0;
  let departure: { move: Move; index: number; choices: Continuation[] } | undefined;
  for (const [i, m] of moves.entries()) {
    const line = index.lookup(m.after);
    if (line) {
      last = line;
      namedAt = i + 1;
    }
    const choices = index.continuations(m.before);
    const inBook = choices.some((edge) => edge.san === m.san);
    if (inBook) lastBook = i + 1;
    if (!departure) {
      if (!inBook) departure = { move: m, index: i, choices };
      else bookEnd = i + 1;
    }
    if (departure && !returnedAt && (line || index.continuations(m.after).length)) returnedAt = i + 1;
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
    returnedAt,
    lastBook,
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

// Cache only when a user asks to compare positions, not on each cursor move.
const indexed = new WeakMap<Game, Map<string, number>>();
function occurrences(g: Game) {
  const known = indexed.get(g);
  if (known) return known;
  const board = new Chess(g.fen);
  const keys = new Map<string, number>([[positionKey(g.fen), 0]]);
  for (const [i, m] of g.moves.entries()) {
    const key = positionKey(board.move(m).after);
    if (!keys.has(key)) keys.set(key, i + 1);
  }
  indexed.set(g, keys);
  return keys;
}
export function gamesAt(games: Game[], start: string, history: Move[], order: "exact" | "position") {
  const key = positionKey(history.at(-1)?.after ?? start);
  return [...new Map(games.map((g) => [g.id, g])).values()].flatMap((game) => {
    const ply =
      order === "position"
        ? occurrences(game).get(key)
        : positionKey(game.fen) === positionKey(start) && history.every((m, i) => m.san === game.moves[i])
          ? history.length
          : undefined;
    return ply === undefined ? [] : [{ game, ply }];
  });
}
