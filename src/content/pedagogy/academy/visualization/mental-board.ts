import { text as t } from "../../../../domain/pedagogy/contracts.ts";
import type { Lesson } from "../../../../domain/pedagogy/curriculum.ts";

const start = "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1";

const memory: Lesson = {
  id: "visualization-board-memory",
  module: "visualization",
  title: t("Remember a position", "Recordar una posición"),
  objectives: [
    t(
      "Memorize a position in groups instead of piece by piece.",
      "Memorizar una posición por grupos y no pieza por pieza.",
    ),
    t("Update the picture after each move.", "Actualizar la imagen después de cada jugada."),
  ],
  prerequisites: ["visualization-square-colours"],
  concepts: ["visual-memory", "board-vision"],
  difficulty: 1,
  minutes: 10,
  intro: [
    t(
      "Nobody remembers thirty separate pieces. Good players remember groups, such as a castled king with its three pawns.",
      "Nadie recuerda treinta piezas sueltas. Los buenos jugadores recuerdan grupos, como un rey enrocado con sus tres peones.",
    ),
    t(
      "Use a fixed order: kings first, then pawns, then the pieces of each side, and last the pieces that attack each other.",
      "Usa un orden fijo: primero los reyes, luego los peones, después las piezas de cada bando y al final las que se atacan entre sí.",
    ),
    t(
      "In the exercises, look at the board for ten seconds, look away and answer in your head. Only then look again.",
      "En los ejercicios, mira el tablero diez segundos, aparta la vista y responde en tu mente. Solo entonces vuelve a mirar.",
    ),
  ],
  examples: [
    {
      id: "visualization-board-memory/example-1",
      fen: "r1bq1rk1/ppp2ppp/2np1n2/2b1p3/2B1P3/2NP1N2/PPP2PPP/R1BQ1RK1 w - - 0 7",
      prompt: t(
        "All thirty-two units are here, but there are only a few groups.",
        "Están las treinta y dos piezas y peones, pero hay solo unos pocos grupos.",
      ),
      line: [],
      notes: [],
      squares: ["g1", "g8", "c4", "c5", "e4", "e5"],
      explanation: t(
        "Both kings are castled short with three pawns in front. The centre has pawns on e4 and e5, supported from d3 and d6. The knights stand on the c- and f-files and the bishops face each other from c4 and c5. The position is a mirror.",
        "Los dos reyes están enrocados en corto con tres peones delante. En el centro hay peones en e4 y e5, apoyados desde d3 y d6. Los caballos están en las columnas c y f, y los alfiles se miran desde c4 y c5. La posición es un espejo.",
      ),
    },
  ],
  demonstration: {
    id: "visualization-board-memory/demo",
    fen: "r1bq1rk1/ppp2ppp/2np1n2/2b1p3/2B1P3/2NP1N2/PPP2PPP/R1BQ1RK1 w - - 0 7",
    prompt: t(
      "The same position moves on. Update only what changes.",
      "La misma posición avanza. Actualiza solo lo que cambia.",
    ),
    line: ["Bg5", "h6", "Bh4"],
    notes: [
      t(
        "The bishop from c1 now looks at the knight on f6. Everything else stays the same.",
        "El alfil de c1 ahora mira el caballo de f6. Todo lo demás sigue igual.",
      ),
      t("One pawn of the black king's group has moved.", "Se movió un peón del grupo del rey negro."),
      t(
        "The bishop keeps the same line from further away.",
        "El alfil conserva la misma línea desde más lejos.",
      ),
    ],
    explanation: t(
      "You did not have to memorize the board again. Two small changes were enough.",
      "No hizo falta memorizar el tablero otra vez. Bastaron dos cambios pequeños.",
    ),
  },
  exercises: [
    {
      id: "visualization-board-memory/white-knights",
      stage: "guided",
      fen: "r2q1rk1/pp2bppp/2p1bn2/3p4/3N4/2N1P3/PP2BPPP/R2Q1RK1 w - - 0 12",
      prompt: t(
        "Look for ten seconds and look away. Where are the white knights? Touch them.",
        "Mira diez segundos y aparta la vista. ¿Dónde están los caballos blancos? Tócalos.",
      ),
      idea: t(
        "One is in the centre and the other one supports it from behind.",
        "Uno está en el centro y el otro lo acompaña desde atrás.",
      ),
      squares: ["d4", "c3"],
      rule: { type: "units", color: "w", piece: "n" },
      explanation: t(
        "One knight stands on d4, in front of the black pawn on d5. The other stands on c3 and attacks that pawn. Remember pieces by what they do.",
        "Un caballo está en d4, frente al peón negro de d5. El otro está en c3 y ataca ese peón. Recuerda las piezas por lo que hacen.",
      ),
    },
    {
      id: "visualization-board-memory/castled-sides",
      stage: "guided",
      fen: "2kr3r/ppp2ppp/2n1bn2/4p3/4P3/2N1BN2/PPP2PPP/R4RK1 w - - 0 11",
      prompt: t(
        "Look away. On which side did each king castle?",
        "Aparta la vista. ¿Hacia qué lado enrocó cada rey?",
      ),
      idea: t("Begin every position with the two kings.", "Empieza siempre por los dos reyes."),
      options: [
        { id: "a", text: t("Both on the king's side", "Los dos en el flanco de rey") },
        {
          id: "b",
          text: t(
            "White on the king's side, Black on the queen's side",
            "Las blancas en el flanco de rey, las negras en el de dama",
          ),
        },
        {
          id: "c",
          text: t(
            "White on the queen's side, Black on the king's side",
            "Las blancas en el flanco de dama, las negras en el de rey",
          ),
        },
      ],
      correct: "b",
      explanation: t(
        "The white king is on g1 with the rook on f1. The black king is on c8 with a rook on d8. Kings on opposite sides change the plans of both players.",
        "El rey blanco está en g1 con la torre en f1. El rey negro está en c8 con una torre en d8. Los reyes en flancos opuestos cambian los planes de los dos.",
      ),
    },
    {
      id: "visualization-board-memory/black-pawns",
      stage: "independent",
      fen: "2r2rk1/1b2bppp/p2ppn2/1p6/4P3/1BN1B3/PPP2PPP/R4RK1 b - - 0 14",
      prompt: t(
        "Look away and rebuild Black's pawns. Touch all of them.",
        "Aparta la vista y reconstruye los peones negros. Tócalos todos.",
      ),
      idea: t(
        "There are three groups: queen's side, centre and king.",
        "Hay tres grupos: flanco de dama, centro y rey.",
      ),
      squares: ["a6", "b5", "d6", "e6", "f7", "g7", "h7"],
      rule: { type: "units", color: "b", piece: "p" },
      explanation: t(
        "The groups are a6 and b5, then d6 and e6, then f7, g7 and h7. Two, two and three. The c-file is open for the rook on c8.",
        "Los grupos son a6 y b5, luego d6 y e6, y después f7, g7 y h7. Dos, dos y tres. La columna c está abierta para la torre de c8.",
      ),
    },
    {
      id: "visualization-board-memory/open-file",
      stage: "independent",
      fen: "r2r2k1/pp3ppp/2n1bn2/4p3/4P3/2N1BN2/PPP2PPP/R3R1K1 w - - 0 14",
      prompt: t(
        "Look away. Which file has no pawns at all?",
        "Aparta la vista. ¿Qué columna no tiene ningún peón?",
      ),
      idea: t(
        "Go through the pawns from left to right, both colours at once.",
        "Recorre los peones de izquierda a derecha, los dos colores a la vez.",
      ),
      options: [
        { id: "a", text: t("The c-file", "La columna c") },
        { id: "b", text: t("The d-file", "La columna d") },
        { id: "c", text: t("The e-file", "La columna e") },
      ],
      correct: "b",
      explanation: t(
        "The c-file still has the white pawn on c2, and the e-file has two pawns. Only the d-file is open, and the black rook on d8 already uses it.",
        "La columna c todavía tiene el peón blanco de c2, y la columna e tiene dos peones. Solo la columna d está abierta, y la torre negra de d8 ya la usa.",
      ),
    },
    {
      id: "visualization-board-memory/whole-army",
      stage: "assessment",
      fen: "6k1/1b3pp1/p6p/1p6/3N4/2P3P1/PP3P1P/4R1K1 b - - 0 28",
      prompt: t(
        "An endgame. Look away and touch every white piece and pawn, the king included.",
        "Un final. Aparta la vista y toca todas las piezas y peones blancos, incluido el rey.",
      ),
      idea: t("There are nine: three pieces and six pawns.", "Son nueve: tres piezas y seis peones."),
      squares: ["g1", "e1", "d4", "a2", "b2", "c3", "f2", "g3", "h2"],
      rule: { type: "units", color: "w" },
      explanation: t(
        "King g1, rook e1 and knight d4. On one side the pawns a2, b2 and c3, and on the other f2, g3 and h2. Two groups of three pawns.",
        "Rey g1, torre e1 y caballo d4. En un lado los peones a2, b2 y c3, y en el otro f2, g3 y h2. Dos grupos de tres peones.",
      ),
    },
    {
      id: "visualization-board-memory/spot-the-change",
      stage: "transfer",
      fen: "r2q1rk1/ppp2ppp/2np1n2/2b1p3/2B1P1b1/2NP1N1P/PPP2PP1/R1BQ1RK1 w - - 0 8",
      prompt: t(
        "Compare this board with the mirror position of the example. Two things changed. Which move uses them?",
        "Compara este tablero con la posición espejo del ejemplo. Cambiaron dos cosas. ¿Qué jugada las aprovecha?",
      ),
      idea: t(
        "Find the pawn and the bishop that are no longer in their places, and see how they touch.",
        "Busca el peón y el alfil que ya no están en su lugar, y mira cómo se tocan.",
      ),
      solutions: ["hxg4"],
      explanation: t(
        "The white pawn moved to h3 and the black bishop came to g4, where the pawn attacks it. White wins a bishop for a pawn after …Nxg4. A good memory notices changes at once.",
        "El peón blanco avanzó a h3 y el alfil negro llegó a g4, donde el peón lo ataca. Las blancas ganan un alfil por un peón tras …Nxg4. Una buena memoria nota los cambios enseguida.",
      ),
    },
  ],
  summary: t(
    "Kings, pawns, pieces, contacts. Then update only what moves.",
    "Reyes, peones, piezas, contactos. Después actualiza solo lo que se mueve.",
  ),
};

