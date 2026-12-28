import { strategicNote } from "./position-comparisons";
import { motif } from "./catalog-patterns";
import { Chess, SQUARES, type Color, type Square, type PieceSymbol } from "chess.js";
import type { Exercise, Lang, Text } from "./courses";
import type { AtlasLine } from "./eco";

const piece: Record<PieceSymbol, Text> = {
  p: { en: "pawn", es: "peón" },
  n: { en: "knight", es: "caballo" },
  b: { en: "bishop", es: "alfil" },
  r: { en: "rook", es: "torre" },
  q: { en: "queen", es: "dama" },
  k: { en: "king", es: "rey" },
};
const weight: Record<PieceSymbol, number> = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 10 };
const side = (color: Color, lang: Lang) =>
  lang === "es" ? (color === "w" ? "Blancas" : "Negras") : color === "w" ? "White" : "Black";
const opposite = (c: Color) => (c === "w" ? "b" : "w");
const human = (ply: number, san: string) => Math.floor(ply / 2) + 1 + (ply % 2 ? "…" : ".") + san;
const square = (move: string) => move.slice(2, 4) as Square;
const middle: Square[] = ["e4", "d4", "e5", "d5"];
const tr = (lang: Lang) => (en: string, es: string) => (lang === "es" ? es : en);
const center = (s: Square) => (middle.includes(s) ? 3 : s[0] === "d" || s[0] === "e" ? 1 : 0);
const memo = new Map<string, string>();

/** A move is described on its own board. Attack maps are geometric, including pinned pieces.
 * Only legal moves can be labelled as candidate continuations. */
