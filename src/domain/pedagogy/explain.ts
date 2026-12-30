import { Chess, type Move, type Square } from "chess.js";
import {
  advance,
  attempt,
  central,
  file,
  legalMove,
  matingMoves,
  other,
  passTurn,
  rank,
  squareAt,
  type Unit,
  units,
  vulnerable,
  winningCaptures,
} from "./board.ts";
import type { ChessEvidence, EducationalArrow, EngineEvidence, Text } from "./contracts.ts";
import { joinText, text, unique, usableEngine } from "./contracts.ts";
import { type MoveDelta, moveDelta } from "./delta.ts";
import type { LevelProfile } from "./level.ts";
import type { MotifId } from "./motifs.ts";
import { pawnBreaks } from "./structure.ts";
import { al, at, el, listText, localized, nouns, squareList, upper, worth } from "./words.ts";

/** Questions an explanation can answer. The UI may filter or label by topic. */
export type Topic =
  | "result"
  | "threat"
  | "defense"
  | "material"
  | "development"
  | "king"
  | "center"
  | "activity"
  | "structure"
  | "cost"
  | "reply";
export type Point = {
  topic: Topic;
  /** Machine label of the board fact behind the sentence. */
  fact: string;
  weight: number;
  text: Text;
  conceptIds: string[];
  squares: Square[];
  arrows: EducationalArrow[];
  line?: string[];
};
const motifWords: Partial<Record<MotifId, Text>> = {
  fork: text("a fork", "un ataque doble"),
  pin: text("a pin", "una clavada"),
  skewer: text("a skewer", "una enfilada"),
  "discovered-attack": text("a discovered attack", "un ataque descubierto"),
};
const names = (items: Unit[]): Text => listText(items.map((u) => at(u.type, u.square)));

