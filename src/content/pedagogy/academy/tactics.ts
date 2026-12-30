import type { AcademyModule, Lesson } from "../../../domain/pedagogy/curriculum.ts";

// Text pairs are always { en, es }. SAN keeps English piece letters in both.
// Positions with source "lichess:<id>" come from the CC0 Lichess puzzle database.

const forkLesson: Lesson = {
  id: "tactics-fork",
  module: "tactics",
  title: { en: "The fork", es: "La horquilla" },
  objectives: [
    {
      en: "Find one move that attacks two targets when only one can be saved.",
      es: "Encontrar una jugada que ataque dos objetivos cuando solo se puede salvar uno.",
    },
    {
      en: "Prefer forks that begin with check.",
      es: "Dar prioridad a las horquillas que empiezan con jaque.",
    },
  ],
  prerequisites: ["fundamentals-piece-values"],
  concepts: ["fork"],
  difficulty: 2,
  minutes: 14,
  intro: [
    {
      en: "A fork is one piece attacking two enemy pieces at the same time. Your opponent has a single move to answer, so one of them is lost.",
      es: "Una horquilla es una sola pieza que ataca dos piezas rivales a la vez. Tu rival solo tiene una jugada para responder, así que pierde una de las dos.",
    },
    {
      en: "If one of the targets is the king, the fork is even stronger: the check must be answered first.",
      es: "Si uno de los objetivos es el rey, la horquilla es todavía más fuerte, porque primero hay que responder al jaque.",
    },
    {
      en: "Before you play it, check two things. Can the forking piece be captured? Is the second target really worth taking?",
      es: "Antes de jugarla, revisa dos cosas. ¿Pueden capturar la pieza que hace la horquilla? ¿Vale la pena tomar el segundo objetivo?",
    },
  ],
  examples: [
    {
      id: "tactics-fork/example-royal-fork",
      fen: "4q3/6pk/4p2p/3p4/3Pn1Q1/8/7P/6RK b - - 7 46",
      prompt: { en: "Black's knight on e4 can jump to f2.", es: "El caballo negro de e4 puede saltar a f2." },
      line: ["Nf2+", "Kg2", "Nxg4"],
      notes: [
        {
          en: "The knight checks the king on h1 and attacks the queen on g4.",
          es: "El caballo da jaque al rey de h1 y ataca la dama de g4.",
        },
        {
          en: "No white piece can capture on f2 in one move, so the king has to step away.",
          es: "Ninguna pieza blanca puede capturar en f2, así que el rey tiene que apartarse.",
        },
        { en: "The queen falls.", es: "La dama cae." },
      ],
      explanation: {
        en: "The fork works because the king must be answered first. When White finishes dealing with the check, it is Black's turn to take the queen.",
        es: "La horquilla funciona porque el jaque se atiende primero. Cuando las blancas terminan de resolverlo, les toca a las negras tomar la dama.",
      },
      source: "lichess:ouwSF",
    },
  ],
  demonstration: {
    id: "tactics-fork/demo",
    fen: "8/8/p7/Qpk1K3/1n6/8/1P6/8 b - - 9 59",
    prompt: {
      en: "Black has a knight against a queen. Follow how the knight wins her.",
      es: "Las negras tienen un caballo contra una dama. Sigue cómo el caballo la gana.",
    },
    line: ["Nc6+", "Kf6", "Nxa5"],
    notes: [
      {
        en: "Check to the king on e5, and the queen on a5 is attacked too. The king on c5 protects the knight.",
        es: "Jaque al rey de e5 y ataque a la dama de a5. El rey de c5 protege el caballo.",
      },
      { en: "Every legal move is a king move.", es: "Todas las jugadas legales son de rey." },
      {
        en: "Black takes the queen and keeps two pawns against one.",
        es: "Las negras toman la dama y quedan con dos peones contra uno.",
      },
    ],
    explanation: {
      en: "A knight can attack a queen without being attacked back. That is why knights are such good forking pieces.",
      es: "Un caballo puede atacar a una dama sin que ella lo ataque a él. Por eso es tan bueno para las horquillas.",
    },
    source: "lichess:XU3j6",
  },
  exercises: [
    {
      id: "tactics-fork/g-queen-and-king",
      stage: "guided",
      fen: "1r1rn1k1/pp3p1p/2q3p1/3N4/1PP3P1/P2P1Q1P/5P2/b2R2K1 w - - 0 22",
      prompt: {
        en: "White can recapture on a1, but there is something better. Which knight move hits king and queen at once?",
        es: "Las blancas pueden recapturar en a1, pero hay algo mejor. ¿Qué jugada de caballo ataca a la vez al rey y a la dama?",
      },
      idea: {
        en: "The king is on g8 and the queen is on c6. Look for a square a knight's jump away from both.",
        es: "El rey está en g8 y la dama en c6. Busca una casilla que esté a un salto de caballo de ambos.",
      },
      explanation: {
        en: "Ne7+ checks the king and attacks the queen on c6. The king moves and White takes the queen. Taking the bishop on a1 first would give Black time to capture the knight.",
        es: "Ne7+ da jaque al rey y ataca la dama de c6. El rey se mueve y las blancas toman la dama. Capturar primero el alfil de a1 le daría tiempo a las negras para tomar el caballo.",
      },
      solutions: ["Ne7+"],
      line: ["Ne7+", "Kg7", "Nxc6"],
      source: "lichess:9b008",
    },
    {
      id: "tactics-fork/i-loose-bishop",
      stage: "independent",
      fen: "8/5pb1/2p3p1/1p1k4/p4P1P/2PN2K1/bPB5/8 w - - 0 37",
      prompt: {
        en: "White to play. Can you win Black's bishop by force?",
        es: "Juegan las blancas. ¿Puedes ganar por la fuerza el alfil negro?",
      },
      idea: {
        en: "Black's bishop has no protection and Black's king is close by. One jump can bother both.",
        es: "El alfil negro no tiene defensa y el rey negro está cerca. Un solo salto puede molestar a los dos.",
      },
      explanation: {
        en: "Nb4+ checks the king on d5 and attacks the bishop on a2. The pawn on c3 protects the knight. After the king moves, Nxa2 wins a piece.",
        es: "Nb4+ da jaque al rey de d5 y ataca el alfil de a2. El peón de c3 protege el caballo. Cuando el rey se mueve, Nxa2 gana una pieza.",
      },
      solutions: ["Nb4+"],
      line: ["Nb4+", "Kc4", "Nxa2"],
      source: "lichess:OXkXe",
    },
    {
      id: "tactics-fork/i-rook-fork",
      stage: "independent",
      fen: "6k1/pp6/3r4/4R3/6bP/2P5/PP6/2K5 w - - 0 31",
      prompt: {
        en: "Black has just captured on g4. How does White win the bishop back?",
        es: "Las negras acaban de capturar en g4. ¿Cómo recuperan las blancas ese alfil?",
      },
      idea: {
        en: "Rooks can fork too. Which file do the king and the bishop share?",
        es: "Las torres también hacen horquillas. ¿Qué columna comparten el rey y el alfil?",
      },
      explanation: {
        en: "Rg5+ checks the king along the g-file and attacks the bishop on g4 in the other direction. The pawn on h4 protects the rook. If Black blocks with the rook on g6, White simply takes it.",
        es: "Rg5+ da jaque por la columna g y ataca el alfil de g4 en la otra dirección. El peón de h4 protege la torre. Si las negras tapan con la torre en g6, las blancas la capturan.",
      },
      solutions: ["Rg5+"],
      line: ["Rg5+", "Kf8", "Rxg4"],
      source: "lichess:d2p3K",
    },
    {
      id: "tactics-fork/i-same-rank",
      stage: "independent",
      fen: "2r5/8/4kpp1/R7/4nP2/1K1N2P1/P6P/8 b - - 4 40",
      prompt: {
        en: "Black to play. Which check also attacks an undefended piece?",
        es: "Juegan las negras. ¿Qué jaque ataca además una pieza sin defensa?",
      },
      idea: {
        en: "The white king and knight stand on the same rank. Your rook needs a safe square on that rank.",
        es: "El rey y el caballo blancos están en la misma fila. Tu torre necesita una casilla segura en esa fila.",
      },
      explanation: {
        en: "Rc3+ attacks the king on b3 and the knight on d3. The king cannot take the rook because the knight on e4 protects it. Then Rxd3 wins the knight.",
        es: "Rc3+ ataca al rey de b3 y al caballo de d3. El rey no puede tomar la torre porque el caballo de e4 la protege. Después, Rxd3 gana el caballo.",
      },
      solutions: ["Rc3+"],
      line: ["Rc3+", "Kb4", "Rxd3"],
      source: "lichess:6qIG8",
    },
    {
      id: "tactics-fork/a-fork-first",
      stage: "assessment",
      fen: "6kB/7p/p3rpp1/8/P2R4/2n3P1/5P1P/5RK1 b - - 0 35",
      prompt: {
        en: "The white bishop on h8 can be captured. Is there something even better for Black?",
        es: "El alfil blanco de h8 se puede capturar. ¿Hay algo todavía mejor para las negras?",
      },
      idea: {
        en: "Do not rush to capture. First look at every check your knight can give.",
        es: "No te apures a capturar. Primero revisa todos los jaques que puede dar tu caballo.",
      },
      explanation: {
        en: "Ne2+ forks the king and the rook on d4, and the rook on e6 protects the knight. Black takes the rook. When White's bishop captures on f6, the rook on e6 captures it. Kxh8 at once would let White's rook escape.",
        es: "Ne2+ ataca al rey y a la torre de d4, y la torre de e6 protege el caballo. Las negras toman la torre. Cuando el alfil blanco captura en f6, la torre de e6 lo captura. Kxh8 de inmediato dejaría escapar la torre blanca.",
      },
      solutions: ["Ne2+"],
      line: ["Ne2+", "Kg2", "Nxd4", "Bxf6", "Rxf6"],
      source: "lichess:HvJjY",
    },
    {
      id: "tactics-fork/t-pawn-ending",
      stage: "transfer",
      fen: "8/8/8/7k/p5p1/P5Q1/3n3K/8 b - - 5 51",
      prompt: {
        en: "Black faces a queen in an ending. How can Black reach a pawn ending with an extra pawn?",
        es: "Las negras se enfrentan a una dama en un final. ¿Cómo llegan a un final de peones con un peón de más?",
      },
      idea: {
        en: "It is fine to lose the knight afterwards if it takes the queen with it.",
        es: "No importa perder el caballo después si se lleva a la dama.",
      },
      explanation: {
        en: "Nf1+ forks the king on h2 and the queen on g3. After Kg2 Nxg3 Kxg3 Kg5 the queen is gone, and Black has pawns on a4 and g4 against one white pawn.",
        es: "Nf1+ ataca al rey de h2 y a la dama de g3. Tras Kg2 Nxg3 Kxg3 Kg5 la dama desapareció y las negras tienen peones en a4 y g4 contra un solo peón blanco.",
      },
      solutions: ["Nf1+"],
      line: ["Nf1+", "Kg2", "Nxg3", "Kxg3", "Kg5"],
      source: "lichess:40vI5",
    },
  ],
  summary: {
    en: "Look for a square that touches two targets. Start with checks, and make sure your piece is safe there.",
    es: "Busca una casilla que toque dos objetivos. Empieza por los jaques y asegúrate de que tu pieza esté segura ahí.",
  },
};

const pinLesson: Lesson = {
  id: "tactics-pin",
  module: "tactics",
  title: { en: "The pin", es: "La clavada" },
  objectives: [
    {
      en: "Recognize a piece that cannot leave its line.",
      es: "Reconocer una pieza que no puede salir de su línea.",
    },
    {
      en: "Win a pinned piece, or use the fact that it does not really defend.",
      es: "Ganar una pieza clavada, o aprovechar que en realidad no defiende.",
    },
  ],
  prerequisites: ["fundamentals-piece-values"],
  concepts: ["pin"],
  difficulty: 2,
  minutes: 15,
  intro: [
    {
      en: "A pin happens on a file, rank or diagonal. An enemy piece stands in front of something more valuable and cannot move without exposing it.",
      es: "La clavada ocurre en una columna, fila o diagonal. Una pieza rival está delante de algo más valioso y no puede moverse sin dejarlo expuesto.",
    },
    {
      en: "If the king is behind, the pin is absolute: leaving the line is illegal. If another piece is behind, the pin is relative: moving is legal but costs material.",
      es: "Si detrás está el rey, la clavada es absoluta: salir de la línea es ilegal. Si detrás hay otra pieza, es relativa: moverse es legal, pero cuesta material.",
    },
    {
      en: "A pinned piece can still move along the line, and may even capture the piece that pins it. So ask whether your pinning piece is protected.",
      es: "Una pieza clavada todavía puede moverse por la línea e incluso capturar a la que la clava. Por eso, pregúntate si tu pieza está protegida.",
    },
  ],
  examples: [
    {
      id: "tactics-pin/example-attack-the-pinned",
      fen: "r3k2r/ppp2ppp/2n5/1B6/3P4/8/PPP2PPP/R3K2R w KQkq - 0 1",
      prompt: {
        en: "The bishop on b5 pins the knight on c6 to the king on e8.",
        es: "El alfil de b5 clava el caballo de c6 contra el rey de e8.",
      },
      line: ["d5", "O-O", "dxc6"],
      notes: [
        {
          en: "A pawn attacks the pinned knight. The knight cannot legally move.",
          es: "Un peón ataca el caballo clavado. El caballo no puede moverse legalmente.",
        },
        {
          en: "Black castles and the pin is over, but the knight is still attacked.",
          es: "Las negras se enrocan y la clavada termina, pero el caballo sigue atacado.",
        },
        { en: "White takes it.", es: "Las blancas lo toman." },
      ],
      explanation: {
        en: "A pinned piece is an easy target. Attack it again, best of all with a pawn.",
        es: "Una pieza clavada es un objetivo fácil. Atácala otra vez, y mejor aún con un peón.",
      },
    },
    {
      id: "tactics-pin/example-pin-the-queen",
      fen: "8/8/5qk1/3PR3/3PK3/8/8/8 w - - 11 45",
      prompt: {
        en: "Black's queen on f6 and king on g6 stand on the same rank.",
        es: "La dama negra de f6 y el rey de g6 están en la misma fila.",
      },
      line: ["Re6", "Kg7", "Rxf6"],
      notes: [
        {
          en: "The rook pins the queen. The pawn on d5 protects the rook.",
          es: "La torre clava la dama. El peón de d5 protege la torre.",
        },
        {
          en: "The queen could take the rook, but the pawn would recapture.",
          es: "La dama podía tomar la torre, pero el peón recapturaría.",
        },
        { en: "White wins the queen for a rook.", es: "Las blancas ganan la dama por una torre." },
      ],
      explanation: {
        en: "The queen cannot leave the sixth rank because the king is behind her. At best Black gets a rook for her.",
        es: "La dama no puede salir de la sexta fila porque detrás está el rey. Como mucho, las negras obtienen una torre por ella.",
      },
      source: "lichess:6AQrm",
    },
  ],
  demonstration: {
    id: "tactics-pin/demo",
    fen: "1k2r3/1pp2ppp/pq1b4/8/8/PNQB3P/2P2PP1/K2R4 b - - 0 24",
    prompt: {
      en: "White's queen on c3 and king on a1 are on the same diagonal. Play Black's bishop move.",
      es: "La dama blanca de c3 y el rey de a1 están en la misma diagonal. Juega el alfil negro.",
    },
    line: ["Be5", "Qxe5", "Rxe5"],
    notes: [
      {
        en: "The bishop pins the queen, and the rook on e8 protects the bishop.",
        es: "El alfil clava la dama y la torre de e8 protege el alfil.",
      },
      {
        en: "The queen can only move along the diagonal, so she takes the bishop.",
        es: "La dama solo puede moverse por la diagonal, así que toma el alfil.",
      },
      { en: "Black has a queen for a bishop.", es: "Las negras ganan una dama por un alfil." },
    ],
    explanation: {
      en: "The three pieces on one diagonal were bishop, queen and king. Without the rook on e8 the queen would take for free.",
      es: "En una misma diagonal quedaron alfil, dama y rey. Sin la torre de e8, la dama capturaría gratis.",
    },
    source: "lichess:nZwnU",
  },
  exercises: [
    {
      id: "tactics-pin/g-open-file",
      stage: "guided",
      fen: "2rr1nk1/8/p7/qp1PQ3/5p1P/2P2Pp1/PP4P1/R3K1BR b KQ - 0 27",
      prompt: {
        en: "White's queen on e5 and king on e1 share an open file. How does Black use it?",
        es: "La dama blanca de e5 y el rey de e1 comparten una columna abierta. ¿Cómo lo aprovechan las negras?",
      },
      idea: {
        en: "Put a heavy piece on the same file, on a square that another piece protects.",
        es: "Pon una pieza pesada en esa misma columna, en una casilla que otra pieza proteja.",
      },
      explanation: {
        en: "Re8 pins the queen to the king, and the other rook on c8 protects it. White's best is to take the rook and lose the queen for it.",
        es: "Re8 clava la dama contra el rey, y la otra torre, en c8, la protege. Lo mejor para las blancas es tomar la torre y entregar la dama a cambio.",
      },
      solutions: ["Re8"],
      line: ["Re8", "Qxe8", "Rxe8+"],
      source: "lichess:kjlvd",
    },
    {
      id: "tactics-pin/i-long-diagonal",
      stage: "independent",
      fen: "2kr2nr/ppp1q1bp/3p2p1/3Pp3/4P3/2N5/PPPQ1P1P/2KR1B1R b - - 2 13",
      prompt: {
        en: "White has just castled queenside. Why was that a mistake?",
        es: "Las blancas acaban de enrocarse largo. ¿Por qué fue un error?",
      },
      idea: {
        en: "Look at which white pieces now stand on the diagonal that ends on c1.",
        es: "Mira qué piezas blancas quedaron en la diagonal que termina en c1.",
      },
      explanation: {
        en: "Bh6 pins the queen on d2 to the king on c1. The knight on g8 protects the bishop, so Qxh6 Nxh6 costs White the queen for a bishop.",
        es: "Bh6 clava la dama de d2 contra el rey de c1. El caballo de g8 protege el alfil, así que Qxh6 Nxh6 les cuesta a las blancas la dama por un alfil.",
      },
      solutions: ["Bh6"],
      line: ["Bh6", "Qxh6", "Nxh6"],
      source: "lichess:ae5pD",
    },
    {
      id: "tactics-pin/i-pawn-support",
      stage: "independent",
      fen: "3qk2r/p1pb4/2p5/3p1Ppp/1r1P4/4PP2/PPQ3P1/2KR2NR b k - 0 18",
      prompt: {
        en: "Black to play. Which rook move wins the queen?",
        es: "Juegan las negras. ¿Qué jugada de torre gana la dama?",
      },
      idea: {
        en: "The queen has her own king right behind her on the file. A pawn can support your rook.",
        es: "La dama tiene a su propio rey detrás, en la misma columna. Un peón puede apoyar tu torre.",
      },
      explanation: {
        en: "Rc4 pins the queen on c2 to the king on c1. The queen can take the rook, but the pawn on d5 recaptures.",
        es: "Rc4 clava la dama de c2 contra el rey de c1. La dama puede tomar la torre, pero el peón de d5 recaptura.",
      },
      solutions: ["Rc4"],
      line: ["Rc4", "Qxc4", "dxc4"],
      source: "lichess:ZQcYX",
    },
    {
      id: "tactics-pin/i-queen-support",
      stage: "independent",
      fen: "5r2/kb6/pp5Q/8/P2qp3/6P1/1P4PK/4RR2 b - - 1 34",
      prompt: {
        en: "Black could take the rook on f1. What wins more?",
        es: "Las negras pueden tomar la torre de f1. ¿Qué gana más material?",
      },
      idea: {
        en: "White's queen and king stand on the same file. Your own queen can protect from far away.",
        es: "La dama y el rey blancos están en la misma columna. Tu dama puede proteger desde lejos.",
      },
      explanation: {
        en: "Rh8 pins the queen on h6 to the king on h2. Black's queen on d4 protects the rook along the diagonal, so White loses the queen for a rook.",
        es: "Rh8 clava la dama de h6 contra el rey de h2. La dama negra de d4 protege la torre por la diagonal, así que las blancas pierden la dama por una torre.",
      },
      solutions: ["Rh8"],
      line: ["Rh8", "Qxh8", "Qxh8+"],
      source: "lichess:3P5wO",
    },
    {
      id: "tactics-pin/a-check-then-pin",
      stage: "assessment",
      fen: "N2qkb1r/1p6/p3ppp1/3p4/3PP3/1Q2p3/PP4PP/R3K2R b KQk - 0 19",
      prompt: {
        en: "Black can take the knight on a8. How can Black win far more than that?",
        es: "Las negras pueden tomar el caballo de a8. ¿Cómo ganan mucho más que eso?",
      },
      idea: {
        en: "Start with a check that invites White to block with the queen. Then add a second attacker.",
        es: "Empieza con un jaque que invite a las blancas a tapar con la dama. Luego suma un segundo atacante.",
      },
      explanation: {
        en: "After Qa5+ Qc3 the white queen is pinned to the king on e1. Bb4 attacks her again and is protected by the queen on a5. Castling does not help: Bxc3 wins the queen.",
        es: "Tras Qa5+ Qc3 la dama blanca queda clavada contra el rey de e1. Bb4 la ataca otra vez y está protegido por la dama de a5. Enrocarse no ayuda: Bxc3 gana la dama.",
      },
      solutions: ["Qa5+"],
      line: ["Qa5+", "Qc3", "Bb4", "O-O", "Bxc3"],
      source: "lichess:FnkKf",
    },
    {
      id: "tactics-pin/t-false-defender",
      stage: "transfer",
      fen: "7k/5brp/8/4Q3/2p3q1/5p2/PPP2P2/3R1K2 w - - 1 35",
      prompt: {
        en: "Black's rook on g7 is already pinned by the queen on e5. How does White turn that into mate?",
        es: "La torre negra de g7 ya está clavada por la dama de e5. ¿Cómo lo convierten las blancas en mate?",
      },
      idea: {
        en: "A pinned piece only looks like a defender. Check on the back rank and see who can really recapture.",
        es: "Una pieza clavada solo parece defender. Da jaque en la última fila y mira quién puede recapturar de verdad.",
      },
      explanation: {
        en: "After Rd8+ Bg8 Rxg8+ the rook on g7 cannot take because it is pinned to h8. The king must capture, and Qe8 is mate.",
        es: "Tras Rd8+ Bg8 Rxg8+ la torre de g7 no puede capturar porque está clavada contra h8. Tiene que tomar el rey, y Qe8 es mate.",
      },
      solutions: ["Rd8+"],
      line: ["Rd8+", "Bg8", "Rxg8+", "Kxg8", "Qe8#"],
      source: "lichess:7f8Iy",
    },
  ],
  summary: {
    en: "Pin, protect the pinning piece, then attack the pinned one. Remember that a pinned piece is a poor defender.",
    es: "Clava, protege la pieza que clava y luego ataca a la clavada. Recuerda que una pieza clavada defiende mal.",
  },
};

