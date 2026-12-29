import { Chess, SQUARES, type Move, type PieceSymbol, type Square } from "chess.js";
import { motif } from "./catalog-patterns";
import { teachingIdea } from "./coach-ideas";
import type { Exercise, Lang } from "./courses";

export type Coaching = {
  goal: string;
  why: string;
  piece: string;
  marks: string[];
  check?: { prompt: string; choices: string[]; answer: string; reason: string };
};

const pieces: Record<PieceSymbol, [es: string, en: string]> = {
  p: ["el peón", "the pawn"],
  n: ["el caballo", "the knight"],
  b: ["el alfil", "the bishop"],
  r: ["la torre", "the rook"],
  q: ["la dama", "the queen"],
  k: ["el rey", "the king"],
};
export function pieceHint(piece: PieceSymbol, lang: Lang) {
  return lang === "es"
    ? "Piensa en las opciones que tiene " + pieces[piece][0] + "."
    : "Consider the moves available to " + pieces[piece][1] + ".";
}
const center: Square[] = ["e4", "d4", "e5", "d5"];
const value = { k: 10, q: 9, r: 5, b: 3, n: 3, p: 1 };
const capitalize = (s: string) => s[0].toUpperCase() + s.slice(1);

// All options stay in the same order across renders and language switches.
function quiz(m: Move, prompt: string, answer: string, other: string[], reason: string) {
  const choices = other.slice(0, 2);
  const slot = (SQUARES.indexOf(m.from) + SQUARES.indexOf(m.to)) % 3;
  choices.splice(slot, 0, answer);
  return { prompt, answer, choices, reason };
}

function targets(board: Chess, move: Move) {
  const { to, color } = move;
  const priority = (sq: Square) => {
    const unit = board.get(sq);
    const central = center.includes(sq) ? 5 : 0;
    if (!unit) return central;
    if (unit.color !== color) return central + 10 + value[unit.type];
    if (unit.type === "k") return -1;
    return central + (board.isAttacked(sq, board.turn()) ? 8 : 1);
  };
  // Geometric control includes pinned pieces. It never proves that a
  // capture is legal, wins material or is the engine's best move.
  const covered = SQUARES.filter((sq) => board.attackers(sq, color).includes(to));
  return covered.sort((a, b) => priority(b) - priority(a));
}

function controlQuiz(board: Chess, move: Move, covered: Square[], answer: Square, lang: Lang) {
  const { to, color } = move;
  const role = pieces[move.promotion ?? move.piece][lang === "es" ? 0 : 1];
  const unit = board.get(answer);
  const isTarget = unit && unit.color !== color;
  const match = (sq: Square) => {
    const at = board.get(sq);
    return (
      Number(at?.color === unit?.color) * 4 +
      Number(at?.type === unit?.type) * 2 +
      Number(center.includes(sq))
    );
  };
  const distractors = SQUARES.filter((sq) => sq !== to && !covered.includes(sq)).sort(
    (a, b) => match(b) - match(a),
  );
  const verb = isTarget ? ["ataca", "attack"] : unit ? ["protege", "guard"] : ["controla", "cover"];
  const prompt =
    lang === "es"
      ? `¿Qué casilla ${verb[0]} ${role} de ${to}?`
      : `Which square does ${role} on ${to} ${verb[1]}?`;
  const file = Math.abs(answer.charCodeAt(0) - to.charCodeAt(0));
  const rank = Math.abs(Number(answer[1]) - Number(to[1]));
  const path = move.promotion ?? move.piece;
  const detail =
    path === "n"
      ? [
          `El salto de ${to} a ${answer} recorre dos casillas en un eje y una en el otro. Las piezas intermedias no lo frenan.`,
          `The jump from ${to} to ${answer} goes two squares one way and one across. Other pieces cannot block it.`,
        ]
      : path === "p"
        ? [
            `Desde ${to} el peón controla ${answer} en diagonal. Para avanzar sin capturar debe seguir su columna.`,
            `From ${to} the pawn covers ${answer} diagonally. A non-capturing move stays on its file.`,
          ]
        : [
            `Sigue ${file === rank ? "la diagonal" : file ? "la fila" : "la columna"} de ${to} a ${answer}. No hay piezas intermedias.`,
            `Trace the ${file === rank ? "diagonal" : file ? "rank" : "file"} from ${to} to ${answer}. No piece blocks that path.`,
          ];
  return quiz(move, prompt, answer, distractors, detail[lang === "es" ? 0 : 1]);
}

