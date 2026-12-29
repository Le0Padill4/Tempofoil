import { text as t } from "../../../../domain/pedagogy/contracts.ts";
import type { Lesson } from "../../../../domain/pedagogy/curriculum.ts";

const start = "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1";

const values: Lesson = {
  id: "fundamentals-piece-values",
  module: "fundamentals",
  title: t("What pieces are worth and how to keep them safe", "Cuánto valen las piezas y cómo cuidarlas"),
  objectives: [
    t(
      "Use the usual point values to judge an exchange.",
      "Usar los valores habituales para juzgar un cambio.",
    ),
    t("Tell a free piece from a defended one.", "Distinguir una pieza gratis de una defendida."),
  ],
  prerequisites: ["fundamentals-check"],
  concepts: ["piece-values", "piece-safety"],
  difficulty: 1,
  minutes: 12,
  intro: [
    t(
      "A simple scale helps: pawn 1, knight 3, bishop 3, rook 5, queen 9. The king has no price, because losing him ends the game.",
      "Una escala simple ayuda: peón 1, caballo 3, alfil 3, torre 5, dama 9. El rey no tiene precio, porque perderlo termina la partida.",
    ),
    t(
      "The points are a guide for exchanges. They do not decide the game.",
      "Los puntos son una guía para los cambios. No deciden la partida.",
    ),
    t(
      "A piece is defended when a friend can recapture on its square. A piece without defenders is called loose or hanging.",
      "Una pieza está defendida cuando una compañera puede recapturar en su casilla. Si no tiene defensores, se dice que está suelta o colgada.",
    ),
  ],
  examples: [
    {
      id: "fundamentals-piece-values/example-1",
      fen: "r4rk1/ppp2ppp/2n5/8/8/2N2B2/PPP2PPP/R4RK1 w - - 0 1",
      prompt: t(
        "White has one piece more. A bishop is exchanged for a knight.",
        "Las blancas tienen una pieza de más. Se cambia un alfil por un caballo.",
      ),
      line: ["Bxc6", "bxc6"],
      notes: [
        t("White takes a knight: plus 3.", "Las blancas capturan un caballo: más 3."),
        t("Black recaptures the bishop: minus 3.", "Las negras recapturan el alfil: menos 3."),
      ],
      explanation: t(
        "The exchange is even, 3 for 3. White still has the extra knight, and now fewer pieces remain to fight against it.",
        "El cambio es parejo, 3 por 3. Las blancas conservan el caballo de más, y ahora quedan menos piezas para luchar contra él.",
      ),
    },
    {
      id: "fundamentals-piece-values/example-2",
      fen: "r2qk3/ppp2ppp/3b4/8/3Q4/2N5/PPP2PPP/R3K3 w - - 0 1",
      prompt: t(
        "The bishop on d6 looks free, but it is defended.",
        "El alfil de d6 parece gratis, pero está defendido.",
      ),
      line: ["Qxd6", "cxd6"],
      notes: [
        t("A mistake: the queen takes a defended piece.", "Un error: la dama captura una pieza defendida."),
        t(
          "The pawn recaptures. White gave 9 points for 3.",
          "El peón recaptura. Las blancas dieron 9 puntos por 3.",
        ),
      ],
      mistakes: [0],
      squares: ["d6", "c7", "d8"],
      explanation: t(
        "The pawn on c7 and the queen on d8 both defend d6. Before you capture, look for everything that can recapture.",
        "El peón de c7 y la dama de d8 defienden d6. Antes de capturar, busca todo lo que pueda recapturar.",
      ),
    },
  ],
  demonstration: {
    id: "fundamentals-piece-values/demo",
    fen: "r3k2r/ppp2ppp/8/3n4/8/8/PPP2PPP/3RK2R w - - 0 1",
    prompt: t(
      "Take the loose piece and then take care of yours.",
      "Captura la pieza suelta y después cuida la tuya.",
    ),
    line: ["Rxd5", "c6", "Rd4"],
    notes: [
      t("Nothing defends the knight on d5. It is free.", "Nadie defiende el caballo de d5. Es gratis."),
      t(
        "The pawn attacks the rook. A pawn is worth 1 and the rook 5.",
        "El peón ataca la torre. El peón vale 1 y la torre 5.",
      ),
      t(
        "The rook steps back to a square that no black piece attacks.",
        "La torre retrocede a una casilla que ninguna pieza negra ataca.",
      ),
    ],
    explanation: t(
      "After every enemy move, ask what it attacks. The win of a piece only counts if you do not give one back.",
      "Después de cada jugada rival, pregúntate qué ataca. Ganar una pieza solo sirve si no devuelves otra.",
    ),
  },
  exercises: [
    {
      id: "fundamentals-piece-values/count-points",
      stage: "guided",
      fen: "4k3/8/8/8/2bn4/8/3P4/R3K3 w - - 0 1",
      prompt: t(
        "Add up the points of both sides without the kings. Who has more?",
        "Suma los puntos de los dos bandos sin contar los reyes. ¿Quién tiene más?",
      ),
      idea: t(
        "Bishop and knight are worth 3 each. The rook is worth 5.",
        "El alfil y el caballo valen 3 cada uno. La torre vale 5.",
      ),
      options: [
        { id: "a", text: t("White has more points", "Las blancas tienen más puntos") },
        { id: "b", text: t("Black has more points", "Las negras tienen más puntos") },
        { id: "c", text: t("Both have the same", "Los dos tienen lo mismo") },
      ],
      correct: "c",
      explanation: t(
        "White has 5 + 1 and Black has 3 + 3. Six against six.",
        "Las blancas tienen 5 + 1 y las negras 3 + 3. Seis contra seis.",
      ),
    },
    {
      id: "fundamentals-piece-values/loose-piece",
      stage: "guided",
      fen: "r3k3/ppp2p1n/3b4/8/8/3Q4/PPP2PPP/R3K3 w - - 0 1",
      prompt: t(
        "The queen attacks two black pieces. Touch the one that nobody defends.",
        "La dama ataca dos piezas negras. Toca la que nadie defiende.",
      ),
      idea: t(
        "For each target, ask which black unit could recapture.",
        "Para cada objetivo, pregúntate qué pieza o peón negro podría recapturar.",
      ),
      squares: ["h7"],
      rule: { type: "targets", by: "w", loose: true },
      explanation: t(
        "The pawn on c7 defends the bishop on d6. Nothing defends the knight on h7, and the queen reaches it through e4, f5 and g6.",
        "El peón de c7 defiende el alfil de d6. Nadie defiende el caballo de h7, y la dama llega por e4, f5 y g6.",
      ),
    },
    {
      id: "fundamentals-piece-values/free-piece",
      stage: "independent",
      fen: "r4rk1/pp3ppp/2n5/8/2p3b1/2N1N3/PPP2PPP/R4RK1 w - - 0 1",
      prompt: t(
        "White can capture a pawn or a piece. Which capture wins the most?",
        "Las blancas pueden capturar un peón o una pieza. ¿Cuál captura gana más?",
      ),
      idea: t(
        "Compare the values, then check that nothing recaptures.",
        "Compara los valores y después comprueba que nadie recapture.",
      ),
      solutions: ["Nxg4"],
      explanation: t(
        "The bishop on g4 has no defender, so the knight on e3 wins 3 points. Taking on c4 wins only 1.",
        "El alfil de g4 no tiene defensor, así que el caballo de e3 gana 3 puntos. Capturar en c4 gana solo 1.",
      ),
    },
    {
      id: "fundamentals-piece-values/bishop-for-rook",
      stage: "independent",
      fen: "3r1rk1/pp3ppp/2n1b3/6B1/8/2P2N2/PP3PPP/R4RK1 w - - 0 1",
      prompt: t(
        "Which capture wins material even though Black can recapture?",
        "¿Qué captura gana material aunque las negras puedan recapturar?",
      ),
      idea: t("Give a piece worth 3 for one worth 5.", "Entrega una pieza que vale 3 por una que vale 5."),
      solutions: ["Bxd8"],
      explanation: t(
        "The bishop takes the rook on d8 and Black recaptures with the knight or the other rook. White gives 3 and gets 5. This is called winning the exchange.",
        "El alfil captura la torre de d8 y las negras recapturan con el caballo o la otra torre. Las blancas dan 3 y reciben 5. Se llama ganar la calidad.",
      ),
    },
    {
      id: "fundamentals-piece-values/defended-pawn",
      stage: "assessment",
      fen: "1r4k1/1p3ppp/p1n5/8/8/1Q3N2/PP3PPP/6K1 w - - 0 1",
      prompt: t("White thinks about Qxb7. What happens?", "Las blancas piensan en Qxb7. ¿Qué ocurre?"),
      idea: t(
        "Find what stands behind the pawn on the same file.",
        "Busca qué hay detrás del peón en la misma columna.",
      ),
      options: [
        { id: "a", text: t("White wins a free pawn", "Las blancas ganan un peón gratis") },
        { id: "b", text: t("The rook takes the queen", "La torre captura la dama") },
        { id: "c", text: t("The knight takes the queen", "El caballo captura la dama") },
      ],
      correct: "b",
      explanation: t(
        "The rook on b8 defends b7 and recaptures the queen. The knight on c6 does not reach b7. One point is not worth nine.",
        "La torre de b8 defiende b7 y captura la dama. El caballo de c6 no llega a b7. Un punto no vale nueve.",
      ),
    },
    {
      id: "fundamentals-piece-values/safe-queen",
      stage: "transfer",
      fen: "rnb1kbnr/ppp1pppp/8/3q4/8/2N5/PPPP1PPP/R1BQKBNR b KQkq - 1 3",
      prompt: t(
        "The knight on c3 attacks the black queen. Which of these moves would lose her?",
        "El caballo de c3 ataca la dama negra. ¿Con cuál de estas jugadas se perdería?",
      ),
      idea: t(
        "For each square, ask which white piece reaches it.",
        "Para cada casilla, pregúntate qué pieza blanca llega hasta ella.",
      ),
      options: [
        { id: "a", text: t("Qa5", "Qa5") },
        { id: "b", text: t("Qd6", "Qd6") },
        { id: "c", text: t("Qc4", "Qc4") },
      ],
      correct: "c",
      explanation: t(
        "On c4 the bishop from f1 takes her through e2 and d3. No white piece attacks a5 or d6 at the moment.",
        "En c4 la captura el alfil de f1 pasando por e2 y d3. Por ahora ninguna pieza blanca ataca a5 ni d6.",
      ),
    },
  ],
  summary: t(
    "Before a capture, compare values and look for the recapture. After a move, check what is loose.",
    "Antes de capturar, compara valores y busca la recaptura. Después de cada jugada, revisa qué quedó suelto.",
  ),
};

