import { Chess, type Move, type Square } from "chess.js";
import type { Lang } from "./courses";
import type { Route } from "./deep-study";
import { notation } from "./notation";
import { familyFocus } from "./opening-focus";
import { explainMove } from "./understanding";
import { analyze, type Analysis, center, kindAt, material, other, play } from "./understanding/facts";
import { pieces } from "./understanding/tactics";
import { positionKey } from "./eco";

export type LessonCoach = {
  question: string;
  hints: [string, string, string, string];
  brief: string;
  why: string;
  deep: string;
  plan: string;
  highlight: Square[];
  editorial: boolean;
};

const translate = (lang: Lang) => (es: string, en: string) => (lang === "es" ? es : en);
const article = (move: Move, lang: Lang) => pieces[move.piece][lang === "es" ? 0 : 1];
const isCastle = (m: Move) => m.isKingsideCastle() || m.isQueensideCastle();
const isCenter = (s: Square) => center.includes(s);
const piano = new Chess();
function reach(line: string) {
  for (const san of line.split(" ")) play(piano, san);
  return positionKey(piano.fen());
}
const classical = reach("e4 e5 Nf3 Nc6 Bc4 Bc5");
const trade = reach("c3 Nf6 d4 exd4");

function keyPoint(a: Analysis) {
  const { f, after, enemy, c } = a;
  // Prioritize squares that represent an actual conflict over a naked count.
  const support = f.defended.filter((s) => s !== after[c].king);
  return (
    f.attacked[0] ??
    support.find((s) => after[enemy].rays[s].length) ??
    f.gained.find(isCenter) ??
    f.now.find(isCenter) ??
    f.gained.find((square) => !after.board.get(square)) ??
    support[0] ??
    f.now.find((square) => square !== after[c].king)
  );
}

