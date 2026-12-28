import { Chess, DEFAULT_POSITION, SQUARES, type Move, type PieceSymbol, type Square } from "chess.js";
import { teachingIdea } from "./coach-ideas";
import { coach } from "./coach";
import { motif } from "./catalog-patterns";
import type { Lang } from "./courses";
import type { AtlasLine } from "./eco";
import { teach } from "./education";

export type Reason = { why: string; marks: string[]; arrows?: string[] };
type Note = [es: string, en: string];
export type PositionNote = [marks: Square[], ...Note];
const names: Record<PieceSymbol, Note> = {
  p: ["el peón", "the pawn"],
  n: ["el caballo", "the knight"],
  b: ["el alfil", "the bishop"],
  r: ["la torre", "the rook"],
  q: ["la dama", "the queen"],
  k: ["el rey", "the king"],
};
const center: Square[] = ["e4", "d4", "d5", "e5"];
const worth = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 10 };
const upper = (s: string) => s[0].toUpperCase() + s.slice(1);

// Complement the four first moves in coach-ideas. Explain the concession
// as well as the plan, especially when the opening is unconventional.
const first: Record<string, [Square[], ...Note]> = {
  a3: [
    ["b4", "b2"],
    "El peón controla b4 y respalda un avance del peón de b2. Mientras tanto, las negras pueden ocupar el centro.",
    "The pawn covers b4 and supports a push by the b2 pawn. Black gets time to claim the center.",
  ],
  a4: [
    ["b5", "a1"],
    "El peón gana espacio en el flanco y controla b5. La torre de a1 tiene salida, aunque aún falta disputar el centro.",
    "The pawn gains queenside space and covers b5. The a1 rook has a way out, but White has yet to contest the center.",
  ],
  b3: [
    ["b2", "e5"],
    "Dejas b2 libre para el alfil de c1. Desde allí podrá presionar e5 sin mover un peón central.",
    "You clear b2 for the c1 bishop. From there it can put pressure on e5 without moving a central pawn.",
  ],
  b4: [
    ["c5", "b2"],
    "Ganas espacio en el flanco de dama, controlas c5 y abres b2 para el alfil. El peón avanzado queda sin defensa.",
    "You gain queenside space, cover c5 and clear b2 for your bishop. The advanced pawn has no defender yet.",
  ],
  c3: [
    ["d4", "b1"],
    "Preparas el avance a d4 con apoyo de peón. A cambio, ocupas la salida natural del caballo de b1.",
    "You prepare to push to d4 with pawn support, at the cost of the b1 knight’s natural square.",
  ],
  d3: [
    ["e4", "c1"],
    "El peón respalda un futuro avance a e4 y abre la diagonal del alfil de c1. Cedes espacio a cambio de flexibilidad.",
    "The pawn backs a future e4 push and opens a diagonal for the c1 bishop. You trade space for flexibility.",
  ],
  e3: [
    ["d4", "f1"],
    "El peón apoya un futuro avance a d4 y libera al alfil de f1. El de c1 tendrá más difícil salir por e3.",
    "The pawn backs a future d4 push and frees the f1 bishop. The c1 bishop will have a harder time getting out through e3.",
  ],
  f3: [
    ["e4", "e1"],
    "El peón sostiene e4, pero ocupa la salida natural del caballo de g1 y debilita la diagonal hacia tu rey en e1.",
    "The pawn supports e4 but takes the g1 knight’s natural square and weakens the diagonal toward your king on e1.",
  ],
  f4: [
    ["e5", "e1"],
    "Controlas e5 desde el flanco de rey. Al despejar f2 también abres la diagonal hacia e1, así que cuida la seguridad del rey.",
    "You control e5 from the kingside. Clearing f2 also opens the diagonal toward e1, so keep an eye on king safety.",
  ],
  g3: [
    ["g2", "d5"],
    "Preparas la salida del alfil de f1 a g2. Desde allí podrá presionar d5 por la gran diagonal.",
    "You prepare to develop the f1 bishop on g2. From there it can pressure d5 along the long diagonal.",
  ],
  g4: [
    ["f5", "g2"],
    "El peón controla f5 y libera g2 para el alfil, pero queda sin defensa y debilita el futuro enroque corto.",
    "The pawn covers f5 and clears g2 for your bishop, but it is undefended and weakens a future kingside castle.",
  ],
  h3: [
    ["g4", "g2"],
    "Controlas g4 para dificultar la entrada de un alfil o caballo negro. El centro queda libre para las negras.",
    "You cover g4 to discourage a black bishop or knight from entering there. Black gets a free hand in the center.",
  ],
  h4: [
    ["g5", "h1"],
    "Ganas espacio y controlas g5 con el peón de torre. Si enrocas corto, te faltará ese peón cerca del rey.",
    "You gain space and cover g5 with the rook pawn. If you castle short, the pawn will be far from your king.",
  ],
  Nc3: [
    ["e4", "d5"],
    "El caballo respalda un avance a e4 y controla d5. Al ocupar c3, deja al peón de c2 sin paso.",
    "The knight supports an e4 push and covers d5. On c3 it also blocks the c2 pawn.",
  ],
  Na3: [
    ["c4", "b5"],
    "Desde el borde, el caballo puede buscar c4 o b5. Necesitará otro salto para influir en el centro.",
    "From the rim the knight can head to c4 or b5. It needs another jump to influence the center.",
  ],
  Nh3: [
    ["f4", "g5"],
    "Desde h3, el caballo puede buscar f4 o g5 sin bloquear el peón de f2. Todavía no controla el centro.",
    "From h3 the knight can head to f4 or g5 without blocking the f2 pawn. It has yet to cover the center.",
  ],
};