function describe(fen: string, san: string, lang: Lang, elo: number) {
  const t = tr(lang);
  const key = fen + " " + san + " " + lang + (elo < 900 ? "b" : elo >= 1550 ? "a" : "m");
  const cached = memo.get(key);
  if (cached) return cached;
  const b = new Chess(fen);
  const m = b.move(san, { strict: true });
  const { from, to, color } = m;
  const role = piece[m.promotion ?? m.piece][lang];
  const withArticle = (noun: string) => (noun === "torre" || noun === "dama" ? "la " : "el ") + noun;
  const subject = withArticle(role).replace(/^./, (s) => s.toUpperCase());
  const target = (sq: Square) => b.get(sq);
  const priority = (sq: Square) => {
    const p = target(sq);
    return (p ? weight[p.type] : 0) + center(sq);
  };
  const attacked = SQUARES.filter((sq) => b.attackers(sq, color).includes(to)).sort(
    (a, c) => priority(c) - priority(a),
  );
  const hits = attacked.filter((sq) => target(sq)?.color === opposite(color));
  const defended = attacked.filter((sq) => target(sq)?.color === color && target(sq)?.type !== "k");
  const active = attacked.filter((sq) => !target(sq));
  const owner = (sq: Square) => piece[target(sq)?.type ?? "p"][lang];
  const points = active.slice(0, 2).join(t(" and ", " y "));
  const front = from[1] === (color === "w" ? "1" : "8");
  const notes: string[] = [];
  const checking = m.san.endsWith("+");
  if (m.san.endsWith("#"))
    notes.push(
      t(
        `Checkmate on ${to}. The king has no legal escape.`,
        `Mate en ${to}. El rey no tiene una salida legal.`,
      ),
    );
  else if (m.isKingsideCastle() || m.isQueensideCastle()) {
    const rook = (m.isKingsideCastle() ? "f" : "d") + to[1];
    notes.push(
      t(
        `Castling places the king on ${to} and the rook on ${rook}.`,
        `El enroque lleva el rey a ${to} y la torre a ${rook}.`,
      ),
    );
  } else {
    if (checking) {
      const responses = b.moves();
      notes.push(
        responses.length === 1
          ? t(`This check forces ${responses[0]}.`, `El jaque obliga a jugar ${responses[0]}.`)
          : t(
              `The check leaves ${responses.length} legal replies.`,
              `El jaque deja ${responses.length} respuestas legales.`,
            ),
      );
    }
    if (m.captured) {
      const victim = piece[m.captured][lang];
      const dest = m.isEnPassant() ? to[0] + from[1] : to;
      const recapture = b.moves({ verbose: true }).find((next) => next.to === to && next.captured);
      notes.push(
        t(
          `The ${role} takes the ${victim} on ${dest}.`,
          `${subject} captura ${withArticle(victim)} de ${dest}.`,
        ),
      );
      if (recapture)
        notes.push(t(`Calculate the recapture ${recapture.san}.`, `Calcula la recaptura ${recapture.san}.`));
    }
    if (hits.length >= 2 && !hits.some((s) => owner(s) === piece.k[lang]))
      notes.push(
        t(
          `From ${to} the ${role} attacks both ${hits[0]} and ${hits[1]}.`,
          `Desde ${to} se atacan a la vez ${hits[0]} y ${hits[1]}.`,
        ),
      );
    else if (hits.length && target(hits[0])?.type !== "k") {
      notes.push(
        t(
          `From ${to} the ${role} attacks the ${owner(hits[0])} on ${hits[0]}.`,
          `${subject} de ${to} ataca ${withArticle(owner(hits[0]))} de ${hits[0]}.`,
        ),
      );
    } else if (
      from === "e2" &&
      to === "e4" &&
      target("f1")?.type === "b" &&
      !target("e3") &&
      attacked.includes("d5")
    )
      notes.push(
        t(
          "The pawn controls d5 and opens the diagonal of the f1 bishop.",
          "El peón controla d5 y libera la diagonal del alfil de f1.",
        ),
      );
    else if (from === "c7" && to === "c5" && attacked.includes("d4"))
      notes.push(
        t(
          "The c-pawn challenges d4 from the wing. A trade there could free the c-file.",
          "El peón lateral disputa d4. Un cambio allí podría despejar la columna c.",
        ),
      );
    else if (defended[0] && (center(defended[0]) > 0 || b.isAttacked(defended[0], opposite(color))))
      notes.push(
        t(
          `The ${role} on ${to} backs up the ${owner(defended[0])} on ${defended[0]}.`,
          `${subject} de ${to} protege ${withArticle(owner(defended[0]))} de ${defended[0]}.`,
        ),
      );
    if (front && (m.piece === "n" || m.piece === "b") && !m.captured)
      notes.push(
        t(
          `The ${role} leaves ${from} to develop on ${to}.`,
          `${subject} sale de ${from} y se desarrolla en ${to}.`,
        ),
      );
    if (m.piece === "p" && !m.captured) {
      const rank = color === "w" ? "1" : "8";
      const bishop = (({ b: "c", d: "c", e: "f", g: "f" } as Record<string, string>)[from[0]] +
        rank) as Square;
      if (
        from[1] === (color === "w" ? "2" : "7") &&
        bishop.length === 2 &&
        target(bishop)?.color === color &&
        target(bishop)?.type === "b" &&
        !notes.length
      )
        notes.push(
          t(
            `Vacating ${from} gives the bishop on ${bishop} a diagonal.`,
            `Al vaciar ${from}, se abre una diagonal para el alfil de ${bishop}.`,
          ),
        );
      if (!notes.length && middle.includes(to))
        notes.push(t(`The pawn claims ${to} in the center.`, `El peón ocupa ${to} en el centro.`));
    }
    if (points)
      notes.push(t(`From ${to} the ${role} covers ${points}.`, `${subject} controla ${points} desde ${to}.`));
    if (!notes.length && defended[0])
      notes.push(t(`The ${role} on ${to} guards ${defended[0]}.`, `Desde ${to} se protege ${defended[0]}.`));
    if (!notes.length)
      notes.push(
        t(
          `The ${role} leaves ${from} available and occupies ${to}.`,
          `La pieza libera ${from} y ocupa ${to}.`,
        ),
      );
    const pressure = b.attackers(to, opposite(color));
    if (pressure.length)
      notes.push(
        t(
          `Watch the pressure from ${pressure.join(", ")} on ${to}.`,
          `Vigila la presión desde ${pressure.join(", ")} sobre ${to}.`,
        ),
      );
    else if (defended.length)
      notes.push(
        t(
          `Trace the support from ${to} to ${defended[0]}.`,
          `Sigue la protección desde ${to} hasta ${defended[0]}.`,
        ),
      );
  }
  const strategic = motif(b, m.lan, lang);
  if (strategic) notes.unshift(strategic);
  const result = notes.slice(0, elo < 900 ? 1 : elo >= 1550 ? 3 : 2).join(" ");
  if (memo.size >= 20000) memo.clear();
  memo.set(key, result);
  return result;
}

