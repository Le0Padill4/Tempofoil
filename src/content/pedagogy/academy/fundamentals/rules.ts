import { text as t } from "../../../../domain/pedagogy/contracts.ts";
import type { Lesson } from "../../../../domain/pedagogy/curriculum.ts";

const start = "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1";

const check: Lesson = {
  id: "fundamentals-check",
  module: "fundamentals",
  title: t("Check and legal moves", "Jaque y jugadas legales"),
  objectives: [
    t(
      "See when a king is in check and which piece gives it.",
      "Ver cuándo un rey está en jaque y qué pieza lo da.",
    ),
    t(
      "Answer a check by moving, capturing or blocking.",
      "Responder a un jaque moviendo, capturando o tapando.",
    ),
  ],
  prerequisites: ["fundamentals-knight-king-pawn"],
  concepts: ["check-and-mate"],
  difficulty: 1,
  minutes: 10,
  intro: [
    t(
      "A king is in check when an enemy piece attacks it. The check must be answered at once.",
      "Un rey está en jaque cuando una pieza rival lo ataca. Hay que responder al jaque de inmediato.",
    ),
    t(
      "There are three ways: move the king to a safe square, capture the piece that checks, or put a piece in between.",
      "Hay tres maneras: mover el rey a una casilla segura, capturar la pieza que da jaque o poner una pieza en el medio.",
    ),
    t(
      "Any move that leaves your own king in check is illegal, even if it captures something.",
      "Toda jugada que deje a tu propio rey en jaque es ilegal, aunque capture algo.",
    ),
  ],
  examples: [
    {
      id: "fundamentals-check/example-1",
      fen: "r5k1/ppp2ppp/8/8/4r3/8/PPPB1PPP/R3K2R w - - 0 1",
      prompt: t(
        "The rook on e4 gives check. Go through the three ways.",
        "La torre de e4 da jaque. Repasa las tres maneras.",
      ),
      line: ["Be3"],
      notes: [
        t(
          "The bishop closes the e-file, and the pawn on f2 protects it.",
          "El alfil cierra la columna e, y el peón de f2 lo protege.",
        ),
      ],
      squares: ["e4", "e1", "e3"],
      explanation: t(
        "Capture: no white piece reaches e4. Move: the king could go to d1 or f1. Block: the bishop covers on e3 and the king stays where it is.",
        "Capturar: ninguna pieza blanca llega a e4. Mover: el rey podría ir a d1 o f1. Tapar: el alfil cubre en e3 y el rey se queda en su sitio.",
      ),
    },
    {
      id: "fundamentals-check/example-2",
      fen: "r3k2r/ppp2ppp/8/8/8/3n4/PPP2PPP/R3K2R w - - 0 1",
      prompt: t("Now a knight gives check.", "Ahora el que da jaque es un caballo."),
      line: ["cxd3"],
      notes: [
        t("The pawn captures the knight that gives check.", "El peón captura el caballo que da jaque."),
      ],
      squares: ["d3", "e1"],
      explanation: t(
        "A knight jumps, so nothing can be put in between. Against its check you can only capture it or move the king.",
        "El caballo salta, así que no se puede tapar. Contra su jaque solo puedes capturarlo o mover el rey.",
      ),
    },
  ],
  demonstration: {
    id: "fundamentals-check/demo",
    fen: "4k3/pp3ppp/8/8/8/2N5/PP3PPP/R5K1 w - - 0 1",
    prompt: t(
      "Give three checks in a row and watch how the king answers.",
      "Da tres jaques seguidos y mira cómo responde el rey.",
    ),
    line: ["Re1+", "Kd7", "Rd1+", "Ke7", "Nd5+"],
    notes: [
      t("The rook attacks along the open e-file.", "La torre ataca por la columna e abierta."),
      t(
        "Black cannot capture or block, so the king moves.",
        "Las negras no pueden capturar ni tapar, así que el rey se mueve.",
      ),
      t("Check again, now along the d-file.", "Otro jaque, ahora por la columna d."),
      t("The king leaves the d-file.", "El rey sale de la columna d."),
      t(
        "A knight check. The rook on d1 protects the knight.",
        "Jaque de caballo. La torre de d1 protege el caballo.",
      ),
    ],
    explanation: t(
      "A check forces an answer, but it does not win by itself. The king always had a free square here.",
      "Un jaque obliga a responder, pero no gana por sí solo. Aquí el rey siempre tuvo una casilla libre.",
    ),
  },
  exercises: [
    {
      id: "fundamentals-check/who-checks",
      stage: "guided",
      fen: "4k3/8/8/1b6/8/8/3P4/r3K2R w - - 0 1",
      prompt: t("White is in check. Which piece gives it?", "Las blancas están en jaque. ¿Qué pieza lo da?"),
      idea: t(
        "Follow the line of each black piece until it reaches something.",
        "Sigue la línea de cada pieza negra hasta que encuentre algo.",
      ),
      options: [
        { id: "a", text: t("The bishop on b5", "El alfil de b5") },
        { id: "b", text: t("The rook on a1", "La torre de a1") },
        { id: "c", text: t("Both", "Las dos") },
      ],
      correct: "b",
      explanation: t(
        "The rook sees the king along b1, c1 and d1, all empty. The bishop's diagonal passes through e2 and f1, beside the king.",
        "La torre ve al rey por b1, c1 y d1, todas vacías. La diagonal del alfil pasa por e2 y f1, al lado del rey.",
      ),
    },
    {
      id: "fundamentals-check/king-escapes",
      stage: "guided",
      fen: "4k3/8/8/7b/8/8/8/r3K3 w - - 0 1",
      prompt: t(
        "White is in check. Touch every square where the king can go.",
        "Las blancas están en jaque. Toca todas las casillas a las que puede ir el rey.",
      ),
      idea: t(
        "Leave the rook's rank, then check the bishop's diagonal.",
        "Sal de la fila de la torre y luego revisa la diagonal del alfil.",
      ),
      squares: ["d2", "f2"],
      rule: { type: "moves", from: "e1" },
      explanation: t(
        "The rook controls the first rank. The bishop on h5 controls e2 through g4 and f3. Only d2 and f2 are safe.",
        "La torre controla la primera fila. El alfil de h5 controla e2 a través de g4 y f3. Solo d2 y f2 son seguras.",
      ),
    },
    {
      id: "fundamentals-check/capture-checker",
      stage: "independent",
      fen: "3r2k1/ppp2ppp/8/8/8/5n2/PPP2PP1/R3R1K1 w - - 0 1",
      prompt: t(
        "White is in check. What is the best answer?",
        "Las blancas están en jaque. ¿Cuál es la mejor respuesta?",
      ),
      idea: t(
        "Of the three ways, try first the one that also wins material.",
        "De las tres maneras, prueba primero la que además gana material.",
      ),
      solutions: ["gxf3"],
      explanation: t(
        "The pawn on g2 captures the knight on f3. If the king only steps aside, the knight takes the rook on e1.",
        "El peón de g2 captura el caballo de f3. Si el rey solo se aparta, el caballo captura la torre de e1.",
      ),
    },
    {
      id: "fundamentals-check/only-block",
      stage: "independent",
      fen: "6k1/5ppp/8/8/8/3B4/1R3PPP/4r1K1 w - - 0 1",
      prompt: t(
        "White is in check and has only one legal move. Which one?",
        "Las blancas están en jaque y tienen una sola jugada legal. ¿Cuál es?",
      ),
      idea: t(
        "The king has no free square and the rook cannot be captured. One way is left.",
        "El rey no tiene casillas libres y no se puede capturar la torre. Queda una sola manera.",
      ),
      solutions: ["Bf1"],
      explanation: t(
        "The bishop comes back from d3 and closes the first rank. The white pawns on f2, g2 and h2 leave the king no exit.",
        "El alfil vuelve desde d3 y cierra la primera fila. Los peones blancos de f2, g2 y h2 no le dejan salida al rey.",
      ),
    },
    {
      id: "fundamentals-check/pinned-knight",
      stage: "assessment",
      fen: "4r1k1/8/3p4/8/4N3/8/8/4K3 w - - 0 1",
      prompt: t(
        "Can the white knight capture the pawn on d6?",
        "¿Puede el caballo blanco capturar el peón de d6?",
      ),
      idea: t(
        "Imagine the board after the knight leaves its square.",
        "Imagina el tablero después de que el caballo deje su casilla.",
      ),
      options: [
        { id: "a", text: t("Yes, and it wins a pawn", "Sí, y gana un peón") },
        { id: "b", text: t("No, the knight does not reach d6", "No, el caballo no llega a d6") },
        { id: "c", text: t("No, the king would be in check", "No, el rey quedaría en jaque") },
      ],
      correct: "c",
      explanation: t(
        "The knight does reach d6, but it is the only piece between the rook on e8 and the king on e1. Moving it is illegal.",
        "El caballo sí alcanza d6, pero es la única pieza entre la torre de e8 y el rey de e1. Moverlo es ilegal.",
      ),
    },
    {
      id: "fundamentals-check/double-check",
      stage: "assessment",
      fen: "4k3/8/3N4/8/1b6/8/8/4R1K1 b - - 0 1",
      prompt: t(
        "Two white pieces give check at the same time. Touch every square where the black king can go.",
        "Dos piezas blancas dan jaque a la vez. Toca todas las casillas a las que puede ir el rey negro.",
      ),
      idea: t(
        "Capturing one checking piece leaves the other one. So the king must move.",
        "Si capturas una de las piezas, la otra sigue dando jaque. Así que el rey debe moverse.",
      ),
      squares: ["d7", "d8", "f8"],
      rule: { type: "moves", from: "e8" },
      explanation: t(
        "The bishop could take either piece, but the other would still give check. The rook covers e7 and the knight covers f7.",
        "El alfil podría capturar cualquiera de las dos, pero la otra seguiría dando jaque. La torre cubre e7 y el caballo cubre f7.",
      ),
    },
    {
      id: "fundamentals-check/opening-block",
      stage: "transfer",
      fen: "rnbqkbnr/pp2pppp/3p4/1Bp5/4P3/5N2/PPPP1PPP/RNBQK2R b KQkq - 1 3",
      prompt: t(
        "Early in a game, Black is in check. Which bishop move answers it?",
        "Al comienzo de una partida, las negras están en jaque. ¿Qué jugada de alfil lo resuelve?",
      ),
      idea: t(
        "Close the diagonal between the white bishop and your king.",
        "Cierra la diagonal entre el alfil blanco y tu rey.",
      ),
      solutions: ["Bd7"],
      unique: false,
      explanation: t(
        "The bishop from c8 blocks the diagonal and comes into play. The king and the queen both protect it.",
        "El alfil de c8 tapa la diagonal y entra en juego. El rey y la dama lo protegen.",
      ),
    },
  ],
  summary: t(
    "In check, ask three questions: can I capture, can I block, can I move?",
    "En jaque, hazte tres preguntas: ¿puedo capturar?, ¿puedo tapar?, ¿puedo moverme?",
  ),
};

