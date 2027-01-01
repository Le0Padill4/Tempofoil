import { Chess, type Color, type Move, type PieceSymbol, type Square } from "chess.js";
import { verifiedLine } from "./classification";
import type { Assessment, Evaluation } from "./analysis";

export type Motif =
  | "hanging"
  | "fork"
  | "pin"
  | "skewer"
  | "discovery"
  | "overload"
  | "mate"
  | "back-rank"
  | "queen"
  | "king"
  | "pawns"
  | "break"
  | "strategy";
type Fact = { motif: Motif; en: string; es: string };
const value: Record<PieceSymbol, number> = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 100 };
const pieces = (game: Chess, side: Color) =>
  game
    .board()
    .flat()
    .filter((p) => p?.color === side)
    .flatMap((p) => (p ? [p] : []));
function targets(game: Chess, m: Move) {
  return pieces(game, game.turn()).filter((p) => game.attackers(p.square, m.color).includes(m.to));
}
function recapture(m: Move) {
  return new Chess(m.after).moves({ verbose: true }).some((reply) => reply.to === m.to && reply.captured);
}

/** A relative pin or skewer is described as a line of attack, never an inevitable material gain. */
function ray(board: Chess, move: Move, first: Square) {
  if (!["q", "b", "r"].includes(move.promotion ?? move.piece)) return;
  let x = first.charCodeAt(0),
    y = Number(first[1]);
  const dx = Math.sign(x - move.to.charCodeAt(0)),
    dy = Math.sign(y - Number(move.to[1]));
  while (true) {
    x += dx;
    y += dy;
    if (x < 97 || x > 104 || y < 1 || y > 8) return;
    const square = (String.fromCharCode(x) + y) as Square;
    const piece = board.get(square);
    if (piece) return piece.color !== move.color ? { ...piece, square } : undefined;
  }
}

/** Examine the first move and its concrete legal continuation. Never infer intent. */
export function moveFacts(fen: string, pv: readonly string[]) {
  const trail = verifiedLine(fen, pv);
  // An engine may stop at a terminal position. Reject a supplied, impossible
  // tail before using the line as evidence for a lesson.
  if (trail.length !== Math.min(6, pv.length)) return [];
  const [m, reply, answer] = trail;
  const facts: Fact[] = [];
  if (!m) return facts;
  const before = new Chess(fen),
    after = new Chess(m.after);
  const attacks = targets(after, m);
  const add = (motif: Motif, en: string, es: string) => facts.push({ motif, en, es });
  if (after.isCheckmate()) {
    const king = after.findPiece({ type: "k", color: after.turn() })[0];
    if (
      king[1] === (after.turn() === "w" ? "1" : "8") &&
      m.to[1] === king[1] &&
      ["q", "r"].includes(m.promotion ?? m.piece) &&
      after.attackers(king, m.color).includes(m.to)
    )
      add(
        "back-rank",
        `${m.san} mates on the back rank. Check the king's escape squares before opening the file.`,
        `${m.san} da mate en la última fila. Cuenta las salidas del rey antes de abrir la columna.`,
      );
    else {
      const support = after.attackers(m.to, m.color)[0];
      const adjacent = after.attackers(m.to, after.turn()).includes(king);
      if (support && adjacent) {
        const bishop = after.get(support)?.type === "b";
        const diagonal = bishop
          ? Array.from(
              { length: Math.abs(support.charCodeAt(0) - m.to.charCodeAt(0)) + 1 },
              (_, i) =>
                String.fromCharCode(
                  support.charCodeAt(0) + i * Math.sign(m.to.charCodeAt(0) - support.charCodeAt(0)),
                ) +
                (Number(support[1]) + i * Math.sign(Number(m.to[1]) - Number(support[1]))),
            ).join("–")
          : "";
        add(
          "mate",
          bishop
            ? `${m.san} is mate. The bishop protects ${m.to} along the open diagonal ${diagonal}. The king on ${king} cannot take ${m.piece === "q" ? "the queen" : "the piece"} there because it would move into check.`
            : `${m.san} is mate. The piece on ${support} protects ${m.to}, so the king cannot capture there.`,
          bishop
            ? `${m.san} es mate. El alfil protege ${m.to} por la diagonal libre ${diagonal}. El rey de ${king} no puede capturar ${m.piece === "q" ? "la dama" : "la pieza"} allí porque quedaría en jaque.`
            : `${m.san} es mate. La pieza de ${support} protege ${m.to} e impide que el rey capture allí.`,
        );
      } else {
        add(
          "mate",
          `${m.san} is mate. The king on ${king} has no legal reply.`,
          `${m.san} es mate. El rey en ${king} no tiene respuesta legal.`,
        );
      }
    }
    return facts;
  }
  if (m.captured && !recapture(m))
    add(
      "hanging",
      `${m.san} captures on ${m.to} without an immediate recapture there. Check which defender was missing.`,
      `${m.san} captura en ${m.to} sin recaptura inmediata en esa casilla. Comprueba qué defensa faltaba.`,
    );
  const fork = attacks.filter((p) => p.type !== "p" && !before.attackers(p.square, m.color).includes(m.from));
  if (fork.length >= 2) {
    const squares = fork.map((p) => p.square).join(", ");
    add(
      "fork",
      `Double attack from ${m.to} on ${squares}. Look for a reply that covers both targets.`,
      `Ataque doble desde ${m.to} sobre ${squares}. Busca una respuesta que cubra ambos objetivos.`,
    );
  }
  for (const first of attacks) {
    const back = ray(after, m, first.square);
    if (!back || value[back.type] === value[first.type]) continue;
    if (value[back.type] > value[first.type])
      add(
        "pin",
        `Pin along ${m.to}–${back.square}. Moving the piece on ${first.square} off this line would expose ${back.square}.`,
        `Clavada de ${m.to} a ${back.square}. Apartar la pieza de ${first.square} de la línea expondría ${back.square}.`,
      );
    else
      add(
        "skewer",
        `Skewer from ${m.to}. The more valuable target on ${first.square} shields ${back.square}.`,
        `Enfilada desde ${m.to}. La pieza de mayor valor en ${first.square} cubre ${back.square}.`,
      );
  }
  for (const p of pieces(after, after.turn())) {
    const from = after
      .attackers(p.square, m.color)
      .find(
        (s) =>
          s !== m.to &&
          ["q", "b", "r"].includes(after.get(s)?.type ?? "") &&
          after.get(s)?.type === before.get(s)?.type &&
          !before.attackers(p.square, m.color).includes(s),
      );
    if (from)
      add(
        "discovery",
        `Moving from ${m.from} opens an attack from ${from} on ${p.square}.`,
        `Al salir de ${m.from} se descubre un ataque desde ${from} sobre ${p.square}.`,
      );
  }
  if (
    m.captured &&
    reply?.captured &&
    reply.to === m.to &&
    answer?.captured &&
    answer.to !== m.to &&
    !recapture(answer)
  ) {
    const sole = (target: Square) =>
      before.attackers(target, reply.color).length === 1 &&
      before.attackers(target, reply.color)[0] === reply.from;
    if (
      sole(m.to) &&
      sole(answer.to) &&
      before.isAttacked(answer.to, m.color) &&
      !new Chess(reply.after).isAttacked(answer.to, reply.color)
    )
      add(
        "overload",
        `Overloaded defender on ${reply.from}. After ${reply.san} it stops guarding ${answer.to}, allowing ${answer.san}.`,
        `Defensor sobrecargado en ${reply.from}. Tras ${reply.san} deja de cubrir ${answer.to} y permite ${answer.san}.`,
      );
  }
  return facts;
}

