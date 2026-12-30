import { Chess, type Color, type Move, type PieceSymbol, SQUARES, type Square } from "chess.js";
import { worth } from "./words.ts";

export type Unit = { square: Square; type: PieceSymbol; color: Color };
export const other = (c: Color): Color => (c === "w" ? "b" : "w");
export const file = (s: Square) => s.charCodeAt(0) - 97;
export const rank = (s: Square) => Number(s[1]) - 1;
export const squareAt = (f: number, r: number) =>
  f < 0 || f > 7 || r < 0 || r > 7 ? undefined : ((String.fromCharCode(97 + f) + (r + 1)) as Square);
export const central: readonly Square[] = ["d4", "e4", "d5", "e5"];
export const units = (b: Chess): Unit[] =>
  b
    .board()
    .flat()
    .filter((p): p is Unit => !!p);
export const kingOf = (b: Chess, c: Color) => b.findPiece({ type: "k", color: c })[0];
/** Rank counted from the owner's side, 0 to 7. */
export const advance = (s: Square, c: Color) => (c === "w" ? rank(s) : 7 - rank(s));

/** Attack map of the unit standing on `from`. Geometric, so a pinned piece still attacks. */
export function attacksFrom(b: Chess, from: Square, color: Color) {
  return SQUARES.filter((s) => b.attackers(s, color).includes(from));
}

/** Change the side to move without touching the pieces. Undefined when that position is illegal. */
export function passTurn(b: Chess) {
  if (b.inCheck()) return;
  const fields = b.fen().split(" ");
  fields[1] = fields[1] === "w" ? "b" : "w";
  fields[3] = "-";
  try {
    const next = new Chess(fields.join(" "));
    return next;
  } catch {
    return;
  }
}

const gain = (m: Move) => (m.captured ? worth[m.captured] : 0) + (m.promotion ? worth[m.promotion] - 1 : 0);

/**
 * Play a move on `b` itself, or return undefined when it is illegal. The caller
 * undoes it. One generated move is much cheaper than a verbose list.
 */
export function attempt(b: Chess, from: Square, to: Square) {
  try {
    return b.move({ from, to, promotion: "q" });
  } catch {
    return;
  }
}
/**
 * Best material the side to move can win by capturing on one square, playing
 * the exchange out with legal moves only. Pins, king captures and recaptures
 * by revealed pieces are respected because every step is a chess.js move.
 */
export function exchange(b: Chess, target: Square, budget = 12): number {
  const us = b.turn();
  const victim = b.get(target);
  if (budget === 0 || !victim || victim.color === us) return 0;
  const attackers = b
    .attackers(target, us)
    .map((s) => ({ s, w: worth[b.get(s)?.type ?? "k"] }))
    .sort((l, r) => l.w - r.w);
  for (const { s } of attackers) {
    const m = attempt(b, s, target);
    if (!m) continue;
    const rest = exchange(b, target, budget - 1);
    b.undo();
    return Math.max(0, gain(m) - rest);
  }
  return 0;
}
/** Material result of one specific capture followed by the best exchange on that square. */
export function captureResult(m: Move): number {
  return gain(m) - exchange(new Chess(m.after), m.to);
}
/** Best legal capture of every enemy unit that loses material by exchange count. */
export function winningCaptures(b: Chess) {
  const us = b.turn();
  const out: { move: Move; gain: number }[] = [];
  for (const u of units(b)) {
    if (u.color === us || u.type === "k") continue;
    let best: { move: Move; gain: number } | undefined;
    for (const s of b.attackers(u.square, us)) {
      const move = attempt(b, s, u.square);
      if (!move) continue;
      const won = gain(move) - exchange(b, u.square);
      b.undo();
      if (won > 0 && (!best || won > best.gain)) best = { move, gain: won };
    }
    if (best) out.push(best);
  }
  return out.sort((l, r) => r.gain - l.gain);
}