// The existing coaching notes address the mover. In White's course Black
// is always the opponent. These are used only for exact, indexed positions.
function blackNote(board: Chess, m: Move): Note | undefined {
  switch (m.lan) {
    case "e7e5":
      return [
        "Las negras igualan el espacio central. Su peón disputa d4 y deja salir al alfil de f8.",
        "Black matches your central space. The pawn contests d4 and frees the bishop on f8.",
      ];
    case "b8c6":
      return [
        "Las negras desarrollan el caballo y protegen e5. Si allí cambias tu caballo por el peón, el de c6 puede recapturar.",
        "Black develops a knight and protects e5. If you take the pawn with your knight, the c6 knight can recapture.",
      ];
    case "c7c5":
      return !board.get("d4")
        ? [
            "El peón de c5 disputa d4 desde el flanco. Un cambio allí dejaría la columna c semiabierta para las torres negras.",
            "The c5 pawn contests d4 from the flank. A trade there would give Black’s rooks a half-open c-file.",
          ]
        : board.get("e5")?.color === "w"
          ? [
              "Tu peón de d4 sostiene e5. Las negras atacan la base de esa cadena para debilitar tu peón más avanzado.",
              "Your d4 pawn supports e5. Black strikes at the base of that chain to undermine your most advanced pawn.",
            ]
          : [
              "Las negras presionan d4 con un peón de flanco. Si cambias en c5, tu peón abandona el centro.",
              "Black pressures d4 with a flank pawn. Trading on c5 would pull your pawn away from the center.",
            ];
    case "d7d6":
      return [
        "El peón de d6 controla e5. Las negras dificultan que tu peón avance para expulsar a un caballo de f6.",
        "The d6 pawn covers e5. Black makes it harder for your pawn to advance and drive a knight off f6.",
      ];
    case "c5d4":
      return [
        "Las negras cambian su peón de c por tu peón central. Conservan los peones de d y e y dejan semiabierta la columna c.",
        "Black trades the c-pawn for your central pawn, keeping both central pawns and leaving the c-file half-open.",
      ];
    case "e7e6":
      return [
        "El peón sostiene d5 y abre la diagonal del alfil de f8. A cambio, en e6 limita el recorrido del alfil de c8.",
        "The pawn supports d5 and frees the f8 bishop. In return it restricts the c8 bishop along the diagonal through e6.",
      ];
    case "c7c6":
      return [
        "El peón sostiene d5 sin cerrar la diagonal del alfil de c8. A cambio, el caballo de b8 ya no puede salir por c6.",
        "The pawn supports d5 without blocking the c8 bishop’s diagonal. In return, the b8 knight loses its route through c6.",
      ];
    case "d7d5":
      if (board.get("e4")?.color === "w")
        return [
          "Tu peón de e4 queda atacado. Si cambias en d5, las negras pueden recapturar con un peón sin exponer la dama.",
          "Your e4 pawn comes under attack. If you trade on d5, Black can recapture with a pawn without exposing the queen.",
        ];
      break;
    case "c8f5":
      return [
        "El alfil sale antes de que un peón negro en e6 pueda encerrarlo. Desde f5 vigila e4.",
        "The bishop comes out before a black pawn on e6 can shut it in. From f5 it watches e4.",
      ];
    case "d8b6":
      return [
        "Tu alfil de f4 dejó de defender b2. La dama negra aprovecha la columna despejada para presionar ese peón.",
        "Your bishop on f4 no longer guards b2. The black queen uses the clear path down the file to pressure that pawn.",
      ];
  }
}

