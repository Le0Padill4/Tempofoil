import { DEFAULT_POSITION, type Move } from "chess.js";
import type { Game } from "./game";
import { positionKey } from "./eco";
import type { PersonalLine } from "./repertoire";

// Ten full moves are a comparable early sample, not the end of preparation.
// Beyond it only count positions in this player's actual repertoire. An
// unrelated middlegame or ending must not inflate the denominator.
export const fundamentalPlies = 20;
export const catalogPlies = 52;
export function coverageDepth(lines: readonly PersonalLine[]) {
  return lines.reduce((limit, line) => Math.max(limit, line.moves.length), catalogPlies);
}
export function* repertoireDecisions(
  game: Game,
  moves: readonly Move[],
  prepared: { has(key: string): boolean },
) {
  for (const [ply, move] of moves.entries()) {
    if (move.color !== game.color) continue;
    const key = positionKey(move.before);
    if (ply < fundamentalPlies || prepared.has(key)) yield { ply, move, key };
  }
}

// Descriptive only. A quick castle or early development is not an accuracy grade.
export function fundamentals(game: Game, moves: readonly Move[]) {
  if (game.fen !== DEFAULT_POSITION) return;
  const own = moves.slice(0, fundamentalPlies).filter((m) => m.color === game.color);
  if (!own.length) return;
  const home = game.color === "w" ? "1" : "8";
  const developed = new Set(
    own
      .filter(
        (m) =>
          m.from[1] === home &&
          ((m.piece === "b" && "cf".includes(m.from[0])) || (m.piece === "n" && "bg".includes(m.from[0]))),
      )
      .map((m) => m.from),
  );
  return {
    turns: own.length,
    developed: developed.size,
    castled: own.some((m) => m.isKingsideCastle() || m.isQueensideCastle()),
  };
}
