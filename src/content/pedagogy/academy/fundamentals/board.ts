import { text as t } from "../../../../domain/pedagogy/contracts.ts";
import type { Lesson } from "../../../../domain/pedagogy/curriculum.ts";

const start = "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1";

const coordinates: Lesson = {
  id: "fundamentals-coordinates",
  module: "fundamentals",
  title: t("The name of every square", "El nombre de cada casilla"),
  objectives: [
    t(
      "Name any square with its letter and its number.",
      "Nombrar cualquier casilla con su letra y su número.",
    ),
    t(
      "Read the board from White's side and from Black's side.",
      "Leer el tablero desde el lado blanco y desde el lado negro.",
    ),
  ],
  prerequisites: [],
  concepts: ["board-coordinates"],
  difficulty: 1,
  minutes: 8,
  intro: [
    t(
      "The columns are called files and carry the letters a to h. The rows are called ranks and carry the numbers 1 to 8.",
      "Las columnas llevan las letras de la a a la h. Las filas llevan los números del 1 al 8.",
    ),
    t(
      "A square takes the letter first and then the number. The square where the e-file meets the fourth rank is e4.",
      "Para nombrar una casilla se dice primero la letra y después el número. Donde la columna e cruza la cuarta fila está e4.",
    ),
    t(
      "The names never change. If you play with Black, the first rank is far from you and the h-file is on your left.",
      "Los nombres nunca cambian. Si juegas con negras, la primera fila queda lejos de ti y la columna h queda a tu izquierda.",
    ),
  ],
  examples: [
    {
      id: "fundamentals-coordinates/example-1",
      fen: start,
      prompt: t(
        "Follow four moves and read where each piece lands.",
        "Sigue cuatro jugadas y lee dónde cae cada pieza.",
      ),
      line: ["e4", "e5", "Nf3", "Nc6"],
      notes: [
        t(
          "A pawn move is written with the square only: e4.",
          "La jugada de un peón se escribe solo con la casilla: e4.",
        ),
        t(
          "The black pawn stops on the same file, one rank higher.",
          "El peón negro se detiene en la misma columna, una fila más arriba.",
        ),
        t(
          "N means knight. It lands on the f-file, third rank.",
          "La N de esta notación es el caballo. Cae en la columna f, tercera fila.",
        ),
        t(
          "The black knight lands on the c-file, sixth rank.",
          "El caballo negro cae en la columna c, sexta fila.",
        ),
      ],
      squares: ["e4", "e5", "f3", "c6"],
      explanation: t(
        "Each written move tells you the piece and the arrival square. With the names of the squares you can read any game.",
        "Cada jugada escrita te dice la pieza y la casilla de llegada. Con los nombres de las casillas puedes leer cualquier partida.",
      ),
    },
  ],
  demonstration: {
    id: "fundamentals-coordinates/demo",
    fen: "4k3/8/8/8/8/8/8/R3K3 w - - 0 1",
    prompt: t("Take the rook from a1 to h5 in two steps.", "Lleva la torre de a1 a h5 en dos pasos."),
    line: ["Ra5", "Kd7", "Rh5"],
    notes: [
      t(
        "The letter stays the same and the number changes from 1 to 5.",
        "La letra no cambia y el número pasa de 1 a 5.",
      ),
      t(
        "The black king steps from the e-file to the d-file.",
        "El rey negro pasa de la columna e a la columna d.",
      ),
      t(
        "Now the number stays the same and the letter changes from a to h.",
        "Ahora el número no cambia y la letra pasa de a a h.",
      ),
    ],
    explanation: t(
      "Moving along a file changes the number. Moving along a rank changes the letter.",
      "Moverse por una columna cambia el número. Moverse por una fila cambia la letra.",
    ),
  },
  exercises: [
    {
      id: "fundamentals-coordinates/name-knight",
      stage: "guided",
      fen: "4k3/8/8/5N2/8/8/8/4K3 w - - 0 1",
      prompt: t("On which square is the white knight?", "¿En qué casilla está el caballo blanco?"),
      idea: t(
        "Go down the file to find the letter, then along the rank to find the number.",
        "Baja por la columna para hallar la letra y sigue la fila para hallar el número.",
      ),
      options: [
        { id: "a", text: t("f5", "f5") },
        { id: "b", text: t("e5", "e5") },
        { id: "c", text: t("f4", "f4") },
      ],
      correct: "a",
      explanation: t(
        "The knight is on the f-file, next to the kings' e-file, and on the fifth rank. Letter first, number second: f5.",
        "El caballo está en la columna f, junto a la columna e de los reyes, y en la quinta fila. Primero la letra y luego el número: f5.",
      ),
    },
    {
      id: "fundamentals-coordinates/black-pawns",
      stage: "guided",
      fen: "4k3/2p3p1/5p2/8/8/1P6/8/4K3 w - - 0 1",
      prompt: t(
        "Black has three pawns. Touch their squares and say each name aloud.",
        "Las negras tienen tres peones. Toca sus casillas y di cada nombre en voz alta.",
      ),
      idea: t("Two of them share the same rank.", "Dos de ellos están en la misma fila."),
      squares: ["c7", "g7", "f6"],
      rule: { type: "units", color: "b", piece: "p" },
      explanation: t(
        "The pawns stand on c7, g7 and f6. The first two share the seventh rank, so they have the same number.",
        "Los peones están en c7, g7 y f6. Los dos primeros comparten la séptima fila, por eso tienen el mismo número.",
      ),
    },
    {
      id: "fundamentals-coordinates/rook-crossing",
      stage: "independent",
      fen: "4k3/8/8/8/8/8/2R5/4K3 w - - 0 1",
      prompt: t(
        "Which move puts the rook where its own file crosses the seventh rank?",
        "¿Qué jugada lleva la torre al cruce de su propia columna con la séptima fila?",
      ),
      idea: t(
        "The letter of the rook does not change. Only the number does.",
        "La letra de la torre no cambia. Solo cambia el número.",
      ),
      solutions: ["Rc7"],
      unique: false,
      explanation: t(
        "The rook stays on the c-file and climbs from the second rank to the seventh: c7.",
        "La torre sigue en la columna c y sube de la segunda fila a la séptima: c7.",
      ),
    },
    {
      id: "fundamentals-coordinates/black-view",
      stage: "independent",
      fen: "4k3/8/8/8/8/6q1/8/2K5 b - - 0 1",
      prompt: t(
        "You see this board from Black's side. On which square is the black queen?",
        "Ves este tablero desde el lado de las negras. ¿En qué casilla está la dama negra?",
      ),
      idea: t(
        "From Black's side the h-file is on the left and the first rank is at the top.",
        "Desde el lado negro, la columna h está a la izquierda y la primera fila está arriba.",
      ),
      options: [
        { id: "a", text: t("b6", "b6") },
        { id: "b", text: t("g3", "g3") },
        { id: "c", text: t("g6", "g6") },
        { id: "d", text: t("b3", "b3") },
      ],
      correct: "b",
      explanation: t(
        "The queen is on the g-file and the third rank, so g3. If you count as if you were White you get b6, the mirrored square.",
        "La dama está en la columna g y en la tercera fila, es decir, g3. Si cuentas como si jugaras con blancas te sale b6, la casilla reflejada.",
      ),
    },
    {
      id: "fundamentals-coordinates/bishop-target",
      stage: "assessment",
      fen: "4k3/pp6/8/8/8/8/PP6/2B1K3 w - - 0 1",
      prompt: t(
        "Which move takes the bishop to the fourth rank, on the file between e and g?",
        "¿Qué jugada lleva el alfil a la cuarta fila, en la columna que está entre la e y la g?",
      ),
      idea: t(
        "Say the alphabet between those two letters, then add the number.",
        "Di la letra que va entre esas dos y agrega el número.",
      ),
      solutions: ["Bf4"],
      unique: false,
      explanation: t(
        "The file between e and g is f. With the fourth rank it makes f4, and the bishop gets there through d2 and e3.",
        "La columna entre la e y la g es la f. Con la cuarta fila forma f4, y el alfil llega pasando por d2 y e3.",
      ),
    },
    {
      id: "fundamentals-coordinates/read-opening",
      stage: "transfer",
      fen: "rnbqkbnr/pp1ppppp/8/2p5/4P3/5N2/PPPP1PPP/RNBQKB1R b KQkq - 1 2",
      prompt: t(
        "In this game Black puts a pawn on the sixth rank of the d-file. Which move is it?",
        "En esta partida las negras ponen un peón en la sexta fila de la columna d. ¿Qué jugada es?",
      ),
      idea: t(
        "Ranks are always counted from White's side, also when Black moves.",
        "Las filas siempre se cuentan desde el lado blanco, también cuando mueven las negras.",
      ),
      solutions: ["d6"],
      unique: false,
      explanation: t(
        "The black pawns start on the seventh rank, so one step takes the d-pawn to the sixth: …d6.",
        "Los peones negros empiezan en la séptima fila, así que un paso lleva el peón d a la sexta: …d6.",
      ),
    },
  ],
  summary: t(
    "Letter first, number second, and always counted from White's side.",
    "Primero la letra, después el número, y siempre contando desde el lado blanco.",
  ),
};