export function reviewAdvice(move: Assessment, root: Evaluation) {
  const played = verifiedLine(move.fen, move.playedPV?.length ? move.playedPV : [move.san]);
  const best = verifiedLine(move.fen, root.lines[0]?.pv ?? []);
  const [m, reply] = played;
  if (!m || m.san !== move.san || !best.length || best[0].san !== move.best || move.grade === "uncertain")
    return;
  const before = new Chess(m.before),
    after = new Chess(m.after);
  const home = m.color === "w" ? "1" : "8";
  const undeveloped = pieces(before, m.color).filter(
    (p) => p.square[1] === home && ["b", "n"].includes(p.type),
  );
  const start = moveFacts(
    m.before,
    played.map((x) => x.san),
  );
  const replies = reply
    ? moveFacts(
        m.after,
        played.slice(1).map((x) => x.san),
      )
    : [];
  const better = moveFacts(
    m.before,
    best.map((x) => x.san),
  );
  const ideas: Fact[] = [];
  if (
    m.piece === "q" &&
    move.phase === "opening" &&
    undeveloped.length >= 2 &&
    after.isAttacked(m.to, after.turn())
  )
    ideas.push({
      motif: "queen",
      en: `The queen on ${m.to} is attacked with ${undeveloped.length} minor pieces on the back rank. Check how many tempi the queen needs.`,
      es: `La dama en ${m.to} queda atacada con ${undeveloped.length} piezas menores en la primera fila. Cuenta los tiempos que requiere la dama.`,
    });
  if (reply && new Chess(reply.after).inCheck())
    ideas.push({
      motif: "king",
      en: `${reply.san} checks your king. Test the opponent's checks before committing.`,
      es: `${reply.san} da jaque. Comprueba los jaques del rival antes de decidir.`,
    });
  if (
    m.piece === "p" &&
    !m.promotion &&
    m.from[0] !== m.to[0] &&
    after.findPiece({ type: "p", color: m.color }).some((s) => s !== m.to && s[0] === m.to[0])
  )
    ideas.push({
      motif: "pawns",
      en: `${m.san} doubles pawns on file ${m.to[0]}. Compare the cost with any open lines it creates.`,
      es: `${m.san} dobla peones en la columna ${m.to[0]}. Compara ese coste con las líneas que abre.`,
    });
  const alternative = best[0];
  if (
    alternative.san !== m.san &&
    alternative.piece === "p" &&
    ["d4", "d5", "e4", "e5"].includes(alternative.to) &&
    targets(new Chess(alternative.after), alternative).some((p) => p.type === "p")
  )
    better.push({
      motif: "break",
      en: `${alternative.san} challenges the opposing pawn chain in the center. Compare captures before closing the position.`,
      es: `${alternative.san} cuestiona los peones rivales en el centro. Compara las capturas antes de cerrar la posición.`,
    });
  if (move.loss >= 5 && !replies.length && !ideas.length && !better.length) {
    const squares = (["d4", "e4", "d5", "e5"] as const).filter(
      (s) => new Chess(alternative.after).isAttacked(s, m.color) && !after.isAttacked(s, m.color),
    );
    ideas.push({
      motif: "strategy",
      en: squares.length
        ? `Only ${alternative.san} of these two choices controls ${squares.join(", ")}. Compare the pawn breaks that follow.`
        : `Compare the activity from ${m.to} with ${alternative.san}. Look for your least active piece after the reply.`,
      es: squares.length
        ? `De las dos opciones solo ${alternative.san} controla ${squares.join(", ")}. Compara las rupturas que siguen.`
        : `Compara la actividad desde ${m.to} con ${alternative.san}. Busca la pieza menos activa tras la respuesta.`,
    });
  }
  return { played, best, consequences: [...replies, ...ideas, ...start], better };
}

