import { Chess, type Move, type Square } from "chess.js";
import { central, kingOf, legalMove, other, units } from "./board.ts";
import type { EducationalHint, HintLevel, Text } from "./contracts.ts";
import { text } from "./contracts.ts";
import { moveDelta } from "./delta.ts";
import type { EducationalExercise } from "./exercise.ts";
import { movePoints } from "./explain.ts";
import { moveMotifs, threats } from "./motifs.ts";
import { del, el, localized, nouns, upper, worth } from "./words.ts";

/** Level 1 wording: names the idea, never a piece, square or move. */
function idea(m: Move): Text {
  if (m.san.endsWith("#"))
    return text(
      "The enemy king has very few safe squares. Look at every check before anything else.",
      "El rey rival tiene muy pocas casillas seguras. Revisa todos los jaques antes que nada.",
    );
  const before = new Chess(m.before);
  if (before.inCheck())
    return text(
      "You are in check. Compare the three ways out: capture, block or move away.",
      "Estás en jaque. Compara las tres salidas: capturar, tapar o apartarse.",
    );
  const motif = moveMotifs(m).find((x) =>
    ["fork", "pin", "skewer", "discovered-attack", "double-attack", "trapped-piece"].includes(x.id),
  );
  if (motif) {
    const words: Record<string, Text> = {
      fork: text(
        "One move can create two threats at once.",
        "Una sola jugada puede crear dos amenazas a la vez.",
      ),
      "double-attack": text(
        "One move can create two threats at once.",
        "Una sola jugada puede crear dos amenazas a la vez.",
      ),
      pin: text(
        "Two enemy pieces stand on the same line. What if the front one cannot move?",
        "Hay dos piezas rivales en la misma línea. ¿Y si la de delante no pudiera moverse?",
      ),
      skewer: text(
        "Two enemy pieces stand on the same line, the more valuable one in front.",
        "Hay dos piezas rivales en la misma línea, con la más valiosa delante.",
      ),
      "discovered-attack": text(
        "One of your lines is closed by your own piece. What happens if it leaves with a threat?",
        "Una de tus líneas está tapada por una pieza propia. ¿Qué pasa si se aparta con una amenaza?",
      ),
      "trapped-piece": text(
        "Count the safe squares left to each enemy piece.",
        "Cuenta las casillas seguras que le quedan a cada pieza rival.",
      ),
    };
    return words[motif.id];
  }
  const danger = threats(m.before, other(m.color))[0];
  if (danger)
    return text(
      "First ask what your opponent would do with a free move.",
      "Primero pregúntate qué haría tu rival si pudiera mover otra vez.",
    );
  if (m.captured)
    return text(
      "Count attackers and defenders on the contested squares.",
      "Cuenta atacantes y defensores en las casillas disputadas.",
    );
  if (m.promotion) return text("How far is the last rank?", "¿A cuánto está la última fila?");
  const d = moveDelta(m);
  if (d.castles) return text("Where will your king be safest?", "¿Dónde estará más seguro tu rey?");
  if (d.develops)
    return text(
      "One piece has not joined the game yet. Bring it out with a purpose.",
      "Hay una pieza que aún no ha entrado en juego. Sácala con un propósito.",
    );
  if (d.tension)
    return text(
      "The pawn structure can be challenged. Which contact opens the game in your favor?",
      "La estructura de peones se puede desafiar. ¿Qué contacto abre el juego a tu favor?",
    );
  if (d.center.length)
    return text(
      "Look for a move that increases your say in the center.",
      "Busca una jugada que aumente tu influencia en el centro.",
    );
  return text(
    "Which of your pieces is doing the least? Think about how to improve it.",
    "¿Cuál de tus piezas trabaja menos? Piensa cómo mejorarla.",
  );
}