const skewerLesson: Lesson = {
  id: "tactics-skewer",
  module: "tactics",
  title: { en: "The skewer", es: "La enfilada" },
  objectives: [
    {
      en: "Spot two enemy pieces on one line with the more valuable one in front.",
      es: "Ver dos piezas rivales en una línea con la más valiosa delante.",
    },
    {
      en: "Use a check to line up the king with another piece.",
      es: "Usar un jaque para alinear al rey con otra pieza.",
    },
  ],
  prerequisites: ["tactics-pin"],
  concepts: ["skewer"],
  difficulty: 2,
  minutes: 13,
  intro: [
    {
      en: "A skewer is a pin turned around. The valuable piece stands in front, and when it moves away you capture the one behind.",
      es: "La enfilada es una clavada al revés. La pieza valiosa está delante y, cuando se aparta, capturas la que estaba detrás.",
    },
    {
      en: "Only pieces that move in lines can do it: bishops, rooks and queens. The front piece is often the king, because a check cannot be ignored.",
      es: "Solo la hacen las piezas que se mueven en línea: alfiles, torres y damas. La pieza de delante suele ser el rey, porque un jaque no se puede ignorar.",
    },
  ],
  examples: [
    {
      id: "tactics-skewer/example-rank",
      fen: "r5k1/7p/2K2RpB/8/2p3PP/p1Pb4/B7/8 b - - 10 44",
      prompt: {
        en: "White's king on c6 and rook on f6 share the sixth rank.",
        es: "El rey blanco de c6 y la torre de f6 comparten la sexta fila.",
      },
      line: ["Ra6+", "Kc5", "Rxf6"],
      notes: [
        {
          en: "The rook checks along the rank. The white rook stands behind the king.",
          es: "La torre da jaque por la fila. La torre blanca está detrás del rey.",
        },
        { en: "The king has to leave the line.", es: "El rey tiene que salir de la línea." },
        { en: "Now the way to f6 is open.", es: "Ahora el camino a f6 está libre." },
      ],
      explanation: {
        en: "The king was the shield of the rook on f6. Once the check forces him to move, the rook falls.",
        es: "El rey era el escudo de la torre de f6. Cuando el jaque lo obliga a moverse, la torre cae.",
      },
      source: "lichess:ltIwm",
    },
  ],
  demonstration: {
    id: "tactics-skewer/demo",
    fen: "8/6kp/4Kp2/1q6/8/4QB2/6P1/8 b - - 5 53",
    prompt: {
      en: "White's king is on e6 and the queen is on e3. Bring Black's queen to that file.",
      es: "El rey blanco está en e6 y la dama en e3. Lleva la dama negra a esa columna.",
    },
    line: ["Qe8+", "Kd6", "Qxe3"],
    notes: [
      {
        en: "Check on the e-file, with the white queen behind the king.",
        es: "Jaque por la columna e, con la dama blanca detrás del rey.",
      },
      {
        en: "Whatever the king does, he leaves the file.",
        es: "Haga lo que haga, el rey sale de la columna.",
      },
      { en: "Black wins the queen.", es: "Las negras ganan la dama." },
    ],
    explanation: {
      en: "The check came from a safe square, and nothing protected the queen on e3 except a chance to move that White never got.",
      es: "El jaque llegó desde una casilla segura. La dama de e3 no tenía defensa, y las blancas nunca tuvieron tiempo de moverla.",
    },
    source: "lichess:lM8Pz",
  },
  exercises: [
    {
      id: "tactics-skewer/g-rook-file",
      stage: "guided",
      fen: "8/R5p1/6p1/5kPp/7P/4K3/8/5r2 w - - 31 67",
      prompt: {
        en: "White can take a pawn on g7, but Black's king and rook share a file. What is stronger?",
        es: "Las blancas pueden tomar el peón de g7, pero el rey y la torre negros comparten columna. ¿Qué es más fuerte?",
      },
      idea: {
        en: "Check from behind the king, along the file he shares with his rook.",
        es: "Da jaque por la columna que el rey comparte con su torre.",
      },
      explanation: {
        en: "Rf7+ checks the king on f5. When he leaves the f-file, the rook on f1 can be captured. Taking the pawn wins only a pawn.",
        es: "Rf7+ da jaque al rey de f5. Cuando sale de la columna f, la torre de f1 queda para capturar. Tomar el peón solo gana un peón.",
      },
      solutions: ["Rf7+"],
      line: ["Rf7+", "Ke5", "Rxf1"],
      source: "lichess:r2H5k",
    },
    {
      id: "tactics-skewer/i-bishop-diagonal",
      stage: "independent",
      fen: "5b2/8/2p3k1/3p4/3P1K2/1pP5/1P1B2P1/8 b - - 1 37",
      prompt: {
        en: "Bishops of the same color, equal pawns. How does Black win a piece?",
        es: "Alfiles del mismo color y peones iguales. ¿Cómo ganan las negras una pieza?",
      },
      idea: {
        en: "Follow the diagonal from White's king to White's bishop and beyond.",
        es: "Sigue la diagonal que une al rey blanco con su alfil y prolóngala.",
      },
      explanation: {
        en: "Bh6+ checks the king on f4. The bishop on d2 stands behind him on the same diagonal and is not protected, so it falls after the king moves.",
        es: "Bh6+ da jaque al rey de f4. El alfil de d2 está detrás, en la misma diagonal, y no tiene defensa. Cae en cuanto el rey se mueve.",
      },
      solutions: ["Bh6+"],
      line: ["Bh6+", "Ke5", "Bxd2"],
      source: "lichess:RSzTk",
    },
    {
      id: "tactics-skewer/i-capture-with-check",
      stage: "independent",
      fen: "r7/7p/6p1/2r2p2/k7/3nP1P1/p1N2P1P/R1RK4 w - - 1 48",
      prompt: {
        en: "A black pawn is one step from promotion. How does White solve that and win a rook?",
        es: "Un peón negro está a un paso de coronar. ¿Cómo resuelven eso las blancas y además ganan una torre?",
      },
      idea: {
        en: "Remove the danger with check and look at what is behind the king.",
        es: "Elimina el peligro con jaque y mira qué hay detrás del rey.",
      },
      explanation: {
        en: "Rxa2+ removes the pawn and checks the king on a4. Behind him on the a-file is the rook on a8. The king must step aside and Rxa8 follows.",
        es: "Rxa2+ elimina el peón y da jaque al rey de a4. Detrás de él, en la columna a, está la torre de a8. El rey se aparta y sigue Rxa8.",
      },
      solutions: ["Rxa2+"],
      line: ["Rxa2+", "Kb3", "Rxa8"],
      source: "lichess:4DSHM",
    },
    {
      id: "tactics-skewer/i-queen-in-front",
      stage: "independent",
      fen: "1k1r4/1pp1q3/p3p3/4Q3/3P4/2P1B3/P1PK1P2/8 w - - 6 30",
      prompt: {
        en: "No checks help here. How does White win rook for bishop?",
        es: "Aquí los jaques no ayudan. ¿Cómo ganan las blancas una torre por un alfil?",
      },
      idea: {
        en: "The front piece of a skewer can also be the queen. Which diagonal contains Black's queen and rook?",
        es: "La pieza de delante también puede ser la dama. ¿Qué diagonal contiene la dama y la torre negras?",
      },
      explanation: {
        en: "Bg5 attacks the queen on e7, with the rook on d8 behind her. The queen on e5 protects the bishop. After Qd7 White plays Bxd8 and wins the more valuable piece.",
        es: "Bg5 ataca la dama de e7, con la torre de d8 detrás. La dama de e5 protege el alfil. Tras Qd7, las blancas juegan Bxd8 y ganan la pieza de más valor.",
      },
      solutions: ["Bg5"],
      line: ["Bg5", "Qd7", "Bxd8"],
      source: "lichess:kCWUV",
    },
    {
      id: "tactics-skewer/a-two-checks",
      stage: "assessment",
      fen: "7k/pppq2bp/6p1/8/5P2/2P2p2/PPQ2P2/R4K2 b - - 1 27",
      prompt: {
        en: "White's rook sits on a1, far from the action. How does Black win it?",
        es: "La torre blanca está en a1, lejos de la acción. ¿Cómo la ganan las negras?",
      },
      idea: {
        en: "One check may not be enough. Chase the king until he and the rook share a line with your queen.",
        es: "Un jaque puede no bastar. Persigue al rey hasta que él y la torre queden en la misma línea que tu dama.",
      },
      explanation: {
        en: "After Qh3+ Ke1 Qh1+ the king is on the first rank with the rook on a1 behind him. He must go to d2 and Qxa1 wins the rook. If the king goes to g1 instead, Qg2 is mate because the pawn on f3 supports the queen.",
        es: "Tras Qh3+ Ke1 Qh1+ el rey está en la primera fila con la torre de a1 detrás. Tiene que ir a d2 y Qxa1 gana la torre. Si el rey va a g1, Qg2 es mate porque el peón de f3 apoya a la dama.",
      },
      solutions: ["Qh3+"],
      line: ["Qh3+", "Ke1", "Qh1+", "Kd2", "Qxa1"],
      source: "lichess:hOZJY",
    },
    {
      id: "tactics-skewer/t-rook-ending",
      stage: "transfer",
      fen: "8/8/3k4/3r4/2K3R1/8/8/8 w - - 0 47",
      prompt: {
        en: "Only kings and rooks are left, and Black's rook is protected by the king. How does White win it?",
        es: "Solo quedan reyes y torres, y el rey negro protege su torre. ¿Cómo la ganan las blancas?",
      },
      idea: {
        en: "Drive the defender away first. If he keeps guarding, he may step onto the wrong line.",
        es: "Primero aleja al defensor. Si insiste en proteger, puede quedar en la línea equivocada.",
      },
      explanation: {
        en: "Rg6+ asks the king to move. If he gives up the rook on d5, White's king takes it. If he goes to e5, Rg5+ skewers king and rook along the fifth rank.",
        es: "Rg6+ obliga al rey a moverse. Si abandona la torre de d5, el rey blanco la toma. Si va a e5, Rg5+ enfila al rey y la torre por la quinta fila.",
      },
      solutions: ["Rg6+"],
      line: ["Rg6+", "Ke5", "Rg5+", "Kf4", "Rxd5"],
      source: "lichess:YjbBt",
    },
  ],
  summary: {
    en: "Look for king, queen or rook on one line with something behind it. If they are not lined up yet, a check can do it.",
    es: "Busca al rey, la dama o una torre en una línea con algo detrás. Si aún no están alineados, un jaque puede lograrlo.",
  },
};

const discoveredAttackLesson: Lesson = {
  id: "tactics-discovered-attack",
  module: "tactics",
  title: { en: "Discovered attack and double check", es: "Ataque descubierto y jaque doble" },
  objectives: [
    {
      en: "Notice when one of your pieces hides the attack of another.",
      es: "Notar cuándo una de tus piezas tapa el ataque de otra.",
    },
    {
      en: "Move the front piece with a threat of its own.",
      es: "Mover la pieza de delante con una amenaza propia.",
    },
  ],
  prerequisites: ["tactics-fork"],
  concepts: ["discovered-attack"],
  difficulty: 2,
  minutes: 15,
  intro: [
    {
      en: "In a discovered attack, one piece moves and opens the line of the piece behind it. The piece behind makes the attack.",
      es: "En un ataque descubierto, una pieza se mueve y abre la línea de la que está detrás. La que ataca es la de atrás.",
    },
    {
      en: "The piece that moves should create its own threat, ideally a check. Then your opponent has two problems and one move.",
      es: "La pieza que se mueve debe crear su propia amenaza, idealmente un jaque. Así tu rival tiene dos problemas y una sola jugada.",
    },
    {
      en: "If both pieces give check, it is a double check. No capture or block stops both checks, so only the king can move.",
      es: "Si las dos piezas dan jaque, es un jaque doble. Ninguna captura ni bloqueo detiene los dos jaques, así que solo puede mover el rey.",
    },
  ],
  examples: [
    {
      id: "tactics-discovered-attack/example-bishop-leaves",
      fen: "rnb2rk1/pp3pp1/8/3qp1B1/1b6/3B1N2/P3KP1P/R2Q3R w - - 0 17",
      prompt: {
        en: "White's bishop on d3 stands between the queen on d1 and Black's queen on d5.",
        es: "El alfil blanco de d3 está entre la dama de d1 y la dama negra de d5.",
      },
      line: ["Bh7+", "Kxh7", "Qxd5"],
      notes: [
        {
          en: "The bishop leaves with check and opens the d-file.",
          es: "El alfil se va con jaque y abre la columna d.",
        },
        { en: "The king deals with the check.", es: "El rey atiende el jaque." },
        { en: "White's queen takes the queen.", es: "La dama blanca toma la dama." },
      ],
      explanation: {
        en: "White gives a bishop for a queen. With any other bishop move Black would have time to save the queen or take White's.",
        es: "Las blancas entregan un alfil por una dama. Con otra jugada de alfil, las negras tendrían tiempo de salvar su dama o de tomar la blanca.",
      },
      source: "lichess:JBOyE",
    },
    {
      id: "tactics-discovered-attack/example-double-check",
      fen: "7k/1r2r3/5Rp1/1p1pB2p/1b2P3/3P1P1P/5P1K/8 w - - 0 36",
      prompt: {
        en: "The rook on f6 hides the bishop on e5 from the king on h8.",
        es: "La torre de f6 le tapa al alfil de e5 la vista del rey de h8.",
      },
      line: ["Rf8+", "Kh7", "Rh8#"],
      notes: [
        {
          en: "Double check: the rook on the back rank and the bishop on the long diagonal.",
          es: "Jaque doble: la torre en la última fila y el alfil en la diagonal larga.",
        },
        { en: "Only a king move is legal.", es: "Solo es legal mover el rey." },
        { en: "Mate. The bishop protects the rook.", es: "Mate. El alfil protege la torre." },
      ],
      explanation: {
        en: "Black has a rook more, but a double check cannot be blocked or captured away. The king runs into mate.",
        es: "Las negras tienen una torre de más, pero un jaque doble no se puede tapar ni capturar. El rey termina en mate.",
      },
      source: "lichess:EyAPF",
    },
  ],
  demonstration: {
    id: "tactics-discovered-attack/demo",
    fen: "1r3r1k/Q2bq3/4pp2/7N/3P4/8/P1P2PPP/R4K1R b - - 0 24",
    prompt: {
      en: "The queens on a7 and e7 face each other. Move the piece that stands between them.",
      es: "Las damas de a7 y e7 se miran. Mueve la pieza que está entre ellas.",
    },
    line: ["Bb5+", "Kg1", "Qxa7"],
    notes: [
      {
        en: "Check to the king on f1, and now the queen on e7 attacks a7.",
        es: "Jaque al rey de f1, y ahora la dama de e7 ataca a7.",
      },
      { en: "White must answer the check.", es: "Las blancas deben responder al jaque." },
      { en: "Black wins the queen.", es: "Las negras ganan la dama." },
    ],
    explanation: {
      en: "White's queen was not protected on a7. The check gave Black the extra move needed to take her.",
      es: "La dama blanca no tenía defensa en a7. El jaque les dio a las negras el tiempo que necesitaban para tomarla.",
    },
    source: "lichess:hG8qT",
  },
  exercises: [
    {
      id: "tactics-discovered-attack/g-bishop-check",
      stage: "guided",
      fen: "1k1r1b1r/ppp2ppp/8/5Q2/5B2/2P2q2/PP3P1P/R3K1R1 w Q - 2 17",
      prompt: {
        en: "The bishop on f4 blocks the queen on f5. Where should it go?",
        es: "El alfil de f4 tapa a la dama de f5. ¿A dónde debe ir?",
      },
      idea: {
        en: "The bishop needs to leave with a check, even if it can be captured.",
        es: "El alfil debe irse con jaque, aunque lo puedan capturar.",
      },
      explanation: {
        en: "Bxc7+ checks the king and opens the f-file, so the queen on f5 attacks the queen on f3. After Kxc7 Qxf3 White has a queen for a bishop.",
        es: "Bxc7+ da jaque y abre la columna f, así que la dama de f5 ataca la dama de f3. Tras Kxc7 Qxf3 las blancas ganan una dama por un alfil.",
      },
      solutions: ["Bxc7+"],
      line: ["Bxc7+", "Kxc7", "Qxf3"],
      source: "lichess:4YoSZ",
    },
    {
      id: "tactics-discovered-attack/i-queen-steps-away",
      stage: "independent",
      fen: "7k/1p6/3b3p/p3q1p1/P1P3P1/1PN3Q1/5P1P/6K1 b - - 6 38",
      prompt: {
        en: "Both queens are near each other. How does Black win White's?",
        es: "Las dos damas están cerca. ¿Cómo ganan las negras la dama blanca?",
      },
      idea: {
        en: "This time the piece in front is your own queen. What stands behind her on the diagonal?",
        es: "Esta vez la pieza de delante es tu propia dama. ¿Qué hay detrás de ella en la diagonal?",
      },
      explanation: {
        en: "Qe1+ gives check and opens the diagonal from d6 to g3 for the bishop. White's king has only g2, and then Bxg3 wins the queen.",
        es: "Qe1+ da jaque y le abre al alfil la diagonal de d6 a g3. El rey blanco solo tiene g2, y entonces Bxg3 gana la dama.",
      },
      solutions: ["Qe1+"],
      line: ["Qe1+", "Kg2", "Bxg3"],
      source: "lichess:rKURb",
    },
    {
      id: "tactics-discovered-attack/i-rook-sacrifice",
      stage: "independent",
      fen: "1k3b1r/1p2p1rp/7Q/4P3/P2q3N/1P6/2P2PPP/R4RK1 b - - 0 22",
      prompt: {
        en: "White has just played the queen to h6. What did White overlook?",
        es: "Las blancas acaban de llevar la dama a h6. ¿Qué pasaron por alto?",
      },
      idea: {
        en: "One black piece blocks the bishop on f8. It can leave with a check that cannot be ignored.",
        es: "Una pieza negra tapa al alfil de f8. Puede irse con un jaque que no se puede ignorar.",
      },
      explanation: {
        en: "Rxg2+ opens the diagonal from f8 to h6. Whatever White does about the check, the bishop takes the queen. Black gives a rook for a queen and a pawn.",
        es: "Rxg2+ abre la diagonal de f8 a h6. Haga lo que haga con el jaque, las blancas pierden la dama ante el alfil. Las negras dan una torre por dama y peón.",
      },
      solutions: ["Rxg2+"],
      line: ["Rxg2+", "Nxg2", "Bxh6"],
      source: "lichess:nlSYk",
    },
    {
      id: "tactics-discovered-attack/i-pawn-opens",
      stage: "independent",
      fen: "5rk1/3RB1bp/1q1p2p1/2pPpp2/1n2P3/1Q3P2/6PP/5RK1 b - - 3 26",
      prompt: {
        en: "Even a pawn can do it. Which quiet-looking move wins White's queen?",
        es: "Hasta un peón puede hacerlo. ¿Qué jugada de aspecto tranquilo gana la dama blanca?",
      },
      idea: {
        en: "Your queen on b6 looks towards White's king, but one of your pawns is in the way.",
        es: "Tu dama de b6 apunta al rey blanco, pero uno de tus peones estorba.",
      },
      explanation: {
        en: "c4+ opens the diagonal from b6 to g1 with check, and the pawn itself attacks the queen on b3. After Kh1 the pawn takes her.",
        es: "c4+ abre la diagonal de b6 a g1 con jaque, y el propio peón ataca la dama de b3. Tras Kh1 el peón la toma.",
      },
      solutions: ["c4+"],
      line: ["c4+", "Kh1", "cxb3"],
      source: "lichess:Ei0Dq",
    },
    {
      id: "tactics-discovered-attack/a-double-check-mate",
      stage: "assessment",
      fen: "1r2kb1r/p1p2ppp/8/8/4B3/P7/1P3PPP/nNnKR3 w k - 0 17",
      prompt: {
        en: "Black is far ahead in material and it is White's move. Is there a way to win at once?",
        es: "Las negras tienen mucho material de más y juegan las blancas. ¿Hay forma de ganar ya?",
      },
      idea: {
        en: "The bishop hides the rook on e1. Think of a move that leaves only king moves.",
        es: "El alfil tapa la torre de e1. Piensa en una jugada que deje solo jugadas de rey.",
      },
      explanation: {
        en: "Bc6+ is a double check by the bishop and the rook on e1. The king has only d8, and Re8 is mate because the bishop protects the rook and also covers d7.",
        es: "Bc6+ es jaque doble del alfil y de la torre de e1. El rey solo tiene d8, y Re8 es mate porque el alfil protege la torre y además controla d7.",
      },
      solutions: ["Bc6+"],
      line: ["Bc6+", "Kd8", "Re8#"],
      source: "lichess:WMAYu",
    },
    {
      id: "tactics-discovered-attack/t-build-the-battery",
      stage: "transfer",
      fen: "8/6rk/2Q4b/7p/7P/2N2P1b/PPP5/4R2K b - - 3 30",
      prompt: {
        en: "Black is a queen down, and nothing is hidden yet. How can Black create a discovered check and win the queen?",
        es: "Las negras tienen una dama de menos y todavía no hay nada tapado. ¿Cómo pueden crear un jaque descubierto y ganar la dama?",
      },
      idea: {
        en: "First place the bishop in front of your rook, with check. Then it can leave with a second check.",
        es: "Primero coloca el alfil delante de tu torre, con jaque. Después podrá irse con otro jaque.",
      },
      explanation: {
        en: "Bg2+ puts the bishop on the g-file in front of the rook on g7. After Kg1 the bishop takes on f3 with a discovered check and attacks the queen on c6. She falls next.",
        es: "Bg2+ pone el alfil en la columna g, delante de la torre de g7. Tras Kg1 el alfil toma en f3 con jaque descubierto y ataca la dama de c6, que cae después.",
      },
      solutions: ["Bg2+"],
      line: ["Bg2+", "Kg1", "Bxf3+", "Kf2", "Bxc6"],
      source: "lichess:BLjXJ",
    },
  ],
  summary: {
    en: "Search for your own pieces that stand in front of your bishops, rooks and queen. Then ask which move of the front piece hurts most.",
    es: "Busca piezas propias que estén delante de tus alfiles, torres o dama. Luego pregunta qué jugada de la pieza de delante duele más.",
  },
};

