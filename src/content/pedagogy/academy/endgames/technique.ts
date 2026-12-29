import { text as t } from "../../../../domain/pedagogy/contracts.ts";
import type { Lesson } from "../../../../domain/pedagogy/curriculum.ts";

export const minorPieces: Lesson = {
  id: "endgames-minor-pieces",
  module: "endgames",
  title: t("Minor-piece endgames", "Finales de piezas menores"),
  objectives: [
    t(
      "Know what bishops and knights do well and badly in the endgame.",
      "Saber qué hacen bien y mal los alfiles y los caballos en el final.",
    ),
    t("Judge endings with bishops of opposite colors.", "Valorar los finales con alfiles de distinto color."),
    t("Exchange the last piece at the right moment.", "Cambiar la última pieza en el momento justo."),
  ],
  prerequisites: ["endgames-passed-pawns", "endgames-key-squares"],
  concepts: ["minor-piece-endings", "exchange-decisions"],
  difficulty: 3,
  minutes: 17,
  intro: [
    t(
      "The bishop works from far away and can stop a pawn from the other side of the board, but only on squares of its color.",
      "El alfil trabaja desde lejos y puede frenar un peón desde el otro lado del tablero, pero solo en casillas de su color.",
    ),
    t(
      "The knight reaches both colors, but it is slow and it cannot lose a tempo: each move changes the color of its square.",
      "El caballo alcanza los dos colores, pero es lento y no puede perder un tiempo: cada jugada cambia el color de su casilla.",
    ),
    t(
      "With bishops of opposite colors, the defender can often block on squares that the other bishop does not control. Even two extra pawns may not be enough. Connected or far apart pawns give better chances.",
      "Con alfiles de distinto color, el defensor muchas veces puede bloquear en casillas que el otro alfil no controla. A veces ni dos peones de más bastan. Los peones unidos o muy separados dan más opciones.",
    ),
  ],
  examples: [
    {
      id: "endgames-minor-pieces/knight-tempo",
      fen: "K1k5/P7/8/8/8/8/8/N7 w - - 0 1",
      prompt: t(
        "White's king is locked in the corner. The knight must push the black king away.",
        "El rey blanco está encerrado en la esquina. El caballo debe alejar al rey negro.",
      ),
      line: ["Nb3", "Kc7", "Nd4", "Kc8", "Nb5", "Kd7", "Kb7"],
      notes: [
        t("The knight gets closer.", "El caballo se acerca."),
        t("The king goes back and forth between c7 and c8.", "El rey va y viene entre c7 y c8."),
        t("One more jump.", "Un salto más."),
        t("The king is on c8 again.", "El rey está otra vez en c8."),
        t("Now the knight controls c7.", "Ahora el caballo controla c7."),
        t("The king must leave.", "El rey tiene que irse."),
        t("The road is open.", "El camino está libre."),
      ],
      squares: ["c7", "c8"],
      explanation: t(
        "It works because, with White to move, the knight stands on a square of the opposite color to the black king's. If both colors were the same, it would be a draw, and the knight could never change that.",
        "Funciona porque, cuando les toca a las blancas, el caballo está en una casilla de color distinto a la del rey negro. Si los colores fueran iguales, serían tablas, y el caballo nunca podría cambiarlo.",
      ),
    },
  ],
  demonstration: {
    id: "endgames-minor-pieces/demo",
    fen: "8/8/3kn3/8/2BK4/4P3/8/8 w - - 0 1",
    prompt: t(
      "The knight on e6 gives check. Decide with the pawn ending in mind.",
      "El caballo de e6 da jaque. Decide pensando en el final de peones.",
    ),
    line: ["Bxe6", "Kxe6", "Ke4"],
    notes: [
      t("The exchange leaves only pawn and kings.", "El cambio deja solo el peón y los reyes."),
      t("Black recaptures.", "Las negras recapturan."),
      t("The opposition decides: Black must give way.", "Decide la oposición: las negras tienen que ceder."),
    ],
    explanation: t(
      "Exchange the last piece when you know the pawn ending is won. Here every other move only draws.",
      "Cambia la última pieza cuando sepas que el final de peones está ganado. Aquí todas las demás jugadas solo hacen tablas.",
    ),
  },
  exercises: [
    {
      id: "endgames-minor-pieces/long-range",
      stage: "guided",
      fen: "8/8/8/8/8/p1k4B/8/7K w - - 0 1",
      prompt: t(
        "Black's pawn is two steps from promotion. How does the bishop stop it?",
        "Al peón negro le faltan dos pasos. ¿Cómo lo frena el alfil?",
      ),
      idea: t(
        "Which light square must the pawn cross? Find a diagonal that covers it from far away.",
        "¿Qué casilla clara debe cruzar el peón? Busca una diagonal que la cubra desde lejos.",
      ),
      explanation: t(
        "From e6 the bishop covers a2 along the diagonal. If the pawn steps there, it is captured. Any other move lets the pawn reach a2 and then a1, a dark square.",
        "Desde e6 el alfil controla a2 por la diagonal. Si el peón avanza ahí, lo captura. Con cualquier otra jugada el peón llega a a2 y después a a1, que es oscura.",
      ),
      solutions: ["Be6"],
    },
    {
      id: "endgames-minor-pieces/knight-fork",
      stage: "independent",
      fen: "8/8/8/8/3N4/p7/8/1k5K w - - 0 1",
      prompt: t(
        "The knight has to stop the a-pawn. Which jump draws?",
        "El caballo tiene que frenar el peón a. ¿Qué salto hace tablas?",
      ),
      idea: t(
        "Attack the pawn now and look for a check after it moves.",
        "Ataca el peón ahora y busca un jaque para cuando avance.",
      ),
      explanation: t(
        "From b5 the knight attacks a3. If the pawn goes to a2, Nc3+ checks the king and wins the pawn.",
        "Desde b5 el caballo ataca a3. Si el peón va a a2, Nc3+ da jaque al rey y gana el peón.",
      ),
      solutions: ["Nb5"],
    },
    {
      id: "endgames-minor-pieces/dominate",
      stage: "independent",
      fen: "8/8/7k/n7/8/5B2/4P3/4K3 w - - 0 1",
      prompt: t(
        "The knight stands on the edge. Which bishop move takes all its safe squares?",
        "El caballo está en el borde. ¿Qué jugada de alfil le quita todas sus casillas seguras?",
      ),
      idea: t(
        "List the four jumps of the knight and find one square that covers them all.",
        "Haz la lista de los cuatro saltos del caballo y busca una casilla que los controle todos.",
      ),
      explanation: t(
        "From d5 the bishop covers b3, b7, c4 and c6. The knight is dominated and White's king and pawn can advance. It is also the only winning move.",
        "Desde d5 el alfil controla b3, b7, c4 y c6. El caballo queda dominado y el rey y el peón blancos pueden avanzar. Además, es la única jugada que gana.",
      ),
      solutions: ["Bd5"],
    },
    {
      id: "endgames-minor-pieces/opposite-bishops",
      stage: "independent",
      fen: "8/3k4/3b4/3P4/3K4/8/4B1P1/8 w - - 0 1",
      prompt: t(
        "White has two extra pawns, and the bishops run on opposite colors. What is the result?",
        "Las blancas tienen dos peones de más y los alfiles son de distinto color. ¿Cuál es el resultado?",
      ),
      idea: t(
        "Which squares can White's bishop never attack? See where Black blocks.",
        "¿Qué casillas nunca puede atacar el alfil blanco? Mira dónde bloquean las negras.",
      ),
      explanation: t(
        "Black blocks the d-pawn on dark squares, where the light bishop has no say, and the bishop on d6 also watches the kingside. White cannot break through.",
        "Las negras bloquean el peón d en casillas oscuras, donde el alfil claro no puede hacer nada, y el alfil de d6 también vigila el flanco de rey. Las blancas no logran pasar.",
      ),
      options: [
        {
          id: "white",
          text: t("White wins: two pawns are enough.", "Ganan las blancas: dos peones bastan."),
        },
        { id: "draw", text: t("It is a draw.", "Son tablas.") },
      ],
      correct: "draw",
      rule: { type: "verdict", expect: "draw" },
    },
    {
      id: "endgames-minor-pieces/black-dominates",
      stage: "assessment",
      fen: "8/5k2/5b2/8/N3p3/8/6K1/8 b - - 0 1",
      prompt: t(
        "You play Black with a bishop against a knight. Only one move wins. Which one?",
        "Juegas con negras, alfil contra caballo. Solo una jugada gana. ¿Cuál?",
      ),
      idea: t(
        "The knight on the edge has few jumps. Can one bishop square cover them all?",
        "El caballo en el borde tiene pocos saltos. ¿Hay una casilla desde la que el alfil los controle todos?",
      ),
      explanation: t(
        "From d4 the bishop covers b2, b6, c3 and c5. The knight cannot help its king, so the e-pawn and the black king win.",
        "Desde d4 el alfil controla b2, b6, c3 y c5. El caballo no puede ayudar a su rey, así que ganan el peón e y el rey negro.",
      ),
      solutions: ["Bd4"],
    },
    {
      id: "endgames-minor-pieces/color-count",
      stage: "transfer",
      fen: "K7/P1k5/8/8/8/8/8/1N6 w - - 0 1",
      prompt: t(
        "White to move, with the knight on b1 and the black king on c7. What is the result?",
        "Juegan blancas, con el caballo en b1 y el rey negro en c7. ¿Cuál es el resultado?",
      ),
      idea: t(
        "Compare the colors of two squares: the knight's and the black king's.",
        "Compara los colores de dos casillas: la del caballo y la del rey negro.",
      ),
      explanation: t(
        "The knight is on a light square and the king on a dark one. The colors differ with White to move, so the knight arrives in time to take the king's square away.",
        "El caballo está en una casilla clara y el rey en una oscura. Los colores son distintos y les toca a las blancas, así que el caballo llega a tiempo para quitarle la casilla al rey.",
      ),
      options: [
        { id: "white", text: t("White wins.", "Ganan las blancas.") },
        { id: "draw", text: t("It is a draw.", "Son tablas.") },
      ],
      correct: "white",
      rule: { type: "verdict", expect: "white-wins" },
    },
  ],
  summary: t(
    "Bishop: range and one color. Knight: both colors, no tempo moves. Before the last exchange, judge the pawn ending.",
    "Alfil: alcance y un solo color. Caballo: los dos colores, sin perder tiempos. Antes del último cambio, valora el final de peones.",
  ),
};