const opening: Lesson = {
  id: "fundamentals-opening-principles",
  module: "fundamentals",
  title: t("How to start a game", "Cómo empezar una partida"),
  objectives: [
    t("Occupy the centre, develop pieces and castle.", "Ocupar el centro, desarrollar las piezas y enrocar."),
    t("Avoid moves that lose time in the opening.", "Evitar jugadas que pierden tiempo en la apertura."),
  ],
  prerequisites: ["fundamentals-castling", "fundamentals-piece-values"],
  concepts: ["center-control", "piece-development", "king-safety"],
  difficulty: 2,
  minutes: 12,
  intro: [
    t(
      "The centre is e4, d4, e5 and d5. Pieces near the centre reach more squares.",
      "El centro son e4, d4, e5 y d5. Las piezas cerca del centro alcanzan más casillas.",
    ),
    t(
      "Developing means bringing a piece from its starting square into play. Knights and bishops usually go first.",
      "Desarrollar es sacar una pieza de su casilla inicial para que entre en juego. Los caballos y los alfiles suelen salir primero.",
    ),
    t(
      "A good start has three goals: a pawn in the centre, a new piece on each move, and an early castling.",
      "Un buen comienzo tiene tres metas: un peón en el centro, una pieza nueva en cada jugada y un enroque temprano.",
    ),
  ],
  examples: [
    {
      id: "fundamentals-opening-principles/example-1",
      fen: start,
      prompt: t("Both sides follow the three goals.", "Los dos bandos siguen las tres metas."),
      line: ["e4", "e5", "Nf3", "Nc6", "Bc4", "Bc5", "O-O", "Nf6", "d3"],
      notes: [
        t(
          "A pawn in the centre. It also opens the way for the bishop and the queen.",
          "Un peón en el centro. También abre paso al alfil y a la dama.",
        ),
        t("Black takes a share of the centre.", "Las negras toman su parte del centro."),
        t("A knight comes out and attacks e5.", "Sale un caballo y ataca e5."),
        t("Black defends by developing.", "Las negras defienden desarrollando."),
        t("The bishop looks at the centre and at f7.", "El alfil mira el centro y f7."),
        t("The black bishop does the same towards f2.", "El alfil negro hace lo mismo hacia f2."),
        t("The king is safe after only four moves.", "El rey está a salvo en solo cuatro jugadas."),
        t("The knight comes out and attacks e4.", "El caballo sale y ataca e4."),
        t("The pawn defends e4 and frees the bishop on c1.", "El peón defiende e4 y libera el alfil de c1."),
      ],
      squares: ["e4", "d4", "e5", "d5"],
      explanation: t(
        "Almost every move brought something new into play. Nobody moved the same piece twice.",
        "Casi cada jugada trajo algo nuevo al juego. Nadie movió dos veces la misma pieza.",
      ),
    },
    {
      id: "fundamentals-opening-principles/example-2",
      fen: start,
      prompt: t("White brings the queen out too soon.", "Las blancas sacan la dama demasiado pronto."),
      line: ["e4", "e5", "Qh5", "Nc6", "Bc4", "g6", "Qf3", "Nf6"],
      notes: [
        t("A good first move.", "Una buena primera jugada."),
        t("Black answers in the centre.", "Las negras responden en el centro."),
        t(
          "The queen attacks e5 and f7, but she is easy to chase.",
          "La dama ataca e5 y f7, pero es fácil perseguirla.",
        ),
        t("Black defends e5 and develops.", "Las negras defienden e5 y desarrollan."),
        t("Now White threatens Qxf7 mate.", "Ahora las blancas amenazan Qxf7 mate."),
        t(
          "The pawn closes the diagonal and attacks the queen.",
          "El peón cierra la diagonal y ataca la dama.",
        ),
        t(
          "She has to move again and threatens f7 once more.",
          "Tiene que moverse otra vez y vuelve a amenazar f7.",
        ),
        t(
          "The knight blocks the f-file and is one more piece in play.",
          "El caballo tapa la columna f y es otra pieza en juego.",
        ),
      ],
      squares: ["f3", "f6"],
      explanation: t(
        "White moved the queen twice while Black brought out two knights. Threats that are easy to stop help the opponent.",
        "Las blancas movieron la dama dos veces mientras las negras sacaron dos caballos. Las amenazas fáciles de parar ayudan al rival.",
      ),
    },
  ],
  demonstration: {
    id: "fundamentals-opening-principles/demo",
    fen: start,
    prompt: t(
      "Start with the d-pawn and follow the same goals.",
      "Empieza con el peón d y sigue las mismas metas.",
    ),
    line: ["d4", "d5", "Nf3", "Nf6", "Bf4", "e6", "e3", "Bd6", "Bd3", "O-O", "O-O"],
    notes: [
      t("A pawn in the centre.", "Un peón en el centro."),
      t("Black does the same.", "Las negras hacen lo mismo."),
      t("The knight looks at e5.", "El caballo mira e5."),
      t("Black develops too.", "Las negras también desarrollan."),
      t(
        "The bishop leaves before the pawn on e2 closes its way.",
        "El alfil sale antes de que el peón de e2 le cierre el paso.",
      ),
      t("Black opens the way for the other bishop.", "Las negras abren paso al otro alfil."),
      t("The pawn supports d4 and frees the bishop on f1.", "El peón apoya d4 y libera el alfil de f1."),
      t("Black offers an exchange of bishops.", "Las negras ofrecen un cambio de alfiles."),
      t("The last piece between king and rook leaves.", "Sale la última pieza entre el rey y la torre."),
      t("Black castles.", "Las negras enrocan."),
      t("White castles too. The opening went well.", "Las blancas también enrocan. La apertura salió bien."),
    ],
    explanation: t(
      "Different first move, same plan: centre, pieces, king.",
      "Otra primera jugada, el mismo plan: centro, piezas, rey.",
    ),
  },
  exercises: [
    {
      id: "fundamentals-opening-principles/develop-and-attack",
      stage: "guided",
      fen: "rnbqkbnr/pppp1ppp/8/4p3/4P3/8/PPPP1PPP/RNBQKBNR w KQkq - 0 2",
      prompt: t(
        "Which move develops a knight and attacks the pawn on e5?",
        "¿Qué jugada desarrolla un caballo y ataca el peón de e5?",
      ),
      idea: t(
        "Draw the L of each knight and see which one reaches e5 on the next jump.",
        "Dibuja la L de cada caballo y mira cuál llega a e5 en el salto siguiente.",
      ),
      solutions: ["Nf3"],
      unique: false,
      explanation: t(
        "The knight attacks e5 and also clears the way to castle. A move with two uses gains time.",
        "El caballo ataca e5 y además despeja el camino para enrocar. Una jugada con dos utilidades gana tiempo.",
      ),
    },
    {
      id: "fundamentals-opening-principles/new-piece",
      stage: "guided",
      fen: "r1bqkbnr/pppp1ppp/2n5/4p3/4P3/5N2/PPPP1PPP/RNBQKB1R w KQkq - 2 3",
      prompt: t(
        "Which of these moves brings a new piece into play?",
        "¿Cuál de estas jugadas pone en juego una pieza nueva?",
      ),
      idea: t(
        "Discard pawn moves and pieces that are already out.",
        "Descarta las jugadas de peón y las piezas que ya salieron.",
      ),
      options: [
        { id: "a", text: t("Bc4", "Bc4") },
        { id: "b", text: t("Ng5", "Ng5") },
        { id: "c", text: t("a3", "a3") },
      ],
      correct: "a",
      explanation: t(
        "The bishop leaves its starting square. Ng5 moves the same knight again, and the queen on d8 can take it. a3 does not help any piece.",
        "El alfil deja su casilla inicial. Ng5 mueve otra vez el mismo caballo, y la dama de d8 puede capturarlo. a3 no ayuda a ninguna pieza.",
      ),
    },
    {
      id: "fundamentals-opening-principles/defend-developing",
      stage: "independent",
      fen: "rnbqkbnr/pppp1ppp/8/4p3/4P3/5N2/PPPP1PPP/RNBQKB1R b KQkq - 1 2",
      prompt: t(
        "White attacks e5. How does Black defend it by developing a queen's-side piece?",
        "Las blancas atacan e5. ¿Cómo lo defienden las negras desarrollando una pieza del flanco de dama?",
      ),
      idea: t(
        "One knight can protect the pawn and also look at d4.",
        "Un caballo puede proteger el peón y además mirar d4.",
      ),
      solutions: ["Nc6"],
      unique: false,
      explanation: t(
        "The knight defends e5 and controls d4. Defending with the queen would block the bishops and expose her.",
        "El caballo defiende e5 y controla d4. Defender con la dama taparía a los alfiles y la expondría.",
      ),
    },
    {
      id: "fundamentals-opening-principles/king-first",
      stage: "independent",
      fen: "r1bqk2r/ppp2ppp/2np1n2/2b1p3/2B1P3/2NP1N2/PPP2PPP/R1BQK2R w KQkq - 0 6",
      prompt: t(
        "Three white minor pieces are out. Which move completes the third goal of the opening?",
        "Ya salieron tres piezas menores blancas. ¿Qué jugada cumple la tercera meta de la apertura?",
      ),
      idea: t("Look at the king. It is still in the centre.", "Mira el rey. Todavía está en el centro."),
      solutions: ["O-O"],
      unique: false,
      explanation: t(
        "There is a pawn in the centre and the pieces are out. Castling brings the king to safety and the rook into the game.",
        "Hay un peón en el centro y las piezas ya salieron. El enroque pone el rey a salvo y mete la torre en el juego.",
      ),
    },
    {
      id: "fundamentals-opening-principles/support-centre",
      stage: "assessment",
      fen: "rnbqkbnr/ppp1pppp/8/3p4/2PP4/8/PP2PPPP/RNBQKBNR b KQkq - 0 2",
      prompt: t(
        "White attacks d5. Which pawn move supports it and opens the way for the bishop on f8?",
        "Las blancas atacan d5. ¿Qué jugada de peón lo apoya y abre paso al alfil de f8?",
      ),
      idea: t(
        "Two pawns can support d5. Only one of them stands in front of that bishop's diagonal.",
        "Dos peones pueden apoyar d5. Solo uno está en la diagonal de ese alfil.",
      ),
      solutions: ["e6"],
      unique: false,
      explanation: t(
        "The e-pawn protects d5 and opens the diagonal from f8 to a3. The c-pawn would also protect d5, but it does not free that bishop.",
        "El peón e protege d5 y abre la diagonal de f8 a a3. El peón c también protegería d5, pero no libera ese alfil.",
      ),
    },
    {
      id: "fundamentals-opening-principles/last-piece",
      stage: "transfer",
      fen: "r2q1rk1/pppb1ppp/2np1n2/2b1p3/2B1P3/2NP1N2/PPP2PPP/R1BQ1RK1 w - - 4 8",
      prompt: t(
        "Both kings are safe. Which move brings White's last undeveloped minor piece into play?",
        "Los dos reyes están a salvo. ¿Qué jugada pone en juego la última pieza menor blanca sin desarrollar?",
      ),
      idea: t(
        "Look at the first rank for a knight or bishop that has not moved.",
        "Busca en la primera fila un caballo o un alfil que no se haya movido.",
      ),
      solutions: ["Bg5", "Be3"],
      unique: false,
      explanation: t(
        "The bishop on c1 is the last one at home. On g5 it pins the knight on f6 to the queen, and on e3 it opposes the bishop on c5. The rooks are connected sooner.",
        "El alfil de c1 es el último en casa. En g5 clava el caballo de f6 contra la dama, y en e3 se opone al alfil de c5. Así las torres se conectan antes.",
      ),
    },
  ],
  summary: t(
    "Centre, pieces, king. If a move helps none of the three, look for another.",
    "Centro, piezas, rey. Si una jugada no ayuda a ninguno de los tres, busca otra.",
  ),
};

