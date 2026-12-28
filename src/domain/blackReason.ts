import { Chess, type Move, type Square } from "chess.js";
import type { Lang } from "./courses";
import type { AtlasLine } from "./eco";
import { notation } from "./notation";
import { describePosition, type PositionNote, type Reason } from "./whiteReason";

// White moves without prompting. Explain what changed for the player facing it.
// The remaining first moves already have side-neutral descriptions.
const first: Record<string, PositionNote> = {
  e4: [
    ["d5", "f1"],
    "Las blancas ocupan el centro y controlan d5. El peón deja libre e2 para que salgan el alfil de f1 y la dama.",
    "White takes the center and controls d5. Clearing e2 opens diagonals for the bishop on f1 and the queen.",
  ],
  d4: [
    ["e5", "d1", "c1"],
    "Las blancas controlan e5 y abren la diagonal del alfil de c1. La dama de d1 ya protege el peón de d4.",
    "White covers e5 and opens the diagonal for the c1 bishop. The queen on d1 already protects the pawn on d4.",
  ],
  c4: [
    ["d5", "d7"],
    "El peón de c4 controla d5. Si avanzas allí, las blancas podrán cambiar su peón lateral por uno de tus peones centrales.",
    "The c4 pawn controls d5. If you push there, White can exchange a flank pawn for one of your central pawns.",
  ],
  Nf3: [
    ["e5", "d4"],
    "El caballo blanco vigila e5 y sostiene un futuro avance a d4. Las blancas aún pueden elegir dónde colocar sus peones centrales.",
    "White’s knight covers e5 and supports a later push to d4. White has yet to commit either central pawn.",
  ],
  b3: [
    ["b2", "e5"],
    "Las blancas reservan b2 para el alfil de c1. Desde allí podrá disputar e5, así que cuenta los defensores antes de ocupar esa casilla.",
    "White makes room for the c1 bishop on b2. It can contest e5 from there, so count defenders before occupying that square.",
  ],
  b4: [
    ["c5", "b2"],
    "Las blancas ganan espacio en el flanco de dama y despejan b2 para el alfil. Su peón de b4 controla c5, pero está sin defender.",
    "White gains queenside space and clears b2 for the bishop. The b4 pawn covers c5 but has no defender.",
  ],
  c3: [
    ["d4", "b1"],
    "El peón de c3 apoyará un futuro avance blanco a d4. De momento impide que el caballo de b1 salga por c3.",
    "The c3 pawn backs a future d4 push. For now it blocks the b1 knight’s path to c3.",
  ],
  d3: [
    ["e4", "c1"],
    "El peón blanco sostiene e4 y da salida al alfil de c1. Tienes tiempo para ocupar el centro antes de que se forme una pareja de peones blancos.",
    "The white pawn supports e4 and frees the c1 bishop. You have time to occupy the center before White establishes two pawns there.",
  ],
  f3: [
    ["e4", "e1"],
    "Las blancas preparan e4, pero ocupan la salida del caballo de g1 y dejan abierta la diagonal hacia su rey en e1.",
    "White prepares e4, but blocks the g1 knight’s natural square and opens a diagonal toward the white king on e1.",
  ],
  f4: [
    ["e5", "e1"],
    "Las blancas disputan e5 desde el flanco. El avance deja libre f2, una casilla que protegía la diagonal hacia el rey de e1.",
    "White contests e5 from the flank. The pawn leaves f2, exposing the diagonal toward the king on e1.",
  ],
  g3: [
    ["g2", "d5"],
    "Las blancas preparan la salida del alfil a g2. Desde allí apuntará hacia d5 y, más lejos, hacia tu torre de a8.",
    "White prepares to develop the bishop on g2. It will aim toward d5 and, farther down the diagonal, your rook on a8.",
  ],
  g4: [
    ["g4", "f5"],
    "El peón blanco de g4 vigila f5, pero está indefenso. También se aleja del lugar donde el rey blanco podría enrocar.",
    "White’s g4 pawn covers f5 but is undefended. It also moves away from the white king’s potential castling shelter.",
  ],
  h3: [
    ["g4", "d5"],
    "Las blancas controlan g4 para dificultar la entrada de tus piezas. Al no ocupar aún el centro, te dan tiempo para disputarlo.",
    "White covers g4 to keep your pieces away. By leaving the center unoccupied, White gives you time to contest it.",
  ],
  h4: [
    ["g5", "g1"],
    "El peón blanco gana espacio y vigila g5. Si las blancas enrocan corto, les faltará ese peón junto al rey.",
    "White gains space and covers g5. If White castles short, the h-pawn will be far from the king.",
  ],
};

