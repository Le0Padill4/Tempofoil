import { Chess, type Move, type Square } from "chess.js";
import { type Analysis, type Evaluation, type Line, type Assessment, ENGINE_VERSION } from "./analysis";
import { equivalent, verifiedLine, expectedLoss } from "./classification";
import { copy, type Exercise, exerciseKey } from "./courses";
import { positionKey } from "./eco";
import { uniqueReports, supportedError, recurringErrorKey } from "./evidence";
import type { Game } from "./game";
import { type Report, personalDrills, fromError } from "./learning";
import type { PersonalLine } from "./repertoire";

export const themes = {
  blunder: copy("Blunders", "Errores graves"),
  mistake: copy("Mistakes", "Errores"),
  slip: copy("Inaccuracies", "Imprecisiones"),
  miss: copy("Missed tactics", "Tácticas omitidas"),
  mate: copy("Missed mate", "Mate omitido"),
  loose: copy("Undefended pieces", "Piezas indefensas"),
  fork: copy("Double attack", "Ataque doble"),
  pin: copy("Pin to the king", "Clavada al rey"),
  skewer: copy("Skewer", "Enfilada"),
  discovery: copy("Discovered attack", "Ataque descubierto"),
  overload: copy("Overloaded defender", "Defensor sobrecargado"),
  safety: copy("King safety", "Seguridad del rey"),
  trap: copy("Opening trap", "Trampa de apertura"),
  exchange: copy("Costly exchange", "Cambio desfavorable"),
  break: copy("Pawn break", "Ruptura de peones"),
  repertoire: copy("Repeated deviation", "Desvío repetido"),
  ending: copy("Endgame", "Final"),
};
export type Theme = keyof typeof themes;
const value = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 100 };
function rays(next: Chess, m: Move, tags: Set<Theme>) {
  if (!["b", "r", "q"].includes(m.piece)) return;
  for (const dx of [-1, 0, 1])
    for (const dy of [-1, 0, 1]) {
      if (!(dx || dy) || (m.piece === "b" && (!dx || !dy)) || (m.piece === "r" && dx && dy)) continue;
      let front = 0;
      for (let i = 1; i < 8; i++) {
        const x = m.to.charCodeAt(0) + i * dx,
          y = Number(m.to[1]) + i * dy;
        if (x < 97 || x > 104 || y < 1 || y > 8) break;
        const piece = next.get((String.fromCharCode(x) + y) as Square);
        if (!piece) continue;
        if (piece.color === m.color) break;
        if (!front) {
          front = value[piece.type];
          continue;
        }
        if (piece.type === "k") tags.add("pin");
        else if (front > value[piece.type]) tags.add("skewer");
        break;
      }
    }
}

export function patterns(pv: Move[], played: Move[]) {
  const tags = new Set<Theme>();
  const [m, reply, follow] = pv;
  if (!m) return tags;
  const next = new Chess(m.after),
    before = new Chess(m.before),
    enemy = next.turn();
  const target = next
    .board()
    .flat()
    .filter((p) => p && p.color === enemy);
  const attacks = target.filter((p) => p && next.attackers(p.square, m.color).includes(m.to));
  if (m.piece === "p" && !m.captured && attacks.some((p) => p?.type === "p")) tags.add("break");
  if (attacks.filter((p) => p && p.type !== "p").length >= 2) tags.add("fork");
  if (
    target.some(
      (p) =>
        p &&
        p.type !== "p" &&
        next
          .attackers(p.square, m.color)
          .some((s) => s !== m.to && !before.attackers(p.square, m.color).includes(s)),
    )
  )
    tags.add("discovery");
  rays(next, m, tags);
  if (m.captured && m.captured !== "p" && !next.isAttacked(m.to, enemy)) tags.add("loose");
  if (m.san.startsWith("O-O") || before.isCheck() || m.san.endsWith("#") || played[1]?.san.endsWith("#"))
    tags.add("safety");
  const [bad, punish] = played;
  if (punish?.captured && punish.captured !== "p" && !new Chess(punish.after).isAttacked(punish.to, m.color))
    tags.add("loose");
  if (
    bad?.captured &&
    punish?.captured &&
    bad.to === punish.to &&
    value[bad.captured] < value[punish.captured]
  )
    tags.add("exchange");
  if (
    reply &&
    follow?.captured &&
    reply.to !== follow.to &&
    reply.to === m.to &&
    before.attackers(m.to, enemy).includes(reply.from) &&
    before.attackers(follow.to, enemy).includes(reply.from) &&
    !new Chess(follow.after).isAttacked(follow.to, enemy)
  )
    tags.add("overload");
  return tags;
}

