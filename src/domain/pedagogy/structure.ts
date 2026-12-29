import type { Chess, Color, Square } from "chess.js";
import { advance, central, file, kingOf, other, rank, squareAt, units } from "./board.ts";

export type PawnStructure = {
  color: Color;
  pawns: Square[];
  isolated: Square[];
  doubled: Square[];
  backward: Square[];
  passed: Square[];
  connectedPassed: Square[];
  islands: number;
  chains: Square[][];
  hanging: Square[];
  majority: ("queenside" | "kingside")[];
};
const forward = (c: Color) => (c === "w" ? 1 : -1);

/** Definitions are the conventional ones, computed from pawn placement alone. */
export function pawnStructure(b: Chess, color: Color): PawnStructure {
  const pawns = b.findPiece({ type: "p", color }).sort();
  const rivals = b.findPiece({ type: "p", color: other(color) });
  const files = pawns.map(file);
  const near = (s: Square) => pawns.filter((p) => Math.abs(file(p) - file(s)) === 1);
  const isolated = pawns.filter((s) => !near(s).length);
  const doubled = pawns.filter((s) => files.filter((f) => f === file(s)).length > 1);
  const passed = pawns.filter(
    (s) =>
      !rivals.some((r) => Math.abs(file(r) - file(s)) <= 1 && advance(r, color) > advance(s, color)) &&
      !pawns.some((p) => p !== s && file(p) === file(s) && advance(p, color) > advance(s, color)),
  );
  const backward = pawns.filter((s) => {
    if (isolated.includes(s) || passed.includes(s)) return false;
    if (near(s).some((p) => advance(p, color) <= advance(s, color))) return false;
    const stop = squareAt(file(s), rank(s) + forward(color));
    return !!stop && b.attackers(stop, other(color)).some((a) => b.get(a)?.type === "p");
  });
  const connectedPassed = passed.filter((s) =>
    passed.some((p) => p !== s && Math.abs(file(p) - file(s)) === 1 && Math.abs(rank(p) - rank(s)) <= 1),
  );
  const occupied = [...new Set(files)].sort((l, r) => l - r);
  const islands = occupied.filter((f) => !occupied.includes(f - 1)).length;
  const chains: Square[][] = [];
  for (const s of pawns) {
    const support = [-1, 1].some((d) => {
      const base = squareAt(file(s) + d, rank(s) - forward(color));
      return base && pawns.includes(base);
    });
    if (support) continue;
    for (const d of [-1, 1]) {
      const chain = [s];
      for (;;) {
        const last = chain[chain.length - 1];
        const next = squareAt(file(last) + d, rank(last) + forward(color));
        if (!next || !pawns.includes(next)) break;
        chain.push(next);
      }
      if (chain.length > 1) chains.push(chain);
    }
  }
  // Two neighbours on half-open files without a pawn beside them.
  const hanging = pawns.filter((s) => {
    const mates = near(s);
    if (mates.length !== 1 || advance(s, color) < 2 || advance(mates[0], color) < 2) return false;
    const pair = [file(s), file(mates[0])].sort((l, r) => l - r);
    return (
      pair[0] === 2 &&
      pair[1] === 3 &&
      files.filter((f) => pair.includes(f)).length === 2 &&
      !files.includes(1) &&
      !files.includes(4) &&
      !rivals.some((r) => pair.includes(file(r)))
    );
  });
  const count = (squares: Square[], low: number, high: number) =>
    squares.filter((s) => file(s) >= low && file(s) <= high).length;
  const majority: PawnStructure["majority"] = [];
  if (count(pawns, 0, 2) > count(rivals, 0, 2)) majority.push("queenside");
  if (count(pawns, 5, 7) > count(rivals, 5, 7)) majority.push("kingside");
  return {
    color,
    pawns,
    isolated,
    doubled,
    backward,
    passed,
    connectedPassed,
    islands,
    chains,
    hanging,
    majority,
  };
}

export function files(b: Chess) {
  const has = (c: Color, f: number) => b.findPiece({ type: "p", color: c }).some((s) => file(s) === f);
  const open: string[] = [];
  const half: Record<Color, string[]> = { w: [], b: [] };
  for (let f = 0; f < 8; f++) {
    const name = String.fromCharCode(97 + f);
    const w = has("w", f),
      k = has("b", f);
    if (!w && !k) open.push(name);
    else if (!w) half.w.push(name);
    else if (!k) half.b.push(name);
  }
  return { open, half };
}