const doubleAttackLesson: Lesson = {
  id: "tactics-double-attack",
  module: "tactics",
  title: { en: "The double attack with the queen", es: "El ataque doble con la dama" },
  objectives: [
    {
      en: "Combine a check with an attack on an undefended piece.",
      es: "Combinar un jaque con un ataque a una pieza sin defensa.",
    },
    {
      en: "Scan for undefended pieces before calculating.",
      es: "Buscar piezas sin defensa antes de calcular.",
    },
  ],
  prerequisites: ["tactics-fork"],
  concepts: ["double-attack", "checks-captures-threats"],
  difficulty: 2,
  minutes: 13,
  intro: [
    {
      en: "A double attack is any move that creates two threats. The fork is one example, but the most common version uses the queen, because she attacks in eight directions.",
      es: "Un ataque doble es cualquier jugada que crea dos amenazas. La horquilla es un ejemplo, pero lo más común es hacerlo con la dama, porque ataca en ocho direcciones.",
    },
    {
      en: "The queen is valuable, so she normally cannot take protected pieces. Look for loose pieces: those that nobody defends.",
      es: "La dama vale mucho, así que normalmente no puede tomar piezas protegidas. Busca piezas sueltas: las que nadie defiende.",
    },
    {
      en: "The recipe is simple. Find the loose piece, find the king, and look for a square from which the queen sees both.",
      es: "La receta es simple. Encuentra la pieza suelta, encuentra al rey y busca una casilla desde la que la dama vea a los dos.",
    },
  ],
  examples: [
    {
      id: "tactics-double-attack/example-check-and-bishop",
      fen: "5r1k/5r1p/2p3p1/P1b5/4pq2/3pN2P/P2Q1PP1/4RRK1 w - - 0 36",
      prompt: {
        en: "Black's bishop on c5 is loose and the king on h8 is on an open diagonal.",
        es: "El alfil negro de c5 está suelto y el rey de h8 está en una diagonal abierta.",
      },
      line: ["Qc3+", "Qf6", "Qxc5"],
      notes: [
        {
          en: "Check on the long diagonal, and the bishop on c5 is attacked as well.",
          es: "Jaque por la diagonal larga y ataque al alfil de c5.",
        },
        {
          en: "Black blocks with the queen, but this does not protect c5.",
          es: "Las negras tapan con la dama, pero eso no protege c5.",
        },
        { en: "White collects the bishop.", es: "Las blancas recogen el alfil." },
      ],
      explanation: {
        en: "From c3 the queen saw two targets: the king and the undefended bishop. Black could only deal with one.",
        es: "Desde c3 la dama veía dos objetivos: el rey y un alfil sin defensa. Las negras solo podían atender uno.",
      },
      source: "lichess:aPzc1",
    },
  ],
  demonstration: {
    id: "tactics-double-attack/demo",
    fen: "1k6/1pp5/p7/2q5/4P1Q1/8/r5PP/5R1K w - - 0 32",
    prompt: {
      en: "Black's rook on a2 is loose. Find the diagonal that connects it with the back rank.",
      es: "La torre negra de a2 está suelta. Encuentra la diagonal que la une con la última fila.",
    },
    line: ["Qg8+", "Ka7", "Qxa2"],
    notes: [
      {
        en: "The queen checks the king on b8 and looks down the diagonal to a2.",
        es: "La dama da jaque al rey de b8 y mira por la diagonal hasta a2.",
      },
      { en: "Black answers the check.", es: "Las negras responden al jaque." },
      { en: "White takes the rook.", es: "Las blancas toman la torre." },
    ],
    explanation: {
      en: "Long queen moves are easy to miss. From g8 she attacked along the rank and along the diagonal.",
      es: "Las jugadas largas de dama son fáciles de pasar por alto. Desde g8 atacaba por la fila y por la diagonal.",
    },
    source: "lichess:u2PEj",
  },
  exercises: [
    {
      id: "tactics-double-attack/g-central-check",
      stage: "guided",
      fen: "r2q1rk1/5pp1/2b2n1p/p3R3/Pp6/1B1P1PN1/1PP3PP/R2Q2K1 b - - 0 19",
      prompt: {
        en: "White has just taken on e5 with the rook. Which queen check attacks that rook?",
        es: "Las blancas acaban de capturar en e5 con la torre. ¿Qué jaque de dama ataca esa torre?",
      },
      idea: {
        en: "Look for a central square from which the queen sees g1 and e5.",
        es: "Busca una casilla central desde la que la dama vea g1 y e5.",
      },
      explanation: {
        en: "Qd4+ checks along the diagonal to g1 and attacks the loose rook on e5. After Kh1 the queen takes it. If the rook blocks on e3, it is pinned to the king.",
        es: "Qd4+ da jaque por la diagonal hacia g1 y ataca la torre suelta de e5. Tras Kh1 la dama la toma. Si la torre tapa en e3, queda clavada contra el rey.",
      },
      solutions: ["Qd4+"],
      line: ["Qd4+", "Kh1", "Qxe5"],
      source: "lichess:GuIEa",
    },
    {
      id: "tactics-double-attack/i-bishop-on-rank",
      stage: "independent",
      fen: "r4k1r/2p1qpp1/5n1p/p2PpQ2/PpB1P3/8/NPP5/4RRK1 b - - 1 23",
      prompt: {
        en: "White is pressing on the f-file, but it is Black's move. How does Black win a bishop?",
        es: "Las blancas presionan en la columna f, pero juegan las negras. ¿Cómo ganan un alfil?",
      },
      idea: {
        en: "White's bishop on c4 has no defender. Which check also touches it?",
        es: "El alfil blanco de c4 no tiene defensor. ¿Qué jaque lo toca también?",
      },
      explanation: {
        en: "Qc5+ checks the king on g1 and attacks the bishop on c4, which nobody defends. Blocking with the rook on f2 does not help the bishop, so Qxc4 follows.",
        es: "Qc5+ da jaque al rey de g1 y ataca el alfil de c4, que nadie defiende. Tapar con la torre en f2 no ayuda al alfil, así que sigue Qxc4.",
      },
      solutions: ["Qc5+"],
      line: ["Qc5+", "Rf2", "Qxc4"],
      source: "lichess:2EK9y",
    },
    {
      id: "tactics-double-attack/i-rook-on-d1",
      stage: "independent",
      fen: "3r2k1/p3pp1p/1p1p2p1/2R5/2P1QP1q/1P2P3/P4P1P/3R2K1 b - - 0 23",
      prompt: {
        en: "White took a pawn on c5 with the rook, and Black can recapture. What is much better?",
        es: "Las blancas capturaron en c5 con la torre y las negras pueden recapturar. ¿Qué es mucho mejor?",
      },
      idea: {
        en: "No white pawn covers the king on g1. The rook on d1 is also alone.",
        es: "Ningún peón blanco cubre al rey de g1. La torre de d1 también está sola.",
      },
      explanation: {
        en: "Qg4+ checks the king and attacks the rook on d1 along the diagonal. White blocks with the queen on g2, and Black takes the rook with another check.",
        es: "Qg4+ da jaque al rey y ataca la torre de d1 por la diagonal. Las blancas tapan con la dama en g2 y las negras toman la torre con otro jaque.",
      },
      solutions: ["Qg4+"],
      line: ["Qg4+", "Qg2", "Qxd1+"],
      source: "lichess:l3T5w",
    },
    {
      id: "tactics-double-attack/i-exposed-king",
      stage: "independent",
      fen: "6k1/1p1qb1pp/p4r2/2pPR3/P7/1P2Q3/5P1P/3R2K1 b - - 2 28",
      prompt: {
        en: "White's king has lost its g-pawn. How does Black win a rook?",
        es: "El rey blanco perdió su peón g. ¿Cómo ganan las negras una torre?",
      },
      idea: {
        en: "Use the open file towards the king, and check which white rook is undefended.",
        es: "Usa la columna abierta hacia el rey y fíjate qué torre blanca no tiene defensa.",
      },
      explanation: {
        en: "Qg4+ gives check on the open g-file and attacks the rook on d1. After Kf1 Black plays Qxd1+ and wins it with a new check.",
        es: "Qg4+ da jaque por la columna g abierta y ataca la torre de d1. Tras Kf1 las negras juegan Qxd1+ y la ganan con un nuevo jaque.",
      },
      solutions: ["Qg4+"],
      line: ["Qg4+", "Kf1", "Qxd1+"],
      source: "lichess:ROMda",
    },
    {
      id: "tactics-double-attack/a-two-stages",
      stage: "assessment",
      fen: "4r2k/pq4b1/1pp3Qp/3n2p1/P1n2p2/2P4P/1P3PPB/3R2K1 w - - 0 28",
      prompt: {
        en: "White can win a rook with check. What else falls after that?",
        es: "Las blancas pueden ganar una torre con jaque. ¿Qué más cae después?",
      },
      idea: {
        en: "After the first capture the king is still exposed. Look for a second check that touches a loose knight.",
        es: "Después de la primera captura el rey sigue expuesto. Busca un segundo jaque que toque un caballo suelto.",
      },
      explanation: {
        en: "Qxe8+ wins the rook. After Kh7 the queen returns with Qe4+, checking on the diagonal and attacking the knight on c4 along the rank. The knight on d5 is protected, but the one on c4 is not.",
        es: "Qxe8+ gana la torre. Tras Kh7 la dama vuelve con Qe4+, da jaque por la diagonal y ataca el caballo de c4 por la fila. El caballo de d5 está protegido; el de c4, no.",
      },
      solutions: ["Qxe8+"],
      line: ["Qxe8+", "Kh7", "Qe4+", "Kg8", "Qxc4"],
      source: "lichess:jVEFr",
    },
    {
      id: "tactics-double-attack/t-bishop-does-it",
      stage: "transfer",
      fen: "6rk/p5p1/b3N1Qp/8/8/2P5/3q1PPP/1R4K1 b - - 4 23",
      prompt: {
        en: "A double attack needs no check and no queen move. Which move of another piece hits queen and rook?",
        es: "Un ataque doble no necesita jaque ni jugada de dama. ¿Qué jugada de otra pieza ataca dama y torre?",
      },
      idea: {
        en: "White's queen and rook stand on the same diagonal, on opposite sides of an empty square.",
        es: "La dama y la torre blancas están en la misma diagonal, a los dos lados de una casilla vacía.",
      },
      explanation: {
        en: "Bd3 attacks the queen on g6 and the rook on b1 at the same time. Black's queen on d2 protects the bishop. The queen moves and Bxb1 wins the rook.",
        es: "Bd3 ataca a la vez la dama de g6 y la torre de b1. La dama negra de d2 protege el alfil. La dama se mueve y Bxb1 gana la torre.",
      },
      solutions: ["Bd3"],
      line: ["Bd3", "Qg4", "Bxb1"],
      source: "lichess:biyYQ",
    },
  ],
  summary: {
    en: "Loose pieces are targets. Combine an attack on one of them with a check or another threat.",
    es: "Las piezas sueltas son objetivos. Combina el ataque a una de ellas con un jaque u otra amenaza.",
  },
};

const removingDefenderLesson: Lesson = {
  id: "tactics-removing-defender",
  module: "tactics",
  title: { en: "Removing the defender", es: "Eliminar al defensor" },
  objectives: [
    { en: "Ask which piece protects your target.", es: "Preguntar qué pieza protege tu objetivo." },
    {
      en: "Capture that protector, even in an equal trade, and collect the target.",
      es: "Capturar a ese protector, incluso en un cambio parejo, y recoger el objetivo.",
    },
  ],
  prerequisites: ["fundamentals-piece-values"],
  concepts: ["removing-defender"],
  difficulty: 2,
  minutes: 14,
  intro: [
    {
      en: "A protected piece is only as safe as its protector. If you capture the protector, the piece it guarded is suddenly free.",
      es: "Una pieza protegida está tan segura como su protector. Si capturas al protector, la pieza que cuidaba queda gratis.",
    },
    {
      en: "The capture is often a normal trade: queen for queen or rook for rook. The profit comes on the next move, because the recapture spends your opponent's turn.",
      es: "La captura suele ser un cambio normal: dama por dama o torre por torre. La ganancia llega en la jugada siguiente, porque la recaptura gasta el turno del rival.",
    },
  ],
  examples: [
    {
      id: "tactics-removing-defender/example-rook-trade",
      fen: "5k2/1n3p2/p1b1rp1p/1p3p2/1P6/8/P4PPP/2R1R1K1 w - - 1 31",
      prompt: {
        en: "Black's bishop on c6 is protected only by the rook on e6.",
        es: "El alfil negro de c6 solo está protegido por la torre de e6.",
      },
      line: ["Rxe6", "fxe6", "Rxc6"],
      notes: [
        {
          en: "White trades rooks. The capturing rook also attacks c6.",
          es: "Las blancas cambian torres. La torre que captura también ataca c6.",
        },
        {
          en: "Black recaptures and the rook on e6 is gone.",
          es: "Las negras recapturan y la torre de e6 desaparece.",
        },
        { en: "Nobody guards the bishop now.", es: "Ahora nadie cuida al alfil." },
      ],
      explanation: {
        en: "The trade of rooks was equal, but it removed the only guard of c6. White wins a bishop.",
        es: "El cambio de torres fue parejo, pero eliminó al único guardián de c6. Las blancas ganan un alfil.",
      },
      source: "lichess:UsKaN",
    },
  ],
  demonstration: {
    id: "tactics-removing-defender/demo",
    fen: "5rk1/3b1pbp/pp2p1p1/3qN3/P2PQ3/1P6/1B3PPP/2R3K1 w - - 1 21",
    prompt: {
      en: "White's knight on e5 attacks the bishop on d7. Remove the piece that guards it.",
      es: "El caballo blanco de e5 ataca el alfil de d7. Elimina la pieza que lo cuida.",
    },
    line: ["Qxd5", "exd5", "Nxd7"],
    notes: [
      {
        en: "The black queen was guarding d7 along the file.",
        es: "La dama negra cuidaba d7 por la columna.",
      },
      { en: "Black takes back.", es: "Las negras recapturan." },
      {
        en: "The bishop falls, and the knight now attacks the rook on f8 too.",
        es: "El alfil cae, y el caballo ahora ataca también la torre de f8.",
      },
    ],
    explanation: {
      en: "Queens came off in an equal trade. The bishop on d7 was the price.",
      es: "Las damas se cambiaron de forma pareja. El precio fue el alfil de d7.",
    },
    source: "lichess:Jou0t",
  },
  exercises: [
    {
      id: "tactics-removing-defender/g-queen-guard",
      stage: "guided",
      fen: "3b2k1/pp4p1/4n1q1/4P2p/1P2QB2/P4PN1/5P1P/7K b - - 1 27",
      prompt: {
        en: "Black's knight attacks the bishop on f4. What guards that bishop, and what follows from it?",
        es: "El caballo negro ataca el alfil de f4. ¿Qué pieza lo cuida y qué se deduce de eso?",
      },
      idea: {
        en: "The same piece that attacks your queen is the guard. Trade it.",
        es: "La pieza que está frente a tu dama es la que lo cuida. Cámbiala.",
      },
      explanation: {
        en: "White's queen is the only guard of f4. After Qxe4 fxe4 the bishop is alone and Nxf4 wins it. If Black takes on f4 first, the queen simply recaptures.",
        es: "La dama blanca es la única que cuida f4. Tras Qxe4 fxe4 el alfil queda solo y Nxf4 lo gana. Si las negras toman primero en f4, la dama simplemente recaptura.",
      },
      solutions: ["Qxe4"],
      line: ["Qxe4", "fxe4", "Nxf4"],
      source: "lichess:RPJ7h",
    },
    {
      id: "tactics-removing-defender/i-dragged-knight",
      stage: "independent",
      fen: "2r2rk1/p2qb1p1/1p2pn1p/3p4/Q6B/2P1PN2/P4PPP/1RR3K1 w - - 2 19",
      prompt: {
        en: "Black's knight on f6 shields the bishop on e7. How does White get at the bishop?",
        es: "El caballo negro de f6 tapa al alfil de e7. ¿Cómo llegan las blancas al alfil?",
      },
      idea: {
        en: "Two jobs meet here: Black's queen guards the bishop, and the knight blocks your bishop on h4.",
        es: "Aquí se juntan dos tareas: la dama negra cuida al alfil y el caballo tapa a tu alfil de h4.",
      },
      explanation: {
        en: "Qxd7 removes the queen that guarded e7. The knight must leave f6 to recapture, and that opens the diagonal from h4. Then Bxe7 wins a piece.",
        es: "Qxd7 elimina la dama que cuidaba e7. El caballo tiene que dejar f6 para recapturar, y eso abre la diagonal desde h4. Entonces Bxe7 gana una pieza.",
      },
      solutions: ["Qxd7"],
      line: ["Qxd7", "Nxd7", "Bxe7"],
      source: "lichess:W8neB",
    },
    {
      id: "tactics-removing-defender/i-knight-waits",
      stage: "independent",
      fen: "1r3rk1/p6p/q1p1p1p1/3p1n2/3P1PPb/2N1B2P/PP2Q3/1R1R2K1 b - - 2 20",
      prompt: {
        en: "Black has pieces ready to jump. How does Black win a bishop?",
        es: "Las negras tienen piezas listas para saltar. ¿Cómo ganan un alfil?",
      },
      idea: {
        en: "Check which white piece guards the bishop on e3, and whether you can trade it.",
        es: "Mira qué pieza blanca cuida al alfil de e3 y si puedes cambiarla.",
      },
      explanation: {
        en: "The queen on e2 is the only guard of e3. Qxe2 Nxe2 removes her, and Nxe3 wins the bishop. After that, the knight also attacks the rook on d1.",
        es: "La dama de e2 es la única que cuida e3. Qxe2 Nxe2 la elimina y Nxe3 gana el alfil. Además, el caballo queda atacando la torre de d1.",
      },
      solutions: ["Qxe2"],
      line: ["Qxe2", "Nxe2", "Nxe3"],
      source: "lichess:qaDMG",
    },
    {
      id: "tactics-removing-defender/i-forced-recapture",
      stage: "independent",
      fen: "2r3k1/1p4pp/p3N1n1/3pq1b1/8/N5PP/PP2Q1P1/3R2K1 w - - 0 27",
      prompt: {
        en: "Black has just offered a queen trade. How does White win a piece?",
        es: "Las negras acaban de ofrecer el cambio de damas. ¿Cómo ganan una pieza las blancas?",
      },
      idea: {
        en: "Black's queen protects a bishop along the rank. Your knight is looking at that bishop.",
        es: "La dama negra protege un alfil por la fila. Tu caballo está mirando ese alfil.",
      },
      explanation: {
        en: "Qxe5 Nxe5 trades queens and removes the guard of g5. The knight on e6 then takes the bishop on g5.",
        es: "Qxe5 Nxe5 cambia las damas y elimina la defensa de g5. Después, el caballo de e6 toma el alfil de g5.",
      },
      solutions: ["Qxe5"],
      line: ["Qxe5", "Nxe5", "Nxg5"],
      source: "lichess:CfOpK",
    },
    {
      id: "tactics-removing-defender/a-bishop-for-knight",
      stage: "assessment",
      fen: "2k4r/ppp1n3/1b2bp1p/2B3p1/8/1NP3P1/PP2PPBP/3R2K1 b - - 3 21",
      prompt: {
        en: "Two bishops face each other on b6 and c5. How does Black win one?",
        es: "Dos alfiles se enfrentan en b6 y c5. ¿Cómo gana uno las negras?",
      },
      idea: {
        en: "White's bishop has one protector. Can one of your pieces capture that protector?",
        es: "El alfil blanco tiene un solo protector. ¿Alguna de tus piezas puede capturarlo?",
      },
      explanation: {
        en: "The knight on b3 is the only guard of c5. After Bxb3 axb3 Black plays Bxc5 and is a piece ahead. Bxc5 at once would only be a trade.",
        es: "El caballo de b3 es el único que cuida c5. Tras Bxb3 axb3 las negras juegan Bxc5 y quedan con una pieza de más. Bxc5 de inmediato sería solo un cambio.",
      },
      solutions: ["Bxb3"],
      line: ["Bxb3", "axb3", "Bxc5"],
      source: "lichess:wE6yr",
    },
    {
      id: "tactics-removing-defender/t-both-queens-hang",
      stage: "transfer",
      fen: "1rr3k1/p4ppp/3qp1b1/2Pn4/3P4/2QBP2P/P2N1PP1/R3R1K1 b - - 0 23",
      prompt: {
        en: "White's pawn attacks your queen on d6. Do you have to move her?",
        es: "El peón blanco ataca tu dama de d6. ¿Tienes que moverla?",
      },
      idea: {
        en: "Compare what you can take with what White can take. Then see what is left without a guard.",
        es: "Compara lo que puedes tomar con lo que pueden tomar las blancas. Luego mira qué queda sin defensa.",
      },
      explanation: {
        en: "Nxc3 takes White's queen, which was the guard of the bishop on d3. White takes your queen with the pawn, and Bxd3 wins that bishop. Moving the queen away would miss all of it.",
        es: "Nxc3 toma la dama blanca, que cuidaba al alfil de d3. Las blancas toman tu dama con el peón y Bxd3 gana ese alfil. Mover la dama dejaría pasar todo eso.",
      },
      solutions: ["Nxc3"],
      line: ["Nxc3", "cxd6", "Bxd3"],
      source: "lichess:8A1xV",
    },
  ],
  summary: {
    en: "When a target is protected, look at the protector. An equal trade can be the first step of a winning one.",
    es: "Cuando un objetivo está protegido, mira al protector. Un cambio parejo puede ser el primer paso para ganar material.",
  },
};