// The tactical geometry is the same from either side of the board. Only
// use coaching written in the second person for the student making the move.
export function describePosition(
  board: Chess,
  m: Move,
  lang: Lang,
  learner: "w" | "b" = "w",
  lesson?: PositionNote,
): Reason {
  const n = lang === "es" ? 0 : 1;
  const t = (es: string, en: string) => (n ? en : es);
  const { to, from, color } = m;
  const other = board.turn();
  const note = (why: string, marks: string[]): Reason => {
    // An arrow illustrates a real attack by this piece on the resulting
    // board. Other teaching marks can be development routes or defenders.
    const hit = marks.find(
      (s) => board.get(s as Square)?.color === other && board.attackers(s as Square, color).includes(to),
    );
    return hit ? { why, marks, arrows: [to + hit] } : { why, marks };
  };
  const fallback = () => {
    const { why, marks } = coach({ fen: m.before, solutions: [m.san] }, lang);
    return note(why, marks);
  };
  if (m.isKingsideCastle() || m.isQueensideCastle() || board.inCheck() || m.promotion) return fallback();
  if (lesson) return note(t(lesson[1], lesson[2]), lesson[0].slice());
  const start = m.before === DEFAULT_POSITION && first[m.san];
  if (start) return note(t(start[1], start[2]), [...start[0]]);
  const idea = (color === learner || learner === "w") && teachingIdea(m);
  if (idea) {
    const text = color !== learner ? (blackNote(board, m) ?? idea.why) : idea.why;
    return note(text[n], [...idea.marks]);
  }

  const role = names[m.piece][n];
  const who = upper(role);
  const unit = (s: Square) => {
    const piece = board.get(s);
    if (!piece) throw new Error(`Expected a piece on ${s}`);
    return names[piece.type][n];
  };
  const covered = SQUARES.filter((s) => board.attackers(s, color).includes(to));
  const value = (s: Square) => {
    const piece = board.get(s);
    return piece ? worth[piece.type] : 0;
  };
  const priority = (s: Square) => (center.includes(s) ? 3 : 0) + value(s);
  covered.sort((a, b) => priority(b) - priority(a));
  const enemies = covered.filter((s) => board.get(s)?.color === other);
  const friends = covered.filter((s) => board.get(s)?.color === color && board.get(s)?.type !== "k");
  const [target, second] = enemies;
  const guard = friends.find((s) => board.isAttacked(s, other));
  const central = covered.find((s) => center.includes(s));
  const development = (m.piece === "b" || m.piece === "n") && from[1] === (color === "w" ? "1" : "8");
  const whitePawn = (s: Square) => board.get(s)?.type === "p" && board.get(s)?.color === "w";
  const previous = new Chess(m.before);
  const escaped = previous.isAttacked(from, other) && !board.isAttacked(to, other);

  function kingSafety() {
    if (previous.inCheck()) {
      const king = previous.findPiece({ type: "k", color })[0];
      const [attacker] = previous.attackers(king, other);
      if (m.piece === "k")
        return note(
          t(
            `El rey escapa del jaque en ${from}. En ${to} ninguna pieza rival lo ataca.`,
            `The king escapes check on ${from}. No opposing piece attacks ${to}.`,
          ),
          [to, attacker],
        );
      if (attacker === to && m.captured)
        return note(
          t(
            `${who} elimina ${names[m.captured][0]} que daba jaque en ${to}. El rey puede quedarse en ${king}.`,
            `${who} removes the checking piece on ${to}. The king can stay on ${king}.`,
          ),
          [king, to],
        );
      if (!m.isEnPassant())
        return note(
          t(
            `${who} corta la línea de jaque entre ${attacker} y ${king}. Mientras el rey siga detrás, hay que mantener esa barrera.`,
            `${who} blocks the line of check from ${attacker} to ${king}. While the king remains behind it, that line needs a shield.`,
          ),
          [attacker, king],
        );
    }
  }
  function exchange() {
    if (m.captured) {
      if (
        learner === "w" &&
        m.lan === "d5c4" &&
        m.captured === "p" &&
        m.piece === "p" &&
        whitePawn("d4") &&
        !board.get("e4")
      )
        return note(
          t(
            "Las negras toman el peón lateral, pero al dejar d5 su peón pierde el control de e4. Eso te da espacio para ampliar el centro.",
            "Black takes the flank pawn, but leaving d5 gives up the pawn’s control over e4. You gain room to expand in the center.",
          ),
          ["e4", "c4"],
        );
      if (m.lan === "e5f4" && m.captured === "p" && m.piece === "p" && whitePawn("e4") && !board.get("d4"))
        return note(
          t(
            "Al aceptar el peón, las negras renuncian al control de d4 que ejercían desde e5. Vigila el peón de f4, que ahora controla g3 y e3.",
            "By taking the pawn, Black gives up the grip on d4 from e5. Watch the f4 pawn, which now covers g3 and e3.",
          ),
          ["d4", "f4"],
        );
      if (m.isEnPassant())
        return note(
          t(
            `La captura al paso responde al doble avance. El peón de ${to[0] + from[1]} desaparece aunque la captura termine en ${to}.`,
            `En passant counters the two-square push. The pawn on ${to[0] + from[1]} disappears even though the capturing pawn lands on ${to}.`,
          ),
          [to, to[0] + from[1]],
        );
      if (m.piece === "q" && center.includes(to) && from[1] === (color === "w" ? "1" : "8")) {
        const tempo = board
          .moves({ verbose: true })
          .find(
            (reply) =>
              (reply.piece === "n" || reply.piece === "b") &&
              reply.from[1] === (other === "w" ? "1" : "8") &&
              new Chess(reply.after).attackers(to, other).includes(reply.to),
          );
        if (tempo)
          return note(
            t(
              `La dama captura en ${to}, pero sale pronto. ${upper(names[tempo.piece][0])} de ${tempo.from} puede desarrollarse con una amenaza sobre ella.`,
              `The queen takes material on ${to} but comes out early. ${upper(names[tempo.piece][1])} on ${tempo.from} can develop with an attack on the queen.`,
            ),
            [to, tempo.from],
          );
      }
      if (target && value(target) > worth[m.piece])
        return note(
          t(
            `Además de capturar ${names[m.captured][0]} en ${to}, ${role} ataca ${unit(target)} de ${target}. Al calcular el cambio, cuenta también esa amenaza.`,
            `Besides capturing ${names[m.captured][1]} on ${to}, ${role} attacks ${unit(target)} on ${target}. Include that threat when weighing the trade.`,
          ),
          [target, to],
        );
      if (center.includes(to) && m.captured === "p")
        return note(
          t(
            `${who} elimina el peón central que controlaba ${previousCaptures(to, other, lang)}. Antes de contar material, revisa si se puede recapturar en ${to}.`,
            `${who} removes the central pawn that covered ${previousCaptures(to, other, lang)}. Before counting material, check for a recapture on ${to}.`,
          ),
          [to, ...board.attackers(to, other).slice(0, 1)],
        );
      if (color === learner) return fallback();
      const reply = board.moves({ verbose: true }).find((next) => next.to === to && next.captured);
      const side = color === "b" ? ["Las negras", "Black"] : ["Las blancas", "White"];
      return note(
        reply
          ? t(
              `${side[0]} eliminan ${names[m.captured][0]} de ${to}. Puedes responder al cambio desde ${reply.from}. Comprueba qué quedaría defendido tras la recaptura.`,
              `${side[1]} removes ${names[m.captured][1]} on ${to}. You can answer the trade from ${reply.from}. Check what would still be defended after recapturing.`,
            )
          : t(
              `${side[0]} toman ${names[m.captured][0]} de ${to}. Como no puedes recapturar allí de inmediato, busca una amenaza en otra parte del tablero.`,
              `${side[1]} takes ${names[m.captured][1]} on ${to}. Since you cannot recapture there immediately, look for a threat elsewhere on the board.`,
            ),
        reply ? [to, reply.from] : [to],
      );
    }
  }
  function tactics() {
    if (target && (m.piece === "b" || m.piece === "r" || m.piece === "q")) {
      const exposed = new Chess(m.after);
      for (const blocker of enemies) {
        const pinned = exposed.remove(blocker);
        if (!pinned) continue;
        const subject = (["k", "q"] as const)
          .flatMap((type) => exposed.findPiece({ color: other, type }))
          .find((s) => !covered.includes(s) && exposed.attackers(s, color).includes(to));
        exposed.put(pinned, blocker);
        if (!subject || (board.get(subject)?.type === "q" && worth[pinned.type] >= 9)) continue;
        const limit =
          board.get(subject)?.type === "k"
            ? t(
                "No puede apartarse de esa línea sin resolver la amenaza al rey.",
                "It cannot leave that line without addressing the threat to the king.",
              )
            : t(
                "Si se aparta, la dama quedará bajo ataque.",
                "Moving off that line would expose the queen to attack.",
              );
        return note(
          t(
            `Desde ${to}, ${role} clava ${unit(blocker)} de ${blocker} contra ${unit(subject)} de ${subject}. `,
            `From ${to}, ${role} pins ${unit(blocker)} on ${blocker} against ${unit(subject)} on ${subject}. `,
          ) + limit,
          [blocker, subject],
        );
      }
    }

    if (target && second)
      return note(
        t(
          `Desde ${to}, ${role} ataca ${target} y ${second} a la vez. Comprueba si una sola respuesta puede defender ambas piezas.`,
          `From ${to}, ${role} attacks ${target} and ${second} at once. Check if a single reply could defend both pieces.`,
        ),
        [target, second],
      );
  }
  function openingTheme() {
    // An allied blocker on the long diagonal limits the bishop's reach.
    if (!target && !guard && development && m.piece === "b") {
      const diagonals: Partial<Record<Square, Square[]>> = {
        g7: ["f6", "e5", "d4", "c3"],
        b7: ["c6", "d5", "e4", "f3"],
        g2: ["f3", "e4", "d5", "c6"],
        b2: ["c3", "d4", "e5", "f6"],
      };
      const diagonal = diagonals[to];
      if (diagonal) {
        const block = diagonal.find((s) => board.get(s));
        return block
          ? note(
              t(
                `El alfil se instala en la gran diagonal desde ${to}. Si ${unit(block)} de ${block} se aparta, aumentará su alcance.`,
                `The bishop takes the long diagonal from ${to}. Moving ${unit(block)} off ${block} would extend its reach.`,
              ),
              [block, to],
            )
          : note(
              t(
                `Desde ${to}, el alfil presiona el centro por la gran diagonal. Vigila a la vez ${diagonal[1]} y ${diagonal[2]}.`,
                `From ${to}, the bishop pressures the center along the long diagonal. It watches both ${diagonal[1]} and ${diagonal[2]}.`,
              ),
              diagonal.slice(1, 3),
            );
      }
    }
    if (
      learner === "w" &&
      m.lan === "f2f4" &&
      m.piece === "p" &&
      !board.get("g3") &&
      target === "e5" &&
      board.get("e5")?.type === "p" &&
      whitePawn("e4") &&
      !board.get("d4") &&
      board.get("e1")?.type === "k"
    )
      return note(
        t(
          "Ofreces el peón de f4 para desviar al de e5 y ganar espacio en d4. El precio es abrir la diagonal hacia tu rey.",
          "You offer the f4 pawn to deflect the e5 pawn and gain room on d4. The price is an open diagonal toward your king.",
        ),
        ["e5", "d4"],
      );
    if (
      m.lan === "g1f3" &&
      m.piece === "n" &&
      !target &&
      board.get("f4")?.color === "b" &&
      !board.get("f2") &&
      !board.get("g3") &&
      board.get("e1")?.type === "k"
    )
      return note(
        t(
          "El caballo vigila h4, desde donde las negras podrían dar jaque por la diagonal abierta hacia e1. También sostiene d4.",
          "The knight watches h4, a potential checking square on the open diagonal to e1. It also supports d4.",
        ),
        ["h4", "d4"],
      );
    if (
      m.lan === "b7b6" &&
      m.piece === "p" &&
      !target &&
      board.get("c8")?.type === "b" &&
      board.get("c8")?.color === "b"
    )
      return note(
        t(
          "Las negras preparan la salida del alfil por b7. Desde allí apuntará hacia e4 por la gran diagonal.",
          "Black prepares to develop the bishop on b7. From there it will aim toward e4 along the long diagonal.",
        ),
        ["b7", "e4"],
      );
    if (
      learner === "w" &&
      m.lan === "c2c4" &&
      m.piece === "p" &&
      !target &&
      whitePawn("d4") &&
      !board.get("d5")
    )
      return note(
        t(
          "Ganas espacio junto al peón de d4. El peón lateral dificulta que las negras ocupen d5 con un peón central.",
          "You gain space alongside the d4 pawn. Your flank pawn makes it harder for Black to occupy d5 with a central pawn.",
        ),
        ["d4", "d5"],
      );
    if (
      learner === "w" &&
      !target &&
      m.lan === "c7c5" &&
      m.piece === "p" &&
      whitePawn("c4") &&
      !board.get("d4")
    )
      return note(
        t(
          "Las negras imitan tu control del centro desde el flanco. Tu peón de c4 vigila d5 y el suyo de c5 disputa d4.",
          "Black mirrors your pressure from the flank. Your c4 pawn watches d5 and Black’s c5 pawn contests d4.",
        ),
        ["d4", "d5"],
      );
    if (!target && m.lan === "b1c3" && m.piece === "n" && whitePawn("c4") && !board.get("d5"))
      return note(
        t(
          "El caballo y el peón de c4 vigilan juntos d5. El caballo también cubre e4, así que influye en el centro por dos vías.",
          "The knight and c4 pawn watch d5 together. The knight also covers e4, influencing the center in two ways.",
        ),
        ["d5", "e4"],
      );
    const familiar = motif(board, m.lan, lang);
    if (familiar && (!target || m.piece !== "p" || board.get(target)?.type === "p")) {
      // One fixed language for square order, so translating never changes the diagram.
      const squares = lang === "es" ? familiar : motif(board, m.lan, "es");
      const marks = Array.from(new Set(squares.match(/[a-h][1-8]/g) ?? []));
      return note(familiar, marks.length ? marks.slice(0, 3) : [to]);
    }
  }
  // A forcing move takes priority over a general development motif.
  const concrete = kingSafety() ?? exchange() ?? tactics() ?? openingTheme();
  if (concrete) return concrete;
  if (target) {
    const guards = board.attackers(target, other);
    const answer = guards.length
      ? t(`Desde ${guards[0]} hay apoyo para ${target}.`, `There is support for ${target} from ${guards[0]}.`)
      : t(
          `La pieza de ${target} no tiene defensa directa.`,
          `The piece on ${target} has no direct defender.`,
        );
    const action = development
      ? t("se desarrolla con un ataque sobre", "develops with an attack on")
      : escaped
        ? t(`escapa de la presión en ${from} y ataca`, `escapes pressure on ${from} and targets`)
        : t(`de ${to} presiona`, `on ${to} pressures`);
    return note(
      t(
        `${who} ${action} ${unit(target)} de ${target}. ${answer}`,
        `${who} ${action} ${unit(target)} on ${target}. ${answer}`,
      ),
      [target, ...guards.slice(0, 1)],
    );
  }
  if (guard) {
    const [attacker] = board.attackers(guard, other);
    return note(
      t(
        `${who} refuerza ${unit(guard)} de ${guard} frente a la presión desde ${attacker}. Ahora cuenta con apoyo desde ${to}.`,
        `${who} reinforces ${unit(guard)} on ${guard} against the pressure from ${attacker}. It now has support from ${to}.`,
      ),
      [guard, attacker],
    );
  }
  if (development && board.getCastlingRights(color).k && (from[0] === "g" || from[0] === "f")) {
    const rank = from[1];
    const route = [`f${rank}` as Square, `g${rank}` as Square];
    if (route.every((s) => !board.get(s)))
      return note(
        t(
          `${who} deja libre la última casilla entre el rey y la torre de h${rank}. El enroque corto exige que el rey no pase por jaque.`,
          `${who} clears the last square between the king and the h${rank} rook. Castling short also requires a safe path for the king.`,
        ),
        route,
      );
  }
  if (m.piece === "p") {
    const bishop = board.attackers(from, color).find((s) => board.get(s)?.type === "b");
    if (bishop && central)
      return note(
        t(
          `El peón cubre ${central} desde ${to}. Al despejar ${from}, deja una diagonal libre para el alfil de ${bishop}.`,
          `The pawn covers ${central} from ${to}. Clearing ${from} also frees a diagonal for the bishop on ${bishop}.`,
        ),
        [central, bishop],
      );
    const ally = friends.find((s) => board.get(s)?.type === "p");
    if (ally)
      return note(
        t(
          `El peón de ${to} sostiene al de ${ally} en diagonal. La cadena se debilitaría si el peón de apoyo se alejara.`,
          `The pawn on ${to} supports the one on ${ally} diagonally. Moving the supporting pawn away would weaken the chain.`,
        ),
        [ally, to],
      );
  }
  const key = central ?? friends[0] ?? covered[0];
  if (!key) return fallback();
  const action = escaped
    ? t(`sale de la presión en ${from}`, `escapes pressure on ${from}`)
    : development
      ? t(`sale de ${from} para entrar en juego`, `comes into play from ${from}`)
      : center.includes(to)
        ? t(`ocupa el centro en ${to}`, `claims a central post on ${to}`)
        : t(`se sitúa en ${to}`, `takes up a post on ${to}`);
  const effect =
    board.get(key)?.color === color
      ? t(`protege ${unit(key)} de ${key}`, `defends ${unit(key)} on ${key}`)
      : t(`controla ${key}`, `covers ${key}`);
  const [rival] = board.attackers(key, other);
  const detail = rival
    ? t(
        ` ${other === "w" ? "Las blancas" : "Las negras"} también la disputan desde ${rival}.`,
        ` ${other === "w" ? "White" : "Black"} also contests that square from ${rival}.`,
      )
    : !board.get(key)
      ? t(
          ` Eso dificulta que una pieza rival se instale allí.`,
          ` That makes it harder for an opposing piece to settle there.`,
        )
      : "";
  return note(`${who} ${action}${t(" y ", " and ")}${effect}.${detail}`, rival ? [key, rival] : [key]);
}

