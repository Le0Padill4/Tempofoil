import type { Concept } from "../../../domain/pedagogy/concept.ts";

export const endgameConcepts: Concept[] = [
  {
    id: "basic-mates",
    category: "endgame",
    name: { en: "Basic mates", es: "Mates básicos" },
    difficulty: 1,
    prerequisites: ["check-and-mate", "stalemate"],
    objective: {
      en: "Mate a lone king with a queen or a rook, helped by your king.",
      es: "Dar mate a un rey solo con dama o con torre, con ayuda de tu rey.",
    },
    explanation: {
      en: "A queen or a rook with its king can always force mate against a lone king, unless it is stalemate or the piece is lost at once. Use the piece to cut off the enemy king and push it to the edge. Then bring your king close. Your king covers the escape squares and the piece gives mate.",
      es: "Una dama o una torre con su rey puede forzar el mate contra un rey solo, salvo que haya ahogado o la pieza se pierda enseguida. Usa la pieza para cortar el paso al rey rival y llevarlo al borde. Luego acerca tu rey. Tu rey cubre las casillas de escape y la pieza da mate.",
    },
    patterns: [
      {
        en: "The enemy king is on the edge and yours stands two squares in front of it.",
        es: "El rey rival está en el borde y el tuyo está enfrente, con una casilla en medio.",
      },
      {
        en: "Your rook can check along the edge without being attacked.",
        es: "Tu torre puede dar jaque por el borde sin ser atacada.",
      },
    ],
    examples: [
      {
        fen: "7k/8/6K1/8/8/8/8/R7 w - - 0 1",
        line: ["Ra8#"],
        squares: ["a8", "g6", "h8", "g7", "h7"],
        note: {
          en: "The king on g6 covers g7 and h7. The rook checks along the eighth rank, which also covers g8. It is mate.",
          es: "El rey de g6 cubre g7 y h7. La torre da jaque por la octava fila y también cubre g8. Es mate.",
        },
      },
    ],
    counterexamples: [
      {
        fen: "7k/8/5K1N/8/6N1/8/8/8 w - - 0 1",
        line: [],
        squares: ["h6", "g4", "h8"],
        note: {
          en: "Two knights are worth more than a rook on the usual scale, yet they cannot force mate against a lone king. This position is a draw with correct defense.",
          es: "En la escala habitual dos caballos valen más que una torre, pero no pueden forzar el mate contra un rey solo. Esta posición es tablas con defensa correcta.",
        },
      },
    ],
    misconceptions: [
      {
        en: "Thinking that the queen can mate alone. She needs the king or another piece.",
        es: "Creer que la dama puede dar mate sola. Necesita al rey o a otra pieza.",
      },
      {
        en: "Thinking that giving checks all the time brings mate closer. Restricting the king is more useful.",
        es: "Creer que dar jaques sin parar acerca el mate. Es más útil quitarle casillas al rey.",
      },
    ],
    assessment: [
      { en: "Mates with king and queen without stalemate.", es: "Da mate con rey y dama sin ahogar." },
      {
        en: "Mates with king and rook well within fifty moves.",
        es: "Da mate con rey y torre muy por debajo de las cincuenta jugadas.",
      },
    ],
    related: ["conversion", "king-activity", "drawing-techniques"],
  },
  {
    id: "opposition",
    category: "endgame",
    name: { en: "Opposition", es: "Oposición" },
    difficulty: 2,
    prerequisites: ["king-activity"],
    objective: {
      en: "Place your king so that the enemy king has to give way.",
      es: "Colocar tu rey de modo que el rey rival tenga que ceder el paso.",
    },
    explanation: {
      en: "Two kings are in opposition when they face each other with one square between them. The side that does not have to move has the opposition, because the other king must step aside. In pawn endings this decides whether your king can advance. It is a tool to reach key squares, not a goal in itself.",
      es: "Dos reyes están en oposición cuando se enfrentan con una casilla en medio. Tiene la oposición el bando al que no le toca jugar, porque el otro rey debe apartarse. En los finales de peones decide si tu rey puede avanzar. Es un medio para llegar a las casillas clave, no una meta en sí.",
    },
    patterns: [
      {
        en: "The kings stand on the same file, rank or diagonal with one square between them.",
        es: "Los reyes están en la misma columna, fila o diagonal con una casilla en medio.",
      },
      {
        en: "Ask whose turn it is: that side has to give way.",
        es: "Pregunta a quién le toca: ese bando tiene que ceder.",
      },
    ],
    examples: [
      {
        fen: "8/8/4k3/8/4K3/4P3/8/8 b - - 0 1",
        line: ["Kd6", "Kf5"],
        squares: ["e4", "e6", "f5", "e3"],
        note: {
          en: "Black must move, so White has the opposition. The black king steps to one side and the white king advances on the other. White wins.",
          es: "Les toca a las negras, así que las blancas tienen la oposición. El rey negro se aparta a un lado y el blanco avanza por el otro. Las blancas ganan.",
        },
      },
      {
        fen: "8/8/4k3/8/4K3/4P3/8/8 w - - 0 1",
        line: ["Kd4", "Kd6"],
        squares: ["d4", "d6", "e3"],
        note: {
          en: "The same board with White to move is a draw. Now Black has the opposition and answers each step by facing the white king again.",
          es: "El mismo tablero con turno de las blancas es tablas. Ahora las negras tienen la oposición y responden a cada paso poniéndose otra vez enfrente.",
        },
      },
    ],
    counterexamples: [
      {
        fen: "k7/8/K7/P7/8/8/8/8 b - - 0 1",
        line: ["Kb8", "Kb6", "Ka8"],
        squares: ["a6", "a8", "a5"],
        note: {
          en: "White has the opposition, but it is a draw. With an a-pawn or h-pawn the defending king stays in the corner and cannot be driven out.",
          es: "Las blancas tienen la oposición, pero es tablas. Con un peón a o h el rey defensor se queda en la esquina y no lo pueden sacar.",
        },
      },
    ],
    misconceptions: [
      {
        en: "Thinking that having the opposition always wins.",
        es: "Creer que tener la oposición siempre gana.",
      },
      {
        en: "Thinking that the side to move has the opposition. It is the other way around.",
        es: "Creer que tiene la oposición quien debe jugar. Es al revés.",
      },
    ],
    assessment: [
      {
        en: "Says who has the opposition and what changes if the turn changes.",
        es: "Dice quién tiene la oposición y qué cambia si cambia el turno.",
      },
      {
        en: "Holds a draw against king and pawn by keeping the opposition.",
        es: "Logra tablas contra rey y peón manteniendo la oposición.",
      },
    ],
    related: ["key-squares", "drawing-techniques", "basic-mates"],
  },
  {
    id: "key-squares",
    category: "endgame",
    name: { en: "Key squares", es: "Casillas clave" },
    difficulty: 3,
    prerequisites: ["opposition", "passed-pawns"],
    objective: {
      en: "Know which squares your king must reach to promote the pawn.",
      es: "Saber a qué casillas debe llegar tu rey para coronar el peón.",
    },
    explanation: {
      en: "In king and pawn against king, key squares are those that win for the stronger side once its king occupies one, whoever is to move. For a pawn that has not passed the fourth rank, they are the three squares two ranks ahead of it. For a pawn on e4 they are d6, e6 and f6. Rook pawns follow a different rule.",
      es: "En rey y peón contra rey, las casillas clave son las que ganan para el bando fuerte cuando su rey ocupa una, sin importar el turno. Para un peón que no pasó de la cuarta fila, son las tres casillas situadas dos filas más adelante. Para un peón en e4 son d6, e6 y f6. Los peones de torre siguen otra regla.",
    },
    patterns: [
      {
        en: "Your king is ahead of its pawn, not behind it.",
        es: "Tu rey está delante de su peón y no detrás.",
      },
      {
        en: "Mark the three squares two ranks ahead and count who arrives first.",
        es: "Marca las tres casillas dos filas más adelante y cuenta quién llega primero.",
      },
    ],
    examples: [
      {
        fen: "8/2k5/4K3/8/4P3/8/8/8 b - - 0 1",
        line: ["Kd8", "Kf7"],
        squares: ["d6", "e6", "f6", "e4"],
        note: {
          en: "The white king is already on the key square e6. White wins with either side to move. From f7 the king will escort the pawn all the way.",
          es: "El rey blanco ya está en la casilla clave e6. Las blancas ganan sin importar a quién le toque. Desde f7 el rey acompañará al peón hasta el final.",
        },
      },
    ],
    counterexamples: [
      {
        fen: "2k5/8/K7/P7/8/8/8/8 w - - 0 1",
        line: ["Ka7", "Kc7", "a6", "Kc8"],
        squares: ["a5", "a7", "c7", "b7", "b8"],
        note: {
          en: "White's king is ahead of the pawn, but this is an a-pawn. Its key squares are only b7 and b8, and Black guards both. The game is a draw.",
          es: "El rey blanco está delante del peón, pero es un peón a. Sus casillas clave son solo b7 y b8, y las negras las vigilan. La partida es tablas.",
        },
      },
    ],
    misconceptions: [
      {
        en: "Thinking that you should push the pawn first and bring the king later.",
        es: "Creer que primero hay que avanzar el peón y después traer el rey.",
      },
      {
        en: "Thinking that the key squares stay the same while the pawn advances.",
        es: "Creer que las casillas clave no cambian cuando avanza el peón.",
      },
    ],
    assessment: [
      { en: "Marks the key squares of a given pawn.", es: "Marca las casillas clave de un peón dado." },
      {
        en: "Predicts win or draw by counting king moves to those squares.",
        es: "Predice victoria o tablas contando las jugadas del rey hasta esas casillas.",
      },
    ],
    related: ["king-activity", "rule-of-the-square", "conversion"],
  },
  {
    id: "rule-of-the-square",
    category: "endgame",
    name: { en: "Rule of the square", es: "Regla del cuadrado" },
    difficulty: 2,
    prerequisites: ["passed-pawns"],
    objective: {
      en: "Decide at a glance whether a king can catch a passed pawn.",
      es: "Decidir de un vistazo si un rey alcanza a un peón pasado.",
    },
    explanation: {
      en: "Draw a square whose side goes from the pawn to its promotion square. If the enemy king is inside it, or can step into it on its move, it catches the pawn. If not, the pawn promotes. For a pawn on its starting rank, count as if it were one rank ahead, because it can jump two squares.",
      es: "Traza un cuadrado cuyo lado va desde el peón hasta su casilla de coronación. Si el rey rival está dentro, o puede entrar cuando le toca, alcanza al peón. Si no, el peón corona. Si el peón está en su fila inicial, cuenta como si estuviera una fila más adelante, porque puede saltar dos casillas.",
    },
    patterns: [
      {
        en: "A passed pawn runs alone and only the enemy king can stop it.",
        es: "Un peón pasado corre solo y únicamente el rey rival puede detenerlo.",
      },
      {
        en: "Draw the diagonal from the pawn to the last rank to find the corner of the square.",
        es: "Traza la diagonal desde el peón hasta la última fila para hallar la esquina del cuadrado.",
      },
    ],
    examples: [
      {
        fen: "8/8/8/P3k3/8/8/8/7K w - - 0 1",
        line: ["a6", "Kd6", "a7", "Kc7", "a8=Q"],
        squares: ["a5", "d5", "d8", "a8", "e5"],
        note: {
          en: "The square goes from a5 to d5, d8 and a8. The king on e5 is outside and White moves, so the pawn promotes.",
          es: "El cuadrado va de a5 a d5, d8 y a8. El rey de e5 está fuera y les toca a las blancas, así que el peón corona.",
        },
      },
      {
        fen: "8/8/8/P3k3/8/8/8/7K b - - 0 1",
        line: ["Kd6", "a6", "Kc7"],
        squares: ["d6", "c7", "a5"],
        note: {
          en: "With Black to move, the king enters the square on d6 and arrives in time. The game is a draw.",
          es: "Si les toca a las negras, el rey entra al cuadrado por d6 y llega a tiempo. La partida es tablas.",
        },
      },
    ],
    counterexamples: [
      {
        fen: "7K/8/k1P5/7p/8/8/8/8 w - - 0 1",
        line: ["Kg7", "h4", "Kf6", "h3", "Ke6"],
        squares: ["h8", "h5", "c6", "f6", "e6"],
        note: {
          en: "Réti's famous study. The white king is far outside the square of the h-pawn, yet White draws. Moving along the diagonal, it chases that pawn and supports its own on c6 at the same time.",
          es: "El famoso estudio de Réti. El rey blanco está muy lejos del cuadrado del peón h y aun así logra tablas. Al ir en diagonal, persigue ese peón y a la vez apoya el suyo en c6.",
        },
      },
    ],
    misconceptions: [
      {
        en: "Thinking that the rule works even if a piece or pawn blocks the king's path.",
        es: "Creer que la regla vale aunque una pieza o un peón bloquee el camino del rey.",
      },
      {
        en: "Thinking that it does not matter whose turn it is.",
        es: "Creer que no importa a quién le toca.",
      },
    ],
    assessment: [
      {
        en: "Answers without moving the pieces whether the king arrives.",
        es: "Responde sin mover las piezas si el rey llega.",
      },
      {
        en: "Notices when a second threat changes the result.",
        es: "Nota cuándo una segunda amenaza cambia el resultado.",
      },
    ],
    related: ["pawn-races", "king-activity", "board-vision"],
  },
  {
    id: "king-activity",
    category: "endgame",
    name: { en: "Active king", es: "Rey activo" },
    difficulty: 2,
    prerequisites: ["king-safety", "piece-activity"],
    objective: {
      en: "Bring the king to the center when the danger of mate has passed.",
      es: "Llevar el rey al centro cuando ya no hay peligro de mate.",
    },
    explanation: {
      en: "In the endgame the king becomes a fighting piece. It attacks pawns, supports your own and blocks the enemy king. With few pieces on the board it rarely gets mated in the center. Before you move it, check that there are no queens or active pieces that could attack it.",
      es: "En el final el rey se convierte en una pieza de lucha. Ataca peones, apoya los tuyos y le cierra el paso al rey rival. Con pocas piezas en el tablero rara vez recibe mate en el centro. Antes de moverlo, revisa que no haya damas ni piezas activas que puedan atacarlo.",
    },
    patterns: [
      {
        en: "The queens are gone and your king is still on g1 or g8.",
        es: "Ya no hay damas y tu rey sigue en g1 o g8.",
      },
      {
        en: "There are enemy pawns that a king could attack.",
        es: "Hay peones rivales que un rey podría atacar.",
      },
    ],
    examples: [
      {
        fen: "8/pp3k1p/8/8/3K4/8/PP5P/8 w - - 0 1",
        line: ["Ke5", "Ke7"],
        squares: ["d4", "e5", "f7", "e7"],
        note: {
          en: "Material is equal, but White's king is in the center and Black's is not. By taking e5 White keeps the black king back and is clearly better.",
          es: "El material es igual, pero el rey blanco está en el centro y el negro no. Al ocupar e5 las blancas frenan al rey negro y quedan claramente mejor.",
        },
      },
    ],
    counterexamples: [
      {
        fen: "r1bqkb1r/ppp2ppp/2n5/3np1N1/2B5/8/PPPP1PPP/RNBQK2R w KQkq - 0 6",
        line: ["Nxf7", "Kxf7", "Qf3+", "Ke6"],
        squares: ["e6", "d5", "f3", "c4"],
        note: {
          en: "This is still the opening, with all the queens and most pieces on the board. Black's king goes to e6 to keep the knight on d5, and it becomes a target. A central king is dangerous here.",
          es: "Todavía es la apertura, con las damas y casi todas las piezas en el tablero. El rey negro va a e6 para conservar el caballo de d5 y se convierte en un blanco. Aquí un rey central es peligroso.",
        },
      },
    ],
    misconceptions: [
      {
        en: "Thinking that the king should always stay behind its pawns.",
        es: "Creer que el rey siempre debe quedarse detrás de sus peones.",
      },
      {
        en: "Thinking that once the queens are exchanged there is no danger at all.",
        es: "Creer que sin damas ya no hay ningún peligro.",
      },
    ],
    assessment: [
      {
        en: "Activates the king soon after entering an endgame.",
        es: "Activa el rey poco después de entrar en un final.",
      },
      {
        en: "Checks enemy threats before leaving the shelter.",
        es: "Revisa las amenazas rivales antes de salir del refugio.",
      },
    ],
    related: ["opposition", "key-squares", "rook-activity"],
  },
  {
    id: "pawn-races",
    category: "endgame",
    name: { en: "Pawn races", es: "Carreras de peones" },
    difficulty: 3,
    prerequisites: ["rule-of-the-square", "checks-captures-threats"],
    objective: {
      en: "Count a race exactly and evaluate what happens after promotion.",
      es: "Contar una carrera con exactitud y evaluar qué pasa después de coronar.",
    },
    explanation: {
      en: "In a race both sides run to promote. Count the moves of each pawn and include whose turn it is. Then look one step further: does the first queen give check, or does it control the other promotion square? Those details often decide more than the count.",
      es: "En una carrera los dos bandos corren a coronar. Cuenta las jugadas de cada peón e incluye a quién le toca. Después mira un paso más: ¿la primera dama da jaque o controla la otra casilla de coronación? Esos detalles muchas veces deciden más que la cuenta.",
    },
    patterns: [
      {
        en: "Both sides have a passed pawn that the enemy king cannot catch.",
        es: "Los dos bandos tienen un peón pasado que el rey rival no alcanza.",
      },
      {
        en: "The promotion squares are on the same diagonal, such as a8 and h1.",
        es: "Las casillas de coronación están en la misma diagonal, como a8 y h1.",
      },
    ],
    examples: [
      {
        fen: "8/8/8/P7/6kp/8/8/2K5 w - - 0 1",
        line: ["a6", "h3", "a7", "h2", "a8=Q"],
        squares: ["a8", "h1", "h2"],
        note: {
          en: "Both pawns need three moves and White starts. The new queen on a8 also controls h1 along the diagonal, so Black's pawn cannot promote safely.",
          es: "Los dos peones necesitan tres jugadas y empiezan las blancas. La nueva dama en a8 además controla h1 por la diagonal, así que el peón negro no puede coronar sin perderse.",
        },
      },
      {
        fen: "8/8/8/P7/6kp/8/8/2K5 b - - 0 1",
        line: ["h3", "a6", "h2", "a7", "h1=Q+"],
        squares: ["h1", "c1", "a8"],
        note: {
          en: "With Black to move the result is reversed. Black promotes first with check, and the queen on h1 controls a8.",
          es: "Si empiezan las negras, el resultado se invierte. Coronan primero con jaque y la dama de h1 controla a8.",
        },
      },
    ],
    counterexamples: [
      {
        fen: "8/PK6/8/8/8/6k1/7p/8 b - - 0 1",
        line: ["h1=Q+", "Kb8"],
        squares: ["h1", "a7", "b8", "g3"],
        note: {
          en: "Black promotes first, even with check, but does not win. An a-pawn on the seventh rank with its king beside it holds the draw, because the black king is too far away.",
          es: "Las negras coronan primero y con jaque, pero no ganan. Un peón a en la séptima fila con su rey al lado logra tablas, porque el rey negro está demasiado lejos.",
        },
      },
    ],
    misconceptions: [
      {
        en: "Thinking that the first to promote always wins.",
        es: "Creer que gana siempre el primero en coronar.",
      },
      {
        en: "Thinking that counting pawn moves is enough. King moves and checks can change everything.",
        es: "Creer que basta con contar jugadas de peón. Las jugadas de rey y los jaques pueden cambiarlo todo.",
      },
    ],
    assessment: [
      {
        en: "Counts both sides and states who promotes first.",
        es: "Cuenta los dos bandos y dice quién corona primero.",
      },
      {
        en: "Evaluates the position after both promotions.",
        es: "Evalúa la posición después de las dos coronaciones.",
      },
    ],
    related: ["connected-passed-pawns", "calculation-trees", "skewer"],
  },
  {
    id: "lucena",
    category: "endgame",
    name: { en: "Lucena position", es: "Posición de Lucena" },
    difficulty: 4,
    prerequisites: ["rook-activity", "passed-pawns"],
    objective: {
      en: "Win with rook and pawn on the seventh by building a bridge.",
      es: "Ganar con torre y peón en séptima construyendo un puente.",
    },
    explanation: {
      en: "In the Lucena position your pawn is on the seventh rank, your king stands in front of it and the enemy king is cut off by your rook. The method is called the bridge. First check the enemy king away, then place your rook on the fourth rank. When your king comes out, the rook blocks the last check.",
      es: "En la posición de Lucena tu peón está en séptima, tu rey está delante de él y tu torre le corta el paso al rey rival. El método se llama el puente. Primero alejas al rey rival con un jaque y luego pones la torre en la cuarta fila. Cuando tu rey sale, la torre tapa el último jaque.",
    },
    patterns: [
      {
        en: "Your king is on the promotion square and the pawn right behind it.",
        es: "Tu rey está en la casilla de coronación y el peón justo detrás.",
      },
      {
        en: "The enemy king is cut off, away from the pawn and from your king.",
        es: "El rey rival está cortado, lejos del peón y de tu rey.",
      },
    ],
    examples: [
      {
        fen: "3K4/3P1k2/8/8/8/8/2r5/4R3 w - - 0 1",
        line: [
          "Rf1+",
          "Kg7",
          "Rf4",
          "Rc1",
          "Ke7",
          "Re1+",
          "Kd6",
          "Rd1+",
          "Ke6",
          "Re1+",
          "Kd5",
          "Rd1+",
          "Rd4",
        ],
        squares: ["d8", "d7", "f4", "d4"],
        note: {
          en: "The rook goes to f4 before the king comes out. After the checks the king reaches d5, and Rd4 blocks the file. The pawn will promote.",
          es: "La torre va a f4 antes de que salga el rey. Después de los jaques el rey llega a d5 y Rd4 tapa la columna. El peón coronará.",
        },
      },
    ],
    counterexamples: [
      {
        fen: "K7/P1k5/8/8/8/8/1r6/7R w - - 0 1",
        line: [],
        squares: ["a8", "a7", "c7", "b2"],
        note: {
          en: "It looks similar, but the pawn is on the a-file. The king can only come out on one side, where the black king and rook hold it in. This position is a draw.",
          es: "Se parece, pero el peón está en la columna a. El rey solo puede salir por un lado, y ahí lo encierran el rey y la torre negros. Esta posición es tablas.",
        },
      },
    ],
    misconceptions: [
      {
        en: "Thinking that the king can leave at once. Without the bridge the checks may never end.",
        es: "Creer que el rey puede salir de inmediato. Sin el puente, los jaques pueden no terminar.",
      },
      {
        en: "Thinking that it works in the same way with a rook pawn.",
        es: "Creer que funciona igual con un peón de torre.",
      },
    ],
    assessment: [
      { en: "Plays the bridge method without help.", es: "Ejecuta el método del puente sin ayuda." },
      {
        en: "Explains why the rook goes to the fourth rank.",
        es: "Explica por qué la torre va a la cuarta fila.",
      },
    ],
    related: ["philidor", "conversion", "king-activity"],
  },
  {
    id: "philidor",
    category: "endgame",
    name: { en: "Philidor position", es: "Posición de Philidor" },
    difficulty: 4,
    prerequisites: ["rook-activity", "drawing-techniques"],
    objective: {
      en: "Draw with a rook against rook and pawn by defending on the third rank.",
      es: "Lograr tablas con torre contra torre y peón defendiendo en la tercera fila.",
    },
    explanation: {
      en: "The defending king stands on the promotion square or next to it, and the rook guards its third rank, counted from its own side. This keeps the enemy king from advancing. When the pawn steps onto that rank, the rook goes to the far end of the board. Then it checks from behind, and the king has no shelter.",
      es: "El rey defensor está en la casilla de coronación o al lado, y la torre cuida su tercera fila, contada desde su propio lado. Así el rey rival no puede avanzar. Cuando el peón pisa esa fila, la torre se va al otro extremo del tablero. Entonces da jaques por detrás y el rey no tiene dónde esconderse.",
    },
    patterns: [
      {
        en: "The enemy pawn and king have not yet reached your third rank.",
        es: "El peón y el rey rivales todavía no llegaron a tu tercera fila.",
      },
      { en: "Your king is in front of the pawn.", es: "Tu rey está delante del peón." },
    ],
    examples: [
      {
        fen: "4k3/7R/r7/3KP3/8/8/8/8 b - - 0 1",
        line: ["Rb6", "e6", "Rb1", "Kd6", "Rd1+"],
        squares: ["b6", "e6", "b1", "d1", "e8"],
        note: {
          en: "Black waits on the sixth rank. As soon as the pawn goes to e6, the rook drops to b1. White's king on d6 has lost the shelter of the pawn and cannot escape the checks.",
          es: "Las negras esperan en la sexta fila. En cuanto el peón va a e6, la torre baja a b1. El rey blanco en d6 ya no puede refugiarse con el peón y no escapa de los jaques.",
        },
      },
    ],
    counterexamples: [
      {
        fen: "2r1k3/7R/3K4/4P3/8/8/8/8 b - - 0 1",
        line: [],
        squares: ["d6", "e5", "c8", "h7"],
        note: {
          en: "The black king is in front of the pawn, but the third-rank defense is already gone. White's king stands on d6 and the rook on c8 is passive. Black is lost.",
          es: "El rey negro está delante del peón, pero ya no existe la defensa en la tercera fila. El rey blanco está en d6 y la torre de c8 es pasiva. Las negras están perdidas.",
        },
      },
    ],
    misconceptions: [
      {
        en: "Thinking that the rook should start checking immediately.",
        es: "Creer que la torre debe empezar a dar jaques enseguida.",
      },
      {
        en: "Thinking that the rook must stay on the third rank forever. It leaves when the pawn advances there.",
        es: "Creer que la torre debe quedarse siempre en la tercera fila. Se va cuando el peón avanza hasta ella.",
      },
    ],
    assessment: [
      {
        en: "Holds the draw against best play from the starting position.",
        es: "Consigue tablas contra el mejor juego desde la posición inicial.",
      },
      {
        en: "Says at what moment the rook must change to checks from behind.",
        es: "Dice en qué momento la torre debe pasar a los jaques por detrás.",
      },
    ],
    related: ["lucena", "defensive-resources", "king-activity"],
  },
  {
    id: "rook-activity",
    category: "endgame",
    name: { en: "Active rook", es: "Torre activa" },
    difficulty: 3,
    prerequisites: ["open-files", "passed-pawns"],
    objective: {
      en: "Keep the rook active in endgames, often behind passed pawns.",
      es: "Mantener activa la torre en los finales, muchas veces detrás de los peones pasados.",
    },
    explanation: {
      en: "In rook endings activity is often worth a pawn. The usual rule is to put rooks behind passed pawns, both yours and the enemy's. Behind your pawn, the rook gains room with every advance. An enemy rook in front of it loses squares. A side attack can also work, so do not follow the rule blindly.",
      es: "En los finales de torres la actividad suele valer un peón. La regla habitual es poner las torres detrás de los peones pasados, propios o rivales. Detrás de tu peón, la torre gana espacio con cada avance. La torre rival que está delante pierde casillas. Un ataque lateral también puede servir, así que no sigas la regla a ciegas.",
    },
    patterns: [
      {
        en: "A passed pawn is on the board and your rook can get behind it.",
        es: "Hay un peón pasado y tu torre puede ponerse detrás.",
      },
      {
        en: "One rook attacks while the other only defends.",
        es: "Una torre ataca mientras la otra solo defiende.",
      },
    ],
    examples: [
      {
        fen: "8/r5k1/6p1/P7/8/6P1/6K1/R7 w - - 0 1",
        line: ["a6"],
        squares: ["a1", "a5", "a7"],
        note: {
          en: "White's rook supports the pawn from behind, and Black's rook is stuck in front of it on a7. White can bring the king over to help and wins.",
          es: "La torre blanca apoya al peón desde atrás y la negra está atrapada delante de él en a7. Las blancas pueden acercar el rey para ayudar y ganan.",
        },
      },
    ],
    counterexamples: [
      {
        fen: "R7/6k1/P4r2/8/2K5/8/8/8 b - - 0 1",
        line: ["Rf4+"],
        squares: ["f6", "a6", "a8", "g7"],
        note: {
          en: "Black's rook is not behind the pawn. It attacks it from the side and gives checks when the white king approaches. This is the Vancura defense, and it draws.",
          es: "La torre negra no está detrás del peón. Lo ataca de lado y da jaques cuando el rey blanco se acerca. Es la defensa Vancura y consigue tablas.",
        },
      },
    ],
    misconceptions: [
      {
        en: "Thinking that it is always right to defend a pawn passively with the rook.",
        es: "Creer que siempre conviene defender un peón con la torre de forma pasiva.",
      },
      {
        en: "Thinking that rook endings with an extra pawn win themselves.",
        es: "Creer que los finales de torres con un peón de más se ganan solos.",
      },
    ],
    assessment: [
      {
        en: "Chooses the active rook move over passive defense when both are possible.",
        es: "Elige la jugada activa de torre en vez de la defensa pasiva cuando ambas son posibles.",
      },
      {
        en: "Places the rook behind a passed pawn and explains the reason.",
        es: "Coloca la torre detrás de un peón pasado y explica la razón.",
      },
    ],
    related: ["lucena", "philidor", "piece-activity"],
  },
  {
    id: "minor-piece-endings",
    category: "endgame",
    name: { en: "Bishop and knight endings", es: "Finales de alfil y caballo" },
    difficulty: 4,
    prerequisites: ["bad-bishop", "king-activity"],
    objective: {
      en: "Judge which minor piece is better for the pawns on the board.",
      es: "Evaluar qué pieza menor es mejor según los peones del tablero.",
    },
    explanation: {
      en: "A bishop is strong with open lines and pawns on both sides, because it works from far away. A knight is strong when the position is blocked or the enemy bishop is tied to its own pawns. With bishops of opposite colors, an extra pawn or even two may not win, because the defender can block on squares the enemy bishop never touches.",
      es: "El alfil es fuerte con líneas abiertas y peones en los dos flancos, porque actúa a distancia. El caballo es fuerte si la posición está bloqueada o si el alfil rival está atado a sus peones. Con alfiles de distinto color, uno o hasta dos peones de más pueden no ganar, porque el defensor bloquea en casillas que el alfil rival nunca toca.",
    },
    patterns: [
      {
        en: "Count the sides of the board that have pawns and see whether they are blocked.",
        es: "Mira en cuántos flancos hay peones y si están bloqueados.",
      },
      { en: "Compare the colors of the two bishops.", es: "Compara el color de los dos alfiles." },
    ],
    examples: [
      {
        fen: "8/pp3k1p/3n2p1/8/3BK3/8/PP4PP/8 w - - 0 1",
        line: ["Ke5", "Nc8", "a4"],
        squares: ["d4", "d6", "e5", "c8"],
        note: {
          en: "Pawns are on both sides and the center is open. The bishop on d4 reaches both flanks, and the active king pushes the knight back to c8. White is clearly better.",
          es: "Hay peones en los dos flancos y el centro está abierto. El alfil de d4 llega a ambos lados y el rey activo hace retroceder el caballo a c8. Las blancas están claramente mejor.",
        },
      },
    ],
    counterexamples: [
      {
        fen: "8/3k1b2/8/3PP3/3K4/4B3/8/8 w - - 0 1",
        line: [],
        squares: ["d5", "e5", "f7", "e3", "d7"],
        note: {
          en: "White has two extra connected passed pawns, but the bishops move on opposite colors. The black bishop attacks d5 and the king blocks the way. The position is a draw.",
          es: "Las blancas tienen dos peones pasados ligados de más, pero los alfiles van por colores distintos. El alfil negro ataca d5 y el rey cierra el paso. La posición es tablas.",
        },
      },
    ],
    misconceptions: [
      {
        en: "Thinking that a bishop is always better than a knight in the endgame.",
        es: "Creer que en el final un alfil siempre es mejor que un caballo.",
      },
      { en: "Thinking that two extra pawns always win.", es: "Creer que dos peones de más siempre ganan." },
    ],
    assessment: [
      {
        en: "Chooses which minor piece to keep before the endgame.",
        es: "Elige qué pieza menor conservar antes del final.",
      },
      {
        en: "Recognizes the drawing chances with opposite-colored bishops.",
        es: "Reconoce las posibilidades de tablas con alfiles de distinto color.",
      },
    ],
    related: ["bishop-pair", "drawing-techniques", "exchange-decisions"],
  },
  {
    id: "drawing-techniques",
    category: "endgame",
    name: { en: "Drawing techniques", es: "Técnicas para lograr tablas" },
    difficulty: 3,
    prerequisites: ["stalemate", "passed-pawns"],
    objective: {
      en: "Know the typical ways to save a worse endgame.",
      es: "Conocer las formas típicas de salvar un final inferior.",
    },
    explanation: {
      en: "Many endgames are drawn even with less material. Typical tools are the blockade, stalemate, perpetual check and exchanging the last enemy pawn. Another is the wrong bishop: with an a-pawn or h-pawn, a bishop that does not control the promotion square cannot drive the king from the corner. Aim for these positions early.",
      es: "Muchos finales son tablas aun con menos material. Las herramientas típicas son el bloqueo, el ahogado, el jaque perpetuo y cambiar el último peón rival. Otra es el alfil equivocado: con un peón a o h, un alfil que no controla la casilla de coronación no puede sacar al rey de la esquina. Busca estas posiciones con tiempo.",
    },
    patterns: [
      {
        en: "The opponent has only one pawn left and you can exchange it or give a piece for it.",
        es: "Al rival le queda un solo peón y puedes cambiarlo o entregar una pieza por él.",
      },
      {
        en: "The last pawn is on the a- or h-file and your king is near the corner.",
        es: "El último peón está en la columna a o h y tu rey está cerca de la esquina.",
      },
    ],
    examples: [
      {
        fen: "7k/8/5K1P/8/4B3/8/8/8 w - - 0 1",
        line: ["Kf7"],
        squares: ["h8", "h6", "e4", "h7"],
        note: {
          en: "The bishop moves on light squares and h8 is dark. White cannot drive the king out of the corner. If White tries Kf7, Black has no legal moves and it is stalemate.",
          es: "El alfil va por casillas claras y h8 es oscura. Las blancas no pueden sacar al rey de la esquina. Si intentan Kf7, las negras no tienen jugadas legales y es ahogado.",
        },
      },
    ],
    counterexamples: [
      {
        fen: "7k/8/5K1P/8/5B2/8/8/8 w - - 0 1",
        line: ["Kg6", "Kg8", "h7+", "Kh8", "Be5#"],
        squares: ["f4", "e5", "h8"],
        note: {
          en: "Now the bishop moves on dark squares and controls h8. The corner is no longer a refuge, and White wins. One change of color changes the result.",
          es: "Ahora el alfil va por casillas oscuras y controla h8. La esquina ya no es un refugio y las blancas ganan. Un cambio de color cambia el resultado.",
        },
      },
    ],
    misconceptions: [
      {
        en: "Thinking that less material means a lost endgame.",
        es: "Creer que tener menos material significa un final perdido.",
      },
      {
        en: "Thinking that any bishop works with any pawn.",
        es: "Creer que cualquier alfil sirve con cualquier peón.",
      },
    ],
    assessment: [
      {
        en: "Says whether a bishop is the right color for a rook pawn.",
        es: "Dice si un alfil es del color correcto para un peón de torre.",
      },
      {
        en: "Steers a worse endgame toward a known draw.",
        es: "Lleva un final inferior hacia unas tablas conocidas.",
      },
    ],
    related: ["defensive-resources", "philidor", "conversion"],
  },
  {
    id: "conversion",
    category: "endgame",
    name: { en: "Converting an advantage", es: "Convertir una ventaja" },
    difficulty: 3,
    prerequisites: ["exchange-decisions", "passed-pawns"],
    objective: {
      en: "Turn extra material into a win while limiting counterplay.",
      es: "Convertir el material de más en victoria limitando el contrajuego.",
    },
    explanation: {
      en: "To convert is to bring a winning position home. Remove the opponent's threats first, then simplify. When ahead, exchange pieces, but usually keep pawns, because you need one to promote. Before each simplification, check that the resulting endgame is really won.",
      es: "Convertir es llevar a buen término una posición ganadora. Primero elimina las amenazas del rival y después simplifica. Con ventaja, cambia piezas, pero por lo general conserva peones, porque necesitas uno para coronar. Antes de cada simplificación, comprueba que el final resultante de verdad se gane.",
    },
    patterns: [
      {
        en: "You are ahead in material and can exchange the queens.",
        es: "Tienes ventaja material y puedes cambiar las damas.",
      },
      {
        en: "Your opponent has only one active piece left.",
        es: "A tu rival le queda una sola pieza activa.",
      },
    ],
    examples: [
      {
        fen: "6k1/p4ppp/1q6/8/8/8/PQ1B1PPP/6K1 w - - 0 1",
        line: ["Qxb6", "axb6", "Be3"],
        squares: ["b2", "b6", "e3", "d2"],
        note: {
          en: "White is a bishop ahead and exchanges the queens. Black no longer has any way to threaten the king, and the bishop goes straight for the pawn on b6.",
          es: "Las blancas tienen un alfil de más y cambian las damas. Las negras ya no pueden amenazar al rey y el alfil va directo contra el peón de b6.",
        },
      },
    ],
    counterexamples: [
      {
        fen: "8/5k2/4p3/8/3P1N2/4K3/8/8 w - - 0 1",
        line: ["d5", "exd5", "Nxd5"],
        squares: ["d4", "d5", "e6", "f4"],
        note: {
          en: "White is a knight ahead and winning, but d5 exchanges the last pawn. King and knight cannot give mate alone, so the game is a draw. Here White must keep the pawn.",
          es: "Las blancas tienen un caballo de más y ganan, pero d5 cambia el último peón. Rey y caballo solos no pueden dar mate, así que es tablas. Aquí deben conservar el peón.",
        },
      },
    ],
    misconceptions: [
      {
        en: "Thinking that with an advantage the game wins itself.",
        es: "Creer que con ventaja la partida se gana sola.",
      },
      {
        en: "Thinking that you should exchange pawns as well as pieces when you are ahead.",
        es: "Creer que con ventaja también conviene cambiar peones.",
      },
    ],
    assessment: [
      {
        en: "Wins technical positions with an extra piece against good defense.",
        es: "Gana posiciones técnicas con una pieza de más contra buena defensa.",
      },
      {
        en: "Stops the opponent's counterplay before winning more material.",
        es: "Frena el contrajuego rival antes de ganar más material.",
      },
    ],
    related: ["pawn-majorities", "prophylaxis", "basic-mates"],
  },
];