const linePieces: Lesson = {
  id: "fundamentals-line-pieces",
  module: "fundamentals",
  title: t("Rook, bishop and queen", "Torre, alfil y dama"),
  objectives: [
    t("Move the three pieces that travel along lines.", "Mover las tres piezas que viajan por líneas."),
    t(
      "See where a line is blocked and what can be captured.",
      "Ver dónde se corta una línea y qué se puede capturar.",
    ),
  ],
  prerequisites: ["fundamentals-coordinates"],
  concepts: ["piece-movement"],
  difficulty: 1,
  minutes: 10,
  intro: [
    t(
      "The rook moves along files and ranks. The bishop moves along diagonals. The queen can do both.",
      "La torre se mueve por columnas y filas. El alfil se mueve por diagonales. La dama puede hacer las dos cosas.",
    ),
    t(
      "They go as far as they want while the path is empty. They cannot jump.",
      "Avanzan todo lo que quieran mientras el camino esté vacío. No pueden saltar.",
    ),
    t(
      "If an enemy piece is in the way, they can take its square and remove it. That is a capture. If the piece is your own, they stop before it.",
      "Si hay una pieza rival en el camino, pueden ocupar su casilla y retirarla. Eso es capturar. Si la pieza es tuya, se detienen antes.",
    ),
  ],
  examples: [
    {
      id: "fundamentals-line-pieces/example-1",
      fen: "4k3/8/8/8/3R4/8/8/4K3 w - - 0 1",
      prompt: t("The rook on d4 travels in straight lines.", "La torre de d4 viaja en línea recta."),
      line: ["Rh4", "Ke7", "Rh7+"],
      notes: [
        t(
          "It crosses e4, f4 and g4, which are empty, and stops on h4.",
          "Cruza e4, f4 y g4, que están vacías, y se detiene en h4.",
        ),
        t("The king steps forward one square.", "El rey avanza una casilla."),
        t(
          "Now it climbs the h-file. From h7 it attacks the king along the seventh rank.",
          "Ahora sube por la columna h. Desde h7 ataca al rey por la séptima fila.",
        ),
      ],
      explanation: t(
        "A rook changes direction only between moves, never during one.",
        "La torre cambia de dirección entre una jugada y otra, nunca dentro de la misma.",
      ),
    },
    {
      id: "fundamentals-line-pieces/example-2",
      fen: "4k3/8/8/8/2B5/8/5Q2/4K3 w - - 0 1",
      prompt: t(
        "The bishop uses diagonals and the queen uses every line.",
        "El alfil usa diagonales y la dama usa todas las líneas.",
      ),
      line: ["Bd5", "Kd7", "Qf7+"],
      notes: [
        t(
          "One step along the diagonal. The bishop stays on a light square, as always.",
          "Un paso por la diagonal. El alfil sigue en casilla clara, como siempre.",
        ),
        t("The black king walks to d7.", "El rey negro camina a d7."),
        t(
          "The queen moves up the f-file like a rook and attacks the king along the rank.",
          "La dama sube por la columna f como una torre y ataca al rey por la fila.",
        ),
      ],
      squares: ["d5", "f7"],
      explanation: t(
        "The bishop on d5 looks at f7 through e6, so the king could not capture the queen there.",
        "El alfil de d5 mira f7 a través de e6, así que el rey no podría capturar la dama allí.",
      ),
    },
  ],
  demonstration: {
    id: "fundamentals-line-pieces/demo",
    fen: "4k3/p6p/8/8/8/8/P6P/R3K3 w - - 0 1",
    prompt: t(
      "The pawn on a2 blocks the rook. Bring it out another way.",
      "El peón de a2 tapa la torre. Sácala por otro lado.",
    ),
    line: ["Rd1", "Ke7", "Rd4", "Ke6", "Rh4"],
    notes: [
      t(
        "The a-file is closed by your own pawn, but the first rank is open as far as d1.",
        "Tu propio peón cierra la columna a, pero la primera fila está abierta hasta d1.",
      ),
      t("Black brings the king closer.", "Las negras acercan el rey."),
      t("Up the empty d-file.", "Hacia arriba por la columna d, que está vacía."),
      t("The king moves again.", "El rey vuelve a moverse."),
      t(
        "Along the fourth rank. The rook now attacks the pawn on h7.",
        "Por la cuarta fila. La torre ahora ataca el peón de h7.",
      ),
    ],
    explanation: t(
      "When one line is blocked, look for another. Three simple moves gave the rook a target.",
      "Cuando una línea está tapada, busca otra. Tres jugadas simples le dieron un objetivo a la torre.",
    ),
  },
  exercises: [
    {
      id: "fundamentals-line-pieces/rook-squares",
      stage: "guided",
      fen: "4k3/8/3P4/8/3R2p1/8/8/4K3 w - - 0 1",
      prompt: t(
        "Touch every square the rook can move to. Captures count.",
        "Toca todas las casillas a las que puede ir la torre. Las capturas cuentan.",
      ),
      idea: t(
        "Follow the four directions one by one. Ask whose piece ends each line.",
        "Sigue las cuatro direcciones una por una. Pregúntate de quién es la pieza que corta cada línea.",
      ),
      squares: ["d5", "d3", "d2", "d1", "a4", "b4", "c4", "e4", "f4", "g4"],
      rule: { type: "moves", from: "d4" },
      explanation: t(
        "Going up, the white pawn on d6 stops the rook at d5. Going right, it can capture the black pawn on g4 but not pass it.",
        "Hacia arriba, el peón blanco de d6 frena la torre en d5. Hacia la derecha puede capturar el peón negro de g4, pero no pasar.",
      ),
    },
    {
      id: "fundamentals-line-pieces/bishop-squares",
      stage: "guided",
      fen: "4k3/8/8/8/3p4/8/1B6/4K3 w - - 0 1",
      prompt: t(
        "Touch every square the bishop can move to.",
        "Toca todas las casillas a las que puede ir el alfil.",
      ),
      idea: t(
        "There are four diagonals. Three of them are very short.",
        "Hay cuatro diagonales. Tres de ellas son muy cortas.",
      ),
      squares: ["a1", "c1", "a3", "c3", "d4"],
      rule: { type: "moves", from: "b2" },
      explanation: t(
        "The long diagonal goes c3, d4 and ends there with a capture. The pawn on d4 hides e5 and the squares behind it.",
        "La diagonal larga pasa por c3 y termina en d4 con una captura. El peón de d4 tapa e5 y las casillas que siguen.",
      ),
    },
    {
      id: "fundamentals-line-pieces/queen-targets",
      stage: "independent",
      fen: "3k4/1p4p1/8/8/1Q5r/8/8/2K1n3 w - - 0 1",
      prompt: t(
        "Which black units can the white queen capture right now?",
        "¿Qué piezas o peones negros puede capturar ahora la dama blanca?",
      ),
      idea: t(
        "Look first like a rook, then like a bishop.",
        "Mira primero como una torre y después como un alfil.",
      ),
      squares: ["b7", "h4", "e1"],
      rule: { type: "targets", by: "w" },
      explanation: t(
        "Like a rook she reaches b7 and h4. Like a bishop she reaches e1 through c3 and d2. No line leads from b4 to g7.",
        "Como torre llega a b7 y a h4. Como alfil llega a e1 pasando por c3 y d2. Ninguna línea une b4 con g7.",
      ),
    },
    {
      id: "fundamentals-line-pieces/free-bishop",
      stage: "independent",
      fen: "3k4/pp1n4/8/8/8/3R3b/PPP5/4K3 w - - 0 1",
      prompt: t(
        "The rook can capture two pieces. Which capture is free, with no recapture?",
        "La torre puede capturar dos piezas. ¿Cuál captura es gratis, sin que te recapturen?",
      ),
      idea: t(
        "Check whether the black king stands next to one of them.",
        "Fíjate si el rey negro está al lado de alguna.",
      ),
      solutions: ["Rxh3"],
      explanation: t(
        "The path e3, f3, g3 is empty and nothing defends the bishop on h3. The knight on d7 is guarded by the king on d8.",
        "El camino e3, f3, g3 está vacío y nadie defiende el alfil de h3. Al caballo de d7 lo cuida el rey de d8.",
      ),
    },
    {
      id: "fundamentals-line-pieces/bishop-colour",
      stage: "assessment",
      fen: "4k3/8/8/8/8/8/8/4KB2 w - - 0 1",
      prompt: t(
        "Which of these squares can this bishop never reach, no matter how many moves it makes?",
        "¿A cuál de estas casillas no puede llegar nunca este alfil, por muchas jugadas que haga?",
      ),
      idea: t("A diagonal always keeps the same colour.", "Una diagonal siempre mantiene el mismo color."),
      options: [
        { id: "a", text: t("a8", "a8") },
        { id: "b", text: t("h7", "h7") },
        { id: "c", text: t("e5", "e5") },
      ],
      correct: "c",
      explanation: t(
        "The bishop starts on f1, a light square, and stays on light squares. a8 and h7 are light. e5 is dark.",
        "El alfil empieza en f1, casilla clara, y siempre queda en casillas claras. a8 y h7 son claras. e5 es oscura.",
      ),
    },
    {
      id: "fundamentals-line-pieces/opening-queen",
      stage: "transfer",
      fen: "r1bqkbnr/pppp1ppp/2n5/4p2Q/4P3/8/PPPP1PPP/RNB1KBNR w KQkq - 2 3",
      prompt: t(
        "A full board. Which black pawns does the white queen attack?",
        "Tablero completo. ¿Qué peones negros ataca la dama blanca?",
      ),
      idea: t(
        "From the edge she has five directions. Follow each one until it meets something.",
        "Desde el borde tiene cinco direcciones. Sigue cada una hasta encontrar algo.",
      ),
      squares: ["e5", "f7", "h7"],
      rule: { type: "targets", by: "w" },
      explanation: t(
        "Along the rank she meets e5, along the file h7, and along the diagonal f7 through g6. The other pawns are out of her lines.",
        "Por la fila encuentra e5, por la columna h7 y por la diagonal f7 a través de g6. Los demás peones están fuera de sus líneas.",
      ),
    },
  ],
  summary: t(
    "Follow each line until something stops it. You may capture an enemy there, never your own piece.",
    "Sigue cada línea hasta que algo la corte. Allí puedes capturar una pieza rival, nunca una tuya.",
  ),
};

