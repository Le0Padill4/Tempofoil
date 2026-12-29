import { Chess, type Color, type Move, type Square } from "chess.js";
import {
  advance,
  attacksFrom,
  attempt,
  captureResult,
  exchange,
  file,
  kingOf,
  legalMove,
  matingMoves,
  other,
  passTurn,
  rank,
  replayLine,
  squareAt,
  type Unit,
  units,
  vulnerable,
  winningCaptures,
} from "./board.ts";
import type { EducationalArrow } from "./contracts.ts";
import { worth } from "./words.ts";

export const motifIds = [
  "checkmate",
  "back-rank",
  "smothered-mate",
  "fork",
  "double-attack",
  "pin",
  "skewer",
  "discovered-attack",
  "double-check",
  "removing-defender",
  "deflection",
  "decoy",
  "overloading",
  "interference",
  "zwischenzug",
  "trapped-piece",
  "hanging-piece",
  "promotion",
] as const;
export type MotifId = (typeof motifIds)[number];
export type Motif = {
  id: MotifId;
  /** Ply inside the supplied line whose move shows the motif. */
  ply: number;
  move: string;
  squares: Square[];
  arrows: EducationalArrow[];
  /** Material the pattern wins on the board, by exchange count. */
  gain?: number;
};

type Ray = { front: Unit; back: Unit };
/** Pairs of units the slider on `from` sees one behind the other. */
export function xrays(b: Chess, from: Square): Ray[] {
  const p = b.get(from);
  if (!p || !["b", "r", "q"].includes(p.type)) return [];
  const out: Ray[] = [];
  for (const dx of [-1, 0, 1])
    for (const dy of [-1, 0, 1]) {
      if (!dx && !dy) continue;
      if (p.type === "b" && (!dx || !dy)) continue;
      if (p.type === "r" && dx && dy) continue;
      let front: Unit | undefined;
      for (let i = 1; i < 8; i++) {
        const s = squareAt(file(from) + dx * i, rank(from) + dy * i);
        if (!s) break;
        const u = b.get(s);
        if (!u) continue;
        const unit = { ...u, square: s };
        if (u.color === p.color) break;
        if (front) {
          out.push({ front, back: unit });
          break;
        }
        front = unit;
      }
    }
  return out;
}
/** A pin is absolute in front of the king and relative in front of a dearer unit. */
export function pins(b: Chess, by: Color) {
  return units(b)
    .filter((u) => u.color === by && ["b", "r", "q"].includes(u.type))
    .flatMap((u) =>
      xrays(b, u.square)
        .filter(
          ({ front, back }) =>
            front.type !== "p" &&
            front.type !== "k" &&
            (back.type === "k" || (worth[back.type] > worth[front.type] && worth[back.type] > worth[u.type])),
        )
        .map((r) => ({ ...r, by: u, absolute: r.back.type === "k" })),
    );
}
function skewers(b: Chess, from: Square) {
  const u = b.get(from);
  if (!u) return [];
  return xrays(b, from).filter(
    ({ front, back }) =>
      back.type !== "k" &&
      back.type !== "p" &&
      worth[front.type] > worth[back.type] &&
      (front.type === "k" || worth[front.type] > worth[u.type]),
  );
}

const arrow = (from: Square, to: Square, role: EducationalArrow["role"] = "threat") => ({ from, to, role });

/** Enemy units the mover really threatens: undefended, dearer than the attacker, or the king. */
export function realTargets(after: Chess, from: Square, color: Color): Unit[] {
  const attacker = after.get(from);
  if (!attacker) return [];
  const map = attacksFrom(after, from, color);
  const free = passTurn(after);
  return units(after).filter((u) => {
    if (u.color === color || !map.includes(u.square)) return false;
    if (u.type === "k") return true;
    if (free) {
      const take = attempt(free, from, u.square);
      if (!take) return false;
      free.undo();
      return captureResult(take) > 0;
    }
    return worth[u.type] > worth[attacker.type] || !after.isAttacked(u.square, other(color));
  });
}

