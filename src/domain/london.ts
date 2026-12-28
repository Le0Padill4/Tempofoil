import { copy, type Text } from "./courses.ts";

export type LondonLine = {
  id: string;
  title: Text;
  recall: Text;
  plan: Text;
  moves: string[];
  notes: Text[];
  check: { question: Text; choices: Text[]; correct: number; reason: Text };
};

// Each note accompanies one ply. Shared moves keep the same explanation
// up to the first change of plan, including transpositions into the main line.
const d4 = copy(
  "Push the pawn from d2 to d4. It controls e5 and opens a path for your bishop from c1 to f4.",
  "Al avanzar de d2 a d4, el peón controla e5 y abre la diagonal del alfil de c1 hacia f4.",
);
const d5 = copy(
  "Black puts a pawn on d5. It controls e4, so advancing your other central pawn two squares would invite a trade.",
  "El peón negro ocupa d5 y controla e4. Si avanzas allí tu peón de rey, podrían capturarlo.",
);
const knightFirst = copy(
  "Black brings the knight from g8 to f6 to control e4. The d-pawn is still free to choose between d5 and d6.",
  "Las negras sacan el caballo de g8 a f6 para controlar e4. Todavía pueden elegir entre llevar su peón a d5 o a d6.",
);
const nf3 = copy(
  "Move your knight from g1 to f3. It protects your pawn on d4 and joins it in controlling e5.",
  "Lleva el caballo de g1 a f3. Así protege a tu peón de d4 y juntos controlan e5.",
);
const bf4 = copy(
  "Bring your bishop from c1 to f4 while the path is clear. Pushing the e-pawn first would block the bishop on e3.",
  "Saca el alfil de c1 a f4 mientras el camino está libre. Si jugaras e3 primero, tu propio peón le cerraría el paso.",
);
const c5 = copy(
  "Black pushes the pawn from c7 to c5 to attack d4. You can hold the center by bringing up another pawn.",
  "El peón negro de c5 ataca d4. Puedes sostener tu centro con otro peón.",
);
const e3 = copy(
  "Push the pawn from e2 to e3. It protects d4 and opens a path for the bishop on f1. Your other bishop is already out.",
  "Mueve el peón de e2 a e3. Así defiendes d4 y abres paso al alfil de f1. El otro ya salió.",
);

