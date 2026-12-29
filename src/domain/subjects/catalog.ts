import { Chess } from "chess.js";
import { copy, type Text } from "../courses";

export type Example = {
  setup: string;
  line: string;
  goal: Text;
  why: Text;
  alternatives?: string[];
};
export type Subject = {
  id: string;
  category:
    | "fundamentals"
    | "tactics"
    | "endgame"
    | "position"
    | "pawns"
    | "sacrifice"
    | "calculation"
    | "visualization"
    | "defense"
    | "middlegame";
  level: number;
  title: Text;
  aim: Text;
  common: Text;
  prerequisite?: string;
  concepts: string[];
  practice: [Example, ...Example[]];
};
const t = (es: string, en: string) => copy(en, es);
const e = (setup: string, line: string, goal: Text, why: Text, alternatives?: string[]): Example => ({
  setup,
  line,
  goal,
  why,
  alternatives,
});
export const subjects: Subject[] = [
  {
    id: "subject-fundamentals",
    category: "fundamentals",
    level: 1,
    title: t("Desarrollar con tiempo", "Develop with tempo"),
    aim: t("Activa una pieza mientras atacas un objetivo.", "Activate a piece while attacking a target."),
    common: t(
      "Perseguir a la dama con peones puede dejar huecos. Prueba antes con una pieza que aún no hayas movido.",
      "Chasing the queen with pawns can leave holes. First look for a piece that has not moved yet.",
    ),
    concepts: ["development", "tempo", "queen"],
    practice: [
      e(
        "e4 d5 exd5 Qxd5",
        "Nc3 Qa5",
        t("Saca un caballo que ataque a la dama.", "Develop a knight that attacks the queen."),
        t(
          "El caballo de b1 ataca d5 al salir. Con la dama en a5, cuenta las piezas que aún deben moverse antes del enroque.",
          "The b1 knight attacks d5 as it develops. With the queen on a5, count the pieces that still need to move before castling.",
        ),
      ),
      e(
        "e4 e5",
        "Nf3",
        t(
          "Ataca el peón negro central con un caballo que despeje el enroque corto.",
          "Attack Black’s central pawn while clearing the way for short castling.",
        ),
        t(
          "El caballo de g1 sale, controla d4 y ataca e5. Solo queda despejar f1 para liberar el trayecto del rey.",
          "The g1 knight leaves home, controls d4 and attacks e5. Only f1 remains occupied on the king’s route.",
        ),
      ),
      e(
        "e4 c5 c3",
        "Nf6",
        t(
          "Con negras, presiona el peón central con un caballo antes de que llegue el apoyo del peón de dama.",
          "As Black, attack the central pawn with a knight before White advances the queen’s pawn.",
        ),
        t(
          "El caballo negro amenaza el peón de e4. El peón de c3 estorba al caballo blanco que podría defenderlo desde esa casilla.",
          "The black knight attacks e4. The c3 pawn blocks the white knight that could otherwise defend it from there.",
        ),
      ),
      e(
        "e4 c5 Nf3 d6 d4 cxd4 Qxd4",
        "Nc6",
        t(
          "En la Siciliana, ¿cómo desarrollas una pieza atacando la dama blanca?",
          "In the Sicilian, how can you develop a piece while attacking White’s queen?",
        ),
        t(
          "Desde c6 el caballo ataca d4 y controla e5. Si la dama se retira, tendrás tiempo para sacar el otro caballo. Si el alfil blanco te clava desde b5, revisa la defensa del caballo antes de insistir.",
          "From c6 the knight attacks d4 and controls e5. If the queen retreats, you have time to develop the other knight. If White pins you from b5, check how the knight is defended before chasing the queen.",
        ),
      ),
    ],
  },
  {
    id: "subject-tactics",
    category: "tactics",
    level: 2,
    prerequisite: "subject-fundamentals",
    title: t("Dos blancos en una jugada", "Two targets in one move"),
    aim: t(
      "Busca un jaque que alcance también una pieza de valor.",
      "Find a check that also hits a valuable piece.",
    ),
    common: t(
      "Si el rival puede tomar la pieza que da jaque, quizá no quede tiempo para el segundo ataque.",
      "If the checking piece can be taken, there may be no time for the second attack.",
    ),
    concepts: ["fork", "double-attack", "skewer"],
    practice: [
      e(
        "q3k3/8/8/3N4/5P2/8/7K/8 w - - 0 1",
        "Nc7+ Kd7 Nxa8",
        t(
          "Da jaque con el caballo y luego captura la dama.",
          "Check with the knight and then take the queen.",
        ),
        t(
          "Desde c7 el caballo apunta al rey de e8 y a la dama de a8. No hay forma de bloquear el jaque de caballo.",
          "From c7 the knight attacks both the e8 king and the a8 queen. A knight check cannot be blocked.",
        ),
      ),
      e(
        "k7/3q4/8/8/N7/8/8/R6K w - - 0 1",
        "Nb6+ Kb8 Nxd7+",
        t(
          "Abre la columna de la torre con jaque doble y gana la dama.",
          "Open the rook’s file with double check and win the queen.",
        ),
        t(
          "Al salir de a4 el caballo descubre la torre. Desde b6 también da jaque y cubre la dama de d7.",
          "Leaving a4 uncovers the rook. The knight itself gives check from b6 and targets the queen on d7.",
        ),
      ),
      e(
        "8/q4k2/7K/8/8/8/8/6R1 w - - 0 1",
        "Rg7+ Kf6 Rxa7",
        t(
          "Usa al rey como apoyo para dar jaque y ganar la dama en la misma fila.",
          "Use the king’s support to give check and win the queen on the same rank.",
        ),
        t(
          "El rey blanco protege g7. Cuando el rey negro abandona la séptima fila, la torre alcanza a la dama de a7.",
          "White’s king protects g7. Once the black king leaves the seventh rank, the rook can take the queen on a7.",
        ),
      ),
    ],
  },
  {
    id: "subject-endgame",
    category: "endgame",
    level: 2,
    prerequisite: "subject-fundamentals",
    title: t("El rey frente al peón", "King versus pawn"),
    aim: t("Controla la ruta de coronación con el rey.", "Use the king to control the promotion route."),
    common: t(
      "Coronar dama sin mirar las salidas del rey rival puede acabar en ahogado.",
      "Promoting to a queen without checking the other king’s escapes can lead to stalemate.",
    ),
    concepts: ["endgame", "opposition", "promotion"],
    practice: [
      e(
        "8/4k3/8/8/4K3/4P3/8/8 w - - 0 1",
        "Kf5 Kf7",
        t(
          "Lleva el rey a una de las tres casillas clave del peón.",
          "Move the king to one of the pawn’s three key squares.",
        ),
        t(
          "Con el peón en e3, las casillas d5, e5 y f5 permiten al rey escoltarlo. En esta posición las tres sirven.",
          "With the pawn on e3, the king can escort it from d5, e5 or f5. All three work here.",
        ),
        ["Kd5", "Ke5"],
      ),
      e(
        "8/4k3/4P3/4K3/8/8/8/8 b - - 0 1",
        "Ke8 Kd6 Kd8",
        t(
          "Bloquea la coronación y sigue al rey blanco para defender las tablas.",
          "Block promotion and mirror the white king to hold a draw.",
        ),
        t(
          "Al retroceder en la misma columna, el rey negro puede enfrentarse al rey blanco en la columna vecina sin ceder el paso al peón.",
          "Retreating along the same file lets Black face the white king on the adjacent file without letting the pawn through.",
        ),
      ),
      e(
        "8/k1P5/2K5/8/8/8/8/8 w - - 0 1",
        "c8=R Ka6 Ra8#",
        t(
          "Corona ahora sin ahogar al rey. Luego da mate.",
          "Promote now without causing stalemate. Then deliver mate.",
        ),
        t(
          "Si coronas dama, a6 queda cubierta y el rey no puede jugar. La torre deja libre esa salida y después da mate en la columna a.",
          "A queen would cover a6 and leave the king with no move. A rook leaves that escape open and then mates on the a-file.",
        ),
      ),
    ],
  },
  {
    id: "subject-position",
    category: "position",
    level: 2,
    prerequisite: "subject-fundamentals",
    title: t("Un alfil fuera de la cadena", "A bishop outside the chain"),
    aim: t(
      "Identifica qué avance de peón podría encerrar a tu alfil.",
      "Spot the pawn move that could shut in your bishop.",
    ),
    common: t(
      "Fijar una estructura antes de mirar las diagonales puede costar varios tiempos de maniobra.",
      "Fixing a pawn structure without checking the diagonals can cost several moves.",
    ),
    concepts: ["development", "diagonal", "bishop-color"],
    practice: [
      e(
        "d4 d5",
        "Bf4 Nf6 e3",
        t(
          "Inicia el Londres acelerado. Desarrolla el alfil de dama y después refuerza el centro con el peón de rey.",
          "Start the Accelerated London. Develop the queen’s bishop, then support the center with the king’s pawn.",
        ),
        t(
          "El alfil alcanza f4 antes de que el peón de e3 cierre la diagonal. Ese peón sostiene d4 y libera al otro alfil.",
          "The bishop reaches f4 before e3 closes the diagonal. That pawn guards d4 and frees the other bishop.",
        ),
      ),
      e(
        "e4 c6 d4 d5 e5",
        "Bf5",
        t(
          "Saca el alfil de c8 antes de formar la cadena de peones y apunta hacia c2.",
          "Develop the c8 bishop before closing the pawn chain and aim toward c2.",
        ),
        t(
          "Desde f5, la diagonal e4–d3–c2 queda libre hasta el peón blanco. Ahora el avance del peón e ya no encierra al alfil.",
          "From f5 the e4–d3–c2 diagonal is clear up to White’s pawn. Black’s e-pawn can now advance without trapping the bishop.",
        ),
      ),
      e(
        "e4 c6 d4 d5 Nc3 dxe4 Nxe4",
        "Bf5",
        t(
          "Desarrolla el alfil de dama con un ataque al caballo central.",
          "Develop the queen’s bishop with an attack on the central knight.",
        ),
        t(
          "El mismo alfil que en el Avance se coloca frente a una diagonal abierta ahora gana tiempo al presionar al caballo de e4.",
          "The bishop that faced an open diagonal in the Advance now gains time by pressuring the e4 knight.",
        ),
      ),
    ],
  },
  {
    id: "subject-pawns",
    category: "pawns",
    level: 2,
    prerequisite: "subject-position",
    title: t("La base de la cadena", "The base of the pawn chain"),
    aim: t(
      "Distingue cuándo romper una cadena y cuándo sostenerla.",
      "Choose when to break up a pawn chain and when to support it.",
    ),
    common: t(
      "Fijarse solo en el peón más adelantado puede hacer que olvides el peón que lo sostiene.",
      "Looking only at the most advanced pawn can make you forget the one supporting it.",
    ),
    concepts: ["pawn-break", "pawn-chain", "isolated", "doubled"],
    practice: [
      e(
        "e4 e6 d4 d5 e5",
        "c5 c3",
        t(
          "Ataca la base de la cadena blanca con un peón del flanco de dama.",
          "Use a queenside pawn to attack the base of White’s chain.",
        ),
        t(
          "El peón de c5 ataca d4, el apoyo de e5. El avance blanco c3 responde con otro defensor de d4.",
          "The c5 pawn attacks d4, which supports e5. White responds with c3 to bring another defender to d4.",
        ),
      ),
      e(
        "e4 e6 d4 d5 e5 c5",
        "c3",
        t(
          "Ahora protege la base de la misma cadena con otro peón.",
          "Now defend the base of the same chain with another pawn.",
        ),
        t(
          "Tras c3, una captura en d4 puede responderse con otro peón. A cambio, el caballo de b1 necesita otra casilla.",
          "After c3 a capture on d4 can be answered with another pawn. The trade-off is a new route for the b1 knight.",
        ),
      ),
      e(
        "e4 c6 d4 d5 e5 Bf5 Nf3 e6 Be2",
        "c5",
        t(
          "En la Caro-Kann, ataca la base de la cadena tras desarrollar el alfil de dama.",
          "In the Caro-Kann, challenge the base of the chain after developing the queen’s bishop.",
        ),
        t(
          "En esta línea el peón negro llega a c5 en dos tiempos. A cambio, el alfil de f5 queda fuera de la cadena.",
          "Here Black needed two moves to reach c5. In return, the bishop on f5 is outside the pawn chain.",
        ),
      ),
    ],
  },
  {
    id: "subject-sacrifice",
    category: "sacrifice",
    level: 4,
    prerequisite: "subject-tactics",
    title: t("Entregar la dama para dar mate", "Give up the queen to mate"),
    aim: t(
      "Atrae una torre para cerrar la última salida del rey.",
      "Lure a rook into blocking the king’s last escape.",
    ),
    common: t(
      "No entregues la dama si el rey puede capturarla. Comprueba primero la protección del caballo.",
      "Avoid sacrificing the queen if the king can take it. Check the knight’s protection first.",
    ),
    concepts: ["sacrifice-line", "decoy", "mate", "forced-combination"],
    practice: [
      e(
        "5r1k/6pp/7N/3Q4/8/8/8/6K1 w - - 0 1",
        "Qg8+ Rxg8 Nf7#",
        t(
          "Da jaque con la dama donde el caballo la protege y remata con el caballo.",
          "Check with the queen where the knight protects her, then finish with the knight.",
        ),
        t(
          "El caballo de h6 cubre g8. Solo la torre puede capturar la dama, y al hacerlo encierra a su rey. El caballo remata desde f7.",
          "The h6 knight covers g8. Only the rook can take the queen, boxing in its king. The knight finishes from f7.",
        ),
      ),
      e(
        "6k1/8/8/8/3q4/7n/6PP/5R1K b - - 0 1",
        "Qg1+ Rxg1 Nf2#",
        t(
          "Con negras, fuerza un mate en dos junto al rey blanco.",
          "As Black, force mate in two near the white king.",
        ),
        t(
          "La torre blanca se ve obligada a ocupar g1. El caballo da jaque sin que la torre pueda interponerse.",
          "The white rook must occupy g1. The knight then checks and the rook cannot block it.",
        ),
      ),
      e(
        "k1r5/pp6/N7/4Q3/8/8/8/1K6 w - - 0 1",
        "Qb8+ Rxb8 Nc7#",
        t(
          "Aplica el mismo motivo en el flanco de dama. Mate en dos.",
          "Apply the same pattern on the queenside. Mate in two.",
        ),
        t(
          "El caballo de a6 protege b8. Tras la captura de torre, el rey de a8 queda rodeado por su propio material.",
          "The knight on a6 guards b8. After the rook capture the a8 king is surrounded by its own pieces.",
        ),
      ),
    ],
  },
  {
    id: "subject-calculation",
    category: "calculation",
    level: 4,
    prerequisite: "subject-tactics",
    title: t("Calcular hasta el final", "Calculate to the end"),
    aim: t(
      "Calcula dos decisiones propias y la respuesta intermedia.",
      "Calculate two decisions and the reply in between.",
    ),
    common: t(
      "Detener el cálculo tras una captura puede ocultar un mate. Revisa primero los jaques de ambos bandos.",
      "Stopping after a capture can hide a mate. Check both sides’ forcing moves first.",
    ),
    concepts: ["calculation", "forced-combination", "check"],
    practice: [
      e(
        "e4 e5 Nf3 d6 Bc4 Bg4 Nc3 g6 Nxe5 Bxd1",
        "Bxf7+ Ke7 Nd5#",
        t(
          "La dama ya se perdió. Da jaque con el alfil y calcula cómo rematar.",
          "The queen is already gone. Check with the bishop and calculate the finish.",
        ),
        t(
          "El caballo de e5 defiende f7. La única salida del rey es e7 y el caballo de c3 cubre esa casilla al saltar a d5.",
          "The e5 knight covers f7. The king’s only escape is e7 and the c3 knight controls that square when it jumps to d5.",
        ),
      ),
      e(
        "5r1k/6pp/7N/3Q4/8/8/8/6K1 w - - 0 1",
        "Qg8+ Rxg8 Nf7#",
        t(
          "Escribe la secuencia de mate en dos, incluida la respuesta forzada.",
          "Enter the mate-in-two sequence including the forced reply.",
        ),
        t(
          "El primer jaque obliga a la torre a tapar la salida de su rey. El segundo jaque es de caballo y no se puede bloquear.",
          "The first check forces the rook to block its king’s escape. The second comes from a knight and cannot be blocked.",
        ),
      ),
      e(
        "e4 e5 Nf3 Nc6 Bc4 Nd4 Nxe5 Qg5 Nxf7 Qxg2 Rf1",
        "Qxe4+ Be2 Nf3#",
        t(
          "Con negras, intercala un jaque de dama y da mate si el alfil bloquea.",
          "As Black, insert a queen check and mate if the bishop blocks.",
        ),
        t(
          "El alfil blanco queda clavado en e2 por la dama de e4. No puede tomar en f3 sin dejar al rey en jaque.",
          "White’s e2 bishop is pinned by the e4 queen. Taking on f3 would leave the king in check.",
        ),
      ),
    ],
  },
  {
    id: "subject-visualization",
    category: "visualization",
    level: 3,
    prerequisite: "subject-fundamentals",
    title: t("Ver las diagonales de memoria", "See diagonals from memory"),
    aim: t(
      "Retén las posiciones de los dos reyes y las piezas atacantes.",
      "Remember both kings and the attacking pieces.",
    ),
    common: t(
      "Antes de ocultar el tablero, visualiza cada casilla intermedia. Una pieza propia también puede bloquearte.",
      "Before hiding the board, picture every intervening square. Even your own piece can block the line.",
    ),
    concepts: ["visualization", "mate", "coordination"],
    practice: [
      e(
        "e4 e5 Bc4 Nc6 Qh5 Nf6",
        "Qxf7#",
        t(
          "Imagina dónde se cruzan las diagonales de la dama y el alfil para dar mate.",
          "Picture where the queen’s and bishop’s diagonals intersect to deliver mate.",
        ),
        t(
          "La dama llega por g6 y el alfil la protege a través de d5 y e6. El rey nunca puede capturar una pieza protegida si al hacerlo queda en jaque.",
          "The queen travels via g6 and the bishop guards her through d5 and e6. A king cannot capture a protected piece if doing so leaves it in check.",
        ),
      ),
      e(
        "f3 e5 g4",
        "Qh4#",
        t(
          "Memoriza el tablero, ocúltalo y escribe el mate en una para las negras.",
          "Memorize the board, hide it and enter Black’s mate in one.",
        ),
        t(
          "Al quedar libres f2 y g3, la diagonal h4–e1 lleva directamente al rey.",
          "With f2 and g3 empty, the h4–e1 diagonal leads directly to the king.",
        ),
      ),
      e(
        "e4 e5 Qh5 Nc6 Bc4 Nf6",
        "Qxf7#",
        t(
          "Otro orden de jugadas. Memoriza las piezas y escribe el mate en una.",
          "A different move order. Memorize the pieces and enter mate in one.",
        ),
        t(
          "El orden de desarrollo cambió, pero el alfil de c4 sigue impidiendo que el rey capture en f7.",
          "The development order changed, but the c4 bishop still stops the king taking on f7.",
        ),
      ),
    ],
  },
  {
    id: "subject-defense",
    category: "defense",
    level: 2,
    prerequisite: "subject-fundamentals",
    title: t("Antes de atacar, defender", "Defend before attacking"),
    aim: t("Comprueba el peligro inmediato contra tu rey.", "Check the immediate danger to your king."),
    common: t(
      "Atacar a la dama rival con un caballo puede permitir mate. Mira si el ataque también corta su línea.",
      "Attacking the queen with a knight may allow mate. Check whether the attack also cuts her line.",
    ),
    concepts: ["defense", "king", "shelter", "escape-check"],
    practice: [
      e(
        "e4 e5 Bc4 Nc6 Qh5",
        "g6",
        t(
          "Ataca a la dama con un peón para cortar su diagonal hacia el rey.",
          "Use a pawn to attack the queen and cut its diagonal toward the king.",
        ),
        t(
          "La dama de h5 ya no puede llegar a f7 a través de g6. El caballo de c6 protege e5 contra una captura de dama.",
          "The queen on h5 can no longer reach f7 through g6. The c6 knight guards e5 against a queen capture.",
        ),
      ),
      e(
        "e4 e5 Bc4 Nc6 Qh5 g6 Qf3",
        "Nf6",
        t(
          "La dama ha cambiado de ruta. Bloquea la columna con un caballo y prepara el enroque.",
          "The queen has switched routes. Block the file with a knight and prepare to castle.",
        ),
        t(
          "Ahora el caballo de f6 corta el ataque vertical sobre f7. El mismo salto antes de que la dama se retirara habría permitido mate.",
          "The knight on f6 now blocks the vertical attack on f7. The same jump before the queen retreated would have allowed mate.",
        ),
      ),
      e(
        "e4 e5 Nf3 Nc6 Bc4 Bc5 c3 Nf6 d4 exd4 cxd4 Bb4+",
        "Bd2 Bxd2+ Nbxd2",
        t(
          "Interpone el alfil y, si se cambia, recupera con el caballo que sigue en casa.",
          "Interpose the bishop and, if traded, recapture with the undeveloped knight.",
        ),
        t(
          "El alfil sale con ganancia de tiempo sobre el alfil negro. Al recapturar desde b1, el caballo de f3 sigue defendiendo d4.",
          "The bishop develops with an attack on Black’s bishop. Recapturing from b1 keeps the f3 knight guarding d4.",
        ),
      ),
    ],
  },
  {
    id: "subject-middlegame",
    category: "middlegame",
    level: 3,
    prerequisite: "subject-pawns",
    title: t("Elegir el plan tras el enroque", "Choose a plan after castling"),
    aim: t(
      "Relaciona la pieza peor situada con la ruptura central.",
      "Connect the least active piece with the central break.",
    ),
    common: t(
      "Una ruptura prematura puede abrir una columna al rival. Cuenta atacantes y defensores y revisa qué torre quedaría mejor situada.",
      "A premature break can give the opponent an open file. Count attackers and defenders and compare rook placement.",
    ),
    concepts: ["middlegame", "center", "outpost", "open-file"],
    practice: [
      e(
        "e4 e5 Nf3 Nc6 Bc4 Bc5 c3 Nf6 d3 d6 O-O O-O",
        "Re1",
        t(
          "Usa la torre del enroque para respaldar e4 antes de abrir el centro.",
          "Use the castling rook to support e4 before opening the center.",
        ),
        t(
          "La torre en e1 respalda al peón de e4 por una columna sin obstáculos. Al avanzar d4, el peón de d3 dejará de sostener e4.",
          "The rook on e1 guards e4 along a clear file. Pushing d4 will remove the d3 pawn’s support from e4.",
        ),
      ),
      e(
        "d4 d5 Bf4 Nf6 e3 e6 Nf3 Be7 Bd3 O-O Nbd2 c5 c3 Nc6 O-O b6",
        "Ne5",
        t(
          "Centraliza un caballo en una casilla que apoyan el alfil de f4 y un peón.",
          "Centralize a knight on a square supported by both the f4 bishop and a pawn.",
        ),
        t(
          "En e5 el caballo recibe apoyo de d4 y f4. El caballo negro de c6 puede cambiarlo, por eso debes prever la recaptura.",
          "On e5 the knight has support from d4 and f4. The black knight on c6 can trade it, so plan the recapture.",
        ),
      ),
      e(
        "e4 c6 d4 d5 exd5 cxd5 c4 Nf6 Nc3 e6 Nf3 Be7 cxd5",
        "Nxd5",
        t(
          "Recaptura con una pieza que bloquee el peón aislado de dama.",
          "Recapture with a piece that blockades the isolated queen’s pawn.",
        ),
        t(
          "El caballo en d5 impide el avance del peón aislado de d4. Si se cambia el caballo, revisa si las blancas pueden abrir líneas con ese avance.",
          "The d5 knight blocks the isolated d4 pawn. If the knight is traded, check whether White can use that advance to open lines.",
        ),
      ),
    ],
  },
];
export function boardFor(e: Example) {
  if (e.setup.includes("/")) return new Chess(e.setup);
  const b = new Chess();
  for (const s of e.setup.split(" ")) b.move(s, { strict: true });
  return b;
}