/** The square, line or relation the move aims at, without naming its destination when possible. */
function target(m: Move): { text: Text; squares: Square[] } {
  const role = m.piece;
  const them = other(m.color);
  const after = new Chess(m.after);
  if (m.isKingsideCastle() || m.isQueensideCastle())
    return {
      text: m.isKingsideCastle()
        ? text("Take the king towards the h-file side.", "Lleva el rey hacia el lado de la columna h.")
        : text("Take the king towards the a-file side.", "Lleva el rey hacia el lado de la columna a."),
      squares: [m.from],
    };
  if (m.san.endsWith("#")) {
    const king = kingOf(after, them);
    return {
      text: text(
        `Look at the squares around the king on ${king}. Which one can your ${nouns[role].en} control or enter?`,
        `Mira las casillas que rodean al rey de ${king}. ¿Cuál puede controlar u ocupar ${el(role)}?`,
      ),
      squares: [king],
    };
  }
  if (m.captured)
    return {
      text: text(
        `The ${nouns[role].en} has something to capture. Compare what it can take.`,
        `${upper(el(role))} tiene algo que capturar. Compara lo que puede tomar.`,
      ),
      // The square itself is the answer.
      squares: [],
    };
  const hits = units(after)
    .filter((u) => u.color === them && after.attackers(u.square, m.color).includes(m.to))
    .filter((u) => !new Chess(m.before).attackers(u.square, m.color).includes(m.from))
    .sort((l, r) => worth[r.type] - worth[l.type]);
  if (hits.length) {
    const squares = hits.slice(0, 2).map((u) => u.square);
    return {
      text:
        squares.length > 1
          ? text(
              `Find a square from which the ${nouns[role].en} touches both ${squares[0]} and ${squares[1]}.`,
              `Busca una casilla desde la que ${el(role)} toque a la vez ${squares[0]} y ${squares[1]}.`,
            )
          : text(
              `Find a square from which the ${nouns[role].en} attacks ${squares[0]} directly.`,
              `Busca una casilla desde la que ${el(role)} ataque ${squares[0]} directamente.`,
            ),
      squares,
    };
  }
  const guarded = central.find((s) => s !== m.to && after.attackers(s, m.color).includes(m.to));
  if (guarded)
    return {
      text: text(
        `Choose a square from which the ${nouns[role].en} controls ${guarded}.`,
        `Elige una casilla desde la que ${el(role)} controle ${guarded}.`,
      ),
      squares: [guarded],
    };
  const side =
    m.to[0] <= "c"
      ? ["queenside", "el flanco de dama"]
      : m.to[0] >= "f"
        ? ["kingside", "el flanco de rey"]
        : ["center", "el centro"];
  return role === "r" || role === "q"
    ? {
        text: text(`Look along the ${m.to[0]}-file.`, `Mira la columna ${m.to[0]}.`),
        squares: [],
      }
    : {
        text: text(
          `The ${nouns[role].en} belongs on the ${side[0]}.`,
          `El lugar ${del(role)} está en ${side[1]}.`,
        ),
        squares: [],
      };
}