const trappedPieceLesson: Lesson = {
  id: "tactics-trapped-piece",
  module: "tactics",
  title: { en: "Trapping a piece", es: "Atrapar una pieza" },
  objectives: [
    {
      en: "Count the safe squares of an enemy piece.",
      es: "Contar las casillas seguras de una pieza rival.",
    },
    { en: "Take away the last one, then attack.", es: "Quitarle la última y luego atacar." },
  ],
  prerequisites: ["fundamentals-piece-values"],
  concepts: ["trapped-piece"],
  difficulty: 2,
  minutes: 14,
  intro: [
    {
      en: "A piece is trapped when it is attacked and every square it can reach loses material.",
      es: "Una pieza está atrapada cuando la atacan y todas las casillas a las que puede ir pierden material.",
    },
    {
      en: "Pawns are the best hunters. They cost little, so the piece usually cannot trade itself for them.",
      es: "Los peones son los mejores cazadores. Valen poco, así que la pieza normalmente no puede cambiarse por ellos.",
    },
    {
      en: "Edges and corners are dangerous. A bishop or knight there has fewer squares to escape.",
      es: "Los bordes y las esquinas son peligrosos. Ahí un alfil o un caballo tiene menos casillas para escapar.",
    },
  ],
  examples: [
    {
      id: "tactics-trapped-piece/example-edge-bishop",
      fen: "8/1k3p2/b7/P1K1P3/1P6/8/8/8 w - - 7 50",
      prompt: {
        en: "Black's bishop on a6 has its own king on b7.",
        es: "El alfil negro de a6 tiene a su propio rey en b7.",
      },
      line: ["b5", "Bxb5", "Kxb5"],
      notes: [
        {
          en: "The pawn attacks the bishop and takes away its diagonal. The king on b7 blocks the other one.",
          es: "El peón ataca al alfil y le cierra una diagonal. El rey de b7 tapa la otra.",
        },
        { en: "The bishop gets one pawn for itself.", es: "El alfil se lleva un peón." },
        { en: "White has won a bishop for a pawn.", es: "Las blancas ganaron un alfil por un peón." },
      ],
      explanation: {
        en: "The bishop had two diagonals. Its own king closed one and the pawn closed the other.",
        es: "El alfil tenía dos diagonales. Su propio rey cerraba una y el peón cerró la otra.",
      },
      source: "lichess:YNFE0",
    },
  ],
  demonstration: {
    id: "tactics-trapped-piece/demo",
    fen: "3k2nr/p4ppp/1bp5/4B3/1P6/5P2/P4P1P/RN4K1 w - - 0 19",
    prompt: {
      en: "The black rook on h8 has not moved, and its own pieces stand around it.",
      es: "La torre negra de h8 no se ha movido y está rodeada por sus propias piezas.",
    },
    line: ["Bxg7", "Ne7", "Bxh8"],
    notes: [
      {
        en: "White takes a pawn and attacks the rook. It has no move: g8 and h7 are occupied by its own side.",
        es: "Las blancas toman un peón y atacan la torre. No tiene jugadas: g8 y h7 están ocupadas por piezas propias.",
      },
      { en: "Black moves the knight, too late.", es: "Las negras mueven el caballo, pero es tarde." },
      { en: "White wins the rook.", es: "Las blancas ganan la torre." },
    ],
    explanation: {
      en: "A rook in the corner behind its own knight and pawn is easy to trap. The bishop on g7 needed no help.",
      es: "Una torre en la esquina, detrás de su caballo y su peón, es fácil de atrapar. El alfil en g7 no necesitó ayuda.",
    },
    source: "lichess:OOqxd",
  },
  exercises: [
    {
      id: "tactics-trapped-piece/g-pawn-hits-bishop",
      stage: "guided",
      fen: "r4rk1/ppp2ppp/3p2b1/3P4/2B1P2P/5P2/PPP5/R3K2R w KQ - 1 18",
      prompt: {
        en: "Black's bishop on g6 looks comfortable. How does White trap it?",
        es: "El alfil negro de g6 parece cómodo. ¿Cómo lo atrapan las blancas?",
      },
      idea: {
        en: "List the bishop's squares. A pawn attack leaves it with only bad ones.",
        es: "Haz una lista de las casillas del alfil. Un ataque de peón le deja solo casillas malas.",
      },
      explanation: {
        en: "h5 attacks the bishop. On f5 the pawn on e4 takes it, and if it takes on h5 the rook on h1 recaptures. After h6 hxg6 White is a piece up.",
        es: "h5 ataca al alfil. En f5 lo toma el peón de e4, y si captura en h5 recaptura la torre de h1. Tras h6 hxg6 las blancas tienen una pieza de más.",
      },
      solutions: ["h5"],
      line: ["h5", "h6", "hxg6"],
      source: "lichess:dukMa",
    },
    {
      id: "tactics-trapped-piece/i-king-hunts-rook",
      stage: "independent",
      fen: "2n5/1p3p1p/5R1k/p4P2/P6P/1P1BKP2/2P4r/8 b - - 0 35",
      prompt: {
        en: "White's rook has just given check on f6. Which king move wins it?",
        es: "La torre blanca acaba de dar jaque en f6. ¿Qué jugada de rey la gana?",
      },
      idea: {
        en: "The rook has many squares, but check each one. How many are guarded by pawns or the knight?",
        es: "La torre tiene muchas casillas, pero revisa cada una. ¿Cuántas vigilan los peones o el caballo?",
      },
      explanation: {
        en: "Kg7 attacks the rook. Squares on the sixth rank are guarded by the knight on c8 or by pawns, so it cannot escape. After Re6 the pawn takes it. Kh5 would walk away and let the rook live.",
        es: "Kg7 ataca la torre. Las casillas de la sexta fila están vigiladas por el caballo de c8 o por peones, así que no puede escapar. Tras Re6 la toma el peón. Kh5 la dejaría vivir.",
      },
      solutions: ["Kg7"],
      line: ["Kg7", "Re6", "fxe6"],
      source: "lichess:VVAjN",
    },
    {
      id: "tactics-trapped-piece/i-rook-in-the-middle",
      stage: "independent",
      fen: "r7/2k2p2/6p1/2RpP3/2p1bP1P/2P3K1/4N3/8 b - - 4 46",
      prompt: {
        en: "Black is in check on the c-file. Which reply also wins the rook?",
        es: "Las negras están en jaque por la columna c. ¿Qué respuesta gana además la torre?",
      },
      idea: {
        en: "Among the ways to escape, one attacks the checking piece.",
        es: "De las formas de escapar, una ataca a la pieza que da jaque.",
      },
      explanation: {
        en: "Kb6 attacks the rook on c5. If it takes on c4 or d5, a pawn or the bishop recaptures. If it goes to c8, the rook on a8 takes it.",
        es: "Kb6 ataca la torre de c5. Si toma en c4 o d5, recaptura un peón o el alfil. Si va a c8, la toma la torre de a8.",
      },
      solutions: ["Kb6"],
      line: ["Kb6", "Rc8", "Rxc8"],
      source: "lichess:VjysC",
    },
    {
      id: "tactics-trapped-piece/i-queen-at-the-edge",
      stage: "independent",
      fen: "2qr1r2/1p3ppk/2p2b1p/p1B1pP1Q/P5PP/2P5/1P3P2/R4RK1 b - - 2 27",
      prompt: {
        en: "White's queen on h5 is close to Black's king. Is she attacking or in danger?",
        es: "La dama blanca de h5 está cerca del rey negro. ¿Está atacando o está en peligro?",
      },
      idea: {
        en: "Count her safe squares before you worry. A pawn can ask her the question.",
        es: "Cuenta sus casillas seguras antes de preocuparte. Un peón puede hacerle la pregunta.",
      },
      explanation: {
        en: "g6 attacks the queen, and she has no safe square. The best she can do is take on h6, where the king recaptures. White loses the queen for a pawn.",
        es: "g6 ataca la dama y ella no tiene casilla segura. Lo mejor que puede hacer es tomar en h6, donde recaptura el rey. Las blancas pierden la dama por un peón.",
      },
      solutions: ["g6"],
      line: ["g6", "Qxh6+", "Kxh6"],
      source: "lichess:BWLef",
    },
    {
      id: "tactics-trapped-piece/a-shut-in",
      stage: "assessment",
      fen: "6k1/pp3pbb/2p4p/3p1pPP/5N2/2P2B2/PP3P2/6K1 w - - 1 28",
      prompt: {
        en: "Black's bishop on h7 is tucked away in the corner. How does White punish that?",
        es: "El alfil negro de h7 está escondido en la esquina. ¿Cómo lo castigan las blancas?",
      },
      idea: {
        en: "Close its only diagonal with a pawn that has support.",
        es: "Cierra su única diagonal con un peón que tenga apoyo.",
      },
      explanation: {
        en: "g6 attacks the bishop, which has no free square. After fxg6 hxg6 the second pawn attacks it again. After Bxg6 Nxg6 White has won the bishop for a couple of pawns.",
        es: "g6 ataca al alfil, que no tiene casillas libres. Tras fxg6 hxg6 el segundo peón lo ataca de nuevo. Tras Bxg6 Nxg6 las blancas ganaron el alfil por un par de peones.",
      },
      solutions: ["g6"],
      line: ["g6", "fxg6", "hxg6", "Bxg6", "Nxg6"],
      source: "lichess:8CY9t",
    },
    {
      id: "tactics-trapped-piece/t-corner-in-ending",
      stage: "transfer",
      fen: "8/6pk/4p2p/5p2/1p3P2/p3K1P1/7P/B7 b - - 1 35",
      prompt: {
        en: "In this ending White's bishop on a1 stops the pawns. Or does it? Find Black's win.",
        es: "En este final el alfil blanco de a1 frena los peones. ¿O no? Encuentra la victoria negra.",
      },
      idea: {
        en: "The bishop has a single way out of the corner. A pawn can close it.",
        es: "El alfil tiene una sola salida de la esquina. Un peón puede cerrarla.",
      },
      explanation: {
        en: "b3 threatens to play b2, where the pawn on a3 supports it. After Kd2 b2 the bishop is attacked and locked in, so White has to give it up for the pawn.",
        es: "b3 amenaza jugar b2, donde lo apoya el peón de a3. Tras Kd2 b2 el alfil está atacado y encerrado, y las blancas tienen que entregarlo por el peón.",
      },
      solutions: ["b3"],
      line: ["b3", "Kd2", "b2", "Bxb2", "axb2"],
      source: "lichess:DX9Gr",
    },
  ],
  summary: {
    en: "Before you attack a piece, count its exits. Attack it when the number is zero.",
    es: "Antes de atacar una pieza, cuenta sus salidas. Atácala cuando el número sea cero.",
  },
};

const backRankLesson: Lesson = {
  id: "tactics-back-rank",
  module: "tactics",
  title: { en: "Back-rank mate", es: "El mate de pasillo" },
  objectives: [
    {
      en: "See when a king is locked in behind its own pawns.",
      es: "Ver cuándo un rey está encerrado detrás de sus peones.",
    },
    {
      en: "Remove or overload the pieces that guard the last rank.",
      es: "Eliminar o sobrecargar las piezas que cuidan la última fila.",
    },
  ],
  prerequisites: ["fundamentals-checkmate"],
  concepts: ["back-rank"],
  difficulty: 2,
  minutes: 13,
  intro: [
    {
      en: "After castling, the three pawns in front of the king protect it. They also block its way out.",
      es: "Después del enroque, los tres peones delante del rey lo protegen. También le cierran la salida.",
    },
    {
      en: "A rook or queen that reaches the last rank with check can be mate. There are two main defenses: a piece that guards that rank, or an escape square made by a pawn move such as h3.",
      es: "Una torre o una dama que llega con jaque a la última fila puede dar mate. Hay dos defensas principales: una pieza que cuide esa fila o abrirle al rey una salida con un peón, como h3.",
    },
    {
      en: "So count: how many of your pieces can reach the last rank, and how many defend it?",
      es: "Entonces cuenta: ¿cuántas de tus piezas llegan a la última fila y cuántas la defienden?",
    },
  ],
  examples: [
    {
      id: "tactics-back-rank/example-block-fails",
      fen: "5k2/5p2/3N2p1/6n1/8/6R1/r4RPP/7K b - - 0 41",
      prompt: {
        en: "White has just captured on f2 with the rook, and Black could take it. First look at White's king on h1.",
        es: "Las blancas acaban de capturar en f2 con la torre, y se puede tomar. Pero antes mira el rey blanco de h1.",
      },
      line: ["Ra1+", "Rf1", "Rxf1#"],
      notes: [
        {
          en: "Check on the first rank. The pawns on g2 and h2 shut the king in.",
          es: "Jaque en la primera fila. Los peones de g2 y h2 encierran al rey.",
        },
        { en: "The rook has to block.", es: "La torre tiene que tapar." },
        { en: "Mate.", es: "Mate." },
      ],
      explanation: {
        en: "Taking the rook on f2 only wins material. The back rank gives mate in two.",
        es: "Tomar la torre de f2 solo gana material. La última fila da mate en dos.",
      },
      source: "lichess:ObuMW",
    },
  ],
  demonstration: {
    id: "tactics-back-rank/demo",
    fen: "2r3k1/6pp/8/4Pp2/3P4/p7/P1R2PPP/1rR3K1 b - - 0 37",
    prompt: {
      en: "Black's rooks on b1 and c8 both look towards c1. White has rooks on c1 and c2. Count attackers and defenders.",
      es: "Las torres negras de b1 y c8 apuntan a c1. Las blancas tienen torres en c1 y c2. Cuenta atacantes y defensores.",
    },
    line: ["Rxc1+", "Rxc1", "Rxc1#"],
    notes: [
      { en: "The first rook captures with check.", es: "La primera torre captura con jaque." },
      {
        en: "White has one defender, and it recaptures.",
        es: "Las blancas tienen un defensor, que recaptura.",
      },
      {
        en: "The second rook finishes. The pawns on f2, g2 and h2 leave no exit.",
        es: "La segunda torre remata. Los peones de f2, g2 y h2 no dejan salida.",
      },
    ],
    explanation: {
      en: "Two attackers beat one defender on the last rank.",
      es: "En la última fila, dos atacantes le ganan a un defensor.",
    },
    source: "lichess:qpzzI",
  },
  exercises: [
    {
      id: "tactics-back-rank/g-check-first",
      stage: "guided",
      fen: "rn4k1/p4ppp/2p5/1pB1N3/6P1/2Pb2nq/PP1K1Q2/R7 w - - 0 24",
      prompt: {
        en: "Can White reach Black's back rank with tempo?",
        es: "¿Pueden las blancas llegar con ventaja de tiempo a la última fila negra?",
      },
      idea: {
        en: "Push the king into the corner first. Your knight on e5 supports the entry square.",
        es: "Primero empuja al rey a la esquina. Tu caballo de e5 apoya la casilla de entrada.",
      },
      explanation: {
        en: "Qxf7+ is protected by the knight on e5, so the king must go to h8. Then Qe8 is mate: the knight on b8 cuts off the rook on a8.",
        es: "Qxf7+ está protegida por el caballo de e5, así que el rey debe ir a h8. Entonces Qe8 es mate: el caballo de b8 le tapa el paso a la torre de a8.",
      },
      solutions: ["Qxf7+"],
      line: ["Qxf7+", "Kh8", "Qe8#"],
      source: "lichess:DQgQW",
    },
    {
      id: "tactics-back-rank/i-open-the-file",
      stage: "independent",
      fen: "5rk1/1p4pp/p7/4nN2/B5n1/2P5/PP1r4/R4RK1 w - - 2 31",
      prompt: {
        en: "White's own knight stands in the way on f5. Where should it go?",
        es: "El caballo blanco de f5 estorba. ¿A dónde debe ir?",
      },
      idea: {
        en: "Leave the f-file with check so Black has no time to defend the rook.",
        es: "Deja la columna f con jaque para que las negras no tengan tiempo de defender la torre.",
      },
      explanation: {
        en: "Ne7+ opens the f-file for the rook on f1 and drives the king to h8. The knight also covers g8, so Rxf8 is mate.",
        es: "Ne7+ abre la columna f para la torre de f1 y manda al rey a h8. El caballo también controla g8, así que Rxf8 es mate.",
      },
      solutions: ["Ne7+"],
      line: ["Ne7+", "Kh8", "Rxf8#"],
      source: "lichess:qczpZ",
    },
    {
      id: "tactics-back-rank/i-queenside-king",
      stage: "independent",
      fen: "1k6/1p6/2r1p3/3p1p2/1Q6/5P2/PPP2qPP/1K2R3 b - - 6 36",
      prompt: {
        en: "White castled long and the king is on b1. How does Black break in?",
        es: "El rey blanco está en b1, en el flanco de dama. ¿Cómo entran las negras?",
      },
      idea: {
        en: "Your queen and rook both aim at the c-file. The queen can be the piece you give up.",
        es: "Tu dama y tu torre apuntan a la columna c. La dama puede ser la pieza que entregas.",
      },
      explanation: {
        en: "Qxc2+ sends the king to a1. Qc1+ forces the rook on e1 to capture, and the rook on c6 recaptures with mate. The pawns on a2 and b2 lock the king in.",
        es: "Qxc2+ manda al rey a a1. Qc1+ obliga a la torre de e1 a capturar, y la torre de c6 recaptura con mate. Los peones de a2 y b2 encierran al rey.",
      },
      solutions: ["Qxc2+"],
      line: ["Qxc2+", "Ka1", "Qc1+", "Rxc1", "Rxc1#"],
      source: "lichess:HK2RO",
    },
    {
      id: "tactics-back-rank/i-before-they-mate",
      stage: "independent",
      fen: "2k4r/ppp3Q1/4p3/8/8/6pq/PP3P2/3R2K1 w - - 0 27",
      prompt: {
        en: "Black threatens mate next to White's king. White has one chance. What is it?",
        es: "Las negras amenazan mate junto al rey blanco. Las blancas tienen una oportunidad. ¿Cuál es?",
      },
      idea: {
        en: "Every move must be a check. Black's king has pawns on a7, b7 and c7.",
        es: "Cada jugada debe ser jaque. El rey negro tiene peones en a7, b7 y c7.",
      },
      explanation: {
        en: "Qd7+ Kb8 Qd8+ forces the rook on h8 to capture on d8, and the rook on d1 recaptures with mate. Taking the rook on h8 first does not stop Black's attack.",
        es: "Qd7+ Kb8 Qd8+ obliga a la torre de h8 a capturar en d8, y la torre de d1 recaptura con mate. Tomar antes la torre de h8 no detiene el ataque negro.",
      },
      solutions: ["Qd7+"],
      line: ["Qd7+", "Kb8", "Qd8+", "Rxd8", "Rxd8#"],
      source: "lichess:ERQiG",
    },
    {
      id: "tactics-back-rank/a-queen-for-guard",
      stage: "assessment",
      fen: "4rrk1/1b3ppp/p5n1/1p1p4/3B2q1/1PP3QR/P1B2PPP/3R2K1 b - - 6 23",
      prompt: {
        en: "A single white rook guards the back rank. How does Black get rid of that guard?",
        es: "Una sola torre blanca cuida su última fila. ¿Cómo la eliminan las negras?",
      },
      idea: {
        en: "A guard can be captured, even by the queen, if what follows is mate.",
        es: "Un guardián se puede capturar, incluso con la dama, si lo que sigue es mate.",
      },
      explanation: {
        en: "Qxd1+ removes the rook. The bishop on c2 has to recapture, and Re1 is mate. The bishop on d1 does not guard e1.",
        es: "Qxd1+ elimina la torre. El alfil de c2 tiene que recapturar y Re1 es mate. El alfil en d1 no controla e1.",
      },
      solutions: ["Qxd1+"],
      line: ["Qxd1+", "Bxd1", "Re1#"],
      source: "lichess:inNsE",
    },
    {
      id: "tactics-back-rank/t-with-a-block",
      stage: "transfer",
      fen: "4r1k1/2p3pp/p1p2n2/3N1p2/2q2P2/5Q2/PB4PP/2R4K b - - 0 22",
      prompt: {
        en: "Black's queen on c4 is attacked. Is there something stronger than saving her?",
        es: "La dama negra está atacada en c4. ¿Hay algo más fuerte que salvarla?",
      },
      idea: {
        en: "White's rook is the last guard of the first rank. The king on h1 has no escape square.",
        es: "La torre blanca es la última guardia de la primera fila. El rey de h1 no tiene una casilla de escape.",
      },
      explanation: {
        en: "Qxc1+ draws the bishop from b2 to c1. Re1+ follows, White can only block with the queen on f1, and Rxf1 is mate.",
        es: "Qxc1+ lleva al alfil de b2 a c1. Sigue Re1+, las blancas solo pueden tapar con la dama en f1 y Rxf1 es mate.",
      },
      solutions: ["Qxc1+"],
      line: ["Qxc1+", "Bxc1", "Re1+", "Qf1", "Rxf1#"],
      source: "lichess:RXHIe",
    },
  ],
  summary: {
    en: "Check both back ranks on every move. A king without an exit turns any rook check into a possible mate.",
    es: "Revisa la última fila de cada bando en cada jugada. Un rey sin salida convierte cualquier jaque de torre en un posible mate.",
  },
};