/** Motifs created by one legal move, judged on the position right after it. */
export function moveMotifs(m: Move, ply = 0): Motif[] {
  const before = new Chess(m.before);
  const after = new Chess(m.after);
  const us = m.color;
  const them = other(us);
  const king = kingOf(after, them);
  const out: Motif[] = [];
  const add = (id: MotifId, squares: Square[], arrows: EducationalArrow[], gain?: number) =>
    out.push({ id, ply, move: m.san, squares, arrows, gain });
  if (m.promotion) add("promotion", [m.to], [arrow(m.from, m.to, "idea")]);
  if (after.isCheckmate()) {
    const checkers = after.attackers(king, us);
    add(
      "checkmate",
      [king, ...checkers],
      checkers.map((s) => arrow(s, king)),
    );
    const home = advance(king, them) === 0;
    const sameRank = checkers.some(
      (s) => rank(s) === rank(king) && ["r", "q"].includes(after.get(s)?.type ?? ""),
    );
    const lids = [-1, 0, 1].map((d) => squareAt(file(king) + d, rank(king) + (them === "w" ? 1 : -1)));
    if (home && sameRank && lids.some((s) => s && after.get(s)?.color === them))
      add("back-rank", [king, m.to], [arrow(m.to, king)]);
    if (checkers.length === 1 && after.get(checkers[0])?.type === "n") {
      const around = [-1, 0, 1].flatMap((f) =>
        [-1, 0, 1].map((r) => squareAt(file(king) + f, rank(king) + r)),
      );
      if (around.every((s) => !s || after.get(s)?.color === them))
        add("smothered-mate", [king, checkers[0]], [arrow(checkers[0], king)]);
    }
    return out;
  }
  const mine = realTargets(after, m.to, us);
  if (mine.length >= 2 && exchange(after, m.to) <= 0) {
    const squares = mine.map((u) => u.square);
    add(
      "fork",
      [m.to, ...squares],
      squares.map((s) => arrow(m.to, s)),
    );
  }
  // Lines opened by the piece that left `from`.
  const opened = units(after)
    .filter((u) => u.color === us && u.square !== m.to && ["b", "r", "q"].includes(u.type))
    .flatMap((u) =>
      realTargets(after, u.square, us)
        .filter((t) => !before.attackers(t.square, us).includes(u.square))
        .map((t) => ({ u, t })),
    );
  if (opened.length) {
    const { u, t } = opened[0];
    add("discovered-attack", [u.square, t.square, m.to], [arrow(u.square, t.square)]);
    if (t.type === "k" && after.attackers(king, us).length > 1)
      add("double-check", [king, u.square, m.to], [arrow(u.square, king), arrow(m.to, king)]);
    if (mine.length && !out.some((x) => x.id === "fork") && t.square !== mine[0].square)
      add(
        "double-attack",
        [m.to, mine[0].square, t.square],
        [arrow(m.to, mine[0].square), arrow(u.square, t.square)],
      );
  }
  const old = new Set(pins(before, us).map((p) => p.by.square + p.front.square + p.back.square));
  for (const p of pins(after, us)) {
    if (p.by.square !== m.to || old.has(m.from + p.front.square + p.back.square)) continue;
    add("pin", [p.by.square, p.front.square, p.back.square], [arrow(p.by.square, p.back.square)]);
  }
  if (["b", "r", "q"].includes(m.piece) && exchange(after, m.to) <= 0)
    for (const s of skewers(after, m.to))
      if (s.front.type === "k" || mine.some((u) => u.square === s.front.square))
        add("skewer", [m.to, s.front.square, s.back.square], [arrow(m.to, s.back.square)]);
  if (m.captured && captureResult(m) >= worth[m.captured] && m.captured !== "p")
    add("hanging-piece", [m.to], [arrow(m.from, m.to)], worth[m.captured]);
  const trapped = trappedPieces(after, them).find(
    (t) => !trappedPieces(before, them).some((o) => o.square === t.square),
  );
  if (trapped)
    add("trapped-piece", [trapped.square, trapped.by], [arrow(trapped.by, trapped.square)], trapped.loss);
  return out;
}

/** Attacked piece whose every legal move still loses material. */
export function trappedPieces(b: Chess, owner: Color) {
  const threats = vulnerable(b, owner).filter((u) => u.type !== "p" && u.type !== "k");
  const board = b.turn() === owner ? b : passTurn(b);
  if (!board || board.inCheck()) return [];
  return threats.filter((u) => {
    // Verbose on purpose: SAN from a filtered list is not disambiguated.
    return board
      .moves({ square: u.square, verbose: true })
      .every((m) => exchange(new Chess(m.after), m.to) > (m.captured ? worth[m.captured] : 0));
  });
}

/**
 * Motifs that need a line. `line` starts with the solver's move and must be
 * legal. The first move forces something, the third collects it.
 */