/** True when a text discloses the destination square or the move itself. */
export function leaksMove(t: Text, m: Move) {
  const san = m.san.replace(/[+#]/g, "");
  return [t.en, t.es, localized(t).es].some(
    (s) => s.includes(san.length > 2 ? san : `\u0000`) || new RegExp(`(?<![a-h1-8])${m.to}(?![1-8])`).test(s),
  );
}

/** Number of solver moves that can have their own hints. */
export const hintSteps = (e: EducationalExercise) =>
  e.answer.type === "move" ? Math.ceil((e.answer.line ?? e.answer.solutions.slice(0, 1)).length / 2) : 1;
/** One level at a time. The result never contains text from a later level. */
export function hintFor(e: EducationalExercise, level: HintLevel, step = 0): EducationalHint {
  const a = e.answer;
  if (a.type !== "move") {
    if (level === 1)
      return {
        level,
        kind: "concept",
        text: localized(
          e.idea ??
            text(
              "Read the question again and name the rule it is about before answering.",
              "Vuelve a leer la pregunta y nombra la regla de la que trata antes de responder.",
            ),
        ),
        squares: [],
        arrows: [],
      };
    if (a.type === "squares") {
      const shown = a.squares.slice(0, level === 4 ? undefined : 1);
      return level === 2
        ? {
            level,
            kind: "piece",
            text: text(
              a.squares.length === 1
                ? "There is exactly one square."
                : `There are ${a.squares.length} squares in total.`,
              a.squares.length === 1
                ? "Hay exactamente una casilla."
                : `Hay ${a.squares.length} casillas en total.`,
            ),
            squares: [],
            arrows: [],
          }
        : {
            level,
            kind: level === 3 ? "target" : "solution",
            text:
              level === 3
                ? a.squares.length === 1
                  ? text(`It is on the ${shown[0][0]}-file.`, `Está en la columna ${shown[0][0]}.`)
                  : text(`One of them is ${shown[0]}.`, `Una de ellas es ${shown[0]}.`)
                : localized(e.explanation),
            squares: level === 3 && a.squares.length === 1 ? [] : shown,
            arrows: [],
          };
    }
    const wrong = a.options.filter((o) => o.id !== a.correct);
    const right = a.options.find((o) => o.id === a.correct);
    if (level === 4 && right)
      return {
        level,
        kind: "solution",
        text: localized({
          en: `${right.text.en} ${e.explanation.en}`,
          es: `${right.text.es} ${e.explanation.es}`,
        }),
        squares: [],
        arrows: [],
      };
    // Two options always stay open. Otherwise the hint would be the answer.
    const drop = wrong.slice(0, wrong.length - 1)[level - 2];
    if (!drop)
      return {
        level,
        kind: level === 2 ? "piece" : "target",
        text:
          level === 2
            ? text(
                "Take one option at a time and look on the board for the fact that would make it false.",
                "Toma las opciones de una en una y busca en el tablero el dato que la haría falsa.",
              )
            : text(
                "Say what the remaining options disagree about. Then check only that on the board.",
                "Di en qué se contradicen las opciones que quedan. Después comprueba solo eso en el tablero.",
              ),
        squares: [],
        arrows: [],
      };
    return {
      level,
      kind: level === 2 ? "piece" : "target",
      text: localized(
        text(`You can rule this one out: “${drop.text.en}”`, `Puedes descartar esta: «${drop.text.es}»`),
      ),
      squares: [],
      arrows: [],
    };
  }
  const line = a.line ?? a.solutions.slice(0, 1);
  let fen = e.fen;
  for (const san of line.slice(0, step * 2)) fen = legalMove(fen, san)?.after ?? fen;
  const m = legalMove(fen, line[step * 2]);
  if (!m) throw RangeError("step");
  const role = nouns[m.piece];
  if (level === 1) {
    const authored = step === 0 && e.idea && !leaksMove(e.idea, m) ? e.idea : undefined;
    return { level, kind: "concept", text: localized(authored ?? idea(m)), squares: [], arrows: [] };
  }
  if (level === 2)
    return {
      level,
      kind: "piece",
      text: text(`Look at the ${role.en} on ${m.from}.`, `Observa ${el(m.piece)} de ${m.from}.`),
      squares: [m.from],
      arrows: [],
    };
  if (level === 3) {
    const t = target(m);
    return { level, kind: "target", text: t.text, squares: t.squares, arrows: [] };
  }
  const why = step === 0 ? e.explanation : movePoints(m)[0].text;
  return {
    level,
    kind: "solution",
    text: localized({ en: `${m.san}. ${why.en}`, es: `${m.san}. ${why.es}` }),
    squares: [m.from, m.to],
    arrows: [{ from: m.from, to: m.to, role: "idea" }],
    san: m.san,
  };
}
/** Hints already disclosed, for restoring a session. */
export const hintsUpTo = (e: EducationalExercise, level: HintLevel, step = 0) =>
  ([1, 2, 3, 4] as const).filter((l) => l <= level).map((l) => hintFor(e, l, step));