// These prompts describe an effect, never a target square for the moving
// piece. The origin, move notation and answer appear at separate hint levels.
function prompt(a: Analysis, lang: Lang): [string, string] {
  const { f, m, after, c, enemy, before } = a;
  const t = translate(lang);
  const king = after[enemy].king;
  const own = before[c].king;
  if (m.san === "c3" && positionKey(m.before) === classical)
    return [
      t(
        "Quieres jugar d4, pero las negras pueden capturar allí. ¿Cómo preparas la recaptura con un peón?",
        "You want to play d4, but Black can capture there. How do you prepare to recapture with a pawn?",
      ),
      t(
        "Busca un apoyo en diagonal que, al recuperar en d4, ataque al alfil de c5.",
        "Find diagonal support that will attack the bishop on c5 when you recapture on d4.",
      ),
    ];
  if (m.san === "cxd4" && positionKey(m.before) === trade)
    return [
      t(
        "¿Cómo recuperas el peón y obligas al alfil de c5 a reaccionar?",
        "How can you recover the pawn and make the c5 bishop react?",
      ),
      t(
        "Busca una recaptura que deje dos peones blancos juntos en el centro.",
        "Look for a recapture that joins two white pawns in the center.",
      ),
    ];
  if (f.mate)
    return [
      t(
        `¿Cómo puedes dar jaque al rey de ${king} sin dejarle una sola respuesta?`,
        `How can you check the king on ${king} and leave it no reply?`,
      ),
      t(
        "Comprueba si se puede capturar la pieza que da jaque, tapar la línea o escapar.",
        "Rule out taking the checking piece, blocking the check and escaping.",
      ),
    ];
  if (f.inCheck) {
    const from = before[enemy].rays[own].join(t(" y ", " and "));
    return [
      t(
        `Tu rey en ${own} está en jaque. ¿Cómo neutralizas el ataque?`,
        `Your king on ${own} is in check. How do you stop the attack?`,
      ),
      m.captured
        ? t(
            "Comprueba si puedes eliminar una pieza rival y salir del jaque a la vez.",
            "Can you remove an enemy piece and stop the check at once?",
          )
        : t(
            `El ataque viene de ${from}. Compara apartarte y cerrar el paso.`,
            `The attack comes from ${from}. Compare stepping away with blocking the line.`,
          ),
    ];
  }
  if (f.check)
    return [
      t(
        `¿Cómo obligas al rival a ocuparse ya de su rey en ${king}?`,
        `How can you force the opponent to attend to the king on ${king} immediately?`,
      ),
      f.checkers.includes(m.to)
        ? t(
            "Compara los jaques y cuenta cuántas respuestas tiene cada uno.",
            "Compare the checks and count the replies to each.",
          )
        : t(
            "Mira qué línea se abre al apartar una pieza que estorba.",
            "Look for a line you can open by moving a piece out of the way.",
          ),
    ];
  if (isCastle(m))
    return [
      t(
        `Con el rey en ${own}, ¿cómo cambias su refugio y activas otra pieza en la misma jugada?`,
        `With the king on ${own}, how can you change its shelter and activate another piece at once?`,
      ),
      t(
        "Compara los dos flancos y revisa las casillas de paso del rey.",
        "Compare the wings and check the squares the king would cross.",
      ),
    ];
  if (m.promotion)
    return [
      t(
        `El rey rival está en ${king}. ¿Cómo aprovecharías un peón a un paso de coronar?`,
        `The opposing king is on ${king}. How could you use a pawn one step from promotion?`,
      ),
      t(
        "Compara las amenazas de cada pieza nueva y evita el ahogado.",
        "Compare threats from each new piece and avoid stalemate.",
      ),
    ];
  if (f.matingReplies.length)
    return [
      t(
        `El rey de ${own} corre peligro. ¿Qué ocurrió en esta línea histórica?`,
        `The king on ${own} is in danger. What happened in this historical line?`,
      ),
      t(
        "Compara las casillas de escape del rey antes y después de la jugada.",
        "Compare the king’s escape squares before and after the move.",
      ),
    ];
  if (f.opened.length) {
    const { from, to } = f.opened[0];
    return [
      t(
        `¿Qué jugada libera el ataque desde ${from} hacia ${to}?`,
        `Which move uncovers an attack from ${from} towards ${to}?`,
      ),
      t(
        "Sigue la línea entre ambas piezas y busca qué la bloquea.",
        "Trace the line between the two pieces and find what blocks it.",
      ),
    ];
  }
  if (f.attacked.length >= 2) {
    const [x, y] = f.attacked;
    return [
      t(
        `¿Cómo podrías atacar a la vez las piezas de ${x} y ${y}?`,
        `How can you attack the pieces on ${x} and ${y} at once?`,
      ),
      t(
        "Busca un punto desde el que alcances ambos objetivos. Calcula también los jaques del rival.",
        "Find a square that reaches both targets. Check the opponent’s checks too.",
      ),
    ];
  }
  if (f.rays.length) {
    const { near, far } = f.rays[0];
    return [
      t(
        `Las piezas rivales de ${near} y ${far} están alineadas. ¿Cómo lo aprovechas?`,
        `The enemy pieces on ${near} and ${far} line up. How can you use that?`,
      ),
      t(
        `Prolonga la línea por el lado de ${near} y mira desde dónde podrías presionar.`,
        `Extend the line beyond ${near} and look for a way to apply pressure.`,
      ),
    ];
  }
  const s = keyPoint(a);
  if (m.captured) {
    const captured = pieces[m.captured];
    const point = s && f.attacked.includes(s);
    const held = s && f.defended.includes(s) && !!after[enemy].rays[s].length;
    const cost = f.recaptures.length
      ? t(
          "Después del cambio, cuenta quién puede volver a capturar allí.",
          "After the trade, count who can take back on that square.",
        )
      : t(
          "Comprueba si una pieza rival podría recapturar de inmediato.",
          "Check whether an opposing piece could immediately recapture.",
        );
    if (point)
      return [
        t(`¿Qué captura deja además una amenaza sobre ${s}?`, `Which capture also attacks ${s}?`),
        t(
          `Busca una forma de retirar del tablero ${captured[0]} rival y volver a atacar.`,
          `Look for a way to take ${captured[1]} and attack again.`,
        ),
      ];
    if (held)
      return [
        t(
          `¿Qué captura mantiene la defensa de ${s} frente a la presión rival?`,
          `Which capture supports ${s} under pressure?`,
        ),
        cost,
      ];
    const opposite = before[enemy].king;
    return [
      t(
        `Con el rey rival en ${opposite}, ¿qué cambio de la línea elimina ${captured[0]} rival?`,
        `With the enemy king on ${opposite}, which trade in the line removes ${captured[1]}?`,
      ),
      cost,
    ];
  }
  if (s && f.attacked.includes(s)) {
    const unit = pieces[kindAt(after.board, s)];
    return [
      t(
        `¿Cómo presionas a ${unit[0]} de ${s}?`.replace("a el ", "al "),
        `How do you put pressure on ${unit[1]} on ${s}?`,
      ),
      t(
        `Cuenta los apoyos en ${s} y busca un ángulo de ataque.`,
        `Count the defenders on ${s} and find an angle of attack.`,
      ),
    ];
  }
  if (s && f.defended.includes(s))
    return [
      t(`¿Qué jugada de la línea da apoyo en ${s}?`, `Which move in the line covers ${s}?`),
      t(
        `Mira qué piezas podrían acudir en ayuda de ${s} sin ocupar esa casilla.`,
        `Look for pieces that could support ${s} without occupying it.`,
      ),
    ];
  if (s)
    return [
      t(
        `¿Qué jugada del plan te da control sobre ${s} desde otra casilla?`,
        `Which move in the plan controls ${s} from another square?`,
      ),
      f.gained.includes(s)
        ? t(
            `Busca una pieza que ahora no llegue a ${s}, pero que pueda hacerlo tras moverse.`,
            `Find a piece that cannot reach ${s} now but could after a move.`,
          )
        : t(
            `Compara las rutas que permiten seguir vigilando ${s}.`,
            `Compare the routes that keep watch over ${s}.`,
          ),
    ];
  return [
    t(
      `Con tu rey en ${own}, ¿cómo cambias la colocación de tus piezas en esta línea?`,
      `With your king on ${own}, how do you regroup in this line?`,
    ),
    t(
      "Comprueba qué casillas quedan libres al mover una pieza.",
      "Check which squares become free when you move a piece.",
    ),
  ];
}