const shortPieces: Lesson = {
  id: "fundamentals-knight-king-pawn",
  module: "fundamentals",
  title: t("Knight, king and pawn", "Caballo, rey y peón"),
  objectives: [
    t(
      "Move the knight, the king and the pawn without mistakes.",
      "Mover el caballo, el rey y el peón sin errores.",
    ),
    t(
      "Remember that a pawn moves straight but captures diagonally.",
      "Recordar que el peón avanza recto pero captura en diagonal.",
    ),
  ],
  prerequisites: ["fundamentals-line-pieces"],
  concepts: ["piece-movement"],
  difficulty: 1,
  minutes: 10,
  intro: [
    t(
      "The knight goes two squares in one direction and one to the side, like an L. It is the only piece that jumps over others.",
      "El caballo avanza dos casillas en una dirección y una hacia el lado, como una L. Es la única pieza que salta sobre otras.",
    ),
    t(
      "The king moves one square in any direction. It may never step onto a square that an enemy piece attacks.",
      "El rey se mueve una casilla en cualquier dirección. Nunca puede pisar una casilla atacada por el rival.",
    ),
    t(
      "The pawn moves one square forward, or two from its starting square. It captures one square diagonally forward and never goes back.",
      "El peón avanza una casilla, o dos desde su casilla inicial. Captura una casilla en diagonal hacia adelante y nunca retrocede.",
    ),
  ],
  examples: [
    {
      id: "fundamentals-knight-king-pawn/example-1",
      fen: start,
      prompt: t(
        "Pawns meet in the centre and a knight joins.",
        "Los peones chocan en el centro y entra un caballo.",
      ),
      line: ["e4", "d5", "exd5", "Qxd5", "Nc3"],
      notes: [
        t(
          "From its starting square the pawn may go two squares.",
          "Desde su casilla inicial, el peón puede avanzar dos casillas.",
        ),
        t(
          "Black does the same. The pawns now touch diagonally.",
          "Las negras hacen lo mismo. Ahora los peones se tocan en diagonal.",
        ),
        t("The pawn captures diagonally: from e4 to d5.", "El peón captura en diagonal: de e4 a d5."),
        t("The queen takes the pawn down the d-file.", "La dama captura el peón bajando por la columna d."),
        t(
          "The knight jumps over its own pawns, lands on c3 and attacks the queen.",
          "El caballo salta sobre sus peones, cae en c3 y ataca la dama.",
        ),
      ],
      squares: ["d5", "c3"],
      explanation: t(
        "From c3 the knight reaches d5 with its L: two up and one to the right.",
        "Desde c3 el caballo alcanza d5 con su L: dos hacia arriba y una a la derecha.",
      ),
    },
  ],
  demonstration: {
    id: "fundamentals-knight-king-pawn/demo",
    fen: "4k3/8/8/8/8/8/4P3/4K3 w - - 0 1",
    prompt: t("Walk with the king in front of the pawn.", "Camina con el rey por delante del peón."),
    line: ["Kf2", "Kf7", "Kf3"],
    notes: [
      t("One diagonal step.", "Un paso en diagonal."),
      t("The other king also moves one square.", "El otro rey también se mueve una casilla."),
      t(
        "One step forward. The pawn waits on e2 and keeps its double step for later.",
        "Un paso al frente. El peón espera en e2 y guarda su doble paso para después.",
      ),
    ],
    explanation: t(
      "The king is slow but useful when few pieces remain. Two kings can never stand side by side.",
      "El rey es lento, pero útil cuando quedan pocas piezas. Los dos reyes nunca pueden quedar uno al lado del otro.",
    ),
  },
  exercises: [
    {
      id: "fundamentals-knight-king-pawn/knight-centre",
      stage: "guided",
      fen: "4k3/8/8/8/3N4/8/8/4K3 w - - 0 1",
      prompt: t("Touch every square the knight attacks.", "Toca todas las casillas que ataca el caballo."),
      idea: t(
        "Draw the L in every direction. In the centre there are eight.",
        "Dibuja la L en todas las direcciones. En el centro hay ocho.",
      ),
      squares: ["b3", "b5", "c2", "c6", "e2", "e6", "f3", "f5"],
      rule: { type: "attacks", from: "d4" },
      explanation: t(
        "The knight stands on a dark square and all eight squares are light. A knight changes colour on every move.",
        "El caballo está en casilla oscura y las ocho casillas son claras. El caballo cambia de color en cada jugada.",
      ),
    },
    {
      id: "fundamentals-knight-king-pawn/pawn-captures",
      stage: "guided",
      fen: "4k3/8/8/3ppn2/4P3/8/8/4K3 w - - 0 1",
      prompt: t(
        "Touch every square the white pawn can move to.",
        "Toca todas las casillas a las que puede ir el peón blanco.",
      ),
      idea: t(
        "Ask two questions: is the square in front free, and who stands on the diagonals?",
        "Hazte dos preguntas: ¿está libre la casilla de enfrente? ¿Quién está en las diagonales?",
      ),
      squares: ["d5", "f5"],
      rule: { type: "moves", from: "e4" },
      explanation: t(
        "The pawn on e5 blocks the way forward. On the diagonals it can capture the pawn on d5 or the knight on f5.",
        "El peón de e5 cierra el paso. En las diagonales puede capturar el peón de d5 o el caballo de f5.",
      ),
    },
    {
      id: "fundamentals-knight-king-pawn/knight-edge",
      stage: "independent",
      fen: "4k3/8/8/8/8/2p5/3P4/1N2K3 w - - 0 1",
      prompt: t(
        "Touch every square the knight can move to.",
        "Toca todas las casillas a las que puede ir el caballo.",
      ),
      idea: t(
        "It can jump over anything, but it cannot land on a friend.",
        "Puede saltar sobre cualquiera, pero no caer sobre una pieza propia.",
      ),
      squares: ["a3", "c3"],
      rule: { type: "moves", from: "b1" },
      explanation: t(
        "Near the edge the knight has only three L shapes. The white pawn occupies d2, so a3 and the capture on c3 remain.",
        "Cerca del borde el caballo solo tiene tres L. El peón blanco ocupa d2, así que quedan a3 y la captura en c3.",
      ),
    },
    {
      id: "fundamentals-knight-king-pawn/king-forbidden",
      stage: "independent",
      fen: "4k3/8/8/r7/4K3/8/8/8 w - - 0 1",
      prompt: t(
        "Touch every square the white king can move to.",
        "Toca todas las casillas a las que puede ir el rey blanco.",
      ),
      idea: t("One whole rank is controlled by the enemy rook.", "La torre rival controla una fila entera."),
      squares: ["d4", "f4", "d3", "e3", "f3"],
      rule: { type: "moves", from: "e4" },
      explanation: t(
        "The rook on a5 attacks d5, e5 and f5, so the king may not go there. The other five neighbours are safe.",
        "La torre de a5 ataca d5, e5 y f5, así que el rey no puede ir allí. Las otras cinco casillas vecinas son seguras.",
      ),
    },
    {
      id: "fundamentals-knight-king-pawn/knight-capture",
      stage: "assessment",
      fen: "r3k3/ppp2ppp/8/8/4b3/2N5/PPPP1PPP/R3K3 w - - 0 1",
      prompt: t("Which move wins a black piece?", "¿Qué jugada gana una pieza negra?"),
      idea: t(
        "Draw the knight's L shapes and look for something undefended.",
        "Dibuja las L del caballo y busca algo sin defensa.",
      ),
      solutions: ["Nxe4"],
      explanation: t(
        "The knight goes two squares right and one up and takes the bishop. No black piece can recapture on e4.",
        "El caballo va dos casillas a la derecha y una hacia arriba y captura el alfil. Ninguna pieza negra puede recapturar en e4.",
      ),
    },
    {
      id: "fundamentals-knight-king-pawn/blocked-double",
      stage: "assessment",
      fen: "4k3/8/8/8/4n3/8/PP2P3/4K3 w - - 0 1",
      prompt: t(
        "Touch every square the pawn on e2 can move to.",
        "Toca todas las casillas a las que puede ir el peón de e2.",
      ),
      idea: t("A pawn never captures straight ahead.", "El peón nunca captura hacia el frente."),
      squares: ["e3"],
      rule: { type: "moves", from: "e2" },
      explanation: t(
        "The knight on e4 occupies the second square, so the double step is not possible. The pawn cannot capture forward either.",
        "El caballo de e4 ocupa la segunda casilla, así que no hay doble paso. El peón tampoco puede capturar de frente.",
      ),
    },
    {
      id: "fundamentals-knight-king-pawn/second-pawn",
      stage: "transfer",
      fen: "rnbqkbnr/pppp1ppp/4p3/8/4P3/8/PPPP1PPP/RNBQKBNR w KQkq - 0 2",
      prompt: t(
        "Which pawn move places a second white pawn beside the one on e4?",
        "¿Qué jugada de peón pone un segundo peón blanco al lado del de e4?",
      ),
      idea: t(
        "Use the special right of a pawn that has not moved yet.",
        "Usa el derecho especial del peón que todavía no se ha movido.",
      ),
      solutions: ["d4"],
      unique: false,
      explanation: t(
        "The d-pawn is still on d2, so it may advance two squares. The pawns on d4 and e4 attack c5, d5, e5 and f5.",
        "El peón d sigue en d2, así que puede avanzar dos casillas. Los peones de d4 y e4 atacan c5, d5, e5 y f5.",
      ),
    },
  ],
  summary: t(
    "The knight jumps, the king avoids attacked squares and the pawn captures diagonally.",
    "El caballo salta, el rey evita las casillas atacadas y el peón captura en diagonal.",
  ),
};

export const boardLessons = [coordinates, linePieces, shortPieces];