export type Puzzle = {
  key: string;
  game: Game;
  move: Assessment;
  exercise: Exercise;
  lines: Line[];
  tags: Theme[];
  difficulty: number;
};
export function trustedLines(fen: string, position: Evaluation) {
  const best = position.lines[0];
  if (position.depth < 8 || !best) return [];
  const board = new Chess(fen);
  const replies = position.lines.filter((l) => equivalent(best, l, board.turn()));
  if (
    !replies.every((l) => {
      const line = verifiedLine(fen, l.pv);
      return line[0]?.lan === l.uci && line[0].san === l.san;
    })
  )
    return [];
  // Do not grade an arbitrary sample of several indistinguishable quiet moves.
  const winningMate = best.mate !== undefined && best.cp * (board.turn() === "w" ? 1 : -1) > 0;
  if (!winningMate && (position.lines.length < 2 || replies.length === position.lines.length)) return [];
  return replies;
}
const memo = new WeakMap<Assessment, Puzzle | null>();
function candidate(row: Report, analysis: Analysis, m: Assessment): Puzzle | undefined {
  const { game } = row;
  if (!supportedError(row, m) || !m.checked || analysis.engine !== ENGINE_VERSION || !m.played) return;
  const prior = memo.get(m);
  if (prior === null || prior?.game === game) return prior ?? undefined;
  const root = analysis.positions[m.ply - 1];
  if (
    !root ||
    root.depth !== m.depth ||
    root.lines[0]?.san !== m.best ||
    expectedLoss(root.lines[0], m.played, m.color) < 0.05
  )
    return;
  const lines = trustedLines(m.fen, root);
  const q = fromError(game, m);
  if (
    !q ||
    !lines.length ||
    lines.length !== m.solutions.length ||
    !lines.every((l) => m.solutions.includes(l.san))
  ) {
    memo.set(m, null);
    return;
  }
  const pv = verifiedLine(m.fen, lines[0].pv);
  const bad = verifiedLine(m.fen, m.playedPV ?? []);
  const tags = patterns(pv, bad);
  tags.add(m.grade === "major" ? "blunder" : m.grade === "mistake" ? "mistake" : "slip");
  if (
    m.classification === "miss" ||
    m.best.endsWith("#") ||
    tags.has("fork") ||
    tags.has("pin") ||
    tags.has("skewer")
  )
    tags.add("miss");
  if (
    lines[0].mate !== undefined &&
    lines[0].cp * (m.color === "w" ? 1 : -1) > 0 &&
    m.played.mate === undefined
  )
    tags.add("mate");
  if (m.phase === "endgame") tags.add("ending");
  if (
    m.phase === "opening" &&
    (bad[1]?.san.endsWith("#") || ((m.materialSwing ?? 0) <= -3 && bad[1]?.captured))
  )
    tags.add("trap");
  const difficulty = m.best.endsWith("#")
    ? 1
    : pv.length >= 5 && !pv[0].captured && !m.best.endsWith("+")
      ? 3
      : 2;
  const puzzle = { key: exerciseKey(q), game, move: m, exercise: q, lines, tags: [...tags], difficulty };
  memo.set(m, puzzle);
  return puzzle;
}

export function personalTactics(rows: Report[], analyses: Record<string, Analysis>, lines: PersonalLine[]) {
  const book = new Map<string, Set<string>>();
  for (const q of lines.flatMap(personalDrills)) {
    const key = positionKey(q.fen),
      list = book.get(key) ?? new Set();
    for (const san of q.solutions) list.add(san);
    book.set(key, list);
  }
  const distinct = new Map<string, Puzzle>();
  const deviated = new Map<string, Set<string>>();
  const signature = (p: Puzzle) => recurringErrorKey(p.move);
  for (const row of uniqueReports(rows)) {
    const { game } = row,
      analysis = analyses[game.id];
    if (game.provider === "demo" || !analysis) continue;
    for (const m of row.errors) {
      const puzzle = candidate(row, analysis, m);
      if (!puzzle) continue;
      if (!distinct.has(puzzle.key)) distinct.set(puzzle.key, puzzle);
      const prepared = book.get(positionKey(m.fen));
      if (!prepared || prepared.has(m.san)) continue;
      const key = signature(puzzle),
        ids = deviated.get(key) ?? new Set();
      ids.add(game.id);
      deviated.set(key, ids);
    }
  }
  return [...distinct.values()].map((p) =>
    (deviated.get(signature(p))?.size ?? 0) >= 2 ? { ...p, tags: [...p.tags, "repertoire" as const] } : p,
  );
}