// A single ply by either color, so every piece referred to on its home
// square still exists. These lines complement the position-indexed notes in
// coach-ideas, which already address Black directly on Black's turn.
function openingReply(white: string, san: string, after: boolean): PositionNote | undefined {
  switch (san) {
    case "Nf6":
      if (white === "e4")
        return [
          ["e4", "e5"],
          "Atacas el peón de e4 para tentarlo a avanzar. Si llega a e5, atacará tu caballo, pero también se alejará de su base.",
          "You attack e4 to tempt the pawn forward. A push to e5 attacks your knight but stretches White’s pawn formation.",
        ];
      return white === "d4" && after
        ? [
            ["e4", "d5"],
            "Tu caballo ya cubre e4 y d5. Puedes disputar el centro con piezas mientras decides dónde colocar los peones de d y e.",
            "Your knight now covers e4 and d5. You can contest the center with pieces while keeping both central pawns flexible.",
          ]
        : [
            ["e4", "d5"],
            "Desarrollas el caballo y controlas e4. Así dificultas que las blancas formen un centro de peones en d4 y e4 sin comprometer tu peón de d7.",
            "You develop the knight and cover e4. This makes a white pawn center on d4 and e4 harder to build while leaving your d7 pawn free.",
          ];
    case "Nc6":
      return white === "d4"
        ? [
            ["d4", "c7"],
            "Presionas el peón de d4 con el caballo. En c6, sin embargo, impide que tu peón de c7 se sume al ataque con un avance a c5.",
            "You pressure the d4 pawn with the knight. On c6, though, it blocks your c7 pawn from joining the attack with a push to c5.",
          ]
        : [
            ["d4", "e5"],
            "El caballo controla d4 y apoya un avance a e5. El coste es bloquear de momento a tu peón de c7.",
            "The knight covers d4 and supports a push to e5. The cost is blocking your c7 pawn for now.",
          ];
    case "d5":
      if (white === "e4")
        return [
          ["e4", "d8"],
          "Atacas e4 antes de que las blancas lo defiendan. Si cambian en d5, tu dama puede recapturar, aunque quedará expuesta a ataques.",
          "You attack e4 before White defends it. If White trades on d5, your queen can recapture, though she may become a target.",
        ];
      if (white === "g4")
        return [
          ["g4", "c8"],
          "Ocupas el centro y despejas la diagonal del alfil de c8. Sigue su recorrido hasta el peón blanco indefenso en g4.",
          "You take the center and clear the c8 bishop’s diagonal. Follow it to White’s undefended pawn on g4.",
        ];
      if (white === "c4")
        return [
          ["c4", "d8"],
          "Disputas el centro de inmediato, pero el peón de c4 ya ataca d5. Antes de recapturar con la dama, valora el tiempo que costará retirarla.",
          "You contest the center immediately, but the c4 pawn already attacks d5. Before recapturing with your queen, weigh the time it could take to retreat.",
        ];
      if ((white === "d4" || white === "Nf3") && !after) return;
      return [
        ["e4", "c8"],
        "El peón en d5 dificulta el avance blanco a e4. Al dejar d7 libre, das al alfil de c8 una vía para salir antes de jugar e6.",
        "The pawn on d5 makes e4 harder for White. Clearing d7 gives the c8 bishop a way out before a possible e6 push.",
      ];
    case "e5":
      if (white === "e4" && !after) return;
      if (white === "Nf3")
        return [
          ["f3", "e5"],
          "Ofreces un peón al caballo de f3. Si las blancas aceptan, tendrás que ganar tiempo atacando al caballo para compensar el material.",
          "You offer a pawn to the knight on f3. If White accepts, gaining time by attacking the knight will be important to compensate for the material.",
        ];
      if (white === "d4" || white === "f4")
        return [
          [white, "f8"],
          "Ofreces un peón para desviar al peón blanco y abrir la diagonal del alfil de f8. Si las blancas capturan en e5, tendrás que justificar el material con actividad.",
          "You offer a pawn to divert White’s pawn and free the f8 bishop. If White takes on e5, you will need activity to compensate for the material.",
        ];
      if (white === "b4")
        return [
          ["f8", "b4"],
          "El avance central abre el camino del alfil de f8 a b4. El peón blanco de ese flanco queda bajo ataque.",
          "Your central push opens the path from f8 to b4 for the bishop. White’s flank pawn is now under attack.",
        ];
      return [
        ["d4", "f8"],
        "Tu peón controla d4 y abre la diagonal del alfil de f8. Si las blancas quieren ocupar d4, tendrán que preparar el cambio de peones.",
        "Your pawn controls d4 and opens the f8 bishop’s diagonal. White needs to account for a pawn trade before occupying d4.",
      ];
    case "c5":
      if (white === "e4" && !after) return;
      if (white === "c4")
        return [
          ["d4", "d5"],
          "Respondes de forma simétrica. El peón blanco controla d5 y el tuyo disputa d4. Ambos bandos pueden preparar la ruptura con su peón de dama.",
          "You mirror White’s setup. The white pawn controls d5 and yours contests d4. Both sides can prepare a break with the d-pawn.",
        ];
      if (white === "d4")
        return [
          ["d4", "e5"],
          "Atacas el peón de d4 desde el flanco. Si avanza a d5, ya no controlará e5 y podrás buscar una ruptura contra ese centro.",
          "You attack d4 from the flank. If the pawn advances to d5, it stops controlling e5 and you can look for a break against that center.",
        ];
      return [
        ["d4", "c7"],
        "Desde c5 disputas d4 sin mover tus peones centrales. Al despejar c7, la dama también tiene una ruta hacia b6 o a5.",
        "From c5 you contest d4 without moving your central pawns. Clearing c7 also gives the queen a path toward b6 or a5.",
      ];
    case "c6":
      if (white === "e4" && !after) return;
      return [
        ["d5", "c8"],
        "El peón de c6 sostiene el avance a d5. Cuando el peón de dama se mueva, el alfil de c8 podrá salir sin tropezar con un peón en e6.",
        "The c6 pawn backs a push to d5. Once the d-pawn moves, the c8 bishop can come out without running into a pawn on e6.",
      ];
    case "e6":
      if (white === "e4" && !after) return;
      return [
        ["d5", "f8"],
        "Puedes ocupar d5 con apoyo del peón de e6. Si las blancas capturan allí, podrás recapturar con el peón y dejar la dama en casa.",
        "You can occupy d5 with support from the e6 pawn. If White takes there, the pawn can recapture while your queen stays home.",
      ];
    case "d6":
      return [
        ["e5", "c8"],
        "El peón de d6 controla e5 y libera al alfil de c8. Tu caballo podrá salir a f6 con menos riesgo de que lo eche un peón blanco.",
        "The d6 pawn covers e5 and frees the c8 bishop. Your knight can come to f6 with less danger of being driven off by a pawn.",
      ];
    case "f5":
      return white === "e4" || white === "g4"
        ? [
            [white, "e8"],
            "Tu peón de f5 ataca al peón blanco, pero las blancas pueden capturarlo. Al dejar f7 vacío también debilitas la diagonal hacia tu rey.",
            "Your f5 pawn attacks White’s pawn, but White can take it. Clearing f7 also weakens the diagonal to your king.",
          ]
        : [
            ["e4", "e8"],
            "Desde f5 impides que las blancas ocupen e4 sin contar con un cambio. A cambio, dejas más expuesta la diagonal que llega a tu rey por f7.",
            "From f5 you contest a white push to e4. The trade-off is a weaker diagonal toward your king through f7.",
          ];
    case "g6":
      return [
        ["g7", "d4"],
        "Dejas g7 para el alfil de f8. Desde allí apuntará hacia d4 por la diagonal larga, aunque un caballo en f6 limitaría su alcance.",
        "You free g7 for the f8 bishop. From there it will aim toward d4 on the long diagonal, though a knight on f6 would limit its reach.",
      ];
    case "b6":
      return [
        ["b7", "e4"],
        "Preparas la salida del alfil de c8 a b7. Desde allí podrá disputar e4 a distancia mientras tus peones centrales siguen en casa.",
        "You prepare to bring the c8 bishop to b7. It can contest e4 from a distance while your central pawns stay home.",
      ];
    case "f6":
      return [
        ["e5", "g8"],
        "El peón sostiene e5, pero quita al caballo de g8 su salida habitual y abre la diagonal hacia tu rey. Compara el coste con desarrollar una pieza.",
        "The pawn supports e5 but takes away the g8 knight’s natural square and opens the diagonal to your king. Compare the cost with developing a piece.",
      ];
    case "g5":
      return [
        ["f4", "g7"],
        "Ganas espacio y despejas g7 para el alfil, pero el peón avanzado queda sin apoyo. Si enrocas corto tendrás menos protección.",
        "You gain space and clear g7 for the bishop, but the advanced pawn has no support. Castling short would leave you with less shelter.",
      ];
    case "b5":
      return [
        ["c4", "b7"],
        "Ganas espacio en el flanco de dama y liberas b7 para el alfil. El peón de b5 controla c4, pero ninguna de tus piezas lo defiende.",
        "You gain queenside space and clear b7 for the bishop. The b5 pawn covers c4, but none of your pieces protects it.",
      ];
    case "h5":
    case "a5": {
      const side = san === "h5";
      return side
        ? [
            ["g4", "h8"],
            "El peón de torre controla g4 y gana espacio. Todavía no influye en el centro y queda lejos de tu futuro enroque corto.",
            "The rook pawn controls g4 and gains space. It has no central influence yet and is far from a possible kingside castle.",
          ]
        : [
            ["b4", "a8"],
            "El peón de torre disputa b4, una vía de expansión para las blancas. El centro sigue sin apoyo de tus peones.",
            "The rook pawn contests b4, a route for White’s expansion. Your pawns have yet to contest the center.",
          ];
    }
    case "h6":
      return [
        ["g5", "g8"],
        "Controlas g5 para frenar una futura incursión de un caballo o alfil blanco. El caballo de g8 sigue sin desarrollar.",
        "You cover g5 to discourage a future incursion by a white knight or bishop. Your g8 knight has yet to develop.",
      ];
    case "Na6":
    case "Nh6":
      return san === "Na6"
        ? [
            ["b4", "c5"],
            "Desde a6 tu caballo puede buscar b4 o c5. Necesita otro salto para participar en el centro.",
            "From a6 your knight can head for b4 or c5. It needs another jump to influence the center.",
          ]
        : [
            ["g4", "f5"],
            "El caballo controla g4 y f5 sin estorbar al peón de f7. Desde el borde aún no influye en el centro.",
            "The knight covers g4 and f5 without blocking your f7 pawn. From the edge it still has no central influence.",
          ];
  }
}