const checkmate: Lesson = {
  id: "fundamentals-checkmate",
  module: "fundamentals",
  title: t("Checkmate", "Jaque mate"),
  objectives: [
    t("Tell a check from a checkmate.", "Distinguir un jaque de un jaque mate."),
    t("Find a mate in one move.", "Encontrar un mate en una jugada."),
  ],
  prerequisites: ["fundamentals-check"],
  concepts: ["check-and-mate"],
  difficulty: 1,
  minutes: 12,
  intro: [
    t(
      "Checkmate is a check with no answer. The king cannot move, the piece cannot be captured and nothing can block. The game ends.",
      "El jaque mate es un jaque sin respuesta. El rey no puede moverse, la pieza no se puede capturar y nada puede tapar. La partida termina.",
    ),
    t(
      "To test a mate, first look at every square around the king. Then look at capture and block.",
      "Para comprobar un mate, mira primero todas las casillas alrededor del rey. Después revisa si se puede capturar o tapar.",
    ),
    t(
      "A queen beside the king needs a helper that protects her. Without one the king simply takes her.",
      "Una dama pegada al rey necesita una ayudante que la proteja. Sin ella, el rey simplemente la captura.",
    ),
  ],
  examples: [
    {
      id: "fundamentals-checkmate/example-1",
      fen: "6k1/5ppp/8/8/8/8/5PPP/3R2K1 w - - 0 1",
      prompt: t(
        "The black king is shut in by its own pawns.",
        "El rey negro está encerrado por sus propios peones.",
      ),
      line: ["Rd8#"],
      notes: [t("The rook attacks the whole eighth rank.", "La torre ataca toda la octava fila.")],
      squares: ["d8", "f7", "g7", "h7"],
      explanation: t(
        "The king cannot use f8 or h8 because the rook attacks them. Its pawns occupy f7, g7 and h7. No black piece can block. It is mate.",
        "El rey no puede usar f8 ni h8 porque la torre las ataca. Sus peones ocupan f7, g7 y h7. Ninguna pieza negra puede tapar. Es mate.",
      ),
    },
    {
      id: "fundamentals-checkmate/example-2",
      fen: "r1bqkb1r/pppp1ppp/2n2n2/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR w KQkq - 4 4",
      prompt: t("Queen and bishop aim at the same square.", "La dama y el alfil apuntan a la misma casilla."),
      line: ["Qxf7#"],
      notes: [
        t(
          "The queen lands beside the king and the bishop on c4 protects her.",
          "La dama cae junto al rey y el alfil de c4 la protege.",
        ),
      ],
      squares: ["f7", "c4", "e8"],
      explanation: t(
        "The king cannot capture the queen because of the bishop. She controls e7, and Black's own pieces fill the other squares.",
        "El rey no puede capturar la dama por culpa del alfil. Ella controla e7, y las piezas negras ocupan las demás casillas.",
      ),
    },
  ],
  demonstration: {
    id: "fundamentals-checkmate/demo",
    fen: "rn1q2kr/ppp3pp/3bbn2/4N3/3p4/1QP5/PP3PPP/RNB1K2R w KQ - 3 10",
    prompt: t(
      "Start with a check that leaves the king one square.",
      "Empieza con un jaque que le deje una sola casilla al rey.",
    ),
    line: ["Qxe6+", "Kf8", "Qf7#"],
    notes: [
      t(
        "The queen takes the bishop and gives check along the diagonal.",
        "La dama captura el alfil y da jaque por la diagonal.",
      ),
      t("This is Black's only legal move.", "Es la única jugada legal de las negras."),
      t(
        "The knight on e5 protects the queen on f7. The king has no square.",
        "El caballo de e5 protege la dama de f7. El rey no tiene casillas.",
      ),
    ],
    explanation: t(
      "The queen gives the mate and the knight is the helper. Count the free squares before each check.",
      "La dama da el mate y el caballo es el ayudante. Cuenta las casillas libres antes de cada jaque.",
    ),
    source: "lichess:b1hui",
  },
  exercises: [
    {
      id: "fundamentals-checkmate/pawn-helper",
      stage: "guided",
      fen: "r5k1/2Q4p/q3p1pP/3p1pP1/1p1P1P2/1P6/P7/1K3R2 w - - 5 44",
      prompt: t("White mates in one move. How?", "Las blancas dan mate en una jugada. ¿Cómo?"),
      idea: t(
        "The pawn on h6 can protect the queen beside the king.",
        "El peón de h6 puede proteger la dama junto al rey.",
      ),
      solutions: ["Qg7#"],
      source: "lichess:QIVuU",
      explanation: t(
        "The pawn on h6 protects the queen on g7. She covers f7, f8 and h8, and Black's own pawn occupies h7.",
        "El peón de h6 protege la dama en g7. Ella cubre f7, f8 y h8, y el propio peón negro ocupa h7.",
      ),
    },
    {
      id: "fundamentals-checkmate/is-it-mate",
      stage: "guided",
      fen: "3R2k1/5ppp/3b4/8/8/8/5PPP/6K1 b - - 0 1",
      prompt: t("The white rook gives check. Is it checkmate?", "La torre blanca da jaque. ¿Es jaque mate?"),
      idea: t(
        "The king has no square. Check the other two ways of answering.",
        "El rey no tiene casillas. Revisa las otras dos maneras de responder.",
      ),
      options: [
        { id: "a", text: t("Yes, it is mate", "Sí, es mate") },
        { id: "b", text: t("No, the king can escape", "No, el rey puede escapar") },
        { id: "c", text: t("No, the bishop can block", "No, el alfil puede tapar") },
      ],
      correct: "c",
      explanation: t(
        "The bishop goes from d6 to f8 and closes the eighth rank. Without that bishop it would be mate.",
        "El alfil va de d6 a f8 y cierra la octava fila. Sin ese alfil sería mate.",
      ),
    },
    {
      id: "fundamentals-checkmate/crowded-king",
      stage: "independent",
      fen: "r2qkb1r/pppnpp1p/5np1/6N1/2BP4/2N5/PPP2PPP/R1Bb1RK1 w kq - 0 9",
      prompt: t(
        "Black has just captured the white queen. What is White's strongest answer?",
        "Las negras acaban de capturar la dama blanca. ¿Cuál es la respuesta más fuerte?",
      ),
      idea: t(
        "Look at the black king. How many free squares does it have?",
        "Mira al rey negro. ¿Cuántas casillas libres tiene?",
      ),
      solutions: ["Bxf7#"],
      source: "lichess:0bLi1",
      explanation: t(
        "The knight on g5 protects the bishop on f7. The other squares around the king are full of black pieces, so it is mate. The lost queen no longer matters.",
        "El caballo de g5 protege el alfil en f7. Las demás casillas alrededor del rey están llenas de piezas negras, así que es mate. La dama perdida ya no importa.",
      ),
    },
    {
      id: "fundamentals-checkmate/rook-behind",
      stage: "independent",
      fen: "2kr2r1/pp2Qp1p/5p2/1N6/5p2/1P3P2/P1Pq3P/R3R2K b - - 1 18",
      prompt: t("Black to move. Find the mate in one.", "Juegan las negras. Encuentra el mate en una."),
      idea: t(
        "One black rook owns an open file next to the white king.",
        "Una torre negra domina una columna abierta junto al rey blanco.",
      ),
      solutions: ["Qg2#"],
      source: "lichess:pSEQG",
      explanation: t(
        "The rook on g8 protects the queen on g2 through the open g-file. She attacks g1 and h2, so the king has nowhere to go.",
        "La torre de g8 protege la dama en g2 por la columna g abierta. Ella ataca g1 y h2, así que el rey no tiene adónde ir.",
      ),
    },
    {
      id: "fundamentals-checkmate/surrounded",
      stage: "independent",
      fen: "1rkn1r2/1p2n2p/p2R4/2pPp1p1/Q1P1Pp2/8/PP1Nq1PP/1K5R w - - 0 27",
      prompt: t(
        "White has four checks here. Which one ends the game?",
        "Las blancas tienen cuatro jaques. ¿Cuál termina la partida?",
      ),
      idea: t(
        "The queen needs a protected square beside the king. See what the rook on d6 defends.",
        "La dama necesita una casilla protegida junto al rey. Mira qué defiende la torre de d6.",
      ),
      solutions: ["Qd7#"],
      source: "lichess:GagNA",
      explanation: t(
        "The rook on d6 protects the queen on d7, and she covers c7. The rook on b8, the knight on d8 and the pawn on b7 shut in their own king.",
        "La torre de d6 protege la dama en d7, y ella cubre c7. La torre de b8, el caballo de d8 y el peón de b7 encierran a su propio rey.",
      ),
    },
    {
      id: "fundamentals-checkmate/bishops-and-rook",
      stage: "assessment",
      fen: "4r3/4B1R1/pkb4p/4b3/1P1pp2P/8/P1P1B3/1K6 w - - 1 36",
      prompt: t(
        "White mates in one with help from every piece. Which move is it?",
        "Las blancas dan mate en una con ayuda de todas sus piezas. ¿Qué jugada es?",
      ),
      idea: t("One bishop is hiding the rook's rank.", "Un alfil está tapando la fila de la torre."),
      solutions: ["Bc5#"],
      source: "lichess:dljkg",
      explanation: t(
        "The bishop checks from c5, protected by the pawn on b4. The rook now controls a7, b7 and c7. The pawn covers a5 and the other bishop covers b5.",
        "El alfil da jaque desde c5, protegido por el peón de b4. La torre ahora controla a7, b7 y c7. El peón cubre a5 y el otro alfil cubre b5.",
      ),
    },
    {
      id: "fundamentals-checkmate/two-ways",
      stage: "assessment",
      fen: "2r3rk/p4R2/1p5P/2p2Qq1/2Pp4/3P4/PP3P2/5K2 w - - 5 43",
      prompt: t(
        "The black queen attacks yours. How does White finish the game now?",
        "La dama negra ataca la tuya. ¿Cómo terminan la partida las blancas ahora mismo?",
      ),
      idea: t(
        "Queen and rook aim at the same square in front of the king.",
        "La dama y la torre apuntan a la misma casilla frente al rey.",
      ),
      solutions: ["Rh7#", "Qh7#"],
      source: "lichess:XzHIf",
      explanation: t(
        "On h7 the rook is protected by the queen, and the queen by the rook, so both captures of that square mate. The rook on g8 blocks its own king.",
        "En h7 la dama protege la torre y la torre protege la dama, así que las dos jugadas dan mate. La torre de g8 tapa a su propio rey.",
      ),
    },
    {
      id: "fundamentals-checkmate/king-outside",
      stage: "transfer",
      fen: "r3k2r/pQ3ppp/3bpn2/8/3q4/1BN4K/PP3PPP/R6R b kq - 6 18",
      prompt: t(
        "The white king has walked in front of its pawns. How does Black punish it?",
        "El rey blanco salió por delante de sus peones. ¿Cómo lo castigan las negras?",
      ),
      idea: t(
        "The knight can protect the queen near the king.",
        "El caballo puede proteger la dama cerca del rey.",
      ),
      solutions: ["Qg4#"],
      source: "lichess:lIg28",
      explanation: t(
        "The knight on f6 protects the queen on g4. She covers h4 and g3, and White's own pawns occupy g2 and h2. An open king can be mated in the middle of the board too.",
        "El caballo de f6 protege la dama en g4. Ella cubre h4 y g3, y los peones blancos ocupan g2 y h2. Un rey expuesto también recibe mate lejos de su rincón.",
      ),
    },
  ],
  summary: t(
    "Mate means no square, no capture and no block. Give the queen a helper.",
    "Mate significa sin casilla, sin captura y sin tapar. Dale una ayudante a la dama.",
  ),
};

