import { Chess, type Move, type Color, type Square } from "chess.js";
import { expectedLoss, ordinary } from "./classification";
import { sameChoice, type Step, type Route } from "./deep-study";
import type { Lang } from "./courses";

export type PlayedRoute = Route & { moves: Move[] };
const motifs = {
  mate: ["Red de mate", "Mating net"],
  check: ["Ataque al rey", "King attack"],
  fork: ["Ataque doble", "Fork"],
  pin: ["Clavada al rey", "Absolute pin"],
  discovery: ["Ataque descubierto", "Discovered attack"],
  exchange: ["Captura", "Capture"],
  sacrifice: ["Entrega de material", "Material offer"],
  deflection: ["Desviación del defensor", "Deflection"],
  trap: ["Pieza sin retirada", "Trapped piece"],
  break: ["Ruptura central", "Central break"],
  danger: ["Evita la trampa", "Avoid the trap"],
};
export type Motif = keyof typeof motifs;
export const motifName = (m: Motif, lang: Lang) => motifs[m][lang === "es" ? 0 : 1];
const value = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 100 };
const squares = (b: Chess, color: Color) =>
  b.board().flatMap((row) => row.flatMap((p) => (p?.color === color ? [p] : [])));

// Describe geometry in the verified principal variation. A loose piece alone
// does not establish a sacrifice, a deflection or a forced win.
export function theme(m: Move, pv: string[]): Motif | undefined {
  if (m.san.endsWith("#")) return "mate";
  const b = new Chess(m.after);
  const before = new Chess(m.before);
  const enemy = b.turn();
  const targets = squares(b, enemy);
  const attacked = targets.filter((p) => b.attackers(p.square, m.color).includes(m.to));
  if (attacked.filter((p) => p.type !== "p").length >= 2) return "fork";
  if (
    targets.some(
      (p) =>
        p.type !== "p" &&
        b
          .attackers(p.square, m.color)
          .some(
            (s) =>
              s !== m.to &&
              before.get(s)?.color === m.color &&
              !before.attackers(p.square, m.color).includes(s),
          ),
    )
  )
    return "discovery";
  if (pv.length) {
    const reply = b.move(pv[0], { strict: true });
    const recapture = pv[1] ? b.move(pv[1], { strict: true }) : undefined;
    if (
      recapture?.captured &&
      reply.to !== recapture.to &&
      reply.from !== recapture.to &&
      new Chess(m.after).attackers(recapture.to, enemy).includes(reply.from) &&
      !new Chess(reply.after).attackers(recapture.to, enemy).includes(reply.to) &&
      reply.captured &&
      reply.to === m.to
    )
      return "deflection";
    const lost =
      value[m.piece] -
      (m.captured ? value[m.captured] : 0) -
      (recapture?.captured ? value[recapture.captured] : 0);
    if (reply.to === m.to && reply.captured && lost >= 2) return "sacrifice";
    if (recapture) b.undo();
    b.undo();
  }
  if (b.inCheck()) return "check";
  for (const target of attacked) {
    if (target.type === "p") continue;
    if (["b", "r", "q"].includes(m.piece)) {
      const open = new Chess(m.after);
      open.remove(target.square);
      const king = open.findPiece({ type: "k", color: enemy })[0];
      if (open.attackers(king, m.color).includes(m.to)) return "pin";
    }
    if (value[target.type] > value[m.piece] && !b.moves({ square: target.square }).length) return "trap";
  }
  if (m.piece === "p" && /[c-f][3-6]/.test(m.to) && attacked.some((p) => p.type === "p")) return "break";
  if (m.captured && (value[m.captured] >= value[m.piece] || pv[0]?.includes("x"))) return "exchange";
}
export type Decision = { ply: number; motif?: Motif; best: string };
export function decisions(
  route: PlayedRoute,
  side: Color,
  kind: "challenge" | "tactics" | "model",
): Decision[] {
  const result: Decision[] = [];
  for (let i = side === "w" ? 0 : 1; i < route.steps.length; i += 2) {
    const [san, , , choices, warning] = route.steps[i];
    if (warning) continue;
    const [best, score, ...pv] = choices[0];
    if (kind === "challenge") {
      result.push({ ply: i, best: san });
      continue;
    }
    if (choices.some(([, cp]) => cp > score)) continue;
    const move =
      best === san ? route.moves[i] : new Chess(route.moves[i].before).move(best, { strict: true });
    const unique = choices.length > 1 && choices.slice(1).every(([, cp]) => !sameChoice(cp, score));
    const motif =
      theme(move, pv) ??
      (unique && choices.some(([, cp]) => cp < -29000) && score > -29000 ? "danger" : undefined);
    if (kind === "model" ? unique || motif === "mate" || motif === "fork" : motif)
      result.push({ ply: i, motif, best });
  }
  if (!result.length && kind === "model") return decisions(route, side, "challenge").slice(-2);
  return result;
}
export function blocks<T>(items: T[]) {
  return Array.from({ length: Math.ceil(items.length / 10) }, (_, i) => items.slice(10 * i, 10 * i + 10));
}
// Package scores are already in the moving side's perspective.
export function lessonGrade(step: Step, san: string) {
  const options = step[3],
    best = options[0];
  const played = options.find(([s]) => s === san);
  if (!played || options.some(([, cp]) => cp > best[1])) return;
  const cp = played[1];
  if (played === best) return "best";
  if (best[1] > 29000 && cp < 29000 && cp > -29000) return "miss";
  if (cp < -29000 && best[1] > -29000) return "blunder";
  if (sameChoice(cp, best[1])) return "equivalent";
  return ordinary(expectedLoss({ cp: best[1] }, { cp }, "w"), false);
}

export type Frame = { move: Move; index: number; targets: Square[] };
export function demonstration(route: PlayedRoute, start: number, count = 5, choice?: string): Frame[] {
  const root = route.moves[start];
  const candidate = choice && choice !== root?.san && route.steps[start]?.[3].find(([san]) => san === choice);
  let moves = route.moves.slice(start, start + count);
  if (candidate) {
    const [san, , ...pv] = candidate;
    const board = new Chess(root.before);
    moves = [san, ...pv].slice(0, count).map((s) => board.move(s, { strict: true }));
  }
  return moves.map((move, i) => {
    const b = new Chess(move.after);
    const targets = squares(b, b.turn())
      .filter((p) => p.type !== "p" && b.attackers(p.square, move.color).includes(move.to))
      .map((p) => p.square);
    return { move, index: start + i, targets };
  });
}