export const drawing: Lesson = {
  id: "endgames-drawing",
  module: "endgames",
  title: t("Elementary drawing techniques", "Técnicas básicas para hacer tablas"),
  objectives: [
    t(
      "Reach the safe corner against the wrong bishop.",
      "Llegar a la esquina segura contra el alfil equivocado.",
    ),
    t("Use stalemate as a defense.", "Usar el ahogado como defensa."),
    t("Build a simple fortress.", "Construir una fortaleza sencilla."),
  ],
  prerequisites: ["endgames-pawn-races", "endgames-minor-pieces"],
  concepts: ["drawing-techniques", "stalemate", "defensive-resources"],
  difficulty: 3,
  minutes: 18,
  intro: [
    t(
      "A bad position is not a lost one. Three ideas save many half points: the wrong corner, stalemate and the fortress.",
      "Una posición mala no es una posición perdida. Tres ideas salvan muchos medios puntos: la esquina equivocada, el ahogado y la fortaleza.",
    ),
    t(
      "Wrong rook pawn: with an a-pawn or h-pawn, the bishop must control the promotion square. If it runs on the other color and the defending king reaches that corner, it is a draw.",
      "Peón de torre equivocado: con un peón a o h, el alfil debe controlar la casilla de coronación. Si es del otro color y el rey defensor llega a esa esquina, son tablas.",
    ),
    t(
      "Stalemate defenses work near the edge. Look for a move after which a capture leaves you without legal moves.",
      "Las defensas por ahogado funcionan cerca del borde. Busca una jugada tras la cual una captura te deje sin jugadas legales.",
    ),
    t(
      "A fortress is a setup that the stronger side cannot break. For example, a rook protected by a pawn can keep the enemy king out, even against a queen.",
      "Una fortaleza es una formación que el bando fuerte no puede romper. Por ejemplo, una torre protegida por un peón puede impedir el paso del rey rival, incluso contra una dama.",
    ),
  ],
  examples: [
    {
      id: "endgames-drawing/wrong-corner",
      fen: "6k1/8/5K2/7P/8/3B4/8/8 b - - 0 1",
      prompt: t(
        "The pawn promotes on h8, a dark square, but the bishop runs on light squares.",
        "El peón corona en h8, casilla oscura, pero el alfil va por las claras.",
      ),
      line: ["Kh8", "Kg6", "Kg8", "h6", "Kh8", "h7"],
      notes: [
        t("Into the corner. Kf8 would lose.", "A la esquina. Kf8 perdería."),
        t("White comes closer.", "Las blancas se acercan."),
        t("Black only goes back and forth.", "Las negras solo van y vienen."),
        t("The pawn advances.", "El peón avanza."),
        t("Back to the corner.", "De vuelta a la esquina."),
        t("Stalemate.", "Ahogado."),
      ],
      squares: ["h8", "g8"],
      explanation: t(
        "The bishop can never drive the king out of h8. With a dark-squared bishop White would win.",
        "El alfil nunca puede sacar al rey de h8. Con un alfil de casillas oscuras, ganarían las blancas.",
      ),
    },
    {
      id: "endgames-drawing/fortress",
      fen: "k7/p7/3r4/8/1Q6/6K1/8/8 b - - 0 1",
      prompt: t(
        "Queen against rook and pawn. Black builds a fortress around the pawn on a7.",
        "Dama contra torre y peón. Las negras construyen una fortaleza alrededor del peón de a7.",
      ),
      line: ["Rb6"],
      notes: [
        t(
          "The pawn on a7 protects the rook, and the rook closes the b-file and the sixth rank.",
          "El peón de a7 protege la torre, y la torre cierra la columna b y la sexta fila.",
        ),
      ],
      squares: ["a7", "b6"],
      explanation: t(
        "White's king cannot cross either line and the queen alone cannot win. Black moves the king near a8 and waits.",
        "El rey blanco no puede cruzar ninguna de las dos líneas y la dama sola no puede ganar. Las negras mueven el rey cerca de a8 y esperan.",
      ),
    },
  ],
  demonstration: {
    id: "endgames-drawing/demo",
    fen: "8/8/8/5K2/8/1Q6/2p5/1k6 b - - 0 1",
    prompt: t(
      "The queen checks you on b3. Do not protect the pawn: leave it.",
      "La dama te da jaque en b3. No protejas el peón: abandónalo.",
    ),
    line: ["Ka1", "Qc3+", "Kb1", "Qb3+", "Ka1", "Qxc2"],
    notes: [
      t("If the queen takes on c2, it is stalemate.", "Si la dama captura en c2, es ahogado."),
      t("White tries another check.", "Las blancas prueban otro jaque."),
      t("Back, with the threat of promotion.", "De vuelta, con la amenaza de coronar."),
      t("The same check.", "El mismo jaque."),
      t("The same answer.", "La misma respuesta."),
      t(
        "White takes, and Black has no legal move.",
        "Las blancas capturan y las negras no tienen jugadas legales.",
      ),
    ],
    explanation: t(
      "White's king never got time to come closer. If it were already near, this defense could fail.",
      "El rey blanco nunca tuvo tiempo de acercarse. Si ya estuviera cerca, esta defensa podría fallar.",
    ),
  },
  exercises: [
    {
      id: "endgames-drawing/reach-the-corner",
      stage: "guided",
      fen: "8/8/8/p7/8/1k6/8/3K4 w - - 0 1",
      prompt: t(
        "Black has only an a-pawn. Which move takes White to a draw?",
        "Las negras solo tienen un peón a. ¿Con qué jugada llegan las blancas a las tablas?",
      ),
      idea: t(
        "Which corner must your king reach? Take the shortest road.",
        "¿A qué esquina debe llegar tu rey? Toma el camino más corto.",
      ),
      explanation: t(
        "From c1 the king reaches b1 and a1, in front of the pawn. Any other move lets Black play Kb2 and shut him out.",
        "Desde c1 el rey llega a b1 y a1, delante del peón. Con cualquier otra jugada, las negras juegan Kb2 y le cierran el paso.",
      ),
      solutions: ["Kc1"],
    },
    {
      id: "endgames-drawing/wrong-bishop",
      stage: "independent",
      fen: "8/8/3k4/7P/3K4/8/4B3/8 b - - 0 1",
      prompt: t(
        "Look at the color of the bishop and of the promotion square. How does Black draw?",
        "Mira el color del alfil y el de la casilla de coronación. ¿Cómo hacen tablas las negras?",
      ),
      idea: t(
        "One corner is safe. Hurry towards it before the white king closes the way.",
        "Hay una esquina segura. Date prisa antes de que el rey blanco cierre el paso.",
      ),
      explanation: t(
        "The bishop is light-squared and h8 is dark. From e7 or e6 the king reaches the corner area in time. Any other move is too slow.",
        "El alfil es de casillas claras y h8 es oscura. Desde e7 o e6 el rey llega a tiempo a la zona de la esquina. Cualquier otra jugada es demasiado lenta.",
      ),
      solutions: ["Ke7", "Ke6"],
    },
    {
      id: "endgames-drawing/bishop-vs-rook",
      stage: "independent",
      fen: "5k2/8/5K2/8/8/3b4/8/R7 b - - 0 1",
      prompt: t(
        "Rook against bishop, and mate on a8 is threatened. Where does your king go?",
        "Torre contra alfil, y hay amenaza de mate en a8. ¿A dónde va tu rey?",
      ),
      idea: t(
        "The safe corner is the one your own bishop does not control.",
        "La esquina segura es la que tu propio alfil no controla.",
      ),
      explanation: t(
        "The bishop is light-squared, so the dark corner h8 is the safe one. There the bishop can block a check on g8 and stalemate helps the defender.",
        "El alfil es de casillas claras, así que la esquina segura es h8, que es oscura. Ahí el alfil puede tapar un jaque en g8 y el ahogado ayuda al defensor.",
      ),
      solutions: ["Kg8"],
    },
    {
      id: "endgames-drawing/queen-vs-fortress",
      stage: "independent",
      fen: "3k4/3p4/4r3/8/8/3K4/8/7Q w - - 0 1",
      prompt: t(
        "White has a queen against rook and pawn. Can White break this setup?",
        "Las blancas tienen dama contra torre y peón. ¿Pueden romper esta formación?",
      ),
      idea: t(
        "What protects the rook, and which lines can the white king not cross?",
        "¿Qué protege a la torre y qué líneas no puede cruzar el rey blanco?",
      ),
      explanation: t(
        "The pawn on d7 protects e6 and c6. The rook moves between those squares and closes the sixth rank, so White's king cannot come in. It is a fortress.",
        "El peón de d7 protege e6 y c6. La torre se mueve entre esas casillas y cierra la sexta fila, así que el rey blanco no puede entrar. Es una fortaleza.",
      ),
      options: [
        {
          id: "white",
          text: t(
            "Yes, White wins: a queen is much stronger.",
            "Sí, ganan las blancas: la dama es mucho más fuerte.",
          ),
        },
        { id: "draw", text: t("No, it is a draw.", "No, son tablas.") },
      ],
      correct: "draw",
      rule: { type: "verdict", expect: "draw" },
    },
    {
      id: "endgames-drawing/white-stalemate",
      stage: "assessment",
      fen: "1K6/2P5/1q6/8/5k2/8/8/8 w - - 0 1",
      prompt: t(
        "You are White, in check, one step from promotion. Which move draws?",
        "Llevas las blancas, estás en jaque y a un paso de coronar. ¿Qué jugada hace tablas?",
      ),
      idea: t(
        "What happens to your legal moves if the queen takes the pawn?",
        "¿Qué pasa con tus jugadas legales si la dama captura el peón?",
      ),
      explanation: t(
        "In the corner, Qxc7 is stalemate, and otherwise the pawn promotes. If the king goes to c8, the queen gains time and the black king comes closer.",
        "En la esquina, Qxc7 es ahogado, y si no, el peón corona. Si el rey va a c8, la dama gana tiempo y el rey negro se acerca.",
      ),
      solutions: ["Ka8"],
    },
    {
      id: "endgames-drawing/sacrifice",
      stage: "transfer",
      fen: "6k1/8/5K2/6PP/8/3B1n2/8/8 b - - 0 1",
      prompt: t(
        "White has a bishop and two pawns against a knight. How does Black reach a drawn ending?",
        "Las blancas tienen alfil y dos peones contra un caballo. ¿Cómo llegan las negras a un final de tablas?",
      ),
      idea: t(
        "One of the two pawns is useless alone. Which one should disappear?",
        "Uno de los dos peones no sirve por sí solo. ¿Cuál debería desaparecer?",
      ),
      explanation: t(
        "The knight gives itself up for the g-pawn. After Kxg5 only the h-pawn and a light-squared bishop remain, and the king goes to h8, the safe dark corner.",
        "El caballo se entrega por el peón g. Después de Kxg5 solo quedan el peón h y un alfil de casillas claras, y el rey va a h8, la esquina oscura y segura.",
      ),
      solutions: ["Nxg5"],
    },
  ],
  summary: t(
    "When you are worse, look for the safe corner, a stalemate or a wall the enemy king cannot cross.",
    "Cuando estés peor, busca la esquina segura, un ahogado o un muro que el rey rival no pueda cruzar.",
  ),
};