/** All verifiable points of a move, most instructive first. */
export function movePoints(move: Move, delta: MoveDelta = moveDelta(move)): Point[] {
  const d = delta;
  const after = new Chess(move.after);
  const { from, to, color } = move;
  const role = move.promotion ?? move.piece;
  const the = nouns[role];
  const subject = upper(el(role));
  const out: Point[] = [];
  const add = (
    topic: Topic,
    fact: string,
    weight: number,
    t: Text,
    conceptIds: string[],
    squares: Square[] = [],
    arrows: EducationalArrow[] = [],
    line?: string[],
  ) => out.push({ topic, fact, weight, text: t, conceptIds, squares: unique(squares), arrows, line });
  const ray = (s: Square, r: EducationalArrow["role"] = "threat") => ({ from: to, to: s, role: r });

  if (after.isCheckmate()) {
    add(
      "result",
      "checkmate",
      1000,
      text(
        `Checkmate. The king on ${after.findPiece({ type: "k", color: other(color) })[0]} is attacked and has no legal reply.`,
        `Jaque mate. El rey de ${after.findPiece({ type: "k", color: other(color) })[0]} está atacado y no hay respuesta legal.`,
      ),
      ["mating-patterns"],
      [to],
      [ray(after.findPiece({ type: "k", color: other(color) })[0])],
    );
    return out;
  }
  if (after.isStalemate()) {
    add(
      "result",
      "stalemate",
      1000,
      text(
        "Stalemate. The side to move is not in check but has no legal move, so the game is drawn.",
        "Ahogado. El bando que mueve no está en jaque y no tiene jugadas legales, así que la partida es tablas.",
      ),
      ["stalemate"],
    );
    return out;
  }
  // The opponent's strongest free capture or mate, if the move allows one.
  const mateReply = matingMoves(after)[0];
  if (mateReply)
    add(
      "cost",
      "allows-mate",
      900,
      text(`It allows mate in one with ${mateReply.san}.`, `Permite mate en una con ${mateReply.san}.`),
      ["king-safety", "mating-patterns"],
      [mateReply.to],
      [{ from: mateReply.from, to: mateReply.to, role: "reply" }],
      [move.san, mateReply.san],
    );
  if (d.king.check) {
    const n = after.moves().length;
    add(
      "threat",
      "check",
      300,
      n === 1
        ? text(
            `It gives check and leaves a single legal reply, ${after.moves()[0]}.`,
            `Da jaque y deja una sola respuesta legal, ${after.moves()[0]}.`,
          )
        : text(
            `It gives check, so the opponent must deal with the king first.`,
            `Da jaque, así que el rival debe atender primero a su rey.`,
          ),
      ["checks-captures-threats"],
      [to],
    );
  }
  const newMate = d.threats.created.find((t) => t.kind === "mate");
  if (newMate)
    add(
      "threat",
      "threatens-mate",
      500,
      text(`It threatens mate with ${newMate.move.san}.`, `Amenaza mate con ${newMate.move.san}.`),
      ["mating-patterns"],
      [newMate.move.to],
      [{ from: newMate.move.from, to: newMate.move.to, role: "threat" }],
    );
  for (const m of d.motifs) {
    const word = motifWords[m.id];
    if (!word) continue;
    const targets = m.squares
      .filter((s) => s !== to && after.get(s)?.color === other(color))
      .map((s) => ({ ...(after.get(s) as { type: Unit["type"]; color: Unit["color"] }), square: s }));
    if (!targets.length) continue;
    const listing = names(targets);
    const phrase: Partial<Record<MotifId, Text>> = {
      fork: text(
        `From ${to} the ${the.en} attacks ${listing.en} at once, a fork.`,
        `Desde ${to} ${el(role)} ataca a la vez ${listing.es}, un ataque doble.`,
      ),
      pin: text(
        `The ${nouns[after.get(m.squares[0])?.type ?? role].en} pins ${names(targets.slice(0, 1)).en} against ${names(targets.slice(1)).en}.`,
        `${upper(el(after.get(m.squares[0])?.type ?? role))} clava ${names(targets.slice(0, 1)).es} contra ${names(targets.slice(1)).es}.`,
      ),
      skewer: text(
        `If ${names(targets.slice(0, 1)).en} moves, ${names(targets.slice(1)).en} is exposed behind it. That is a skewer.`,
        `Si se aparta ${names(targets.slice(0, 1)).es}, queda expuesto lo que hay detrás, ${names(targets.slice(1)).es}. Es una enfilada.`,
      ),
      "discovered-attack": text(
        `Leaving ${from} uncovers the ${nouns[after.get(m.squares[0])?.type ?? "b"].en} on ${m.squares[0]}, which now attacks ${names(targets.slice(0, 1)).en}.`,
        `Al salir de ${from} se descubre ${el(after.get(m.squares[0])?.type ?? "b")} de ${m.squares[0]}, que ahora ataca ${names(targets.slice(0, 1)).es}.`,
      ),
    };
    const t = phrase[m.id];
    if (t)
      add(
        "threat",
        m.id,
        420,
        t,
        [m.id === "discovered-attack" ? "discovered-attack" : m.id],
        m.squares,
        m.arrows,
      );
  }
  // Two real gains from one square, even when the piece can be taken there.
  const gains = d.threats.created.filter(
    (t) => t.kind === "material" && t.move.from === to && t.move.captured !== "p" && t.gain >= 2,
  );
  const double = gains.length >= 2 && !d.motifs.some((m) => m.id === "fork");
  if (double) {
    const targets = gains.slice(0, 2).map((t) => ({
      type: t.move.captured as Unit["type"],
      color: other(color),
      square: t.move.to,
    }));
    add(
      "threat",
      "fork",
      420,
      text(
        `From ${to} the ${the.en} attacks ${names(targets).en} at once, a fork.`,
        `Desde ${to} ${el(role)} ataca a la vez ${names(targets).es}, un ataque doble.`,
      ),
      ["fork"],
      [to, ...targets.map((t) => t.square)],
      targets.map((t) => ray(t.square)),
    );
  }
  const strike = d.threats.created.find(
    (t) => t.kind === "material" && (t.move.from !== to || t.move.san.endsWith("+")),
  );
  if (strike && !double && !d.motifs.length)
    add(
      "threat",
      "threatens-capture",
      275 + strike.gain * 8,
      text(`It threatens ${strike.move.san}.`, `Amenaza ${strike.move.san}.`),
      ["checks-captures-threats"],
      [strike.move.to],
      [{ from: strike.move.from, to: strike.move.to, role: "threat" }],
    );
  if (move.captured) {
    const safe = d.capture && !d.capture.recapture;
    const cell = move.isEnPassant() ? ((to[0] + from[1]) as Square) : to;
    add(
      "material",
      "capture",
      320 + worth[move.captured],
      safe
        ? text(
            `It takes the ${nouns[move.captured].en} on ${cell} and nothing can recapture.`,
            `Captura ${el(move.captured)} de ${cell} y nadie puede recapturar.`,
          )
        : text(
            `It takes the ${nouns[move.captured].en} on ${cell}. Expect the recapture there.`,
            `Captura ${el(move.captured)} de ${cell}. Cuenta con la recaptura en esa casilla.`,
          ),
      ["exchange-decisions"],
      [cell],
    );
  }
  const already = vulnerable(new Chess(move.before), color).map((u) => u.square);
  // A capture that loses more elsewhere, for example by a pinned piece, is no real threat.
  const refuted = (source: Square, target: Square, won: number) => {
    const b = new Chess(move.after);
    if (!attempt(b, source, target)) return true;
    return (winningCaptures(b)[0]?.gain ?? 0) > won;
  };
  const loose = d.loose.find(
    (u) =>
      (u.square === to ? !move.captured || u.loss > worth[move.captured] : !already.includes(u.square)) &&
      !refuted(u.by, u.square, u.loss),
  );
  if (loose && !mateReply && !d.king.check) {
    const by = at(after.get(loose.by)?.type ?? "p", loose.by);
    const pawn = loose.type === "p";
    add(
      "cost",
      "leaves-loose",
      pawn ? 160 : 260 + loose.loss * 10,
      loose.square === to
        ? text(
            `On ${to} the ${the.en} can be taken by ${by.en}. Count the exchange before playing it.`,
            `En ${to}, ${by.es} puede capturar ${el(role)}. Cuenta el cambio antes de jugar.`,
          )
        : text(
            `Now ${by.en} can take ${at(loose.type, loose.square).en}.`,
            `Ahora ${by.es} puede capturar ${at(loose.type, loose.square).es}.`,
          ),
      ["piece-safety"],
      [loose.square, loose.by],
      [{ from: loose.by, to: loose.square, role: "reply" }],
    );
  }
  const ignored = d.threats.remaining.find(
    (t) =>
      t.kind === "material" &&
      already.includes(t.move.to) &&
      t.move.captured !== "p" &&
      t.gain >= 2 &&
      !refuted(t.move.from, t.move.to, t.gain),
  );
  if (ignored && !d.king.check && !mateReply && ignored.move.captured)
    add(
      "cost",
      "ignores-threat",
      330 + ignored.gain * 5,
      text(
        `It does not answer the threat of ${ignored.move.san} against ${at(ignored.move.captured, ignored.move.to).en}.`,
        `No responde a la amenaza ${ignored.move.san} contra ${at(ignored.move.captured, ignored.move.to).es}.`,
      ),
      ["piece-safety", "checks-captures-threats"],
      [ignored.move.to],
      [{ from: ignored.move.from, to: ignored.move.to, role: "threat" }],
    );
  const saved = d.threats.removed.find((t) => t.kind === "mate") ?? d.threats.removed[0];
  const covered = saved && d.rescued.some((u) => u.square === saved.move.to);
  if (saved && saved.kind === "material" && saved.move.to === from && move.piece !== "p")
    add(
      "defense",
      "moves-away",
      250 + saved.gain * 8,
      text(
        `The ${the.en} leaves ${from}, where ${at(saved.move.piece, saved.move.from).en} was attacking it.`,
        `${subject} sale de ${from}, donde ${at(saved.move.piece, saved.move.from).es} ${nouns[role].feminine ? "la" : "lo"} atacaba.`,
      ),
      ["piece-safety"],
      [from, to],
    );
  else if (saved && !move.captured && !covered)
    add(
      "defense",
      saved.kind === "mate" ? "stops-mate" : "stops-threat",
      saved.kind === "mate" ? 600 : 250 + saved.gain * 8,
      saved.kind === "mate"
        ? text(`It stops the threat of ${saved.move.san}.`, `Evita la amenaza ${saved.move.san}.`)
        : text(`It answers the threat of ${saved.move.san}.`, `Responde a la amenaza de ${saved.move.san}.`),
      ["prophylaxis", "piece-safety"],
      [saved.move.to],
      [{ from: saved.move.from, to: saved.move.to, role: "threat" }],
    );
  if (d.castles) {
    const rook = ((move.isKingsideCastle() ? "f" : "d") + to[1]) as Square;
    add(
      "king",
      "castles",
      380,
      text(
        `Castling takes the king out of the center to ${to} and brings the rook to ${rook}.`,
        `El enroque saca al rey del centro, a ${to}, y lleva la torre a ${rook}.`,
      ),
      ["castling", "king-safety"],
      [to, rook],
    );
  }
  // An attack on a well-defended pawn is geometry, not pressure.
  const hits = d.attacked
    .filter(
      (u) =>
        u.type !== "p" ||
        central.includes(u.square) ||
        ["f2", "f7"].includes(u.square) ||
        !after.isAttacked(u.square, other(color)) ||
        after.attackers(u.square, color).length >= after.attackers(u.square, other(color)).length,
    )
    .filter((u) => !(double && gains.some((t) => t.move.to === u.square)))
    // The sentence about the break already names this pawn.
    .filter((u) => !(d.tension && !move.captured && u.type === "p"))
    .filter((u) => !d.motifs.some((m) => m.squares.includes(u.square) && m.id !== "hanging-piece"))
    .sort((l, r) => worth[r.type] - worth[l.type]);
  const action: Text[] = [];
  if (d.develops) action.push(text("comes into play", "entra en juego"));
  if (hits.length) {
    const h = hits.slice(0, 2);
    action.push(text(`attacks ${names(h).en}`, `ataca ${names(h).es}`));
  }
  if (d.rescued.length) {
    const r = [...d.rescued]
      .sort((l, x) => Number(x.square === saved?.move.to) - Number(l.square === saved?.move.to))
      .slice(0, 2);
    action.push(text(`defends ${names(r).en}`, `defiende ${names(r).es}`));
  }
  if (d.clearsCastling)
    action.push(text(`clears ${from} for castling`, `deja libre ${from} para el enroque`));
  const row = color === "w" ? "1" : "8";
  if (
    ["b", "c", "d"].some((f) => from === f + row) &&
    after.getCastlingRights(color).q &&
    ["b", "c", "d"].every((f) => !after.get((f + row) as Square))
  )
    action.push(text("makes castling long possible", "deja lista la vía para el enroque largo"));
  const mate = battery(after, to, move.before);
  if (mate)
    action.push(
      text(
        `lines up with ${at(mate.type, mate.square).en}`,
        `forma una batería con ${at(mate.type, mate.square).es}`,
      ),
    );
  // With no target to name, the squares it now covers are the point of developing it there.
  const covers = d.develops && !hits.length && !d.rescued.length && d.centerGained.length > 0;
  if (covers)
    action.splice(
      1,
      0,
      text(`controls ${squareList(d.centerGained).en}`, `controla ${squareList(d.centerGained).es}`),
    );
  if (action.length && !d.castles) {
    const listed = listText(action.filter((a) => a.en));
    add(
      d.develops ? "development" : d.rescued.length && !hits.length ? "defense" : "activity",
      "action",
      240 + action.length * 20 + (d.develops ? 30 : 0),
      text(`The ${the.en} ${listed.en}.`, `${subject} ${listed.es}.`),
      unique([
        ...(d.develops ? ["piece-development"] : []),
        ...(covers ? ["center-control"] : []),
        ...(d.clearsCastling ? ["castling"] : []),
        ...(d.rescued.length ? ["piece-safety"] : []),
        ...(hits.length ? ["checks-captures-threats"] : []),
      ]),
      [
        to,
        ...(covers ? d.centerGained : []),
        ...hits.slice(0, 2).map((u) => u.square),
        ...d.rescued.slice(0, 2).map((u) => u.square),
      ],
      [
        ...hits.slice(0, 2).map((u) => ray(u.square)),
        ...d.rescued.slice(0, 2).map((u) => ray(u.square, "defense")),
      ],
    );
  }
  // c3 before d4: the new guard matters because another pawn can go there next.
  const step = color === "w" ? -1 : 1;
  const prepared =
    move.piece === "p" && !d.occupiesCenter
      ? d.centerGained.find((s) => {
          const own = (rank: number) => {
            const u = after.get(`${s[0]}${rank}` as Square);
            return u?.type === "p" && u.color === color;
          };
          const rank = Number(s[1]);
          const start = color === "w" ? 2 : 7;
          const between = after.get(`${s[0]}${rank + step}` as Square);
          return !after.get(s) && (own(rank + step) || (!between && rank + 2 * step === start && own(start)));
        })
      : undefined;
  if (prepared)
    add(
      "center",
      "prepares-advance",
      245,
      text(`It supports the advance ${prepared}.`, `Apoya el avance ${prepared}.`),
      ["center-control"],
      [prepared],
      [ray(prepared, "idea")],
    );
  if (d.occupiesCenter && move.piece === "p")
    add(
      "center",
      "occupies-center",
      230,
      d.center.length
        ? text(
            `The pawn occupies ${to} and controls ${squareList(d.center).en}.`,
            `El peón ocupa ${to} y controla ${squareList(d.center).es}.`,
          )
        : text(`The pawn takes a central square, ${to}.`, `El peón ocupa una casilla central, ${to}.`),
      ["center-control"],
      [to, ...d.center],
    );
  else if (d.centerGained.length && !covers && !out.some((p) => p.fact === "prepares-advance"))
    add(
      "center",
      "controls-center",
      170,
      text(
        `From ${to} it now controls ${squareList(d.centerGained).en}.`,
        `Desde ${to} pasa a controlar ${squareList(d.centerGained).es}.`,
      ),
      ["center-control"],
      d.centerGained,
      d.centerGained.map((s) => ray(s, "idea")),
    );
  const reachable = (o: MoveDelta["openedFor"][number]) =>
    o.squares.filter(
      (s) =>
        after.get(s)?.color !== color &&
        (central.includes(s) || after.get(s)?.color === other(color) || advance(s, color) >= 3),
    );
  const open = d.openedFor
    .filter((o) => (o.unit.type === "r" ? reachable(o).length >= 3 : o.wasStuck || reachable(o).length > 0))
    .sort((l, r) => Number(r.unit.type === "b") - Number(l.unit.type === "b"))[0];
  const lands = open?.wasStuck || open?.squares.some((s) => after.get(s)?.color !== color);
  if (open && lands && !d.motifs.some((m) => m.id === "discovered-attack") && !d.castles) {
    const useful = reachable(open);
    const shown = (useful.length ? useful : open.squares.filter((s) => after.get(s)?.color !== color)).slice(
      0,
      2,
    );
    const frees = open.wasStuck && open.unit.type === "b";
    add(
      "activity",
      "opens-line",
      frees ? 200 : 110 + useful.length * 8,
      frees
        ? text(
            `It frees ${at("b", open.unit.square).en}, which could not move before.`,
            `Da salida al alfil de ${open.unit.square}, que antes no podía moverse.`,
          )
        : text(
            `It opens a line for ${at(open.unit.type, open.unit.square).en}, which now reaches ${squareList(shown).en}.`,
            `Abre paso ${al(open.unit.type)} de ${open.unit.square}, que ahora llega a ${squareList(shown).es}.`,
          ),
      ["piece-activity"],
      [open.unit.square, ...shown],
      [{ from: open.unit.square, to: shown[shown.length - 1], role: "idea" }],
    );
  }
  // A flank pawn that takes a landing square away from an enemy minor piece.
  if (move.piece === "p" && !d.occupiesCenter) {
    const denied = d.gained.find(
      (s) =>
        ["b4", "g4", "b5", "g5"].includes(s) &&
        units(after).some(
          (u) =>
            u.color !== color &&
            ["n", "b"].includes(u.type) &&
            after.attackers(s, u.color).includes(u.square),
        ),
    );
    if (denied)
      add(
        "defense",
        "denies-square",
        175,
        text(
          `It guards ${denied}, so an enemy minor piece can no longer land there for free.`,
          `Vigila ${denied}, así que una pieza menor rival ya no puede instalarse allí gratis.`,
        ),
        ["prophylaxis"],
        [denied],
        [ray(denied, "defense")],
      );
  }
  if (d.outpost)
    add(
      "activity",
      "outpost",
      280,
      text(
        `${to} is an outpost: a pawn supports the ${the.en} and no enemy pawn can chase it away.`,
        `${to} es un puesto avanzado: un peón apoya ${el(role)} y ningún peón rival puede expulsarlo.`,
      ),
      ["outposts"],
      [to],
    );
  if (d.tension && !move.captured) {
    const contact = d.attacked.filter((u) => u.type === "p");
    if (contact.length)
      add(
        "structure",
        "pawn-break",
        285,
        text(
          `The pawn break challenges ${names(contact).en} and can open lines.`,
          `La ruptura desafía ${names(contact).es} y puede abrir líneas.`,
        ),
        ["pawn-breaks"],
        [to, ...contact.map((u) => u.square)],
        contact.map((u) => ray(u.square)),
      );
  }
  const change = (
    key: keyof MoveDelta["pawns"],
    t: (s: string) => Text,
    concept: string,
    weight: number,
    topic: Topic,
  ) => {
    const s = d.pawns[key];
    // A pawn about to be recaptured is not a lasting structural fact.
    if (d.capture?.recapture && s.includes(to)) return;
    if (s.length) add(topic, "pawns-" + key, weight, t(s[0]), [concept], s);
  };
  change(
    "passed",
    (s) =>
      text(
        `The pawn on ${s} is now passed: no enemy pawn can stop it.`,
        `El peón de ${s} queda pasado: ningún peón rival puede frenarlo.`,
      ),
    "passed-pawns",
    290,
    "structure",
  );
  change(
    "rivalDoubled",
    (s) =>
      text(
        `It leaves the opponent with doubled pawns on the ${s[0]}-file.`,
        `Deja al rival con peones doblados en la columna ${s[0]}.`,
      ),
    "doubled-pawns",
    190,
    "structure",
  );
  change(
    "doubled",
    (s) =>
      text(
        `The price is doubled pawns on the ${s[0]}-file.`,
        `El precio son peones doblados en la columna ${s[0]}.`,
      ),
    "doubled-pawns",
    180,
    "cost",
  );
  change(
    "isolated",
    (s) =>
      text(
        `The pawn on ${s} becomes isolated, so pieces will have to defend it.`,
        `El peón de ${s} queda aislado y tendrán que defenderlo las piezas.`,
      ),
    "isolated-pawns",
    175,
    "cost",
  );
  change(
    "backward",
    (s) =>
      text(
        `The pawn on ${s} is left backward: its neighbours have gone past it.`,
        `El peón de ${s} queda retrasado: sus vecinos ya lo han adelantado.`,
      ),
    "backward-pawns",
    165,
    "cost",
  );
  if (d.openedFiles.length)
    add(
      "structure",
      "opens-file",
      185,
      text(
        `The ${d.openedFiles[0]}-file is now open for rooks.`,
        `La columna ${d.openedFiles[0]} queda abierta para las torres.`,
      ),
      ["open-files"],
    );
  if (d.lostCastling)
    add(
      "cost",
      "loses-castling",
      270,
      text("It gives up the right to castle.", "Renuncia al derecho de enrocar."),
      ["castling", "king-safety"],
      [d.king.square],
    );
  const weak = d.weakened.filter((s) => after.get(s)?.type !== "p");
  if (weak.length)
    add(
      "cost",
      "weak-square",
      140,
      text(`No pawn can guard ${weak[0]} any more.`, `Ningún peón podrá volver a defender ${weak[0]}.`),
      ["weak-squares"],
      weak.slice(0, 1),
    );
  const shut = d.blocked.find((u) => u.type === "b");
  if (shut)
    add(
      "cost",
      "blocks-piece",
      135,
      text(
        `It shortens the line of ${at(shut.type, shut.square).en}.`,
        `Estorba ${al(shut.type)} de ${shut.square}.`,
      ),
      ["piece-coordination"],
      [shut.square],
    );
  const turn = passTurn(new Chess(move.after));
  const old = new Set(pawnBreaks(new Chess(move.before)).map((m) => m.to));
  const fresh =
    turn && !d.tension ? pawnBreaks(turn).find((m) => !old.has(m.to) && m.from !== to) : undefined;
  if (fresh)
    add(
      "structure",
      "new-break",
      160,
      text(`Now the break ${fresh.san} is available.`, `Ahora está disponible la ruptura ${fresh.san}.`),
      ["pawn-breaks"],
      [fresh.to],
      [{ from: fresh.from, to: fresh.to, role: "idea" }],
    );
  // Nothing else to say: describe the change of reach instead of praising it.
  if (!out.some((p) => p.topic !== "cost")) {
    const squares = d.gained.slice(0, 2);
    add(
      "activity",
      "reach",
      90,
      squares.length
        ? text(
            `The ${the.en} goes from ${from} to ${to} and now covers ${squareList(squares).en}.`,
            `${subject} va de ${from} a ${to} y ahora cubre ${squareList(squares).es}.`,
          )
        : text(`The ${the.en} goes from ${from} to ${to}.`, `${subject} va de ${from} a ${to}.`),
      ["piece-activity"],
      [to, ...squares],
      squares.map((s) => ray(s, "idea")),
    );
  }
  out.sort((l, r) => r.weight - l.weight);
  // A small positional price never opens the explanation. The purpose of the move does.
  const lead = out.findIndex((p) => p.topic !== "cost");
  if (lead > 0 && out[0].weight < 260) out.unshift(...out.splice(lead, 1));
  return out;
}