// Summarize the measurable effect of a legal reply without assuming it is
// forced, best, or even the reply selected in another line.
function effect(move: Move, lang: Lang) {
  const t = translate(lang);
  const san = notation(move.san, lang);
  if (move.san.endsWith("#")) return t(`${san} da mate`, `${san} delivers mate`);
  if (move.san.endsWith("+")) return t(`${san} obliga a resolver el jaque`, `${san} forces a reply to check`);
  if (isCastle(move)) return t(`${san} enroca al rey en ${move.to}`, `${san} castles the king on ${move.to}`);
  if (move.captured) {
    const piece = pieces[move.captured];
    return t(`${san} elimina ${piece[0]} rival`, `${san} removes ${piece[1]}`);
  }
  const b = new Chess(move.after);
  const targets = b
    .board()
    .flat()
    .filter((p) => p !== null)
    .filter((p) => p.color === other(move.color) && b.attackers(p.square, move.color).includes(move.to));
  const target = targets.sort((x, y) => material[y.type] - material[x.type])[0];
  if (target)
    return t(
      `${san} ataca ${pieces[target.type][0]} de ${target.square}`,
      `${san} attacks ${pieces[target.type][1]} on ${target.square}`,
    );
  const point = center.find((s) => b.attackers(s, move.color).includes(move.to));
  if (point) return t(`${san} vigila ${point}`, `${san} controls ${point}`);
  const support = b
    .board()
    .flat()
    .find(
      (p) =>
        p && p.type !== "k" && p.color === move.color && b.attackers(p.square, move.color).includes(move.to),
    );
  if (support) return t(`${san} cubre ${support.square}`, `${san} covers ${support.square}`);
  return t(`${san} deja libre ${move.from}`, `${san} clears ${move.from}`);
}