const deflectionLesson: Lesson = {
  id: "tactics-deflection",
  module: "tactics",
  title: { en: "Deflection", es: "La desviación" },
  objectives: [
    {
      en: "Find a piece that is guarding something important.",
      es: "Encontrar una pieza que cuida algo importante.",
    },
    { en: "Force it to leave that job.", es: "Obligarla a abandonar esa tarea." },
  ],
  prerequisites: ["tactics-removing-defender"],
  concepts: ["deflection"],
  difficulty: 3,
  minutes: 15,
  intro: [
    {
      en: "Deflection means forcing a defender away from its post. You do not capture the defender. You make it capture something or answer a check.",
      es: "Desviar es obligar a un defensor a dejar su puesto. No lo capturas: haces que él capture algo o que responda a un jaque.",
    },
    {
      en: "It often costs material for one move. The value of what is left without a guard must be higher.",
      es: "A menudo cuesta material durante una jugada. Lo que queda sin defensa tiene que valer más.",
    },
  ],
  examples: [
    {
      id: "tactics-deflection/example-rook-check",
      fen: "r1r3k1/pQ2pp1p/2q2bp1/8/5B2/7P/5PP1/3RR1K1 w - - 4 24",
      prompt: {
        en: "The queens on b7 and c6 face each other. Black's queen is protected by the rook on c8.",
        es: "Las damas de b7 y c6 se enfrentan. La torre de c8 protege a la dama negra.",
      },
      line: ["Rd8+", "Rxd8", "Qxc6"],
      notes: [
        { en: "White offers a rook with check.", es: "Las blancas ofrecen una torre con jaque." },
        {
          en: "The rook from c8 captures and leaves the c-file.",
          es: "La torre de c8 captura y deja la columna c.",
        },
        { en: "Black's queen is no longer protected.", es: "La dama negra ya no tiene defensa." },
      ],
      explanation: {
        en: "The rook on c8 had one job: guarding c6. The check on d8 pulled it away. White gave a rook for a queen.",
        es: "La torre de c8 tenía una tarea: cuidar c6. El jaque en d8 la sacó de ahí. Las blancas dieron una torre por la dama.",
      },
      source: "lichess:3RnzQ",
    },
  ],
  demonstration: {
    id: "tactics-deflection/demo",
    fen: "3r2k1/1p3pp1/5n1p/1Q2q3/N7/4P2P/5PP1/1R4K1 b - - 1 30",
    prompt: {
      en: "White's queen on b5 is protected by the rook on b1. Pull that rook away.",
      es: "La torre de b1 protege a la dama blanca de b5. Sácala de ahí.",
    },
    line: ["Rd1+", "Rxd1", "Qxb5"],
    notes: [
      { en: "Check on the back rank.", es: "Jaque en la última fila." },
      { en: "The rook captures and leaves the b-file.", es: "La torre captura y deja la columna b." },
      { en: "Black takes the queen.", es: "Las negras toman la dama." },
    ],
    explanation: {
      en: "Trading queens at once would have been equal. The check first made the difference.",
      es: "Cambiar las damas de inmediato habría sido parejo. El jaque previo marcó la diferencia.",
    },
    source: "lichess:NXsKv",
  },
  exercises: [
    {
      id: "tactics-deflection/g-d-file-guard",
      stage: "guided",
      fen: "3r2k1/p4pp1/1p5p/2p5/5Q1P/6P1/PP1q1PK1/4R3 w - - 2 30",
      prompt: {
        en: "White can trade queens on d2. How can White win the queen instead?",
        es: "Las blancas pueden cambiar damas en d2. ¿Cómo pueden ganar la dama?",
      },
      idea: {
        en: "Black's queen has one protector, on d8. What would make it leave the d-file?",
        es: "La dama negra tiene un solo protector, en d8. ¿Qué lo haría dejar la columna d?",
      },
      explanation: {
        en: "Re8+ attacks the king. When the rook on d8 captures, it leaves the d-file and Qxd2 wins the queen. If the king steps to h7, Qf5+ g6 Qxf7# is mate.",
        es: "Re8+ da jaque. Cuando la torre de d8 captura, deja la columna d y Qxd2 gana la dama. Si el rey va a h7, Qf5+ g6 Qxf7# es mate.",
      },
      solutions: ["Re8+"],
      line: ["Re8+", "Rxe8", "Qxd2"],
      source: "lichess:avLoK",
    },
    {
      id: "tactics-deflection/i-guard-of-h2",
      stage: "independent",
      fen: "7r/1b1Qbpk1/pp4p1/4pp1n/2P1P3/1PN2P1r/P3B1RP/6RK b - - 0 28",
      prompt: {
        en: "White has just captured on d7. Forget the material: how does Black mate?",
        es: "Las blancas acaban de capturar en d7. Olvida el material: ¿cómo dan mate las negras?",
      },
      idea: {
        en: "The rook on g2 is guarding h2. Give it something else to do, with check.",
        es: "La torre de g2 cuida h2. Dale otra cosa que hacer, con jaque.",
      },
      explanation: {
        en: "Ng3+ forces the rook on g2 to capture the knight. Now h2 is guarded only by the king, and Rxh2 is mate because the rook on h8 supports it.",
        es: "Ng3+ obliga a la torre de g2 a capturar el caballo. Ahora h2 solo la cuida el rey, y Rxh2 es mate porque la torre de h8 la apoya.",
      },
      solutions: ["Ng3+"],
      line: ["Ng3+", "Rxg3", "Rxh2#"],
      source: "lichess:1jrwa",
    },
    {
      id: "tactics-deflection/i-king-in-corner",
      stage: "independent",
      fen: "6k1/8/4q1p1/p3Q3/6P1/P7/1P1r4/K3R3 b - - 0 46",
      prompt: {
        en: "The queens face each other on e5 and e6. Black moves. What is better than trading?",
        es: "Las damas se enfrentan en e5 y e6. Juegan las negras. ¿Qué es mejor que cambiarlas?",
      },
      idea: {
        en: "White's rook on e1 has two duties. Use a check on the first rank.",
        es: "La torre blanca de e1 tiene dos tareas. Usa un jaque en la primera fila.",
      },
      explanation: {
        en: "Rd1+ must be answered by Rxd1, the only legal move. Then nothing protects the queen on e5 and Black takes her.",
        es: "A Rd1+ solo se puede responder con Rxd1, la única jugada legal. Entonces nada protege a la dama de e5 y las negras la toman.",
      },
      solutions: ["Rd1+"],
      line: ["Rd1+", "Rxd1", "Qxe5"],
      source: "lichess:fwodw",
    },
    {
      id: "tactics-deflection/i-open-the-g-file",
      stage: "independent",
      fen: "5br1/pp4rk/3p3p/2p1BP2/2P1n2P/4N3/PP4RN/6RK b - - 0 29",
      prompt: {
        en: "Black's rooks are doubled on the g-file, but a white rook blocks them. How does Black open the way?",
        es: "Las torres negras están dobladas en la columna g, pero una torre blanca las frena. ¿Cómo abren el camino?",
      },
      idea: {
        en: "The rook on g2 is a wall. A knight check can make it move.",
        es: "La torre de g2 es un muro. Un jaque de caballo puede hacer que se mueva.",
      },
      explanation: {
        en: "Nf2+ can only be answered by Rxf2. The g-file is now open and Rxg1 is mate, because the rook on g8 protects the rook that gives mate.",
        es: "A Nf2+ solo se puede responder con Rxf2. La columna g queda abierta y Rxg1 es mate, porque la torre de g8 protege a la que da mate.",
      },
      solutions: ["Nf2+"],
      line: ["Nf2+", "Rxf2", "Rxg1#"],
      source: "lichess:OBUDp",
    },
    {
      id: "tactics-deflection/a-bishop-guards-h6",
      stage: "assessment",
      fen: "r4r2/p4pbk/3p2pp/2qN4/2p5/4Q3/1PP5/2K4R w - - 2 33",
      prompt: {
        en: "White is far behind in material, but the h-file is open. How does White break through?",
        es: "Las blancas tienen mucho material de menos, pero la columna h está abierta. ¿Cómo rompen?",
      },
      idea: {
        en: "One black piece holds h6. Lure it to another square with check.",
        es: "Una pieza negra sostiene h6. Atráela a otra casilla con jaque.",
      },
      explanation: {
        en: "Nf6+ makes the bishop on g7 capture, and it stops guarding h6. Then Qxh6+ Kg8 Qh7 is mate, supported by the rook on h1.",
        es: "Nf6+ hace que el alfil de g7 capture y deje de cuidar h6. Luego Qxh6+ Kg8 Qh7 es mate, con apoyo de la torre de h1.",
      },
      solutions: ["Nf6+"],
      line: ["Nf6+", "Bxf6", "Qxh6+", "Kg8", "Qh7#"],
      source: "lichess:350qP",
    },
    {
      id: "tactics-deflection/t-guard-of-a-rook",
      stage: "transfer",
      fen: "3r3k/pp1r2p1/1q5p/8/4Q3/2Bn1P2/PP4PP/3R1R1K b - - 5 28",
      prompt: {
        en: "Black's knight on d3 is in the middle of everything. Which jump wins the most?",
        es: "El caballo negro de d3 está en medio de todo. ¿Qué salto gana más?",
      },
      idea: {
        en: "The rook on f1 is the only guard of the other white rook. A check can pull it away.",
        es: "La torre de f1 es la única que cuida a la otra torre blanca. Un jaque puede sacarla.",
      },
      explanation: {
        en: "Nf2+ attacks the king and the queen on e4. If the rook on f1 captures, the rook on d1 has lost its guard and Rxd1+ wins it with check. If the king moves, the knight takes the queen.",
        es: "Nf2+ ataca al rey y a la dama de e4. Si la torre de f1 captura, la torre de d1 se queda sin defensa y Rxd1+ la gana con jaque. Si el rey se mueve, el caballo toma la dama.",
      },
      solutions: ["Nf2+"],
      line: ["Nf2+", "Rxf2", "Rxd1+"],
      source: "lichess:bsVR2",
    },
  ],
  summary: {
    en: "Name the job of each defender. Then look for a check or a capture that makes it leave.",
    es: "Di cuál es la tarea de cada defensor. Luego busca un jaque o una captura que lo haga irse.",
  },
};

const overloadingLesson: Lesson = {
  id: "tactics-overloading",
  module: "tactics",
  title: { en: "The overloaded piece", es: "La pieza sobrecargada" },
  objectives: [
    {
      en: "Notice when one piece has two defensive jobs.",
      es: "Notar cuándo una pieza tiene dos tareas defensivas.",
    },
    {
      en: "Make it do the first job so it fails at the second.",
      es: "Obligarla a cumplir la primera para que falle en la segunda.",
    },
  ],
  prerequisites: ["tactics-removing-defender"],
  concepts: ["overloading"],
  difficulty: 3,
  minutes: 14,
  intro: [
    {
      en: "A piece is overloaded when it guards two things at once. It can recapture in one place, but then the other place is open.",
      es: "Una pieza está sobrecargada cuando cuida dos cosas a la vez. Puede recapturar en un lugar, pero entonces el otro queda abierto.",
    },
    {
      en: "Look at every enemy defender and list its duties. If the list has two items, capture on one of them.",
      es: "Mira cada defensor rival y haz una lista de sus tareas. Si tiene dos, captura en una de ellas.",
    },
  ],
  examples: [
    {
      id: "tactics-overloading/example-rook-two-jobs",
      fen: "3r1rk1/pqn2ppp/1p6/2p5/5PN1/4PQP1/PP5P/3R1RK1 b - - 4 20",
      prompt: {
        en: "White's rook on f1 guards the queen on f3 and the rook on d1.",
        es: "La torre blanca de f1 cuida la dama de f3 y la torre de d1.",
      },
      line: ["Qxf3", "Rxf3", "Rxd1+"],
      notes: [
        {
          en: "Black takes the queen, the first thing the rook was guarding.",
          es: "Las negras toman la dama, lo primero que cuidaba la torre.",
        },
        {
          en: "The rook recaptures and leaves the first rank.",
          es: "La torre recaptura y deja la primera fila.",
        },
        { en: "The rook on d1 has lost its guard.", es: "La torre de d1 se quedó sin defensa." },
      ],
      explanation: {
        en: "The rook on f1 did its first job and had to abandon the second. Black wins a whole rook.",
        es: "La torre de f1 cumplió su primera tarea y tuvo que abandonar la segunda. Las negras ganan una torre entera.",
      },
      source: "lichess:yCoFB",
    },
  ],
  demonstration: {
    id: "tactics-overloading/demo",
    fen: "3r1rk1/pp5p/n1p2qp1/5b2/N1P2p2/1PQ4P/P3PPB1/3R1RK1 w - - 0 19",
    prompt: {
      en: "Black's rook on f8 guards f6 and d8. Test it.",
      es: "La torre negra de f8 cuida f6 y d8. Ponla a prueba.",
    },
    line: ["Qxf6", "Rxf6", "Rxd8+"],
    notes: [
      { en: "White trades queens on f6.", es: "Las blancas cambian damas en f6." },
      {
        en: "The rook must leave the back rank to recapture.",
        es: "La torre tiene que dejar la última fila para recapturar.",
      },
      { en: "White takes the rook on d8 with check.", es: "Las blancas toman la torre de d8 con jaque." },
    ],
    explanation: {
      en: "The capture of the queen could not be ignored, so the rook had no good choice.",
      es: "La captura de la dama no se podía ignorar, así que la torre no tenía una buena opción.",
    },
    source: "lichess:FMLmr",
  },
  exercises: [
    {
      id: "tactics-overloading/g-knight-two-jobs",
      stage: "guided",
      fen: "3r1rk1/p5pp/8/1p4b1/6q1/P1PR2P1/1P2QP2/2N2RK1 b - - 2 30",
      prompt: {
        en: "One white piece protects both the queen and a rook. How does Black exploit it?",
        es: "Una sola pieza blanca protege la dama y una torre. ¿Cómo lo aprovechan las negras?",
      },
      idea: {
        en: "Find the piece with two jobs near the first rank, and make it recapture.",
        es: "Encuentra la pieza con dos tareas cerca de la primera fila y hazla recapturar.",
      },
      explanation: {
        en: "The knight on c1 guards e2 and d3. After Qxe2 Nxe2 it no longer protects the rook, and Rxd3 wins it.",
        es: "El caballo de c1 cuida e2 y d3. Tras Qxe2 Nxe2 ya no protege la torre, y Rxd3 la gana.",
      },
      solutions: ["Qxe2"],
      line: ["Qxe2", "Nxe2", "Rxd3"],
      source: "lichess:YCSdC",
    },
    {
      id: "tactics-overloading/i-queen-two-jobs",
      stage: "independent",
      fen: "8/5ppk/4p2p/p2pP3/1r1N3P/1q6/2RQ1PPK/8 b - - 9 35",
      prompt: {
        en: "White's queen on d2 is protecting two pieces. How does Black punish that?",
        es: "La dama blanca de d2 protege dos piezas. ¿Cómo lo castigan las negras?",
      },
      idea: {
        en: "You can give up a rook for a knight if the queen has to recapture.",
        es: "Puedes entregar una torre por un caballo si la dama tiene que recapturar.",
      },
      explanation: {
        en: "The queen guards the knight on d4 and the rook on c2. After Rxd4 Qxd4 the rook is alone and Qxc2 wins it. Black gains a knight in total.",
        es: "La dama cuida el caballo de d4 y la torre de c2. Tras Rxd4 Qxd4 la torre queda sola y Qxc2 la gana. En total, las negras ganan un caballo.",
      },
      solutions: ["Rxd4"],
      line: ["Rxd4", "Qxd4", "Qxc2"],
      source: "lichess:dyTx7",
    },
    {
      id: "tactics-overloading/i-rook-and-knight",
      stage: "independent",
      fen: "4r3/pk1nr3/1pp1q2p/8/4QBn1/1PP5/P5PP/3R1R1K w - - 10 36",
      prompt: {
        en: "Black's rook on e7 looks solid. Which two things does it guard, and how does White use that?",
        es: "La torre negra de e7 parece sólida. ¿Qué dos cosas cuida y cómo lo aprovechan las blancas?",
      },
      idea: {
        en: "One duty is on its file and the other on its rank. Start with the most valuable piece.",
        es: "Una tarea está en su columna y la otra en su fila. Empieza por la pieza de más valor.",
      },
      explanation: {
        en: "The rook guards the queen on e6 and the knight on d7. Qxe6 Rxe6 pulls it off the seventh rank, and Rxd7+ wins the knight with check.",
        es: "La torre cuida la dama de e6 y el caballo de d7. Qxe6 Rxe6 la saca de la séptima fila y Rxd7+ gana el caballo con jaque.",
      },
      solutions: ["Qxe6"],
      line: ["Qxe6", "Rxe6", "Rxd7+"],
      source: "lichess:koNaI",
    },
    {
      id: "tactics-overloading/i-give-the-exchange",
      stage: "independent",
      fen: "2r1nrk1/R4ppp/3b4/8/4q3/1QN1B1P1/P4P1P/1R4K1 b - - 1 27",
      prompt: {
        en: "White's queen on b3 has a knight and a rook to look after. What should Black take first?",
        es: "La dama blanca de b3 tiene que cuidar un caballo y una torre. ¿Qué deben tomar primero las negras?",
      },
      idea: {
        en: "If you take the rook first, the queen simply recaptures. Try the other target.",
        es: "Si tomas primero la torre, la dama simplemente recaptura. Prueba con el otro objetivo.",
      },
      explanation: {
        en: "Rxc3 makes the queen leave the b-file. After Qxc3 the rook on b1 is unprotected and Qxb1+ takes it with check.",
        es: "Rxc3 hace que la dama deje la columna b. Tras Qxc3 la torre de b1 queda sin defensa y Qxb1+ la toma con jaque.",
      },
      solutions: ["Rxc3"],
      line: ["Rxc3", "Qxc3", "Qxb1+"],
      source: "lichess:PztwC",
    },
    {
      id: "tactics-overloading/a-guard-of-the-corner",
      stage: "assessment",
      fen: "rr6/2k4n/3p1p1N/2pPp1pP/2p1P1P1/2P2P1R/PRbB4/K7 b - - 2 39",
      prompt: {
        en: "White's king on a1 depends on the rook on b2. How does Black finish?",
        es: "El rey blanco de a1 depende de la torre de b2. ¿Cómo rematan las negras?",
      },
      idea: {
        en: "That rook guards a pawn next to the king and also closes the b-file. It cannot do both.",
        es: "Esa torre cuida un peón junto al rey y además cierra la columna b. No puede hacer las dos cosas.",
      },
      explanation: {
        en: "After Rxa2+ Rxa2 the b-file is open, and Rb1 is mate with the bishop on c2 protecting the rook. If the king takes on a2, the other rook mates on a8.",
        es: "Tras Rxa2+ Rxa2 la columna b queda abierta y Rb1 es mate, con el alfil de c2 protegiendo la torre. Si el rey toma en a2, la otra torre da mate en a8.",
      },
      solutions: ["Rxa2+"],
      line: ["Rxa2+", "Rxa2", "Rb1#"],
      source: "lichess:uCUcD",
    },
    {
      id: "tactics-overloading/t-win-with-queen-down",
      stage: "transfer",
      fen: "8/4QB2/pk1p4/1p1Pb3/7P/3b4/PPr5/KRR5 b - - 5 34",
      prompt: {
        en: "White is far ahead in material. Can Black still win by force?",
        es: "Las blancas tienen mucho material de más. ¿Pueden ganar las negras por la fuerza?",
      },
      idea: {
        en: "The rook on b1 guards a pawn and another rook. Overload it with a check.",
        es: "La torre de b1 cuida un peón y otra torre. Sobrecárgala con un jaque.",
      },
      explanation: {
        en: "Bxb2+ forces the rook on b1 to capture, so it no longer guards c1. After Rxc1+ Rb1 Rxb1 it is mate: the bishop on d3 protects the rook.",
        es: "Bxb2+ obliga a la torre de b1 a capturar, y deja de cuidar c1. Tras Rxc1+ Rb1 Rxb1 es mate: el alfil de d3 protege la torre.",
      },
      solutions: ["Bxb2+"],
      line: ["Bxb2+", "Rxb2", "Rxc1+", "Rb1", "Rxb1#"],
      source: "lichess:4IAbz",
    },
  ],
  summary: {
    en: "Two duties, one move. Find the busy defender and make it choose.",
    es: "Dos tareas, una jugada. Encuentra al defensor ocupado y oblígalo a elegir.",
  },
};

