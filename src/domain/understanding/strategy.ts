import type { Square } from "chess.js";
import { type Analysis, advance, kindAt, center, changed, file, rank, parity, step } from "./facts";
import { type Idea, idea, es, pieces } from "./tactics";

export function strategic(a: Analysis) {
  const { m, c, f, before, after, enemy } = a;
  const { to, from } = m;
  const us = after[c],
    foe = after[enemy];
  const own = us.shape,
    other = foe.shape;
  const pawn = (s: Square) => after.board.get(s)?.type === "p";
  const result: Idea[] = [];
  const piece = pieces[m.promotion ?? m.piece];
  const pressure = foe.rays[to];
  const castle = m.isKingsideCastle() || m.isQueensideCastle();
  const next = f.recaptures[0];
  if (m.promotion)
    result.push(
      idea(
        "promotion",
        `La coronación cambia el peón por una pieza nueva en ${to}. Ahora cuenta las casillas que domina ${piece[0]}.`,
        `Promotion turns the pawn into a new piece on ${to}. Count the squares now covered by ${piece[1]}.`,
        to,
      ),
    );
  if (castle) {
    const rook = (m.isKingsideCastle() ? "f" : "d") + to[1];
    result.push(
      idea(
        "castling",
        `El enroque lleva el rey a ${to} y la torre a ${rook}. ` +
          (own.shelter.length
            ? `El escudo inmediato se apoya en ${own.shelter.join(", ")}.`
            : "No hay peones justo delante del rey."),
        `Castling puts the king on ${to} and the rook on ${rook}. ` +
          (own.shelter.length
            ? `The immediate pawn shield covers ${own.shelter.join(", ")}.`
            : "There are no pawns directly in front of the king."),
        to,
        ...own.shelter,
      ),
    );
    const opposite = (file(to) <= 2 && file(foe.king) >= 5) || (file(to) >= 5 && file(foe.king) <= 2);
    if (opposite)
      result.push(
        idea(
          "opposite-wings",
          `Los reyes quedan en flancos opuestos, ${to} y ${foe.king}. Compara quién puede abrir antes una columna contra el rey contrario.`,
          `The kings on ${to} and ${foe.king} are on opposite wings. Compare who can open a file against the other king first.`,
          to,
          foe.king,
        ),
      );
  }
  if (m.captured) {
    const word = pieces[m.captured];
    const landing = m.isEnPassant()
      ? `La captura al paso retira el peón de ${f.capturedAt} y deja el peón que captura en ${to}.`
      : `Desde ${from} se captura ${word[0]} de ${to}.`;
    const english = m.isEnPassant()
      ? `The en passant capture removes the pawn on ${f.capturedAt} and lands on ${to}.`
      : `The move from ${from} takes ${word[1]} on ${to}.`;
    result.push(
      idea(
        m.isEnPassant() ? "en-passant" : "exchange",
        landing +
          " " +
          (next ? `El rival puede contestar con ${es(next)}.` : `No hay recaptura legal inmediata en ${to}.`),
        english +
          " " +
          (next ? `The opponent can reply with ${next}.` : `There is no immediate legal recapture on ${to}.`),
        from,
        to,
      ),
    );
  }
  if (m.piece === "p" && !m.promotion) {
    const contact = f.attacked.find(pawn);
    if (contact)
      result.push(
        idea(
          "pawn-break",
          `El peón de ${to} entra en contacto con el de ${contact}. Si se cambian, observa qué columna queda libre para las torres.`,
          `The pawn on ${to} comes into contact with the pawn on ${contact}. If they trade, look for the file that opens for the rooks.`,
          to,
          contact,
        ),
      );
    if (own.connected.includes(to))
      result.push(
        idea(
          "connected-passers",
          `El peón de ${to} es un pasado conectado. Avanzar los dos peones por turnos puede impedir que una sola pieza los bloquee.`,
          `The pawn on ${to} is a connected passer. Alternating the advances may prevent a single piece from blocking both pawns.`,
          to,
        ),
      );
    else if (own.passed.includes(to))
      result.push(
        idea(
          "passed-pawn",
          `El peón de ${to} ya no tiene peones enemigos por delante en su columna ni en las vecinas. Busca qué pieza podría bloquearlo.`,
          `The pawn on ${to} has no opposing pawn ahead on its file or either neighboring file. Look for a piece that could blockade it.`,
          to,
        ),
      );
    const doubled = own.doubled.find((s) => s !== to && file(to) === file(s));
    if (doubled)
      result.push(
        idea(
          "doubled",
          `Los peones de ${to} y ${doubled} están doblados. El de atrás necesita una captura o que se mueva el de delante para pasar.`,
          `The pawns on ${to} and ${doubled} are doubled. The rear pawn needs a capture or a move by the front pawn to pass it.`,
          to,
          doubled,
        ),
      );
    const chain = f.defended.find(pawn);
    if (chain)
      result.push(
        idea(
          "pawn-chain",
          `El peón de ${to} forma una cadena con el de ${chain}. Si atacan su base en ${to}, comprueba quién seguirá protegiendo ${chain}.`,
          `The pawn on ${to} forms a chain with the pawn on ${chain}. If the base on ${to} comes under attack, check who will still guard ${chain}.`,
          to,
          chain,
        ),
      );
    const pair = own.pawns.find((s) => rank(s) === rank(to) && Math.abs(file(s) - file(to)) === 1);
    if (
      pair &&
      advance(to, c) >= 4 &&
      !own.pawns.some(
        (s) =>
          s !== to &&
          s !== pair &&
          Math.min(Math.abs(file(s) - file(to)), Math.abs(file(s) - file(pair))) <= 1,
      )
    )
      result.push(
        idea(
          "hanging-pawns",
          `Los peones de ${pair} y ${to} avanzan sin peones vecinos que los sostengan. Empujar uno puede dejar al otro como blanco de ataque.`,
          `The pawns on ${pair} and ${to} have no neighboring pawns to support them. Advancing one may leave the other exposed.`,
          to,
          pair,
        ),
      );
    if (advance(to, c) >= 4 && f.now.length)
      result.push(
        idea(
          "space",
          `Desde ${to} el peón vigila ${f.now.join(", ")} en terreno rival. Busca una pieza que pueda aprovechar ese espacio.`,
          `From ${to} the pawn covers ${f.now.join(", ")} on the opponent’s side. Look for a piece that can use this space.`,
          to,
          ...f.now,
        ),
      );
    if (advance(to, c) <= 4) {
      const wing = file(to) < 3 ? 0 : file(to) > 4 ? 1 : -1;
      if (wing >= 0 && own.majority[wing] > 0)
        result.push(
          idea(
            "majority",
            `En las columnas ${wing === 0 ? "a–c" : "f–h"}, este bando tiene más peones. Compara avanzar ${to} con mover primero el rey hacia ellos.`,
            `On files ${wing === 0 ? "a–c" : "f–h"} this side has more pawns. Compare advancing the pawn on ${to} with bringing the king closer first.`,
            to,
          ),
        );
    }
  }
  const pinned = f.pinnedBy.length > 0;
  const target = f.attacked.find((s) => s !== foe.king && !f.was.includes(s));
  if (
    target &&
    !pinned &&
    m.piece !== "k" &&
    (!m.captured || !pawn(target)) &&
    !(pawn(target) && m.piece === "p")
  ) {
    const hit = pieces[kindAt(after.board, target)];
    const defenders = foe.rays[target];
    const focus = defenders.length
      ? `Desde ${defenders.join(", ")} se cubre esa casilla.`
      : `Ninguna pieza rival protege ${target} ahora.`;
    const english = defenders.length
      ? `That square is covered from ${defenders.join(", ")}.`
      : `No enemy piece currently defends ${target}.`;
    result.unshift(
      idea(
        "tempo",
        `Desde ${to}, ${piece[0]} apunta ${hit[0].replace(/^el /, "al ").replace(/^la /, "a la ")} de ${target}. ${focus}`,
        `From ${to}, ${piece[1]} targets ${hit[1]} on ${target}. ${english}`,
        to,
        target,
      ),
    );
    if (!pawn(target) && !f.check && !f.stalemate && !after.board.moves({ square: target }).length)
      result.push(
        idea(
          "trapped-risk",
          `La pieza de ${target} no dispone de una jugada legal propia. Busca si se puede defender o liberar con otra pieza.`,
          `The piece on ${target} has no legal move of its own. Look for another piece that could defend or free it.`,
          target,
        ),
      );
  }
  const support = f.defended.find((s) => foe.rays[s].length && s !== us.king && !f.was.includes(s));
  if (support && !pinned)
    result.push(
      idea(
        "coordination",
        `Desde ${to}, ${piece[0]} cubre ${support}, que recibe presión desde ${foe.rays[support][0]}. Comprueba las recapturas antes de cambiar.`,
        `From ${to}, ${piece[1]} covers ${support} under pressure from ${foe.rays[support][0]}. Check for legal recaptures before trading.`,
        to,
        support,
      ),
    );
  if (before[enemy].rays[from].length && !pressure.length && m.piece !== "k")
    result.push(
      idea(
        "prophylaxis",
        `En ${from} había presión desde ${before[enemy].rays[from][0]}. Ninguna pieza rival cubre ${to} ahora.`,
        `On ${from} there was pressure from ${before[enemy].rays[from][0]}. No opposing piece covers ${to} now.`,
        from,
        to,
      ),
    );
  const central = f.gained.filter((s) => center.includes(s));
  const disputed = central.find((s) => foe.rays[s].length);
  const rival = disputed ? foe.rays[disputed][0] : undefined;
  if (disputed && rival && !pinned)
    result.push(
      idea(
        "center",
        `Desde ${to}, ${piece[0]} disputa ${disputed} con ${pieces[kindAt(after.board, rival)][0]} de ${rival}. ¿Qué pasa si una de las dos piezas se aparta?`,
        `From ${to}, ${piece[1]} contests ${disputed} with ${pieces[kindAt(after.board, rival)][1]} on ${rival}. What changes if either piece moves?`,
        to,
        disputed,
        rival,
      ),
    );
  else if (central.length && !pinned)
    result.push(
      idea(
        "center",
        `Al pasar de ${from} a ${to}, ${piece[0]} empieza a cubrir ${central.join(", ")}. Revisa cómo afecta eso a los avances centrales.`,
        `Moving from ${from} to ${to} brings ${central.join(", ")} into range of ${piece[1]}. Check how that affects central pawn pushes.`,
        to,
        ...central,
      ),
    );
  if ("bn".includes(m.piece) && advance(from, c) === 1 && advance(to, c) > 1)
    result.push(
      idea(
        "development",
        `Al despejar ${from}, ${piece[0]} entra en juego en ${to}. ` +
          (us.developed.length > foe.developed.length
            ? "Este bando tiene más piezas menores fuera de su primera fila."
            : "Revisa qué pieza sigue esperando una salida."),
        `Leaving ${from} brings ${piece[1]} into play on ${to}. ` +
          (us.developed.length > foe.developed.length
            ? "This side has more minor pieces off the back rank."
            : "Look for the next piece that needs a route out."),
        from,
        to,
      ),
    );
  if (
    "nb".includes(m.piece) &&
    advance(to, c) > 4 &&
    us.rays[to].some(pawn) &&
    !other.pawns.some((s) => Math.abs(file(s) - file(to)) === 1 && advance(s, c) > advance(to, c))
  )
    result.push(
      idea(
        "outpost",
        `En ${to} hay apoyo de peón y ningún peón rival de una columna vecina puede avanzar para expulsar la pieza. Queda por calcular si conviene cambiarla.`,
        `On ${to} there is pawn support and no enemy pawn on an adjacent file can advance to chase the piece. Check whether trading it makes sense.`,
        to,
      ),
    );
  if (m.piece === "r" && !own.pawns.some((s) => file(s) === file(to))) {
    const semi = other.pawns.some((s) => file(s) === file(to));
    result.push(
      idea(
        semi ? "semi-open" : "open-file",
        `La torre de ${to} ocupa la columna ${to[0]} ${semi ? "semiabierta" : "abierta"}. Busca un punto de entrada antes de doblar torres.`,
        `The rook on ${to} occupies the ${semi ? "half-open" : "open"} ${to[0]}-file. Look for an entry square before doubling rooks.`,
        to,
      ),
    );
  }
  const isolated = changed(before[c].shape.isolated, own.isolated)[0];
  if (isolated)
    result.push(
      idea(
        isolated[0] === "d" ? "isolated-queen-pawn" : "isolated",
        `El peón de ${isolated} queda aislado. Necesita apoyo de piezas si quiere avanzar porque no hay peones propios en las columnas vecinas.`,
        `The pawn on ${isolated} is isolated. Advancing it may require piece support because there are no friendly pawns on adjacent files.`,
        isolated,
      ),
    );
  const weak = changed(before[c].shape.backwardRisk, own.backwardRisk)[0];
  if (weak)
    result.push(
      idea(
        "backward-risk",
        `El peón de ${weak} queda rezagado. Sus vecinos están más adelantados y un peón rival controla la casilla de avance.`,
        `The pawn on ${weak} risks falling behind. Its neighbors are further advanced and an enemy pawn controls its next square.`,
        weak,
      ),
    );
  const lost = changed(own.shelter, before[c].shape.shelter)[0];
  if (lost && m.piece === "p")
    result.push(
      idea(
        "shelter",
        `El peón que estaba en ${lost} deja el escudo inmediato del rey de ${us.king}. Revisa las diagonales antes de mover otro peón.`,
        `The pawn on ${lost} leaves the immediate shield of the king on ${us.king}. Recheck the diagonals before moving another pawn.`,
        lost,
        us.king,
      ),
    );
  if (
    m.captured === "b" &&
    before[enemy].bishops.length === 2 &&
    before[enemy].bishops.every((s, _, arr) => arr.some((t) => parity(t) !== parity(s)))
  )
    result.push(
      idea(
        "bishop-pair",
        `La captura en ${to} elimina la pareja de alfiles. El alfil restante solo alcanza casillas del color de ${foe.bishops[0]}.`,
        `The capture on ${to} removes the bishop pair. The remaining bishop can reach only squares of the same color as ${foe.bishops[0]}.`,
        to,
        foe.bishops[0],
      ),
    );
  if (m.piece === "b") {
    const fixed = own.pawns.filter((s) => {
      const next = step(s, 0, c === "w" ? 1 : -1);
      return parity(s) === parity(to) && !!next && !!after.board.get(next);
    });
    if (fixed.length >= 2)
      result.push(
        idea(
          "bishop-color",
          `Los peones bloqueados de ${fixed.join(", ")} pisan el color del alfil de ${to}. Mira si limitan su actividad o si el alfil ya salió de la cadena.`,
          `The blocked pawns on ${fixed.join(", ")} share the color of the bishop on ${to}. Check whether they restrict it or the bishop is outside the chain.`,
          to,
          ...fixed,
        ),
      );
    const ray = f.gained.find((s) => Math.abs(file(s) - file(to)) >= 3 && !after.board.get(s));
    if (ray)
      result.push(
        idea(
          "diagonal",
          `El alfil en ${to} tiene una diagonal despejada hasta ${ray}. ¿Qué pieza podría bloquearla?`,
          `The bishop on ${to} has a clear diagonal to ${ray}. Which piece might block it?`,
          to,
          ray,
        ),
      );
  }
  const safety = changed(f.before.enemyNearKing, f.result.enemyNearKing)[0];
  if (safety)
    result.push(
      idea(
        "king-exposure",
        `El rival cubre ahora ${safety}, al lado del rey en ${us.king}. Revisa si hay un jaque por esa zona.`,
        `The opponent now covers ${safety} next to the king on ${us.king}. Check for a possible check in that area.`,
        us.king,
        safety,
      ),
    );
  const response = after.legal.find((s) => s.startsWith("O-O"));
  if (response)
    result.push(
      idea(
        "castle-option",
        `El rival todavía puede enrocar con ${es(response)}. ¿Qué columna tendría disponible la torre después?`,
        `The opponent can still castle with ${response}. Which file could the rook use afterwards?`,
        foe.king,
      ),
    );
  const aid = f.defended.find((s) => s !== us.king);
  if (aid && !pinned)
    result.push(
      idea(
        "support",
        `En ${to}, ${piece[0]} cubre ${aid}. ¿Qué cambiaría si tuviera que irse de ${to}?`,
        `On ${to}, ${piece[1]} covers ${aid}. What would change if it had to leave ${to}?`,
        to,
        aid,
      ),
    );
  const left = f.exposed.find((s) => s !== to);
  if (left)
    result.push(
      idea(
        "weak-square",
        `Al mover de ${from} a ${to}, se pierde el último control sobre ${left}. Comprueba si el rival puede ocuparla.`,
        `Moving from ${from} to ${to} gives up the last control of ${left}. Check whether the opponent can occupy it.`,
        from,
        to,
        left,
      ),
    );
  const gain = f.gained[0];
  if (gain && !pinned)
    result.push(
      idea(
        "reach",
        `Desde ${to}, ${piece[0]} alcanza ${gain}, que no cubría desde ${from}.`,
        `From ${to}, ${piece[1]} reaches ${gain}, a square it did not cover from ${from}.`,
        to,
        gain,
      ),
    );
  result.push(
    idea(
      "activity",
      `Al ir de ${from} a ${to}, ${piece[0]} pasa de cubrir ${f.was.length} casillas a cubrir ${f.now.length}. Compara sus rutas antes y después.`,
      `Moving from ${from} to ${to} changes the range of ${piece[1]} from ${f.was.length} squares to ${f.now.length}. Compare its routes before and after.`,
      from,
      to,
    ),
  );
  return result;
}