/** What the opponent should look at next, taken from real replies. */
export function replyPoint(move: Move, engine?: EngineEvidence): Point | undefined {
  const b = new Chess(move.after);
  if (b.isGameOver()) return;
  const best = usableEngine(engine, move.after)?.lines[0];
  if (best && legalMove(move.after, best.san)) {
    return {
      topic: "reply",
      fact: "engine-reply",
      weight: 100,
      text: text(
        `The engine's main reply is ${best.san}.`,
        `La respuesta principal del motor es ${best.san}.`,
      ),
      conceptIds: ["candidate-moves"],
      squares: [],
      arrows: [],
      line: best.pv,
    };
  }
  // Only the tension this move creates. An old one would be repeated after every move.
  const contact = move.captured
    ? undefined
    : b.moves({ piece: "p", verbose: true }).find((m) => m.captured === "p" && m.to === move.to);
  if (contact)
    return {
      topic: "reply",
      fact: "pawn-contact",
      weight: 95,
      text: text(
        `The opponent now has to decide about the tension: ${contact.san} is possible.`,
        `El rival debe decidir qué hace con la tensión: ${contact.san} es posible.`,
      ),
      conceptIds: ["pawn-breaks"],
      squares: [contact.from, contact.to],
      arrows: [{ from: contact.from, to: contact.to, role: "reply" }],
    };
}