export function lineMotifs(fen: string, line: readonly string[]): Motif[] {
  const moves = replayLine(fen, line);
  if (!moves?.length) return [];
  const us = moves[0].color;
  const out: Motif[] = [];
  for (const [ply, m] of moves.entries()) if (m.color === us) out.push(...moveMotifs(m, ply));
  for (let i = 0; i + 2 < moves.length; i += 2) {
    const [m, reply, follow] = moves.slice(i, i + 3);
    const before = new Chess(m.before);
    const start = new Chess(m.after);
    const later = new Chess(reply.after);
    const them = other(us);
    const add = (id: MotifId, squares: Square[], arrows: EducationalArrow[]) =>
      out.push({ id, ply: i, move: m.san, squares, arrows });
    const wins = !!follow.captured && captureResult(follow) > 0;
    const mates = follow.san.endsWith("#");
    // The captured unit protected the square collected afterwards.
    if (
      m.captured &&
      wins &&
      follow.to !== m.to &&
      before.attackers(follow.to, them).includes(m.to) &&
      !later.isAttacked(follow.to, them)
    )
      add(
        "removing-defender",
        [m.to, follow.to],
        [arrow(m.from, m.to, "idea"), arrow(follow.from, follow.to)],
      );
    if (reply.captured && reply.to === m.to && reply.piece !== "k") {
      const duty = before.attackers(follow.to, them).includes(reply.from);
      if (duty && (wins || mates) && follow.to !== m.to) {
        add(
          "deflection",
          [reply.from, m.to, follow.to],
          [arrow(m.from, m.to, "idea"), arrow(reply.from, m.to, "reply"), arrow(follow.from, follow.to)],
        );
        if (before.attackers(m.to, them).includes(reply.from) && before.get(m.to)?.color === them)
          add(
            "overloading",
            [reply.from, m.to, follow.to],
            [arrow(reply.from, m.to, "defense"), arrow(reply.from, follow.to, "defense")],
          );
      }
    }
    // The enemy unit is dragged onto the square where the next blow lands.
    if (reply.captured && reply.to === m.to) {
      const hit = realTargets(new Chess(follow.after), follow.to, us).some((u) => u.square === m.to);
      if ((follow.to === m.to && wins) || hit || (mates && reply.piece === "k"))
        if (worth[m.piece] > 1)
          add("decoy", [m.to, reply.from], [arrow(m.from, m.to, "idea"), arrow(reply.from, m.to, "reply")]);
    }
    if (!m.captured && wins && follow.to !== m.to) {
      const cut = before
        .attackers(follow.to, them)
        .find((s) => s !== reply.from && !start.attackers(follow.to, them).includes(s));
      if (cut) add("interference", [m.to, cut, follow.to], [arrow(cut, follow.to, "defense")]);
    }
  }
  return out;
}

/** A forcing move played instead of an available recapture, with the recapture still there later. */
export function zwischenzug(previous: Move | undefined, line: readonly Move[]): Motif | undefined {
  const [m, , later] = line;
  if (!previous?.captured || !m || m.to === previous.to) return;
  const before = new Chess(m.before);
  if (!before.moves({ verbose: true }).some((x) => x.to === previous.to && x.captured)) return;
  const forcing =
    m.san.endsWith("+") || !!m.captured || realTargets(new Chess(m.after), m.to, m.color).length > 0;
  if (!forcing || later?.to !== previous.to) return;
  return {
    id: "zwischenzug",
    ply: 0,
    move: m.san,
    squares: [m.to, previous.to],
    arrows: [arrow(m.from, m.to, "idea"), arrow(later.from, later.to, "line")],
  };
}

export type Threat = { kind: "mate" | "material"; move: Move; gain: number };
/** What `by` would do with a free move. Exact for mate in one, exchange-counted for material. */
export function threats(fen: string, by: Color): Threat[] {
  const b = new Chess(fen);
  const board = b.turn() === by ? b : passTurn(b);
  if (!board) return [];
  const mates = matingMoves(board).map((move): Threat => ({ kind: "mate", move, gain: worth.k }));
  if (mates.length) return mates;
  return winningCaptures(board).map((c) => ({ kind: "material", ...c }));
}
/** Threats of the mover that were not there before the move, and the opponent threats it removed. */
export function threatChange(m: Move) {
  const id = (t: Threat) => t.kind + t.move.to;
  const oldMine = new Set(threats(m.before, m.color).map(id));
  const mine = threats(m.after, m.color).filter((t) => !oldMine.has(id(t)));
  const them = other(m.color);
  const oldTheirs = threats(m.before, them);
  const theirs = threats(m.after, them);
  const now = new Set(theirs.map(id));
  return {
    created: mine,
    removed: oldTheirs.filter((t) => !now.has(id(t))),
    remaining: theirs,
  };
}
/** Exhaustive proof of mate in `n` for the side to move. Intended for n up to 3. */
export function forcedMate(fen: string, n: number): string[] {
  const b = new Chess(fen);
  const winning: string[] = [];
  for (const m of b.moves({ verbose: true })) {
    if (m.san.endsWith("#")) winning.push(m.san);
    else if (n > 1) {
      const next = new Chess(m.after);
      const replies = next.moves({ verbose: true });
      if (replies.length && replies.every((r) => mateExists(r.after, n - 1))) winning.push(m.san);
    }
  }
  return winning;
}
function mateExists(fen: string, n: number): boolean {
  const b = new Chess(fen);
  const moves = b.moves({ verbose: true });
  if (moves.some((m) => m.san.endsWith("#"))) return true;
  if (n <= 1) return false;
  return moves.some((m) => {
    const next = new Chess(m.after);
    const replies = next.moves({ verbose: true });
    return replies.length > 0 && replies.every((r) => mateExists(r.after, n - 1));
  });
}
export const motifOf = (fen: string, san: string) => {
  const m = legalMove(fen, san);
  return m ? moveMotifs(m) : [];
};
