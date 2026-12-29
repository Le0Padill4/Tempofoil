import { text as t } from "../../../../domain/pedagogy/contracts.ts";
import type { Lesson } from "../../../../domain/pedagogy/curriculum.ts";

const candidates: Lesson = {
  id: "calculation-candidate-moves",
  module: "calculation",
  title: t("Candidate moves", "Jugadas candidatas"),
  objectives: [
    t(
      "List two to four serious moves before calculating any of them.",
      "Anotar de dos a cuatro jugadas serias antes de calcular alguna.",
    ),
    t("Follow the same steps in every position.", "Seguir los mismos pasos en cada posición."),
  ],
  prerequisites: ["fundamentals-checkmate", "fundamentals-piece-values"],
  concepts: ["candidate-moves", "checks-captures-threats"],
  difficulty: 3,
  minutes: 14,
  intro: [
    t(
      "A candidate move is one that deserves calculation. Most legal moves do not.",
      "Una jugada candidata es la que merece ser calculada. La mayoría de las jugadas legales no lo merece.",
    ),
    t(
      "Step 1: ask what your opponent threatens. Step 2: list your checks, captures and threats. Step 3: calculate each one, the most forcing first.",
      "Paso 1: pregunta qué amenaza tu rival. Paso 2: anota tus jaques, capturas y amenazas. Paso 3: calcula cada una, primero la que más obliga al rival.",
    ),
    t(
      "Step 4: compare the final positions. Step 5: before you move, look for a simple reply you may have missed.",
      "Paso 4: compara las posiciones finales. Paso 5: antes de mover, busca una respuesta simple que se te haya escapado.",
    ),
  ],
  examples: [
    {
      id: "calculation-candidate-moves/example-1",
      fen: "3r2r1/pp3p2/k1p4p/5q2/1b1B4/P1PP4/1P3P1P/R4K2 w - - 0 30",
      prompt: t(
        "White has three captures: Bxa7, cxb4 and axb4+. Which one comes first?",
        "Las blancas tienen tres capturas: Bxa7, cxb4 y axb4+. ¿Cuál va primero?",
      ),
      line: ["axb4+", "Qa5", "Rxa5#"],
      notes: [
        t(
          "The only one that is also a check. It opens the a-file for the rook.",
          "La única que además es jaque. Abre la columna a para la torre.",
        ),
        t(
          "Black gives the queen to delay the end. After Kb5 White has Ra5 mate.",
          "Las negras entregan la dama para demorar el final. Tras Kb5 las blancas tienen Ra5 mate.",
        ),
        t(
          "The pawn on b4 protects the rook, and the bishop on d4 covers b6.",
          "El peón de b4 protege la torre, y el alfil de d4 cubre b6.",
        ),
      ],
      squares: ["a1", "a6", "b4"],
      explanation: t(
        "Two pawns could take the bishop on b4. Listing both made the difference visible: one of them opens a file with check.",
        "Dos peones podían capturar el alfil de b4. Al anotar las dos jugadas se ve la diferencia: una de ellas abre una columna con jaque.",
      ),
      source: "lichess:OoSEa",
    },
  ],
  demonstration: {
    id: "calculation-candidate-moves/demo",
    fen: "r2q2k1/1R4p1/p2p3p/2pP1Q2/2nr1P1P/6P1/P7/5RK1 w - - 0 23",
    prompt: t(
      "There are five checks. Look for the one that works with the rook on b7.",
      "Hay cinco jaques. Busca el que colabora con la torre de b7.",
    ),
    line: ["Qf7+", "Kh8", "Qxg7#"],
    notes: [
      t("The queen attacks the king and also g7.", "La dama ataca al rey y también g7."),
      t(
        "The king has h8 or h7. Both lead to the same mate.",
        "El rey tiene h8 o h7. Las dos llevan al mismo mate.",
      ),
      t(
        "The rook on b7 protects the queen along the seventh rank.",
        "La torre de b7 protege la dama por la séptima fila.",
      ),
    ],
    explanation: t(
      "Other checks like Qe6+ let the king run without damage. You compare checks, you do not just give one.",
      "Otros jaques como Qe6+ dejan escapar al rey sin daño. Los jaques se comparan, no se dan porque sí.",
    ),
    source: "lichess:5AO56",
  },
  exercises: [
    {
      id: "calculation-candidate-moves/list-checks",
      stage: "guided",
      fen: "2kr3r/p1pqn1bp/1p2p1p1/5p2/3PBB2/2P4b/PP1NQP1P/R3K1R1 w Q - 0 15",
      prompt: t(
        "Step 2. Which list contains all of White's checks?",
        "Paso 2. ¿Qué lista contiene todos los jaques blancos?",
      ),
      idea: t(
        "Follow the lines of the queen and of both bishops to the king on c8.",
        "Sigue las líneas de la dama y de los dos alfiles hasta el rey de c8.",
      ),
      options: [
        { id: "a", text: t("Qa6+", "Qa6+") },
        { id: "b", text: t("Qa6+ and Bb7+", "Qa6+ y Bb7+") },
        { id: "c", text: t("Qa6+, Bb7+ and Bxc7", "Qa6+, Bb7+ y Bxc7") },
      ],
      correct: "b",
      explanation: t(
        "The queen checks from a6 and the bishop from b7. Bxc7 is a capture, not a check: from c7 the bishop looks at d8 and b8.",
        "La dama da jaque desde a6 y el alfil desde b7. Bxc7 es una captura, no un jaque: desde c7 el alfil mira d8 y b8.",
      ),
    },
    {
      id: "calculation-candidate-moves/choose-check",
      stage: "guided",
      fen: "2kr3r/p1pqn1bp/1p2p1p1/5p2/3PBB2/2P4b/PP1NQP1P/R3K1R1 w Q - 0 15",
      prompt: t(
        "Step 3. Calculate both checks. Which one wins?",
        "Paso 3. Calcula los dos jaques. ¿Cuál gana?",
      ),
      idea: t(
        "Ask which piece arrives next beside the king, and which one protects it.",
        "Pregúntate qué pieza llega después junto al rey y cuál la protege.",
      ),
      solutions: ["Qa6+"],
      line: ["Qa6+", "Kb8", "Qb7#"],
      source: "lichess:OdOuB",
      explanation: t(
        "After Qa6+ the king has only b8, and the queen mates on b7 with the support of the bishop on e4. With Bb7+ the king simply takes the bishop or steps away.",
        "Tras Qa6+ el rey solo tiene b8, y la dama da mate en b7 con el apoyo del alfil de e4. Con Bb7+ el rey simplemente captura el alfil o se aparta.",
      ),
    },
    {
      id: "calculation-candidate-moves/four-checks",
      stage: "independent",
      fen: "8/pp4k1/2bq1pP1/8/3p3Q/2P4P/PP4r1/5R1K w - - 0 31",
      prompt: t(
        "White has four queen checks. Only one wins. Which one?",
        "Las blancas tienen cuatro jaques de dama. Solo uno gana. ¿Cuál?",
      ),
      idea: t(
        "The pawn on g6 can protect the queen on two squares.",
        "El peón de g6 puede proteger la dama en dos casillas.",
      ),
      solutions: ["Qh7+"],
      line: ["Qh7+", "Kf8", "Qf7#"],
      source: "lichess:xeULO",
      explanation: t(
        "The pawn on g6 protects the queen on h7 and then on f7. The king has only f8 after the first check. The check Qxf6+ just exchanges queens and leaves Black winning.",
        "El peón de g6 protege la dama en h7 y después en f7. Tras el primer jaque el rey solo tiene f8. El jaque Qxf6+ solo cambia damas y deja a las negras ganando.",
      ),
    },
    {
      id: "calculation-candidate-moves/not-the-exchange",
      stage: "independent",
      fen: "r4rk1/2p4R/6PR/3p2q1/pp1P4/4Q3/PPP2P2/2K5 b - - 2 25",
      prompt: t(
        "The queens face each other. Black can exchange them or give another check. What wins?",
        "Las damas están frente a frente. Las negras pueden cambiarlas o dar otro jaque. ¿Qué gana?",
      ),
      idea: t(
        "The rook on f8 also looks at a white pawn. Combine both pieces.",
        "La torre de f8 también mira un peón blanco. Combina las dos piezas.",
      ),
      solutions: ["Qg1+"],
      line: ["Qg1+", "Kd2", "Rxf2+", "Qxf2", "Qxf2+"],
      source: "lichess:OMKwR",
      explanation: t(
        "After Kd2 the rook takes on f2 with check, and the white queen is lost for a rook. The exchange on e3 would leave White's rooks and the pawn on g6 very strong.",
        "Tras Kd2 la torre captura en f2 con jaque, y la dama blanca se pierde por una torre. El cambio en e3 dejaría muy fuertes a las torres blancas y al peón de g6.",
      ),
    },
    {
      id: "calculation-candidate-moves/chase-to-line",
      stage: "independent",
      fen: "7k/1p4p1/p2r3p/7q/1P1p4/PQ1P1R2/6K1/8 w - - 6 43",
      prompt: t(
        "White wants the black queen. Which check starts the plan?",
        "Las blancas quieren la dama negra. ¿Qué jaque inicia el plan?",
      ),
      idea: t(
        "Drive the king to a square between your queen and the enemy queen.",
        "Lleva al rey a una casilla situada entre tu dama y la dama rival.",
      ),
      solutions: ["Rf8+"],
      line: ["Rf8+", "Kh7", "Qg8+", "Kg6", "Qf7+"],
      source: "lichess:Zq0QF",
      explanation: t(
        "Both black replies are the only legal ones. At the end the king on g6 stands between the queens on f7 and h5. When he moves, White takes the queen.",
        "Las dos respuestas negras son las únicas legales. Al final el rey de g6 está entre las damas de f7 y h5. Cuando se mueva, las blancas capturan la dama.",
      ),
    },
    {
      id: "calculation-candidate-moves/nine-checks",
      stage: "assessment",
      difficulty: 4,
      fen: "5r2/pp5k/3bQ3/5n2/2P3R1/7P/Pq3PP1/6K1 w - - 2 33",
      prompt: t(
        "Nine checks are possible, and one of them forces mate. Which one?",
        "Hay nueve jaques posibles y uno de ellos fuerza el mate. ¿Cuál?",
      ),
      idea: t(
        "Keep the rook on its open file and leave the king only one answer.",
        "Deja la torre en su columna abierta y al rey una sola respuesta.",
      ),
      solutions: ["Qg6+"],
      line: ["Qg6+", "Kh8", "Qh5+", "Nh6", "Qxh6#"],
      source: "lichess:MgMZ9",
      explanation: t(
        "The rook on g4 supports the queen and controls the g-file. The king must go to h8, the knight must block on h6, and the queen takes it with mate.",
        "La torre de g4 apoya la dama y controla la columna g. El rey debe ir a h8, el caballo debe tapar en h6 y la dama lo captura con mate.",
      ),
    },
    {
      id: "calculation-candidate-moves/endgame-candidates",
      stage: "transfer",
      fen: "6k1/R5p1/p3r3/1p5p/3KN1b1/8/P6P/8 w - - 1 47",
      prompt: t(
        "An endgame without queens. White has three checks. Compare them. Which one wins the rook?",
        "Un final sin damas. Las blancas tienen tres jaques. Compáralos. ¿Cuál gana la torre?",
      ),
      idea: t(
        "You need two checks in a row. The second one should come from the knight.",
        "Necesitas dos jaques seguidos. El segundo debe darlo el caballo.",
      ),
      solutions: ["Ra8+"],
      line: ["Ra8+", "Kf7", "Ng5+", "Kg6", "Nxe6"],
      source: "lichess:NOiuH",
      explanation: t(
        "After the rook check the king goes to f7 or h7, and in both cases Ng5+ attacks the king and the rook on e6. The bishop recaptures, but a rook for a knight is a good trade. If …Re8, White takes the rook.",
        "Tras el jaque de torre el rey va a f7 o h7, y en los dos casos Ng5+ ataca al rey y a la torre de e6. El alfil recaptura, pero una torre por un caballo es un buen cambio. Si …Re8, las blancas capturan la torre.",
      ),
    },
  ],
  summary: t(
    "Threat, list, calculate, compare, check. Then move.",
    "Amenaza, lista, cálculo, comparación, revisión. Después mueve.",
  ),
};