const decoyLesson: Lesson = {
  id: "tactics-decoy",
  module: "tactics",
  title: { en: "The decoy", es: "La atracción" },
  objectives: [
    { en: "Lure an enemy piece onto a bad square.", es: "Atraer una pieza rival a una casilla mala." },
    {
      en: "See the fork, skewer or mate that waits there.",
      es: "Ver la horquilla, la enfilada o el mate que la espera ahí.",
    },
  ],
  prerequisites: ["tactics-fork", "tactics-skewer"],
  concepts: ["decoy"],
  difficulty: 3,
  minutes: 15,
  intro: [
    {
      en: "A decoy is a sacrifice that brings an enemy piece to a square where something bad happens to it.",
      es: "La atracción es un sacrificio que lleva una pieza rival a una casilla donde le pasa algo malo.",
    },
    {
      en: "Compare it with deflection. In a deflection the important square is the one the piece leaves. In a decoy it is the one where it arrives.",
      es: "Compárala con la desviación. En la desviación importa la casilla que la pieza abandona. En la atracción importa la casilla a la que llega.",
    },
    {
      en: "To find one, imagine your tactic works already. Where would the king or queen have to stand? Then find a way to bring it there.",
      es: "Para encontrarla, imagina que tu táctica ya funciona. ¿Dónde tendría que estar el rey o la dama? Luego busca cómo llevarlos ahí.",
    },
  ],
  examples: [
    {
      id: "tactics-decoy/example-promotion",
      fen: "R7/P5kp/6p1/1n6/3b1p2/8/6PP/7K w - - 1 34",
      prompt: {
        en: "White's rook stands in front of its own pawn on a7. The black bishop on d4 and knight on b5 both attack that pawn.",
        es: "La torre blanca está delante de su propio peón de a7. El alfil negro de d4 y el caballo de b5 atacan ese peón.",
      },
      line: ["Rg8+", "Kxg8", "a8=Q+"],
      notes: [
        { en: "The rook leaves a8 with check.", es: "La torre deja a8 con jaque." },
        { en: "The king is drawn to the last rank.", es: "El rey es atraído a la última fila." },
        {
          en: "The pawn promotes with check, so Black has no time to react.",
          es: "El peón corona con jaque y las negras no tienen tiempo de reaccionar.",
        },
      ],
      explanation: {
        en: "If the king had not been on g8, the new queen would not give check. The sacrifice gained the needed tempo and cleared a8.",
        es: "La torre liberó a8 y llevó al rey a la fila de coronación. Por eso la nueva dama nace con jaque.",
      },
      source: "lichess:WpdOP",
    },
  ],
  demonstration: {
    id: "tactics-decoy/demo",
    fen: "4r1k1/1p4pp/2p2p2/2Pp1P2/1P1P4/3N2QP/1B4PK/4q3 b - - 4 29",
    prompt: {
      en: "The queens face each other on e1 and g3. Think about a fork with the rook on e8.",
      es: "Las damas se enfrentan en e1 y g3. Piensa en una horquilla con la torre de e8.",
    },
    line: ["Qxg3+", "Kxg3", "Re3+", "Kf2", "Rxd3"],
    notes: [
      { en: "Black takes the queen with check.", es: "Las negras toman la dama con jaque." },
      { en: "The king arrives on g3.", es: "El rey llega a g3." },
      {
        en: "Now king and knight stand on the same rank.",
        es: "Ahora el rey y el caballo están en la misma fila.",
      },
      { en: "The king moves away.", es: "El rey se aparta." },
      { en: "The knight falls.", es: "El caballo cae." },
    ],
    explanation: {
      en: "The queen trade brought the king to the third rank. That is what made the rook fork possible.",
      es: "El cambio de damas llevó al rey a la tercera fila. Eso hizo posible la horquilla de torre.",
    },
    source: "lichess:HFTSN",
  },
  exercises: [
    {
      id: "tactics-decoy/g-rook-to-d5",
      stage: "guided",
      fen: "4N1k1/5p2/3Q2p1/pP1q1r2/P7/8/KP6/8 w - - 2 45",
      prompt: {
        en: "White can trade queens. Which piece will recapture, and what happens to it?",
        es: "Las blancas pueden cambiar damas. ¿Qué pieza recaptura y qué le pasa después?",
      },
      idea: {
        en: "Your knight on e8 wants a fork. Which enemy piece has to arrive on the right square first?",
        es: "Tu caballo de e8 quiere hacer una horquilla. Piensa qué pieza rival debe llegar primero a la casilla correcta.",
      },
      explanation: {
        en: "Qxd5 Rxd5 brings the rook to d5. Nf6+ then forks the king on g8 and the rook, and White wins it.",
        es: "Qxd5 Rxd5 lleva la torre a d5. Entonces Nf6+ ataca al rey de g8 y a la torre, y las blancas la ganan.",
      },
      solutions: ["Qxd5"],
      line: ["Qxd5", "Rxd5", "Nf6+", "Kf8", "Nxd5"],
      source: "lichess:Xrjnc",
    },
    {
      id: "tactics-decoy/i-pull-the-king",
      stage: "independent",
      fen: "7r/8/1p1p3k/pPpPpP1r/P3Pb2/3P1R1R/5K2/8 w - - 0 42",
      prompt: {
        en: "Black has just captured with the rook. How does White win a full rook?",
        es: "Las negras acaban de capturar con la torre. ¿Cómo ganan las blancas una torre entera?",
      },
      idea: {
        en: "Black's king and the rook on h8 share a file. Clear what stands between your rook and the king.",
        es: "El rey negro y la torre de h8 comparten columna. Despeja lo que hay entre tu torre y el rey.",
      },
      explanation: {
        en: "Rxh5+ Kxh5 trades one pair of rooks and leaves the king on the h-file, in front of the rook on h8. Rh3+ skewers them, and after Kg5 White takes the rook.",
        es: "Rxh5+ Kxh5 cambia un par de torres y deja al rey en la columna h, delante de su torre de h8. Rh3+ los enfila y, tras Kg5, las blancas toman la torre.",
      },
      solutions: ["Rxh5+"],
      line: ["Rxh5+", "Kxh5", "Rh3+", "Kg5", "Rxh8"],
      source: "lichess:SKNm7",
    },
    {
      id: "tactics-decoy/i-knight-fork",
      stage: "independent",
      fen: "8/6p1/8/4p3/2nk2p1/6P1/P1R4r/2K2R2 b - - 7 42",
      prompt: {
        en: "White's king and rooks are close together. How does Black win material?",
        es: "El rey y las torres blancas están cerca entre sí. ¿Cómo ganan material las negras?",
      },
      idea: {
        en: "Your knight would like the king on another square. A rook trade can bring him there.",
        es: "A tu caballo le gustaría ver al rey en otra casilla. Un cambio de torres puede llevarlo ahí.",
      },
      explanation: {
        en: "Rxc2+ Kxc2 puts the king on c2. Ne3+ forks him and the rook on f1, protected by the king on d4. Black wins the rook.",
        es: "Rxc2+ Kxc2 deja al rey en c2. Ne3+ lo ataca junto con la torre de f1, con apoyo del rey de d4. Las negras ganan la torre.",
      },
      solutions: ["Rxc2+"],
      line: ["Rxc2+", "Kxc2", "Ne3+", "Kb2", "Nxf1"],
      source: "lichess:uPMQD",
    },
    {
      id: "tactics-decoy/i-king-to-h2",
      stage: "independent",
      fen: "6k1/1p4pp/2b1p2r/P2p4/3Pp3/P1Q1P3/1R3qPP/6RK b - - 5 28",
      prompt: {
        en: "Black's queen on f2 is attacked by a rook. Is there a forced win?",
        es: "La dama negra de f2 está atacada por una torre. ¿Hay una victoria forzada?",
      },
      idea: {
        en: "The king is safe on h1, but not one step forward.",
        es: "El rey está seguro en h1, pero no un paso más adelante.",
      },
      explanation: {
        en: "Rxh2+ Kxh2 drags the king forward, and Qh4 is mate. The rook on g1 and the pawn on g2 take away his own squares, and the queen controls g3.",
        es: "Rxh2+ Kxh2 arrastra al rey hacia adelante y Qh4 es mate. La torre de g1 y el peón de g2 le quitan casillas, y la dama controla g3.",
      },
      solutions: ["Rxh2+"],
      line: ["Rxh2+", "Kxh2", "Qh4#"],
      source: "lichess:tspER",
    },
    {
      id: "tactics-decoy/a-queen-sacrifice",
      stage: "assessment",
      fen: "4kb1Q/pp6/4p3/2q5/4PPNp/6pP/PP1r2P1/6RK b - - 3 32",
      prompt: {
        en: "White's queen is deep in Black's camp, but Black moves. How does the game end?",
        es: "La dama blanca está dentro del campo negro, pero juegan las negras. ¿Cómo termina la partida?",
      },
      idea: {
        en: "The pawn on g3 already covers two escape squares. Bring the king closer to it.",
        es: "El peón de g3 ya controla dos casillas de escape. Acerca al rey a ese peón.",
      },
      explanation: {
        en: "Qxg1+ Kxg1 brings the king to g1. Rd1 is mate because the pawn on g3 controls f2 and h2.",
        es: "Qxg1+ Kxg1 lleva al rey a g1. Rd1 es mate porque el peón de g3 controla f2 y h2.",
      },
      solutions: ["Qxg1+"],
      line: ["Qxg1+", "Kxg1", "Rd1#"],
      source: "lichess:Bvnh0",
    },
    {
      id: "tactics-decoy/t-bishop-skewer",
      stage: "transfer",
      fen: "6k1/7p/p1p3p1/3b4/8/P7/1r2RK1P/5R2 b - - 2 30",
      prompt: {
        en: "Both sides have a rook on the second rank. What does Black gain by trading?",
        es: "Los dos bandos tienen una torre en la segunda fila. ¿Qué ganan las negras con el cambio?",
      },
      idea: {
        en: "After the trade the king lands on a light square. Which piece of yours loves that color?",
        es: "Tras el cambio el rey queda en una casilla clara. ¿Qué pieza tuya trabaja en ese color?",
      },
      explanation: {
        en: "Rxe2+ Kxe2 puts the king on e2, on the same diagonal as the rook on f1. Bc4+ skewers them and Bxf1 follows. Recapturing was not forced, but refusing leaves White a rook down.",
        es: "Rxe2+ Kxe2 pone al rey en e2, en la misma diagonal que la torre de f1. Bc4+ los enfila y sigue Bxf1. No recapturar tampoco sirve, porque las blancas quedan con una torre de menos.",
      },
      solutions: ["Rxe2+"],
      line: ["Rxe2+", "Kxe2", "Bc4+", "Ke3", "Bxf1"],
      source: "lichess:mcpRp",
    },
  ],
  summary: {
    en: "First imagine the ideal square for the enemy piece. Then look for a sacrifice or trade that brings it there.",
    es: "Primero imagina la casilla ideal para la pieza rival. Luego busca un sacrificio o un cambio que la lleve ahí.",
  },
};

const zwischenzugLesson: Lesson = {
  id: "tactics-zwischenzug",
  module: "tactics",
  title: { en: "The in-between move", es: "La jugada intermedia" },
  objectives: [
    {
      en: "Pause before every automatic recapture.",
      es: "Hacer una pausa antes de cada recaptura automática.",
    },
    {
      en: "Insert a check or bigger threat when it improves the recapture.",
      es: "Intercalar un jaque o una amenaza mayor cuando mejora la recaptura.",
    },
  ],
  prerequisites: ["tactics-removing-defender", "tactics-fork"],
  concepts: ["zwischenzug"],
  difficulty: 3,
  minutes: 14,
  intro: [
    {
      en: "Your opponent captures and you want to recapture. An in-between move, or zwischenzug, is a stronger move you play first.",
      es: "Tu rival captura y quieres recapturar. Una jugada intermedia, o zwischenzug, es una jugada más fuerte que haces antes.",
    },
    {
      en: "It must be forcing, usually a check. Otherwise your opponent uses the time to save the piece that captured.",
      es: "Debe obligar al rival a responder; normalmente es un jaque. Si no, tu rival usa ese tiempo para salvar la pieza que capturó.",
    },
    {
      en: "Ask two questions. Can I recapture one move later? Will the position be better for me then?",
      es: "Hazte dos preguntas. ¿Podré recapturar una jugada después? ¿Estaré mejor entonces?",
    },
  ],
  examples: [
    {
      id: "tactics-zwischenzug/example-check-before-queen",
      fen: "r3k2r/pp3ppp/2n1p3/8/1b1q4/1P3B2/P4PPP/R1BQ1RK1 w kq - 0 13",
      prompt: {
        en: "Black has just captured on d4 with the queen. The knight on c6 protects her.",
        es: "Las negras acaban de capturar en d4 con la dama. El caballo de c6 la protege.",
      },
      line: ["Bxc6+", "bxc6", "Qxd4"],
      notes: [
        {
          en: "White does not recapture yet. The bishop takes the protector with check.",
          es: "Las blancas no recapturan todavía. El alfil toma al protector con jaque.",
        },
        { en: "Black answers the check.", es: "Las negras responden al jaque." },
        { en: "Now the queen on d4 is free.", es: "Ahora la dama de d4 está gratis." },
      ],
      explanation: {
        en: "Qxd4 at once would only trade queens, because the knight takes back. The check on c6 removed that knight first.",
        es: "Qxd4 de inmediato solo cambiaría damas, porque el caballo recaptura. El jaque en c6 eliminó antes ese caballo.",
      },
      source: "lichess:Ij6Ih",
    },
  ],
  demonstration: {
    id: "tactics-zwischenzug/demo",
    fen: "6k1/p3pp1p/6p1/3r4/3n4/2R2B1P/5PP1/6K1 w - - 0 26",
    prompt: {
      en: "Black has just taken on d5 with the rook. If Bxd5 at once, the knight forks king and rook from e2.",
      es: "Las negras acaban de tomar en d5 con la torre. Si Bxd5 de inmediato, el caballo ataca rey y torre desde e2.",
    },
    line: ["Rc8+", "Kg7", "Bxd5"],
    notes: [
      {
        en: "The rook that would fall to the fork leaves with check.",
        es: "La torre que caería en la horquilla se va con jaque.",
      },
      { en: "The king moves.", es: "El rey se mueve." },
      { en: "Now White recaptures without any fork.", es: "Ahora las blancas recapturan sin horquilla." },
    ],
    explanation: {
      en: "The in-between check saved the rook from the fork. Now the recapture on d5 wins a clean rook.",
      es: "El jaque intermedio salvó a la torre de la horquilla. Así la recaptura gana una torre limpia.",
    },
    source: "lichess:W0NPr",
  },
  exercises: [
    {
      id: "tactics-zwischenzug/g-save-the-rook",
      stage: "guided",
      fen: "6k1/pp2Rq1p/6p1/8/3Q4/1Pr4P/P4PP1/6K1 b - - 0 29",
      prompt: {
        en: "White has just captured on e7. If Black recaptures, White's queen takes on c3. What should Black do first?",
        es: "Las blancas acaban de capturar en e7. Si las negras recapturan, la dama blanca toma en c3. ¿Qué deben hacer antes?",
      },
      idea: {
        en: "The rook on c3 is attacked. Move it with a check, then recapture.",
        es: "La torre de c3 está atacada. Muévela con jaque y luego recaptura.",
      },
      explanation: {
        en: "Rc1+ takes the rook to safety and forces White to respond. After Kh2 the rook on e7 is still there and Qxe7 wins it.",
        es: "Rc1+ pone la torre a salvo y obliga a responder. Tras Kh2 la torre de e7 sigue ahí y Qxe7 la gana.",
      },
      solutions: ["Rc1+"],
      line: ["Rc1+", "Kh2", "Qxe7"],
      source: "lichess:3HOhm",
    },
    {
      id: "tactics-zwischenzug/i-pawn-can-wait",
      stage: "independent",
      fen: "2r5/6pk/R1pr3p/1R4p1/1P6/P3P2P/5PP1/6K1 b - - 0 31",
      prompt: {
        en: "White has just captured on b5. The c-pawn can recapture, but what goes wrong?",
        es: "Las blancas acaban de capturar en b5. El peón c puede recapturar, pero ¿qué problema tiene?",
      },
      idea: {
        en: "The c-pawn is shielding your rook on d6. Take that rook out of danger with tempo.",
        es: "El peón c tapa tu torre de d6. Saca esa torre del peligro ganando tiempo.",
      },
      explanation: {
        en: "If cxb5 at once, the rook on a6 captures the rook on d6. Rd1+ moves it away with check, and after Kh2 the pawn takes the rook on b5 safely.",
        es: "Si cxb5 de inmediato, la torre de a6 captura la torre de d6. Rd1+ la aparta con jaque y, tras Kh2, el peón toma tranquilo la torre de b5.",
      },
      solutions: ["Rd1+"],
      line: ["Rd1+", "Kh2", "cxb5"],
      source: "lichess:ajX8S",
    },
    {
      id: "tactics-zwischenzug/i-bigger-first",
      stage: "independent",
      fen: "2r5/5ppk/Q3p2p/Pp6/3Pq3/2R4P/5PP1/1R4K1 b - - 0 30",
      prompt: {
        en: "White has just captured on c3 with the rook. Is recapturing the best move?",
        es: "Las blancas acaban de capturar en c3 con la torre. ¿Recapturar es lo mejor?",
      },
      idea: {
        en: "The queen has a loose rook in sight, and taking it is check.",
        es: "La dama tiene a la vista otra torre suelta, y tomarla es jaque.",
      },
      explanation: {
        en: "Qxb1+ wins one rook with check. After Kh2 the rook on c3 is still hanging, so Rxc3 wins the second one. If Black takes on c3 first, White gets time to save the other rook.",
        es: "Qxb1+ gana una torre con jaque. Tras Kh2 la torre de c3 sigue colgada y Rxc3 gana la segunda. Si las negras toman antes en c3, las blancas tienen tiempo de salvar la otra torre.",
      },
      solutions: ["Qxb1+"],
      line: ["Qxb1+", "Kh2", "Rxc3"],
      source: "lichess:f4QGB",
    },
    {
      id: "tactics-zwischenzug/i-knight-with-check",
      stage: "independent",
      fen: "r5k1/p1pr1pp1/1p3q1p/8/P3N2P/3Q1PP1/7K/8 w - - 0 33",
      prompt: {
        en: "Black has just captured on d7, where your queen could take back. What comes first?",
        es: "Las negras acaban de capturar en d7, donde tu dama podría recapturar. ¿Qué va primero?",
      },
      idea: {
        en: "Look at what your knight on e4 can capture with check.",
        es: "Mira qué puede capturar con jaque tu caballo de e4.",
      },
      explanation: {
        en: "Nxf6+ takes the queen with check. After gxf6 the rook on d7 is still there and Qxd7 takes it. Qxd7 at once would let Black's queen escape with …Qxf3.",
        es: "Nxf6+ toma la dama con jaque. Tras gxf6 la torre de d7 sigue ahí y Qxd7 la toma. Qxd7 de inmediato dejaría escapar a la dama negra con …Qxf3.",
      },
      solutions: ["Nxf6+"],
      line: ["Nxf6+", "gxf6", "Qxd7"],
      source: "lichess:WhTZk",
    },
    {
      id: "tactics-zwischenzug/a-mate-instead",
      stage: "assessment",
      fen: "r4rk1/pp3p1p/1q2pp2/8/4R3/P1B5/1PP2PPP/R5K1 w - - 0 20",
      prompt: {
        en: "A pawn has just captured on f6 and your bishop can take it. Is there something better to play first?",
        es: "Un peón acaba de capturar en f6 y tu alfil puede tomarlo. ¿Hay algo mejor antes?",
      },
      idea: {
        en: "If Black's king were in the corner, the capture on f6 would be far stronger.",
        es: "Si el rey negro estuviera en la esquina, la captura en f6 sería mucho más fuerte.",
      },
      explanation: {
        en: "Rg4+ forces the king to h8. Now Bxf6 is mate: the bishop checks on the long diagonal and the rook closes the g-file.",
        es: "Rg4+ obliga al rey a ir a h8. Ahora Bxf6 es mate: el alfil da jaque en la diagonal larga y la torre cierra la columna g.",
      },
      solutions: ["Rg4+"],
      line: ["Rg4+", "Kh8", "Bxf6#"],
      source: "lichess:UKcvE",
    },
    {
      id: "tactics-zwischenzug/t-two-rooks-and-bishops",
      stage: "transfer",
      fen: "6k1/5p1p/1R4p1/2p5/8/2b2KPP/1BP2P2/1r6 w - - 0 29",
      prompt: {
        en: "Black has just captured on c3. Your bishop can take back, but Black's rook on b1 is watching. What do you play?",
        es: "Las negras acaban de capturar en c3. Tu alfil puede recapturar, pero la torre negra de b1 vigila. ¿Qué juegas?",
      },
      idea: {
        en: "When your bishop leaves the b-file, your rook on b6 is exposed. Prepare a recapture that gives check.",
        es: "Cuando tu alfil deje la columna b, tu torre de b6 quedará expuesta. Prepara una recaptura que dé jaque.",
      },
      explanation: {
        en: "Bxc3 at once would allow Rxb6. Rb8+ first drives the king to g7. Then Bxc3+ comes with check, so Black has no time to take the rook.",
        es: "Bxc3 de inmediato permitiría Rxb6. Primero Rb8+ lleva al rey a g7. Entonces Bxc3+ llega con jaque y las negras no tienen tiempo de tomar la torre.",
      },
      solutions: ["Rb8+"],
      line: ["Rb8+", "Kg7", "Bxc3+"],
      source: "lichess:Wld77",
    },
  ],
  summary: {
    en: "A recapture is rarely forced this very second. Look at checks and bigger captures first.",
    es: "Casi nunca hay que recapturar en ese mismo instante. Mira antes los jaques y las capturas mayores.",
  },
};