function display(n: number) {
  return Math.abs(n) > 29000
    ? (n < 0 ? "−" : "+") + "M" + (30000 - Math.abs(n))
    : (n > 0 ? "+" : "") + (n / 100).toFixed(2);
}
function warning(line: AtlasLine, i: number, lang: Lang) {
  const correction = line.warnings[i];
  if (!correction) return "";
  const [best, high, low] = correction;
  const previous = human(i, line.moves[i]);
  const t = tr(lang);
  const reply = line.recommendations[i + 1]?.[1];
  const effect = reply?.endsWith("#")
    ? t(` allows ${reply}`, ` permite ${reply}`)
    : t(" loses ground", " empeora la posición");
  return (
    t(`${previous}${effect}. Try ${best} instead.`, `${previous}${effect}. Prueba ${best} en su lugar.`) +
    " " +
    t(
      `Stockfish depth ${line.verify}, scores for the mover`,
      `Stockfish a profundidad ${line.verify}, para quien mueve`,
    ) +
    " · " +
    display(low) +
    " → " +
    display(high) +
    "."
  );
}

/** Explain a source move without assuming historical play was sound. */
export function teach(line: AtlasLine, ply: number, lang: Lang, elo = 1200): string {
  const move = line.moves[ply],
    fen = line.fens[ply];
  if (!move || !fen) throw RangeError("Ply outside opening");
  const caution = warning(line, ply, lang);
  const info = strategicNote(fen, move)?.breakIdea[lang] ?? describe(fen, move, lang, elo);
  return caution ? caution + " " + info : info;
}

function puzzlePlies(line: AtlasLine, plies: number[], elo: number) {
  if (!plies.length) return [];
  const trap = /\btrap\b/i.test(line.name);
  const priority = (ply: number) =>
    line.warnings[ply]
      ? 8
      : trap && ply === plies.at(-1)
        ? 7
        : line.moves[ply].endsWith("#")
          ? 7
          : line.warnings[ply - 1]
            ? 6
            : line.moves[ply].endsWith("+")
              ? 5
              : ply === plies.at(-1)
                ? 4
                : line.moves[ply].includes("x")
                  ? 3
                  : line.alternatives[ply]
                    ? 2
                    : 1;
  const selected = plies.reduce((last, p) => (priority(p) >= priority(last) ? p : last));
  const n = elo < 900 ? 1 : elo >= 1550 ? 3 : 2;
  const end = plies.indexOf(selected) + 1;
  return plies.slice(Math.max(0, end - n), end);
}

function challenge(line: AtlasLine, i: number, lang: Lang) {
  const t = tr(lang);
  if (line.warnings[i]) return t("Avoid the historical error", "Evita el error histórico");
  if (line.moves[i].endsWith("#")) return t("Mate in one", "Mate en una");
  if (line.warnings[i - 1]) return t("Exploit the last mistake", "Aprovecha el último error");
  if (line.moves[i].endsWith("+")) return t("Find the forcing check", "Busca el jaque de la línea");
  if (line.moves[i].includes("x"))
    return t("Which exchange fits this line?", "¿Qué captura sigue esta línea?");
  if (line.alternatives[i]) return t("Recognize the branch", "Reconoce la variante");
  return t("Complete this move order", "Completa el orden de jugadas");
}