// These plans depend on the precise move order. Never borrow a main line's
// explanation after the opponent has deviated, even within the same family.
const caro = "e4 c6 d4 d5 Nd2";
const grunfeld = "d4 Nf6 c4 g6 Nc3 d5";
const french = "e4 e6 d4 d5 e5 c5 c3 Nc6 Nf3 Qb6";
const kingsIndian = "d4 Nf6 c4 g6 Nc3 Bg7 e4 d6 Nf3 O-O Be2 e5";
const plans: Record<string, PositionNote> = {
  [`${caro} dxe4`]: [
    ["d2", "c8"],
    "Cambias tu peón de d5 por el de e4. Si el caballo de d2 recaptura, podrás sacar el alfil de c8 atacándolo desde f5.",
    "You trade your d5 pawn for White’s e4 pawn. If the d2 knight recaptures, you can develop the c8 bishop with an attack from f5.",
  ],
  [`${caro} dxe4 Nxe4`]: [
    ["e4", "f6"],
    "El caballo blanco recupera el peón y se centraliza. Desde e4 puede cambiarse por un caballo que saques a f6.",
    "White’s knight recovers the pawn and takes a central post. From e4 it can trade for a knight you develop on f6.",
  ],
  [`${caro} dxe4 Nxe4 Bf5`]: [
    ["e4", "e6"],
    "Sacas el alfil con una amenaza sobre el caballo de e4. Ahora puedes jugar e6 sin encerrar el alfil dentro de tu cadena de peones.",
    "You bring the bishop out with an attack on the e4 knight. Now you can play e6 without trapping the bishop behind your pawn chain.",
  ],
  [`${caro} dxe4 Nxe4 Bf5 Ng3 Bg6 h4`]: [
    ["h5", "g6"],
    "Las blancas quieren avanzar a h5 y atacar tu alfil de g6. Observa que tu propio peón todavía ocupa h7, una posible retirada para el alfil.",
    "White wants to push to h5 and attack your bishop on g6. Notice that your own pawn still occupies h7, a potential retreat for that bishop.",
  ],
  [french]: [
    ["b2", "d4"],
    "Presionas b2 y colocas la dama detrás del peón de c5. Si ese peón sale de la diagonal, la dama apuntará directamente a d4.",
    "You pressure b2 and place your queen behind the c5 pawn. Once that pawn clears the diagonal, the queen will attack d4 directly.",
  ],
  [`${french} a3`]: [
    ["b4", "c5"],
    "El peón de a3 prepara b4. Ese avance atacaría tu peón de c5 y ganaría espacio en el flanco donde está tu dama.",
    "The a3 pawn prepares b4. That push would attack your c5 pawn and gain space on the wing where your queen stands.",
  ],
  [grunfeld]: [
    ["c4", "f6"],
    "Provocas un cambio antes de sacar el alfil a g7. Si el peón de c4 captura en d5, el caballo de f6 puede recapturar y despejar la gran diagonal.",
    "You invite a trade before developing your bishop on g7. If the c4 pawn takes on d5, the f6 knight can recapture and clear the long diagonal.",
  ],
  [`${grunfeld} cxd5 Nxd5 e4 Nxc3 bxc3`]: [
    ["c3", "d4"],
    "El peón blanco que recaptura en c3 sostiene d4. Las blancas ganan un centro amplio, pero ese centro también le dará un objetivo a tu alfil cuando salga a g7.",
    "White’s recapture on c3 reinforces d4. White has gained a broad center, but it will also give your bishop a target once it reaches g7.",
  ],
  [kingsIndian]: [
    ["d4", "d6"],
    "Con el apoyo de d6, atacas d4. Si las blancas avanzan a d5, el centro se cerrará y podrás buscar juego en el flanco de rey.",
    "Supported by d6, you attack d4. If White pushes to d5, the center will close and you can seek play on the kingside.",
  ],
  [`${kingsIndian} O-O Nc6 d5 Ne7 b4`]: [
    ["c5", "c4"],
    "Las blancas preparan c5 con el apoyo del peón de b4. El centro está cerrado, así que vigila cuánto tardarán en abrir el flanco de dama.",
    "White prepares c5 with support from the b4 pawn. With the center closed, watch how quickly White can open the queenside.",
  ],
  "e4 e5 Nf3 Nc6 Bb5 a6 Ba4 Nf6 O-O Be7 Re1 b5": [
    ["a4", "c6"],
    "Atacas el alfil de a4 y cortas su diagonal hacia tu caballo de c6. Así conservas al defensor de e5 y ganas espacio en el flanco de dama.",
    "You attack the a4 bishop and block its diagonal to your c6 knight. This preserves a defender of e5 while gaining queenside space.",
  ],
};