function purpose(a: Analysis, point: Square | undefined, lang: Lang) {
  const { f, m, before, after, c, enemy, path } = a;
  const t = translate(lang);
  const reply = path[0];
  if (m.san === "c3" && positionKey(m.before) === classical)
    return t(
      "Si juegas d4 de inmediato y las negras toman allí, ningún peón blanco puede recapturar. Con c3 añades ese apoyo, aunque ocupas la salida del caballo de b1.",
      "If you play d4 immediately and Black takes there, no white pawn can recapture. Playing c3 adds that support but takes the b1 knight’s natural square.",
    );
  if (f.inCheck)
    return m.piece === "k"
      ? t(
          `Al salir de ${m.from}, el rey evita el jaque. Revisa las amenazas que quedan en torno a ${m.to}.`,
          `Leaving ${m.from} gets the king out of check. Look for remaining threats around ${m.to}.`,
        )
      : m.captured && before[enemy].rays[before[c].king].includes(f.capturedAt ?? m.to)
        ? t(
            `Se elimina la pieza que daba jaque al rey de ${before[c].king}.`,
            `The piece checking the king on ${before[c].king} is removed.`,
          )
        : t(
            `Se cierra la línea de ataque al rey de ${before[c].king}.`,
            `The attack line towards the king on ${before[c].king} is blocked.`,
          );
  if (f.check)
    return t(
      `El jaque al rey de ${after[enemy].king} deja ${after.legal.length === 1 ? "una sola respuesta legal" : `${after.legal.length} respuestas legales`}.`,
      `The check on ${after[enemy].king} leaves ${after.legal.length === 1 ? "one legal reply" : `${after.legal.length} legal replies`}.`,
    );
  if (reply?.captured && reply.to === m.to) {
    if (path[1]?.captured && path[1].to === m.to)
      return t(
        `El cambio en ${m.to} permite recuperar con ${pieces[path[1].piece][0]} de ${path[1].from}.`,
        `The exchange on ${m.to} allows a recapture by ${pieces[path[1].piece][1]} from ${path[1].from}.`,
      );
    return t(
      `En ${m.to} hay que calcular la captura desde ${reply.from} antes de contar el material.`,
      `On ${m.to}, calculate the capture from ${reply.from} before counting material.`,
    );
  }
  if (point && f.attacked.includes(point)) {
    if (reply?.from === point)
      return t(
        `La presión desde ${m.to} plantea al rival una elección sobre el futuro de ${pieces[kindAt(after.board, point)][0]} de ${point}.`.replace(
          "de el ",
          "del ",
        ),
        `Pressure from ${m.to} puts ${pieces[kindAt(after.board, point)][1]} on ${point} under attack.`,
      );
    const protect = after[enemy].rays[point];
    return !protect.length
      ? t(
          `Ninguna pieza rival cubre ${point}. Comprueba si hay una amenaza más urgente.`,
          `No opposing piece guards ${point}. Check for a more urgent threat.`,
        )
      : t(
          `${point} queda bajo presión desde ${m.to}, con defensa desde ${protect.join(t(" y ", " and "))}.`,
          `${point} comes under pressure from ${m.to}, with cover from ${protect.join(" and ")}.`,
        );
  }
  if (point && f.defended.includes(point) && after[enemy].rays[point].length)
    return t(
      `Desde ${m.to} se sostiene ${point} frente al ataque desde ${after[enemy].rays[point][0]}.`,
      `From ${m.to} the piece supports ${point} against pressure from ${after[enemy].rays[point][0]}.`,
    );
  const open = f.opened[0];
  if (open)
    return t(
      `Al despejar ${m.from}, se abre la línea desde ${open.from} hacia ${open.to}.`,
      `Vacating ${m.from} opens a line from ${open.from} to ${open.to}.`,
    );
  const lost = f.exposed.find((s) => after[enemy].rays[s].length && s !== m.to);
  if (lost)
    return t(
      `Hay que vigilar ${lost}. Al mover desde ${m.from}, queda bajo control rival sin cobertura propia.`,
      `Keep an eye on ${lost}. After the move from ${m.from}, the opponent covers it and your side does not.`,
    );
  if (point && f.gained.includes(point))
    return t(
      `Desde ${m.to} la pieza llega a ${point}, que no alcanzaba desde ${m.from}.`,
      `From ${m.to} this piece reaches ${point}, which was beyond its scope from ${m.from}.`,
    );
  return point
    ? t(`La pieza sigue cubriendo ${point} desde ${m.to}.`, `The piece still covers ${point} from ${m.to}.`)
    : "";
}

function consequence(a: Analysis, lang: Lang) {
  const t = translate(lang);
  const { m, f, after, enemy, path } = a;
  const [reply, follow] = path;
  if (f.mate)
    return t(
      `El rey de ${after[enemy].king} no puede escapar, bloquear el jaque ni quitarlo con una captura.`,
      `The king on ${after[enemy].king} cannot escape, block or capture its way out.`,
    );
  if (f.stalemate)
    return t(
      "El rival queda sin movimiento legal y sin jaque. Es ahogado.",
      "The opponent has no legal move and is not in check. It is stalemate.",
    );
  if (f.matingReplies.length)
    return t(
      `El rival puede dar mate con ${notation(f.matingReplies[0], lang)}. Retrocede hasta la última decisión que permitía evitarlo.`,
      `The opponent can mate with ${f.matingReplies[0]}. Go back to the last chance to prevent it.`,
    );
  if (m.san === "cxd4" && positionKey(m.before) === trade)
    return t(
      "El alfil de c5 puede escapar con 6...Ab4+. Al salir el peón de c3, tanto c3 como d2 quedan libres en la diagonal b4–e1.",
      "The c5 bishop can escape with 6...Bb4+. Moving the c3 pawn clears the last obstruction on b4–e1. Both c3 and d2 are empty.",
    );
  const point = keyPoint(a);
  const intent = reply
    ? t(`En esta línea, ${effect(reply, lang)}.`, `In this line, ${effect(reply, lang)}.`)
    : "";
  const followUp = follow
    ? t(`La respuesta ${effect(follow, lang)}.`, `The follow-up ${effect(follow, lang)}.`)
    : "";
  return [purpose(a, point, lang), intent, followUp].filter(Boolean).join(" ");
}