export function lesson(
  line: AtlasLine,
  color: Color,
  mode: "guided" | "recall" | "puzzle",
  elo = 1200,
): Exercise[] {
  const turns = line.moves.flatMap((_, i) => (i % 2 === (color === "w" ? 0 : 1) ? [i] : []));
  const chosen = mode === "puzzle" ? puzzlePlies(line, turns, elo) : turns;
  return chosen.map((i) => {
    const source = line.moves[i];
    const move = line.warnings[i]?.[0] ?? source;
    const fen = line.fens[i];
    const solutions =
      mode === "puzzle" && move.endsWith("#")
        ? new Chess(fen).moves().filter((m) => m.endsWith("#"))
        : [move];
    const hint = (lang: Lang) =>
      move === source
        ? teach(line, i, lang, elo)
        : warning(line, i, lang) + " " + describe(fen, move, lang, elo);
    const correction = move !== source;
    const title = (lang: Lang) => {
      const name = lang === "es" ? line.nameEs : line.name;
      // Some literal labels contain the very SAN to find. Never echo them in a blind task.
      return mode !== "guided" && /\b(?:[KQBNR]?[a-h1-8]?x?[a-h][1-8]|O-O(?:-O)?)\b/.test(name)
        ? line.eco
        : name;
    };
    return {
      fen,
      solutions,
      kind: "opening",
      objective: mode === "puzzle" ? "decision" : "exact",
      correction,
      title: { en: title("en"), es: title("es") },
      detail:
        mode === "puzzle" || correction
          ? { en: challenge(line, i, "en"), es: challenge(line, i, "es") }
          : { en: line.eco, es: line.eco },
      hint: { en: hint("en"), es: hint("es") },
      last: line.uci[i - 1],
      line: "eco-" + line.id,
      ply: i,
    };
  });
}

function pawns(board: Chess, color: Color, lang: Lang) {
  const t = tr(lang);
  const pawns = board.findPiece({ type: "p", color });
  const advanced = pawns
    .filter((s) => s[1] !== (color === "w" ? "2" : "7"))
    .sort((a, b) => center(b) - center(a));
  const chain = advanced.find((sq) => board.attackers(sq, color).some((s) => board.get(s)?.type === "p"));
  if (chain) {
    const base = board.attackers(chain, color).find((s) => board.get(s)?.type === "p");
    return t(`pawn chain ${base}–${chain}`, `cadena de peones ${base}–${chain}`);
  }
  const doubled = pawns.find((s) => pawns.some((r) => s !== r && s[0] === r[0]));
  if (doubled)
    return t("doubled pawns on the " + doubled[0] + "-file", "peones doblados en la columna " + doubled[0]);
  const isolated = advanced.find((sq) =>
    pawns.every((s) => Math.abs(s.charCodeAt(0) - sq.charCodeAt(0)) !== 1),
  );
  if (isolated) return t("isolated pawn on " + isolated, "peón aislado en " + isolated);
  if (advanced.length) return t("advanced pawns on ", "avances en ") + advanced.join(", ");
  return pawns.length === 8
    ? t("intact pawn rank", "fila de peones intacta")
    : t("remaining pawns on ", "peones restantes en ") + pawns.join(", ");
}

const home = (board: Chess, color: Color) =>
  ["n", "b"].flatMap((type) =>
    board.findPiece({ type: type as PieceSymbol, color }).filter((s) => s[1] === (color === "w" ? "1" : "8")),
  );
function deployment(board: Chess, color: Color, lang: Lang) {
  const t = tr(lang);
  const waiting = home(board, color);
  const away = ["n", "b"].flatMap((type) =>
    board.findPiece({ type: type as PieceSymbol, color }).filter((s) => !waiting.includes(s)),
  );
  if (away.length) return t("minor pieces on ", "piezas menores en ") + away.join(", ");
  return waiting.length
    ? t("minor pieces still on ", "piezas menores aún en ") + waiting.join(", ")
    : t("both bishops and knights have gone", "ya sin alfiles ni caballos");
}