const checks: Lesson = {
  id: "calculation-checks",
  module: "calculation",
  title: t("Calculate the checks first", "Calcula primero los jaques"),
  objectives: [
    t(
      "Look at every check, also the ones that give up a piece.",
      "Mirar todos los jaques, también los que entregan una pieza.",
    ),
    t("Follow a chain of checks to its end.", "Seguir una cadena de jaques hasta el final."),
  ],
  prerequisites: ["calculation-candidate-moves"],
  concepts: ["checks-captures-threats", "mating-patterns"],
  difficulty: 3,
  minutes: 14,
  intro: [
    t(
      "A check leaves few legal answers, so it is the easiest line to calculate.",
      "Un jaque deja pocas respuestas legales, así que es la línea más fácil de calcular.",
    ),
    t(
      "For each check write in your head all the legal answers: capture, block, move the king. Then look for your next check.",
      "Para cada jaque anota en tu mente todas las respuestas legales: capturar, tapar, mover el rey. Después busca tu siguiente jaque.",
    ),
    t(
      "A check is a tool, not a goal. If the chain ends and nothing has improved, discard it.",
      "El jaque es una herramienta, no una meta. Si la cadena termina y nada mejoró, descártala.",
    ),
  ],
  examples: [
    {
      id: "calculation-checks/example-1",
      fen: "7k/4r1pp/4Q3/4p3/5q2/7P/6P1/6K1 w - - 0 40",
      prompt: t(
        "White can take the rook on e7. But first, the checks.",
        "Las blancas pueden capturar la torre de e7. Pero primero, los jaques.",
      ),
      line: ["Qc8+", "Re8", "Qxe8+", "Qf8", "Qxf8#"],
      notes: [
        t(
          "The last rank is weak. Black can only block.",
          "La última fila está débil. Las negras solo pueden tapar.",
        ),
        t(
          "If the queen blocks on f8, she is taken with mate at once.",
          "Si tapa la dama en f8, la capturan con mate enseguida.",
        ),
        t(
          "The queen takes the first blocker with a new check.",
          "La dama captura la primera pieza que tapó, con otro jaque.",
        ),
        t("The only legal move.", "La única jugada legal."),
        t("No more pieces to block.", "Ya no quedan piezas para tapar."),
      ],
      explanation: t(
        "Taking on e7 at once only wins a rook and leaves a level fight. The check wins everything because each answer is forced.",
        "Capturar en e7 de inmediato solo gana una torre y deja una lucha pareja. El jaque lo gana todo porque cada respuesta es forzada.",
      ),
      source: "lichess:F5wcs",
    },
  ],
  demonstration: {
    id: "calculation-checks/demo",
    fen: "2k4r/ppp2ppp/8/4P3/5q2/P2Q4/1P5P/1K1R4 w - - 0 24",
    prompt: t(
      "Two checks in a row, and the second one gives up the queen.",
      "Dos jaques seguidos, y el segundo entrega la dama.",
    ),
    line: ["Qd7+", "Kb8", "Qd8+", "Rxd8", "Rxd8#"],
    notes: [
      t("The queen is protected by the rook on d1.", "La torre de d1 protege la dama."),
      t("The only square.", "La única casilla."),
      t("The queen offers herself on the last rank.", "La dama se ofrece en la última fila."),
      t("The rook has to capture.", "La torre tiene que capturar."),
      t(
        "The black pawns on a7, b7 and c7 shut in their king.",
        "Los peones negros de a7, b7 y c7 encierran a su rey.",
      ),
    ],
    explanation: t(
      "A move that loses the queen looks bad until you see what follows. That is why you list all the checks.",
      "Una jugada que pierde la dama parece mala hasta que ves lo que sigue. Por eso se anotan todos los jaques.",
    ),
    source: "lichess:RsM1S",
  },
  exercises: [
    {
      id: "calculation-checks/queen-and-rook",
      stage: "guided",
      fen: "3r1k2/1p3ppp/p7/8/3q4/4Q3/PP3PP1/4R2K w - - 0 30",
      prompt: t(
        "White has three checks. Which one leads to mate by force?",
        "Las blancas tienen tres jaques. ¿Cuál lleva al mate por la fuerza?",
      ),
      idea: t(
        "Queen and rook share an open file. The rook should have the last word.",
        "La dama y la torre comparten una columna abierta. La torre debe tener la última palabra.",
      ),
      solutions: ["Qe7+"],
      line: ["Qe7+", "Kg8", "Qe8+", "Rxe8", "Rxe8#"],
      source: "lichess:M4vjp",
      explanation: t(
        "The king must go to g8. Then the queen gives herself up on e8 and the rook recaptures with mate. If you start with Qe8+, the exchange comes with the king on f8, and he takes the rook.",
        "El rey debe ir a g8. Entonces la dama se entrega en e8 y la torre recaptura con mate. Si empiezas con Qe8+, el cambio llega con el rey en f8, y él captura la torre.",
      ),
    },
    {
      id: "calculation-checks/bishop-first",
      stage: "guided",
      fen: "r2n1k1r/pp3ppp/4n3/1Q6/8/8/q2B1PPP/4R1K1 w - - 2 20",
      prompt: t(
        "Two pieces can check from the same square. Which check is the right one?",
        "Dos piezas pueden dar jaque desde la misma casilla. ¿Cuál es el jaque correcto?",
      ),
      idea: t(
        "The queen has a better square of her own on the last rank. Which piece should prepare it?",
        "La dama tiene una casilla mejor en la última fila. ¿Qué pieza debe prepararla?",
      ),
      solutions: ["Bb4+"],
      line: ["Bb4+", "Kg8", "Qe8+", "Nf8", "Qxf8#"],
      source: "lichess:DoecD",
      explanation: t(
        "The bishop drives the king to g8 and also controls f8. Then the queen checks from e8, and the bishop protects her when she takes on f8.",
        "El alfil lleva al rey a g8 y además controla f8. Después la dama da jaque desde e8, y el alfil la protege cuando captura en f8.",
      ),
    },
    {
      id: "calculation-checks/black-back-rank",
      stage: "independent",
      fen: "5rk1/pQp3pp/3pP3/2p5/4P1nq/2P4P/P1PB2P1/R5K1 b - - 0 23",
      prompt: t(
        "White attacks the knight on g4. How does Black answer with force?",
        "Las blancas atacan el caballo de g4. ¿Cómo responden las negras con fuerza?",
      ),
      idea: t(
        "The rook on f8 supports two squares next to the white king.",
        "La torre de f8 apoya dos casillas cercanas al rey blanco.",
      ),
      solutions: ["Qf2+"],
      line: ["Qf2+", "Kh1", "Qf1+", "Rxf1", "Rxf1#"],
      source: "lichess:xIYMu",
      explanation: t(
        "The king has only h1. The queen gives herself up on f1, the rook must take, and the black rook mates. Saving the knight would give White time.",
        "El rey solo tiene h1. La dama se entrega en f1, la torre debe capturar y la torre negra da mate. Salvar el caballo les daría tiempo a las blancas.",
      ),
    },
    {
      id: "calculation-checks/quiet-looking-king",
      stage: "independent",
      fen: "4N3/2Q5/4b1kp/4Pp2/5P2/7P/r4qPK/8 w - - 2 34",
      prompt: t(
        "Black threatens mate on g2. White has to win by checks. Which one is first?",
        "Las negras amenazan mate en g2. Las blancas deben ganar con jaques. ¿Cuál es el primero?",
      ),
      idea: t(
        "The knight on e8 protects two useful squares. Bring the king towards your pawns.",
        "El caballo de e8 protege dos casillas útiles. Lleva al rey hacia tus peones.",
      ),
      solutions: ["Qg7+"],
      line: ["Qg7+", "Kh5", "Nf6+", "Kh4", "Qxh6#"],
      source: "lichess:pLsKs",
      explanation: t(
        "The knight protects the queen on g7, so the king must go to h5. The knight checks from f6, the king has only h4, and the queen mates on h6.",
        "El caballo protege la dama en g7, así que el rey debe ir a h5. El caballo da jaque desde f6, el rey solo tiene h4 y la dama da mate en h6.",
      ),
    },
    {
      id: "calculation-checks/two-rooks-vs-king",
      stage: "assessment",
      difficulty: 4,
      fen: "4k3/3n1p1R/5Pp1/r7/1p2P3/1P6/p1r5/K2R4 w - - 3 37",
      prompt: t(
        "Black is about to win. White has one check. Does it work, and how?",
        "Las negras están por ganar. Las blancas tienen un solo jaque. ¿Funciona? ¿Cómo empieza?",
      ),
      idea: t(
        "The knight on d7 is closing the file of the other rook.",
        "El caballo de d7 está tapando la columna de la otra torre.",
      ),
      solutions: ["Rh8+"],
      line: ["Rh8+", "Nf8", "Rxf8+", "Kxf8", "Rd8#"],
      source: "lichess:bhtlm",
      explanation: t(
        "The knight must block on f8 and leaves the d-file open. White gives up the first rook to draw the king to f8, and the second one mates. The pawn on f6 covers e7 and g7.",
        "El caballo debe tapar en f8 y deja abierta la columna d. Las blancas entregan la primera torre para llevar al rey a f8, y la segunda da mate. El peón de f6 cubre e7 y g7.",
      ),
    },
    {
      id: "calculation-checks/checks-win-a-rook",
      stage: "transfer",
      fen: "3r4/8/8/5p2/5Nk1/6P1/5PK1/8 w - - 10 55",
      prompt: t(
        "Few pieces, no mate in sight. Which check wins material?",
        "Pocas piezas y ningún mate a la vista. ¿Qué jaque gana material?",
      ),
      idea: t(
        "A pawn can push the king to a square where the knight attacks him and the rook.",
        "Un peón puede empujar al rey a una casilla donde el caballo lo ataque junto con la torre.",
      ),
      solutions: ["f3+"],
      line: ["f3+", "Kg5", "Ne6+", "Kf6", "Nxd8"],
      source: "lichess:RvZyh",
      explanation: t(
        "The king has only g5. From e6 the knight attacks him and the rook on d8. Checks can also lead to a double attack instead of a mate.",
        "El rey solo tiene g5. Desde e6 el caballo lo ataca a él y a la torre de d8. Los jaques también pueden llevar a un ataque doble en vez de un mate.",
      ),
    },
  ],
  summary: t(
    "List all checks, count the answers and follow the chain to the end.",
    "Anota todos los jaques, cuenta las respuestas y sigue la cadena hasta el final.",
  ),
};