const missingPiece: Lesson = {
  id: "visualization-missing-piece",
  module: "visualization",
  title: t("The missing piece", "La pieza que falta"),
  objectives: [
    t(
      "Recognize known patterns even when one piece is absent.",
      "Reconocer patrones conocidos aunque falte una pieza.",
    ),
    t(
      "Say which piece on which square would complete the pattern.",
      "Decir qué pieza y en qué casilla completaría el patrón.",
    ),
  ],
  prerequisites: ["visualization-board-memory", "fundamentals-checkmate"],
  concepts: ["visual-memory", "board-vision"],
  difficulty: 2,
  minutes: 12,
  intro: [
    t(
      "Attacks are built from patterns: a queen beside the king with a protector, a rook on the last rank, a knight near a shut-in king.",
      "Los ataques se construyen con patrones: una dama junto al rey con una protectora, una torre en la última fila, un caballo cerca de un rey encerrado.",
    ),
    t(
      "When a pattern is almost complete, ask what is missing. The answer tells you where to send your next piece.",
      "Cuando un patrón está casi completo, pregúntate qué falta. La respuesta te dice adónde enviar la siguiente pieza.",
    ),
  ],
  examples: [
    {
      id: "visualization-missing-piece/example-1",
      fen: "r1bqkb1r/pppp1Qpp/2n2n2/4p3/4P3/8/PPPP1PPP/RNB1K1NR b KQkq - 0 4",
      prompt: t(
        "The queen has captured on f7. It is not mate. What is missing?",
        "La dama capturó en f7. No es mate. ¿Qué falta?",
      ),
      line: ["Kxf7"],
      notes: [
        t(
          "The king takes the queen because nobody protects her.",
          "El rey captura la dama porque nadie la protege.",
        ),
      ],
      squares: ["f7", "c4"],
      explanation: t(
        "White has no light-squared bishop on the board. With that bishop on c4 the capture would be illegal and the position would be mate.",
        "En el tablero no está el alfil blanco de casillas claras. Con ese alfil en c4 la captura sería ilegal y la posición sería mate.",
      ),
    },
  ],
  demonstration: {
    id: "visualization-missing-piece/demo",
    fen: start,
    prompt: t(
      "Build a position and then name every piece that has left home.",
      "Construye una posición y después nombra cada pieza que salió de casa.",
    ),
    line: ["d4", "d5", "c4", "e6", "Nc3", "Nf6", "Bg5"],
    notes: [
      t("A white pawn on d4.", "Un peón blanco en d4."),
      t("A black pawn on d5.", "Un peón negro en d5."),
      t("A second white pawn, on c4.", "Un segundo peón blanco, en c4."),
      t("A black pawn on e6 supports d5.", "Un peón negro en e6 apoya d5."),
      t("White: two pawns and one knight.", "Blancas: dos peones y un caballo."),
      t("Black: two pawns and one knight.", "Negras: dos peones y un caballo."),
      t(
        "White adds the bishop. If c1 is empty, you know where to look for it.",
        "Las blancas suman el alfil. Si c1 está vacía, sabes dónde buscarlo.",
      ),
    ],
    explanation: t(
      "Empty starting squares tell you which pieces are in play. It is the fastest way to check your mental picture.",
      "Las casillas iniciales vacías te dicen qué piezas están en juego. Es la forma más rápida de revisar tu imagen mental.",
    ),
  },
  exercises: [
    {
      id: "visualization-missing-piece/start-array",
      stage: "guided",
      fen: "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RN1QKBNR w KQkq - 0 1",
      prompt: t(
        "One piece is missing from the starting position. Which one?",
        "Falta una pieza en la posición inicial. ¿Cuál?",
      ),
      idea: t(
        "Compare the first rank with the last one, file by file.",
        "Compara la primera fila con la última, columna por columna.",
      ),
      options: [
        { id: "a", text: t("A white knight", "Un caballo blanco") },
        { id: "b", text: t("White's dark-squared bishop", "El alfil blanco de casillas oscuras") },
        { id: "c", text: t("White's light-squared bishop", "El alfil blanco de casillas claras") },
      ],
      correct: "b",
      explanation: t(
        "The square c1 is empty. It is a dark square, so the missing piece is the dark-squared bishop.",
        "La casilla c1 está vacía. Es oscura, así que falta el alfil de casillas oscuras.",
      ),
    },
    {
      id: "visualization-missing-piece/guard-the-rank",
      stage: "guided",
      fen: "6k1/5ppp/8/8/8/8/5PPP/3R2K1 b - - 0 1",
      prompt: t(
        "White threatens mate on d8. Which extra black piece would stop that mate?",
        "Las blancas amenazan mate en d8. ¿Qué pieza negra añadida evitaría ese mate?",
      ),
      idea: t(
        "The piece must capture on the arrival square or come between rook and king.",
        "La pieza debe capturar en la casilla de llegada o ponerse entre la torre y el rey.",
      ),
      options: [
        { id: "a", text: t("A bishop on e7", "Un alfil en e7") },
        { id: "b", text: t("A knight on e7", "Un caballo en e7") },
        { id: "c", text: t("A rook on b7", "Una torre en b7") },
      ],
      correct: "a",
      explanation: t(
        "The bishop on e7 attacks d8 and could also go to f8. The knight reaches neither d8, e8 nor f8. From b7 the rook only reaches the last rank on b8, behind the white rook.",
        "El alfil de e7 ataca d8 y además podría ir a f8. El caballo no llega a d8, e8 ni f8. Desde b7 la torre solo alcanza la última fila en b8, detrás de la torre blanca.",
      ),
    },
    {
      id: "visualization-missing-piece/protect-the-queen",
      stage: "independent",
      fen: "5rk1/5pQp/6p1/8/8/8/5PPP/6K1 b - - 0 1",
      prompt: t(
        "Which white unit would turn this check into mate?",
        "¿Qué pieza o peón blanco convertiría este jaque en mate?",
      ),
      idea: t(
        "The king has no free square, but it can capture the queen.",
        "El rey no tiene casillas libres, pero puede capturar la dama.",
      ),
      options: [
        { id: "a", text: t("A knight on f3", "Un caballo en f3") },
        { id: "b", text: t("A bishop on e3", "Un alfil en e3") },
        { id: "c", text: t("A pawn on f6", "Un peón en f6") },
      ],
      correct: "c",
      explanation: t(
        "A pawn on f6 protects g7. The bishop on e3 looks at h6 and the knight on f3 looks at g5, so neither protects the queen.",
        "Un peón en f6 protege g7. El alfil de e3 mira h6 y el caballo de f3 mira g5, así que ninguno protege la dama.",
      ),
    },
    {
      id: "visualization-missing-piece/shut-in-king",
      stage: "independent",
      fen: "7k/5Npp/8/8/8/8/8/6K1 b - - 0 1",
      prompt: t(
        "The knight gives check. Which black piece on g8 would make it mate?",
        "El caballo da jaque. ¿Qué pieza negra en g8 haría que fuera mate?",
      ),
      idea: t(
        "It must take the last free square from its king without being able to capture the knight.",
        "Debe quitarle a su rey la última casilla libre sin poder capturar el caballo.",
      ),
      options: [
        { id: "a", text: t("A rook", "Una torre") },
        { id: "b", text: t("A bishop", "Un alfil") },
        { id: "c", text: t("A queen", "Una dama") },
      ],
      correct: "a",
      explanation: t(
        "From g8 a rook does not reach f7. A bishop or a queen would capture the knight along the diagonal. A king mated by a knight between its own pieces is a smothered mate.",
        "Desde g8 una torre no llega a f7. Un alfil o una dama capturarían el caballo por la diagonal. Cuando un caballo da mate a un rey encerrado por sus piezas se llama mate de la coz.",
      ),
    },
    {
      id: "visualization-missing-piece/knight-and-partner",
      stage: "assessment",
      fen: "8/4N1pk/8/8/8/8/8/6K1 b - - 0 1",
      prompt: t(
        "The knight covers g8 and g6. Which white piece would give mate to the king on h7?",
        "El caballo cubre g8 y g6. ¿Qué pieza blanca le daría mate al rey de h7?",
      ),
      idea: t(
        "After the knight's work, only squares on the h-file remain.",
        "Después del trabajo del caballo solo quedan casillas de la columna h.",
      ),
      options: [
        { id: "a", text: t("A bishop on d3", "Un alfil en d3") },
        { id: "b", text: t("A rook on h1", "Una torre en h1") },
        { id: "c", text: t("A queen on e4", "Una dama en e4") },
      ],
      correct: "b",
      explanation: t(
        "A rook on h1 checks and covers h8 and h6, and the pawn on g7 blocks its own king. Against the bishop or the queen on the diagonal, the king steps to h8.",
        "Una torre en h1 da jaque y cubre h8 y h6, y el peón de g7 tapa a su propio rey. Contra el alfil o la dama en la diagonal, el rey va a h8.",
      ),
    },
    {
      id: "visualization-missing-piece/missing-defender",
      stage: "transfer",
      difficulty: 3,
      fen: "r4rk1/1p3p1p/2p2Pp1/p7/1q6/8/PP1Q1PPP/R5K1 w - - 0 1",
      prompt: t(
        "Black castled with the pawn on g6, but the bishop of g7 is gone. How does White use the hole?",
        "Las negras enrocaron con el peón en g6, pero ya no está el alfil de g7. ¿Cómo aprovechan el hueco las blancas?",
      ),
      idea: t(
        "The pawn on f6 is the protector. Only the queen is missing from the pattern.",
        "El peón de f6 es el protector. Al patrón solo le falta la dama.",
      ),
      solutions: ["Qh6"],
      line: ["Qh6", "Qxb2", "Qg7#"],
      explanation: t(
        "The queen leaves the attack of the black queen and threatens mate on g7. The rook on f8 shuts in its own king, and no black piece can defend g7 in time.",
        "La dama sale del ataque de la dama negra y amenaza mate en g7. La torre de f8 encierra a su propio rey, y ninguna pieza negra llega a defender g7.",
      ),
    },
  ],
  summary: t(
    "When a pattern is almost there, name the missing piece and its square.",
    "Cuando un patrón está casi listo, nombra la pieza que falta y su casilla.",
  ),
};