const queenMate: Lesson = {
  id: "fundamentals-queen-mate",
  module: "fundamentals",
  title: t("Mate with king and queen", "Mate con rey y dama"),
  objectives: [
    t("Drive the lone king to the edge with the queen.", "Llevar al rey solo hasta el borde con la dama."),
    t("Bring your own king and give mate without stalemate.", "Acercar tu rey y dar mate sin ahogar."),
  ],
  prerequisites: ["fundamentals-stalemate"],
  concepts: ["basic-mates", "stalemate"],
  difficulty: 2,
  minutes: 14,
  intro: [
    t(
      "The queen alone cannot mate. She drives the king to the edge and your king helps at the end.",
      "La dama sola no puede dar mate. Ella lleva al rey al borde y tu rey ayuda al final.",
    ),
    t(
      "Put the queen a knight's move away from the enemy king. From there she takes away many squares and he cannot attack her.",
      "Coloca la dama a un salto de caballo del rey rival. Desde ahí le quita muchas casillas y él no puede atacarla.",
    ),
    t(
      "When the king is trapped on the edge, stop moving the queen. Leave him two squares and walk with your king.",
      "Cuando el rey quede atrapado en el borde, deja quieta la dama. Déjale dos casillas y camina con tu rey.",
    ),
  ],
  examples: [
    {
      id: "fundamentals-queen-mate/example-1",
      fen: "8/8/4k3/8/8/8/3Q4/4K3 w - - 0 1",
      prompt: t(
        "The queen follows the king at a knight's distance.",
        "La dama sigue al rey a distancia de caballo.",
      ),
      line: ["Qd4", "Ke7", "Qd5", "Kf6", "Qe4", "Kg7", "Qe6", "Kh7", "Qf6", "Kg8", "Qe7", "Kh8"],
      notes: [
        t("From d4 to e6 there is a knight's move.", "De d4 a e6 hay un salto de caballo."),
        t("The king steps back.", "El rey retrocede."),
        t("Again a knight's move, now from e7.", "Otra vez un salto de caballo, ahora desde e7."),
        t("The king tries the other side.", "El rey prueba por el otro lado."),
        t("The queen keeps the distance.", "La dama mantiene la distancia."),
        t("The king moves towards the corner.", "El rey va hacia la esquina."),
        t("A knight's move from g7.", "A un salto de caballo de g7."),
        t("The king has little space.", "El rey tiene poco espacio."),
        t("A knight's move from h7.", "A un salto de caballo de h7."),
        t("The king reaches the last rank.", "El rey llega a la última fila."),
        t(
          "The queen locks the seventh rank and stops following.",
          "La dama cierra la séptima fila y deja de perseguir.",
        ),
        t(
          "The king can only go back and forth between h8 and g8.",
          "El rey solo puede ir y volver entre h8 y g8.",
        ),
      ],
      squares: ["e7", "g8", "h8"],
      explanation: t(
        "No check was needed. The box shrank with every move, and now the white king has time to come.",
        "No hizo falta ningún jaque. La caja se achicó en cada jugada, y ahora el rey blanco tiene tiempo de acercarse.",
      ),
    },
    {
      id: "fundamentals-queen-mate/example-2",
      fen: "6k1/4Q3/5K2/8/8/8/8/8 w - - 0 1",
      prompt: t("The white king has arrived.", "El rey blanco ya llegó."),
      line: ["Qg7#"],
      notes: [t("The king on f6 protects the queen.", "El rey de f6 protege la dama.")],
      squares: ["g7", "f6"],
      explanation: t(
        "The queen covers f8, h8, f7 and h7, and the king cannot capture her. This is the most common final picture.",
        "La dama cubre f8, h8, f7 y h7, y el rey no puede capturarla. Es la imagen final más común.",
      ),
    },
  ],
  demonstration: {
    id: "fundamentals-queen-mate/demo",
    fen: "7k/4Q3/8/4K3/8/8/8/8 w - - 0 1",
    prompt: t(
      "The box is closed. Bring the king and mate.",
      "La caja está cerrada. Acerca el rey y da mate.",
    ),
    line: ["Kf6", "Kg8", "Qg7#"],
    notes: [
      t(
        "The king comes closer. The square g8 stays free, so there is no stalemate.",
        "El rey se acerca. La casilla g8 queda libre, así que no hay ahogado.",
      ),
      t("The only legal move.", "La única jugada legal."),
      t(
        "The queen goes beside the king, protected by hers.",
        "La dama se pega al rey, protegida por el suyo.",
      ),
    ],
    explanation: t(
      "The queen waited on e7 the whole time. Only the king walked.",
      "La dama esperó en e7 todo el tiempo. Solo caminó el rey.",
    ),
  },
  exercises: [
    {
      id: "fundamentals-queen-mate/edge-mate",
      stage: "guided",
      fen: "k7/2K5/8/8/8/8/7Q/8 w - - 0 1",
      prompt: t(
        "White mates in one. Where does the queen go?",
        "Las blancas dan mate en una. ¿Adónde va la dama?",
      ),
      idea: t(
        "Your king covers b7 and b8. The queen must cover the rest with check.",
        "Tu rey cubre b7 y b8. La dama debe cubrir el resto con jaque.",
      ),
      solutions: ["Qa2#"],
      explanation: t(
        "From a2 the queen checks along the a-file and covers a7. A check on the eighth rank would let the king go to a7.",
        "Desde a2 la dama da jaque por la columna a y cubre a7. Un jaque por la octava fila le permitiría al rey ir a a7.",
      ),
    },
    {
      id: "fundamentals-queen-mate/knights-distance",
      stage: "guided",
      fen: "8/Q7/8/3k4/8/8/8/4K3 w - - 0 1",
      prompt: t(
        "Place the queen a knight's move away from the black king. Which move does it?",
        "Coloca la dama a un salto de caballo del rey negro. ¿Qué jugada lo logra?",
      ),
      idea: t(
        "Imagine a knight on the black king's square and look where the queen can meet its jumps.",
        "Imagina un caballo en la casilla del rey negro y mira en cuáles de sus saltos puede caer la dama.",
      ),
      solutions: ["Qc7", "Qe7", "Qb6", "Qe3"],
      unique: false,
      explanation: t(
        "From d5 a knight would reach c7, e7, b6 and e3, and the queen can go to all four. On each one she is safe and takes away many squares.",
        "Desde d5 un caballo llegaría a c7, e7, b6 y e3, y la dama puede ir a las cuatro. En cada una está segura y quita muchas casillas.",
      ),
    },
    {
      id: "fundamentals-queen-mate/right-plan",
      stage: "independent",
      fen: "7k/4Q3/8/8/3K4/8/8/8 w - - 0 1",
      prompt: t(
        "The black king is locked on the last rank. What is the right plan?",
        "El rey negro está encerrado en la última fila. ¿Cuál es el plan correcto?",
      ),
      idea: t(
        "One white piece is already in its ideal place.",
        "Una pieza blanca ya está en su lugar ideal.",
      ),
      options: [
        { id: "a", text: t("Bring the king with Ke5", "Acercar el rey con Ke5") },
        { id: "b", text: t("Come closer with Qf7", "Acercar la dama con Qf7") },
        { id: "c", text: t("Give check with Qe8", "Dar jaque con Qe8") },
      ],
      correct: "a",
      explanation: t(
        "The queen on e7 keeps the box closed, so the king walks. Qf7 is stalemate, and after Qe8+ the king leaves the edge through g7 or h7.",
        "La dama en e7 mantiene la caja cerrada, así que camina el rey. Qf7 es ahogado, y tras Qe8+ el rey sale del borde por g7 o h7.",
      ),
    },
    {
      id: "fundamentals-queen-mate/prepare-mate",
      stage: "independent",
      fen: "8/8/8/8/3K4/8/4Q3/k7 w - - 0 1",
      prompt: t(
        "Which king move prepares mate on the very next turn?",
        "¿Qué jugada de rey prepara el mate para el turno siguiente?",
      ),
      idea: t(
        "Your king must protect the square where the queen will mate, beside the corner.",
        "Tu rey debe proteger la casilla donde la dama dará mate, junto a la esquina.",
      ),
      solutions: ["Kc3"],
      line: ["Kc3", "Kb1", "Qb2#"],
      unique: false,
      explanation: t(
        "After Kc3 the black king can only go to b1. Then Qb2 is mate, protected by the king. The square b1 stayed free, so it was not stalemate.",
        "Tras Kc3 el rey negro solo puede ir a b1. Entonces Qb2 es mate, con la dama protegida por el rey. La casilla b1 quedó libre, así que no hubo ahogado.",
      ),
    },
    {
      id: "fundamentals-queen-mate/black-finishes",
      stage: "assessment",
      fen: "8/8/8/8/8/5k2/4q3/7K b - - 0 1",
      prompt: t(
        "Black to move. Only one move mates. Which one?",
        "Juegan las negras. Solo una jugada da mate. ¿Cuál?",
      ),
      idea: t(
        "A check from far away lets the king step up. Use the help of the king.",
        "Un jaque desde lejos deja subir al rey. Usa la ayuda de tu rey.",
      ),
      solutions: ["Qg2#"],
      explanation: t(
        "The king on f3 protects the queen on g2, and she covers g1, h2 and h1. After Qe1+ or Qf1+ the white king would still have h2.",
        "El rey de f3 protege la dama en g2, y ella cubre g1, h2 y h1. Tras Qe1+ o Qf1+ el rey blanco todavía tendría h2.",
      ),
    },
    {
      id: "fundamentals-queen-mate/pawn-instead",
      stage: "transfer",
      fen: "7k/8/5P2/8/8/8/6Q1/K7 w - - 0 1",
      prompt: t(
        "The white king is far away. How does White mate at once anyway?",
        "El rey blanco está lejos. ¿Cómo dan mate las blancas de inmediato de todos modos?",
      ),
      idea: t(
        "Another unit can do the king's job and protect the queen.",
        "Otra unidad puede hacer el trabajo del rey y proteger la dama.",
      ),
      solutions: ["Qg7#"],
      explanation: t(
        "The pawn on f6 protects g7, so the queen can stand beside the king. She covers g8 and h7. The helper can be any piece or pawn.",
        "El peón de f6 protege g7, así que la dama puede pegarse al rey. Ella cubre g8 y h7. El ayudante puede ser cualquier pieza o peón.",
      ),
    },
  ],
  summary: t(
    "Knight's distance, box on the edge, king walks, mate with support.",
    "Distancia de caballo, caja en el borde, camina el rey y mate con apoyo.",
  ),
};