const captures: Lesson = {
  id: "calculation-captures",
  module: "calculation",
  title: t("Chains of captures", "Cadenas de capturas"),
  objectives: [
    t(
      "Count attackers and defenders before starting an exchange.",
      "Contar atacantes y defensores antes de empezar un cambio.",
    ),
    t(
      "Find the capture that removes a defender or opens a line.",
      "Encontrar la captura que quita un defensor o abre una línea.",
    ),
  ],
  prerequisites: ["calculation-candidate-moves"],
  concepts: ["checks-captures-threats", "removing-defender", "exchange-decisions"],
  difficulty: 3,
  minutes: 14,
  intro: [
    t(
      "On one square, compare attackers with defenders. With equal numbers and equal pieces the side that starts usually wins nothing.",
      "En una casilla, compara atacantes y defensores. Con números y piezas iguales, el que empieza normalmente no gana nada.",
    ),
    t(
      "Captures on different squares are harder. Follow them in order and keep the count of points.",
      "Las capturas en casillas distintas son más difíciles. Síguelas en orden y lleva la cuenta de los puntos.",
    ),
    t(
      "Always ask what the captured piece was doing. If it defended something, that something is now loose.",
      "Pregúntate siempre qué hacía la pieza capturada. Si defendía algo, eso quedó suelto.",
    ),
  ],
  examples: [
    {
      id: "calculation-captures/example-1",
      fen: "4r2k/pp2r1pp/6q1/2pP4/2P1bp2/P1Q2P1P/1B2R1P1/3R2K1 b - - 0 28",
      prompt: t(
        "The pawn on f3 attacks the bishop. Black captures instead of retreating.",
        "El peón de f3 ataca el alfil. Las negras capturan en vez de retroceder.",
      ),
      line: ["Bxf3", "Qxf3", "Rxe2"],
      notes: [
        t(
          "The bishop leaves the e-file open and attacks the rook on e2.",
          "El alfil deja abierta la columna e y ataca la torre de e2.",
        ),
        t(
          "White takes the bishop: minus 3 for Black.",
          "Las blancas capturan el alfil: menos 3 para las negras.",
        ),
        t(
          "The rook takes on e2: plus 5. The rook on e8 stands behind and protects it.",
          "La torre captura en e2: más 5. La torre de e8 está detrás y la protege.",
        ),
      ],
      squares: ["e4", "f3", "e2"],
      explanation: t(
        "The capture on f3 won a pawn, opened a file and attacked the same rook twice. White could not repair everything with one move.",
        "La captura en f3 ganó un peón, abrió una columna y atacó dos veces la misma torre. Las blancas no podían arreglar todo con una jugada.",
      ),
      source: "lichess:Uor6f",
    },
  ],
  demonstration: {
    id: "calculation-captures/demo",
    fen: "3rr3/3n1ppk/3Rb2p/p1B5/PpP1P3/1B5P/5PP1/3R2K1 b - - 0 25",
    prompt: t(
      "Follow the line and keep the count for Black.",
      "Sigue la línea y lleva la cuenta de las negras.",
    ),
    line: ["Nxc5", "Rxd8", "Rxd8", "Rxd8", "Nxb3"],
    notes: [
      t(
        "Plus 3. The knight leaves the d-file and also attacks the bishop on b3.",
        "Más 3. El caballo deja la columna d y además ataca el alfil de b3.",
      ),
      t("Minus 5.", "Menos 5."),
      t("Plus 5.", "Más 5."),
      t("Minus 5 again.", "Otra vez menos 5."),
      t(
        "Plus 3. In total Black gives a rook and gets two pieces.",
        "Más 3. En total, las negras dan una torre y reciben dos piezas.",
      ),
    ],
    explanation: t(
      "The count ends at plus 1, and two active pieces are often stronger than one rook. The second attack of the knight made it possible.",
      "La cuenta termina en más 1, y dos piezas activas suelen ser más fuertes que una torre. El segundo ataque del caballo lo hizo posible.",
    ),
    source: "lichess:37DVz",
  },
  exercises: [
    {
      id: "calculation-captures/remove-the-fork",
      stage: "guided",
      fen: "4r1k1/pppq2b1/2bp1Npp/5p2/2P4N/7P/PP1BQPP1/4R1K1 b - - 1 24",
      prompt: t(
        "The white knight attacks king, queen and rook. Which capture solves everything?",
        "El caballo blanco ataca al rey, la dama y la torre. ¿Qué captura lo resuelve todo?",
      ),
      idea: t(
        "Take the attacker, then count the exchanges on the e-file.",
        "Captura al atacante y luego cuenta los cambios en la columna e.",
      ),
      solutions: ["Bxf6"],
      line: ["Bxf6", "Qxe8+", "Qxe8", "Rxe8+", "Bxe8"],
      source: "lichess:01lNV",
      explanation: t(
        "On e8 White has two attackers, queen and rook. Black has two defenders, the queen and the bishop on c6 behind her. The last capture is Black's, so the knight was won.",
        "En e8 las blancas tienen dos atacantes, dama y torre. Las negras tienen dos defensores, la dama y el alfil de c6 detrás de ella. La última captura es negra, así que el caballo quedó ganado.",
      ),
    },
    {
      id: "calculation-captures/queen-and-pawn",
      stage: "guided",
      fen: "k2Q3r/p6P/1n5R/3p4/1q1P2P1/4P3/P7/K1R5 b - - 0 37",
      prompt: t(
        "White gives check and has a pawn on h7. Which capture begins the right line for Black?",
        "Las blancas dan jaque y tienen un peón en h7. ¿Qué captura inicia la línea correcta para las negras?",
      ),
      idea: t(
        "One black rook can meet the queen and later the new queen.",
        "Una torre negra puede ocuparse de la dama y después de la dama nueva.",
      ),
      solutions: ["Rxd8"],
      line: ["Rxd8", "h8=Q", "Rxh8", "Rxh8+", "Kb7"],
      source: "lichess:GzCYm",
      explanation: t(
        "Black takes a queen, then the promoted queen, and loses one rook. The king escapes to b7. Black has queen and knight against two rooks.",
        "Las negras capturan una dama, después la dama recién coronada, y pierden una torre. El rey escapa a b7. Las negras quedan con dama y caballo contra dos torres.",
      ),
    },
    {
      id: "calculation-captures/pawn-promotes-too",
      stage: "independent",
      fen: "3r2k1/5pp1/2p2np1/8/8/1P3P1P/P2p1QP1/q2R3K w - - 0 36",
      prompt: t(
        "White can take the queen or the pawn on d2. Calculate both. What is correct?",
        "Las blancas pueden capturar la dama o el peón de d2. Calcula las dos. ¿Qué es correcto?",
      ),
      idea: t(
        "After taking the more valuable piece, the pawn promotes. Count who controls that square.",
        "Después de capturar la pieza más valiosa, el peón corona. Cuenta quién controla esa casilla.",
      ),
      solutions: ["Rxa1"],
      line: ["Rxa1", "d1=Q+", "Rxd1", "Rxd1+", "Kh2"],
      source: "lichess:3vdZ6",
      explanation: t(
        "The rook takes the queen and returns to d1 to take the new one. White loses the rook but keeps the queen. After Qxd2 Black exchanges everything on d1 and stays a rook and a knight up.",
        "La torre captura la dama y vuelve a d1 para capturar la nueva. Las blancas pierden la torre pero conservan la dama. Tras Qxd2 las negras cambian todo en d1 y quedan con torre y caballo de más.",
      ),
    },
    {
      id: "calculation-captures/pull-the-knight",
      stage: "independent",
      fen: "r4rk1/pp3ppp/1qn1p3/3pP3/1P1BbP2/P4NP1/4B2P/R2QK2R b KQ - 0 17",
      prompt: t(
        "The bishop on e4 looks at the rook on h1 through a knight. Which capture uses it?",
        "El alfil de e4 mira la torre de h1 a través de un caballo. ¿Qué captura lo aprovecha?",
      ),
      idea: t(
        "Exchange until the knight has to leave its square.",
        "Cambia piezas hasta que el caballo tenga que dejar su casilla.",
      ),
      solutions: ["Nxd4"],
      line: ["Nxd4", "Qxd4", "Qxd4", "Nxd4", "Bxh1"],
      source: "lichess:jzjgi",
      explanation: t(
        "Everything is exchanged on d4 and the last recapture must be made by the knight from f3. Then the long diagonal is open and the rook on h1 falls.",
        "Todo se cambia en d4 y la última recaptura la debe hacer el caballo de f3. Entonces la diagonal larga queda abierta y cae la torre de h1.",
      ),
    },
    {
      id: "calculation-captures/count-first",
      stage: "assessment",
      fen: "3r2k1/pp3ppp/5n2/3p4/8/2N5/PP3PPP/3R2K1 w - - 0 1",
      prompt: t(
        "White thinks about taking on d5 with the knight and then with the rook. What is the result?",
        "Las blancas piensan en capturar en d5 con el caballo y después con la torre. ¿Cuál es el resultado?",
      ),
      idea: t(
        "Count two attackers and look for all the black pieces that see d5.",
        "Cuenta dos atacantes y busca todas las piezas negras que ven d5.",
      ),
      options: [
        { id: "a", text: t("White wins a pawn", "Las blancas ganan un peón") },
        { id: "b", text: t("White loses a rook for a pawn", "Las blancas pierden una torre por un peón") },
        { id: "c", text: t("The exchange is even", "El cambio es parejo") },
      ],
      correct: "b",
      explanation: t(
        "The knight on f6 and the rook on d8 defend d5. After Nxd5 Nxd5 Rxd5 Rxd5 White has taken a pawn and a knight, and has lost a knight and a rook.",
        "El caballo de f6 y la torre de d8 defienden d5. Tras Nxd5 Nxd5 Rxd5 Rxd5 las blancas capturaron un peón y un caballo, y perdieron un caballo y una torre.",
      ),
    },
    {
      id: "calculation-captures/exchange-into-pawns",
      stage: "transfer",
      difficulty: 4,
      fen: "6k1/p5p1/1p1qQ3/2p3p1/3p1N2/7P/PP4P1/7K b - - 0 28",
      prompt: t(
        "White gives check and Black is a piece down. Which capture leads to a won endgame?",
        "Las blancas dan jaque y las negras tienen una pieza menos. ¿Qué captura lleva a un final ganado?",
      ),
      idea: t(
        "After the queens go, compare the speed of a pawn with the speed of a knight.",
        "Cuando desaparezcan las damas, compara la velocidad de un peón con la de un caballo.",
      ),
      solutions: ["Qxe6"],
      line: ["Qxe6", "Nxe6", "d3", "Nxg5", "d2"],
      source: "lichess:HeoRI",
      explanation: t(
        "The recapture takes the knight away from d3. The d-pawn needs only three moves, and the white king on h1 is too far. Material is not everything at the end of a chain.",
        "La recaptura aleja el caballo de d3. El peón d necesita solo tres jugadas, y el rey blanco de h1 está demasiado lejos. El material no lo es todo al final de una cadena.",
      ),
    },
  ],
  summary: t(
    "Count, follow the order and ask what each captured piece was defending.",
    "Cuenta, sigue el orden y pregúntate qué defendía cada pieza capturada.",
  ),
};