const matingCombinationsLesson: Lesson = {
  id: "tactics-mating-combinations",
  module: "tactics",
  title: { en: "Mating combinations", es: "Combinaciones de mate" },
  objectives: [
    {
      en: "Picture the final mating position before sacrificing.",
      es: "Imaginar la posición final de mate antes de sacrificar.",
    },
    {
      en: "Use forcing moves so the king has no choice.",
      es: "Usar jugadas forzadas para que el rey no tenga opciones.",
    },
  ],
  prerequisites: ["tactics-back-rank", "tactics-discovered-attack"],
  concepts: ["mating-patterns"],
  difficulty: 3,
  minutes: 16,
  intro: [
    {
      en: "A mating combination is a short series of forcing moves that ends in checkmate. Material does not matter if every move is check.",
      es: "Una combinación de mate es una serie corta de jugadas forzadas que termina en jaque mate. El material no importa si cada jugada es jaque.",
    },
    {
      en: "Start from the end. Which squares can the king use? Which of your pieces cover them already?",
      es: "Empieza por el final. ¿Qué casillas puede usar el rey? ¿Cuáles ya controlan tus piezas?",
    },
    {
      en: "A smothered mate is a special case: the king is surrounded by his own pieces and a knight gives mate.",
      es: "El mate de la coz, también llamado mate ahogado, es un caso especial: el rey está rodeado por sus propias piezas y un caballo da mate.",
    },
  ],
  examples: [
    {
      id: "tactics-mating-combinations/example-open-the-h-file",
      fen: "1r1q1r1k/6pp/3nBp2/1p1Pp3/1P2P3/7R/6PP/3Q1RK1 w - - 5 29",
      prompt: {
        en: "White's bishop on e6 controls g8. The king on h8 is short of squares.",
        es: "El alfil blanco de e6 controla g8. Al rey de h8 le faltan casillas.",
      },
      line: ["Rxh7+", "Kxh7", "Qh5#"],
      notes: [
        { en: "The rook opens the h-file by force.", es: "La torre abre la columna h por la fuerza." },
        { en: "The only legal move.", es: "La única jugada legal." },
        {
          en: "The queen gives mate. The bishop keeps g8 closed.",
          es: "La dama da mate. El alfil mantiene cerrada g8.",
        },
      ],
      explanation: {
        en: "White asked: what if the h-pawn were gone? Then the queen on h5 would be mate. The rook made it happen.",
        es: "Las blancas se preguntaron: ¿y si no existiera el peón h? Entonces la dama en h5 sería mate. La torre lo hizo posible.",
      },
      source: "lichess:KKOXo",
    },
  ],
  demonstration: {
    id: "tactics-mating-combinations/demo",
    fen: "r5k1/pppq1r2/3pN1p1/3nb3/3BPpp1/2N5/PPP4Q/2K4R w - - 0 22",
    prompt: {
      en: "The bishop on d4 looks at h8, but the bishop on e5 is in the way. Clear the diagonal.",
      es: "El alfil de d4 apunta a h8, pero el alfil de e5 estorba. Despeja la diagonal.",
    },
    line: ["Qh8+", "Bxh8", "Rxh8#"],
    notes: [
      { en: "The queen goes to h8 with check.", es: "La dama va a h8 con jaque." },
      { en: "The bishop must capture and leaves e5.", es: "El alfil tiene que capturar y deja e5." },
      {
        en: "Mate. The bishop on d4 now protects the rook, and the knight on e6 covers f8 and g7.",
        es: "Mate. Ahora el alfil de d4 protege la torre, y el caballo de e6 controla f8 y g7.",
      },
    ],
    explanation: {
      en: "The queen sacrifice moved the one piece that kept the diagonal closed.",
      es: "El sacrificio de dama movió la única pieza que cerraba la diagonal.",
    },
    source: "lichess:NCDzg",
  },
  exercises: [
    {
      id: "tactics-mating-combinations/g-open-g-pawn",
      stage: "guided",
      fen: "r3kb1r/ppq1p1p1/2p1Q1p1/4n3/8/2P1P3/PP3PPP/RNB2RK1 b kq - 2 13",
      prompt: {
        en: "White has just castled into Black's rook on the h-file. How does Black win at once?",
        es: "Las blancas acaban de enrocarse frente a la torre negra de la columna h. ¿Cómo ganan ya las negras?",
      },
      idea: {
        en: "Queen and rook already aim at h2. Your knight only needs to get out of the queen's way, with check.",
        es: "La dama y la torre ya apuntan a h2. Al caballo solo le falta quitarse del camino de la dama, con jaque.",
      },
      explanation: {
        en: "Nf3+ opens the diagonal from c7 to h2. Whether White takes the knight or plays the king to h1, Qxh2 is mate with the rook on h8 behind the queen.",
        es: "Nf3+ abre la diagonal de c7 a h2. Tanto si las blancas toman el caballo como si van con el rey a h1, Qxh2 es mate con la torre de h8 detrás.",
      },
      solutions: ["Nf3+"],
      line: ["Nf3+", "gxf3", "Qxh2#"],
      source: "lichess:gqFyP",
    },
    {
      id: "tactics-mating-combinations/i-clear-the-g-file",
      stage: "independent",
      fen: "7k/4rrp1/4pNRp/p3P3/1ppq1p2/6QP/PP4PK/8 w - - 0 33",
      prompt: {
        en: "Black's pawn on f4 attacks the queen, but it is White's move. Where is the mate?",
        es: "El peón de f4 ataca la dama blanca, pero juegan las blancas. ¿Dónde está el mate?",
      },
      idea: {
        en: "Your knight on f6 guards g8. Only the pawn on g7 and your own rook block the file.",
        es: "Tu caballo de f6 controla g8. En la columna solo estorban tu propia torre y el peón de g7.",
      },
      explanation: {
        en: "Rxh6+ forces the pawn on g7 to capture, and the g-file is open. Qg8 is mate, protected by the knight on f6.",
        es: "Rxh6+ obliga al peón de g7 a capturar y la columna g queda abierta. Qg8 es mate, protegida por el caballo de f6.",
      },
      solutions: ["Rxh6+"],
      line: ["Rxh6+", "gxh6", "Qg8#"],
      source: "lichess:SgWEG",
    },
    {
      id: "tactics-mating-combinations/i-knight-opens-h",
      stage: "independent",
      fen: "6k1/pp1N2p1/2p5/2bp1r1n/8/8/PPP3PP/2B1R2K b - - 3 23",
      prompt: {
        en: "Black's bishop on c5 already controls g1. How does Black open the h-file?",
        es: "El alfil negro de c5 ya controla g1. ¿Cómo abren las negras la columna h?",
      },
      idea: {
        en: "Offer a piece that only the h-pawn can take.",
        es: "Ofrece una pieza que solo el peón h pueda tomar.",
      },
      explanation: {
        en: "Ng3+ must be answered by hxg3. The h-file is open and Rh5 is mate, because the bishop on c5 covers g1.",
        es: "A Ng3+ hay que responder hxg3. La columna h queda abierta y Rh5 es mate, porque el alfil de c5 controla g1.",
      },
      solutions: ["Ng3+"],
      line: ["Ng3+", "hxg3", "Rh5#"],
      source: "lichess:x15jk",
    },
    {
      id: "tactics-mating-combinations/i-smothered",
      stage: "independent",
      fen: "2kr1b1r/Qppq1pp1/p1np1n2/1N5p/P3P3/2N5/1PP2PPP/R1B2RK1 w - - 4 13",
      prompt: {
        en: "Black's king on c8 has almost no free squares. How does White fill the last one?",
        es: "El rey negro de c8 casi no tiene casillas libres. ¿Cómo tapan las blancas la última?",
      },
      idea: {
        en: "Make a black piece block its own king. Then a knight can finish.",
        es: "Haz que una pieza negra encierre a su propio rey. Luego remata un caballo.",
      },
      explanation: {
        en: "Qa8+ can only be met by Nb8, and now the king is surrounded by his own pieces. The knight on b5 jumps to a7 with a smothered mate.",
        es: "A Qa8+ solo se responde con Nb8, y ahora el rey está rodeado por sus propias piezas. El caballo de b5 salta a a7 con mate de la coz.",
      },
      solutions: ["Qa8+"],
      line: ["Qa8+", "Nb8", "Na7#"],
      source: "lichess:EcnNV",
    },
    {
      id: "tactics-mating-combinations/a-queen-on-h2",
      stage: "assessment",
      fen: "7k/pp4pp/2nq1r2/8/2BpN3/8/PPP2bPP/R2Q3K b - - 1 18",
      prompt: {
        en: "White's knight on e4 attacks three pieces. Why does that not matter?",
        es: "El caballo blanco de e4 ataca tres piezas. ¿Por qué no importa?",
      },
      idea: {
        en: "Your bishop on f2 covers g1 and g3. Think of the king on the h-file with a rook checking.",
        es: "Tu alfil de f2 controla g1 y g3. Imagina al rey en la columna h con una torre dando jaque.",
      },
      explanation: {
        en: "Qxh2+ Kxh2 Rh6+ leaves the king without squares, because the bishop on f2 covers g1 and g3. White can only put the queen on h5, and Rxh5 is mate.",
        es: "Qxh2+ Kxh2 Rh6+ deja al rey sin casillas, porque el alfil de f2 controla g1 y g3. Las blancas solo pueden interponer la dama en h5 y Rxh5 es mate.",
      },
      solutions: ["Qxh2+"],
      line: ["Qxh2+", "Kxh2", "Rh6+", "Qh5", "Rxh5#"],
      source: "lichess:Hp7lY",
    },
    {
      id: "tactics-mating-combinations/t-lure-and-double-check",
      stage: "transfer",
      fen: "R2B4/1r1n1q1k/2p3pp/3pQ3/8/4P3/5P2/6K1 w - - 4 37",
      prompt: {
        en: "This combines two ideas you know. How does White mate in three?",
        es: "Aquí se combinan dos ideas que ya conoces. ¿Cómo dan mate en tres las blancas?",
      },
      idea: {
        en: "Draw the king to the corner, onto the rank of your rook on a8. Your bishop on d8 is hiding that rook.",
        es: "Atrae al rey a la esquina, a la fila de tu torre de a8. Tu alfil de d8 tapa esa torre.",
      },
      explanation: {
        en: "Qh8+ Kxh8 brings the king to the eighth rank. Bf6+ is a double check from the bishop and the rook on a8. The king returns to h7 and Rh8 is mate.",
        es: "Qh8+ Kxh8 lleva al rey a la octava fila. Bf6+ es jaque doble del alfil y de la torre de a8. El rey vuelve a h7 y Rh8 es mate.",
      },
      solutions: ["Qh8+"],
      line: ["Qh8+", "Kxh8", "Bf6+", "Kh7", "Rh8#"],
      source: "lichess:2wYWI",
    },
  ],
  summary: {
    en: "List the king's free squares, cover them, and only then count what you are giving up.",
    es: "Haz la lista de casillas libres del rey, contrólalas y solo después cuenta lo que entregas.",
  },
};

const defenseLesson: Lesson = {
  id: "tactics-defense",
  module: "tactics",
  title: { en: "Tactical defense", es: "Defensa táctica" },
  objectives: [
    { en: "Compare all legal answers to a check.", es: "Comparar todas las respuestas legales a un jaque." },
    {
      en: "Choose a defense that also creates a threat.",
      es: "Elegir una defensa que además cree una amenaza.",
    },
  ],
  prerequisites: ["tactics-pin", "tactics-skewer"],
  concepts: ["defensive-resources"],
  difficulty: 3,
  minutes: 15,
  intro: [
    {
      en: "Tactics are not only for attacking. When you are in trouble, the best defense is often a move with its own threat.",
      es: "La táctica no es solo para atacar. Cuando estás en problemas, la mejor defensa suele ser una jugada con su propia amenaza.",
    },
    {
      en: "In check there are three ways out: capture the checking piece, block the line, or move the king. Look at every legal one before you choose.",
      es: "En jaque hay tres salidas: capturar la pieza que da jaque, tapar la línea o mover el rey. Mira todas las legales antes de elegir.",
    },
    {
      en: "If you are not in check, first ask what your opponent threatens. Then look for a move that stops it and improves your position.",
      es: "Si no estás en jaque, primero pregunta qué amenaza tu rival. Luego busca una jugada que lo detenga y mejore tu posición.",
    },
  ],
  examples: [
    {
      id: "tactics-defense/example-active-king",
      fen: "3r3k/5RR1/2r1K2p/8/8/8/5P2/8 w - - 1 46",
      prompt: {
        en: "White is in check from the rook on c6. Not all king moves are equal.",
        es: "Las blancas están en jaque por la torre de c6. No todas las jugadas de rey valen lo mismo.",
      },
      line: ["Ke7", "Rd7+", "Kxd7"],
      notes: [
        { en: "The king escapes and attacks the rook on d8.", es: "El rey escapa y ataca la torre de d8." },
        { en: "Black tries another check.", es: "Las negras intentan otro jaque." },
        {
          en: "White captures it. The rook on c6 is attacked as well.",
          es: "Las blancas la capturan. La torre de c6 también queda atacada.",
        },
      ],
      explanation: {
        en: "Other king moves only escape. This one also attacks, and that wins a rook.",
        es: "Otras jugadas de rey solo escapan. Esta además ataca, y eso gana una torre.",
      },
      source: "lichess:S5H0Z",
    },
  ],
  demonstration: {
    id: "tactics-defense/demo",
    fen: "Q7/8/3Kp1pp/8/2q1k1P1/P6P/8/8 b - - 2 52",
    prompt: {
      en: "Black's king on e4 is in check from the queen on a8. Answer with a counter-check.",
      es: "El rey negro de e4 está en jaque por la dama de a8. Responde con otro jaque.",
    },
    line: ["Qd5+", "Qxd5+", "exd5", "Kc5", "d4"],
    notes: [
      { en: "Black blocks and checks at the same time.", es: "Las negras tapan y dan jaque a la vez." },
      { en: "White trades queens.", es: "Las blancas cambian damas." },
      {
        en: "The pawn recaptures and becomes a passed pawn.",
        es: "El peón recaptura y se convierte en peón pasado.",
      },
      { en: "White's king attacks the pawn.", es: "El rey blanco ataca el peón." },
      { en: "It moves on, protected by the king on e4.", es: "Avanza, protegido por el rey de e4." },
    ],
    explanation: {
      en: "A block that gives check is called a cross-check. Here it forced a pawn ending that Black wins.",
      es: "Tapar dando jaque es un contrajaque. Aquí obligó a pasar a un final de peones ganado para las negras.",
    },
    source: "lichess:mHenF",
  },
  exercises: [
    {
      id: "tactics-defense/g-king-goes-forward",
      stage: "guided",
      fen: "5k2/pR6/4K1p1/6P1/8/8/4r2P/8 w - - 3 46",
      prompt: {
        en: "Black gives check on the e-file. Which king move keeps White's winning chances?",
        es: "Las negras dan jaque por la columna e. ¿Qué jugada de rey mantiene las opciones de ganar?",
      },
      idea: {
        en: "Stay close to Black's king and to the pawn on g6.",
        es: "Quédate cerca del rey negro y del peón de g6.",
      },
      explanation: {
        en: "Kf6 attacks the pawn on g6 and keeps Black's king shut in on the back rank. After Rf2+ the king takes on g6. Going to the d-file gives up the pressure.",
        es: "Kf6 ataca el peón de g6 y deja al rey negro encerrado en la última fila. Tras Rf2+ el rey toma en g6. Ir a la columna d abandona la presión.",
      },
      solutions: ["Kf6"],
      line: ["Kf6", "Rf2+", "Kxg6"],
      source: "lichess:1eetn",
    },
    {
      id: "tactics-defense/i-only-square",
      stage: "independent",
      fen: "1k3r2/1Pp3p1/Q2p3p/8/8/P6P/2B2nP1/q5K1 w - - 0 38",
      prompt: {
        en: "Black has just taken a rook on a1 with check. What is White's best answer?",
        es: "Las negras acaban de tomar en a1 con jaque. ¿Cuál es la mejor respuesta blanca?",
      },
      idea: {
        en: "Blocks look natural here. Compare them with simply moving the king.",
        es: "Tapar parece natural. Compáralo con mover simplemente el rey.",
      },
      explanation: {
        en: "Kh2 leaves the first rank and keeps White's own threats alive. After c6 Qa8+ Kc7 the queen takes the rook on f8. Blocking on f1 or b1 lets Black continue the attack.",
        es: "Kh2 deja la primera fila y conserva las amenazas blancas. Tras c6 Qa8+ Kc7 la dama toma la torre de f8. Tapar en f1 o b1 permite a las negras seguir atacando.",
      },
      solutions: ["Kh2"],
      line: ["Kh2", "c6", "Qa8+", "Kc7", "Qxf8"],
      source: "lichess:r0HdN",
    },
    {
      id: "tactics-defense/i-counter-line",
      stage: "independent",
      fen: "2r5/5ppk/p6p/4nP2/2q4P/P2R2P1/1PP2Q2/2K5 w - - 3 35",
      prompt: {
        en: "Black attacks along the c-file and the knight on e5 hits your rook. How does White turn the tables?",
        es: "Las negras atacan por la columna c y el caballo de e5 ataca tu torre. ¿Cómo dan vuelta la situación las blancas?",
      },
      idea: {
        en: "Queen and rook stand on the same file as your king. A line works in both directions.",
        es: "La dama y la torre negras están en la misma columna que tu rey. Una línea funciona en los dos sentidos.",
      },
      explanation: {
        en: "Rc3 closes the file and attacks the queen on c4, with the rook on c8 behind her. The pawn on b2 protects the rook. The queen moves and White wins the rook on c8.",
        es: "Rc3 cierra la columna y ataca la dama de c4, con la torre de c8 detrás. El peón de b2 protege la torre. La dama se mueve y las blancas ganan la torre de c8.",
      },
      solutions: ["Rc3"],
      line: ["Rc3", "Qd5", "Rxc8", "Qh1+", "Kd2"],
      source: "lichess:gLN6O",
    },
    {
      id: "tactics-defense/i-mate-threat",
      stage: "independent",
      fen: "4k3/1R4p1/3P1p1p/3K4/4P3/8/1p1r4/8 w - - 4 51",
      prompt: {
        en: "Black gives check and is about to promote. Which king move still wins?",
        es: "Las negras dan jaque y están por coronar. ¿Qué jugada de rey todavía gana?",
      },
      idea: {
        en: "Do not chase the pawn. Which square creates your own mate threat on the back rank?",
        es: "No persigas el peón. ¿Qué casilla crea tu propia amenaza de mate en la última fila?",
      },
      explanation: {
        en: "Ke6 threatens mate with the rook on b8. If Black promotes, the rook on b7 takes the new queen. The check on d6 only gives up the last rook.",
        es: "Ke6 amenaza mate con la torre en b8. Si las negras coronan, la torre de b7 toma la nueva dama. El jaque en d6 solo entrega la última torre.",
      },
      solutions: ["Ke6"],
      line: ["Ke6", "b1=Q", "Rxb1", "Rxd6+", "Kxd6"],
      source: "lichess:9ORwE",
    },
    {
      id: "tactics-defense/a-block-with-tempo",
      stage: "assessment",
      fen: "8/p5kp/1p4p1/2pb4/3p3n/1P3PR1/P3Q2N/1q5K w - - 6 37",
      prompt: {
        en: "White is in check on the first rank. There are several ways to block. Which one is right?",
        es: "Las blancas están en jaque por la primera fila. Hay varias formas de tapar. ¿Cuál es la correcta?",
      },
      idea: {
        en: "Choose the block that attacks the queen and leaves your own queen free.",
        es: "Elige la que ataca a la dama y deja libre a tu propia dama.",
      },
      explanation: {
        en: "Rg1 blocks and attacks the queen on b1. When she leaves, Qe7+ checks the king and attacks the knight on h4, which falls. Blocking with the queen or the knight loses.",
        es: "Rg1 tapa y ataca la dama de b1. Cuando ella se va, Qe7+ da jaque y ataca el caballo de h4, que cae. Tapar con la dama o el caballo pierde.",
      },
      solutions: ["Rg1"],
      line: ["Rg1", "Qf5", "Qe7+", "Bf7", "Qxh4"],
      source: "lichess:7Gqby",
    },
    {
      id: "tactics-defense/t-hide-from-checks",
      stage: "transfer",
      fen: "6R1/8/8/6k1/3K4/5p1P/8/4r3 b - - 1 55",
      prompt: {
        en: "A rook ending. White gives check on the g-file. Where does Black's king go to keep the win?",
        es: "Un final de torres. Las blancas dan jaque por la columna g. ¿A dónde va el rey negro para seguir ganando?",
      },
      idea: {
        en: "The king must help the pawn on f3 and get away from the checks.",
        es: "El rey debe ayudar al peón de f3 y salir de los jaques.",
      },
      explanation: {
        en: "Kh4 heads for g3. After Rh8+ Kg3 the king supports the pawn on f3. The tablebase confirms that every other move lets the win slip.",
        es: "Kh4 va camino de g3. Tras Rh8+ Kg3 el rey apoya al peón de f3. La base de finales confirma que cualquier otra jugada deja escapar la victoria.",
      },
      solutions: ["Kh4"],
      line: ["Kh4", "Rh8+", "Kg3"],
      source: "lichess:zidRo",
    },
  ],
  summary: {
    en: "List every legal defense. Prefer the one that also threatens something.",
    es: "Haz la lista de todas las defensas legales. Prefiere la que además amenaza algo.",
  },
};

const interferenceLesson: Lesson = {
  id: "tactics-interference",
  module: "tactics",
  title: { en: "Interference", es: "La interferencia" },
  objectives: [
    {
      en: "See the line that connects a defender with what it protects.",
      es: "Ver la línea que une a un defensor con lo que protege.",
    },
    { en: "Place a piece on that line with tempo.", es: "Colocar una pieza en esa línea ganando tiempo." },
  ],
  prerequisites: ["tactics-removing-defender", "tactics-zwischenzug"],
  concepts: ["interference"],
  difficulty: 4,
  minutes: 16,
  intro: [
    {
      en: "Long-range pieces defend along lines. If something stands on the line, the defense stops working.",
      es: "Las piezas de largo alcance defienden por líneas. Si algo se interpone en la línea, la defensa deja de funcionar.",
    },
    {
      en: "Interference means putting your own piece on that line. It works best with check, because your opponent has no time to reconnect the defense.",
      es: "La interferencia es poner una pieza propia en esa línea. Funciona mejor con jaque, porque el rival no tiene tiempo de reconectar la defensa.",
    },
    {
      en: "It is a different idea from capturing the defender. The defender stays on the board, but it can no longer see what it was protecting.",
      es: "No es lo mismo que capturar al defensor. El defensor sigue en el tablero, pero ya no ve lo que protegía.",
    },
  ],
  examples: [
    {
      id: "tactics-interference/example-knight-on-the-line",
      fen: "3r2k1/3Q1pp1/p7/1p3Nq1/4b2p/P1P4P/5PP1/6RK w - - 3 37",
      prompt: {
        en: "Black's queen on g5 protects the rook on d8 along the diagonal.",
        es: "La dama negra de g5 protege la torre de d8 por la diagonal.",
      },
      line: ["Ne7+", "Kh7", "Qxd8"],
      notes: [
        {
          en: "The knight lands on that diagonal with check.",
          es: "El caballo cae en esa diagonal con jaque.",
        },
        { en: "The king leaves g8.", es: "El rey deja g8." },
        { en: "The queen on g5 no longer sees d8.", es: "La dama de g5 ya no ve d8." },
      ],
      explanation: {
        en: "If the queen takes the knight, White's queen takes her. If the king moves, the rook on d8 is lost.",
        es: "Si la dama toma el caballo, la dama blanca la captura. Si el rey se mueve, se pierde la torre de d8.",
      },
      source: "lichess:I8HfM",
    },
  ],
  demonstration: {
    id: "tactics-interference/demo",
    fen: "r2qk2r/pp3pp1/2p1pnp1/8/2Nb1B2/3Q3P/PP3PP1/R4RK1 w kq - 0 20",
    prompt: {
      en: "Black has just captured on d4. The queen on d8 protects that bishop along the d-file.",
      es: "Las negras acaban de capturar en d4. La dama de d8 protege ese alfil por la columna d.",
    },
    line: ["Nd6+", "Kf8", "Qxd4"],
    notes: [
      {
        en: "The knight closes the d-file with check. The bishop on f4 protects it.",
        es: "El caballo cierra la columna d con jaque. Lo protege el alfil de f4.",
      },
      { en: "The king moves.", es: "El rey se mueve." },
      { en: "The bishop on d4 has lost its protection.", es: "El alfil de d4 perdió su protección." },
    ],
    explanation: {
      en: "The knight was also an in-between move: White recaptured one move later and won a piece instead of trading.",
      es: "El caballo fue también una jugada intermedia: las blancas recapturaron una jugada después y ganaron una pieza en vez de cambiar.",
    },
    source: "lichess:rcswL",
  },
  exercises: [
    {
      id: "tactics-interference/g-close-the-diagonal",
      stage: "guided",
      fen: "8/p7/4p3/R2bk3/5p2/3K3P/r2N1P2/8 w - - 0 42",
      prompt: {
        en: "The rooks attack each other on the a-file, and Black's is protected by the bishop. How does White win it?",
        es: "Las torres se atacan en la columna a, y el alfil protege la torre negra. ¿Cómo la ganan las blancas?",
      },
      idea: {
        en: "Follow the diagonal from d5 to a2. Your knight can stand on it with check.",
        es: "Sigue la diagonal de d5 a a2. Tu caballo puede ponerse ahí con jaque.",
      },
      explanation: {
        en: "Nc4+ closes the diagonal between the bishop on d5 and the rook on a2. The bishop cannot take the knight because the rook on a5 pins it to the king. After Kf6 White plays Rxa2.",
        es: "Nc4+ cierra la diagonal entre el alfil de d5 y la torre de a2. El alfil no puede tomar el caballo porque la torre de a5 lo clava contra el rey. Tras Kf6 las blancas juegan Rxa2.",
      },
      solutions: ["Nc4+"],
      line: ["Nc4+", "Kf6", "Rxa2"],
      source: "lichess:sTybQ",
    },
    {
      id: "tactics-interference/i-king-recaptures",
      stage: "independent",
      fen: "7r/pp4p1/2pb1k2/5bNP/3P4/1P3P2/1Pr5/1K3RR1 w - - 0 27",
      prompt: {
        en: "Black's rook on c2 is protected from far away. How does White cut the protection?",
        es: "La torre negra de c2 está protegida desde lejos. ¿Cómo cortan las blancas esa protección?",
      },
      idea: {
        en: "The bishop on f5 holds the rook. Which square between them can your knight reach with check?",
        es: "El alfil de f5 sostiene la torre. ¿A qué casilla intermedia llega tu caballo con jaque?",
      },
      explanation: {
        en: "Ne4+ blocks the diagonal from f5 to c2 and checks the king. If the bishop takes the knight, the pawn on f3 recaptures and the rook still hangs. After Ke6 White plays Kxc2.",
        es: "Ne4+ tapa la diagonal de f5 a c2 y da jaque. Si el alfil toma el caballo, recaptura el peón de f3 y la torre sigue colgada. Tras Ke6 las blancas juegan Kxc2.",
      },
      solutions: ["Ne4+"],
      line: ["Ne4+", "Ke6", "Kxc2"],
      source: "lichess:VFAGi",
    },
    {
      id: "tactics-interference/i-pinned-bishop",
      stage: "independent",
      fen: "4r1k1/1pp2pp1/1bn5/p3pPP1/P3Nn2/2Pr1BK1/1P3P2/R1BR4 b - - 8 23",
      prompt: {
        en: "The rooks face each other on d1 and d3. What does the bishop on f3 do, and how does Black stop it?",
        es: "Las torres se enfrentan en d1 y d3. ¿Qué hace el alfil de f3 y cómo lo impiden las negras?",
      },
      idea: {
        en: "The bishop on f3 is pinned, but it still protects d1. A knight check can break the connection.",
        es: "El alfil de f3 está clavado, pero aún protege d1. Un jaque de caballo puede romper la conexión.",
      },
      explanation: {
        en: "Ne2+ stands between f3 and d1. The bishop cannot capture the knight because the rook on d3 pins it to the king on g3. After the king moves, Rxd1 wins a rook.",
        es: "Ne2+ se coloca entre f3 y d1. El alfil no puede tomar el caballo porque la torre de d3 lo clava contra el rey de g3. Cuando el rey se mueve, Rxd1 gana una torre.",
      },
      solutions: ["Ne2+"],
      line: ["Ne2+", "Kg4", "Rxd1"],
      source: "lichess:ZEYqv",
    },
    {
      id: "tactics-interference/i-quiet-pawn",
      stage: "independent",
      fen: "2r1r1k1/p1n4p/2pNp1p1/5p2/2Pq4/3P2QP/PP3PP1/R3R1K1 b - - 1 22",
      prompt: {
        en: "White's knight on d6 is deep in Black's position. Who protects it, and how does Black cut that line?",
        es: "El caballo blanco de d6 está muy adentro. ¿Quién lo protege y cómo cortan las negras esa línea?",
      },
      idea: {
        en: "No check this time. A humble unit can step between the queen on g3 and the knight, and attack her too.",
        es: "Esta vez no hay jaque. Una unidad humilde puede ponerse entre la dama de g3 y el caballo, y además atacarla.",
      },
      explanation: {
        en: "f4 closes the diagonal from g3 to d6 and attacks the queen. She has to move and cannot keep the knight protected, so Qxd6 wins it.",
        es: "f4 cierra la diagonal de g3 a d6 y ataca la dama. Ella tiene que moverse y no puede seguir protegiendo el caballo, así que Qxd6 lo gana.",
      },
      solutions: ["f4"],
      line: ["f4", "Qf3", "Qxd6"],
      source: "lichess:Djc4A",
    },
    {
      id: "tactics-interference/a-rook-on-the-file",
      stage: "assessment",
      fen: "5rk1/2b2p1p/p3p1p1/R7/2q5/3N1QP1/5P1P/6K1 w - - 6 34",
      prompt: {
        en: "Black's bishop on c7 is protected by the queen on c4. How does White win it?",
        es: "La dama de c4 protege el alfil negro de c7. ¿Cómo lo ganan las blancas?",
      },
      idea: {
        en: "Step between them. The square is safe if one of your pieces guards it.",
        es: "Métete entre los dos. La casilla es segura si una de tus piezas la cuida.",
      },
      explanation: {
        en: "Rc5 stands between queen and bishop and attacks both. The knight on d3 protects the rook. The queen must save herself, and Rxc7 wins the bishop.",
        es: "Rc5 se coloca entre la dama y el alfil y ataca a los dos. El caballo de d3 protege la torre. La dama tiene que salvarse y Rxc7 gana el alfil.",
      },
      solutions: ["Rc5"],
      line: ["Rc5", "Qd4", "Rxc7"],
      source: "lichess:w5ldd",
    },
    {
      id: "tactics-interference/t-discovered-interference",
      stage: "transfer",
      fen: "6k1/5pp1/pp2pn1p/8/P7/1bq1P2P/2N2PP1/1B1Q2K1 w - - 3 30",
      prompt: {
        en: "Two moves are needed here. How does White win the knight on f6?",
        es: "Aquí hacen falta dos jugadas. ¿Cómo ganan las blancas el caballo de f6?",
      },
      idea: {
        en: "Pull the king onto the diagonal of your bishop on b1. Then your knight can close Black's queen out with a discovered check.",
        es: "Lleva al rey a la diagonal de tu alfil de b1. Luego tu caballo puede tapar a la dama negra con un jaque descubierto.",
      },
      explanation: {
        en: "After Qd8+ Kh7 the knight moves with Nd4+, opening the bishop's check and closing the line from c3 to f6. Black deals with the check by g6, and Qxf6 wins the knight.",
        es: "Tras Qd8+ Kh7 el caballo juega Nd4+, abre el jaque del alfil y cierra la línea de c3 a f6. Las negras responden con g6 y Qxf6 gana el caballo.",
      },
      solutions: ["Qd8+"],
      line: ["Qd8+", "Kh7", "Nd4+", "g6", "Qxf6"],
      source: "lichess:xQZQp",
    },
  ],
  summary: {
    en: "When a target is defended from a distance, look at the squares in between.",
    es: "Cuando un objetivo está defendido a distancia, mira las casillas intermedias.",
  },
};