const rookMate: Lesson = {
  id: "fundamentals-rook-mates",
  module: "fundamentals",
  title: t("Mates with rooks", "Mates con torres"),
  objectives: [
    t("Mate with two rooks using the ladder.", "Dar mate con dos torres usando la escalera."),
    t(
      "Mate with one rook and the king facing the enemy king.",
      "Dar mate con una torre y el rey enfrentado al rey rival.",
    ),
  ],
  prerequisites: ["fundamentals-checkmate"],
  concepts: ["basic-mates"],
  difficulty: 2,
  minutes: 14,
  intro: [
    t(
      "Two rooks mate without their king. One closes a rank and the other gives check on the next one. This is the ladder.",
      "Dos torres dan mate sin su rey. Una cierra una fila y la otra da jaque en la siguiente. Es la escalera.",
    ),
    t(
      "If the enemy king attacks a rook, move it far away along the same rank. The wall stays in place.",
      "Si el rey rival ataca una torre, llévala lejos por la misma fila. La barrera se mantiene.",
    ),
    t(
      "With one rook your king must help. The two kings stand face to face with one square between them, and the rook checks from the side.",
      "Con una sola torre tu rey tiene que ayudar. Los dos reyes quedan frente a frente con una casilla en el medio, y la torre da jaque desde el costado.",
    ),
  ],
  examples: [
    {
      id: "fundamentals-rook-mates/example-1",
      fen: "8/8/8/5k2/8/8/R7/1R4K1 w - - 0 1",
      prompt: t("Climb the ladder with two rooks.", "Sube la escalera con las dos torres."),
      line: ["Ra4", "Ke5", "Rb5+", "Ke6", "Ra6+", "Ke7", "Rb7+", "Ke8", "Ra8#"],
      notes: [
        t("The rook closes the fourth rank.", "La torre cierra la cuarta fila."),
        t("The king cannot go down.", "El rey no puede bajar."),
        t("The other rook takes the fifth rank with check.", "La otra torre toma la quinta fila con jaque."),
        t("The king must go up.", "El rey tiene que subir."),
        t("The rooks take turns.", "Las torres se turnan."),
        t("One more step up.", "Un paso más arriba."),
        t("The seventh rank is closed.", "La séptima fila queda cerrada."),
        t("The king is on the edge.", "El rey está en el borde."),
        t(
          "One rook covers the seventh rank and the other mates on the eighth.",
          "Una torre cubre la séptima fila y la otra da mate en la octava.",
        ),
      ],
      squares: ["a8", "b7"],
      explanation: t(
        "The rook that is behind always makes the next step. The one in front keeps the wall.",
        "Siempre da el paso siguiente la torre que quedó atrás. La de adelante mantiene la barrera.",
      ),
    },
    {
      id: "fundamentals-rook-mates/example-2",
      fen: "4k3/8/4K3/8/8/8/8/7R w - - 0 1",
      prompt: t("One rook, with the kings face to face.", "Una sola torre, con los reyes frente a frente."),
      line: ["Rh8#"],
      notes: [t("The rook checks along the last rank.", "La torre da jaque por la última fila.")],
      squares: ["d7", "e7", "f7", "h8"],
      explanation: t(
        "The white king covers d7, e7 and f7. The rook covers the whole eighth rank. No square is left.",
        "El rey blanco cubre d7, e7 y f7. La torre cubre toda la octava fila. No queda ninguna casilla.",
      ),
    },
  ],
  demonstration: {
    id: "fundamentals-rook-mates/demo",
    fen: "3k4/8/2K5/8/8/8/8/4R3 w - - 0 1",
    prompt: t(
      "The kings are not face to face yet. Make a waiting move.",
      "Los reyes todavía no están frente a frente. Haz una jugada de espera.",
    ),
    line: ["Re2", "Kc8", "Re8#"],
    notes: [
      t(
        "The rook stays on the e-file and passes the turn.",
        "La torre sigue en la columna e y pasa el turno.",
      ),
      t(
        "The only legal move. Now the kings face each other.",
        "La única jugada legal. Ahora los reyes están frente a frente.",
      ),
      t("Mate along the eighth rank.", "Mate por la octava fila."),
    ],
    explanation: t(
      "In chess you cannot pass, and that is the lone king's problem. The rook can lose a move and the king cannot.",
      "En ajedrez no se puede pasar, y ese es el problema del rey solo. La torre puede perder un tiempo y el rey no.",
    ),
  },
  exercises: [
    {
      id: "fundamentals-rook-mates/next-step",
      stage: "guided",
      fen: "8/8/5k2/R7/8/8/8/1R5K w - - 0 1",
      prompt: t(
        "The rook on a5 closes the fifth rank. Which move climbs the next step of the ladder?",
        "La torre de a5 cierra la quinta fila. ¿Qué jugada sube el siguiente escalón?",
      ),
      idea: t(
        "The rook that is behind gives check on the king's rank.",
        "La torre que está atrás da jaque en la fila del rey.",
      ),
      solutions: ["Rb6+"],
      unique: false,
      explanation: t(
        "The rook from b1 checks on the sixth rank. The king cannot go down because the other rook holds the fifth, so it must climb to the seventh.",
        "La torre de b1 da jaque en la sexta fila. El rey no puede bajar porque la otra torre controla la quinta, así que debe subir a la séptima.",
      ),
    },
    {
      id: "fundamentals-rook-mates/last-step",
      stage: "guided",
      fen: "6k1/R7/8/8/8/8/1R6/K7 w - - 0 1",
      prompt: t("One step is left. Which move is mate?", "Queda un escalón. ¿Qué jugada es mate?"),
      idea: t(
        "Do not touch the rook that holds the seventh rank.",
        "No toques la torre que controla la séptima fila.",
      ),
      solutions: ["Rb8#"],
      explanation: t(
        "The rook from b2 checks on the last rank while the one on a7 covers f7, g7 and h7. If the other rook moved, the king could escape to the seventh rank.",
        "La torre de b2 da jaque en la última fila mientras la de a7 cubre f7, g7 y h7. Si se moviera la otra, el rey podría escapar a la séptima fila.",
      ),
    },
    {
      id: "fundamentals-rook-mates/attacked-rook",
      stage: "independent",
      fen: "8/2k5/1R6/R7/8/8/8/7K w - - 0 1",
      prompt: t(
        "The king attacks the rook on b6. Move it and keep the sixth rank closed. How?",
        "El rey ataca la torre de b6. Muévela sin abrir la sexta fila. ¿Cómo?",
      ),
      idea: t(
        "The wall is a whole rank. The rook can hold it from the other end.",
        "La barrera es una fila entera. La torre puede sostenerla desde el otro extremo.",
      ),
      solutions: ["Rh6", "Rg6", "Rf6", "Re6"],
      unique: false,
      explanation: t(
        "The rook slides to the other side and still controls the sixth rank. The further it is from the king, the longer it stays safe. Then the ladder goes on with the rook on a5.",
        "La torre se desliza al otro lado y sigue controlando la sexta fila. Cuanto más lejos esté del rey, más tiempo estará segura. Después la escalera sigue con la torre de a5.",
      ),
    },
    {
      id: "fundamentals-rook-mates/one-rook",
      stage: "independent",
      fen: "k7/8/1K6/8/8/8/8/4R3 w - - 0 1",
      prompt: t("One rook and the king. Which move mates?", "Una torre y el rey. ¿Qué jugada da mate?"),
      idea: t(
        "See which squares your king already covers, then check from the side.",
        "Mira qué casillas cubre ya tu rey y da jaque desde el costado.",
      ),
      solutions: ["Re8#"],
      explanation: t(
        "The white king covers a7 and b7. The rook on e8 checks and covers b8. In the corner the kings do not even need to face each other.",
        "El rey blanco cubre a7 y b7. La torre en e8 da jaque y cubre b8. En la esquina ni siquiera hace falta que los reyes estén frente a frente.",
      ),
    },
    {
      id: "fundamentals-rook-mates/waiting-move",
      stage: "assessment",
      fen: "8/8/8/R7/7k/5K2/8/8 w - - 0 1",
      prompt: t(
        "White mates in two by letting Black move first. Which waiting move works?",
        "Las blancas dan mate en dos dejando que las negras muevan. ¿Qué jugada de espera sirve?",
      ),
      idea: t(
        "Keep the rook on its rank and keep it away from both kings.",
        "Mantén la torre en su fila y lejos de los dos reyes.",
      ),
      solutions: ["Rb5", "Rc5", "Rd5", "Re5", "Rf5"],
      line: ["Rb5", "Kh3", "Rh5#"],
      unique: false,
      explanation: t(
        "The rook keeps the fifth rank and the king covers g4 and g3, so Black can only play …Kh3. Then the kings face each other and Rh5 is mate.",
        "La torre sigue en la quinta fila y el rey cubre g4 y g3, así que las negras solo pueden jugar …Kh3. Entonces los reyes quedan frente a frente y Rh5 es mate.",
      ),
    },
    {
      id: "fundamentals-rook-mates/ladder-with-pawns",
      stage: "transfer",
      fen: "6k1/5ppp/8/8/8/2r5/r4PPP/5K2 b - - 0 1",
      prompt: t(
        "The same idea with more pieces on the board. How does Black mate?",
        "La misma idea con más piezas en el tablero. ¿Cómo dan mate las negras?",
      ),
      idea: t(
        "One rook already holds the second rank. The other one takes the step.",
        "Una torre ya controla la segunda fila. La otra da el paso.",
      ),
      solutions: ["Rc1#"],
      explanation: t(
        "The rook on a2 covers e2, and the rook on c1 covers e1 and g1. With the other rook, …Ra1+ would allow Ke2.",
        "La torre de a2 cubre e2, y la torre en c1 cubre e1 y g1. Con la otra torre, …Ra1+ permitiría Ke2.",
      ),
    },
  ],
  summary: t(
    "Two rooks climb a ladder. One rook needs the king face to face and sometimes a waiting move.",
    "Dos torres suben una escalera. Una torre necesita al rey enfrentado y a veces una jugada de espera.",
  ),
};

export const firstStepLessons = [values, opening, queenMate, rookMate];