export function lessonCoach(
  route: Route & { moves: Move[] },
  ply: number,
  opening: string,
  lang: Lang,
  solution?: string,
): LessonCoach {
  const [san, , , choices, warning] = route.steps[ply];
  const root = route.moves[ply];
  const chosen = solution ?? san;
  const alternative = chosen !== san;
  const candidate = choices.find(([s]) => s === chosen);
  const pv = candidate?.slice(2) as string[] | undefined;
  const continuation = alternative ? pv : route.moves.slice(ply + 1, ply + 5).map((m) => m.san);
  const input = { fen: root.before, san: chosen, continuation: continuation?.length ? continuation : pv };
  const a = analyze(input);
  const note = alternative ? explainMove(input) : route.notes[ply];
  const { m, f, before } = a;
  const t = translate(lang);
  const [question, idea] = prompt(a, lang);
  const key = positionKey(m.before);
  const italian = key === classical && chosen === "c3";
  const recapture = key === trade && chosen === "cxd4";
  const brief = italian
    ? t(
        "El peón de c3 apoya d4. Si las negras toman en d4, podrás recuperar con ese peón y atacar al alfil de c5.",
        "The pawn on c3 supports d4. If Black takes on d4, you can recapture with this pawn and attack the bishop on c5.",
      )
    : recapture
      ? t(
          "El peón recupera en d4, forma una pareja con el de e4 y ataca al alfil de c5. Al dejar libre c3 permite 6...Ab4+ por la diagonal b4–e1.",
          "The pawn recaptures on d4, pairs up with e4 and attacks the c5 bishop. Clearing c3 allows 6...Bb4+ along the b4–e1 diagonal.",
        )
      : note[lang].brief;
  const why = consequence(a, lang) || note[lang].strategy;
  const otherLine = choices.find(([s]) => s !== chosen);
  let deep = note[lang].deep;
  if (otherLine) {
    const [move, , reply] = otherLine;
    const b = new Chess(before.board.fen());
    const option = play(b, move);
    const answer = reply && play(b, reply);
    const compare = t(
      `En la misma posición, ${effect(option, lang)}.`,
      `From the same position, ${effect(option, lang)}.`,
    );
    const respond = answer
      ? t(
          `El rival podría contestar con ${notation(answer.san, lang)}.`,
          `One possible reply is ${answer.san}.`,
        )
      : "";
    const s = keyPoint(a);
    const branch = new Chess(option.after);
    const comparePoint =
      s &&
      !a.f.mate &&
      !a.f.stalemate &&
      option.to !== s &&
      a.after[m.color].rays[s].length > branch.attackers(s, m.color).length
        ? t(
            `Con ${notation(chosen, lang)} hay más piezas propias que controlan ${s} que con ${notation(option.san, lang)}.`,
            `With ${chosen}, more friendly pieces control ${s} than with ${option.san}.`,
          )
        : "";
    deep = [compare, respond, comparePoint].filter(Boolean).join(" ");
  } else if (f.forced)
    deep = t(
      `${notation(chosen, lang)} es la única jugada legal. ${deep}`,
      `${chosen} is the only legal move. ${deep}`,
    );
  if (warning && !alternative)
    deep = t(
      `La ruta histórica admite una corrección con ${notation(warning[0], lang)}. ${deep}`,
      `The historical line can be corrected with ${warning[0]}. ${deep}`,
    );
  const piece = article(m, lang);
  const hints: LessonCoach["hints"] = [
    idea,
    t(`Prueba con ${piece}.`, `Try ${piece}.`),
    t(`Parte de ${m.from}.`, `Start on ${m.from}.`),
    `${notation(chosen, lang)}. ${brief}`,
  ];
  return {
    question,
    hints,
    brief,
    why,
    deep,
    plan: familyFocus(opening, lang) ?? note[lang].remember,
    highlight: italian ? ["c3", "d4", "c5"] : recapture ? ["d4", "c5", "b4"] : (note.highlight as Square[]),
    editorial: note.editorial || italian || recapture,
  };
}
