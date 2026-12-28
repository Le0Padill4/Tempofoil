import { Chess, SQUARES, type Move, type Square } from "chess.js";
import type { Lang } from "./courses";
import { coach } from "./coach";
import { notation } from "./notation";

const central: Square[] = ["e4", "d4", "e5", "d5"];
const worth = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 0 };
const names = {
  p: ["pawn", "peón"],
  n: ["knight", "caballo"],
  b: ["bishop", "alfil"],
  r: ["rook", "torre"],
  q: ["queen", "dama"],
  k: ["king", "rey"],
};

// Describe differences on the two actual boards. A repertoire mismatch by
// itself says nothing about the engine evaluation of the player's move.
export function contrastMoves(
  fen: string,
  played: string,
  expected: string,
  lang: Lang,
  notationLang = lang,
) {
  const es = lang === "es";
  const t = (en: string, spanish: string) => (es ? spanish : en);
  const actual = new Chess(fen);
  const model = new Chess(fen);
  const tried = actual.move(played, { strict: true });
  const good = model.move(expected, { strict: true });
  const side = good.color;
  const answer = notation(good.san, notationLang);
  const replies = actual.moves({ verbose: true });
  const mate = replies.find((r) => r.san.endsWith("#"));
  if (tried.san.endsWith("#"))
    return t(
      "Your move is checkmate. This exercise follows a specific move order.",
      "Tu jugada da mate. Aquí practicamos un orden concreto.",
    );
  if (good.san.endsWith("#"))
    return t(
      "You had mate in one. This move misses it.",
      "Tenías mate en una. Tu jugada deja pasar esa oportunidad.",
    );
  if (mate && !model.moves().some((s) => s.endsWith("#")))
    return t(
      `Your opponent can now play ${notation(mate.san, notationLang)}. ${answer} prevents that mate.`,
      `El rival puede dar mate con ${notation(mate.san, notationLang)}. ${answer} evita ese mate.`,
    );
  // Concrete unreciprocated capture, including moves that leave a piece
  // behind. Do not assert a forced material loss or rule out compensation.
  const captures = replies
    .filter((m): m is Move & { captured: NonNullable<Move["captured"]> } => !!m.captured && !m.isEnPassant())
    .sort((a, b) => worth[b.captured] - worth[a.captured]);
  if (captures.length) {
    const other = model.moves({ verbose: true });
    for (const capture of captures) {
      if (other.some((m) => m.to === capture.to && m.captured)) continue;
      const after = new Chess(capture.after);
      if (after.moves({ verbose: true }).some((m) => m.to === capture.to && m.captured)) continue;
      const victim = names[capture.captured][Number(es)];
      return t(
        `${notation(capture.san, notationLang)} takes your ${victim} on ${capture.to}. You cannot recapture there immediately.`,
        `Con ${notation(capture.san, notationLang)} el rival captura tu ${victim} de ${capture.to} y no puedes recapturar allí de inmediato.`,
      );
    }
  }
  if (good.isKingsideCastle() || good.isQueensideCastle())
    return t(
      `This line castles now to put the king on ${good.to}. Your king is on ${actual.findPiece({ type: "k", color: side })[0]}.`,
      `Esta línea enroca ahora para llevar el rey a ${good.to}. Tu rey está en ${actual.findPiece({ type: "k", color: side })[0]}.`,
    );
  if (good.captured && !good.isEnPassant() && actual.get(good.to)?.color === actual.turn())
    return t(
      `You leave the opposing ${names[good.captured][0]} on ${good.to}. This line takes it immediately.`,
      `Dejas en ${good.to} la pieza rival que esta línea captura de inmediato.`,
    );
  if (good.san.endsWith("+") && !actual.inCheck())
    return t(
      "You miss a check that would force the opponent to deal with the threat to their king.",
      "Pierdes la ocasión de dar jaque y obligar al rival a defender su rey.",
    );
  // A legal sliding move had a clear path before the attempt. If the
  // slider remained on its square, only a new blocker can interrupt it.
  if (
    ["b", "r", "q"].includes(good.piece) &&
    actual.get(good.from)?.type === good.piece &&
    actual.get(good.from)?.color === side &&
    !actual.attackers(good.to, side).includes(good.from)
  ) {
    const reason = good.piece === "b" ? "diagonal" : "línea";
    return t(
      `You block the path of your ${names[good.piece][0]} from ${good.from} to ${good.to}. Play ${answer} while the path is clear.`,
      `Tu jugada bloquea la ${reason} entre ${good.from} y ${good.to}. Juega ${answer} mientras el camino está libre.`,
    );
  }
  const difference = (sq: Square) =>
    model.attackers(sq, side).includes(good.to) &&
    model.attackers(sq, side).length > actual.attackers(sq, side).length;
  const defended = SQUARES.find(
    (sq) =>
      model.get(sq)?.color === side &&
      actual.get(sq)?.color === side &&
      actual.isAttacked(sq, actual.turn()) &&
      difference(sq),
  );
  const protectedUnit = defended && actual.get(defended);
  if (defended && protectedUnit)
    return t(
      `Your ${names[protectedUnit.type][0]} on ${defended} is under attack. ${answer} gives it more support.`,
      `Tu ${names[protectedUnit.type][1]} de ${defended} está bajo ataque. ${answer} le da más apoyo.`,
    );
  const key = central.find(difference);
  if (key)
    return t(
      `From ${tried.to} you have less control of ${key} than after ${answer}.`,
      `Con tu jugada controlas menos la casilla ${key} que con ${answer}.`,
    );
  if (tried.from === good.from && tried.to === good.to && tried.promotion && good.promotion)
    return t(
      `You reached the promotion square. The line calls for a ${names[good.promotion][0]}.`,
      `Llegaste a la casilla de promoción. La línea pide coronar en ${names[good.promotion][1]}.`,
    );
  if (tried.from !== good.from)
    return t(
      `Your move leaves the ${names[good.piece][0]} on ${good.from}. The plan needs it on ${good.to} now.`,
      `Tu jugada deja en ${good.from} la pieza que el plan necesita ahora en ${good.to}.`,
    );
  return t(
    `You chose the right piece. The plan calls for ${good.to} rather than ${tried.to}.`,
    `Elegiste la pieza correcta. La llevaste a ${tried.to} y este plan requiere que llegue a ${good.to}.`,
  );
}

