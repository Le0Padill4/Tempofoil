import { Chess, type PieceSymbol, type Square } from "chess.js";
import { type Analysis, advance, kindAt, location, material } from "./facts";
import { notation } from "../notation";

export type Idea = { id: string; es: string; en: string; marks: Square[] };
export const idea = (id: string, es: string, en: string, ...marks: Square[]): Idea => ({ id, es, en, marks });
export const pieces: Record<PieceSymbol, [string, string]> = {
  p: ["el peón", "the pawn"],
  q: ["la dama", "the queen"],
  b: ["el alfil", "the bishop"],
  n: ["el caballo", "the knight"],
  k: ["el rey", "the king"],
  r: ["la torre", "the rook"],
};
export const es = (san: string) => notation(san, "es");

function follow(a: Analysis) {
  const { m, c, f, before, after, path, enemy } = a;
  const [reply, take] = path;
  const out: Idea[] = [];
  if (!reply || !take) return out;
  const branch = new Chess(take.after);
  const blackMoves = branch.moves();
  const only = after.legal.length === 1;
  if (only && (take.captured || take.san.endsWith("#")))
    out.push(
      idea(
        "forced-combination",
        `Solo ${es(reply.san)} responde a ${es(m.san)}. Calcula a continuación ${es(take.san)}.`,
        `${reply.san} is the only reply to ${m.san}. Follow it with ${take.san}.`,
        reply.to,
        take.to,
      ),
    );
  if (m.captured && reply.captured && reply.to !== m.to && reply.san.endsWith("+") && f.recaptures.length)
    out.push(
      idea(
        "zwischenzug",
        `En vez de recapturar en ${m.to}, ${es(reply.san)} intercala un jaque. Hay que resolverlo antes de seguir el cambio.`,
        `Instead of recapturing on ${m.to}, ${reply.san} inserts a check. It must be answered before the exchange can continue.`,
        m.to,
        reply.to,
      ),
    );
  if (reply.captured && reply.to === m.to) {
    if (
      material[reply.captured] >
        (m.captured ? material[m.captured] : 0) + (m.promotion ? material[m.promotion] - 1 : 0) &&
      (take.san.endsWith("+") || take.san.endsWith("#"))
    )
      out.push(
        idea(
          "sacrifice-line",
          take.san.endsWith("#")
            ? `Aceptar el sacrificio con ${es(reply.san)} permite el mate ${es(take.san)}. Comprueba qué casillas de escape quedan bloqueadas.`
            : `Tras ${es(reply.san)} se entrega material a cambio del jaque ${es(take.san)}. Antes de aceptar el sacrificio, calcula cómo se responde a ese jaque.`,
          take.san.endsWith("#")
            ? `Accepting the sacrifice with ${reply.san} allows ${take.san}, checkmate. Check which escape squares are blocked.`
            : `After ${reply.san}, material is given up for the check ${take.san}. Before accepting the sacrifice, calculate the replies to that check.`,
          reply.to,
          take.to,
        ),
      );
    if (
      take.captured &&
      take.to === reply.to &&
      reply.from !== m.to &&
      !blackMoves.some((s) => s.includes("x") && location(s) === take.to)
    )
      out.push(
        idea(
          "decoy",
          `En esta línea ${es(reply.san)} lleva ${pieces[reply.piece][0]} de ${reply.from} a ${reply.to}, donde ${es(take.san)} permite capturar sin recaptura inmediata.`,
          `In this line ${reply.san} draws ${pieces[reply.piece][1]} from ${reply.from} onto ${reply.to}, where ${take.san} captures it without an immediate recapture.`,
          reply.from,
          reply.to,
        ),
      );
    if (
      take.captured &&
      take.to !== reply.to &&
      !take.isEnPassant() &&
      before.board.get(take.to)?.color === enemy
    ) {
      const from = reply.from,
        target = take.to;
      if (
        after[enemy].rays[target].length === 1 &&
        after[enemy].rays[target][0] === from &&
        !branch.isAttacked(target, enemy) &&
        !blackMoves.some((s) => s.includes("x") && location(s) === target)
      ) {
        const overloaded =
          before[enemy].rays[target].length === 1 &&
          before[enemy].rays[target][0] === from &&
          before[enemy].rays[m.to].length === 1 &&
          before[enemy].rays[m.to][0] === from &&
          before[c].rays[target].length;
        out.push(
          idea(
            overloaded ? "overload" : "deflection",
            `Al responder ${es(reply.san)}, ${pieces[reply.piece][0]} deja de cubrir ${target}. En esta variante, ${es(take.san)} aprovecha la desviación.`,
            `After ${reply.san}, ${pieces[reply.piece][1]} stops guarding ${target}. In this variation, ${take.san} exploits the deflection.`,
            from,
            target,
          ),
        );
      }
    }
  }
  if (
    m.captured &&
    take.captured &&
    take.to !== m.to &&
    before[enemy].rays[take.to].length === 1 &&
    before[enemy].rays[take.to][0] === f.capturedAt &&
    !after[enemy].rays[take.to].length &&
    !branch.isAttacked(take.to, enemy)
  )
    out.push(
      idea(
        "remove-defender",
        `La captura en ${f.capturedAt} elimina la única pieza que cubría ${take.to}. Tras ${es(reply.san)}, ${es(take.san)} aprovecha esa pérdida de apoyo.`,
        `Taking on ${f.capturedAt} removes the sole piece covering ${take.to}. After ${reply.san}, ${take.san} exploits that loss of support.`,
        m.to,
        take.to,
      ),
    );
  return out;
}