const blindfold: Lesson = {
  id: "visualization-blindfold-sequences",
  module: "visualization",
  title: t("Short sequences without moving the pieces", "Secuencias cortas sin mover las piezas"),
  objectives: [
    t("Follow three to five moves in your head.", "Seguir de tres a cinco jugadas en la mente."),
    t(
      "Answer questions about the position that results.",
      "Responder preguntas sobre la posición que resulta.",
    ),
  ],
  prerequisites: ["visualization-board-memory", "visualization-lines-that-open"],
  concepts: ["visual-memory", "board-vision"],
  difficulty: 3,
  minutes: 14,
  intro: [
    t(
      "Read one move, see it, and say what changed: the square that empties, the square that fills and any piece that disappears.",
      "Lee una jugada, imagínala y di qué cambió: la casilla que se vacía, la que se ocupa y la pieza que desaparece.",
    ),
    t(
      "Do not go on until the picture is clear. If it breaks, return to the board and start again.",
      "No sigas hasta que la imagen sea clara. Si se rompe, vuelve al tablero y empieza otra vez.",
    ),
    t(
      "Captures cause most mistakes. A captured piece no longer attacks, defends or blocks.",
      "Las capturas causan la mayoría de los errores. Una pieza capturada ya no ataca, no defiende ni tapa.",
    ),
  ],
  examples: [
    {
      id: "visualization-blindfold-sequences/example-1",
      fen: start,
      prompt: t("Follow a capture and a recapture.", "Sigue una captura y una recaptura."),
      line: ["e4", "e5", "Nf3", "Nc6", "Bb5", "a6", "Bxc6", "dxc6"],
      notes: [
        t("Pawn on e4.", "Peón en e4."),
        t("Pawn on e5.", "Peón en e5."),
        t("White knight on f3. It attacks e5.", "Caballo blanco en f3. Ataca e5."),
        t("Black knight on c6. It defends e5.", "Caballo negro en c6. Defiende e5."),
        t("White bishop on b5. It attacks the knight.", "Alfil blanco en b5. Ataca el caballo."),
        t("The pawn on a6 attacks the bishop.", "El peón de a6 ataca el alfil."),
        t(
          "The black knight disappears. The bishop is on c6 and checks nobody, because d7 is occupied.",
          "Desaparece el caballo negro. El alfil está en c6 y no da jaque, porque d7 está ocupada.",
        ),
        t(
          "The bishop disappears. The black pawn from d7 is now on c6, and the d-file is open for the queen.",
          "Desaparece el alfil. El peón negro de d7 está ahora en c6, y la columna d queda abierta para la dama.",
        ),
      ],
      squares: ["c6", "d7", "e5"],
      explanation: t(
        "At the end the pawn on e5 has lost its defender, the knight. But a new line has opened for the black queen. Both facts come from the captures.",
        "Al final, el peón de e5 perdió a su defensor, el caballo. Pero se abrió una línea nueva para la dama negra. Los dos hechos vienen de las capturas.",
      ),
    },
  ],
  demonstration: {
    id: "visualization-blindfold-sequences/demo",
    fen: start,
    prompt: t(
      "Say each move aloud before you play it, and name what it attacks.",
      "Di cada jugada en voz alta antes de hacerla y nombra lo que ataca.",
    ),
    line: ["e4", "e5", "Nf3", "Nc6", "Bc4", "Bc5", "c3", "Nf6", "d4", "exd4", "cxd4"],
    notes: [
      t("It attacks d5 and f5.", "Ataca d5 y f5."),
      t("It attacks d4 and f4.", "Ataca d4 y f4."),
      t("It attacks e5.", "Ataca e5."),
      t("It defends e5 and looks at d4.", "Defiende e5 y mira d4."),
      t("It looks at f7.", "Mira f7."),
      t("It looks at f2.", "Mira f2."),
      t("It prepares the advance of the d-pawn.", "Prepara el avance del peón d."),
      t("It attacks e4.", "Ataca e4."),
      t("It attacks the bishop on c5 and the pawn on e5.", "Ataca el alfil de c5 y el peón de e5."),
      t("The white pawn on d4 disappears.", "Desaparece el peón blanco de d4."),
      t(
        "White recaptures and the bishop on c5 is attacked again.",
        "Las blancas recapturan y el alfil de c5 vuelve a estar atacado.",
      ),
    ],
    explanation: t(
      "If you can say what each piece attacks, you really see the board.",
      "Si puedes decir qué ataca cada pieza, de verdad estás viendo el tablero.",
    ),
  },
  exercises: [
    {
      id: "visualization-blindfold-sequences/who-is-on-d4",
      stage: "guided",
      fen: start,
      prompt: t(
        "Follow in your head: 1.e4 c5 2.Nf3 d6 3.d4 cxd4 4.Nxd4. What stands on d4?",
        "Sigue en tu mente: 1.e4 c5 2.Nf3 d6 3.d4 cxd4 4.Nxd4. ¿Qué hay en d4?",
      ),
      idea: t(
        "Three different units visit that square. Keep the last one.",
        "Tres unidades distintas pasan por esa casilla. Quédate con la última.",
      ),
      options: [
        { id: "a", text: t("A white pawn", "Un peón blanco") },
        { id: "b", text: t("A black pawn", "Un peón negro") },
        { id: "c", text: t("A white knight", "Un caballo blanco") },
      ],
      correct: "c",
      explanation: t(
        "The white pawn arrives, the black pawn captures it, and the knight from f3 captures that pawn. White now has no d-pawn and Black has no c-pawn.",
        "Llega el peón blanco, el peón negro lo captura y el caballo de f3 captura ese peón. Las blancas ya no tienen peón d y las negras no tienen peón c.",
      ),
    },
    {
      id: "visualization-blindfold-sequences/can-recapture",
      stage: "guided",
      fen: start,
      prompt: t(
        "Follow in your head: 1.d4 d5 2.c4 dxc4. Can the bishop on f1 capture the pawn on c4 now?",
        "Sigue en tu mente: 1.d4 d5 2.c4 dxc4. ¿Puede el alfil de f1 capturar ahora el peón de c4?",
      ),
      idea: t(
        "Travel along its diagonal and see which white unit has not moved.",
        "Recorre su diagonal y mira qué unidad blanca no se ha movido.",
      ),
      options: [
        { id: "a", text: t("Yes", "Sí") },
        { id: "b", text: t("No, a white pawn blocks the way", "No, un peón blanco le cierra el paso") },
        { id: "c", text: t("No, the bishop is on the wrong colour", "No, el alfil es del otro color") },
      ],
      correct: "b",
      explanation: t(
        "The pawn is still on e2, right on the diagonal from f1 to c4. After e3 or e4 the bishop would see c4.",
        "El peón sigue en e2, justo en la diagonal de f1 a c4. Tras e3 o e4 el alfil vería c4.",
      ),
    },
    {
      id: "visualization-blindfold-sequences/knight-arrives",
      stage: "independent",
      fen: "6k1/5ppp/8/8/8/2N5/5PPP/6K1 w - - 0 1",
      prompt: t(
        "White plays Ne4, Black plays …h6, White plays Nd6. Which black pawn does the knight attack at the end?",
        "Las blancas juegan Ne4, las negras …h6 y las blancas Nd6. ¿Qué peón negro ataca el caballo al final?",
      ),
      idea: t(
        "Remember that one of the pawns has moved. Then draw the L shapes from the last square.",
        "Recuerda que uno de los peones se movió. Después dibuja las L desde la última casilla.",
      ),
      options: [
        { id: "a", text: t("The pawn on f7", "El peón de f7") },
        { id: "b", text: t("The pawn on g7", "El peón de g7") },
        { id: "c", text: t("The pawn on h6", "El peón de h6") },
      ],
      correct: "a",
      explanation: t(
        "From d6 the knight reaches f7, two squares right and one up. It also reaches f5, but not g7 or h6.",
        "Desde d6 el caballo llega a f7, dos casillas a la derecha y una hacia arriba. También llega a f5, pero no a g7 ni a h6.",
      ),
    },
    {
      id: "visualization-blindfold-sequences/count-knights",
      stage: "independent",
      fen: "rnbqkbnr/pppp1ppp/8/4p3/4P3/8/PPPP1PPP/RNBQKBNR w KQkq - 0 2",
      prompt: t(
        "Follow in your head: 2.Nf3 Nc6 3.d4 exd4 4.Nxd4 Nxd4 5.Qxd4. How many knights are left?",
        "Sigue en tu mente: 2.Nf3 Nc6 3.d4 exd4 4.Nxd4 Nxd4 5.Qxd4. ¿Cuántos caballos quedan?",
      ),
      idea: t(
        "Follow each capture on d4 and say aloud what disappears.",
        "Sigue cada captura en d4 y di en voz alta qué desaparece.",
      ),
      options: [
        { id: "a", text: t("One for each side", "Uno para cada bando") },
        { id: "b", text: t("Two for White and one for Black", "Dos blancos y uno negro") },
        { id: "c", text: t("One for White and two for Black", "Uno blanco y dos negros") },
      ],
      correct: "a",
      explanation: t(
        "The knights from g1 and b8 were exchanged on d4. The ones on b1 and g8 have not moved. The white queen now stands in the centre.",
        "Los caballos de g1 y b8 se cambiaron en d4. Los de b1 y g8 no se han movido. La dama blanca está ahora en el centro.",
      ),
    },
    {
      id: "visualization-blindfold-sequences/hidden-line",
      stage: "independent",
      fen: "rnbqkb1r/pppppppp/5n2/8/3P4/8/PPP1PPPP/RNBQKBNR w KQkq - 1 2",
      prompt: t(
        "Follow in your head: 2.c4 g6 3.Nc3 Bg7 4.e4 d6. If the knight on f6 moves away, which white unit does the bishop on g7 attack?",
        "Sigue en tu mente: 2.c4 g6 3.Nc3 Bg7 4.e4 d6. Si el caballo de f6 se va, ¿qué unidad blanca ataca el alfil de g7?",
      ),
      idea: t(
        "Walk down the long diagonal and stop at the first white unit.",
        "Baja por la diagonal larga y detente en la primera unidad blanca.",
      ),
      options: [
        { id: "a", text: t("The knight on c3", "El caballo de c3") },
        { id: "b", text: t("The pawn on d4", "El peón de d4") },
        { id: "c", text: t("The pawn on e4", "El peón de e4") },
      ],
      correct: "b",
      explanation: t(
        "The diagonal goes g7, f6, e5, d4. With f6 and e5 empty, the first unit is the pawn on d4. The knight on c3 is hidden behind it.",
        "La diagonal pasa por g7, f6, e5 y d4. Con f6 y e5 vacías, la primera unidad es el peón de d4. El caballo de c3 queda escondido detrás.",
      ),
    },
    {
      id: "visualization-blindfold-sequences/three-rook-checks",
      stage: "assessment",
      fen: "3r2k1/1p3p1p/1b2pQpP/1P2P3/p3P3/P1p1n3/2Pr2P1/B1KB3R b - - 1 29",
      prompt: t(
        "See the whole line before you move. How does Black mate in two?",
        "Mira toda la línea antes de mover. ¿Cómo dan mate en dos las negras?",
      ),
      idea: t(
        "After an exchange on the first rank, which black piece can still arrive there?",
        "Después de un cambio en la primera fila, ¿qué pieza negra puede llegar todavía hasta allí?",
      ),
      solutions: ["Rxd1+"],
      line: ["Rxd1+", "Rxd1", "Rxd1#"],
      source: "lichess:3U9ML",
      explanation: t(
        "The rook takes the bishop with check, White recaptures, and the rook from d8 arrives through the open file. The knight on e3 protects it, and the pawn on c3 covers b2 and d2.",
        "La torre captura el alfil con jaque, las blancas recapturan y la torre de d8 llega por la columna abierta. El caballo de e3 la protege, y el peón de c3 cubre b2 y d2.",
      ),
    },
    {
      id: "visualization-blindfold-sequences/race-in-your-head",
      stage: "transfer",
      fen: "8/8/4p3/PK6/5p1p/8/1P4kP/8 w - - 1 43",
      prompt: t(
        "A pawn race. Count both sides in your head first. What does White play?",
        "Una carrera de peones. Cuenta primero los dos bandos en tu mente. ¿Qué juegan las blancas?",
      ),
      idea: t(
        "How many moves does your most advanced pawn need? And the black f-pawn?",
        "¿Cuántas jugadas necesita tu peón más avanzado? ¿Y el peón f negro?",
      ),
      solutions: ["a6"],
      line: ["a6", "Kg1", "a7", "f3", "a8=Q"],
      source: "lichess:J8s4m",
      explanation: t(
        "Each pawn needs three moves, but White moves first. So the white queen arrives sooner. The new queen on a8 looks down the long diagonal at f3.",
        "Cada peón necesita tres jugadas, pero mueven primero las blancas. Por eso la dama blanca llega antes. La dama nueva en a8 mira por la diagonal larga hasta f3.",
      ),
    },
  ],
  summary: t(
    "One move at a time: what left, what arrived, what disappeared.",
    "Una jugada a la vez: qué se fue, qué llegó y qué desapareció.",
  ),
};