const mixedLesson: Lesson = {
  id: "tactics-mixed",
  module: "tactics",
  title: { en: "Name the motif, then play it", es: "Nombra el tema y luego juégalo" },
  objectives: [
    {
      en: "Recognize the motif without being told what to look for.",
      es: "Reconocer el tema sin que te digan qué buscar.",
    },
    {
      en: "Turn the name of the motif into a concrete move.",
      es: "Convertir el nombre del tema en una jugada concreta.",
    },
  ],
  prerequisites: [
    "tactics-skewer",
    "tactics-pin",
    "tactics-deflection",
    "tactics-decoy",
    "tactics-interference",
    "tactics-double-attack",
  ],
  concepts: ["checks-captures-threats", "candidate-moves"],
  difficulty: 4,
  minutes: 22,
  intro: [
    {
      en: "In a real game nobody tells you which tactic is on the board. Here the motifs are mixed on purpose.",
      es: "En una partida real nadie te dice qué táctica hay en el tablero. Aquí los temas están mezclados a propósito.",
    },
    {
      en: "Use the same routine every time. Look for loose pieces, for pieces on the same line, and for defenders with an important job. Then examine checks and captures.",
      es: "Usa siempre la misma rutina. Busca piezas sueltas, piezas en la misma línea y defensores con una tarea importante. Luego revisa los jaques y las capturas.",
    },
    {
      en: "Each position appears twice. First name the main motif, then find the winning line.",
      es: "Cada posición aparece dos veces. Primero nombra el tema principal y luego encuentra la línea ganadora.",
    },
  ],
  examples: [
    {
      id: "tactics-mixed/example-routine",
      fen: "r2q1rk1/pp3ppp/3bpn2/8/2PQ4/2N2B1P/PP3PP1/R1B2RK1 b - - 0 12",
      prompt: {
        en: "Run the routine for Black. The queens face each other on the d-file, and the bishop on d6 is between them.",
        es: "Aplica la rutina con las negras. Las damas se enfrentan en la columna d y el alfil de d6 está en medio.",
      },
      line: ["Bh2+", "Kxh2", "Qxd4"],
      notes: [
        {
          en: "Your own piece blocks your queen, so think of a discovered attack. The bishop leaves with check.",
          es: "Tu propia pieza tapa a tu dama, así que piensa en un ataque descubierto. El alfil se va con jaque.",
        },
        { en: "White takes the bishop.", es: "Las blancas toman el alfil." },
        { en: "Black wins the queen.", es: "Las negras ganan la dama." },
      ],
      explanation: {
        en: "The clue was the line: queen, own bishop, enemy queen. Once you name the motif, the check on h2 is easy to find.",
        es: "La pista era la línea: dama, alfil propio, dama rival. Cuando nombras el tema, el jaque en h2 se encuentra fácil.",
      },
      source: "lichess:hn4un",
    },
  ],
  demonstration: {
    id: "tactics-mixed/demo",
    fen: "8/6pk/2p3q1/2p1QNp1/p3P3/8/5PK1/2r5 w - - 0 50",
    prompt: {
      en: "White's knight on f5 wants a fork, but Black's king on h7 is not on the right square yet.",
      es: "El caballo blanco de f5 quiere una horquilla, pero el rey negro de h7 todavía no está en la casilla correcta.",
    },
    line: ["Qh2+", "Kg8", "Ne7+", "Kf7", "Nxg6"],
    notes: [
      { en: "A check moves the king first.", es: "Primero, un jaque mueve al rey." },
      { en: "The king goes to g8.", es: "El rey va a g8." },
      { en: "Now the knight attacks king and queen.", es: "Ahora el caballo ataca al rey y a la dama." },
      { en: "The king attacks the knight.", es: "El rey ataca al caballo." },
      { en: "White takes the queen.", es: "Las blancas toman la dama." },
    ],
    explanation: {
      en: "The motif was a fork prepared by a check. If a tactic almost works, ask what must change and look for a forcing move that changes it.",
      es: "El tema era una horquilla preparada por un jaque. Si una táctica casi funciona, pregunta qué debe cambiar y busca una jugada forzada que lo cambie.",
    },
    source: "lichess:KELis",
  },
  exercises: [
    {
      id: "tactics-mixed/g-name-1",
      stage: "guided",
      fen: "2rb2k1/Q1nq1ppp/4p3/Bp1pP3/3P4/5NP1/1P3P1P/2R3K1 b - - 1 24",
      prompt: {
        en: "Black to move. Which motif wins material here?",
        es: "Juegan las negras. ¿Qué tema gana material aquí?",
      },
      idea: {
        en: "Look at the a-file. Which piece stands in front and which behind?",
        es: "Mira la columna a. ¿Qué pieza está delante y cuál detrás?",
      },
      explanation: {
        en: "White's queen on a7 and bishop on a5 share the a-file. The more valuable piece stands closer to Black's rook, so it is a skewer.",
        es: "La dama blanca de a7 y el alfil de a5 comparten la columna a. La pieza más valiosa está más cerca de la torre negra, así que es una enfilada.",
      },
      options: [
        {
          id: "skewer",
          text: {
            en: "A skewer: the queen in front, the bishop behind",
            es: "Una enfilada: la dama delante, el alfil detrás",
          },
        },
        { id: "pin", text: { en: "A pin against the king", es: "Una clavada contra el rey" } },
        { id: "fork", text: { en: "A knight fork", es: "Una horquilla de caballo" } },
        { id: "back-rank", text: { en: "A back-rank mate", es: "Un mate de pasillo" } },
      ],
      correct: "skewer",
      source: "lichess:y1HTh",
    },
    {
      id: "tactics-mixed/g-play-1",
      stage: "guided",
      fen: "2rb2k1/Q1nq1ppp/4p3/Bp1pP3/3P4/5NP1/1P3P1P/2R3K1 b - - 1 24",
      prompt: {
        en: "Now play it. How does Black win a piece?",
        es: "Ahora juégalo. ¿Cómo ganan una pieza las negras?",
      },
      idea: {
        en: "Bring a rook to the open side of the a-file. Who protects it there?",
        es: "Lleva una torre al extremo libre de la columna a. ¿Quién la protege ahí?",
      },
      explanation: {
        en: "Ra8 attacks the queen, and the knight on c7 protects the rook. When the queen leaves, Rxa5 wins the bishop.",
        es: "Ra8 ataca la dama y el caballo de c7 protege la torre. Cuando la dama se va, Rxa5 gana el alfil.",
      },
      solutions: ["Ra8"],
      line: ["Ra8", "Qb7", "Rxa5"],
      source: "lichess:y1HTh",
    },
    {
      id: "tactics-mixed/i-name-2",
      stage: "independent",
      fen: "2r1k2r/5pB1/p3p2p/3n4/1bp1N3/5P2/PPP2P1P/3R1RK1 b k - 0 20",
      prompt: {
        en: "White's bishop has just captured on g7. What is the motif?",
        es: "El alfil blanco acaba de capturar en g7. ¿Cuál es el tema?",
      },
      idea: {
        en: "Where is White's king in relation to that bishop?",
        es: "¿Dónde está el rey blanco respecto de ese alfil?",
      },
      explanation: {
        en: "The bishop on g7 and the king on g1 stand on the same open file. If a rook attacks the bishop there, it cannot leave.",
        es: "El alfil de g7 y el rey de g1 están en la misma columna abierta. Si una torre ataca el alfil ahí, no puede irse.",
      },
      options: [
        { id: "decoy", text: { en: "A decoy of the white king", es: "Una atracción del rey blanco" } },
        {
          id: "pin",
          text: { en: "A pin of the bishop on the g-file", es: "Una clavada del alfil en la columna g" },
        },
        { id: "discovery", text: { en: "A discovered attack", es: "Un ataque descubierto" } },
      ],
      correct: "pin",
      source: "lichess:b1gxA",
    },
    {
      id: "tactics-mixed/i-play-2",
      stage: "independent",
      fen: "2r1k2r/5pB1/p3p2p/3n4/1bp1N3/5P2/PPP2P1P/3R1RK1 b k - 0 20",
      prompt: {
        en: "Your rook on h8 is attacked. How do you save it and win the bishop?",
        es: "Tu torre de h8 está atacada. ¿Cómo la salvas y ganas el alfil?",
      },
      idea: {
        en: "Move the rook to a square where it looks at bishop and king at once.",
        es: "Mueve la torre a una casilla desde la que mire al alfil y al rey a la vez.",
      },
      explanation: {
        en: "Rg8 escapes the attack and pins the bishop on g7 to the king on g1. White moves the king out of the pin, but Rxg7 takes the bishop anyway.",
        es: "Rg8 sale del ataque y clava el alfil de g7 contra el rey de g1. Las blancas sacan al rey de la clavada, pero Rxg7 toma el alfil de todos modos.",
      },
      solutions: ["Rg8"],
      line: ["Rg8", "Kh1", "Rxg7"],
      source: "lichess:b1gxA",
    },
    {
      id: "tactics-mixed/i-name-3",
      stage: "independent",
      fen: "r1b3k1/1p3p1p/p2p1npQ/3P2N1/2B5/8/P1q2PPP/4R1K1 w - - 0 26",
      prompt: {
        en: "White to move. Black's knight on f6 is doing an important job. Which motif does that suggest?",
        es: "Juegan las blancas. El caballo negro de f6 cumple una tarea importante. ¿Qué tema sugiere eso?",
      },
      idea: {
        en: "Your queen on h6 and knight on g5 aim at h7. What keeps that square safe?",
        es: "Tu dama de h6 y tu caballo de g5 apuntan a h7. ¿Qué mantiene segura esa casilla?",
      },
      explanation: {
        en: "The knight on f6 is the piece that defends h7. Forcing it to leave is a deflection.",
        es: "El caballo de f6 es la pieza que defiende h7. Obligarlo a irse es una desviación.",
      },
      options: [
        { id: "skewer", text: { en: "A skewer", es: "Una enfilada" } },
        { id: "trapped", text: { en: "A trapped piece", es: "Una pieza atrapada" } },
        { id: "deflection", text: { en: "A deflection of the knight", es: "Una desviación del caballo" } },
        { id: "fork", text: { en: "A fork", es: "Una horquilla" } },
      ],
      correct: "deflection",
      source: "lichess:pVEZf",
    },
    {
      id: "tactics-mixed/i-play-3",
      stage: "independent",
      fen: "r1b3k1/1p3p1p/p2p1npQ/3P2N1/2B5/8/P1q2PPP/4R1K1 w - - 0 26",
      prompt: { en: "How does White force mate?", es: "¿Cómo fuerzan el mate las blancas?" },
      idea: {
        en: "Black's king has only the f6 knight to answer a check on the back rank.",
        es: "Al jaque en la última fila, las negras solo pueden responder con el caballo de f6.",
      },
      explanation: {
        en: "Re8+ forces Nxe8. The knight no longer guards h7, so Qxh7+ Kf8 Qxf7 is mate with the knight on g5 in support.",
        es: "Re8+ obliga a Nxe8. El caballo ya no cuida h7, así que Qxh7+ Kf8 Qxf7 es mate con apoyo del caballo de g5.",
      },
      solutions: ["Re8+"],
      line: ["Re8+", "Nxe8", "Qxh7+", "Kf8", "Qxf7#"],
      source: "lichess:pVEZf",
    },
    {
      id: "tactics-mixed/a-name-4",
      stage: "assessment",
      fen: "k1r4r/P1p2pp1/1pN5/1PnR4/7q/2P1PQ2/4K1P1/R7 b - - 4 33",
      prompt: {
        en: "White's queen on f3 protects the rook on d5. Which motif breaks that protection without capturing the queen?",
        es: "La dama blanca de f3 protege la torre de d5. ¿Qué tema rompe esa protección sin capturar la dama?",
      },
      idea: {
        en: "The line from f3 to d5 has one empty square in the middle.",
        es: "La línea de f3 a d5 tiene una casilla vacía en medio.",
      },
      explanation: {
        en: "The knight on c5 can jump to e4, between the queen and the rook. The queen stays on the board but no longer sees d5.",
        es: "El caballo de c5 puede saltar a e4, entre la dama y la torre. La dama sigue en el tablero, pero ya no ve d5.",
      },
      options: [
        { id: "overload", text: { en: "Trapping the queen", es: "Atrapar la dama" } },
        {
          id: "interference",
          text: {
            en: "Interference: a piece lands on the line",
            es: "Interferencia: una pieza se coloca en la línea",
          },
        },
        { id: "back-rank", text: { en: "A back-rank mate", es: "Un mate de pasillo" } },
        { id: "skewer", text: { en: "A skewer of king and queen", es: "Una enfilada de rey y dama" } },
      ],
      correct: "interference",
      source: "lichess:wG5mK",
    },
    {
      id: "tactics-mixed/a-play-4",
      stage: "assessment",
      fen: "k1r4r/P1p2pp1/1pN5/1PnR4/7q/2P1PQ2/4K1P1/R7 b - - 4 33",
      prompt: {
        en: "Find the whole line. How does Black win the rook on d5?",
        es: "Encuentra la línea completa. ¿Cómo ganan las negras la torre de d5?",
      },
      idea: {
        en: "Attack the rook with a check first, so that the second check closes the line.",
        es: "Primero ataca la torre con un jaque, para que el segundo jaque cierre la línea.",
      },
      explanation: {
        en: "Qc4+ checks and attacks d5. After Kf2 the knight plays Ne4+, protected by the queen, and cuts the line from f3. The king moves again and Qxd5 wins the rook.",
        es: "Qc4+ da jaque y ataca d5. Tras Kf2 el caballo juega Ne4+, protegido por la dama, y corta la línea desde f3. El rey se mueve otra vez y Qxd5 gana la torre.",
      },
      solutions: ["Qc4+"],
      line: ["Qc4+", "Kf2", "Ne4+", "Kg1", "Qxd5"],
      source: "lichess:wG5mK",
    },
    {
      id: "tactics-mixed/t-name-5",
      stage: "transfer",
      fen: "8/p5pk/1p2q1np/3R4/6P1/3Q4/4P1K1/8 b - - 0 39",
      prompt: {
        en: "An ending with few pieces. Black can give up the queen for a rook. Which motif justifies it?",
        es: "Un final con pocas piezas. Las negras pueden dar la dama por una torre. ¿Qué tema lo justifica?",
      },
      idea: {
        en: "Think about the square where White's queen has to recapture and what your knight can do next.",
        es: "Piensa en la casilla donde recaptura la dama blanca y en lo que puede hacer después tu caballo.",
      },
      explanation: {
        en: "The recapture brings White's queen to d5. From there she and the king on g2 can be forked by the knight.",
        es: "La recaptura lleva a la dama blanca a d5. Desde ahí, el caballo puede atacarla junto con el rey de g2.",
      },
      options: [
        {
          id: "decoy",
          text: { en: "A decoy that prepares a fork", es: "Una atracción que prepara una horquilla" },
        },
        { id: "pin", text: { en: "A pin of the white queen", es: "Una clavada de la dama blanca" } },
        { id: "double-check", text: { en: "A double check", es: "Un jaque doble" } },
      ],
      correct: "decoy",
      source: "lichess:8vTyp",
    },
    {
      id: "tactics-mixed/t-play-5",
      stage: "transfer",
      fen: "8/p5pk/1p2q1np/3R4/6P1/3Q4/4P1K1/8 b - - 0 39",
      prompt: {
        en: "Play it out. How does Black end up a knight ahead?",
        es: "Juégalo completo. ¿Cómo terminan las negras con un caballo de más?",
      },
      idea: {
        en: "Capture with check so White has to take back.",
        es: "Captura con jaque para que las blancas tengan que recapturar.",
      },
      explanation: {
        en: "Qxd5+ Qxd5 Nf4+ forks the king on g2 and the queen on d5. After Kg3 Nxd5 Black has a knight more and two pawns more.",
        es: "Qxd5+ Qxd5 Nf4+ ataca al rey de g2 y a la dama de d5. Tras Kg3 Nxd5 las negras tienen un caballo más.",
      },
      solutions: ["Qxd5+"],
      line: ["Qxd5+", "Qxd5", "Nf4+", "Kg3", "Nxd5"],
      source: "lichess:8vTyp",
    },
  ],
  summary: {
    en: "Loose pieces, lines and busy defenders are the clues. Name the motif and the move becomes easier to see.",
    es: "Las piezas sueltas, las líneas y los defensores ocupados son las pistas. Nombra el tema y la jugada se ve más fácil.",
  },
};

const tactics: AcademyModule = {
  id: "tactics",
  title: { en: "Tactical training", es: "Entrenamiento táctico" },
  summary: {
    en: "Sixteen patterns that win material or the king, from the first fork to positions where you must name the motif yourself.",
    es: "Dieciséis patrones que ganan material o al rey, desde la primera horquilla hasta posiciones en las que tú nombras el tema.",
  },
  lessons: [
    forkLesson,
    pinLesson,
    skewerLesson,
    discoveredAttackLesson,
    doubleAttackLesson,
    removingDefenderLesson,
    trappedPieceLesson,
    backRankLesson,
    deflectionLesson,
    overloadingLesson,
    decoyLesson,
    zwischenzugLesson,
    matingCombinationsLesson,
    defenseLesson,
    interferenceLesson,
    mixedLesson,
  ],
};
export default tactics;
