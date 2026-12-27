import { Chess, type Move, type Square } from "chess.js";

// Only chess.js determines legality. Views receive a snapshot and commit a SAN
// through the parent, never a second independently advancing game.
export function boardPosition(fen: string) {
  const game = new Chess(fen);
  const pieces = game.board().flat();
  const turn = game.turn();
  const inCheck = game.inCheck();
  const check = inCheck ? pieces.find((p) => p?.type === "k" && p.color === turn)?.square : undefined;
  const legal = new Map<Square, Move[]>();
  return {
    pieces,
    turn,
    check,
    targets(square: Square) {
      let moves = legal.get(square);
      if (!moves) {
        moves = game.moves({ square, verbose: true });
        legal.set(square, moves);
      }
      return moves;
    },
  };
}

// Annotations and scrubbed positions need not be consecutive. Validate both
// ends before interpolating, including en passant rights and the halfmove clock.
export function readMove(fen: string, sanOrUci: string) {
  try {
    return new Chess(fen).move(sanOrUci);
  } catch {
    return undefined;
  }
}
export function displacement(before: string, after: string, move?: string) {
  const played = move && readMove(before, move);
  if (!played || played.after !== after) return [];
  const { from, to } = played;
  const paths: { from: Square; to: Square }[] = [{ from, to }];
  const rank = from[1];
  if (played.isKingsideCastle()) paths.push({ from: `h${rank}` as Square, to: `f${rank}` as Square });
  if (played.isQueensideCastle()) paths.push({ from: `a${rank}` as Square, to: `d${rank}` as Square });
  return paths;
}