export function tactical(a: Analysis) {
  const { m, f, before, after, c, enemy } = a;
  const { to, from } = m;
  const king = after[enemy].king;
  const result: Idea[] = [];
  const foe = after[enemy];
  const [checker, second] = f.checkers;
  if (f.mate) {
    const guard = after[c].rays[to][0];
    const close = foe.rays[to].includes(king);
    if (close && guard && checker === to) {
      const name = pieces[kindAt(after.board, guard)];
      result.push(
        idea(
          "supported-mate",
          `Es mate. Desde ${guard}, ${name[0]} protege ${to}, así que el rey de ${king} no puede capturar allí.`,
          `Checkmate. From ${guard}, ${name[1]} protects ${to}, so the king on ${king} cannot capture there.`,
          guard,
          to,
          king,
        ),
      );
    } else if (
      advance(king, enemy) === 1 &&
      checker[1] === king[1] &&
      "rq".includes(kindAt(after.board, checker))
    ) {
      result.push(
        idea(
          "back-rank",
          `El jaque desde ${checker} es mate en la última fila. El rey de ${king} carece de salida y nadie puede tapar la línea ni eliminar el jaque.`,
          `The check from ${checker} is back-rank mate. The king on ${king} has no escape and no move blocks or removes the check.`,
          checker,
          king,
        ),
      );
    } else
      result.push(
        idea(
          "mate",
          `El jaque desde ${checker} es mate. Ninguna jugada legal puede salvar al rey de ${king}.`,
          `The check from ${checker} mates the king on ${king}. No legal move answers the check.`,
          king,
          checker,
        ),
      );
  } else if (f.stalemate)
    result.push(
      idea(
        "stalemate",
        `El rey de ${king} no está en jaque, pero su bando se queda sin jugadas legales. Es ahogado.`,
        `The king on ${king} is not in check but its side has no legal move. This is stalemate.`,
        king,
      ),
    );
  else if (second)
    result.push(
      idea(
        "double-check",
        `El rey de ${king} recibe jaque doble desde ${checker} y ${second}. Solo un movimiento del rey puede librarlo de ambos.`,
        `The king on ${king} is in double check from ${checker} and ${second}. Only a king move can answer both.`,
        king,
        checker,
        second,
      ),
    );
  else if (checker) {
    const discover = checker !== to && before.board.get(checker)?.color === c;
    result.push(
      idea(
        discover ? "discovered-check" : "check",
        discover
          ? `Al despejar ${from}, ${pieces[kindAt(after.board, checker)][0]} de ${checker} da jaque al rey de ${king}.`
          : `El jaque desde ${checker} obliga a responder a la amenaza sobre el rey de ${king}.`,
        discover
          ? `Clearing ${from} uncovers a check by ${pieces[kindAt(after.board, checker)][1]} on ${checker} against the king on ${king}.`
          : `The check from ${checker} forces a reply to the attack on the king on ${king}.`,
        checker,
        king,
      ),
    );
  }
  const miss = f.matingAlternatives[0],
    punishment = f.matingReplies[0];
  if (miss && !f.mate)
    result.unshift(
      idea(
        "missed-mate",
        `Antes de ${es(m.san)} había mate en una con ${es(miss)}. Vuelve a la posición anterior y cuenta las salidas del rey.`,
        `Before ${m.san} there was mate in one with ${miss}. Return to the previous position and count the king’s escapes.`,
        from,
        king,
      ),
    );
  if (punishment)
    result.unshift(
      idea(
        "mate-allowed",
        f.forced
          ? `La respuesta ${es(m.san)} es forzada. Sigue mate en una con ${es(punishment)}.`
          : `${es(m.san)} permite ${es(punishment)}, mate en una contra el rey de ${after[c].king}.`,
        f.forced
          ? `${m.san} is forced. ${punishment} then gives mate in one.`
          : `${m.san} allows ${punishment}, mate in one against the king on ${after[c].king}.`,
        after[c].king,
      ),
    );
  if (f.inCheck) {
    const k = before[c].king;
    result.push(
      idea(
        "escape-check",
        m.piece === "k"
          ? `El rey sale del jaque de ${from} a ${to}.`
          : m.captured
            ? `La captura en ${f.capturedAt} resuelve el jaque sobre ${k}.`
            : `La pieza se interpone en ${to} para cortar el jaque sobre ${k}.`,
        m.piece === "k"
          ? `The king escapes check by moving from ${from} to ${to}.`
          : m.captured
            ? `Capturing on ${f.capturedAt} answers the check on ${k}.`
            : `The piece blocks on ${to} to stop the check on ${k}.`,
        k,
        to,
      ),
    );
  }
  if (f.pinnedBy.length) {
    const p = f.pinnedBy[0];
    result.push(
      idea(
        "absolute-pin",
        `En ${to}, la pieza queda clavada al rey de ${after[c].king} por ${pieces[kindAt(after.board, p)][0]} de ${p}. No cuentes con capturas que abandonen esa línea.`,
        `On ${to} the piece is pinned to the king on ${after[c].king} by ${pieces[kindAt(after.board, p)][1]} on ${p}. Do not count on captures that leave this line.`,
        p,
        to,
        after[c].king,
      ),
    );
  }
  if (!f.pinnedBy.length) {
    const fork = f.attacked.filter((s) => after.board.get(s)?.type !== "p");
    if (fork.length >= 2 && m.piece !== "k")
      result.push(
        idea(
          m.piece === "n" ? "fork" : "double-attack",
          `Desde ${to}, ${pieces[m.promotion ?? m.piece][0]} apunta a ${fork[0]} y ${fork[1]}. Calcula la mejor defensa antes de dar por ganada una pieza.`,
          `From ${to}, ${pieces[m.promotion ?? m.piece][1]} targets ${fork[0]} and ${fork[1]}. Calculate the best defense before counting a material gain.`,
          to,
          fork[0],
          fork[1],
        ),
      );
    for (const { kind, near, far } of f.rays) {
      result.push(
        idea(
          kind,
          kind === "pin"
            ? `La línea ${to}–${near}–${far} crea una clavada. Si la pieza de ${near} abandona la línea, deja al descubierto ${far}.`
            : `En la línea ${to}–${near}–${far}, la pieza de ${near} vale más que la de ${far}. Si se aparta, examina la enfilada.`,
          kind === "pin"
            ? `The ${to}–${near}–${far} line creates a pin. If the piece on ${near} leaves the line, it exposes ${far}.`
            : `Along ${to}–${near}–${far} the more valuable piece on ${near} shields ${far}. If it steps aside, examine the skewer.`,
          to,
          near,
          far,
        ),
      );
    }
  }
  const discover = f.opened.find((ray) => ray.to !== king);
  if (discover)
    result.push(
      idea(
        "discovery",
        `Al dejar ${from}, se abre la línea de ${discover.from} hacia ${discover.to}. Comprueba la defensa de ese segundo frente.`,
        `Leaving ${from} opens the line from ${discover.from} to ${discover.to}. Check how that second front is defended.`,
        discover.from,
        discover.to,
      ),
    );
  for (const target of foe.defended) {
    if (!after[c].rays[target].length || !foe.rays[to].length) continue;
    const line = before[enemy].rays[target].find(
      (s) =>
        foe.rays[to].includes(s) &&
        "rbq".includes(after.board.get(s)?.type ?? "") &&
        !foe.rays[target].includes(s),
    );
    if (line) {
      result.push(
        idea(
          "interference",
          `Al ocupar ${to}, se corta el apoyo de ${line} a ${target}. Queda al menos otra pieza que cubre ${target}.`,
          `Occupying ${to} cuts the support from ${line} to ${target}. At least one other piece still covers ${target}.`,
          line,
          to,
          target,
        ),
      );
      break;
    }
  }
  const loose = after[c].units.find(
    (p) =>
      p.type !== "k" &&
      p.type !== "p" &&
      foe.rays[p.square].length &&
      !after[c].rays[p.square].length &&
      after.captures.some((s) => location(s) === p.square),
  );
  if (loose) {
    const take = after.captures.find((s) => location(s) === loose.square);
    if (!take) throw Error("Missing capture evidence");
    result.push(
      idea(
        "hanging",
        `En ${loose.square} queda una pieza sin apoyo. ${es(take)} es una captura legal. Antes de valorar el cambio, busca un contraataque.`,
        `The piece on ${loose.square} is undefended. ${take} is a legal capture. Look for counterplay before judging the trade.`,
        loose.square,
      ),
    );
  }
  if (a.path.length >= 2) result.push(...follow(a));
  return result;
}