const stalemate: Lesson = {
  id: "fundamentals-stalemate",
  module: "fundamentals",
  title: t("Stalemate", "Rey ahogado"),
  objectives: [
    t("Recognize a stalemate and tell it from a mate.", "Reconocer el ahogado y distinguirlo del mate."),
    t(
      "Avoid it when you are winning and look for it when you are losing.",
      "Evitarlo cuando ganas y buscarlo cuando pierdes.",
    ),
  ],
  prerequisites: ["fundamentals-checkmate"],
  concepts: ["stalemate"],
  difficulty: 1,
  minutes: 10,
  intro: [
    t(
      "Stalemate happens when the side to move has no legal move and is not in check. The game is a draw.",
      "Hay ahogado cuando el que debe mover no tiene jugadas legales y no está en jaque. La partida es tablas.",
    ),
    t(
      "The only difference from mate is the check. With check it is mate, without check it is a draw.",
      "La única diferencia con el mate es el jaque. Con jaque es mate, sin jaque es empate.",
    ),
    t(
      "All pieces count. If the king is stuck but a pawn can still move, the game goes on.",
      "Cuentan todas las piezas. Si el rey está encerrado pero un peón puede moverse, la partida sigue.",
    ),
  ],
  examples: [
    {
      id: "fundamentals-stalemate/example-1",
      fen: "7k/5Q2/8/8/8/8/8/K7 b - - 0 1",
      prompt: t("Black is to move and has only the king.", "Juegan las negras y solo tienen el rey."),
      line: [],
      notes: [],
      squares: ["g8", "g7", "h7"],
      explanation: t(
        "The queen on f7 attacks g8, g7 and h7, but not h8. The king is not in check and cannot move. It is a draw, although White has a whole queen more.",
        "La dama de f7 ataca g8, g7 y h7, pero no h8. El rey no está en jaque y no puede moverse. Es tablas, aunque las blancas tengan una dama de más.",
      ),
    },
    {
      id: "fundamentals-stalemate/example-2",
      fen: "7k/8/6K1/8/8/8/5Q2/8 w - - 0 1",
      prompt: t(
        "White can mate, but plays one square too short.",
        "Las blancas pueden dar mate, pero se quedan una casilla cortas.",
      ),
      line: ["Qf7"],
      notes: [
        t(
          "A mistake. The king on h8 has no move and there is no check.",
          "Un error. El rey de h8 no tiene jugadas y no hay jaque.",
        ),
      ],
      mistakes: [0],
      squares: ["f7", "f8"],
      explanation: t(
        "One square further, Qf8 is mate: the queen checks along the eighth rank and the white king covers g7 and h7.",
        "Una casilla más allá, Qf8 es mate: la dama da jaque por la octava fila y el rey blanco cubre g7 y h7.",
      ),
    },
  ],
  demonstration: {
    id: "fundamentals-stalemate/demo",
    fen: "7k/8/5K2/8/8/8/8/3Q4 w - - 0 1",
    prompt: t(
      "Leave the king one free square, then mate.",
      "Déjale una casilla libre al rey y después da mate.",
    ),
    line: ["Qd7", "Kg8", "Qg7#"],
    notes: [
      t(
        "The queen takes h7 and g7 away, but g8 stays free. So there is no stalemate.",
        "La dama le quita h7 y g7, pero g8 queda libre. Por eso no hay ahogado.",
      ),
      t("The only legal move.", "La única jugada legal."),
      t(
        "The king on f6 protects the queen. Now it is check and mate.",
        "El rey de f6 protege la dama. Ahora sí hay jaque y mate.",
      ),
    ],
    explanation: t(
      "Before each quiet move with the queen, ask which legal move the other king has left.",
      "Antes de cada jugada tranquila con la dama, pregúntate qué jugada legal le queda al otro rey.",
    ),
  },
  exercises: [
    {
      id: "fundamentals-stalemate/corner-name",
      stage: "guided",
      fen: "k7/2Q5/8/8/8/8/8/7K b - - 0 1",
      prompt: t("Black is to move. What is this position?", "Juegan las negras. ¿Qué es esta posición?"),
      idea: t(
        "First ask whether the king is attacked. Then look for legal moves.",
        "Pregunta primero si el rey está atacado. Después busca jugadas legales.",
      ),
      options: [
        { id: "a", text: t("Checkmate", "Jaque mate") },
        { id: "b", text: t("Stalemate", "Ahogado") },
        { id: "c", text: t("The game goes on", "La partida sigue") },
      ],
      correct: "b",
      explanation: t(
        "The queen on c7 attacks a7, b7 and b8, but not a8. There is no check and no legal move, so it is stalemate.",
        "La dama de c7 ataca a7, b7 y b8, pero no a8. No hay jaque ni jugada legal, así que es ahogado.",
      ),
    },
    {
      id: "fundamentals-stalemate/spare-pawn",
      stage: "guided",
      fen: "k7/2Q5/8/8/7p/8/8/7K b - - 0 1",
      prompt: t(
        "Black is to move and now has a pawn on h4. What is this position?",
        "Juegan las negras y ahora tienen un peón en h4. ¿Qué es esta posición?",
      ),
      idea: t(
        "Stalemate needs that no unit at all can move.",
        "Para que haya ahogado, ninguna pieza ni peón debe poder moverse.",
      ),
      options: [
        { id: "a", text: t("Checkmate", "Jaque mate") },
        { id: "b", text: t("Stalemate", "Ahogado") },
        { id: "c", text: t("The game goes on", "La partida sigue") },
      ],
      correct: "c",
      explanation: t(
        "The king cannot move, but the pawn can go to h3. While one legal move exists there is no stalemate.",
        "El rey no puede moverse, pero el peón puede ir a h3. Mientras exista una jugada legal, no hay ahogado.",
      ),
    },
    {
      id: "fundamentals-stalemate/bad-move",
      stage: "independent",
      fen: "k7/8/1K6/8/8/8/2Q5/8 w - - 0 1",
      prompt: t(
        "White is winning. Which of these moves gives away the win at once?",
        "Las blancas están ganando. ¿Cuál de estas jugadas regala la victoria de inmediato?",
      ),
      idea: t(
        "After each move, count the squares left to the black king.",
        "Después de cada jugada, cuenta las casillas que le quedan al rey negro.",
      ),
      options: [
        { id: "a", text: t("Qc8", "Qc8") },
        { id: "b", text: t("Qc7", "Qc7") },
        { id: "c", text: t("Qh7", "Qh7") },
      ],
      correct: "b",
      explanation: t(
        "After Qc7 the king on a8 has no square and is not in check. Qc8 is mate. After Qh7 the king can still go to b8.",
        "Tras Qc7 el rey de a8 no tiene casillas y no está en jaque. Qc8 es mate. Tras Qh7 el rey todavía puede ir a b8.",
      ),
    },
    {
      id: "fundamentals-stalemate/black-mates",
      stage: "independent",
      fen: "7K/8/6k1/8/8/1q6/8/8 b - - 0 1",
      prompt: t(
        "Black to move. One queen move mates and another one only draws. Which one mates?",
        "Juegan las negras. Una jugada de dama da mate y otra solo empata. ¿Cuál da mate?",
      ),
      idea: t(
        "You need a check along the edge where the king stands.",
        "Necesitas un jaque por el borde donde está el rey.",
      ),
      solutions: ["Qb8#"],
      explanation: t(
        "The queen checks along the eighth rank and the king on g6 covers g7 and h7. The move Qf7 would be stalemate, because it takes every square without giving check.",
        "La dama da jaque por la octava fila y el rey de g6 cubre g7 y h7. La jugada Qf7 sería ahogado, porque quita todas las casillas sin dar jaque.",
      ),
    },
    {
      id: "fundamentals-stalemate/blocked-pawns",
      stage: "independent",
      fen: "7k/8/7K/6p1/6P1/8/5Q2/8 w - - 0 1",
      prompt: t(
        "Black's last pawn cannot move either. How does White win at once?",
        "El último peón negro tampoco puede moverse. ¿Cómo ganan las blancas de inmediato?",
      ),
      idea: t(
        "Without a check it would be a draw. Look for the rank of the king.",
        "Sin jaque sería empate. Busca la fila del rey.",
      ),
      solutions: ["Qf8#"],
      explanation: t(
        "The pawn on g5 is blocked by the one on g4, so Qf7 would be stalemate. On f8 the queen gives check, and the white king guards g7 and h7.",
        "El peón de g5 está bloqueado por el de g4, así que Qf7 sería ahogado. En f8 la dama da jaque, y el rey blanco cuida g7 y h7.",
      ),
    },
    {
      id: "fundamentals-stalemate/rook-offer",
      stage: "assessment",
      fen: "8/6k1/8/8/8/1q6/8/K6R w - - 0 1",
      prompt: t(
        "White is losing. Only one move saves the draw. Which one?",
        "Las blancas están perdidas. Solo una jugada salva el empate. ¿Cuál?",
      ),
      idea: t(
        "Your king has no moves. What happens if the rook disappears?",
        "Tu rey no tiene jugadas. ¿Qué pasa si la torre desaparece?",
      ),
      solutions: ["Rh7+"],
      explanation: t(
        "The queen on b3 already takes a2, b1 and b2 from the king. If Black captures the rook on h7, it is stalemate. If the king runs, the rook keeps giving check.",
        "La dama de b3 ya le quita a2, b1 y b2 al rey. Si las negras capturan la torre en h7, es ahogado. Si el rey huye, la torre sigue dando jaque.",
      ),
    },
    {
      id: "fundamentals-stalemate/rook-pawn",
      stage: "transfer",
      fen: "8/8/8/8/8/k7/p7/K7 w - - 0 1",
      prompt: t(
        "White is to move and Black is one step from a new queen. What is the result?",
        "Juegan las blancas y las negras están a un paso de tener una dama nueva. ¿Cuál es el resultado?",
      ),
      idea: t("Test every square around the white king.", "Prueba cada casilla alrededor del rey blanco."),
      options: [
        { id: "a", text: t("Black wins", "Ganan las negras") },
        { id: "b", text: t("Draw", "Tablas") },
      ],
      correct: "b",
      rule: { type: "verdict", expect: "draw" },
      explanation: t(
        "The pawn covers b1, the black king covers b2 and protects a2. White is not in check and has no move. The pawn never gets to promote.",
        "El peón cubre b1, y el rey negro cubre b2 y protege a2. Las blancas no están en jaque y no tienen jugada. El peón nunca llega a coronar.",
      ),
    },
  ],
  summary: t(
    "No check and no legal move means a draw. When you are ahead, leave the other king a move or give check.",
    "Sin jaque y sin jugada legal es empate. Si vas ganando, deja una jugada al otro rey o da jaque.",
  ),
};

