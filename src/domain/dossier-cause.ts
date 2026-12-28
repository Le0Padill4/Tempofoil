import type { Chess, Move, Square } from "chess.js";
import type { Lang } from "./courses";

const ray = (b: Chess, square: Square, move: Move) =>
  b
    .attackers(square, move.color)
    .filter((s) => s !== move.to && ["b", "r", "q"].includes(b.get(s)?.type ?? ""));
const center: Square[] = ["d4", "e4", "e5", "d5"];
// Counterfactuals compare two actual attack maps. A geometric line does not
// prove a legal capture, a winning tactic or a safe retreat.
export function cause(before: Chess, after: Chess, move: Move, lang: Lang) {
  const t = (es: string, en: string) => (lang === "es" ? es : en);
  const { from, to, color } = move;
  const other = after.turn();
  if (move.san.endsWith("#") || move.san.endsWith("+") || move.isKingsideCastle() || move.isQueensideCastle())
    return;
  const pawns = after.findPiece({ type: "p", color: other });
  if (move.piece === "p") {
    const base = pawns.find(
      (s) =>
        after.attackers(s, color).includes(to) && pawns.some((t) => after.attackers(t, other).includes(s)),
    );
    if (base) {
      const top = pawns.find((t) => after.attackers(t, other).includes(base));
      return {
        type: "chain",
        text: t(
          `Desde ${to} el peón ataca ${base}, que sostiene a ${top}. Si ese apoyo desaparece, vuelve a contar las defensas de ${top}.`,
          `From ${to} the pawn attacks ${base}, which supports ${top}. If that support disappears, recount the defenders of ${top}.`,
        ),
      };
    }
  }
  const targets = (["q", "r", "n", "b"] as const).flatMap((type) => after.findPiece({ type, color: other }));
  for (const sq of [...targets, ...center]) {
    const line = ray(after, sq, move).find((start) => !before.attackers(sq, color).includes(start));
    if (!line) continue;
    return {
      type: "line",
      text: t(
        `Al salir de ${from}, la pieza de ${line} gana una línea hacia ${sq}. Busca cómo aprovechar esa presión antes de volver a bloquearla.`,
        `Vacating ${from} gives the piece on ${line} a line towards ${sq}. Look for a way to use that pressure before blocking it again.`,
      ),
    };
  }
  const attacked = before.attackers(from, other);
  if (move.piece !== "p" && attacked.length && !after.isAttacked(to, other)) {
    return {
      type: "escape",
      text: t(
        `En ${from} había presión desde ${attacked[0]}. Ninguna pieza rival ataca ${to} por ahora. Comprueba qué tarea deja atrás la pieza al moverse.`,
        `There was pressure on ${from} from ${attacked[0]}. No opposing piece attacks ${to} for now. Check what duty the piece leaves behind.`,
      ),
    };
  }
  const critical = [...new Set([...center, ...targets, ...pawns])];
  const gained = critical.find(
    (s) =>
      after.attackers(s, color).includes(to) &&
      !before.attackers(s, color).includes(from) &&
      after.isAttacked(s, other),
  );
  if (gained) {
    const left = critical.find(
      (s) => s !== to && before.attackers(s, color).includes(from) && !after.isAttacked(s, color),
    );
    if (left)
      return {
        type: "tradeoff",
        text: t(
          `Desde ${to} disputas ${gained}, pero al dejar ${from} pierdes el último control sobre ${left}. Calcula si el rival tiene tiempo de aprovecharlo.`,
          `From ${to} you contest ${gained}, but moving from ${from} gives up your last control of ${left}. Calculate whether the opponent can use it in time.`,
        ),
      };
    const rival = after.attackers(gained, other)[0];
    return {
      type: "contest",
      text: t(
        `Desde ${to} la pieza añade presión sobre ${gained}. La pieza rival de ${rival} también cubre esa casilla. ¿Qué cambia si se aparta?`,
        `From ${to} the piece now covers ${gained}. The opposing piece on ${rival} covers that square too. What changes if it moves away?`,
      ),
    };
  }
}