const mental: Lesson = {
  id: "visualization-mental-calculation",
  module: "visualization",
  title: t("Calculate with the board in your head", "Calcular con el tablero en la mente"),
  objectives: [
    t("Follow forced lines of three to five moves.", "Seguir líneas forzadas de tres a cinco jugadas."),
    t(
      "Count the material at the end of the line before starting it.",
      "Contar el material al final de la línea antes de empezarla.",
    ),
  ],
  prerequisites: ["visualization-blindfold-sequences", "fundamentals-piece-values"],
  concepts: ["visual-memory", "calculation-trees"],
  difficulty: 4,
  minutes: 16,
  intro: [
    t(
      "A forced line is one where the opponent has one answer, or very few. Those are the lines to follow in your head.",
      "Una línea forzada es aquella en la que el rival tiene una respuesta, o muy pocas. Esas son las líneas para seguir en la mente.",
    ),
    t(
      "Keep a running count. Add what you capture and subtract what you lose, move by move.",
      "Lleva la cuenta. Suma lo que capturas y resta lo que pierdes, jugada por jugada.",
    ),
    t(
      "At the end of the line look once more: is any king in check, is any piece loose, and who moves?",
      "Al final de la línea mira una vez más: ¿hay algún rey en jaque?, ¿hay alguna pieza suelta?, ¿a quién le toca?",
    ),
  ],
  examples: [
    {
      id: "visualization-mental-calculation/example-1",
      fen: "rn3rk1/ppp2ppp/2b1pq2/8/8/2PP1NP1/PP1Q1PBP/R3K2R b KQ - 4 11",
      prompt: t("Three captures on f3. Count them.", "Tres capturas en f3. Cuéntalas."),
      line: ["Bxf3", "Bxf3", "Qxf3"],
      notes: [
        t("Black wins a knight: plus 3.", "Las negras ganan un caballo: más 3."),
        t("White takes the bishop: back to zero.", "Las blancas capturan el alfil: vuelve a cero."),
        t(
          "The queen takes the second piece: plus 3. No white piece can take her on f3.",
          "La dama captura la segunda pieza: más 3. Ninguna pieza blanca puede capturarla en f3.",
        ),
      ],
      squares: ["f3", "f6", "c6", "g2"],
      explanation: t(
        "Black has two attackers on f3 and White only one defender, the bishop on g2. Black ends one piece ahead, and the queen also attacks the rook on h1.",
        "Las negras tienen dos atacantes en f3 y las blancas un solo defensor, el alfil de g2. Las negras terminan con una pieza de más, y la dama además ataca la torre de h1.",
      ),
      source: "lichess:vu2I7",
    },
  ],
  demonstration: {
    id: "visualization-mental-calculation/demo",
    fen: "3r4/pp3k1p/6p1/1r2Rp2/8/2B2b2/PP5P/3R2K1 w - - 0 24",
    prompt: t(
      "Many pieces attack each other. Follow the captures one by one.",
      "Muchas piezas se atacan entre sí. Sigue las capturas una por una.",
    ),
    line: ["Rxd8", "Rxe5", "Bxe5"],
    notes: [
      t(
        "White takes a rook: plus 5. The rook on d1 also leaves the attack of the bishop on f3.",
        "Las blancas capturan una torre: más 5. La torre de d1 además sale del ataque del alfil de f3.",
      ),
      t("Black takes a rook too: back to zero.", "Las negras también capturan una torre: vuelve a cero."),
      t(
        "The bishop on c3 was waiting. White is a whole rook ahead.",
        "El alfil de c3 estaba esperando. Las blancas quedan con una torre entera de más.",
      ),
    ],
    explanation: t(
      "The last capture decides. White saw from the start that the bishop defended e5.",
      "La última captura decide. Las blancas vieron desde el principio que el alfil defendía e5.",
    ),
    source: "lichess:RIgbc",
  },
  exercises: [
    {
      id: "visualization-mental-calculation/count-the-end",
      stage: "guided",
      fen: "1k1r4/2pq3p/1p6/np4p1/4Q3/6N1/P4PPP/R1Rr2K1 w - - 5 30",
      prompt: t(
        "Follow in your head: Rxd1 Qxd1+ Rxd1 Rxd1+ Nf1. Which pieces are left besides kings and pawns?",
        "Sigue en tu mente: Rxd1 Qxd1+ Rxd1 Rxd1+ Nf1. ¿Qué piezas quedan además de reyes y peones?",
      ),
      idea: t(
        "Cross out each captured piece. There are four captures, all on the same square.",
        "Tacha cada pieza capturada. Hay cuatro capturas, todas en la misma casilla.",
      ),
      options: [
        {
          id: "a",
          text: t("Queen and knight against rook and knight", "Dama y caballo contra torre y caballo"),
        },
        {
          id: "b",
          text: t("Queen and knight against queen and knight", "Dama y caballo contra dama y caballo"),
        },
        {
          id: "c",
          text: t("Rook and knight against rook and knight", "Torre y caballo contra torre y caballo"),
        },
      ],
      correct: "a",
      explanation: t(
        "White loses both rooks. Black loses a rook and the queen. White keeps the queen on e4 and the knight, which closes the first rank on f1.",
        "Las blancas pierden las dos torres. Las negras pierden una torre y la dama. Las blancas conservan la dama de e4 y el caballo, que cierra la primera fila en f1.",
      ),
    },
    {
      id: "visualization-mental-calculation/last-line",
      stage: "guided",
      fen: "5r2/p2R1pkp/6p1/5q2/3n1N2/6Q1/P5PP/1R5K b - - 0 27",
      prompt: t(
        "Which capture starts a forced mate for Black?",
        "¿Qué captura inicia un mate forzado para las negras?",
      ),
      idea: t(
        "Look at the first rank. Who defends it, and what can be put in between?",
        "Mira la primera fila. ¿Quién la defiende y qué se puede poner en el medio?",
      ),
      solutions: ["Qxb1+"],
      line: ["Qxb1+", "Qe1", "Qxe1#"],
      source: "lichess:22Ji8",
      explanation: t(
        "The queen takes the rook along the diagonal with check. White can only put the queen on e1, and she falls with mate. The pawns on g2 and h2 shut in their king.",
        "La dama captura la torre por la diagonal con jaque. Las blancas solo pueden poner la dama en e1, y cae con mate. Los peones de g2 y h2 encierran a su rey.",
      ),
    },
    {
      id: "visualization-mental-calculation/king-and-rook-line",
      stage: "independent",
      fen: "2r2rk1/5pPp/ppp1p1b1/2p5/6P1/3PBq1P/PPPQ1P2/R3K2R b KQ - 0 17",
      prompt: t(
        "Black calculates a line that wins both rooks. What is the first move?",
        "Las negras calculan una línea que gana las dos torres. ¿Cuál es la primera jugada?",
      ),
      idea: t(
        "On the first rank the king stands between two rooks.",
        "En la primera fila el rey está entre dos torres.",
      ),
      solutions: ["Qxh1+"],
      line: ["Qxh1+", "Ke2", "Qxa1"],
      source: "lichess:M9ESq",
      explanation: t(
        "The queen takes on h1 with check. The only legal move is Ke2, which uncovers the first rank. Then she takes the rook on a1, and White cannot recapture.",
        "La dama captura en h1 con jaque. La única jugada legal es Ke2, que destapa la primera fila. Entonces captura la torre de a1, y las blancas no pueden recapturar.",
      ),
    },
    {
      id: "visualization-mental-calculation/two-sacrifices",
      stage: "independent",
      fen: "r4r1k/pp4pp/3Q1q2/2p5/8/8/PPP2PPP/R1BR2K1 b - - 0 17",
      prompt: t(
        "White attacks the black queen. Calculate three black moves. How does the line begin?",
        "Las blancas atacan la dama negra. Calcula tres jugadas negras. ¿Cómo empieza la línea?",
      ),
      idea: t(
        "The rook on f8 stands behind the queen. Think about which piece arrives last on the first rank.",
        "La torre de f8 está detrás de la dama. Piensa qué pieza llega al final a la primera fila.",
      ),
      solutions: ["Qxf2+"],
      line: ["Qxf2+", "Kh1", "Qf1+", "Rxf1", "Rxf1#"],
      source: "lichess:eHVM9",
      explanation: t(
        "After the capture on f2 the king must go to the corner. The queen gives herself up on f1, the rook recaptures, and the black rook mates on the same square.",
        "Tras la captura en f2 el rey debe ir a la esquina. La dama se entrega en f1, la torre recaptura y la torre negra da mate en la misma casilla.",
      ),
    },
    {
      id: "visualization-mental-calculation/corner-line",
      stage: "assessment",
      fen: "k2r2q1/pp6/2p3p1/2P1QpP1/3rp3/R3R3/PP4PP/6K1 w - - 0 33",
      prompt: t(
        "White has a mate in three. See the end before you play. Which move starts it?",
        "Las blancas tienen mate en tres. Mira el final antes de jugar. ¿Qué jugada lo inicia?",
      ),
      idea: t(
        "The queen already takes b8 away. Open the file in front of the black king.",
        "La dama ya le quita b8. Abre la columna que está delante del rey negro.",
      ),
      solutions: ["Rxa7+"],
      line: ["Rxa7+", "Kxa7", "Ra3+", "Ra4", "Rxa4#"],
      source: "lichess:0juGi",
      explanation: t(
        "The king must take the rook, and then the other rook arrives on a3. Black can only block with the rook on a4. The queen covers b8 and the pawn on c5 covers b6, so the capture is mate.",
        "El rey debe capturar la torre, y entonces la otra torre llega a a3. Las negras solo pueden tapar con la torre en a4. La dama cubre b8 y el peón de c5 cubre b6, así que la captura es mate.",
      ),
    },
    {
      id: "visualization-mental-calculation/dangerous-pawn",
      stage: "transfer",
      fen: "8/RPk2p2/2P1p3/1n4pp/8/5P2/5KP1/8 b - - 0 50",
      prompt: t(
        "White is about to promote. Black can take a rook, but is it safe? Calculate and choose.",
        "Las blancas están por coronar. Las negras pueden capturar una torre, pero ¿es seguro? Calcula y elige.",
      ),
      idea: t(
        "After your capture the pawn promotes. Who can take the new queen?",
        "Después de tu captura, el peón corona. ¿Quién puede capturar la dama nueva?",
      ),
      solutions: ["Nxa7"],
      line: ["Nxa7", "b8=Q+", "Kxb8"],
      source: "lichess:3rmL1",
      explanation: t(
        "The knight takes the rook. The pawn promotes with check, but the king on c7 captures the new queen. The pawn on c6 is also attacked by the knight, so Black keeps a whole piece.",
        "El caballo captura la torre. El peón corona con jaque, pero el rey de c7 captura la dama nueva. El caballo también ataca el peón de c6, así que las negras conservan una pieza entera.",
      ),
    },
  ],
  summary: t(
    "Follow forced moves, keep the count and check the last position before the first move.",
    "Sigue las jugadas forzadas, lleva la cuenta y revisa la última posición antes de la primera jugada.",
  ),
};

export const mentalBoardLessons = [memory, missingPiece, blindfold, mental];
