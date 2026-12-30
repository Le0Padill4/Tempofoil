import { Chess, type Move, type Square } from "chess.js";
import {
  advance,
  attacksFrom,
  castled,
  castlingRights,
  central,
  exchange,
  kingOf,
  minorsAtHome,
  mobility,
  other,
  ringPressure,
  shield,
  type Unit,
  units,
  vulnerable,
} from "./board.ts";
import { moveMotifs, threatChange } from "./motifs.ts";
import {
  files,
  outposts,
  type PawnStructure,
  pawnBreaks,
  pawnStructure,
  space,
  weakSquares,
} from "./structure.ts";

const added = (after: Square[], before: Square[]) => after.filter((s) => !before.includes(s));

/**
 * Every field is recomputed from the two real boards around a legal move.
 * Prose is written elsewhere, so a sentence can always be traced to a field.
 */
export function moveDelta(move: Move) {
  const before = new Chess(move.before);
  const after = new Chess(move.after);
  const us = move.color;
  const them = other(us);
  const reach = attacksFrom(after, move.to, us);
  const reachBefore = attacksFrom(before, move.from, us);
  const gained = added(reach, reachBefore);
  const lost = reachBefore.filter((s) => !after.isAttacked(s, us) && s !== move.to);
  const on = (s: Square): Unit | undefined => {
    const u = after.get(s);
    return u && { ...u, square: s };
  };
  const touched = reach.map(on).filter((u): u is Unit => !!u);
  const attacked = touched.filter((u) => u.color === them && u.type !== "k");
  const protectedUnits = touched.filter((u) => u.color === us && u.type !== "k");
  // Own units under attack that the move adds a defender to.
  const rescued = protectedUnits.filter(
    (u) => !before.attackers(u.square, us).includes(move.from) && after.isAttacked(u.square, them),
  );
  const openedFor = units(after)
    .filter((u) => u.color === us && u.square !== move.to && ["b", "r", "q"].includes(u.type))
    .map((u) => ({
      unit: u,
      squares: added(attacksFrom(after, u.square, us), attacksFrom(before, u.square, us)),
      wasStuck: mobility(before, u.square) === 0,
    }))
    .filter((o) => o.squares.length > 0)
    .sort((l, r) => r.squares.length - l.squares.length);
  const blocked = units(after)
    .filter((u) => u.color === us && u.square !== move.to && ["b", "r", "q"].includes(u.type))
    .filter((u) => {
      const was = attacksFrom(before, u.square, us).filter((s) => s !== move.from && s !== move.to);
      const is = attacksFrom(after, u.square, us);
      return was.length - was.filter((s) => is.includes(s)).length >= 2;
    });
  const structure = (color: typeof us) => ({
    before: pawnStructure(before, color),
    after: pawnStructure(after, color),
  });
  const own = structure(us);
  const rival = structure(them);
  const fresh = (
    s: { before: PawnStructure; after: PawnStructure },
    key: "isolated" | "doubled" | "backward" | "passed",
  ) => (s.after[key].length > s.before[key].length ? added(s.after[key], s.before[key]) : []);
  const home = minorsAtHome(before, us);
  return {
    move,
    capture: move.captured
      ? { type: move.captured, recapture: exchange(after, move.to) > 0 || after.isAttacked(move.to, them) }
      : undefined,
    develops: home.includes(move.from),
    /** Minor pieces still on their starting squares after the move. */
    undeveloped: minorsAtHome(after, us),
    castles: move.isKingsideCastle() || move.isQueensideCastle(),
    clearsCastling:
      castlingRights(after, us) &&
      ["f", "g"].includes(move.from[0]) &&
      advance(move.from, us) === 0 &&
      move.piece !== "k" &&
      move.piece !== "r",
    lostCastling: castlingRights(before, us) && !castlingRights(after, us) && !castled(after, us),
    gained,
    lost,
    centerGained: gained.filter((s) => central.includes(s)),
    center: reach.filter((s) => central.includes(s)),
    occupiesCenter: central.includes(move.to),
    attacked,
    rescued,
    openedFor,
    blocked,
    motifs: moveMotifs(move),
    threats: threatChange(move),
    loose: vulnerable(after, us),
    king: {
      check: after.inCheck(),
      ring: ringPressure(after, us) - ringPressure(before, us),
      enemyRing: ringPressure(after, them) - ringPressure(before, them),
      shield: shield(after, us) - shield(before, us),
      square: kingOf(after, us),
    },
    pawns: {
      isolated: fresh(own, "isolated"),
      doubled: fresh(own, "doubled"),
      backward: fresh(own, "backward"),
      passed: fresh(own, "passed"),
      rivalDoubled: fresh(rival, "doubled"),
      rivalIsolated: fresh(rival, "isolated"),
    },
    openedFiles: files(after).open.filter((f) => !files(before).open.includes(f)),
    outpost: outposts(after, us).includes(move.to) && ["n", "b"].includes(move.piece),
    weakened: move.piece === "p" ? added(weakSquares(after, us), weakSquares(before, us)) : [],
    tension: move.piece === "p" && !move.captured && pawnBreaks(before).some((m) => m.san === move.san),
    space: space(after, us) - space(before, us),
    mobility: { before: mobility(before, move.from), after: mobility(after, move.to) },
  };
}
export type MoveDelta = ReturnType<typeof moveDelta>;