/** The goal and origin are safe before a move. Reveal the other fields only
 * during a demonstration or after play. Pass the actual SAN first when
 * reviewing one of several accepted solutions. */
export function coach(q: Pick<Exercise, "fen" | "solutions">, lang: Lang): Coaching {
  const i = lang === "es" ? 0 : 1;
  const t = (es: string, en: string) => (i === 0 ? es : en);
  const board = new Chess(q.fen);
  const m = board.move(q.solutions[0], { strict: true });
  const { from, to, color } = m;
  const origin = pieces[m.piece][i];
  const role = pieces[m.promotion ?? m.piece][i];
  const piece = t(`Prueba con ${origin} de ${from}.`, `Try ${origin} on ${from}.`);
  if (m.isKingsideCastle() || m.isQueensideCastle()) {
    const short = m.isKingsideCastle();
    const rook = (short ? "f" : "d") + to[1];
    const corner = (short ? "h" : "a") + to[1];
    const goal = t(
      "Saca al rey del centro y activa una torre en un solo turno.",
      "Move the king off the central files and activate a rook in one turn.",
    );
    const why = t(
      `El enroque lleva al rey a ${to} y a la torre de ${corner} a ${rook}. Ahora la torre está más cerca del centro.`,
      `Castling moves the king to ${to} and the rook from ${corner} to ${rook}, closer to the center.`,
    );
    return {
      piece,
      goal,
      why,
      marks: [to, rook],
      check: quiz(
        m,
        t("¿Dónde queda la torre tras el enroque?", "Where does the rook land after castling?"),
        rook,
        [corner, from],
        t(
          `La torre cruza al rey y termina a su lado, en ${rook}.`,
          `The rook crosses the king and lands next to it on ${rook}.`,
        ),
      ),
    };
  }

  if (board.inCheck()) {
    const king = board.findPiece({ type: "k", color: board.turn() })[0];
    const replies = board.moves().length;
    const attackers = board.attackers(king, color);
    const mate = replies === 0;
    const goal = mate
      ? t(
          "Busca un jaque que no permita capturar, bloquear ni escapar.",
          "Find a check that cannot be captured, blocked or escaped.",
        )
      : t(
          "Busca un jaque y calcula las respuestas del rival.",
          "Look for a check and calculate your opponent’s replies.",
        );
    const why = mate
      ? t(
          `El jaque desde ${attackers.join(" y ")} es mate. El rey de ${king} no tiene salida y ninguna pieza puede neutralizar el jaque.`,
          `Check from ${attackers.join(" and ")} is mate. The king on ${king} has no escape and no piece can neutralize the check.`,
        )
      : t(
          `El jaque desde ${attackers.join(" y ")} obliga a defender al rey de ${king}. ${replies === 1 ? "Solo hay una respuesta legal." : `Hay ${replies} respuestas legales.`}`,
          `Check from ${attackers.join(" and ")} forces a defense of the king on ${king}. ${replies === 1 ? "There is only one legal reply." : `There are ${replies} legal replies.`}`,
        );
    const checker = attackers[0];
    const defenders = board.attackers(checker, color);
    const protectedMate =
      mate && defenders.length > 0 && board.attackers(checker, board.turn()).includes(king);
    const valid = protectedMate ? defenders : attackers;
    const others = SQUARES.filter(
      (sq) => !valid.includes(sq) && sq !== king && (!protectedMate || sq !== checker),
    ).sort((a, b) => Number(board.get(b)?.color === color) - Number(board.get(a)?.color === color));
    const prompt = protectedMate
      ? t(
          `¿Desde dónde se protege a la pieza que da mate en ${checker}?`,
          `Which square provides support for the mating piece on ${checker}?`,
        )
      : t(
          `¿Desde cuál de estas casillas llega el jaque al rey de ${king}?`,
          `Which of these squares delivers check to the king on ${king}?`,
        );
    const reason = protectedMate
      ? t(
          `La pieza de ${valid[0]} cubre ${checker}. El rey rival no puede capturar allí porque seguiría en jaque.`,
          `The piece on ${valid[0]} covers ${checker}. The opposing king cannot capture there without remaining in check.`,
        )
      : why;
    return {
      piece,
      goal,
      why,
      marks: [king, ...attackers],
      check: quiz(m, prompt, valid[0], others, reason),
    };
  }

  const idea = teachingIdea(m);
  const covered = targets(board, m);
  const target = idea?.marks[0] ?? covered[0];
  const custom = idea?.question;
  const check = custom
    ? quiz(m, custom[0][i], custom[1], [custom[2], custom[3]], custom[4][i])
    : target && covered.includes(target)
      ? controlQuiz(board, m, covered, target, lang)
      : undefined;
  if (idea) return { piece, goal: idea.goal[i], why: idea.why[i], marks: [...idea.marks], check };

  const subject = capitalize(role);
  const marks = covered.slice(0, 2);
  const unit = board.get(target);
  const attacked = unit?.color === board.turn();
  const supported = unit?.color === color;
  const development = (m.piece === "b" || m.piece === "n") && from[1] === (color === "w" ? "1" : "8");
  const defenders = board.attackers(target, board.turn());
  const support = board.attackers(target, color).filter((sq) => sq !== to);
  const contested = center.includes(target) && defenders.length > 0;
  if (m.promotion)
    return {
      piece,
      goal: t(
        "Busca una promoción y comprueba que el rey rival no quede ahogado.",
        "Look for a promotion and check for stalemate.",
      ),
      why: t(
        `El peón se convierte en ${role.slice(3)} y controla ${target} desde ${to}.`,
        `The pawn promotes to a ${role.slice(4)} and covers ${target} from ${to}.`,
      ),
      marks,
      check,
    };
  if (m.captured) {
    const victim = pieces[m.captured][i];
    const square = m.isEnPassant() ? to[0] + from[1] : to;
    const recaptures = board.moves({ verbose: true }).filter((next) => next.to === to && next.captured);
    const [recapture] = recaptures;
    const pressure = board.attackers(to, board.turn());
    const goal = m.isEnPassant()
      ? t(
          "¿Cómo puedes responder al doble avance del peón rival?",
          "How can you respond to the opponent’s two-square pawn push?",
        )
      : t(
          `Busca una captura de ${victim.slice(3)} y calcula si el rival puede recapturar.`,
          `Find a way to take ${victim} and check for a recapture.`,
        );
    const trade = recapture
      ? t(
          `El rival puede recapturar desde ${recapture.from}. Cuenta el material tras ese cambio.`,
          `Your opponent can recapture from ${recapture.from}. Count the material after that trade.`,
        )
      : pressure.length
        ? t(
            `Hay presión desde ${pressure.join(", ")}, pero recapturar dejaría al rey rival en jaque.`,
            `There is pressure from ${pressure.join(", ")}, but recapturing would expose the opposing king to check.`,
          )
        : t(
            `El rival no puede recapturar en ${to} de inmediato. Revisa sus posibles contraataques.`,
            `There is no immediate recapture on ${to}. Check for counterattacks.`,
          );
    const why = t(
      `${subject} captura ${victim} de ${square}${m.isEnPassant() ? " al paso" : ""}. ${trade}`,
      `${subject} takes ${victim} on ${square}${m.isEnPassant() ? " en passant" : ""}. ${trade}`,
    );
    if (!recapture) return { piece, goal, why, marks: [square, pressure[0] ?? target], check };
    const others = SQUARES.filter((sq) => sq !== to && !recaptures.some((next) => next.from === sq)).sort(
      (a, b) => Number(board.get(b)?.color === board.turn()) - Number(board.get(a)?.color === board.turn()),
    );
    return {
      piece,
      goal,
      why,
      marks: [square, recapture.from],
      check: quiz(
        m,
        t(
          "¿Desde cuál de estas casillas puede recapturar el rival?",
          "Which of these squares allows an immediate recapture?",
        ),
        recapture.from,
        others,
        t(
          `${capitalize(pieces[recapture.piece][0])} de ${recapture.from} puede capturar en ${to} sin exponer a su rey.`,
          `${capitalize(pieces[recapture.piece][1])} on ${recapture.from} can capture on ${to} without exposing its king.`,
        ),
      ),
    };
  }
  const enemy = covered.filter((sq) => board.get(sq)?.color === board.turn());
  if (enemy.length >= 2) {
    const [a, b] = enemy;
    const goal = t(
      "Busca un ataque doble. ¿Qué dos piezas rivales quedan bajo presión a la vez?",
      "Look for a double attack. Which two opposing pieces can you pressure at once?",
    );
    const why = t(
      `Desde ${to} atacas a la vez ${a} y ${b}. Antes de contar ganancias, comprueba si una respuesta defiende ambas piezas.`,
      `From ${to} you attack both ${a} and ${b}. Check whether a single reply can save both pieces before counting any gains.`,
    );
    return { piece, goal, why, marks: [a, b], check };
  }
  const blocker = board
    .attackers(from, color)
    .find((sq) => sq !== to && ["b", "q", "r"].includes(board.get(sq)?.type ?? ""));
  const slider = blocker && board.get(blocker);
  if (blocker && slider && !attacked && !defenders.length && m.piece === "p") {
    const goal = t(
      `Libera ${pieces[slider.type][0]} de la columna ${blocker[0]} y observa cómo cambia el control de casillas.`,
      `Make room for the ${pieces[slider.type][1].slice(4)} on the ${blocker[0]}-file and look at the change in square control.`,
    );
    const why = t(
      `Al avanzar, el peón despeja ${from} para ${pieces[slider.type][0]} de ${blocker} y controla ${target} desde ${to}.`,
      `The pawn clears ${from} for ${pieces[slider.type][1]} on ${blocker} and covers ${target} from ${to}.`,
    );
    return { piece, goal, why: motif(board, m.lan, lang) || why, marks: [blocker, target], check };
  }
  const rival = defenders.join(", ");
  const allies = support.join(", ");
  const effect = attacked
    ? t(
        `Desde ${to} atacas ${pieces[unit.type][i]} de ${target}. `,
        `From ${to} you attack ${pieces[unit.type][i]} on ${target}. `,
      ) +
      (rival
        ? t(
            `Antes de capturar, cuenta las defensas desde ${rival}.`,
            `Before capturing, count the defenders on ${rival}.`,
          )
        : t(
            "Aunque no hay defensores, comprueba si existe un contraataque.",
            "Even without a defender, check for counterplay.",
          ))
    : supported
      ? t(
          `${subject} de ${to} protege ${pieces[unit.type][i]} de ${target}. `,
          `${subject} on ${to} guards ${pieces[unit.type][i]} on ${target}. `,
        ) +
        (rival
          ? t(`Hay presión rival desde ${rival}.`, `There is opposing pressure from ${rival}.`)
          : allies
            ? t(`También hay apoyo desde ${allies}.`, `There is also support from ${allies}.`)
            : t(
                "Es su única defensa directa en esta posición.",
                "It is the only direct defender in this position.",
              ))
      : t(`${subject} controla ${target} desde ${to}. `, `${subject} covers ${target} from ${to}. `) +
        (contested
          ? t(
              `También vigila esa casilla el rival desde ${rival}.`,
              `Your opponent also covers that square from ${rival}.`,
            )
          : t(
              "Comprueba qué pieza rival querría usar esa casilla.",
              "Look for an opposing piece that might want to use that square.",
            ));
  const goal = attacked
    ? t(
        `Busca cómo presionar ${pieces[unit.type][i]} rival de la columna ${target[0]}${development ? " mientras desarrollas una pieza" : ""}.`,
        `Look for a way to pressure the opposing ${pieces[unit.type][1].slice(4)} on the ${target[0]}-file${development ? " while developing a piece" : ""}.`,
      )
    : supported
      ? t(
          `Busca cómo reforzar ${pieces[unit.type][i]} de la columna ${target[0]}.`,
          `Find a way to support your ${pieces[unit.type][1].slice(4)} on the ${target[0]}-file.`,
        )
      : development
        ? t(
            "Saca una pieza de la primera fila y observa qué casillas cubre.",
            "Develop a piece from the back rank and look at the squares it covers.",
          )
        : t(
            center.includes(target)
              ? "Refuerza tu control del centro."
              : "Busca una nueva ruta y observa qué casillas controla tu pieza.",
            center.includes(target)
              ? "Strengthen your control of the center."
              : "Find a new route and consider the squares your piece covers.",
          );
  return { piece, goal, why: motif(board, m.lan, lang) || effect, marks, check };
}