/** Square in enemy territory supported by a pawn that no enemy pawn can ever attack. */
export function outposts(b: Chess, color: Color): Square[] {
  const enemy = other(color);
  const rivals = b.findPiece({ type: "p", color: enemy });
  const found: Square[] = [];
  for (let f = 0; f < 8; f++)
    for (let a = 3; a <= 5; a++) {
      const s = squareAt(f, color === "w" ? a : 7 - a);
      if (!s) continue;
      const supported = b.attackers(s, color).some((p) => b.get(p)?.type === "p");
      const chased = rivals.some((r) => Math.abs(file(r) - f) === 1 && advance(r, color) > advance(s, color));
      if (supported && !chased) found.push(s);
    }
  return found;
}
/** Squares near the owner's camp that its pawns can no longer guard and that the enemy attacks. */
export function weakSquares(b: Chess, color: Color): Square[] {
  const own = b.findPiece({ type: "p", color });
  const found: Square[] = [];
  for (let f = 1; f < 7; f++)
    for (let a = 2; a <= 3; a++) {
      const s = squareAt(f, color === "w" ? a : 7 - a);
      if (!s) continue;
      const guard = own.some((p) => Math.abs(file(p) - f) === 1 && advance(p, color) < a);
      if (!guard && b.isAttacked(s, other(color))) found.push(s);
    }
  return found;
}
export type BishopQuality = { square: Square; blocked: number; fixed: number; bad: boolean };
/** A bishop is called bad only when most central and own pawns sit fixed on its colour. */
export function bishops(b: Chess, color: Color): BishopQuality[] {
  const pawns = b.findPiece({ type: "p", color });
  return b.findPiece({ type: "b", color }).map((square) => {
    const shade = (file(square) + rank(square)) % 2;
    const same = pawns.filter((p) => (file(p) + rank(p)) % 2 === shade);
    const fixed = same.filter((p) => {
      const stop = squareAt(file(p), rank(p) + forward(color));
      return !!stop && !!b.get(stop) && ["c", "d", "e", "f"].includes(p[0]);
    });
    return {
      square,
      blocked: same.length,
      fixed: fixed.length,
      bad: fixed.length >= 2 && same.length * 2 > pawns.length,
    };
  });
}
export const bishopPair = (b: Chess, color: Color) => {
  const found = b.findPiece({ type: "b", color });
  return (
    found.length >= 2 &&
    new Set(found.map((s) => (file(s) + rank(s)) % 2)).size === 2 &&
    b.findPiece({ type: "b", color: other(color) }).length < 2
  );
};
/** Squares beyond the middle line controlled by pawns. */
export function space(b: Chess, color: Color) {
  const seen = new Set<Square>();
  for (const p of b.findPiece({ type: "p", color }))
    for (const d of [-1, 1]) {
      const s = squareAt(file(p) + d, rank(p) + forward(color));
      if (s && advance(s, color) >= 4) seen.add(s);
    }
  return seen.size;
}
export const structureNames = [
  "isolated-queen-pawn",
  "hanging-pawns",
  "carlsbad",
  "french-chain",
  "caro-kann",
  "maroczy",
  "sicilian-open",
  "kings-indian-chain",
  "symmetrical",
] as const;
export type StructureName = (typeof structureNames)[number];
/** Recognise only textbook skeletons. No match is a normal answer. */
export function namedStructures(b: Chess): { name: StructureName; owner?: Color }[] {
  const has = (c: Color, s: string) => b.get(s as Square)?.type === "p" && b.get(s as Square)?.color === c;
  const none = (c: Color, f: string) => !b.findPiece({ type: "p", color: c }).some((s) => s[0] === f);
  const out: { name: StructureName; owner?: Color }[] = [];
  for (const c of ["w", "b"] as const) {
    const own = pawnStructure(b, c);
    const d = own.isolated.find((s) => s[0] === "d");
    if (d && none(other(c), "d")) out.push({ name: "isolated-queen-pawn", owner: c });
    if (own.hanging.length === 2) out.push({ name: "hanging-pawns", owner: c });
  }
  if (
    has("w", "d4") &&
    has("b", "d5") &&
    has("b", "c6") &&
    none("w", "c") &&
    none("b", "e") &&
    !none("w", "e")
  )
    out.push({ name: "carlsbad" });
  if (has("w", "e5") && has("w", "d4") && has("b", "e6") && has("b", "d5"))
    out.push({ name: none("b", "c") || has("b", "c6") ? "caro-kann" : "french-chain" });
  if (has("w", "d4") && none("w", "e") && none("b", "d") && has("b", "c6") && has("b", "e6"))
    out.push({ name: "caro-kann" });
  if (has("w", "e4") && has("w", "c4") && none("w", "d") && none("b", "c")) out.push({ name: "maroczy" });
  if (
    has("w", "e4") &&
    none("w", "d") &&
    none("b", "c") &&
    !none("w", "c") &&
    !none("b", "d") &&
    !has("w", "c4")
  )
    out.push({ name: "sicilian-open" });
  if (has("w", "d5") && has("w", "e4") && has("b", "d6") && has("b", "e5"))
    out.push({ name: "kings-indian-chain" });
  return out;
}

export function rookActivity(b: Chess, color: Color) {
  const { open, half } = files(b);
  return b.findPiece({ type: "r", color }).map((square) => ({
    square,
    open: open.includes(square[0]),
    half: half[color].includes(square[0]),
    seventh: advance(square, color) === 6,
  }));
}
export function centerControl(b: Chess, color: Color) {
  return central.reduce(
    (n, s) =>
      n + b.attackers(s, color).length + (b.get(s)?.type === "p" && b.get(s)?.color === color ? 1 : 0),
    0,
  );
}
/** Pawn moves that touch an enemy pawn. Used as candidates, never as advice on their own. */
export function pawnBreaks(b: Chess) {
  const color = b.turn();
  return b.moves({ piece: "p", verbose: true }).filter((m) => {
    if (m.piece !== "p" || m.captured) return false;
    return [-1, 1].some((d) => {
      const s = squareAt(file(m.to) + d, rank(m.to) + forward(color));
      const p = s && b.get(s);
      return !!p && p.type === "p" && p.color !== color;
    });
  });
}
export const kingActivity = (b: Chess, color: Color) => {
  const k = kingOf(b, color);
  return Math.max(Math.abs(file(k) - 3.5), Math.abs(rank(k) - 3.5));
};
/** Units that are neither pawn nor king, used to separate an endgame from a middlegame. */
export const pieceCount = (b: Chess) => units(b).filter((u) => u.type !== "p" && u.type !== "k").length;