const threats: Lesson = {
  id: "calculation-threats",
  module: "calculation",
  title: t("Quiet moves with a threat", "Jugadas tranquilas con amenaza"),
  objectives: [
    t(
      "Include quiet moves with a strong threat among the candidates.",
      "Incluir entre las candidatas las jugadas tranquilas con una amenaza fuerte.",
    ),
    t(
      "Check that the opponent cannot answer the threat with something bigger.",
      "Comprobar que el rival no pueda responder a la amenaza con algo mayor.",
    ),
  ],
  prerequisites: ["calculation-checks", "calculation-captures"],
  concepts: ["checks-captures-threats", "candidate-moves"],
  difficulty: 4,
  minutes: 14,
  intro: [
    t(
      "A quiet move is neither a check nor a capture. It can be the strongest move if it threatens something decisive.",
      "Una jugada tranquila no es jaque ni captura. Puede ser la más fuerte si amenaza algo decisivo.",
    ),
    t(
      "To find it, imagine that you may move twice. If two moves in a row would win, look for the first one.",
      "Para encontrarla, imagina que puedes mover dos veces. Si dos jugadas seguidas ganarían, busca la primera.",
    ),
    t(
      "Then give the turn to your opponent. Does he have a check, a capture or a defence?",
      "Después dale el turno a tu rival. ¿Tiene un jaque, una captura o una defensa?",
    ),
  ],
  examples: [
    {
      id: "calculation-threats/example-1",
      fen: "r4rk1/1pq1bp1p/p2pb3/2p5/2P1Q3/5RP1/PP5P/1K3BNR w - - 1 20",
      prompt: t(
        "Qxh7+ fails because the king takes. What if the queen had support?",
        "Qxh7+ falla porque el rey captura. ¿Y si la dama tuviera apoyo?",
      ),
      line: ["Bd3", "f5", "Qxe6+"],
      notes: [
        t(
          "Now Qxh7 would be mate. The bishop supports the queen on the diagonal.",
          "Ahora Qxh7 sería mate. El alfil apoya la dama en la diagonal.",
        ),
        t(
          "Black closes the diagonal, but the pawn no longer defends e6.",
          "Las negras cierran la diagonal, pero el peón deja de defender e6.",
        ),
        t("The queen takes the bishop with check.", "La dama captura el alfil con jaque."),
      ],
      squares: ["d3", "e4", "h7"],
      explanation: t(
        "The threat forced a concession. The defence against mate cost Black a bishop.",
        "La amenaza obligó a una concesión. La defensa contra el mate les costó un alfil a las negras.",
      ),
      source: "lichess:wVBvz",
    },
  ],
  demonstration: {
    id: "calculation-threats/demo",
    fen: "r5k1/pppq2pp/2n5/6r1/3Pp3/P1B1P3/1P3PPP/2RQ1RK1 b - - 1 19",
    prompt: t(
      "The rook on g5 pins the pawn on g2 to its king. Use it.",
      "La torre de g5 clava el peón de g2 contra su rey. Aprovéchalo.",
    ),
    line: ["Qh3", "g3", "Rh5", "Qxh5", "Qxh5"],
    notes: [
      t(
        "A quiet move beside three pawns. The threat is mate on g2, and the pinned pawn cannot take the queen.",
        "Una jugada tranquila junto a tres peones. La amenaza es mate en g2, y el peón clavado no puede capturar la dama.",
      ),
      t("White blocks the g-file.", "Las blancas tapan la columna g."),
      t("A second threat: mate on h2.", "Una segunda amenaza: mate en h2."),
      t(
        "White gives the queen for the rook to avoid it.",
        "Las blancas dan la dama por la torre para evitarlo.",
      ),
      t("Black has won the queen.", "Las negras ganaron la dama."),
    ],
    explanation: t(
      "Two quiet moves in a row, each with a threat of mate, are as forcing as checks.",
      "Dos jugadas tranquilas seguidas, cada una con amenaza de mate, obligan tanto como los jaques.",
    ),
    source: "lichess:wzuhb",
  },
  exercises: [
    {
      id: "calculation-threats/read-the-threat",
      stage: "guided",
      fen: "6k1/5ppp/8/8/8/8/q4PPP/3R2K1 b - - 0 1",
      prompt: t(
        "Black is a queen up for a rook, and it is Black's move. What does White threaten?",
        "Las negras tienen dama contra torre y les toca mover. ¿Qué amenazan las blancas?",
      ),
      idea: t(
        "Imagine that Black passes. Which white check has no answer?",
        "Imagina que las negras pasan. ¿Qué jaque blanco no tiene respuesta?",
      ),
      options: [
        { id: "a", text: t("Mate on d8", "Mate en d8") },
        { id: "b", text: t("To win the queen", "Ganar la dama") },
        { id: "c", text: t("Nothing", "Nada") },
      ],
      correct: "a",
      explanation: t(
        "The rook would mate on d8, because the pawns shut in the king. From a2 the queen cannot take on d8 or block on e8 or f8. Reading the threat is step 1.",
        "La torre daría mate en d8, porque los peones encierran al rey. Desde a2 la dama no puede capturar en d8 ni tapar en e8 o f8. Leer la amenaza es el paso 1.",
      ),
    },
    {
      id: "calculation-threats/open-the-diagonal",
      stage: "guided",
      fen: "r2q1rk1/pp1bbp1n/2npp2Q/8/3PP3/2NB1N2/PP3PPP/R4RK1 w - - 1 13",
      prompt: t(
        "The queen on h6 needs help to take on h7. Which quiet move prepares it?",
        "La dama de h6 necesita ayuda para capturar en h7. ¿Qué jugada tranquila la prepara?",
      ),
      idea: t(
        "Your own pawn is closing the diagonal of the bishop on d3.",
        "Tu propio peón está cerrando la diagonal del alfil de d3.",
      ),
      solutions: ["e5"],
      line: ["e5", "f5", "exf6"],
      source: "lichess:wImTm",
      explanation: t(
        "The advance opens the diagonal and threatens Qxh7 mate. Black blocks with …f5, but the capture en passant opens it again and White stays with a strong attack.",
        "El avance abre la diagonal y amenaza Qxh7 mate. Las negras tapan con …f5, pero la captura al paso vuelve a abrirla y las blancas conservan un ataque fuerte.",
      ),
    },
    {
      id: "calculation-threats/block-and-support",
      stage: "independent",
      fen: "8/7P/4k2P/5p2/5b2/3K4/p1N5/8 b - - 0 58",
      prompt: t(
        "Both sides are about to promote. Which move stops White and helps Black at the same time?",
        "Los dos bandos están por coronar. ¿Qué jugada frena a las blancas y ayuda a las negras a la vez?",
      ),
      idea: t(
        "One long diagonal contains both promotion squares.",
        "Una diagonal larga contiene las dos casillas de coronación.",
      ),
      solutions: ["Be5"],
      line: ["Be5", "h8=Q", "Bxh8"],
      source: "lichess:RjCfZ",
      explanation: t(
        "On e5 the bishop controls h8 and a1. If White promotes, the bishop takes. The threat to promote on a1 remains, now with the bishop's support.",
        "En e5 el alfil controla h8 y a1. Si las blancas coronan, el alfil captura. Sigue la amenaza de coronar en a1, ahora con el apoyo del alfil.",
      ),
    },
    {
      id: "calculation-threats/lure-the-bishop",
      stage: "independent",
      fen: "r4rk1/ppp1qppp/3b4/4p3/4P1b1/nPP3P1/2Q1NPBP/R1B2RK1 w - - 0 15",
      prompt: t(
        "White gives up a piece and Black recaptures. The idea needs a quiet move later. How does it start?",
        "Las blancas entregan una pieza y las negras recapturan. La idea necesita después una jugada tranquila. ¿Cómo empieza?",
      ),
      idea: t(
        "Choose the capture that leaves the black bishop on the edge, with your rook behind it.",
        "Elige la captura que deja el alfil negro en el borde, frente a tu torre.",
      ),
      solutions: ["Bxa3"],
      line: ["Bxa3", "Bxa3", "b4"],
      source: "lichess:mncTX",
      explanation: t(
        "After …Bxa3 the pawn goes to b4 and closes the bishop's way back. The rook on a1 attacks it, so White wins a piece. Black can only take a pawn for it.",
        "Tras …Bxa3 el peón va a b4 y le cierra la vuelta al alfil. La torre de a1 lo ataca, así que las blancas ganan una pieza. Las negras solo pueden llevarse un peón a cambio.",
      ),
    },
    {
      id: "calculation-threats/second-runner",
      stage: "assessment",
      fen: "8/8/1R4P1/8/4p1rP/1p2K1k1/8/8 w - - 1 54",
      prompt: t(
        "The black rook attacks both white pawns. Which move keeps the win?",
        "La torre negra ataca los dos peones blancos. ¿Qué jugada conserva la victoria?",
      ),
      idea: t(
        "Two pawns side by side protect each other's way.",
        "Dos peones que avanzan juntos se protegen el camino.",
      ),
      solutions: ["h5"],
      line: ["h5", "Kh4", "h6"],
      source: "lichess:VuG4u",
      explanation: t(
        "The h-pawn protects its partner on g6, and the threat is to walk on together. If White hurries with g7, the rook takes the pawn. If White takes on b3, the rook takes on g6.",
        "El peón h protege a su compañero de g6, y la amenaza es seguir avanzando juntos. Si las blancas se apuran con g7, la torre captura el peón. Si capturan en b3, la torre captura en g6.",
      ),
    },
    {
      id: "calculation-threats/leave-the-capture",
      stage: "transfer",
      fen: "8/8/3K1k2/4pp1p/5P1P/6P1/8/8 b - - 1 61",
      prompt: t(
        "A pawn endgame. Black can capture on f4 or do something quieter. What wins?",
        "Un final de peones. Las negras pueden capturar en f4 o hacer algo más tranquilo. ¿Qué gana?",
      ),
      idea: t(
        "A passed pawn has no enemy pawn in its way or beside it. Count its steps and the steps of the white king.",
        "Un peón pasado no tiene peones rivales delante ni en las columnas vecinas. Cuenta sus pasos y los del rey blanco.",
      ),
      solutions: ["e4"],
      line: ["e4", "Kc5", "e3", "Kb4", "e2"],
      source: "lichess:xxfkf",
      explanation: t(
        "The pawn runs and the white king is too late. After …exf4 gxf4 the passed pawn is gone, and the white king comes back to win the pawns.",
        "El peón corre y el rey blanco llega tarde. Tras …exf4 gxf4 desaparece el peón pasado, y el rey blanco vuelve para ganar los peones.",
      ),
    },
  ],
  summary: t(
    "If two moves in a row would win, find the first one and test the reply.",
    "Si dos jugadas seguidas ganarían, encuentra la primera y pon a prueba la respuesta.",
  ),
};