export const londonLines: LondonLine[] = [
  {
    id: "c10facbb8c987e48",
    title: copy("Classical London", "Londres clásico"),
    recall: copy("Classical London", "Londres clásico"),
    plan: copy(
      "Build a strong center around d4. Get your bishop out to f4 before e3, then support d4 with a pawn on each side.",
      "Saca el alfil a f4 antes de jugar e3. Luego forma un triángulo con los peones de c3, d4 y e3 para sostener el centro.",
    ),
    moves: "d4 d5 Nf3 Nf6 Bf4 c5 e3 Nc6 Nbd2 e6 c3".split(" "),
    notes: [
      d4,
      d5,
      nf3,
      copy(
        "Black develops the knight from g8 to f6. It guards d5 and helps the pawn keep your pieces out of e4.",
        "Las negras llevan el caballo de g8 a f6. Defiende d5 y, junto con el peón de esa casilla, controla e4.",
      ),
      bf4,
      c5,
      e3,
      copy(
        "Black brings the knight from b8 to c6. Both the knight and the pawn on c5 now attack your pawn on d4.",
        "Las negras sacan el caballo de b8 a c6. Ahora el caballo y el peón de c5 atacan tu peón de d4.",
      ),
      copy(
        "Move the knight from b1 to d2. It controls e4 and leaves c3 free for the pawn that will support d4.",
        "Lleva el caballo de b1 a d2. Así controlas e4 y dejas c3 libre para el peón que va a reforzar d4.",
      ),
      copy(
        "Black pushes the pawn to e6. It supports d5 and opens the diagonal from f8 for the bishop to develop.",
        "Las negras avanzan el peón a e6. Refuerzan d5 y abren la diagonal para que salga su alfil de f8.",
      ),
      copy(
        "Push the pawn from c2 to c3 to complete the triangle. If Black takes on d4, either pawn on c3 or e3 can take back.",
        "Completa el triángulo con el peón de c2 a c3. Si las negras toman en d4, puedes recapturar con el peón de c3 o el de e3.",
      ),
    ],
    check: {
      question: copy(
        "Why did the bishop go to f4 before e3?",
        "¿Por qué salió el alfil a f4 antes de jugar e3?",
      ),
      choices: [
        copy("To protect b2", "Para defender b2"),
        copy("To keep its path open", "Para que el peón no lo bloquee"),
        copy("To attack d5", "Para atacar d5"),
      ],
      correct: 1,
      reason: copy(
        "From c1 the bishop crosses d2 and e3 to reach f4. With the bishop outside the triangle, the e-pawn can safely support d4.",
        "Para ir de c1 a f4, el alfil pasa por d2 y e3. Una vez fuera del triángulo, el peón puede ocupar e3 y sostener d4.",
      ),
    },
  },
  {
    id: "823a17da3e67004d",
    title: copy("Early Bf4 against …c5", "Af4 temprano ante …c5"),
    recall: copy("Accelerated London", "Londres acelerado"),
    plan: copy(
      "Develop the bishop before the knight. This time Black attacks d4 immediately, and you will try taking on c5.",
      "Saca el alfil antes que el caballo. Si atacan d4 enseguida, prueba a capturar en c5.",
    ),
    moves: "d4 d5 Bf4 c5 dxc5".split(" "),
    notes: [
      d4,
      d5,
      copy(
        "Bring the bishop from c1 to f4 right away. It helps control e5 even before the knight on g1 moves.",
        "Lleva el alfil de c1 a f4 de inmediato. Así refuerzas el control de e5 incluso antes de mover el caballo de g1.",
      ),
      copy(
        "Black advances the pawn from c7 to c5. It attacks d4 before you have played e3, and your pawn can capture it.",
        "Las negras avanzan el peón de c7 a c5 y atacan d4 antes de que juegues e3. Tu peón también puede capturar al suyo.",
      ),
      copy(
        "Take on c5 with the d4 pawn. You gain a pawn for now but give up its control of e5. Focus next on developing your knights.",
        "Captura en c5 con el peón de d4. De momento ganas un peón, pero el tuyo deja de controlar e5. Luego activa tus caballos.",
      ),
    ],
    check: {
      question: copy(
        "Which square did your pawn stop controlling when it left d4?",
        "¿Qué casilla dejó de controlar tu peón al salir de d4?",
      ),
      choices: [copy("e5", "e5"), copy("d6", "d6"), copy("b6", "b6")],
      correct: 0,
      reason: copy(
        "The pawn on c5 now controls b6 and d6. Your bishop on f4 still covers e5, but your pawn no longer helps it.",
        "Desde c5, el peón controla b6 y d6. Tu alfil de f4 sigue vigilando e5, pero ya no cuenta con la ayuda del peón.",
      ),
    },
  },
  {
    id: "afc95f7cbfa3f22e",
    title: copy("Bd3 against …g6", "Ad3 frente a …g6"),
    recall: copy("London vs. the fianchetto", "Londres ante el fianchetto"),
    plan: copy(
      "Black prepares a bishop on g7. Keep your London setup, then use your second bishop to cover e4 and get ready to castle.",
      "Ante el alfil negro de g7, usa tu segundo alfil para controlar e4 y preparar el enroque.",
    ),
    moves: "d4 Nf6 Nf3 g6 Bf4 Bg7 e3 d6 Bd3".split(" "),
    notes: [
      d4,
      knightFirst,
      nf3,
      copy(
        "Black advances the pawn to g6 to make room on g7 for the bishop from f8. That bishop will face the center.",
        "Las negras avanzan el peón a g6 para hacerle sitio en g7 al alfil de f8. Desde allí mirará hacia el centro.",
      ),
      bf4,
      copy(
        "Black brings the bishop to g7. Its own knight on f6 blocks the diagonal toward d4 for now.",
        "Las negras llevan el alfil a g7. Por ahora su propio caballo de f6 bloquea la diagonal hacia tu peón de d4.",
      ),
      e3,
      copy(
        "Black moves the pawn to d6 to prepare a possible advance to e5. Your bishop on f4 now attacks that pawn on d6.",
        "Las negras llevan el peón a d6 para apoyar un posible avance a e5. Tu alfil de f4 apunta a ese peón de d6.",
      ),
      copy(
        "Bring the bishop from f1 to d3. It covers e4 and clears the last square your king needs for kingside castling.",
        "Lleva el alfil de f1 a d3. Controla e4 y deja libre la última casilla que necesitas para enrocar en corto.",
      ),
    ],
    check: {
      question: copy(
        "Which move cleared the last square for kingside castling?",
        "¿Qué jugada despejó la última casilla para el enroque corto?",
      ),
      choices: [copy("Bf4", "Af4"), copy("e3", "e3"), copy("Bd3", "Ad3")],
      correct: 2,
      reason: copy(
        "The knight had already left g1. Moving the bishop off f1 clears the way between your king and the rook on h1.",
        "El caballo ya había salido de g1. Al salir el alfil de f1, queda libre el camino entre tu rey y la torre de h1.",
      ),
    },
  },
  {
    id: "896632988a647cc6",
    title: copy("Early …e6", "…e6 temprano"),
    recall: copy("London · Blocked bishop", "Londres · Alfil encerrado"),
    plan: copy(
      "Black supports d5 with a pawn first. Before copying that move, compare the paths of the bishops on c1 and c8.",
      "Compara las diagonales de los alfiles de c1 y c8 antes de imitar el avance negro.",
    ),
    moves: "d4 d5 Nf3 e6 Bf4".split(" "),
    notes: [
      d4,
      d5,
      nf3,
      copy(
        "Black supports d5 with the pawn on e6. That pawn blocks the route from c8 to f5 for Black’s bishop.",
        "Las negras refuerzan d5 con el peón de e6. Fíjate en que ese peón le corta a su alfil de c8 el camino hacia f5.",
      ),
      copy(
        "Play the bishop from c1 to f4 before moving your e-pawn. It can keep an eye on e5 even after you play e3.",
        "Lleva el alfil de c1 a f4 antes de mover el peón de e2. Así seguirá controlando e5 incluso después de jugar e3.",
      ),
    ],
    check: {
      question: copy(
        "Which black piece lost its direct route to f5 after …e6?",
        "¿Qué pieza negra perdió su camino directo hacia f5 tras …e6?",
      ),
      choices: [
        copy("Bishop on f8", "Alfil de f8"),
        copy("Bishop on c8", "Alfil de c8"),
        copy("Knight on g8", "Caballo de g8"),
      ],
      correct: 1,
      reason: copy(
        "Trace c8–d7–e6–f5. The pawn on e6 cuts that path. You brought your own bishop out first to keep it active.",
        "Sigue la diagonal c8–d7–e6–f5. El peón de e6 cierra ese camino. Tú sacaste tu alfil primero para mantenerlo activo.",
      ),
    },
  },
  {
    id: "8e9ba771b779dbe1",
    title: copy("The queen attacks b2", "La dama en b6 ataca b2"),
    recall: copy("London · Poisoned pawn", "Londres · Peón envenenado"),
    plan: copy(
      "Watch b2 after your bishop leaves c1. When the black queen attacks it, try using c3 for a knight to create a threat of your own.",
      "Si la dama negra amenaza b2, aprovecha c3 para activar tu caballo y crear un contraataque.",
    ),
    moves: "d4 Nf6 Nf3 d5 Bf4 c5 e3 Qb6 Nc3".split(" "),
    notes: [
      d4,
      knightFirst,
      nf3,
      copy(
        "Black pushes the pawn to d5. The knights came out in a different order, but the position now matches the classical line.",
        "Las negras avanzan el peón a d5. Cambió el orden de las jugadas, pero ya estás en la misma posición del Londres clásico.",
      ),
      copy(
        "Bring the bishop from c1 to f4 to control e5. Notice what it leaves behind. Your pawn on b2 has lost its defender.",
        "Saca el alfil de c1 a f4 para controlar e5. Mira lo que queda atrás. Tu peón de b2 acaba de perder a su defensor.",
      ),
      c5,
      e3,
      copy(
        "Black brings the queen to b6. The b-file is clear all the way down to your undefended pawn on b2.",
        "Las negras llevan la dama a b6. Por la columna b tiene el camino libre hasta tu peón indefenso de b2.",
      ),
      copy(
        "Move the knight from b1 to c3. If the queen takes on b2, you can jump to b5 and join the bishop in targeting c7.",
        "Mueve el caballo de b1 a c3. Si la dama toma en b2, puedes saltar a b5 y apuntar a c7 junto con el alfil de f4.",
      ),
    ],
    check: {
      question: copy(
        "If the queen takes on b2, which knight jump puts pressure on c7?",
        "Si la dama toma en b2, ¿a dónde saltaría tu caballo de c3 para presionar c7?",
      ),
      choices: [copy("b5", "b5"), copy("a4", "a4"), copy("e2", "e2")],
      correct: 0,
      reason: copy(
        "From b5 the knight targets c7, which your bishop on f4 covers. A knight reaching c7 would check the king and attack the rook on a8.",
        "Desde b5, el caballo apunta a c7, casilla que cubre tu alfil de f4. Un salto a c7 daría jaque y atacaría la torre de a8.",
      ),
    },
  },
];