export function overview(line: AtlasLine, lang: Lang, elo = 1200) {
  const t = tr(lang);
  const n = line.moves.length;
  const i = n - 1;
  const finalMove = human(i, line.moves[i]);
  const end = new Chess(line.fen);
  const toMove = end.turn();
  const mover = opposite(toMove);
  const [score, candidate] = line.recommendations[n] ?? [0, ""];
  const after = !!candidate ? describe(line.fen, candidate, lang, elo) : "";
  const mate = end.isCheckmate();
  const check = end.inCheck();
  const targets = (c: Color) =>
    SQUARES.filter((s) => {
      const p = end.get(s);
      return p?.color !== undefined && p.color !== c && p.type !== "k" && end.isAttacked(s, c);
    }).sort((a, b) => weight[end.get(b)?.type ?? "p"] - weight[end.get(a)?.type ?? "p"]);
  const own = targets(toMove);
  const risks = targets(mover);
  const endMoves = end.moves({ verbose: true });
  const captures = endMoves.filter((m) => m.captured);
  const checks = endMoves.filter((m) => /[+#]$/.test(m.san));
  const checking = checks
    .slice(0, 3)
    .map((m) => m.san)
    .join(", ");
  const strikes = captures
    .slice(0, 3)
    .map((m) => m.san)
    .join(", ");
  const branch = line.alternatives.findLastIndex(Boolean);
  const warningAt = line.warnings.findLastIndex(Boolean);
  const danger = warningAt < 0 ? "" : warning(line, warningAt, lang);
  const destination = square(line.uci[i]);
  const original = line.uci[i].slice(0, 2);
  const kings = ([toMove, mover] as const).map((c) => end.findPiece({ type: "k", color: c })[0]);
  const pressure = middle.filter((s) => end.isAttacked(s, toMove) && end.isAttacked(s, mover));
  const squares = [
    ...new Set([
      destination,
      ...pressure,
      ...risks,
      ...own,
      ...(mate || check ? kings : []),
      original,
      ...middle,
    ]),
  ].slice(0, 5);
  const threats = mate
    ? t(
        `${finalMove} ends the game. The king on ${kings[0]} has no legal escape.`,
        `${finalMove} termina la partida. El rey de ${kings[0]} no tiene salida legal.`,
      )
    : check
      ? t(
          `The king on ${kings[0]} is in check. Only ${endMoves.map((m) => m.san).join(", ")} can answer it.`,
          `El rey de ${kings[0]} está en jaque. Solo lo resuelven ${endMoves.map((m) => m.san).join(", ")}.`,
        )
      : risks.length
        ? t(
            `Watch the attack on ${risks[0]} by ${end.attackers(risks[0], mover).join(", ")}. Check for pins before counting captures.`,
            `Vigila la presión sobre ${risks[0]} desde ${end.attackers(risks[0], mover).join(", ")}. Comprueba las clavadas antes de contar capturas.`,
          )
        : t(
            `No direct attack on a ${side(toMove, lang)} unit yet. Check the routes to ${destination}.`,
            `Aún no hay ataque directo a las piezas de ${side(toMove, lang).toLowerCase()}. Examina las rutas a ${destination}.`,
          );
  const tactics = mate
    ? t(
        `Replay the last check ${finalMove} and trace the covered escape squares.`,
        `Repite el último jaque ${finalMove} y localiza las salidas cubiertas.`,
      )
    : checking || strikes
      ? [
          checking ? t("Legal checks include ", "Hay jaques como ") + checking + "." : "",
          strikes ? t("Calculate captures such as ", "Calcula capturas como ") + strikes + "." : "",
        ]
          .filter(Boolean)
          .join(" ")
      : t(
          `There are no legal checks or captures. Look for pressure around ${destination} before forcing exchanges.`,
          `No hay jaques ni capturas legales. Estudia la presión alrededor de ${destination} antes de forzar cambios.`,
        );
  const sequence = line.principal
    .slice(0, elo < 900 ? 1 : elo < 1550 ? 3 : 4)
    .map((san, ply) => human(n + ply, san))
    .join(" ");
  const response = mate
    ? t("There is no reply to checkmate.", "El mate no admite respuesta.")
    : candidate
      ? t(
          `Stockfish at depth ${line.screen} suggests ${sequence}.`,
          `Stockfish a profundidad ${line.screen} propone ${sequence}.`,
        )
      : t(
          "Compare the legal options on the board. No search is available.",
          "Compara las opciones legales en el tablero. No hay búsqueda disponible.",
        );
  const plan = (color: Color) => {
    if (mate)
      return color === mover
        ? t("Recreate the mating net with ", "Reconstruye la red de mate con ") + finalMove + "."
        : t("Go back to the decision before ", "Vuelve a la decisión anterior a ") + finalMove + ".";
    if (color === toMove && candidate) {
      const plan = square(endMoves.find((m) => m.san === candidate)?.lan ?? line.uci[i]);
      return t(`Examine ${candidate} at ${plan}. ${after}`, `Estudia ${candidate} en ${plan}. ${after}`);
    }
    if (candidate && line.principal[1]) {
      const b = new Chess(line.fen);
      b.move(candidate);
      const reply = line.principal[1];
      const plan = describe(b.fen(), reply, lang, elo);
      return t(
        `After ${candidate}, consider ${reply}. ${plan}`,
        `Si el rival juega ${candidate}, considera ${reply}. ${plan}`,
      );
    }
    if (own.length)
      return t(
        `Recount your defenders on ${own[0]} before advancing. ${side(toMove, lang)} attacks it from ${end.attackers(own[0], toMove).join(", ")}.`,
        `Cuenta las defensas de ${own[0]} antes de avanzar. ${side(toMove, lang)} atacan desde ${end.attackers(own[0], toMove).join(", ")}.`,
      );
    const back = home(end, color);
    if (back.length)
      return t(
        `Plan a route off the back rank from ${back.join(", ")}. Check how a reply on ${squares[1]} affects that route.`,
        `Busca una vía de desarrollo desde ${back.join(", ")}. Comprueba si la presión en ${squares[1]} altera esa ruta.`,
      );
    return t(
      `Compare doubling pressure on ${squares[1]} with protecting the king on ${kings[1]}.`,
      `Compara reforzar la presión en ${squares[1]} con proteger al rey de ${kings[1]}.`,
    );
  };
  const structure = (["w", "b"] as const)
    .map((c) => side(c, lang) + " · " + pawns(end, c, lang) + ".")
    .join(" ");
  const development = (["w", "b"] as const)
    .map((c) => side(c, lang) + " · " + deployment(end, c, lang) + ".")
    .join(" ");
  const mistakes =
    danger ||
    (mate
      ? t(
          `Find the last chance to prevent ${finalMove} rather than defending after it.`,
          `Identifica la última ocasión de prevenir ${finalMove} antes del mate.`,
        )
      : risks.length
        ? t(
            `Do not count ${risks[0]} as safe without checking its defenders (${end.attackers(risks[0], toMove).length}) against ${end.attackers(risks[0], mover).length} attackers.`,
            `No des por segura ${risks[0]} sin comprobar defensas (${end.attackers(risks[0], toMove).length}) y ataques (${end.attackers(risks[0], mover).length}).`,
          )
        : t(
            `Avoid treating ${destination} as a free target. Count how many pieces cover it (${end.attackers(destination, mover).length}) and test your own king's safety.`,
            `Evita suponer que ${destination} está libre de defensa. Cuenta las piezas que la cubren (${end.attackers(destination, mover).length}) y revisa la seguridad de tu rey.`,
          ));
  const alternative = branch >= 0 ? human(branch, line.alternatives[branch] ?? "") : "";
  const difference =
    branch < 0
      ? t(
          `This move order reaches ${finalMove} from ${original}.`,
          `Este orden llega a ${finalMove} desde ${original}.`,
        )
      : t(
          `The line branches at ${human(branch, line.moves[branch])}. Another recorded path uses ${alternative} instead.`,
          `La línea se separa con ${human(branch, line.moves[branch])}. Otro recorrido registrado elige ${alternative}.`,
        );
  const gambit = /gambit/i.test(line.name);
  const namedTrap = /\btrap\b/i.test(line.name);
  const risk =
    danger ||
    (line.moves.join(" ") === "e4 e5 Ke2" ? motif(end, line.uci[i], lang) : "") ||
    (mate
      ? threats
      : namedTrap
        ? t(
            `A named trap. Test the replies to ${finalMove} before assuming a forced win.`,
            `Trampa histórica. Verifica las respuestas a ${finalMove} antes de dar por ganada la partida.`,
          )
        : gambit
          ? t(
              `Gambit line. Compare material after ${finalMove} with tempi gained. Compensation is not guaranteed.`,
              `Línea de gambito. Compara el material tras ${finalMove} con los tiempos ganados. La compensación no está garantizada.`,
            )
          : "");
  const contact = pressure.length
    ? t(
        `Both sides cover ${pressure.join(", ")}. Look for exchanges that remove a defender.`,
        `Ambos bandos controlan ${pressure.join(", ")}. Busca cambios que eliminen una defensa.`,
      )
    : t(
        `After ${finalMove}, compare the space around ${destination} with the routes toward d4 and e5.`,
        `Tras ${finalMove}, compara el espacio en torno a ${destination} con las rutas hacia d4 y e5.`,
      );
  const pivot = line.moves.findIndex((m) => /x|\+|^O-O/.test(m));
  const ideaAt = pivot >= 0 && pivot < i ? pivot : Math.max(0, Math.floor(i / 2));
  const ideas = [contact, human(ideaAt, line.moves[ideaAt]) + " · " + teach(line, ideaAt, lang, elo)];
  if (elo >= 1550 && candidate)
    ideas.push(
      t(
        `For ${side(toMove, lang)}, the depth-${line.screen} estimate is ${display(score)}. Test a different move order.`,
        `Para ${side(toMove, lang).toLowerCase()}, la estimación a profundidad ${line.screen} es ${display(score)}. Prueba otro orden de jugadas.`,
      ),
    );
  const defining = finalMove + " · " + describe(line.fens[i], line.moves[i], lang, elo);
  const lever = endMoves.find((m) => m.piece === "p" && m.captured === "p" && middle.includes(m.to));
  const anchored =
    end.get(destination)?.type === "p" &&
    end.attackers(destination, mover).find((s) => end.get(s)?.type === "p");
  const contested = pressure.find((s) => end.attackers(s, mover).includes(destination));
  const marked = risks.find((s) => end.attackers(s, mover).includes(destination));
  const geography = lever
    ? t(
        `Decide whether to release the pawn tension with ${lever.san} or keep the pressure on ${lever.to}.`,
        `Decide si conviene resolver la tensión con ${lever.san} o mantener la presión en ${lever.to}.`,
      )
    : anchored
      ? t(
          `Test the ${anchored}–${destination} pawn chain by looking for ways to undermine its base on ${anchored}.`,
          `Examina cómo defender o socavar la base de la cadena ${anchored}–${destination} en ${anchored}.`,
        )
      : contested
        ? t(
            `Compare the ${end.attackers(contested, "w").length} white and ${end.attackers(contested, "b").length} black attackers on ${contested} after ${finalMove}.`,
            `Tras ${finalMove}, cuenta quién controla ${contested}. Las blancas la cubren con ${end.attackers(contested, "w").length} y las negras con ${end.attackers(contested, "b").length}.`,
          )
        : marked
          ? t(
              `Calculate how to maintain the pressure from ${destination} on ${marked} while developing.`,
              `Calcula cómo mantener la presión desde ${destination} sobre ${marked} mientras desarrollas tus piezas.`,
            )
          : describe(line.fens[i], line.moves[i], lang, elo);
  const purpose = mate
    ? t(
        `Trace the net around ${kings[0]} ending in ${finalMove}.`,
        `Reconstruye la red en torno a ${kings[0]} que lleva a ${finalMove}.`,
      )
    : line.warnings[i]
      ? t(
          `Find a safer choice than ${finalMove} before the position deteriorates.`,
          `Busca una opción más segura que ${finalMove} antes de que empeore la posición.`,
        )
      : motif(end, line.uci[i], lang) || geography;
  return {
    purpose,
    ideas,
    defining,
    structure,
    squares,
    development,
    white: plan("w"),
    black: plan("b"),
    mistakes,
    tactics,
    threats,
    response,
    difference,
    risk,
  };
}