const glosses: Record<string, Text> = {
  "backward-pawns": text(
    "A backward pawn cannot be defended by another pawn.",
    "Un peón retrasado no puede ser defendido por otro peón.",
  ),
  "weak-squares": text(
    "A piece can settle on such a square without being chased by a pawn.",
    "Una pieza puede instalarse en una casilla así sin que un peón la expulse.",
  ),
};

export type MoveExplanation = {
  san: string;
  short: Text;
  detailed: Text;
  points: Point[];
  conceptIds: string[];
  squares: Square[];
  arrows: EducationalArrow[];
  evidence: ChessEvidence[];
};
/** A friendly long-range piece on the same new line as the one that just moved, pointing forward. */
function battery(after: Chess, to: Square, before: string): Unit | undefined {
  const p = after.get(to);
  if (p?.type !== "q" && p?.type !== "b") return;
  const old = new Chess(before);
  for (const dx of [-1, 1])
    for (const dy of [-1, 1]) {
      let partner: Unit | undefined;
      for (let i = 1; i < 8 && !partner; i++) {
        const s = squareAt(file(to) + dx * i, rank(to) + dy * i);
        if (!s) break;
        const u = after.get(s);
        if (!u) continue;
        if (u.color !== p.color || u.type !== (p.type === "q" ? "b" : "q")) break;
        partner = { ...u, square: s };
      }
      if (!partner) continue;
      const up = p.color === "w" ? 1 : -1;
      // The front piece must have room to act on that diagonal.
      const front = dy === up ? partner.square : to;
      const [fx, fy] = dy === up ? [dx, dy] : [-dx, -dy];
      const next = [1, 2].map((i) => squareAt(file(front) + fx * i, rank(front) + fy * i));
      const open = next.every((s, i) => s && (!after.get(s) || (i === 1 && after.get(s)?.color !== p.color)));
      if (open && !old.attackers(partner.square, p.color).some((s) => old.get(s)?.type === p.type))
        return partner;
    }
}
/**
 * Compose sentences for a level. Beginners get one idea. Costs are always kept
 * when they are tactical, whatever the level.
 */