export type Loose = Unit & { loss: number; by: Square };
/** Units that the opponent of `owner` wins by a legal capture if it is their move. */
export function vulnerable(b: Chess, owner: Color): Loose[] {
  const board = b.turn() === owner ? passTurn(b) : b;
  if (!board) return [];
  return winningCaptures(board).map(({ move, gain: loss }) => ({
    square: move.to,
    type: move.captured as PieceSymbol,
    color: owner,
    loss,
    by: move.from,
  }));
}

export function matingMoves(b: Chess) {
  return b
    .moves()
    .filter((san) => san.endsWith("#"))
    .map((san) => {
      const m = b.move(san);
      b.undo();
      return m;
    });
}
export function material(b: Chess, color: Color) {
  return units(b).reduce((n, u) => n + (u.color === color && u.type !== "k" ? worth[u.type] : 0), 0);
}
export const materialBalance = (b: Chess, color: Color) => material(b, color) - material(b, other(color));

export function minorsAtHome(b: Chess, color: Color) {
  const row = color === "w" ? "1" : "8";
  const home: [Square, PieceSymbol][] = [
    [("b" + row) as Square, "n"],
    [("g" + row) as Square, "n"],
    [("c" + row) as Square, "b"],
    [("f" + row) as Square, "b"],
  ];
  return home.filter(([s, t]) => b.get(s)?.type === t && b.get(s)?.color === color).map(([s]) => s);
}
export function castlingRights(b: Chess, color: Color) {
  const rights = b.getCastlingRights(color);
  return rights.k || rights.q;
}
export function castled(b: Chess, color: Color) {
  const king = kingOf(b, color);
  return !castlingRights(b, color) && ["g", "c", "h", "b"].includes(king[0]) && advance(king, color) === 0;
}
/** Neighbouring squares of the king that the enemy attacks. */
export function ringPressure(b: Chess, color: Color) {
  const king = kingOf(b, color);
  const enemy = other(color);
  let attacked = 0;
  for (let f = -1; f <= 1; f++)
    for (let r = -1; r <= 1; r++) {
      const s = squareAt(file(king) + f, rank(king) + r);
      if (s && (f || r) && b.isAttacked(s, enemy)) attacked++;
    }
  return attacked;
}
export function shield(b: Chess, color: Color) {
  const king = kingOf(b, color);
  const step = color === "w" ? 1 : -1;
  let pawns = 0;
  for (const f of [-1, 0, 1])
    for (const r of [1, 2]) {
      const s = squareAt(file(king) + f, rank(king) + r * step);
      const p = s && b.get(s);
      if (p && p.type === "p" && p.color === color) {
        pawns++;
        break;
      }
    }
  return pawns;
}
/** Legal move count of the unit, measured with its own side to move. */
export function mobility(b: Chess, s: Square) {
  const p = b.get(s);
  if (!p) return 0;
  const board = b.turn() === p.color ? b : passTurn(b);
  return board ? board.moves({ square: s }).length : 0;
}
export function legalMove(fen: string, move: string) {
  // chess.js accepts "--" as a null move. It is never a move a player can make.
  if (typeof move !== "string" || move === "--") return;
  try {
    const b = new Chess(fen);
    if (/^[a-h][1-8][a-h][1-8][qrbn]?$/.test(move))
      return b.move({ from: move.slice(0, 2), to: move.slice(2, 4), promotion: move[4] });
    return b.move(
      move.replace(/^0-0(-0)?/, (c) => c.replaceAll("0", "O")),
      { strict: true },
    );
  } catch {
    return;
  }
}
/** Replay from `fen`. Undefined as soon as one step is illegal. */
export function replayLine(fen: string, line: readonly string[]) {
  const out: Move[] = [];
  let at = fen;
  for (const step of line) {
    const m = legalMove(at, step);
    if (!m) return;
    out.push(m);
    at = m.after;
  }
  return out;
}
export function validFen(fen: string) {
  try {
    const b = new Chess(fen);
    // The side that just moved cannot have left its king attacked. This also rejects adjacent kings.
    return !b.isAttacked(kingOf(b, other(b.turn())), b.turn());
  } catch {
    return false;
  }
}