export function openingFeedback(
  fen: string,
  played: string,
  expected: string,
  lang: Lang,
  notationLang = lang,
) {
  const why = contrastMoves(fen, played, expected, lang, notationLang);
  const idea = coach({ fen, solutions: [expected] }, lang).why;
  return { why, idea };
}

// State only what can be established before showing the model. The opponent's
// reply is a legal possibility, not a forced continuation or an engine grade.
export function retryFocus(fen: string, played: string, expected: string, lang: Lang, repertoire = false) {
  const t = (en: string, es: string) => (lang === "es" ? es : en);
  const board = new Chess(fen);
  const move = board.move(played, { strict: true });
  if (board.isCheckmate())
    return t(
      "You delivered mate. This lesson asks for a particular move order.",
      "Has dado mate. Aquí practicamos un orden concreto.",
    );
  if (expected.endsWith("#"))
    return t(
      "You had mate in one. Which check covers every escape?",
      "Tenías mate en una. ¿Qué jaque cubre todas las salidas?",
    );
  if (board.moves().some((s) => s.endsWith("#")))
    return t(
      "The opponent can now mate in one. Check your king’s safety.",
      "El rival puede dar mate en una. Revisa la seguridad de tu rey.",
    );
  if (repertoire)
    return t(
      "A legal move outside your repertoire. Recall the plan you saved.",
      "Es legal y se aparta de tu repertorio. Recuerda el plan que guardaste.",
    );
  const model = new Chess(fen);
  const target = model.move(expected, { strict: true });
  if (move.from === target.from)
    return t(
      "You picked the right piece. Which other square fits this plan?",
      "Elegiste la pieza del plan. ¿Qué otra casilla cumple el objetivo?",
    );
  const goal = coach({ fen, solutions: [expected] }, lang).goal;
  return t("This line follows a different plan. ", "Esta línea sigue otro plan. ") + goal;
}