export const conversion: Lesson = {
  id: "endgames-conversion",
  module: "endgames",
  title: t("Converting a material advantage", "Convertir una ventaja material"),
  objectives: [
    t("Choose which exchanges bring you closer to the win.", "Elegir qué cambios te acercan a la victoria."),
    t(
      "Avoid the drawn endings hidden behind natural captures.",
      "Evitar los finales de tablas que se esconden tras capturas naturales.",
    ),
  ],
  prerequisites: ["endgames-key-squares", "endgames-rook-principles", "endgames-drawing"],
  concepts: ["conversion", "exchange-decisions", "opposition"],
  difficulty: 4,
  minutes: 18,
  intro: [
    t(
      "With extra material, a good general plan is to exchange pieces and keep pawns. Fewer pieces mean less counterplay, and pawns are what you promote.",
      "Con ventaja material, un buen plan general es cambiar piezas y conservar peones. Menos piezas significan menos contrajuego, y los peones son los que coronan.",
    ),
    t(
      "But a general plan does not replace calculation. Each exchange creates a new ending, and you must know its result before you take.",
      "Pero un plan general no reemplaza el cálculo. Cada cambio crea un final nuevo, y debes conocer su resultado antes de capturar.",
    ),
    t(
      "Ask before you exchange: who has the opposition, does my king stand in front of the pawn, which pawn stays, does my bishop control its promotion square, and is there a stalemate?",
      "Pregúntate antes de cambiar: ¿quién tiene la oposición?, ¿está mi rey delante del peón?, ¿qué peón queda?, ¿controla mi alfil su casilla de coronación?, ¿hay algún ahogado?",
    ),
  ],
  examples: [
    {
      id: "endgames-conversion/good-exchange",
      fen: "8/3r4/4k3/3R4/4PK2/8/8/8 w - - 0 1",
      prompt: t(
        "White can exchange rooks. The king on f4 is ready to walk in front of the e-pawn.",
        "Las blancas pueden cambiar torres. El rey de f4 está listo para ponerse delante del peón e.",
      ),
      line: ["Rxd7", "Kxd7", "Kf5", "Ke7", "Ke5"],
      notes: [
        t("The only winning move.", "La única jugada que gana."),
        t("Black recaptures and leaves the front of the king.", "Las negras recapturan y su rey se aleja."),
        t("The king goes ahead of the pawn.", "El rey se adelanta al peón."),
        t("Black returns.", "Las negras regresan."),
        t("Opposition. The key squares fall.", "Oposición. Las casillas clave caerán."),
      ],
      squares: ["e5", "e7"],
      explanation: t(
        "The exchange was good because of the position of the kings, not because exchanges are always good.",
        "El cambio fue bueno por la posición de los reyes, no porque los cambios siempre sean buenos.",
      ),
    },
    {
      id: "endgames-conversion/bad-exchange",
      fen: "8/3rk3/8/3RP3/4K3/8/8/8 w - - 0 1",
      prompt: t(
        "Almost the same position, but the pawn is further ahead and the king is behind it.",
        "Casi la misma posición, pero el peón está más avanzado y el rey va detrás.",
      ),
      line: ["Rxd7+", "Kxd7", "Kd5", "Ke7", "e6", "Ke8", "Kd6", "Kd8"],
      notes: [
        t("White exchanges.", "Las blancas cambian."),
        t("Black recaptures.", "Las negras recapturan."),
        t("White takes the opposition.", "Las blancas toman la oposición."),
        t("But the king steps in front of the pawn.", "Pero el rey se pone delante del peón."),
        t("The pawn moves up.", "El peón avanza."),
        t("Straight back, as you know.", "Hacia atrás en línea recta, como ya sabes."),
        t("White tries the side.", "Las blancas prueban por el costado."),
        t("Face to face. The pawn will arrive with check.", "Frente a frente. El peón llegará con jaque."),
      ],
      squares: ["e8", "d8"],
      explanation: t(
        "This position was already a draw, and the exchange makes the defense simple. An advanced pawn is not always better.",
        "Esta posición ya era de tablas, y el cambio simplifica la defensa. Un peón más avanzado no siempre es mejor.",
      ),
    },
  ],
  demonstration: {
    id: "endgames-conversion/demo",
    fen: "1r6/8/1k6/3P2K1/2R5/8/8/8 w - - 0 1",
    prompt: t(
      "You have an extra pawn. Force the exchange of rooks.",
      "Tienes un peón de más. Fuerza el cambio de torres.",
    ),
    line: ["Rb4+", "Kc7", "Rxb8", "Kxb8", "Kf6"],
    notes: [
      t(
        "A check that offers the exchange. The rook on b8 stands behind the king.",
        "Un jaque que ofrece el cambio. La torre de b8 está detrás del rey.",
      ),
      t("The king protects his rook.", "El rey protege su torre."),
      t("White exchanges.", "Las blancas cambian."),
      t("The black king is pulled away from the pawn.", "El rey negro queda lejos del peón."),
      t("The white king arrives first.", "El rey blanco llega primero."),
    ],
    explanation: t(
      "The exchange also moved the black king to the wrong side. That made it winning.",
      "El cambio además llevó al rey negro al lado equivocado. Por eso gana.",
    ),
  },
  exercises: [
    {
      id: "endgames-conversion/exchange-now",
      stage: "guided",
      fen: "4r3/3k4/8/3K4/3P4/8/8/4R3 w - - 0 1",
      prompt: t(
        "White is a pawn up. Which move keeps the win?",
        "Las blancas tienen un peón de más. ¿Qué jugada conserva la victoria?",
      ),
      idea: t(
        "Remove the rooks in your mind and check the kings.",
        "Quita las torres mentalmente y observa los reyes.",
      ),
      explanation: t(
        "After the exchange, the king on d5 stands in front of his pawn and Black's king has been pulled to e8. If White keeps the rooks, Black's rook becomes active and draws.",
        "Después del cambio, el rey de d5 está delante de su peón y el rey negro fue arrastrado a e8. Si las blancas conservan las torres, la torre negra se activa y hace tablas.",
      ),
      solutions: ["Rxe8"],
    },
    {
      id: "endgames-conversion/keep-the-right-pawn",
      stage: "independent",
      fen: "8/7k/7p/6P1/7P/8/4B3/6K1 w - - 0 1",
      prompt: t(
        "Black attacks the pawn on g5. White can capture on h6 or do something better. What wins?",
        "Las negras atacan el peón de g5. Las blancas pueden capturar en h6 o hacer algo mejor. ¿Qué gana?",
      ),
      idea: t(
        "Which pawns remain after each exchange, and what color is your bishop?",
        "¿Qué peones quedan después de cada cambio y de qué color es tu alfil?",
      ),
      explanation: t(
        "The bishop takes the g6 square under control, with check from d3 or quietly from h5, and White keeps the g-pawn. After gxh6 only h-pawns remain, with the wrong bishop.",
        "El alfil controla la casilla g6, con jaque desde d3 o con calma desde h5, y las blancas conservan el peón g. Después de gxh6 solo quedan peones h, con el alfil equivocado.",
      ),
      solutions: ["Bd3+", "Bh5"],
    },
    {
      id: "endgames-conversion/two-extra-pawns",
      stage: "independent",
      fen: "8/7k/7P/8/7P/8/4B3/6K1 b - - 0 1",
      prompt: t(
        "White has a bishop and two extra pawns, both on the h-file. What is the result?",
        "Las blancas tienen un alfil y dos peones de más, los dos en la columna h. ¿Cuál es el resultado?",
      ),
      idea: t(
        "Counting material is not enough. Check the promotion square.",
        "No basta con contar el material. Revisa la casilla de coronación.",
      ),
      explanation: t(
        "Both pawns promote on h8, a dark square, and the bishop is light-squared. Black's king stays near the corner and cannot be driven out.",
        "Los dos peones coronan en h8, casilla oscura, y el alfil es de casillas claras. El rey negro se queda cerca de la esquina y nadie puede echarlo.",
      ),
      options: [
        { id: "white", text: t("White wins easily.", "Las blancas ganan con facilidad.") },
        { id: "draw", text: t("It is a draw.", "Son tablas.") },
      ],
      correct: "draw",
      rule: { type: "verdict", expect: "draw" },
    },
    {
      id: "endgames-conversion/black-simplifies",
      stage: "independent",
      fen: "8/8/8/2kp4/3r4/3R4/8/3K4 b - - 0 1",
      prompt: t(
        "You play Black, a pawn up. White offers the exchange of rooks. What do you do?",
        "Juegas con negras y tienes un peón de más. Las blancas ofrecen cambiar torres. ¿Qué haces?",
      ),
      idea: t(
        "Where will the kings stand after the recapture, and who moves then?",
        "¿Dónde quedarán los reyes después de la recaptura y a quién le tocará?",
      ),
      explanation: t(
        "Without rooks your king reaches the front of the d-pawn and White has no counterplay. Moving the rook away only draws.",
        "Sin torres, tu rey llega delante del peón d y no hay contrajuego. Apartar la torre solo consigue tablas.",
      ),
      solutions: ["Rxd3+"],
    },
    {
      id: "endgames-conversion/better-version",
      stage: "assessment",
      fen: "8/8/2k5/2r5/2R5/2PK4/8/8 w - - 0 1",
      prompt: t(
        "The rooks face each other. White can take, or let Black take. Which move wins?",
        "Las torres están enfrentadas. Las blancas pueden capturar o dejar que capturen las negras. ¿Qué jugada gana?",
      ),
      idea: t(
        "Compare the two exchanges. After which one is your king in front of the pawn?",
        "Compara los dos cambios. ¿Después de cuál queda tu rey delante del peón?",
      ),
      explanation: t(
        "White improves the king first. If Black takes on c4, White's king recaptures in front of the pawn with the opposition. If White takes on c5 himself, Black's king recaptures there and draws.",
        "Las blancas mejoran primero el rey. Si las negras capturan en c4, el rey blanco recaptura delante del peón y con la oposición. Si las blancas capturan en c5, el rey negro recaptura ahí y hace tablas.",
      ),
      solutions: ["Kd4"],
    },
    {
      id: "endgames-conversion/pawn-exchange",
      stage: "transfer",
      fen: "8/8/1p6/8/PP6/3k4/8/6K1 w - - 0 1",
      prompt: t(
        "Only pawns remain and Black's king is coming. How does White turn two pawns against one into a win?",
        "Solo quedan peones y el rey negro se acerca. ¿Cómo convierten las blancas dos peones contra uno en victoria?",
      ),
      idea: t(
        "You need one free pawn, and it must be outside the king's reach.",
        "Necesitas un peón libre y que esté fuera del alcance del rey.",
      ),
      explanation: t(
        "After a5 bxa5 bxa5 the a-pawn is passed and the king on d3 is outside its square. If White waits, Black's king attacks the pawns and draws.",
        "Después de a5 bxa5 bxa5, el peón a está pasado y el rey de d3 está fuera de su cuadrado. Si las blancas esperan, el rey negro ataca los peones y hace tablas.",
      ),
      solutions: ["a5"],
      line: ["a5", "bxa5", "bxa5"],
    },
  ],
  summary: t(
    "Exchange pieces, keep the right pawns, and evaluate the new ending before you capture.",
    "Cambia piezas, conserva los peones correctos y evalúa el nuevo final antes de capturar.",
  ),
};