// Compare the two positions by replaying legal replies. This works even
// when a saved report contains only the first move of each variation.
// No reply here is claimed to be forced or to have been played.
export function immediateContrast(move: Assessment, root: Evaluation) {
  if (
    move.loss < 5 ||
    move.grade === "forced" ||
    move.grade === "uncertain" ||
    move.san === move.best ||
    move.depth !== root.depth ||
    move.best !== root.lines[0]?.san
  )
    return;
  const [actual] = verifiedLine(move.fen, [move.san]);
  const [alternative] = verifiedLine(move.fen, [move.best]);
  if (!actual || !alternative || actual.lan !== move.uci || alternative.lan !== root.lines[0].uci) return;
  const played = new Chess(actual.after);
  if (played.isGameOver()) return;
  const replies = played.moves({ verbose: true });
  const better = new Chess(alternative.after);
  const defenses = better.isGameOver() ? [] : better.moves({ verbose: true });
  const mate = replies.find((reply) => reply.san.endsWith("#"));
  if (mate && !defenses.some((reply) => reply.san.endsWith("#")))
    return {
      reply: mate,
      question: {
        en: `Which mate in one does ${move.san} allow?`,
        es: `¿Qué mate en una permite ${move.san}?`,
      },
      effect: {
        en: `${move.san} allows ${mate.san} in one move.`,
        es: `${move.san} permite mate en una con ${mate.san}.`,
      },
      solution: {
        en: `${move.best} prevents the immediate mate that follows ${move.san}.`,
        es: `${move.best} evita el mate inmediato que permite ${move.san}.`,
      },
    };
  if (mate || move.best.endsWith("#") || move.played?.mate !== undefined) return;
  // Prefer the engine's reply. Do not replace an available engine line
  // with another capture that may be a poisoned piece.
  const response = move.playedPV?.[1];
  const exposed = replies
    .filter(
      (reply) =>
        (!response || reply.san === response) &&
        reply.captured &&
        value[reply.captured] >= 3 &&
        value[reply.captured] - (actual.captured ? value[actual.captured] : 0) >= 2 &&
        !actual.promotion &&
        !recapture(reply) &&
        !defenses.some((d) => d.to === reply.to && d.captured === reply.captured && !recapture(d)),
    )
    .sort((a, b) => value[b.captured ?? "p"] - value[a.captured ?? "p"])[0];
  if (!exposed?.captured) return;
  const [en, es] = {
    q: ["the queen", "la dama"],
    r: ["the rook", "la torre"],
    b: ["the bishop", "el alfil"],
    n: ["the knight", "el caballo"],
    p: ["the pawn", "el peón"],
    k: ["the king", "el rey"],
  }[exposed.captured];
  return {
    reply: exposed,
    question: {
      en: `After ${actual.san}, what could capture ${en} on ${exposed.to}? Can you recapture?`,
      es: `¿Qué pieza rival puede tomar ${es} en ${exposed.to} tras ${actual.san}? ¿Puedes recapturar?`,
    },
    effect: {
      en: `${exposed.san} takes ${en} on ${exposed.to}. There is no immediate recapture there.`,
      es: `${exposed.san} captura ${es} en ${exposed.to}. No hay recaptura inmediata en esa casilla.`,
    },
    solution: {
      en: `${alternative.san} avoids leaving ${en} on ${exposed.to} without a recapture.`,
      es: `${alternative.san} evita dejar ${es} en ${exposed.to} sin posibilidad de recaptura inmediata.`,
    },
  };
}