const forcing: Lesson = {
  id: "calculation-forcing-variations",
  module: "calculation",
  title: t("Longer forcing variations", "Variantes forzadas más largas"),
  objectives: [
    t(
      "Calculate three of your own moves in a forced line.",
      "Calcular tres jugadas propias en una línea forzada.",
    ),
    t(
      "Accept a sacrifice only when the end is clear.",
      "Aceptar un sacrificio solo cuando el final está claro.",
    ),
  ],
  prerequisites: ["calculation-checks", "calculation-captures"],
  concepts: ["checks-captures-threats", "calculation-trees", "tactical-sacrifice"],
  difficulty: 4,
  minutes: 16,
  intro: [
    t(
      "A variation is a sequence of moves for both sides. It is forcing when each of your moves limits the replies.",
      "Una variante es una secuencia de jugadas de los dos bandos. Es forzada cuando cada jugada tuya limita las respuestas.",
    ),
    t(
      "Say it in your head: I play this, he must play that, I play this. If you cannot say what he must play, the line is not forcing yet.",
      "Dilo en tu mente: juego esto, él debe jugar aquello, juego esto otro. Si no puedes decir qué debe jugar, la línea todavía no es forzada.",
    ),
    t(
      "Stop when there are no more checks, captures or serious threats. Only there you judge the position.",
      "Detente cuando ya no haya jaques, capturas ni amenazas serias. Solo ahí valoras la posición.",
    ),
  ],
  examples: [
    {
      id: "calculation-forcing-variations/example-1",
      fen: "6rk/2p2p1p/p2p1p2/Pp1P3q/4PP2/4QbP1/1P5P/2R1R1K1 b - - 1 33",
      prompt: t(
        "The pawn on g3 protects the white king. Black removes it.",
        "El peón de g3 protege al rey blanco. Las negras lo eliminan.",
      ),
      line: ["Rxg3+", "hxg3", "Qh1+", "Kf2", "Qg2#"],
      notes: [
        t(
          "I give a rook with check. The g-file and the h-file open.",
          "Entrego una torre con jaque. Se abren las columnas g y h.",
        ),
        t(
          "He takes. If Kf2, then Qxh2+ also mates soon.",
          "Captura. Si Kf2, entonces Qxh2+ también da mate pronto.",
        ),
        t(
          "I enter on h1. The bishop on f3 protects the queen.",
          "Entro en h1. El alfil de f3 protege la dama.",
        ),
        t("He has only one legal move.", "Tiene una sola jugada legal."),
        t("Mate, again protected by the bishop.", "Mate, otra vez con el apoyo del alfil."),
      ],
      squares: ["g3", "h1", "g2", "f3"],
      explanation: t(
        "The rook was worth less than the open line. Black knew it because the line ended in mate, not because it looked good.",
        "La torre valía menos que la línea abierta. Las negras lo sabían porque la variante terminaba en mate, no porque se viera bien.",
      ),
      source: "lichess:SRGVH",
    },
  ],
  demonstration: {
    id: "calculation-forcing-variations/demo",
    fen: "r4rk1/p2n1p2/2p1p1p1/8/3pQP2/6R1/qP3P1P/2K3R1 w - - 0 21",
    prompt: t(
      "Two rooks on the g-file. Black threatens your king, so every move must be a check.",
      "Dos torres en la columna g. Las negras amenazan a tu rey, así que cada jugada debe ser jaque.",
    ),
    line: ["Rxg6+", "fxg6", "Qxg6+", "Kh8", "Qh6#"],
    notes: [
      t("The rook takes the pawn that covers the king.", "La torre captura el peón que cubre al rey."),
      t("Other king moves also lose to mate.", "Las otras jugadas de rey también pierden por mate."),
      t(
        "The queen enters with check. The second rook is behind her.",
        "La dama entra con jaque. La segunda torre está detrás.",
      ),
      t("The only square.", "La única casilla."),
      t("The rook on g1 covers the g-file.", "La torre de g1 cubre la columna g."),
    ],
    explanation: t(
      "If White slowed down for one move, Black's queen would attack with check. Forcing lines leave no time for that.",
      "Si las blancas perdieran un tiempo, la dama negra atacaría con jaque. Las líneas forzadas no dan tiempo para eso.",
    ),
    source: "lichess:DbAMW",
  },
  exercises: [
    {
      id: "calculation-forcing-variations/open-g-file",
      stage: "guided",
      fen: "2k3rr/ppp2p2/2np4/4p2R/4P1P1/1P1Pq3/PBPN2BK/R2Q4 b - - 0 20",
      prompt: t(
        "White's king on h2 has two black rooks in front. Which capture opens the way?",
        "El rey blanco de h2 tiene dos torres negras enfrente. ¿Qué captura abre el camino?",
      ),
      idea: t(
        "After the exchange, a white pawn leaves the g-file. Which black rook profits?",
        "Después del cambio, un peón blanco deja la columna g. ¿Qué torre negra se beneficia?",
      ),
      solutions: ["Rxh5+"],
      line: ["Rxh5+", "gxh5", "Qg3+", "Kg1", "Qxg2#"],
      source: "lichess:btKpq",
      explanation: t(
        "When the g-pawn recaptures, the rook on g8 sees g2. The queen checks from g3, and wherever the king goes she takes the bishop with mate.",
        "Cuando recaptura el peón g, la torre de g8 ve g2. La dama da jaque desde g3, y vaya donde vaya el rey, captura el alfil con mate.",
      ),
    },
    {
      id: "calculation-forcing-variations/decoy-on-f8",
      stage: "guided",
      fen: "3r2k1/5p1p/p5pP/4q3/1p6/5Q2/P2p2P1/5RK1 w - - 0 33",
      prompt: t(
        "Black will soon have a second queen. How does White win first?",
        "Las negras pronto tendrán una segunda dama. ¿Cómo ganan antes las blancas?",
      ),
      idea: t(
        "The pawn on h6 already covers one escape. The last rank is the target.",
        "El peón de h6 ya cubre una salida. El objetivo es la última fila.",
      ),
      solutions: ["Qxf7+"],
      line: ["Qxf7+", "Kh8", "Qf8+", "Rxf8", "Rxf8#"],
      source: "lichess:BaJpg",
      explanation: t(
        "The rook on f1 protects the queen on f7. The king goes to the corner, the queen gives herself up on f8 and the rook mates. The pawn on h6 covers g7.",
        "La torre de f1 protege la dama en f7. El rey va a la esquina, la dama se entrega en f8 y la torre da mate. El peón de h6 cubre g7.",
      ),
    },
    {
      id: "calculation-forcing-variations/knight-support",
      stage: "independent",
      fen: "7k/p2qb1p1/1pp5/4prNp/7Q/1P1Pn2P/1PP3PK/R7 w - - 0 26",
      prompt: t(
        "White has two checks. Which one mates, and why must it come at once?",
        "Las blancas tienen dos jaques. ¿Cuál da mate y por qué debe ser ahora?",
      ),
      idea: t(
        "The knight on g5 protects a square next to the king, but a black rook attacks it.",
        "El caballo de g5 protege una casilla junto al rey, pero una torre negra lo ataca.",
      ),
      solutions: ["Qxh5+"],
      line: ["Qxh5+", "Kg8", "Qh7+", "Kf8", "Qh8#"],
      source: "lichess:6eoe1",
      explanation: t(
        "The knight protects the queen on h7 and also covers f7. The king runs to f8 and the queen mates on the last rank. If White waits, Black takes the knight.",
        "El caballo protege la dama en h7 y además cubre f7. El rey huye a f8 y la dama da mate en la última fila. Si las blancas esperan, las negras capturan el caballo.",
      ),
    },
    {
      id: "calculation-forcing-variations/overload-the-rook",
      stage: "independent",
      fen: "2kr2r1/pp2bp1B/2p1p2B/4q1P1/7Q/1PP4P/2K2P2/3R3R b - - 0 22",
      prompt: t(
        "White attacks the rook on g8. Black has something stronger. Which check starts it?",
        "Las blancas atacan la torre de g8. Las negras tienen algo más fuerte. ¿Qué jaque lo inicia?",
      ),
      idea: t(
        "Get closer to the rook on d1 with check, then count attackers there.",
        "Acércate a la torre de d1 con jaque y luego cuenta los atacantes allí.",
      ),
      solutions: ["Qe2+"],
      line: ["Qe2+", "Kb1", "Rxd1+", "Rxd1", "Qxd1+"],
      source: "lichess:nAe4p",
      explanation: t(
        "The queen attacks the king and d1. After Kb1 Black takes twice on d1, each time with check, and wins a rook. White never gets time to take on g8.",
        "La dama ataca al rey y a d1. Tras Kb1 las negras capturan dos veces en d1, siempre con jaque, y ganan una torre. Las blancas nunca tienen tiempo de capturar en g8.",
      ),
    },
    {
      id: "calculation-forcing-variations/drag-the-king",
      stage: "assessment",
      fen: "2R5/p2rqp1k/B2b2pp/1P6/P2p4/3Q3P/5PP1/6K1 b - - 0 32",
      prompt: t(
        "Black can win the queen in three moves. How does the line begin?",
        "Las negras pueden ganar la dama en tres jugadas. ¿Cómo empieza la línea?",
      ),
      idea: t(
        "First make the white queen the only defender of her king, then distract the king.",
        "Primero haz que la dama blanca sea la única que cubra a su rey, y luego distrae al rey.",
      ),
      solutions: ["Qe1+"],
      line: ["Qe1+", "Qf1", "Bh2+", "Kxh2", "Qxf1"],
      source: "lichess:dYIUl",
      explanation: t(
        "White must block with the queen on f1. The bishop checks from h2 and pulls the king away from her. Then she has no protection. Black gives a bishop for a queen.",
        "Las blancas deben tapar con la dama en f1. El alfil da jaque desde h2 y aleja al rey de ella. Entonces queda sin protección. Las negras dan un alfil por una dama.",
      ),
    },
    {
      id: "calculation-forcing-variations/simplify-to-win",
      stage: "transfer",
      fen: "8/8/rk6/2p3R1/5P2/2K5/8/8 w - - 0 60",
      prompt: t(
        "Rooks and one pawn each. Which forcing line turns this into a simple win?",
        "Torres y un peón por bando. ¿Qué línea forzada convierte esto en una victoria simple?",
      ),
      idea: t(
        "The black rook and king stand on the same rank.",
        "La torre y el rey negros están en la misma fila.",
      ),
      solutions: ["Rg6+"],
      line: ["Rg6+", "Ka5", "Rxa6+", "Kxa6", "f5"],
      source: "lichess:LGX8g",
      explanation: t(
        "The check forces the exchange of rooks. The black king ends on the a-file, far from the f-pawn, while the white king holds the c-pawn. The pawn will promote.",
        "El jaque obliga a cambiar las torres. El rey negro termina en la columna a, lejos del peón f, mientras el rey blanco frena el peón c. El peón va a coronar.",
      ),
    },
  ],
  summary: t(
    "I play, he must, I play. Go on until the position is quiet.",
    "Juego, él debe, juego. Sigue hasta que la posición quede tranquila.",
  ),
};

export const forcingLessons = [candidates, checks, captures, threats, forcing];