const castling: Lesson = {
  id: "fundamentals-castling",
  module: "fundamentals",
  title: t("Castling", "El enroque"),
  objectives: [
    t("Castle on both sides of the board.", "Enrocar hacia los dos lados del tablero."),
    t("Know the conditions that allow it.", "Conocer las condiciones que lo permiten."),
  ],
  prerequisites: ["fundamentals-check"],
  concepts: ["castling", "special-moves", "king-safety"],
  difficulty: 1,
  minutes: 12,
  intro: [
    t(
      "Castling is the only move with two pieces. The king goes two squares towards a rook, and the rook jumps to the other side of the king.",
      "El enroque es la única jugada con dos piezas. El rey avanza dos casillas hacia una torre, y la torre pasa al otro lado del rey.",
    ),
    t(
      "It is written O-O on the king's side and O-O-O on the queen's side. The king ends on g1 or c1 with White, and on g8 or c8 with Black.",
      "Se escribe O-O en el flanco de rey y O-O-O en el flanco de dama. El rey termina en g1 o c1 con blancas, y en g8 o c8 con negras.",
    ),
    t(
      "Conditions: king and rook have not moved, the squares between them are empty, and the king is not in check, does not cross an attacked square and does not end on one.",
      "Condiciones: ni el rey ni la torre se han movido, no hay piezas entre ellos, y el rey no está en jaque, no cruza una casilla atacada y no termina en una.",
    ),
  ],
  examples: [
    {
      id: "fundamentals-castling/example-1",
      fen: "r1bqk1nr/pppp1ppp/2n5/2b1p3/2B1P3/5N2/PPPP1PPP/RNBQK2R w KQkq - 4 4",
      prompt: t(
        "Bishop and knight have left. The king can castle.",
        "El alfil y el caballo ya salieron. El rey puede enrocar.",
      ),
      line: ["O-O", "Nf6", "d3"],
      notes: [
        t(
          "The king goes from e1 to g1 and the rook from h1 to f1.",
          "El rey va de e1 a g1 y la torre de h1 a f1.",
        ),
        t("Black prepares to do the same.", "Las negras se preparan para hacer lo mismo."),
        t(
          "The pawn protects e4. The king is behind its pawns.",
          "El peón protege e4. El rey está detrás de sus peones.",
        ),
      ],
      squares: ["g1", "f1"],
      explanation: t(
        "In one move the king leaves the centre and the rook comes closer to it.",
        "En una sola jugada el rey deja el centro y la torre se acerca a él.",
      ),
    },
    {
      id: "fundamentals-castling/example-2",
      fen: "r3kbnr/pppqpppp/2n5/3p1b2/3P1B2/2N5/PPPQPPPP/R3KBNR w KQkq - 6 5",
      prompt: t("Now the queen's side is empty.", "Ahora está vacío el flanco de dama."),
      line: ["O-O-O", "e6"],
      notes: [
        t(
          "The king goes from e1 to c1 and the rook from a1 to d1.",
          "El rey va de e1 a c1 y la torre de a1 a d1.",
        ),
        t(
          "Black develops first. Later the black king may castle on the same side, to c8.",
          "Las negras desarrollan primero. Más tarde el rey negro podrá enrocar hacia el mismo lado, a c8.",
        ),
      ],
      squares: ["c1", "d1"],
      explanation: t(
        "The king also moves two squares here. It is the rook that travels further.",
        "Aquí el rey también se mueve dos casillas. La que viaja más es la torre.",
      ),
    },
  ],
  demonstration: {
    id: "fundamentals-castling/demo",
    fen: start,
    prompt: t(
      "Clear the way and castle on the king's side.",
      "Despeja el camino y enroca en el flanco de rey.",
    ),
    line: ["e4", "e5", "Nf3", "Nc6", "Bc4", "Nf6", "d3", "Be7", "O-O", "O-O"],
    notes: [
      t("The pawn opens the way for the bishop.", "El peón le abre paso al alfil."),
      t("Black answers in the same way.", "Las negras responden igual."),
      t("The knight leaves g1.", "El caballo deja g1."),
      t("Black defends the pawn on e5.", "Las negras defienden el peón de e5."),
      t(
        "The bishop leaves f1. Now nothing stands between king and rook.",
        "El alfil deja f1. Ya no hay nada entre el rey y la torre.",
      ),
      t("The black knight attacks e4.", "El caballo negro ataca e4."),
      t("White protects the pawn first.", "Las blancas protegen primero el peón."),
      t("Black also clears the way.", "Las negras también despejan el camino."),
      t("White castles.", "Las blancas enrocan."),
      t("And so does Black.", "Y las negras también."),
    ],
    explanation: t(
      "To castle short you only need to move two pieces, the knight and the bishop.",
      "Para enrocar corto solo necesitas mover dos piezas, el caballo y el alfil.",
    ),
  },
  exercises: [
    {
      id: "fundamentals-castling/black-castles",
      stage: "guided",
      fen: "r1bqk2r/pppp1ppp/2n2n2/1B2p3/1b2P3/2N2N2/PPPP1PPP/R1BQ1RK1 b kq - 7 5",
      prompt: t(
        "Black wants to bring the king to safety with one move. Which one?",
        "Las negras quieren poner el rey a salvo en una jugada. ¿Cuál?",
      ),
      idea: t(
        "The knight and the bishop of the king's side have already left.",
        "El caballo y el alfil del flanco de rey ya salieron.",
      ),
      solutions: ["O-O"],
      unique: false,
      explanation: t(
        "The squares f8 and g8 are empty and no white piece attacks them. The king goes to g8 and the rook to f8.",
        "Las casillas f8 y g8 están vacías y ninguna pieza blanca las ataca. El rey va a g8 y la torre a f8.",
      ),
    },
    {
      id: "fundamentals-castling/crossing-attack",
      stage: "guided",
      fen: "3k1r2/8/8/8/8/8/8/4K2R w K - 0 1",
      prompt: t(
        "King and rook have not moved. Can White castle now?",
        "El rey y la torre no se han movido. ¿Pueden enrocar ahora las blancas?",
      ),
      idea: t(
        "Look at every square the king touches on its way.",
        "Mira cada casilla que pisa el rey en su camino.",
      ),
      options: [
        { id: "a", text: t("Yes, the way is empty", "Sí, el camino está vacío") },
        {
          id: "b",
          text: t("No, the king would cross an attacked square", "No, el rey cruzaría una casilla atacada"),
        },
        { id: "c", text: t("No, the king is in check", "No, el rey está en jaque") },
      ],
      correct: "b",
      explanation: t(
        "The rook on f8 attacks f1 down the open file. The king would have to cross f1, so castling is illegal.",
        "La torre de f8 ataca f1 por la columna abierta. El rey tendría que cruzar f1, así que el enroque es ilegal.",
      ),
    },
    {
      id: "fundamentals-castling/king-squares",
      stage: "independent",
      fen: "4k3/8/8/8/8/8/3PPP2/R3K2R w KQ - 0 1",
      prompt: t(
        "White may castle on both sides. Touch every square where the king can arrive.",
        "Las blancas pueden enrocar hacia los dos lados. Toca todas las casillas a las que puede llegar el rey.",
      ),
      idea: t(
        "Count the normal steps and also the two special ones.",
        "Cuenta los pasos normales y también los dos especiales.",
      ),
      squares: ["c1", "d1", "f1", "g1"],
      rule: { type: "moves", from: "e1" },
      explanation: t(
        "One step takes it to d1 or f1. Castling takes it to g1 or c1. Its own pawns occupy the squares in front.",
        "Con un paso llega a d1 o f1. Con el enroque llega a g1 o c1. Sus peones ocupan las casillas de enfrente.",
      ),
    },
    {
      id: "fundamentals-castling/rook-crossing",
      stage: "independent",
      fen: "1r2k3/8/8/8/8/8/8/R3K3 w Q - 0 1",
      prompt: t(
        "The black rook attacks b1. Can White castle on the queen's side?",
        "La torre negra ataca b1. ¿Pueden las blancas enrocar en el flanco de dama?",
      ),
      idea: t(
        "The condition is about the path of the king, not of the rook.",
        "La condición es sobre el camino del rey, no de la torre.",
      ),
      options: [
        { id: "a", text: t("Yes, the king never touches b1", "Sí, el rey nunca pisa b1") },
        { id: "b", text: t("No, b1 is attacked", "No, b1 está atacada") },
        { id: "c", text: t("No, the rook has too far to go", "No, la torre tiene que ir demasiado lejos") },
      ],
      correct: "a",
      explanation: t(
        "The king goes e1, d1, c1 and none of those squares is attacked. Only the rook crosses b1, and that is allowed.",
        "El rey pasa por e1, d1 y c1, y ninguna está atacada. Solo la torre cruza b1, y eso está permitido.",
      ),
    },
    {
      id: "fundamentals-castling/in-check",
      stage: "independent",
      fen: "r1bqk2r/pppp1ppp/2n2n2/4p3/1b1PP3/3B1N2/PPP2PPP/RNBQK2R w KQkq - 0 5",
      prompt: t(
        "Black has just given check from b4. What about White's castling?",
        "Las negras acaban de dar jaque desde b4. ¿Qué pasa con el enroque blanco?",
      ),
      idea: t(
        "A check must be answered, but a check that is answered leaves no mark.",
        "Hay que responder al jaque, pero un jaque ya resuelto no deja huella.",
      ),
      options: [
        { id: "a", text: t("White can castle to escape", "Pueden enrocar para escapar") },
        {
          id: "b",
          text: t(
            "Not now, but later if they block the check",
            "Ahora no, pero más tarde sí, si tapan el jaque",
          ),
        },
        {
          id: "c",
          text: t("The right is lost for the whole game", "El derecho se pierde para toda la partida"),
        },
      ],
      correct: "b",
      explanation: t(
        "You cannot castle out of check. If White blocks, for example with a piece on d2, the king has not moved and may castle later.",
        "No se puede enrocar estando en jaque. Si las blancas tapan, por ejemplo con una pieza en d2, el rey no se ha movido y podrá enrocar después.",
      ),
    },
    {
      id: "fundamentals-castling/only-one-side",
      stage: "assessment",
      fen: "r2q1rk1/p1p1bppp/b1p2n2/3p4/8/2N1BN2/PPPQ1PPP/R3K2R w KQ - 0 11",
      prompt: t(
        "White wants to castle. On which side is it legal?",
        "Las blancas quieren enrocar. ¿Hacia qué lado es legal?",
      ),
      idea: t(
        "Follow the long diagonal of the black bishop on a6.",
        "Sigue la diagonal del alfil negro de a6.",
      ),
      solutions: ["O-O-O"],
      unique: false,
      explanation: t(
        "The bishop on a6 attacks f1 through b5, c4, d3 and e2, so short castling is illegal. On the queen's side b1, c1 and d1 are empty and safe for the king.",
        "El alfil de a6 ataca f1 por b5, c4, d3 y e2, así que el enroque corto es ilegal. En el flanco de dama, b1, c1 y d1 están vacías y el rey pasa sin peligro.",
      ),
    },
    {
      id: "fundamentals-castling/castling-attack",
      stage: "transfer",
      fen: "8/3k1ppp/8/8/8/8/1r3PPP/R3K3 w Q - 0 1",
      prompt: t(
        "An endgame with rooks. Which move wins a whole rook?",
        "Un final de torres. ¿Qué jugada gana una torre entera?",
      ),
      idea: t(
        "Two pieces move at once, so two things can be attacked at once.",
        "Se mueven dos piezas a la vez, así que se pueden atacar dos cosas a la vez.",
      ),
      solutions: ["O-O-O+"],
      explanation: t(
        "The rook lands on d1 and checks the king on d7. The white king lands on c1 and attacks the rook on b2. Black must answer the check and loses the rook.",
        "La torre cae en d1 y da jaque al rey de d7. El rey blanco cae en c1 y ataca la torre de b2. Las negras deben responder al jaque y pierden la torre.",
      ),
    },
  ],
  summary: t(
    "King two squares, rook to the other side. Never from check, through check or into check.",
    "El rey avanza dos casillas y la torre pasa al otro lado. Nunca desde un jaque, a través de un jaque ni hacia un jaque.",
  ),
};