// Prefer a concrete threat, check or capture to an opening theme. A position
// may be reached by several move orders, so inspect the pieces in place.
function whiteIntent(board: Chess, move: Move): PositionNote | undefined {
  const { lan, piece, to } = move;
  const pawn = (square: Square, color: "w" | "b") =>
    board.get(square)?.type === "p" && board.get(square)?.color === color;
  const hits = (sq: Square) => board.attackers(sq, "w").includes(to);
  if (pawn("f7", "b") && hits("f7") && (piece === "q" || piece === "b" || piece === "n")) {
    const attackers = board.attackers("f7", "w");
    const defenders = board.attackers("f7", "b");
    if (attackers.length === 2 && defenders.length === 1 && board.get(defenders[0])?.type === "k") {
      const partner = attackers.find((s) => s !== to);
      if (partner)
        return [
          ["f7", partner],
          "Las blancas ya atacan f7 con dos piezas y solo tu rey lo defiende. Comprueba si puedes cortar una de esas líneas o añadir otra defensa.",
          "White already attacks f7 twice and only your king defends it. Check whether you can block an attack or add a defender.",
        ];
    }
    if (
      piece === "b" &&
      to === "c4" &&
      attackers.length === 1 &&
      defenders.length === 1 &&
      board.get(defenders[0])?.type === "k"
    )
      return [
        ["f7", "d5", "e6"],
        "El alfil apunta a tu peón de f7 por d5 y e6. Solo tu rey lo defiende. Vigila si otro atacante blanco se une al alfil.",
        "The bishop eyes your f7 pawn through d5 and e6. Only your king guards it. Watch for another white attacker joining the bishop.",
      ];
  }
  if (move.captured) {
    if (
      move.lan === "f3d4" &&
      piece === "n" &&
      move.captured === "p" &&
      !board.get("c7") &&
      !board.get("b5") &&
      pawn("e4", "w") &&
      pawn("e7", "b")
    )
      return [
        ["e6", "b5"],
        "El caballo blanco recupera el peón sin exponer la dama. Desde d4 puede saltar a b5 y controla e6.",
        "White’s knight recovers the pawn without exposing the queen. From d4 it can jump to b5 and controls e6.",
      ];
    return;
  }
  if (piece === "p") {
    if (lan === "d2d4" && pawn("e4", "w") && !board.get("c5") && !board.get("d5") && !board.get("e5"))
      return [
        ["d5", "e5"],
        "Los peones blancos de d4 y e4 controlan e5 y d5. Observa cuál de ellos puedes presionar antes de que las blancas afiancen el centro.",
        "White’s d4 and e4 pawns cover e5 and d5. Look for a pawn you can pressure before White stabilizes the center.",
      ];
    if (
      lan === "d2d4" &&
      pawn("c5", "b") &&
      board.get("f3")?.type === "n" &&
      board.attackers("d4", "w").includes("f3")
    )
      return [
        ["c5", "f3"],
        "El peón de d4 propone un cambio al tuyo de c5. El caballo blanco de f3 ya cubre d4, así que la dama puede quedarse atrás.",
        "White’s d4 pawn offers a trade with your c5 pawn. The white knight on f3 already covers d4 so the queen can stay home.",
      ];
    if (lan === "c2c4" && pawn("d4", "w")) {
      if (pawn("d5", "b") && !board.get("e4") && (pawn("e2", "w") || pawn("e3", "w")))
        return [
          ["d5", "e4"],
          "El peón de c4 ataca d5. Si aceptas el cambio en c4, tu peón dejará de controlar e4 y las blancas podrán ampliar su centro.",
          "The c4 pawn attacks d5. If you take on c4, your pawn will stop covering e4 and White can expand in the center.",
        ];
      if (!board.get("d5") && !board.get("b5"))
        return [
          ["d5", "d4"],
          "Al lado del peón de d4, el de c4 disputa d5. Si juegas allí, tendrás que contar con un cambio de tu peón central por uno lateral.",
          "Alongside the d4 pawn, the c4 pawn contests d5. A push there may mean trading your central pawn for a flank pawn.",
        ];
    }
    if (lan === "e4e5" && pawn("d4", "w") && pawn("d5", "b") && !board.get("f6"))
      return [
        ["f6", "d4"],
        "El peón blanco de e5 te quita f6 para el caballo. La base de esa cadena está en d4. Si la debilitas, e5 perderá apoyo.",
        "White’s e5 pawn takes f6 away from your knight. The base of that chain is on d4. Weakening it undermines e5.",
      ];
    if (
      lan === "e2e3" &&
      pawn("d4", "w") &&
      board.get("f4")?.type === "b" &&
      board.get("f4")?.color === "w" &&
      board.get("f1")?.type === "b"
    )
      return [
        ["d4", "f1"],
        "El peón de e3 refuerza d4 y abre la diagonal del alfil de f1. El otro alfil blanco ya está en f4, fuera de la cadena de peones.",
        "The e3 pawn reinforces d4 and frees the f1 bishop. White’s other bishop is already outside the pawn chain on f4.",
      ];
    if (lan === "c2c3" && pawn("d4", "w") && pawn("e3", "w"))
      return [
        ["d4", "e3"],
        "Las blancas completan el triángulo de peones. Tanto c3 como e3 sostienen d4. Si capturas allí, observa qué peón recaptura.",
        "White completes the pawn triangle. Both c3 and e3 support d4. If you trade there, watch which pawn recaptures.",
      ];
    if (
      lan === "c2c3" &&
      pawn("d2", "w") &&
      !board.get("d4") &&
      !board.get("b4") &&
      board.get("b1")?.type === "n"
    )
      return [
        ["d4", "b1"],
        "Las blancas preparan d4 con apoyo de un peón para poder recapturar allí. Mientras tanto, el caballo de b1 no puede salir por c3.",
        "White prepares d4 with pawn support for a possible recapture. Meanwhile the b1 knight cannot develop via c3.",
      ];
    if (
      lan === "f2f4" &&
      pawn("e5", "b") &&
      pawn("e4", "w") &&
      !board.get("d4") &&
      board.get("e1")?.type === "k"
    )
      return [
        ["e5", "e1"],
        "Las blancas ofrecen el peón de f4 para desviar al tuyo de e5 y ocupar d4. Al avanzar el peón de f también debilitan la diagonal hacia su rey.",
        "White offers the f4 pawn to lure your e5 pawn away and take d4. Moving the f-pawn also weakens the diagonal toward White’s king.",
      ];
  }
  if (piece === "n") {
    if (lan === "g1f3" && pawn("e5", "b") && !board.get("d4") && (pawn("d2", "w") || pawn("d3", "w")))
      return [
        ["e5", "d4"],
        "El caballo blanco ataca tu peón de e5 y sostiene un futuro avance a d4. Puedes buscar una defensa del peón o un contraataque.",
        "White’s knight attacks your e5 pawn and backs a later d4 push. Look for a defense of the pawn or a counterattack.",
      ];
    if (lan === "g1f3" && pawn("c5", "b") && pawn("d2", "w") && !board.get("d4") && !board.get("e5"))
      return [
        ["d4", "c5"],
        "El caballo blanco apoya el avance a d4. Si tu peón de c5 captura allí, el caballo ya estará en posición de recapturar.",
        "White’s knight backs a push to d4. If your c5 pawn captures there, the knight is already in position to recapture.",
      ];
    if (lan === "g1f3" && pawn("d4", "w") && !board.get("e5") && pawn("d5", "b"))
      return [
        ["d4", "e5"],
        "El caballo sostiene d4 y refuerza el control blanco de e5. Ahora tendrás que contar con dos piezas que vigilan esa casilla.",
        "The knight guards d4 and reinforces White’s control of e5. You now have to account for two pieces covering that square.",
      ];
    if (lan === "b1c3" && pawn("c4", "w") && pawn("d5", "b"))
      return [
        ["d5", "e4"],
        "El caballo se suma al peón de c4 contra tu peón de d5. También controla e4, donde las blancas podrían buscar espacio.",
        "The knight joins the c4 pawn in attacking your d5 pawn. It also covers e4, where White may seek space.",
      ];
    if (
      lan === "b1c3" &&
      pawn("e4", "w") &&
      board.get("f6")?.type === "n" &&
      board.get("f6")?.color === "b" &&
      !board.get("d5")
    )
      return [
        ["e4", "d5"],
        "El caballo de c3 protege e4 de tu caballo de f6 y controla d5. Fíjate en quién puede ocupar esa casilla.",
        "The c3 knight protects e4 against your f6 knight and covers d5. Watch who can occupy that square.",
      ];
  }
  if (
    lan === "c1f4" &&
    piece === "b" &&
    pawn("d4", "w") &&
    pawn("b2", "w") &&
    !board.get("e5") &&
    !board.get("g5")
  )
    return [
      ["e5", "b2"],
      "El alfil se une al peón de d4 para vigilar e5. Al salir de c1 ha dejado de defender b2, un posible objetivo para tu dama.",
      "The bishop joins the d4 pawn in controlling e5. By leaving c1 it has stopped defending b2, a potential target for your queen.",
    ];
}