export function explainLegalMove(
  move: Move,
  level: LevelProfile,
  engine?: EngineEvidence,
  curated?: Text,
): MoveExplanation {
  const all = movePoints(move);
  const urgent = all.filter((p) => p.fact === "allows-mate");
  // Geometry is useful to a beginner and noise to an advanced player. Break timing is the opposite.
  const advanced = level.points >= 4;
  const ideas = all.filter((p) => p.topic !== "cost" && p.fact !== "controls-center").length;
  const rest = all.filter(
    (p) =>
      p.fact !== "allows-mate" &&
      !(advanced && p.fact === "controls-center" && ideas > 0) &&
      !(!advanced && p.fact === "new-break" && ideas > 1),
  );
  const chosen = [...urgent, ...rest].slice(0, Math.max(level.points, urgent.length + 1));
  const reply = level.points >= 3 ? replyPoint(move, engine) : undefined;
  const points = reply ? [...chosen, reply] : chosen;
  const lead = curated ?? chosen[0].text;
  // A definition follows the sentence that uses the term.
  const glossed = level.gloss ? points.find((p) => glosses[p.conceptIds[0]]) : undefined;
  const body = points.flatMap((p) => (p === glossed ? [p.text, glosses[p.conceptIds[0]]] : [p.text]));
  return {
    san: move.san,
    short: localized(lead),
    detailed: localized(joinText(curated ? [curated, ...body] : body)),
    points,
    conceptIds: unique(points.flatMap((p) => p.conceptIds)),
    squares: unique([move.to, ...points.flatMap((p) => p.squares)]).slice(0, 6),
    arrows: points.flatMap((p) => p.arrows).slice(0, 4),
    evidence: [
      ...points
        .filter((p) => p.fact !== "engine-reply")
        .map(
          (p): ChessEvidence => ({
            source: "board",
            fact: p.fact,
            fen: move.before,
            line: p.line ?? [move.san],
          }),
        ),
      ...(curated ? [{ source: "editorial" as const, fact: "curated-note" }] : []),
      ...(reply?.fact === "engine-reply"
        ? [
            {
              source: "engine" as const,
              fact: "reply",
              fen: move.after,
              line: reply.line,
              depth: engine?.depth,
            },
          ]
        : []),
    ],
  };
}