const enPassant: Lesson = {
  id: "fundamentals-en-passant",
  module: "fundamentals",
  title: t("En passant", "Captura al paso"),
  objectives: [
    t("Capture en passant when it is allowed.", "Capturar al paso cuando está permitido."),
    t("Know when the right does not exist or has expired.", "Saber cuándo el derecho no existe o ya venció."),
  ],
  prerequisites: ["fundamentals-checkmate"],
  concepts: ["special-moves"],
  difficulty: 2,
  minutes: 10,
  intro: [
    t(
      "When a pawn advances two squares and lands beside an enemy pawn, that pawn may capture it as if it had moved only one.",
      "Cuando un peón avanza dos casillas y cae al lado de un peón rival, ese peón puede capturarlo como si hubiera avanzado solo una.",
    ),
    t(
      "The capturing pawn moves diagonally to the empty square behind the other pawn. This is called en passant.",
      "El peón que captura se mueve en diagonal a la casilla vacía que quedó detrás del otro. Se llama captura al paso.",
    ),
    t(
      "The right lasts one move. If you play something else, it is gone.",
      "El derecho dura una sola jugada. Si juegas otra cosa, se pierde.",
    ),
  ],
  examples: [
    {
      id: "fundamentals-en-passant/example-1",
      fen: start,
      prompt: t(
        "A white pawn reaches the fifth rank and Black tries to pass it.",
        "Un peón blanco llega a la quinta fila y las negras intentan pasar a su lado.",
      ),
      line: ["e4", "e6", "e5", "d5", "exd6"],
      notes: [
        t("Two squares from the start.", "Dos casillas desde el inicio."),
        t("Black moves one square.", "Las negras avanzan una casilla."),
        t(
          "The white pawn is now on the fifth rank. It attacks d6 and f6.",
          "El peón blanco ya está en la quinta fila. Ataca d6 y f6.",
        ),
        t(
          "The black pawn jumps over d6 and lands beside the white one.",
          "El peón negro pasa por encima de d6 y cae al lado del blanco.",
        ),
        t(
          "White captures en passant. The pawn goes to d6 and the black pawn on d5 disappears.",
          "Las blancas capturan al paso. El peón va a d6 y el peón negro de d5 desaparece.",
        ),
      ],
      squares: ["d5", "d6"],
      explanation: t(
        "It is the only capture where the captured unit is not on the arrival square.",
        "Es la única captura en la que la pieza capturada no está en la casilla de llegada.",
      ),
    },
    {
      id: "fundamentals-en-passant/example-2",
      fen: "rnbqkbnr/ppp2ppp/4p3/3pP3/8/8/PPPP1PPP/RNBQKBNR w KQkq d6 0 3",
      prompt: t(
        "The same position, but White prefers another move.",
        "La misma posición, pero las blancas prefieren otra jugada.",
      ),
      line: ["d4", "c5"],
      notes: [
        t(
          "A normal move. The right to capture on d6 ends here.",
          "Una jugada normal. El derecho a capturar en d6 termina aquí.",
        ),
        t(
          "Now the pawn on d5 is safe from the pawn on e5 for the rest of the game.",
          "Ahora el peón de d5 está a salvo del peón de e5 por el resto de la partida.",
        ),
      ],
      squares: ["d5", "e5"],
      explanation: t(
        "En passant is a choice, not an obligation. But the choice exists for one move only.",
        "Capturar al paso es una opción, no una obligación. Pero la opción existe durante una sola jugada.",
      ),
    },
  ],
  demonstration: {
    id: "fundamentals-en-passant/demo",
    fen: start,
    prompt: t(
      "Advance the d-pawn to the fifth rank and capture en passant.",
      "Avanza el peón d hasta la quinta fila y captura al paso.",
    ),
    line: ["d4", "Nf6", "d5", "e5", "dxe6", "fxe6"],
    notes: [
      t("Two squares.", "Dos casillas."),
      t("Black develops a knight.", "Las negras sacan un caballo."),
      t("The pawn reaches the fifth rank.", "El peón llega a la quinta fila."),
      t(
        "The e-pawn advances two squares and lands beside yours.",
        "El peón e avanza dos casillas y cae al lado del tuyo.",
      ),
      t(
        "The pawn goes to e6 and the one on e5 leaves the board.",
        "El peón va a e6 y el de e5 sale del tablero.",
      ),
      t(
        "Black recaptures like in any other exchange.",
        "Las negras recapturan como en cualquier otro cambio.",
      ),
    ],
    explanation: t(
      "With White you need a pawn on the fifth rank. With Black you need one on the fourth.",
      "Con blancas necesitas un peón en la quinta fila. Con negras, uno en la cuarta.",
    ),
  },
  exercises: [
    {
      id: "fundamentals-en-passant/first-capture",
      stage: "guided",
      fen: "4k3/pp4pp/8/4Pp2/8/8/PP4PP/4K3 w - f6 0 1",
      prompt: t(
        "Black has just played the f-pawn from f7 to f5. How does White capture it?",
        "Las negras acaban de jugar el peón de f7 a f5. ¿Cómo lo capturan las blancas?",
      ),
      idea: t(
        "Your pawn moves to the square the black pawn jumped over.",
        "Tu peón va a la casilla por la que pasó el peón negro.",
      ),
      solutions: ["exf6"],
      unique: false,
      explanation: t(
        "The white pawn goes from e5 to f6 and the pawn on f5 is removed. It is as if Black had moved only one square.",
        "El peón blanco va de e5 a f6 y se retira el peón de f5. Es como si las negras hubieran avanzado una sola casilla.",
      ),
    },
    {
      id: "fundamentals-en-passant/one-step",
      stage: "guided",
      fen: "4k3/8/8/3pP3/8/8/8/4K3 w - - 0 1",
      prompt: t(
        "Black has just moved the pawn from d6 to d5. Can White capture en passant?",
        "Las negras acaban de mover el peón de d6 a d5. ¿Pueden las blancas capturar al paso?",
      ),
      idea: t("How many squares did the pawn advance?", "¿Cuántas casillas avanzó el peón?"),
      options: [
        { id: "a", text: t("Yes, the pawns are side by side", "Sí, los peones están uno al lado del otro") },
        { id: "b", text: t("No, the pawn moved only one square", "No, el peón avanzó una sola casilla") },
      ],
      correct: "b",
      explanation: t(
        "The rule answers only a double step from the starting square. A pawn that arrives in two separate moves cannot be captured this way.",
        "La regla solo responde al doble paso desde la casilla inicial. Un peón que llega en dos jugadas separadas no se puede capturar así.",
      ),
    },
    {
      id: "fundamentals-en-passant/all-moves",
      stage: "independent",
      fen: "4k3/8/5n2/3pP3/8/8/8/4K3 w - d6 0 1",
      prompt: t(
        "Black has just played …d7-d5. Touch every square the white pawn can move to.",
        "Las negras acaban de jugar …d7-d5. Toca todas las casillas a las que puede ir el peón blanco.",
      ),
      idea: t(
        "One step forward, one normal capture and one special capture.",
        "Un paso al frente, una captura normal y una captura especial.",
      ),
      squares: ["d6", "e6", "f6"],
      rule: { type: "moves", from: "e5" },
      explanation: t(
        "It can advance to e6, capture the knight on f6, or capture the d-pawn en passant by going to d6.",
        "Puede avanzar a e6, capturar el caballo de f6 o capturar al paso el peón d yendo a d6.",
      ),
    },
    {
      id: "fundamentals-en-passant/which-neighbour",
      stage: "independent",
      fen: "4k3/8/8/1pPp4/8/8/8/4K3 w - b6 0 1",
      prompt: t(
        "Black's last move was …b7-b5. The pawn on d5 was already there. Touch every square the white pawn can move to.",
        "La última jugada negra fue …b7-b5. El peón de d5 ya estaba allí. Toca todas las casillas a las que puede ir el peón blanco.",
      ),
      idea: t(
        "The right exists only against the pawn that has just moved.",
        "El derecho existe solo contra el peón que acaba de moverse.",
      ),
      squares: ["b6", "c6"],
      rule: { type: "moves", from: "c5" },
      explanation: t(
        "The pawn can take the b-pawn en passant on b6 or advance to c6. Against the pawn on d5 the chance has passed.",
        "El peón puede capturar al paso el peón b yendo a b6, o avanzar a c6. Contra el peón de d5 la oportunidad ya pasó.",
      ),
    },
    {
      id: "fundamentals-en-passant/black-captures",
      stage: "assessment",
      fen: "4k3/pp3ppp/8/8/3Pp3/8/PPP2PPP/4K3 b - d3 0 1",
      prompt: t(
        "White has just played the d-pawn from d2 to d4. How does Black capture it?",
        "Las blancas acaban de jugar el peón de d2 a d4. ¿Cómo lo capturan las negras?",
      ),
      idea: t(
        "Black pawns move down the board, so the empty square is below the white pawn.",
        "Los peones negros bajan por el tablero, así que la casilla vacía está debajo del peón blanco.",
      ),
      solutions: ["exd3"],
      unique: false,
      explanation: t(
        "The black pawn goes from e4 to d3, the square that the white pawn jumped over, and the pawn on d4 is removed.",
        "El peón negro va de e4 a d3, la casilla por la que pasó el peón blanco, y se retira el peón de d4.",
      ),
    },
    {
      id: "fundamentals-en-passant/exposed-king",
      stage: "assessment",
      fen: "4k3/8/8/K2pP2r/8/8/8/8 w - d6 0 1",
      prompt: t(
        "Black has just played …d7-d5. Is the capture en passant legal?",
        "Las negras acaban de jugar …d7-d5. ¿Es legal la captura al paso?",
      ),
      idea: t(
        "Two pawns leave the fifth rank at the same time.",
        "Dos peones dejan la quinta fila al mismo tiempo.",
      ),
      options: [
        { id: "a", text: t("Yes, the pawn moved two squares", "Sí, el peón avanzó dos casillas") },
        { id: "b", text: t("No, the white king would be in check", "No, el rey blanco quedaría en jaque") },
        {
          id: "c",
          text: t("No, the pawns are not side by side", "No, los peones no están uno al lado del otro"),
        },
      ],
      correct: "b",
      explanation: t(
        "The capture removes both e5 and d5 from the rank. Then the rook on h5 attacks the king on a5. A move that exposes your king is illegal.",
        "La captura quita de la fila los peones de e5 y d5. Entonces la torre de h5 ataca al rey de a5. Una jugada que expone a tu rey es ilegal.",
      ),
    },
    {
      id: "fundamentals-en-passant/mate-en-passant",
      stage: "transfer",
      difficulty: 3,
      fen: "r4r1b/ppq2p1k/2npp2P/7p/3PP2P/2PBB3/3N1P2/R3K1R1 w Q - 0 20",
      prompt: t(
        "White mates in two. Which pawn move starts it?",
        "Las blancas dan mate en dos. ¿Qué jugada de peón lo inicia?",
      ),
      idea: t(
        "A pawn is closing the diagonal of the bishop on d3. Then expect a double step.",
        "Un peón tapa la diagonal del alfil de d3. Después espera un doble paso.",
      ),
      solutions: ["e5+"],
      line: ["e5+", "f5", "exf6#"],
      source: "lichess:y4Q1G",
      explanation: t(
        "The advance opens the bishop's diagonal and gives check. The only answer is …f5, two squares. The capture en passant opens the diagonal again, and it is mate.",
        "El avance abre la diagonal del alfil y da jaque. La única respuesta es …f5, dos casillas. La captura al paso vuelve a abrir la diagonal, y es mate.",
      ),
    },
  ],
  summary: t(
    "Double step, side by side, right now. If one of the three is missing, there is no en passant.",
    "Doble paso, uno al lado del otro y en este momento. Si falta una de las tres, no hay captura al paso.",
  ),
};