function blackPlan(board: Chess, m: Move): PositionNote | undefined {
  const pawn = (square: Square, color: "w" | "b") =>
    board.get(square)?.color === color && board.get(square)?.type === "p";
  if (m.piece === "p") {
    if (
      m.lan === "d7d5" &&
      pawn("f7", "b") &&
      board.get("c4")?.type === "b" &&
      board.get("c4")?.color === "w" &&
      !board.get("e6") &&
      pawn("e4", "w")
    )
      return [
        ["c4", "f7", "e4"],
        "Con el peón de d5 cortas la diagonal del alfil de c4 hacia f7. Al mismo tiempo atacas al alfil y al peón de e4.",
        "The d5 pawn cuts the c4 bishop’s diagonal to f7. At the same time, it attacks both the bishop and the e4 pawn.",
      ];
    if (
      m.lan === "d7d6" &&
      board.get("e5")?.type === "n" &&
      board.get("e5")?.color === "w" &&
      pawn("e4", "w") &&
      board.get("f6")?.type === "n" &&
      board.get("f6")?.color === "b"
    )
      return [
        ["e5", "e4"],
        "El peón de d6 ataca al caballo adelantado de e5. Si se retira, tu caballo de f6 seguirá apuntando al peón de e4.",
        "The d6 pawn attacks the advanced knight on e5. If it retreats, your f6 knight will still be targeting the e4 pawn.",
      ];
    if (m.lan === "d5c4" && m.captured === "p" && pawn("d4", "w") && !board.get("e4"))
      return [
        ["e4", "c4"],
        "Aceptas el peón lateral, pero desde c4 ya no controlas e4 con ese peón. Antes de intentar conservarlo, vigila el centro blanco.",
        "You accept the flank pawn, but from c4 it no longer covers e4. Watch White’s center before trying to hold on to the pawn.",
      ];
    if (m.lan === "e5f4" && m.captured === "p" && pawn("e4", "w") && !board.get("d4"))
      return [
        ["d4", "f4"],
        "Aceptas el gambito. Tu peón de f4 controla e3 y g3, pero al dejar e5 pierde el control de d4.",
        "You accept the gambit. Your f4 pawn covers e3 and g3, but leaving e5 gives up its control of d4.",
      ];
    if (
      m.lan === "c5d4" &&
      m.captured === "p" &&
      pawn("c2", "w") &&
      (pawn("d6", "b") || pawn("d7", "b")) &&
      (pawn("e6", "b") || pawn("e7", "b")) &&
      !board.get("c7") &&
      !board.get("c6")
    )
      return [
        ["d4", "c5"],
        "Cambias tu peón lateral por el peón central blanco. Conservas los dos peones centrales y queda una columna c semiabierta para tus torres.",
        "You trade a flank pawn for White’s central pawn. You keep both central pawns and leave a half-open c-file for your rooks.",
      ];
    if (
      m.lan === "c7c5" &&
      pawn("d4", "w") &&
      !pawn("e5", "w") &&
      !board.get("b4") &&
      board.get("d8")?.type === "q" &&
      !board.get("b6")
    )
      return [
        ["d4", "c7"],
        "Tu peón lateral ataca d4. Al despejar c7 también abres una diagonal para la dama de d8 hacia b6.",
        "Your flank pawn attacks d4. Clearing c7 also opens a diagonal for your queen on d8 toward b6.",
      ];
    if (
      m.lan === "e7e6" &&
      pawn("d5", "b") &&
      board.get("f8")?.type === "b" &&
      !board.get("d7") &&
      board.get("c8")?.type === "b" &&
      !pawn("c4", "w")
    )
      return [
        ["d5", "f8"],
        "Refuerzas el peón de d5 y liberas al alfil de f8. El alfil de c8 pierde la ruta por e6 y necesitará otro camino.",
        "You reinforce d5 and free your f8 bishop. The c8 bishop loses its route through e6 and will need another path.",
      ];
  }
  if (m.lan === "b8c6" && m.piece === "n" && pawn("d4", "w") && pawn("c5", "b") && !board.get("e5"))
    return [
      ["d4", "c5"],
      "El caballo se suma a tu peón de c5 para presionar d4. Cuenta las defensas blancas antes de abrir el centro.",
      "Your knight joins the c5 pawn in pressuring d4. Count White’s defenders before opening the center.",
    ];
}