// Only called on the four central squares, so both files exist.
function previousCaptures(s: Square, side: "w" | "b", lang: Lang) {
  const rank = Number(s[1]) + (side === "w" ? 1 : -1);
  return [-1, 1]
    .map((i) => String.fromCharCode(s.charCodeAt(0) + i) + rank)
    .join(lang === "es" ? " y " : " and ");
}

export function whiteReason(line: AtlasLine, ply: number, lang: Lang, elo: number): Reason {
  const fen = line.fens[ply];
  const san = line.moves[ply];
  if (!fen || !san) throw new RangeError("Ply outside opening");
  const board = new Chess(fen);
  const m = board.move(san, { strict: true });
  if (line.warnings[ply]) {
    // Don't give away a mating reply or invite the student to play Black.
    if (line.recommendations[ply + 1]?.[1].endsWith("#"))
      return {
        why:
          lang === "es"
            ? "El avance deja expuesta la diagonal hacia tu rey y permite mate en una jugada. Busca cómo detener el ataque antes de avanzar."
            : "The push exposes the diagonal to your king and allows mate in one. Look for a defense before advancing.",
        marks: [m.from, board.findPiece({ type: "k", color: m.color })[0]],
      };
    const why =
      m.color === "w"
        ? teach(line, ply, lang, elo)
        : (lang === "es"
            ? `Las negras pierden terreno. Stockfish prefiere ${line.warnings[ply][0]}. `
            : `Black loses ground. Stockfish prefers ${line.warnings[ply][0]}. `) +
          describePosition(board, m, lang).why;
    return { why, marks: [m.to] };
  }
  return describePosition(board, m, lang);
}