const promotion: Lesson = {
  id: "fundamentals-promotion",
  module: "fundamentals",
  title: t("Promotion", "La coronación"),
  objectives: [
    t("Turn a pawn into a new piece.", "Convertir un peón en una pieza nueva."),
    t(
      "Choose the right piece when the queen is not the best one.",
      "Elegir la pieza correcta cuando la dama no es la mejor.",
    ),
  ],
  prerequisites: ["fundamentals-stalemate"],
  concepts: ["special-moves"],
  difficulty: 2,
  minutes: 12,
  intro: [
    t(
      "A pawn that reaches the last rank becomes a queen, a rook, a bishop or a knight of its colour. You choose, and the change is part of the same move.",
      "Un peón que llega a la última fila se convierte en dama, torre, alfil o caballo de su color. Tú eliges, y el cambio es parte de la misma jugada.",
    ),
    t(
      "It is written with an equals sign: a8=Q. You may have two queens or more.",
      "Se escribe con un signo igual: a8=Q. Puedes tener dos damas o más.",
    ),
    t(
      "The queen is almost always right. Another piece is better only if the queen gives stalemate or a knight attacks something the queen cannot.",
      "La dama es casi siempre la correcta. Otra pieza es mejor solo si la dama ahoga al rey o si un caballo ataca algo que la dama no puede.",
    ),
  ],
  examples: [
    {
      id: "fundamentals-promotion/example-1",
      fen: "3r2k1/R2PRppp/3r1q2/1p6/1P6/3P3P/5PP1/6K1 w - - 0 34",
      prompt: t(
        "The pawn on d7 is one step from the last rank, but the way ahead is blocked.",
        "El peón de d7 está a un paso de la última fila, pero el camino está tapado.",
      ),
      line: ["Re8+", "Rxe8", "dxe8=Q#"],
      notes: [
        t("The rook gives itself up with check.", "La torre se entrega con jaque."),
        t("The only legal answer.", "La única respuesta legal."),
        t(
          "The pawn captures diagonally and promotes in the same move. The new queen mates on the last rank.",
          "El peón captura en diagonal y corona en la misma jugada. La dama nueva da mate en la última fila.",
        ),
      ],
      squares: ["d7", "e8"],
      explanation: t(
        "A pawn can promote by advancing or by capturing.",
        "Un peón puede coronar avanzando o capturando.",
      ),
      source: "lichess:eSqMo",
    },
    {
      id: "fundamentals-promotion/example-2",
      fen: "8/2P1k3/1q6/8/8/8/6P1/4K3 w - - 0 1",
      prompt: t(
        "White is a queen down. Which new piece helps?",
        "Las blancas tienen una dama menos. ¿Qué pieza nueva ayuda?",
      ),
      line: ["c8=N+", "Kd7", "Nxb6+"],
      notes: [
        t(
          "The new knight checks the king on e7 and attacks the queen on b6.",
          "El caballo nuevo da jaque al rey de e7 y ataca la dama de b6.",
        ),
        t("The king has to answer the check.", "El rey tiene que responder al jaque."),
        t("The knight wins the queen.", "El caballo gana la dama."),
      ],
      squares: ["c8", "e7", "b6"],
      explanation: t(
        "With a new queen the game would only be even. The knight attacks two things at once and wins.",
        "Con una dama nueva la partida solo quedaría igualada. El caballo ataca dos cosas a la vez y gana.",
      ),
    },
  ],
  demonstration: {
    id: "fundamentals-promotion/demo",
    fen: "8/6k1/P7/8/8/8/8/K7 w - - 0 1",
    prompt: t(
      "Run with the pawn. The black king is too far away.",
      "Corre con el peón. El rey negro está demasiado lejos.",
    ),
    line: ["a7", "Kf7", "a8=Q"],
    notes: [
      t("One step from the last rank.", "A un paso de la última fila."),
      t("The king comes closer but arrives late.", "El rey se acerca, pero llega tarde."),
      t("The pawn becomes a queen.", "El peón se convierte en dama."),
    ],
    explanation: t(
      "A single pawn can decide a game, because it can become a queen.",
      "Un solo peón puede decidir la partida, porque puede convertirse en dama.",
    ),
  },
  exercises: [
    {
      id: "fundamentals-promotion/capture-corner",
      stage: "guided",
      fen: "1r5k/P7/8/8/8/8/8/K7 w - - 0 1",
      prompt: t(
        "The pawn can promote in two ways. Which one wins?",
        "El peón puede coronar de dos maneras. ¿Cuál gana?",
      ),
      idea: t(
        "On one of the squares the black rook would capture the new piece.",
        "En una de las casillas la torre negra capturaría la pieza nueva.",
      ),
      solutions: ["axb8=Q+", "axb8=R+"],
      explanation: t(
        "Capturing on b8 removes the rook and gives check. If the pawn promotes on a8, the rook takes the new piece.",
        "Al capturar en b8 desaparece la torre y además hay jaque. Si el peón corona en a8, la torre captura la pieza nueva.",
      ),
    },
    {
      id: "fundamentals-promotion/not-allowed",
      stage: "guided",
      fen: "8/3P4/8/8/6k1/8/8/3QK3 w - - 0 1",
      prompt: t(
        "White already has a queen. Which piece is NOT allowed when the pawn promotes?",
        "Las blancas ya tienen una dama. ¿Qué pieza NO está permitida cuando el peón corone?",
      ),
      idea: t(
        "The number of pieces already on the board does not matter.",
        "No importa cuántas piezas haya ya en el tablero.",
      ),
      options: [
        { id: "a", text: t("A second queen", "Una segunda dama") },
        { id: "b", text: t("A knight", "Un caballo") },
        { id: "c", text: t("A second king", "Un segundo rey") },
      ],
      correct: "c",
      explanation: t(
        "You may choose queen, rook, bishop or knight, even if you still have yours. A king is never allowed, and the pawn cannot stay a pawn.",
        "Puedes elegir dama, torre, alfil o caballo, aunque todavía tengas las tuyas. Un rey nunca se permite, y el peón no puede seguir siendo peón.",
      ),
    },
    {
      id: "fundamentals-promotion/promotion-mate",
      stage: "independent",
      fen: "5k2/4r2P/6P1/2p1p3/8/8/6K1/8 w - - 0 59",
      prompt: t("Which promotion ends the game at once?", "¿Qué coronación termina la partida de inmediato?"),
      idea: t(
        "The new piece must also control the square in front of the pawn on g6.",
        "La pieza nueva también debe controlar la casilla que está delante del peón de g6.",
      ),
      solutions: ["h8=Q#"],
      source: "lichess:af0v5",
      explanation: t(
        "The queen checks along the eighth rank and covers g7 on the diagonal. The pawn on g6 covers f7, and Black's own rook blocks e7. With a rook the king would escape to g7.",
        "La dama da jaque por la octava fila y cubre g7 en la diagonal. El peón de g6 cubre f7, y la propia torre negra tapa e7. Con una torre, el rey escaparía a g7.",
      ),
    },
    {
      id: "fundamentals-promotion/avoid-stalemate",
      stage: "independent",
      fen: "8/k1P5/2K5/8/8/8/8/8 w - - 0 1",
      prompt: t(
        "Promote on this move and keep the win. Which piece do you choose?",
        "Corona en esta jugada y conserva la victoria. ¿Qué pieza eliges?",
      ),
      idea: t(
        "Count the squares of the black king after a new queen appears.",
        "Cuenta las casillas del rey negro cuando aparece una dama nueva.",
      ),
      solutions: ["c8=R"],
      unique: false,
      explanation: t(
        "A queen on c8 would cover a8, a6, b7 and b8, and Black would be stalemated. The rook leaves a6 free, and after …Ka6 the move Ra8 is mate.",
        "Una dama en c8 cubriría a8, a6, b7 y b8, y las negras quedarían ahogadas. La torre deja libre a6, y tras …Ka6 la jugada Ra8 es mate.",
      ),
    },
    {
      id: "fundamentals-promotion/new-knight",
      stage: "assessment",
      fen: "8/2pr1P2/6k1/8/5K2/P7/8/8 w - - 0 58",
      prompt: t(
        "White has a pawn on the seventh rank. How does White win the black rook?",
        "Las blancas tienen un peón en séptima. ¿Cómo ganan la torre negra?",
      ),
      idea: t(
        "Look for a new piece that gives check and attacks the rook together.",
        "Busca una pieza nueva que dé jaque y ataque la torre a la vez.",
      ),
      solutions: ["f8=N+"],
      line: ["f8=N+", "Kf6", "Nxd7+"],
      source: "lichess:GsnZP",
      explanation: t(
        "From f8 the knight checks the king on g6 and attacks the rook on d7. With a queen instead, Black has …Rf7+ and the rook takes her.",
        "Desde f8 el caballo da jaque al rey de g6 y ataca la torre de d7. Con una dama, las negras tienen …Rf7+ y la torre se la lleva.",
      ),
    },
    {
      id: "fundamentals-promotion/right-pawn",
      stage: "assessment",
      fen: "8/6k1/1P2p1p1/2P5/7p/5P1P/6PK/2r5 w - - 1 49",
      prompt: t(
        "The rook on c1 attacks a pawn. What should White do?",
        "La torre de c1 ataca un peón. ¿Qué deben hacer las blancas?",
      ),
      idea: t(
        "Count how many steps each pawn needs to reach the last rank.",
        "Cuenta cuántos pasos necesita cada peón para llegar a la última fila.",
      ),
      solutions: ["b7"],
      line: ["b7", "Rxc5", "b8=Q"],
      source: "lichess:iSxVq",
      explanation: t(
        "The pawn needs only one more step, and neither the rook nor the king can stop it. Losing the pawn on c5 does not matter when a queen appears.",
        "Al peón le queda un solo paso, y ni la torre ni el rey pueden detenerlo. Perder el peón de c5 no importa si aparece una dama.",
      ),
    },
    {
      id: "fundamentals-promotion/clear-the-corner",
      stage: "transfer",
      difficulty: 3,
      fen: "2kr4/ppp2pp1/2nb4/6N1/1P2q3/P3P2r/1BP2PRp/R2Q1N1K b - - 3 23",
      prompt: t(
        "Black has a pawn on h2, but the white king stands in front of it. How does Black win?",
        "Las negras tienen un peón en h2, pero el rey blanco está delante. ¿Cómo ganan las negras?",
      ),
      idea: t(
        "Force the king to leave the promotion square, whatever it costs.",
        "Obliga al rey a dejar la casilla de coronación, cueste lo que cueste.",
      ),
      solutions: ["Qxg2+"],
      line: ["Qxg2+", "Kxg2", "h1=Q#"],
      source: "lichess:Rk55p",
      explanation: t(
        "The queen gives herself up and the king must capture. Then the pawn promotes on h1 with mate: the rook on h3 protects the new queen.",
        "La dama se entrega y el rey está obligado a capturar. Entonces el peón corona en h1 con mate: la torre de h3 protege la dama nueva.",
      ),
    },
  ],
  summary: t(
    "Take a queen unless it gives stalemate or a knight does something better.",
    "Pide dama, salvo que ahogue al rey o que un caballo haga algo mejor.",
  ),
};

export const ruleLessons = [check, checkmate, stalemate, castling, enPassant, promotion];