export function blackReason(line: AtlasLine, ply: number, lang: Lang, elo: number, after = false): Reason {
  const fen = line.fens[ply];
  const san = line.moves[ply];
  if (!fen || !san) throw new RangeError("Ply outside opening");
  const board = new Chess(fen);
  const answeringCheck = board.inCheck();
  const move = board.move(san, { strict: true });
  const warning = line.warnings[ply];
  const mate = line.recommendations[ply + 1]?.[1]?.endsWith("#");
  if (mate && move.color === "w" && warning) {
    return {
      why:
        lang === "es"
          ? "Las blancas han debilitado la diagonal hacia su rey. Ahora tienes mate en una jugada. Busca un jaque que no puedan bloquear."
          : "White has weakened the diagonal to the king. You now have mate in one. Look for a check White cannot block.",
      marks: [move.from, board.findPiece({ type: "k", color: "w" })[0]],
    };
  }
  const note =
    ply === 0
      ? first[san]
      : ply === 1
        ? openingReply(line.moves[0], san, after)
        : (plans[line.moves.slice(0, ply + 1).join(" ")] ??
          (board.inCheck() || answeringCheck
            ? undefined
            : move.color === "w"
              ? whiteIntent(board, move)
              : blackPlan(board, move)));
  const effect = describePosition(board, move, lang, "b", note);
  if (lang === "es")
    effect.why = effect.why.replace(/\b[KQRBN][a-h1-8]?x?[a-h][1-8]\b/g, (s) => notation(s, lang));
  if (!warning) return effect;
  const best = notation(warning[0], lang);
  const actor = move.color === "w" ? ["Las blancas", "White"] : ["Las negras", "Black"];
  const caution =
    lang === "es"
      ? `${actor[0]} pierden terreno. Stockfish prefiere ${best}.`
      : `${actor[1]} loses ground. Stockfish prefers ${best}.`;
  const detail =
    elo >= 1550
      ? lang === "es"
        ? ` Análisis a profundidad ${line.verify}.`
        : ` Search depth ${line.verify}.`
      : "";
  return { ...effect, why: `${caution} ${effect.why}${detail}` };
}
