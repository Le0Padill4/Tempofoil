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
  if (after.inCheck()) {
    const king = after.findPiece({ type: "k", color: other })[0];
    const attackers = after.attackers(king, color);
    const source = attackers.join(lang === "es" ? " y " : " and ");
    const replies = after.moves({ verbose: true });
    if (!replies.length)
      return {
        type: "mate",
        text: t(
          `El jaque desde ${source} es mate. El rey de ${king} no tiene salida y ninguna jugada legal elimina el jaque.`,
          `The check from ${source} is mate. The king on ${king} has no escape and no legal move removes the check.`,
        ),
      };
    if (attackers.length > 1)
      return {
        type: "double-check",
        text: t(
          `El rey de ${king} recibe jaque doble desde ${source}. Solo puede defenderse moviéndose. Cuenta sus casillas de escape.`,
          `The king on ${king} is in double check from ${source}. Only a king move can answer both threats. Count its escape squares.`,
        ),
      };
    const options = [];
    if (replies.some((m) => m.captured && (m.to === attackers[0] || m.isEnPassant())))
      options.push(t("capturar la pieza que da jaque", "take the checking piece"));
    if (replies.some((m) => m.piece === "k" && m.to !== attackers[0]))
      options.push(t("apartar al rey", "move the king away"));
    if (replies.some((m) => m.piece !== "k" && m.to !== attackers[0] && !m.isEnPassant()))
      options.push(t("interponer una pieza", "block the check"));
    return {
      type: "check",
      text: t(
        `El jaque desde ${source} obliga a proteger al rey de ${king}. El rival puede ${options.join(" o ")}.`,
        `The check from ${source} forces a defense of the king on ${king}. Your opponent can ${options.join(" or ")}.`,
      ),
    };
  }
  if (move.isKingsideCastle() || move.isQueensideCastle()) {
    const rook = (move.isKingsideCastle() ? "f" : "d") + to[1];
    const shield = after
      .findPiece({ type: "p", color })
      .filter(
        (s) =>
          Math.abs(s.charCodeAt(0) - to.charCodeAt(0)) <= 1 && Math.abs(Number(s[1]) - Number(to[1])) === 1,
      );
    return {
      type: "castle",
      text: t(
        `El enroque lleva el rey a ${to} y activa la torre en ${rook}. ` +
          (shield.length
            ? `Observa la barrera de peones en ${shield.join(", ")} antes de avanzarlos.`
            : "Sin peones delante del rey, comprueba las líneas abiertas."),
        `Castling puts your king on ${to} and activates your rook on ${rook}. ` +
          (shield.length
            ? `Notice the pawn shield on ${shield.join(", ")} before advancing it.`
            : "Without pawns directly in front of the king, check the open lines."),
      ),
    };
  }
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
  const double = targets.filter((s) => after.attackers(s, color).includes(to));
  if (double.length >= 2)
    return {
      type: "double-attack",
      text: t(
        `Desde ${to} presionas a la vez ${double[0]} y ${double[1]}. Antes de contar ganancias, comprueba cómo puede responder el rival a ambas amenazas.`,
        `From ${to} you put pressure on both ${double[0]} and ${double[1]}. Before counting gains, check how your opponent could answer both threats.`,
      ),
    };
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
  const pieces = (["q", "r", "b", "n", "p"] as const).flatMap((type) => after.findPiece({ type, color }));
  const defended = pieces.find(
    (s) =>
      s !== to &&
      after.isAttacked(s, other) &&
      after.attackers(s, color).includes(to) &&
      !before.isAttacked(s, color),
  );
  if (defended)
    return {
      type: "protection",
      text: t(
        `En ${defended} tenías una pieza sin apoyo. Ahora la proteges desde ${to} frente a la presión de ${after.attackers(defended, other)[0]}. ¿Es posible recapturar?`,
        `Your piece on ${defended} had no support. From ${to} you now guard it against pressure from ${after.attackers(defended, other)[0]}. Could you recapture?`,
      ),
    };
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

  if (move.captured) {
    const recaptures = after.moves({ verbose: true }).filter((m) => m.captured && m.to === to);
    if (recaptures.length)
      return {
        type: "recapture",
        text: t(
          `Tras la captura en ${to}, el rival puede recapturar desde ${recaptures[0].from}. ¿Qué línea se abriría al abandonar esa casilla?`,
          `After the capture on ${to}, your opponent can recapture from ${recaptures[0].from}. Which line would open by vacating that square?`,
        ),
      };
    return {
      type: "capture",
      text: t(
        `Tras la captura, el rival no tiene una recaptura inmediata en ${to}. Comprueba los jaques y ataques que podría usar como compensación.`,
        `After the capture, there is no immediate recapture on ${to}. Look for checks and attacks that might offer compensation.`,
      ),
    };
  }
  const added = pieces.find(
    (s) => after.attackers(s, color).includes(to) && !before.attackers(s, color).includes(from),
  );
  if (added)
    return {
      type: "support",
      text: t(
        `Desde ${to} das apoyo a ${added}, una casilla que la pieza no cubría desde ${from}. ¿Cómo cambia ese apoyo las opciones de tus otras piezas?`,
        `From ${to} you support ${added}, a square the piece did not cover from ${from}. How does that support change your other pieces’ options?`,
      ),
    };
  const left = [...pieces, ...center].find(
    (s) => s !== to && before.attackers(s, color).includes(from) && !after.attackers(s, color).includes(to),
  );
  if (left)
    return {
      type: "handover",
      text: t(
        `Desde ${to} la pieza ya no cubre ${left} como hacía desde ${from}. Comprueba si el rival puede aprovechar ese cambio de control.`,
        `From ${to} the piece no longer covers ${left} as it did from ${from}. Check whether the opponent can exploit that change in control.`,
      ),
    };
}
