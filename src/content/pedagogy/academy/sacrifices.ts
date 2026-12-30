import type { AcademyModule, Lesson } from "../../../domain/pedagogy/curriculum.ts";

// Text pairs are always { en, es }. SAN keeps English piece letters in both.
// Positions with source "lichess:<id>" come from the CC0 Lichess puzzle database.

const tacticalLesson: Lesson = {
  id: "sacrifices-tactical",
  module: "sacrifices",
  title: { en: "The tactical sacrifice", es: "El sacrificio táctico" },
  objectives: [
    {
      en: "Give material only when you can calculate how it comes back.",
      es: "Entregar material solo cuando puedes calcular cómo vuelve.",
    },
    {
      en: "Check the reply that refuses the sacrifice too.",
      es: "Revisar también la respuesta que rechaza el sacrificio.",
    },
  ],
  prerequisites: ["tactics-decoy", "tactics-fork"],
  concepts: ["tactical-sacrifice"],
  difficulty: 3,
  minutes: 16,
  intro: [
    {
      en: "A sacrifice is material given on purpose. In a tactical sacrifice you can see the return: more material, or mate, after a short forced line.",
      es: "Un sacrificio es material que entregas a propósito. En un sacrificio táctico puedes ver lo que recibes: más material o mate, después de una línea corta y forzada.",
    },
    {
      en: "Count twice. First count what you give. Then count what you have at the end of the line, when no captures are left.",
      es: "Cuenta dos veces. Primero, lo que entregas. Después, lo que tienes al final de la línea, cuando ya no quedan capturas.",
    },
    {
      en: "If you cannot name the follow-up, it is not a tactical sacrifice. It is only a loss of material.",
      es: "Si no puedes nombrar la continuación, no es un sacrificio táctico. Es solo perder material.",
    },
  ],
  examples: [
    {
      id: "sacrifices-tactical/example-rook-for-queen",
      fen: "3qn1k1/pp3p1p/2pb2p1/3p4/3P2N1/2PB1P2/PP4K1/4RN2 w - - 2 24",
      prompt: {
        en: "Black's king is on g8 and White's knight on g4 can reach f6. The queen is not there yet.",
        es: "El rey negro está en g8 y el caballo blanco de g4 puede llegar a f6. Falta que la dama esté en el lugar correcto.",
      },
      line: ["Rxe8+", "Qxe8", "Nf6+", "Kf8", "Nxe8"],
      notes: [
        {
          en: "White gives a rook for a knight, with check.",
          es: "Las blancas dan una torre por un caballo, con jaque.",
        },
        { en: "The queen recaptures on e8.", es: "La dama recaptura en e8." },
        { en: "The knight attacks king and queen.", es: "El caballo ataca al rey y a la dama." },
        { en: "The king moves.", es: "El rey se mueve." },
        { en: "White wins the queen.", es: "Las blancas ganan la dama." },
      ],
      explanation: {
        en: "Black's king can still take the knight. In total White gives a rook and a knight for a knight and a queen. Every black reply was limited by a check.",
        es: "El rey negro todavía puede tomar el caballo. En total las blancas dan torre y caballo por caballo y dama. Cada respuesta negra estaba limitada por un jaque.",
      },
      source: "lichess:SRj88",
    },
    {
      id: "sacrifices-tactical/example-hope",
      fen: "r1bqk1nr/pppp1ppp/2n5/2b1p3/2B1P3/5N2/PPPP1PPP/RNBQK2R w KQkq - 4 4",
      prompt: {
        en: "White sacrifices on f7 because the king will be exposed. Is that enough?",
        es: "Las blancas sacrifican en f7 porque el rey quedará expuesto. ¿Alcanza con eso?",
      },
      line: ["Bxf7+", "Kxf7", "Nxe5+", "Nxe5"],
      notes: [
        { en: "A bishop for a pawn.", es: "Un alfil por un peón." },
        { en: "Black accepts.", es: "Las negras aceptan." },
        {
          en: "Another check, but the knight on c6 protects e5.",
          es: "Otro jaque, pero el caballo de c6 protege e5.",
        },
        {
          en: "White has given two pieces for two pawns.",
          es: "Las blancas dieron dos piezas por dos peones.",
        },
      ],
      explanation: {
        en: "This sacrifice is unjustified. White has no other developed pieces, so there is no mate and no fork at the end of the line. A check alone is not a follow-up.",
        es: "Este sacrificio no se justifica. Las blancas no tienen más piezas desarrolladas, así que al final de la línea no hay mate ni horquilla. Un jaque suelto no es una continuación.",
      },
      mistakes: [0],
    },
  ],
  demonstration: {
    id: "sacrifices-tactical/demo",
    fen: "5rk1/p2r1p2/2p2p1p/B3b1pN/6P1/2K4P/PP3P2/4R3 w - - 6 27",
    prompt: {
      en: "White's knight on h5 wants f6, but a pawn stands there. Remove it with a sacrifice.",
      es: "El caballo blanco de h5 quiere ir a f6, pero hay un peón. Quítalo con un sacrificio.",
    },
    line: ["Rxe5", "fxe5", "Nf6+", "Kg7", "Nxd7"],
    notes: [
      {
        en: "White takes the bishop. The rook can be captured.",
        es: "Las blancas toman el alfil. La torre se puede capturar.",
      },
      { en: "The pawn leaves f6.", es: "El peón deja f6." },
      { en: "The fork: king on g8 and rook on d7.", es: "La horquilla: rey en g8 y torre en d7." },
      { en: "The king attacks the knight.", es: "El rey ataca al caballo." },
      {
        en: "White takes the rook and still attacks the one on f8.",
        es: "Las blancas toman la torre y todavía atacan la de f8.",
      },
    ],
    explanation: {
      en: "White gave one rook and took a bishop and a rook. The sacrifice opened the exact square the knight needed.",
      es: "Las blancas dieron una torre y tomaron un alfil y una torre. El sacrificio abrió justo la casilla que el caballo necesitaba.",
    },
    source: "lichess:MrSL5",
  },
  exercises: [
    {
      id: "sacrifices-tactical/g-pull-the-king",
      stage: "guided",
      fen: "r1b2r2/ppp3pp/4k3/3p4/1Q1P3q/5NP1/PP3K1P/RN5R b - - 0 15",
      prompt: {
        en: "White's rook on h1 has no protection. How can a rook sacrifice win it?",
        es: "La torre blanca de h1 no tiene protección. ¿Cómo puede ganarla un sacrificio de torre?",
      },
      idea: {
        en: "You want the king on the long diagonal that ends on h1.",
        es: "Quieres al rey en la diagonal larga que termina en h1.",
      },
      explanation: {
        en: "Rxf3+ takes the knight. After Kxf3 the queen checks on e4, and the rook on h1 stands behind the king on the diagonal. Black has a knight and a rook for a rook.",
        es: "Rxf3+ toma el caballo. Tras Kxf3 la dama da jaque en e4 y la torre de h1 queda detrás del rey en la diagonal. Las negras obtienen caballo y torre por una torre.",
      },
      solutions: ["Rxf3+"],
      line: ["Rxf3+", "Kxf3", "Qe4+", "Kf2", "Qxh1"],
      source: "lichess:3iQqE",
    },
    {
      id: "sacrifices-tactical/i-attack-the-guard",
      stage: "independent",
      fen: "2k4r/Rb3pp1/1p2p3/4P3/1PB4p/2P4P/5P2/6K1 w - - 1 32",
      prompt: {
        en: "The bishop on b7 is all that protects Black's king from your rook. How does White use that?",
        es: "El alfil de b7 es lo único que protege al rey negro de tu torre. ¿Cómo lo aprovechan las blancas?",
      },
      idea: {
        en: "Offer your bishop so that the defender leaves the seventh rank.",
        es: "Ofrece tu alfil para que el defensor deje la séptima fila.",
      },
      explanation: {
        en: "Ba6 pins the bishop to the king on c8. If Black takes, Ra8+ checks and the rook on h8 is behind the king on the eighth rank. White gives a bishop and wins a rook.",
        es: "Ba6 clava el alfil contra el rey de c8. Si las negras toman, Ra8+ da jaque y la torre de h8 está detrás del rey en la octava fila. Las blancas dan un alfil y ganan una torre.",
      },
      solutions: ["Ba6"],
      line: ["Ba6", "Bxa6", "Ra8+", "Kd7", "Rxh8"],
      source: "lichess:FLSNd",
    },
    {
      id: "sacrifices-tactical/i-rook-then-knight",
      stage: "independent",
      fen: "1r1q1rk1/p1p1bppp/5n2/2nP4/1BQ2P2/5N2/PPP3PP/2KR1B1R b - - 2 14",
      prompt: {
        en: "Black's bishop on e7 has its diagonal closed by its own knight. How does Black win White's queen?",
        es: "El alfil negro de e7 tiene la diagonal cerrada por su propio caballo. ¿Cómo ganan las negras la dama blanca?",
      },
      idea: {
        en: "First bring the queen to the diagonal. Then the knight on c5 leaves with check.",
        es: "Primero lleva la dama a esa diagonal. Luego el caballo de c5 se va con jaque.",
      },
      explanation: {
        en: "After Rxb4 Qxb4 the queen stands on the diagonal of the bishop on e7. Nd3+ opens it with check, and Bxb4 wins her. Black gives a rook and a knight for a bishop and a queen.",
        es: "Tras Rxb4 Qxb4 la dama queda en la diagonal del alfil de e7. Nd3+ la abre con jaque y Bxb4 la gana. Las negras dan torre y caballo por alfil y dama.",
      },
      solutions: ["Rxb4"],
      line: ["Rxb4", "Qxb4", "Nd3+", "Bxd3", "Bxb4"],
      source: "lichess:zEK4L",
    },
    {
      id: "sacrifices-tactical/i-opening-mate",
      stage: "independent",
      fen: "rnb1kbnr/pp2pppp/2p5/8/4q3/3RP3/P2B1PPP/3QKBNR w Kkq - 0 13",
      prompt: {
        en: "White is far behind in material, but Black's queen has wandered. How does White mate in three?",
        es: "Las blancas tienen mucho material de menos, pero la dama negra se alejó. ¿Cómo dan mate en tres?",
      },
      idea: {
        en: "Draw the king onto the d-file. Then your bishop on d2 can open that file with check.",
        es: "Atrae al rey a la columna d. Luego tu alfil de d2 puede abrirla con jaque.",
      },
      explanation: {
        en: "Rd8+ Kxd8 Ba5+ is a double check from the bishop and the queen on d1. The king returns to e8 and Qd8 is mate, protected by the bishop on a5.",
        es: "Rd8+ Kxd8 Ba5+ es jaque doble del alfil y de la dama de d1. El rey vuelve a e8 y Qd8 es mate, protegida por el alfil de a5.",
      },
      solutions: ["Rd8+"],
      line: ["Rd8+", "Kxd8", "Ba5+", "Ke8", "Qd8#"],
      source: "lichess:uk5sB",
    },
    {
      id: "sacrifices-tactical/a-both-rooks",
      stage: "assessment",
      fen: "3rr3/pQR2bk1/p2Pq3/5pp1/8/5P2/PP3KP1/7R w - - 0 29",
      prompt: {
        en: "The queens on b7 and e6 both have work to do. How does White win Black's?",
        es: "Las damas de b7 y e6 tienen tareas. ¿Cómo ganan las blancas la dama negra?",
      },
      idea: {
        en: "Your queen sees Black's king through your own rook. Tie the black queen to one square, then remove her protector.",
        es: "Tu dama mira al rey negro a través de tu propia torre. Ata la dama negra a una casilla y luego quítale su protector.",
      },
      explanation: {
        en: "Rxf7+ Qxf7 brings the queen to f7. Rh7+ takes away her protector, because the king must leave or capture. After Kxh7 Qxf7+ White has a queen against two rooks, a check, and the passed pawn on d6.",
        es: "Rxf7+ Qxf7 lleva la dama a f7. Rh7+ le quita a su protector, porque el rey tiene que irse o capturar. Tras Kxh7 Qxf7+ las blancas tienen dama contra dos torres, jaque y el peón pasado de d6.",
      },
      solutions: ["Rxf7+"],
      line: ["Rxf7+", "Qxf7", "Rh7+", "Kxh7", "Qxf7+"],
      source: "lichess:jF88q",
    },
    {
      id: "sacrifices-tactical/t-save-yourself",
      stage: "transfer",
      fen: "5rk1/3b3p/3Np1p1/pp1nP3/2pP2Q1/P1P5/1P4PP/6K1 b - - 0 27",
      prompt: {
        en: "White's queen and knight threaten Black's king. Can Black turn the game around with a sacrifice?",
        es: "La dama y el caballo blancos amenazan al rey negro. ¿Pueden las negras dar vuelta la partida con un sacrificio?",
      },
      idea: {
        en: "Your knight on d5 would like to fork king and queen. The king is one square away from the right place.",
        es: "Tu caballo de d5 quiere atacar rey y dama. Al rey le falta una casilla para estar en el lugar correcto.",
      },
      explanation: {
        en: "Rf1+ Kxf1 Ne3+ forks the king and the queen on g4. After Ke2 Nxg4 h3 the knight retreats to h6, and Black has two minor pieces against one.",
        es: "Rf1+ Kxf1 Ne3+ ataca al rey y a la dama de g4. Tras Ke2 Nxg4 h3 el caballo se retira a h6 y las negras tienen dos piezas menores contra una.",
      },
      solutions: ["Rf1+"],
      line: ["Rf1+", "Kxf1", "Ne3+", "Ke2", "Nxg4", "h3", "Nh6"],
      source: "lichess:SAnH9",
    },
  ],
  summary: {
    en: "Name the follow-up, count at the end of the line, and check what happens if the sacrifice is refused.",
    es: "Nombra la continuación, cuenta al final de la línea y revisa qué pasa si rechazan el sacrificio.",
  },
};

const compensationLesson: Lesson = {
  id: "sacrifices-compensation",
  module: "sacrifices",
  title: { en: "What compensation means", es: "Qué es la compensación" },
  objectives: [
    {
      en: "Name what a side has in return for material.",
      es: "Nombrar qué tiene un bando a cambio del material.",
    },
    {
      en: "Tell enough compensation from too little.",
      es: "Distinguir la compensación suficiente de la insuficiente.",
    },
  ],
  prerequisites: ["sacrifices-tactical"],
  concepts: ["positional-compensation", "initiative", "position-evaluation"],
  difficulty: 3,
  minutes: 15,
  intro: [
    {
      en: "Compensation is what you have in return for missing material: faster development, open lines, a weak enemy king or strong passed pawns.",
      es: "La compensación es lo que tienes a cambio del material que te falta: más desarrollo, líneas abiertas, un rey rival débil o peones pasados fuertes.",
    },
    {
      en: 'Do not just say "I have the initiative". Name the pieces that are active and the target they attack.',
      es: 'No digas solo "tengo la iniciativa". Nombra las piezas activas y el objetivo que atacan.',
    },
    {
      en: "A pawn often costs about as much as two or three useful moves. A whole piece needs much more.",
      es: "Un peón suele valer unas dos o tres jugadas útiles. Una pieza entera exige mucho más.",
    },
  ],
  examples: [
    {
      id: "sacrifices-compensation/example-evans",
      fen: "r1bqk1nr/pppp1ppp/2n5/2b1p3/2B1P3/5N2/PPPP1PPP/RNBQK2R w KQkq - 4 4",
      prompt: {
        en: "The Evans Gambit gives a pawn. What does White get?",
        es: "El Gambito Evans entrega un peón. ¿Qué reciben las blancas?",
      },
      line: ["b4", "Bxb4", "c3", "Ba5", "d4", "exd4", "O-O"],
      notes: [
        { en: "White offers the b-pawn.", es: "Las blancas ofrecen el peón b." },
        { en: "Black takes with the bishop.", es: "Las negras toman con el alfil." },
        { en: "White gains a move by attacking it.", es: "Las blancas ganan un tiempo al atacarlo." },
        { en: "The bishop moves again.", es: "El alfil vuelve a moverse." },
        { en: "White opens the center.", es: "Las blancas abren el centro." },
        { en: "Black takes a second pawn.", es: "Las negras toman un segundo peón." },
        {
          en: "White's king is safe and the rook is ready for the e-file.",
          es: "El rey blanco está seguro y la torre lista para la columna e.",
        },
      ],
      explanation: {
        en: "White has castled and opened lines. Black's king is still on e8 and only two black pieces are out. That is real compensation for the pawns, and the position is balanced.",
        es: "Las blancas ya enrocaron y abrieron líneas. El rey negro sigue en e8 y solo salieron dos piezas negras. Es una compensación real por los peones, y la posición está equilibrada.",
      },
    },
    {
      id: "sacrifices-compensation/example-halloween",
      fen: "r1bqkb1r/pppp1ppp/2n2n2/4p3/4P3/2N2N2/PPPP1PPP/R1BQKB1R w KQkq - 4 4",
      prompt: {
        en: "The Halloween Gambit gives a whole knight for a pawn. Is the center enough?",
        es: "El Gambito Halloween da un caballo entero por un peón. ¿Alcanza con el centro?",
      },
      line: ["Nxe5", "Nxe5", "d4", "Ng6"],
      notes: [
        { en: "White gives a knight.", es: "Las blancas dan un caballo." },
        { en: "Black takes it.", es: "Las negras lo toman." },
        { en: "White's pawns gain space.", es: "Los peones blancos ganan espacio." },
        { en: "The knight simply steps back.", es: "El caballo simplemente se retira." },
      ],
      explanation: {
        en: "White has a pawn and a strong center for a knight. Black has no weak king and no trapped piece, so nothing forces the material back. This sacrifice is unjustified.",
        es: "Las blancas tienen un peón y un centro fuerte por un caballo. Las negras no tienen un rey débil ni piezas encerradas, así que nada obliga a devolver material. Este sacrificio no se justifica.",
      },
      mistakes: [0],
    },
  ],
  demonstration: {
    id: "sacrifices-compensation/demo",
    fen: "r1bqkb1r/pppp1ppp/2n2n2/4p1N1/2B1P3/8/PPPP1PPP/RNBQK2R b KQkq - 5 4",
    prompt: {
      en: "White attacks f7. Black answers by giving a pawn. Watch who gains time.",
      es: "Las blancas atacan f7. Las negras responden entregando un peón. Mira quién gana tiempo.",
    },
    line: ["d5", "exd5", "Na5", "Bb5+", "c6", "dxc6", "bxc6"],
    notes: [
      { en: "Black closes the bishop's line to f7.", es: "Las negras cierran la línea del alfil hacia f7." },
      { en: "White takes the pawn.", es: "Las blancas toman el peón." },
      { en: "The knight attacks the bishop.", es: "El caballo ataca al alfil." },
      { en: "The bishop gives a check.", es: "El alfil da jaque." },
      { en: "Black blocks.", es: "Las negras bloquean." },
      { en: "White takes again.", es: "Las blancas toman otra vez." },
      { en: "Black recaptures and attacks the bishop.", es: "Las negras recapturan y atacan al alfil." },
    ],
    explanation: {
      en: "Black is a pawn down. In return, the bishop on b5 is attacked and ...h6 can chase the knight, so Black gains time to develop. The position is balanced.",
      es: "Las negras tienen un peón menos. A cambio, el alfil de b5 está atacado y ...h6 puede echar al caballo, así que las negras ganan tiempo para desarrollarse. La posición está equilibrada.",
    },
  },
  exercises: [
    {
      id: "sacrifices-compensation/g-morra",
      stage: "guided",
      fen: "rnbqkbnr/pp1ppppp/8/8/4P3/2N5/PP3PPP/R1BQKBNR b KQkq - 0 4",
      prompt: {
        en: "White gave a pawn in the Smith-Morra Gambit. How do you judge the position?",
        es: "Las blancas dieron un peón en el Gambito Smith-Morra. ¿Cómo evalúas la posición?",
      },
      idea: {
        en: "Compare one pawn with the pieces and lines that are already open.",
        es: "Compara un peón con las piezas y líneas que ya están abiertas.",
      },
      explanation: {
        en: "White has a knight on c3, open lines for both bishops and the queen, and an open c-file. Black has not developed a piece, but has no weakness either. The pawn and the activity are worth about the same.",
        es: "Las blancas tienen un caballo en c3, líneas abiertas para la dama y los dos alfiles y la columna c abierta. Las negras no desarrollaron piezas, pero tampoco tienen debilidades. El peón y la actividad valen más o menos lo mismo.",
      },
      options: [
        { id: "white", text: { en: "White is better", es: "Las blancas están mejor" } },
        { id: "equal", text: { en: "The position is balanced", es: "La posición está equilibrada" } },
        { id: "black", text: { en: "Black is better", es: "Las negras están mejor" } },
      ],
      correct: "equal",
      rule: { type: "verdict", expect: "equal" },
    },
    {
      id: "sacrifices-compensation/i-englund",
      stage: "independent",
      fen: "r1b1kbnr/ppppqppp/2n5/4P3/8/5N2/PPP1PPPP/RNBQKB1R w KQkq - 3 4",
      prompt: {
        en: "Black gave the e-pawn and now attacks e5 twice. Is it enough?",
        es: "Las negras dieron el peón e y ahora atacan e5 dos veces. ¿Es suficiente?",
      },
      idea: {
        en: "Look at the black queen. Which piece does she block?",
        es: "Mira la dama negra. ¿A qué pieza tapa?",
      },
      explanation: {
        en: "The queen on e7 blocks her own bishop on f8, so Black does not lead in development. White keeps an extra pawn or gains time when Black wins it back. There is no real compensation.",
        es: "La dama de e7 tapa a su propio alfil de f8, así que las negras no tienen ventaja de desarrollo. Las blancas conservan un peón de más o ganan tiempo cuando las negras lo recuperan. No hay compensación real.",
      },
      options: [
        { id: "white", text: { en: "White is better", es: "Las blancas están mejor" } },
        { id: "equal", text: { en: "The position is balanced", es: "La posición está equilibrada" } },
        { id: "black", text: { en: "Black is better", es: "Las negras están mejor" } },
      ],
      correct: "white",
      rule: { type: "verdict", expect: "white-better" },
    },
    {
      id: "sacrifices-compensation/i-milner-barry",
      stage: "independent",
      fen: "r3kbnr/pp1b1ppp/4p3/3pP3/3q4/3B4/PP3PPP/RNBQ1RK1 w kq - 0 10",
      prompt: {
        en: "White has lost the d-pawn in this French Defense. How do you judge the position?",
        es: "Las blancas perdieron el peón d en esta Defensa Francesa. ¿Cómo evalúas la posición?",
      },
      idea: {
        en: "Black's queen is out alone and the king has not castled. Black's structure, though, is solid.",
        es: "La dama negra salió sola y el rey no enrocó. Pero la estructura negra es sólida.",
      },
      explanation: {
        en: "White has castled and can chase the queen on d4 with gain of time. Black has an extra pawn and a solid structure. The two sides roughly cancel out.",
        es: "Las blancas ya enrocaron y pueden perseguir a la dama de d4 ganando tiempo. Las negras tienen un peón extra y una estructura sólida. Las dos cosas más o menos se compensan.",
      },
      options: [
        { id: "white", text: { en: "White is better", es: "Las blancas están mejor" } },
        { id: "equal", text: { en: "The position is balanced", es: "La posición está equilibrada" } },
        { id: "black", text: { en: "Black is better", es: "Las negras están mejor" } },
      ],
      correct: "equal",
      rule: { type: "verdict", expect: "equal" },
    },
    {
      id: "sacrifices-compensation/i-return",
      stage: "independent",
      fen: "r1bqkb1r/pp2pppp/2n2n2/4p3/2B5/2N2N2/PP3PPP/R1BQK2R w KQkq - 0 8",
      prompt: {
        en: "White is two pawns down but has more active pieces. How does White keep the initiative?",
        es: "Las blancas tienen dos peones menos, pero piezas más activas. ¿Cómo mantienen la iniciativa?",
      },
      idea: {
        en: "Make the recapture awkward. If the king takes, f7 loses its only protector.",
        es: "Haz incómoda la recaptura. Si toma el rey, f7 pierde a su único defensor.",
      },
      explanation: {
        en: "After Qxd8+ Kxd8 Ng5 White attacks f7 with knight and bishop, and the king has lost the right to castle. If the knight recaptures instead, Nb5 threatens a fork on c7.",
        es: "Tras Qxd8+ Kxd8 Ng5 las blancas atacan f7 con caballo y alfil, y el rey perdió el enroque. Si en cambio recaptura el caballo, Nb5 amenaza una horquilla en c7.",
      },
      solutions: ["Qxd8+"],
      line: ["Qxd8+", "Kxd8", "Ng5"],
    },
    {
      id: "sacrifices-compensation/a-exposed-king",
      stage: "assessment",
      fen: "r1bq1b1r/ppp3pp/2n1k3/3np3/2B5/2N2Q2/PPPP1PPP/R1B1K2R b KQ - 3 8",
      prompt: {
        en: "White gave a knight for a pawn and Black's king stands on e6. How do you judge the position?",
        es: "Las blancas dieron un caballo por un peón y el rey negro está en e6. ¿Cómo evalúas la posición?",
      },
      idea: {
        en: "Count the attackers of the knight on d5, and ask if it can move away freely.",
        es: "Cuenta los atacantes del caballo de d5 y pregúntate si puede irse libremente.",
      },
      explanation: {
        en: "The knight on d5 is attacked by the bishop, the knight and the queen, and it is pinned to the king by the bishop on c4. Black's king has no shelter. Here the compensation is worth more than the piece.",
        es: "El caballo de d5 está atacado por el alfil, el caballo y la dama, y el alfil de c4 lo clava contra el rey. El rey negro no tiene refugio. Aquí la compensación vale más que la pieza.",
      },
      options: [
        { id: "white", text: { en: "White is better", es: "Las blancas están mejor" } },
        { id: "equal", text: { en: "The position is balanced", es: "La posición está equilibrada" } },
        { id: "black", text: { en: "Black is better", es: "Las negras están mejor" } },
      ],
      correct: "white",
      rule: { type: "verdict", expect: "white-better" },
    },
    {
      id: "sacrifices-compensation/t-passed-pawns",
      stage: "transfer",
      fen: "8/p7/1p3k2/P2p3b/3P1KPP/2P1P3/8/8 b - - 0 62",
      prompt: {
        en: "Black's bishop on h5 is attacked by a pawn. Must Black save it?",
        es: "Un peón ataca al alfil negro de h5. ¿Tienen que salvarlo las negras?",
      },
      idea: {
        en: "Compensation can be a passed pawn that the enemy king cannot catch.",
        es: "La compensación puede ser un peón pasado que el rey rival no alcanza.",
      },
      explanation: {
        en: "Black takes with bxa5 and lets the bishop go. After gxh5 a4 the pawn needs three more moves to promote, and White's king on f4 is too far away.",
        es: "Las negras toman con bxa5 y dejan el alfil. Tras gxh5 a4 el peón necesita tres jugadas más para coronar, y el rey blanco de f4 está demasiado lejos.",
      },
      solutions: ["bxa5"],
      line: ["bxa5", "gxh5", "a4"],
      source: "lichess:13sUj",
    },
  ],
  summary: {
    en: "Name the active pieces and the target. If you cannot, the material is probably worth more.",
    es: "Nombra las piezas activas y el objetivo. Si no puedes, probablemente el material vale más.",
  },
};

const developmentLesson: Lesson = {
  id: "sacrifices-development",
  module: "sacrifices",
  title: { en: "Sacrificing for development", es: "Sacrificar por desarrollo" },
  objectives: [
    {
      en: "Use a lead in development before it disappears.",
      es: "Usar la ventaja de desarrollo antes de que desaparezca.",
    },
    {
      en: "Check that every active piece takes part in the follow-up.",
      es: "Comprobar que cada pieza activa participa en la continuación.",
    },
  ],
  prerequisites: ["sacrifices-tactical"],
  concepts: ["tactical-sacrifice", "development-tempo", "king-safety"],
  difficulty: 3,
  minutes: 15,
  intro: [
    {
      en: "A lead in development is temporary. If you wait, the other side brings out the missing pieces.",
      es: "La ventaja de desarrollo es temporal. Si esperas, el rival saca las piezas que le faltan.",
    },
    {
      en: "A sacrifice can open the center while the enemy king is still there. Your pieces arrive with checks and threats.",
      es: "Un sacrificio puede abrir el centro mientras el rey rival sigue allí. Tus piezas llegan con jaques y amenazas.",
    },
    {
      en: "Before you give material, look for the one defender that spoils the idea.",
      es: "Antes de entregar material, busca al defensor que arruina la idea.",
    },
  ],
  examples: [
    {
      id: "sacrifices-development/example-opera",
      fen: "3rkb1r/p2nqppp/5n2/1B2p1B1/4P3/1Q6/PPP2PPP/2KR3R w k - 3 13",
      prompt: {
        en: "Morphy, Paris 1858. Almost all of White's pieces play. Black's bishop on f8 and rook on h8 do not.",
        es: "Morphy, París 1858. Casi todas las piezas blancas juegan. El alfil de f8 y la torre de h8 no.",
      },
      line: ["Rxd7", "Rxd7", "Rd1", "Qe6", "Bxd7+", "Nxd7", "Qb8+", "Nxb8", "Rd8#"],
      notes: [
        { en: "White gives a rook for the knight.", es: "Las blancas dan una torre por el caballo." },
        { en: "Black recaptures and stays pinned.", es: "Las negras recapturan y siguen clavadas." },
        { en: "The last rook joins the attack.", es: "La última torre entra al ataque." },
        { en: "Black unpins the knight on f6.", es: "Las negras desclavan el caballo de f6." },
        { en: "White takes with check.", es: "Las blancas toman con jaque." },
        { en: "The knight leaves f6.", es: "El caballo deja f6." },
        { en: "The queen pulls that knight away from d7.", es: "La dama saca a ese caballo de d7." },
        { en: "Black must take.", es: "Las negras tienen que tomar." },
        { en: "Mate with rook and bishop.", es: "Mate con torre y alfil." },
      ],
      explanation: {
        en: "White used every piece. At the end only a rook and a bishop are left, but Black's extra pieces never took part. That is what a lead in development is worth.",
        es: "Las blancas usaron todas sus piezas. Al final quedan solo una torre y un alfil, pero las piezas extra de las negras nunca participaron. Eso vale una ventaja de desarrollo.",
      },
    },
    {
      id: "sacrifices-development/example-one-defender",
      fen: "r2qkbnr/ppp2ppp/2np4/4p3/2B1P1b1/2N2N2/PPPP1PPP/R1BQK2R w KQkq - 2 5",
      prompt: {
        en: "White would like to leave the queen hanging and mate on f7 and d5. Does it work here?",
        es: "Las blancas quieren dejar la dama colgada y dar mate con f7 y d5. ¿Funciona aquí?",
      },
      line: ["Nxe5", "Nxe5"],
      notes: [
        { en: "White breaks the pin.", es: "Las blancas rompen la clavada." },
        { en: "Black takes the knight, not the queen.", es: "Las negras toman el caballo, no la dama." },
      ],
      explanation: {
        en: "The knight on c6 protects e5. Black takes with it, keeps the bishop on g4 protected and is a piece ahead for a pawn. One defender was enough to make the sacrifice unjustified.",
        es: "El caballo de c6 protege e5. Las negras toman con él, dejan protegido el alfil de g4 y quedan con una pieza de más por un peón. Un solo defensor bastó para que el sacrificio no se justifique.",
      },
      mistakes: [0],
    },
  ],
  demonstration: {
    id: "sacrifices-development/demo",
    fen: "rn1qkbnr/ppp2p1p/3p2p1/4p3/2B1P1b1/2N2N2/PPPP1PPP/R1BQK2R w KQkq - 0 5",
    prompt: {
      en: "Now Black has no knight on c6. White can ignore the pin.",
      es: "Ahora las negras no tienen caballo en c6. Las blancas pueden ignorar la clavada.",
    },
    line: ["Nxe5", "Bxd1", "Bxf7+", "Ke7", "Nd5#"],
    notes: [
      { en: "White leaves the queen.", es: "Las blancas dejan la dama." },
      { en: "Black takes her.", es: "Las negras la toman." },
      {
        en: "The bishop checks, protected by the knight.",
        es: "El alfil da jaque, protegido por el caballo.",
      },
      { en: "The only square for the king.", es: "La única casilla del rey." },
      { en: "Mate with three minor pieces.", es: "Mate con tres piezas menores." },
    ],
    explanation: {
      en: "If Black takes on e5 instead, White takes the bishop on g4 and has won a pawn. Both replies are good for White, so the sacrifice is sound.",
      es: "Si en cambio las negras toman en e5, las blancas toman el alfil de g4 y ganaron un peón. Las dos respuestas favorecen a las blancas, así que el sacrificio es correcto.",
    },
  },
  exercises: [
    {
      id: "sacrifices-development/g-corner-king",
      stage: "guided",
      fen: "r1b1k2r/ppp2ppp/8/2b1N3/2B3n1/8/PPP2qPP/RNBQR2K b kq - 0 13",
      prompt: {
        en: "White's queenside is asleep. How does Black mate in two?",
        es: "El flanco de dama blanco sigue dormido. ¿Cómo dan mate en dos las negras?",
      },
      idea: {
        en: "Make White's own rook take the last free square of the king.",
        es: "Haz que la propia torre blanca ocupe la última casilla libre del rey.",
      },
      explanation: {
        en: "Qg1+ must be taken by the rook, because the bishop on c5 protects the queen. Then Nf2 is mate: the rook on g1 and the pawns shut the king in.",
        es: "Qg1+ solo se puede capturar con la torre, porque el alfil de c5 protege a la dama. Luego Nf2 es mate: la torre de g1 y los peones encierran al rey.",
      },
      solutions: ["Qg1+"],
      line: ["Qg1+", "Rxg1", "Nf2#"],
      source: "lichess:D52a1",
    },
    {
      id: "sacrifices-development/i-double-check",
      stage: "independent",
      fen: "rn3rk1/ppq1pNbp/6p1/8/3p1n2/1QP5/PP3PPP/RN2R1K1 w - - 0 14",
      prompt: {
        en: "Black's rook on a8 and knight on b8 have not moved. How does White mate in three?",
        es: "La torre de a8 y el caballo de b8 no se han movido. ¿Cómo dan mate en tres las blancas?",
      },
      idea: {
        en: "Your knight can uncover the queen on b3 and give check itself. Then fill the king's last square.",
        es: "Tu caballo puede descubrir a la dama de b3 y dar jaque también. Luego ocupa la última casilla del rey.",
      },
      explanation: {
        en: "Nh6+ is a double check, so the king goes to h8. Qg8+ forces the rook to g8, and Nf7 is a smothered mate.",
        es: "Nh6+ es jaque doble, así que el rey va a h8. Qg8+ obliga a la torre a ir a g8 y Nf7 es mate de la coz.",
      },
      solutions: ["Nh6+"],
      line: ["Nh6+", "Kh8", "Qg8+", "Rxg8", "Nf7#"],
      source: "lichess:uuxjl",
    },
    {
      id: "sacrifices-development/i-ignore-the-pin",
      stage: "independent",
      fen: "r2qkbnr/ppp2ppp/2np4/4p2b/2B1P3/2N2N1P/PPPP1PP1/R1BQK2R w KQkq - 1 6",
      prompt: {
        en: "The bishop has gone to h5. What can White do now about the pin?",
        es: "El alfil se fue a h5. ¿Qué pueden hacer ahora las blancas con la clavada?",
      },
      idea: {
        en: "Compare who protects the bishop now. Then check both captures.",
        es: "Compara quién protege ahora al alfil. Después revisa las dos capturas.",
      },
      explanation: {
        en: "After Nxe5 Nxe5 White plays Qxh5, because nothing protects that bishop, and is a pawn up. If …Nxc4, Qb5+ wins the knight back. After ...Bxd1 White mates with Bxf7+ Ke7 Nd5.",
        es: "Tras Nxe5 Nxe5 las blancas juegan Qxh5, porque nada protege a ese alfil, y ganan un peón. Si …Nxc4, Qb5+ recupera la pieza. Tras ...Bxd1 las blancas dan mate con Bxf7+ Ke7 Nd5.",
      },
      solutions: ["Nxe5"],
      line: ["Nxe5"],
    },
    {
      id: "sacrifices-development/i-castle",
      stage: "independent",
      fen: "r1bqk1nr/pppp1ppp/2n5/2b5/2BpP3/2P2N2/P4PPP/RNBQK2R w KQkq - 0 7",
      prompt: {
        en: "In this Evans Gambit Black's pawn attacks c3. Which move ignores it, makes the king safe and brings a rook into play?",
        es: "En este Gambito Evans el peón negro ataca c3. ¿Qué jugada lo ignora, asegura al rey y pone en juego una torre?",
      },
      idea: {
        en: "Black has only two pieces out. Time matters more than one more pawn.",
        es: "Las negras solo sacaron dos piezas. El tiempo importa más que otro peón.",
      },
      explanation: {
        en: "White castles and lets Black take on c3. White is already two pawns down, but Black's king is still on e8 and most black pieces are at home.",
        es: "Las blancas enrocan y permiten la captura en c3. Ya tienen dos peones menos, pero el rey negro sigue en e8 y casi todas las piezas negras están en casa.",
      },
      solutions: ["O-O"],
      unique: false,
    },
    {
      id: "sacrifices-development/a-queen-for-now",
      stage: "assessment",
      fen: "rn2k2r/ppp1b1pp/3pN3/3n4/8/4B3/PPP2PqP/RN1QKR2 w Qkq - 4 12",
      prompt: {
        en: "White is a pawn down, but Black's king is still in the center. How does White win material?",
        es: "Las blancas tienen un peón menos, pero el rey negro sigue en el centro. ¿Cómo ganan material?",
      },
      idea: {
        en: "Give the queen for a moment. Your knight on e6 can win the other one with a fork.",
        es: "Entrega la dama por un momento. Tu caballo de e6 puede ganar la otra con una horquilla.",
      },
      explanation: {
        en: "Qxd5 Qxd5 Nxc7+ forks the king, the queen and the rook on a8. After Kd7 Nxd5 White has recovered the queen and has also won a knight and a pawn.",
        es: "Qxd5 Qxd5 Nxc7+ ataca al rey, a la dama y a la torre de a8. Tras Kd7 Nxd5 las blancas recuperaron la dama y ganaron además un caballo y un peón.",
      },
      solutions: ["Qxd5"],
      line: ["Qxd5", "Qxd5", "Nxc7+", "Kd7", "Nxd5"],
      source: "lichess:SZcWg",
    },
    {
      id: "sacrifices-development/t-pinned-knight",
      stage: "transfer",
      fen: "r2qkbnr/pp2pppp/8/3p4/3n2b1/2NB1N2/PPP2PPP/R1BQ1RK1 w kq - 0 8",
      prompt: {
        en: "Black has just won a pawn in the center and the bishop on g4 pins your knight. What does White do?",
        es: "Las negras acaban de tomar un peón central y el alfil de g4 clava tu caballo. ¿Qué hacen las blancas?",
      },
      idea: {
        en: "Black's king has not castled. If your queen falls, a check can win the other queen.",
        es: "El rey negro no enrocó. Si cae tu dama, un jaque puede ganar la otra.",
      },
      explanation: {
        en: "After Nxd4 Bxd1 Bb5+ Black can only block with the queen. White takes her, then takes the bishop on d1, and has a knight for a pawn.",
        es: "Tras Nxd4 Bxd1 Bb5+ las negras solo pueden bloquear con la dama. Las blancas la toman, luego toman el alfil de d1 y quedan con un caballo por un peón.",
      },
      solutions: ["Nxd4"],
      line: ["Nxd4", "Bxd1", "Bb5+"],
      source: "lichess:AEFf2",
    },
  ],
  summary: {
    en: "Strike while their pieces are at home, but check the defender that can ruin the idea.",
    es: "Golpea mientras sus piezas siguen en casa, pero revisa al defensor que puede arruinar la idea.",
  },
};

const kingAttackLesson: Lesson = {
  id: "sacrifices-king-attack",
  module: "sacrifices",
  title: { en: "Sacrifices against the king", es: "Sacrificios contra el rey" },
  objectives: [
    {
      en: "Check the conditions of the bishop sacrifice on h7.",
      es: "Revisar las condiciones del sacrificio de alfil en h7.",
    },
    {
      en: "Count attackers and defenders near the king.",
      es: "Contar atacantes y defensores cerca del rey.",
    },
  ],
  prerequisites: ["sacrifices-tactical", "tactics-mating-combinations"],
  concepts: ["tactical-sacrifice", "king-safety", "mating-patterns"],
  difficulty: 4,
  minutes: 18,
  intro: [
    {
      en: "The classic sacrifice Bxh7+ needs three things: a knight that reaches g5, a queen that reaches h5, and no defender that can cover h7.",
      es: "El sacrificio clásico Bxh7+ necesita tres cosas: un caballo que llegue a g5, una dama que llegue a h5 y ningún defensor que cubra h7.",
    },
    {
      en: "A black knight on f6 or f8 covers h7. A bishop on the b1-h7 diagonal does too.",
      es: "Un caballo negro en f6 o f8 cubre h7. Un alfil en la diagonal b1-h7 también.",
    },
    {
      en: "Always calculate the three king moves after the knight check: back to g8, out to g6, and to h6 when it is possible.",
      es: "Calcula siempre las tres jugadas del rey tras el jaque de caballo: volver a g8, salir a g6 y, cuando se puede, ir a h6.",
    },
  ],
  examples: [
    {
      id: "sacrifices-king-attack/example-works",
      fen: "rnbq1rk1/pppn1ppp/4p3/3pP3/1b1P4/2NB1N2/PPP2PPP/R1BQK2R w KQ - 0 1",
      prompt: {
        en: "No black piece covers h7, and White's pawn on e5 keeps a knight out of f6.",
        es: "Ninguna pieza negra cubre h7, y el peón blanco de e5 no deja llegar un caballo a f6.",
      },
      line: [
        "Bxh7+",
        "Kxh7",
        "Ng5+",
        "Kg8",
        "Qh5",
        "Re8",
        "Qxf7+",
        "Kh8",
        "Qh5+",
        "Kg8",
        "Qh7+",
        "Kf8",
        "Qh8+",
        "Ke7",
        "Qxg7#",
      ],
      notes: [
        { en: "The bishop opens the king.", es: "El alfil abre al rey." },
        { en: "Black accepts.", es: "Las negras aceptan." },
        { en: "The knight comes with check.", es: "El caballo llega con jaque." },
        { en: "The king goes back.", es: "El rey vuelve." },
        { en: "The queen threatens mate on h7.", es: "La dama amenaza mate en h7." },
        { en: "The rook makes room for the king.", es: "La torre le hace lugar al rey." },
        { en: "First White removes the f-pawn.", es: "Primero las blancas quitan el peón f." },
        { en: "Only move.", es: "Única jugada." },
        { en: "The queen returns with check.", es: "La dama vuelve con jaque." },
        { en: "Only move.", es: "Única jugada." },
        { en: "Now the king is chased out.", es: "Ahora el rey es expulsado." },
        { en: "Only move.", es: "Única jugada." },
        { en: "Another check.", es: "Otro jaque." },
        { en: "Only move.", es: "Única jugada." },
        { en: "Mate.", es: "Mate." },
      ],
      explanation: {
        en: "Every condition was present. If the king goes to g6 instead, h4 brings another attacker and White is winning.",
        es: "Se cumplían todas las condiciones. Si el rey va a g6, h4 trae otro atacante y las blancas están ganando.",
      },
    },
    {
      id: "sacrifices-king-attack/example-fails",
      fen: "rnbqrnk1/ppp2ppp/4p3/3pP3/1b1P4/2NB1N2/PPP2PPP/R1BQK2R w KQ - 0 1",
      prompt: {
        en: "Almost the same position, but Black's knight stands on f8. Does the sacrifice still work?",
        es: "Casi la misma posición, pero el caballo negro está en f8. ¿Funciona todavía el sacrificio?",
      },
      line: ["Bxh7+", "Nxh7"],
      notes: [
        { en: "White gives the bishop.", es: "Las blancas dan el alfil." },
        { en: "The knight takes, not the king.", es: "Toma el caballo, no el rey." },
      ],
      explanation: {
        en: "The king never leaves g8, and the knight on h7 covers g5. White has one pawn for a bishop and no attack. The sacrifice is unjustified because one condition is missing.",
        es: "El rey nunca sale de g8, y el caballo de h7 cubre g5. Las blancas tienen un peón por un alfil y ningún ataque. El sacrificio no se justifica porque falta una condición.",
      },
      mistakes: [0],
    },
  ],
  demonstration: {
    id: "sacrifices-king-attack/demo",
    fen: "2rq1rk1/pb1n1ppp/4pb2/2pp4/5P2/1P1BPR2/PBPN2PP/R2Q2K1 w - - 2 14",
    prompt: {
      en: "White has no knight near g5, but a rook can swing to h3.",
      es: "Las blancas no tienen un caballo cerca de g5, pero una torre puede pasar a h3.",
    },
    line: ["Bxh7+", "Kxh7", "Rh3+", "Kg8", "Qh5"],
    notes: [
      { en: "The bishop removes the h-pawn.", es: "El alfil elimina el peón h." },
      { en: "Black takes.", es: "Las negras toman." },
      { en: "The rook checks on the open h-file.", es: "La torre da jaque por la columna h abierta." },
      { en: "The king goes back.", es: "El rey vuelve." },
      { en: "The queen joins and threatens mate.", es: "La dama se suma y amenaza mate." },
    ],
    explanation: {
      en: "The pattern changes but the count does not: rook and queen attack h7. Black's knight on d7 cannot help, because its own pieces occupy f6 and f8.",
      es: "Cambia el patrón, pero no la cuenta: torre y dama atacan h7. El caballo negro de d7 no puede ayudar, porque sus propias piezas ocupan f6 y f8.",
    },
    source: "lichess:RE1Lf",
  },
  exercises: [
    {
      id: "sacrifices-king-attack/g-open-g-file",
      stage: "guided",
      fen: "r4r1k/2pb2Rp/3p4/3Pq3/1p2Pp1P/pP3P2/2PK2Q1/3N2R1 w - - 4 30",
      prompt: {
        en: "White's heavy pieces stand on the g-file. How do they mate in three?",
        es: "Las piezas pesadas blancas están en la columna g. ¿Cómo dan mate en tres?",
      },
      idea: {
        en: "Remove the pawn in front of the king, so that your queen can arrive with check.",
        es: "Elimina el peón que está delante del rey, para que tu dama llegue con jaque.",
      },
      explanation: {
        en: "Rxh7+ Kxh7 Qg6+ sends the king back to h8, and Qh6 is mate. The rook on g1 covers g7 and g8.",
        es: "Rxh7+ Kxh7 Qg6+ devuelve al rey a h8 y Qh6 es mate. La torre de g1 cubre g7 y g8.",
      },
      solutions: ["Rxh7+"],
      line: ["Rxh7+", "Kxh7", "Qg6+", "Kh8", "Qh6#"],
      source: "lichess:4etG4",
    },
    {
      id: "sacrifices-king-attack/i-open-h-file",
      stage: "independent",
      fen: "rnb2rk1/ppp3b1/4pqQ1/3p4/3P1P2/3B4/PPP2P2/RN2K2R w KQ - 1 16",
      prompt: {
        en: "Queen and bishop already aim at h7. How does White mate in two?",
        es: "La dama y el alfil ya apuntan a h7. ¿Cómo dan mate en dos las blancas?",
      },
      idea: {
        en: "The king must stand in the corner. Your rook can bring it there.",
        es: "El rey tiene que estar en la esquina. Tu torre puede llevarlo.",
      },
      explanation: {
        en: "Rh8+ Kxh8 Qh7 is mate. The bishop on d3 protects the queen, and Black's bishop on g7 blocks its own king.",
        es: "Rh8+ Kxh8 Qh7 es mate. El alfil de d3 protege a la dama y el alfil negro de g7 tapa a su propio rey.",
      },
      solutions: ["Rh8+"],
      line: ["Rh8+", "Kxh8", "Qh7#"],
      source: "lichess:JeXxA",
    },
    {
      id: "sacrifices-king-attack/i-does-it-work",
      stage: "independent",
      fen: "r2qnrk1/1p1bnppp/p3p3/3p4/P2P3P/2PB1NN1/1P3PP1/R2QR1K1 w - - 0 16",
      prompt: {
        en: "White considers the sacrifice on h7. What is the right judgment?",
        es: "Las blancas piensan en el sacrificio en h7. ¿Cuál es el juicio correcto?",
      },
      idea: {
        en: "Look at Black's two knights. Which squares near the king can they reach?",
        es: "Mira los dos caballos negros. ¿A qué casillas cerca del rey pueden llegar?",
      },
      explanation: {
        en: "White has no pawn on e5, so the knight on e8 can jump to f6 and cover h7. The knight on e7 can also reach f5 and g6. White would have a pawn for a bishop, without a mating attack.",
        es: "Las blancas no tienen un peón en e5, así que el caballo de e8 puede saltar a f6 y cubrir h7. El caballo de e7 también llega a f5 y g6. Las blancas tendrían un peón por un alfil, sin ataque de mate.",
      },
      options: [
        {
          id: "works",
          text: { en: "It works: the king is alone on g8", es: "Funciona: el rey está solo en g8" },
        },
        {
          id: "fails",
          text: {
            en: "It fails: the black knights arrive in time to defend",
            es: "Falla: los caballos negros llegan a tiempo para defender",
          },
        },
        {
          id: "refuse",
          text: {
            en: "It fails only because the king cannot be checked again",
            es: "Falla solo porque al rey no se le puede dar otro jaque",
          },
        },
      ],
      correct: "fails",
    },
    {
      id: "sacrifices-king-attack/i-corner-mate",
      stage: "independent",
      fen: "r1bq1rk1/ppp3p1/3p1p2/n2Pb1N1/7R/8/PP3PPP/R1BQ2K1 w - - 0 17",
      prompt: {
        en: "Black's f-pawn has just attacked the knight on g5. How does White answer with a mate in three?",
        es: "El peón f negro acaba de atacar al caballo de g5. ¿Cómo responden las blancas con un mate en tres?",
      },
      idea: {
        en: "The knight already covers h7. Clear the way for your queen with gain of time.",
        es: "El caballo ya cubre h7. Ábrele camino a tu dama ganando tiempo.",
      },
      explanation: {
        en: "Rh8+ Kxh8 Qh5+ Kg8 Qh7 is mate. The rook gave itself up so that the queen could use the h-file with check.",
        es: "Rh8+ Kxh8 Qh5+ Kg8 Qh7 es mate. La torre se entregó para que la dama usara la columna h con jaque.",
      },
      solutions: ["Rh8+"],
      line: ["Rh8+", "Kxh8", "Qh5+", "Kg8", "Qh7#"],
      source: "lichess:atzYs",
    },
    {
      id: "sacrifices-king-attack/a-classic",
      stage: "assessment",
      fen: "r1b2rk1/p1qn1ppp/1pn1p3/2bpP1Q1/8/2BB1N2/PPPN1PPP/R3K2R w KQ - 4 12",
      prompt: {
        en: "Check all the conditions. How does White start the attack on the castled king?",
        es: "Revisa todas las condiciones. ¿Cómo empiezan las blancas el ataque al rey enrocado?",
      },
      idea: {
        en: "Your queen is on the square the knight wants. She can move away with check.",
        es: "Tu dama ocupa la casilla que quiere el caballo. Puede salir de allí con jaque.",
      },
      explanation: {
        en: "Bxh7+ Kxh7 Qh5+ Kg8 Ng5 threatens mate on h7. After Re8 White continues with Qxf7+, and the king is driven to h8 with queen and knight beside it.",
        es: "Bxh7+ Kxh7 Qh5+ Kg8 Ng5 amenaza mate en h7. Tras Re8 las blancas siguen con Qxf7+ y el rey va a h8, con dama y caballo a su lado.",
      },
      solutions: ["Bxh7+"],
      line: ["Bxh7+", "Kxh7", "Qh5+", "Kg8", "Ng5", "Re8", "Qxf7+"],
      source: "lichess:Hruln",
    },
    {
      id: "sacrifices-king-attack/t-heavy-pieces",
      stage: "transfer",
      fen: "3rk1r1/ppR2p1p/4p3/3pQ3/4n3/4PN1P/PP2qPPK/7R b - - 8 21",
      prompt: {
        en: "Black's rook on g8 faces a protected pawn. How does Black mate in two?",
        es: "La torre negra de g8 está frente a un peón protegido. ¿Cómo dan mate en dos las negras?",
      },
      idea: {
        en: "Your knight on e4 supports a square next to the king. Bring the king within reach.",
        es: "Tu caballo de e4 apoya una casilla junto al rey. Trae al rey a tu alcance.",
      },
      explanation: {
        en: "Rxg2+ Kxg2 Qxf2 is mate. The knight protects the queen, and White's own pawn on h3 and rook on h1 block the king.",
        es: "Rxg2+ Kxg2 Qxf2 es mate. El caballo protege a la dama, y el peón de h3 y la torre de h1 le cierran el paso a su propio rey.",
      },
      solutions: ["Rxg2+"],
      line: ["Rxg2+", "Kxg2", "Qxf2#"],
      source: "lichess:cvbVc",
    },
  ],
  summary: {
    en: "Do not sacrifice on h7 by habit. Check knight, queen and defenders first.",
    es: "No sacrifiques en h7 por costumbre. Revisa primero caballo, dama y defensores.",
  },
};

const exchangeLesson: Lesson = {
  id: "sacrifices-exchange",
  module: "sacrifices",
  title: { en: "The exchange sacrifice", es: "El sacrificio de calidad" },
  objectives: [
    {
      en: "Give a rook for a minor piece when the piece matters more.",
      es: "Dar una torre por una pieza menor cuando esa pieza importa más.",
    },
    {
      en: "Tell a temporary exchange sacrifice from a lasting one.",
      es: "Distinguir un sacrificio de calidad temporal de uno duradero.",
    },
  ],
  prerequisites: ["sacrifices-compensation"],
  concepts: ["exchange-sacrifice", "tactical-sacrifice"],
  difficulty: 4,
  minutes: 16,
  intro: [
    {
      en: "The exchange is the difference between a rook and a bishop or knight: about two pawns.",
      es: "La calidad es la diferencia entre una torre y un alfil o caballo: unos dos peones.",
    },
    {
      en: "Some exchange sacrifices are temporary. You give the rook, then win one back with a fork or a pin.",
      es: "Algunos sacrificios de calidad son temporales. Das la torre y luego ganas otra con una horquilla o una clavada.",
    },
    {
      en: "Others are lasting. You remove a key defender or break the pawns near the king, and play on with less material.",
      es: "Otros son duraderos. Quitas un defensor clave o rompes los peones cerca del rey y sigues con menos material.",
    },
  ],
  examples: [
    {
      id: "sacrifices-exchange/example-grunfeld",
      fen: "r2q1rk1/pp2ppbp/4b1p1/n7/3PP3/3BBP2/P3N1PP/R2Q1RK1 w - - 1 14",
      prompt: {
        en: "A main line of the Grünfeld. White leaves the rook on a1. Why?",
        es: "Una línea principal de la Grünfeld. Las blancas dejan la torre de a1. ¿Por qué?",
      },
      line: ["d5", "Bxa1", "Qxa1", "f6"],
      notes: [
        {
          en: "The pawn attacks the bishop on e6 and opens the long diagonal.",
          es: "El peón ataca al alfil de e6 y abre la diagonal larga.",
        },
        { en: "Black takes the rook.", es: "Las negras toman la torre." },
        { en: "The queen takes over the diagonal.", es: "La dama ocupa la diagonal." },
        { en: "Black must close it.", es: "Las negras tienen que cerrarla." },
      ],
      explanation: {
        en: "Black no longer has the bishop that protected the dark squares around the king. White has a strong center and the bishop on e3 has no rival. The game is balanced in spite of the exchange.",
        es: "Las negras ya no tienen el alfil que protegía las casillas oscuras del rey. Las blancas tienen un centro fuerte y el alfil de e3 no tiene rival. La partida está equilibrada a pesar de la calidad.",
      },
    },
    {
      id: "sacrifices-exchange/example-too-early",
      fen: "3q1rk1/pp1bppbp/3p1np1/8/2rNP1PP/2N1BP2/PPPQ4/2KR3R b - - 0 14",
      prompt: {
        en: "In the Dragon, ...Rxc3 is a typical idea. Is it good right now?",
        es: "En el Dragón, ...Rxc3 es una idea típica. ¿Es buena ahora mismo?",
      },
      line: ["Rxc3", "Qxc3"],
      notes: [
        { en: "Black gives the exchange.", es: "Las negras dan la calidad." },
        { en: "White takes with the queen.", es: "Las blancas toman con la dama." },
      ],
      explanation: {
        en: "White's queen recaptures, so the pawns in front of the king stay healthy. Black gave the exchange and broke nothing. The sacrifice is unjustified until the queen can no longer take back.",
        es: "La dama blanca recaptura, así que los peones delante del rey siguen sanos. Las negras dieron la calidad y no rompieron nada. El sacrificio no se justifica mientras la dama pueda recapturar.",
      },
      mistakes: [0],
    },
  ],
  demonstration: {
    id: "sacrifices-exchange/demo",
    fen: "1k3r2/p4q1p/1pP3p1/1P6/3b1r2/P6P/4QPP1/3R1R1K w - - 4 36",
    prompt: {
      en: "White's rook can take a protected bishop. See how the rook comes back.",
      es: "La torre blanca puede tomar un alfil protegido. Mira cómo vuelve la torre.",
    },
    line: ["Rxd4", "Rxd4", "Qe5+", "Kc8", "Qxd4"],
    notes: [
      { en: "White gives the exchange.", es: "Las blancas dan la calidad." },
      { en: "Black recaptures.", es: "Las negras recapturan." },
      { en: "The queen checks and attacks the rook.", es: "La dama da jaque y ataca la torre." },
      { en: "The king moves.", es: "El rey se mueve." },
      { en: "White wins the rook.", es: "Las blancas ganan la torre." },
    ],
    explanation: {
      en: "This one is temporary. White gave a rook and took a bishop and a rook, because the recapture left Black's rook without protection.",
      es: "Este es temporal. Las blancas dieron una torre y tomaron un alfil y una torre, porque la recaptura dejó la torre negra sin protección.",
    },
    source: "lichess:iqn5x",
  },
  exercises: [
    {
      id: "sacrifices-exchange/g-knight-fork",
      stage: "guided",
      fen: "2k5/1pp2p2/4r1pp/p3B3/6Pn/2P1R2P/PP3P2/6K1 b - - 2 29",
      prompt: {
        en: "White's bishop is protected by the rook. How does Black win a piece?",
        es: "La torre protege al alfil blanco. ¿Cómo ganan una pieza las negras?",
      },
      idea: {
        en: "Your knight on h4 has a check. Lure the rook to a square that check also attacks.",
        es: "Tu caballo de h4 tiene un jaque. Atrae la torre a una casilla que ese jaque también ataque.",
      },
      explanation: {
        en: "Rxe5 Rxe5 Nf3+ forks king and rook. After Nxe5 Black has won a bishop.",
        es: "Rxe5 Rxe5 Nf3+ ataca al rey y a la torre. Tras Nxe5 las negras ganaron un alfil.",
      },
      solutions: ["Rxe5"],
      line: ["Rxe5", "Rxe5", "Nf3+", "Kf1", "Nxe5"],
      source: "lichess:aRaM9",
    },
    {
      id: "sacrifices-exchange/i-pinned-rook",
      stage: "independent",
      fen: "8/6pp/p3kp2/1p6/1brBPP2/8/PP4PP/3R2K1 b - - 2 27",
      prompt: {
        en: "Black's rook faces the white bishop. How does Black win a piece?",
        es: "La torre negra está frente al alfil blanco. ¿Cómo ganan una pieza las negras?",
      },
      idea: {
        en: "After the recapture, look at the diagonal toward White's king.",
        es: "Después de la recaptura, mira la diagonal hacia el rey blanco.",
      },
      explanation: {
        en: "Rxd4 Rxd4 Bc5 pins the rook to the king on g1. It cannot escape, and Black takes it next. Black gives a rook for a bishop and a rook.",
        es: "Rxd4 Rxd4 Bc5 clava la torre contra el rey de g1. No puede escapar y las negras la toman después. Dan una torre por un alfil y una torre.",
      },
      solutions: ["Rxd4"],
      line: ["Rxd4", "Rxd4", "Bc5", "Kf1", "Bxd4"],
      source: "lichess:OWBnj",
    },
    {
      id: "sacrifices-exchange/i-second-fork",
      stage: "independent",
      fen: "8/1p2pp1p/pk4p1/4P3/1P1r1bb1/P1N5/2PN3P/2K2R2 w - - 0 23",
      prompt: {
        en: "Black has a rook and a bishop within reach of White's pieces. How does White win material?",
        es: "Las negras tienen una torre y un alfil al alcance de las piezas blancas. ¿Cómo ganan material las blancas?",
      },
      idea: {
        en: "Look for a knight check that would also attack the rook after it recaptures.",
        es: "Busca un jaque de caballo que también ataque a la torre después de que recapture.",
      },
      explanation: {
        en: "Rxf4 Rxf4 Nd5+ forks the king and the rook on f4. White gives a rook and gets a bishop and a rook.",
        es: "Rxf4 Rxf4 Nd5+ ataca al rey y a la torre de f4. Las blancas dan una torre y reciben un alfil y una torre.",
      },
      solutions: ["Rxf4"],
      line: ["Rxf4", "Rxf4", "Nd5+", "Kc6", "Nxf4"],
      source: "lichess:wc7kN",
    },
    {
      id: "sacrifices-exchange/i-pinned-queen",
      stage: "independent",
      fen: "6k1/ppb3p1/2pqr3/4prB1/2P1R3/3P2QP/P1P2P2/5RK1 b - - 1 24",
      prompt: {
        en: "White's bishop is protected by the queen. How does Black use the g-file?",
        es: "La dama protege al alfil blanco. ¿Cómo aprovechan las negras la columna g?",
      },
      idea: {
        en: "White's king stands on that file too. Bring the queen in front of it.",
        es: "El rey blanco también está en esa columna. Trae la dama delante de él.",
      },
      explanation: {
        en: "Rxg5 Qxg5 Rg6 pins the queen to the king on g1, and Black's queen on d6 protects the rook. White loses the queen for a rook.",
        es: "Rxg5 Qxg5 Rg6 clava la dama contra el rey de g1, y la dama negra de d6 protege la torre. Las blancas pierden la dama por una torre.",
      },
      solutions: ["Rxg5"],
      line: ["Rxg5", "Qxg5", "Rg6"],
      source: "lichess:tEUxf",
    },
    {
      id: "sacrifices-exchange/a-passed-pawn",
      stage: "assessment",
      fen: "6k1/6p1/2R2p1p/5P2/1rBb2P1/4pP1P/2P5/6K1 b - - 0 38",
      prompt: {
        en: "Black is in check, but has a pawn on e3 and a bishop on d4. How does Black decide the game?",
        es: "Las negras están en jaque, pero tienen un peón en e3 y un alfil en d4. ¿Cómo deciden la partida?",
      },
      idea: {
        en: "White's bishop stops the pawn. Remove it, then uncover your own bishop.",
        es: "El alfil blanco frena al peón. Quítalo y luego descubre a tu propio alfil.",
      },
      explanation: {
        en: "Rxc4 Rxc4 e2+ is a discovered check from the bishop on d4. White can take that bishop, but e1=Q+ follows and Black has a queen against a rook.",
        es: "Rxc4 Rxc4 e2+ es un jaque a la descubierta del alfil de d4. Las blancas pueden tomar ese alfil, pero sigue e1=Q+ y las negras tienen dama contra torre.",
      },
      solutions: ["Rxc4"],
      line: ["Rxc4", "Rxc4", "e2+", "Rxd4", "e1=Q+"],
      source: "lichess:GNyz0",
    },
    {
      id: "sacrifices-exchange/t-dragon",
      stage: "transfer",
      fen: "3q1rk1/pp1bpp1p/3p1npQ/8/2rNP1P1/2N2P2/PPP5/2KR3R b - - 0 17",
      prompt: {
        en: "White's queen has gone to h6 and is ready to attack. How does Black strike first?",
        es: "La dama blanca se fue a h6 y está lista para atacar. ¿Cómo golpean primero las negras?",
      },
      idea: {
        en: "A white knight supports the attack and shields its king. Your rook on c4 can remove it.",
        es: "Un caballo blanco apoya el ataque y protege a su rey. Tu torre de c4 puede eliminarlo.",
      },
      explanation: {
        en: "Now the queen no longer covers c3, so after Rxc3 bxc3 White's king loses its pawn cover. Qa5 attacks c3 and a2. The knight that wanted to jump to d5 is gone too.",
        es: "Ahora la dama ya no cubre c3, así que tras Rxc3 bxc3 se rompe la protección de peones del rey blanco. Qa5 ataca c3 y a2. También desapareció el caballo que quería saltar a d5.",
      },
      solutions: ["Rxc3"],
      line: ["Rxc3", "bxc3", "Qa5"],
    },
  ],
  summary: {
    en: "Ask what the minor piece was doing. If its loss hurts more than the exchange, the rook may go.",
    es: "Pregúntate qué hacía la pieza menor. Si perderla duele más que la calidad, la torre se puede entregar.",
  },
};

const defensiveLesson: Lesson = {
  id: "sacrifices-defensive",
  module: "sacrifices",
  title: { en: "The defensive sacrifice", es: "El sacrificio defensivo" },
  objectives: [
    { en: "Give material to reach a known draw.", es: "Entregar material para llegar a tablas conocidas." },
    {
      en: "Look for stalemate and perpetual check when you are losing.",
      es: "Buscar ahogado y jaque perpetuo cuando estás perdiendo.",
    },
  ],
  prerequisites: ["sacrifices-tactical"],
  concepts: ["defensive-resources", "drawing-techniques"],
  difficulty: 4,
  minutes: 16,
  intro: [
    {
      en: "When you are losing, material matters less. Ask which position is a draw, and what you must give to reach it.",
      es: "Cuando estás perdiendo, el material importa menos. Pregúntate qué posición es tablas y qué debes entregar para llegar.",
    },
    {
      en: "Three goals are common: remove the last pawn, force stalemate, or give perpetual check.",
      es: "Hay tres metas comunes: eliminar el último peón, forzar el ahogado o dar jaque perpetuo.",
    },
    {
      en: "With a rook pawn, a bishop that does not control the promotion square cannot win if your king reaches the corner.",
      es: "Con un peón de torre, un alfil que no controla la casilla de coronación no puede ganar si tu rey llega al rincón.",
    },
  ],
  examples: [
    {
      id: "sacrifices-defensive/example-wrong-bishop",
      fen: "8/2b5/8/4k3/6p1/7p/4K3/6N1 w - - 0 1",
      prompt: {
        en: "Black has a bishop and two pawns. White's knight can take one. What remains?",
        es: "Las negras tienen un alfil y dos peones. El caballo blanco puede tomar uno. ¿Qué queda?",
      },
      line: ["Nxh3", "gxh3", "Kf2", "Kf4", "Kg1", "Kg3", "Kh1", "h2"],
      notes: [
        { en: "White gives the last piece.", es: "Las blancas dan su última pieza." },
        { en: "Only a rook pawn is left.", es: "Solo queda un peón de torre." },
        { en: "The king runs to the corner.", es: "El rey corre al rincón." },
        { en: "Black follows.", es: "Las negras lo siguen." },
        { en: "Closer.", es: "Más cerca." },
        { en: "Black's king arrives too.", es: "El rey negro también llega." },
        { en: "The corner is reached.", es: "Llegó al rincón." },
        { en: "Stalemate.", es: "Ahogado." },
      ],
      explanation: {
        en: "The bishop on c7 moves on dark squares, and h1 is light. It can never drive the king out of the corner, so the knight was a good price for the draw.",
        es: "El alfil de c7 va por casillas oscuras y h1 es clara. Nunca puede sacar al rey del rincón, así que el caballo fue un buen precio por las tablas.",
      },
    },
    {
      id: "sacrifices-defensive/example-right-bishop",
      fen: "8/8/2b5/4k3/6p1/7p/4K3/6N1 w - - 0 1",
      prompt: {
        en: "Now the bishop moves on light squares. Does the same sacrifice save White?",
        es: "Ahora el alfil va por casillas claras. ¿El mismo sacrificio salva a las blancas?",
      },
      line: ["Nxh3", "gxh3", "Kf2", "Kf4", "Kg1", "Kg3"],
      notes: [
        { en: "White tries the same idea.", es: "Las blancas prueban la misma idea." },
        { en: "Black takes.", es: "Las negras toman." },
        { en: "The king runs.", es: "El rey corre." },
        { en: "Black follows.", es: "Las negras lo siguen." },
        { en: "The king is near the corner.", es: "El rey está cerca del rincón." },
        { en: "The bishop on c6 already controls h1.", es: "El alfil de c6 ya controla h1." },
      ],
      explanation: {
        en: "Black wins, because the bishop controls the promotion square. The sacrifice does not reach a draw here. Check the color of the corner before you give the piece.",
        es: "Las negras ganan, porque el alfil controla la casilla de coronación. Aquí el sacrificio no llega a tablas. Revisa el color del rincón antes de entregar la pieza.",
      },
    },
  ],
  demonstration: {
    id: "sacrifices-defensive/demo",
    fen: "R7/8/8/8/8/6k1/5q2/7K w - - 0 1",
    prompt: {
      en: "White's king has no moves. Only the rook can move. What does that suggest?",
      es: "El rey blanco no tiene jugadas. Solo puede moverse la torre. ¿Qué sugiere eso?",
    },
    line: ["Rg8+", "Kh3", "Rg3+", "Kxg3"],
    notes: [
      { en: "The rook checks.", es: "La torre da jaque." },
      { en: "The king steps aside.", es: "El rey se aparta." },
      { en: "The rook offers itself again.", es: "La torre se ofrece otra vez." },
      { en: "Stalemate.", es: "Ahogado." },
    ],
    explanation: {
      en: "If the rook disappears, White has no legal move. So White gives it with check until Black takes it.",
      es: "Si la torre desaparece, las blancas no tienen jugadas legales. Por eso la entregan con jaque hasta que las negras la tomen.",
    },
  },
  exercises: [
    {
      id: "sacrifices-defensive/g-both-pawns",
      stage: "guided",
      fen: "8/8/6k1/5RP1/5K2/5P2/5r2/8 b - - 0 66",
      prompt: {
        en: "White threatens to push the pawns. How does Black reach a draw?",
        es: "Las blancas amenazan avanzar los peones. ¿Cómo llegan las negras a tablas?",
      },
      idea: {
        en: "Your king attacks one rook and your rook attacks a pawn. Count what is left after all the captures.",
        es: "Tu rey ataca una torre y tu torre ataca un peón. Cuenta qué queda después de todas las capturas.",
      },
      explanation: {
        en: "After Rxf3+ Kxf3 Kxf5 the rooks are gone, and Black's king takes the last pawn too. Only the kings remain.",
        es: "Tras Rxf3+ Kxf3 Kxf5 ya no hay torres y el rey negro también toma el último peón. Solo quedan los reyes.",
      },
      solutions: ["Rxf3+"],
      line: ["Rxf3+"],
      source: "lichess:HAYDc",
    },
    {
      id: "sacrifices-defensive/i-last-useful-pawn",
      stage: "independent",
      fen: "8/8/8/5k2/5p1p/4b3/6KB/8 w - - 0 1",
      prompt: {
        en: "Black has a bishop and two pawns. How does White draw?",
        es: "Las negras tienen un alfil y dos peones. ¿Cómo empatan las blancas?",
      },
      idea: {
        en: "Decide which of the two pawns could really win for Black.",
        es: "Decide cuál de los dos peones podría ganar de verdad.",
      },
      explanation: {
        en: "Bxf4 removes the dangerous pawn. After Kxf4 Black has only the h-pawn, and the dark-squared bishop cannot control h1. White's king stays in the corner.",
        es: "Bxf4 elimina el peón peligroso. Tras Kxf4 las negras solo tienen el peón h, y el alfil de casillas oscuras no controla h1. El rey blanco se queda en el rincón.",
      },
      solutions: ["Bxf4"],
      line: ["Bxf4", "Kxf4", "Kh1"],
    },
    {
      id: "sacrifices-defensive/i-restless-rook",
      stage: "independent",
      fen: "8/8/8/8/R7/6k1/5q1p/7K w - - 0 1",
      prompt: {
        en: "Black threatens mate and is far ahead. How does White save the game?",
        es: "Las negras amenazan mate y tienen mucha ventaja. ¿Cómo se salvan las blancas?",
      },
      idea: {
        en: "Your king is already without moves. Get rid of the only piece that can move.",
        es: "Tu rey ya no tiene jugadas. Deshazte de la única pieza que puede moverse.",
      },
      explanation: {
        en: "Rg4+ offers the rook. If the king takes, White is in stalemate. After Kh3 the rook follows with Rg3+, and either capture is stalemate again.",
        es: "Rg4+ ofrece la torre. Si el rey la toma, las blancas quedan ahogadas. Tras Kh3 la torre sigue con Rg3+, y cualquier captura vuelve a ser ahogado.",
      },
      solutions: ["Rg4+"],
      line: ["Rg4+", "Kh3", "Rg3+"],
    },
    {
      id: "sacrifices-defensive/i-rook-for-pawn",
      stage: "independent",
      fen: "8/8/8/8/8/pk6/2r5/R2K4 w - - 16 66",
      prompt: {
        en: "Black attacks with king, rook and pawn. How does White force a draw?",
        es: "Las negras atacan con rey, torre y peón. ¿Cómo fuerzan las blancas el empate?",
      },
      idea: {
        en: "Your king touches the black rook. Give Black's king a reason to stop protecting it.",
        es: "Tu rey toca la torre negra. Dale al rey negro una razón para dejar de protegerla.",
      },
      explanation: {
        en: "Rxa3+ removes the last pawn with check. After Kxa3 Kxc2 only the kings remain. If Black does not take, White still captures on c2 or keeps a rook against a rook.",
        es: "Rxa3+ elimina el último peón con jaque. Tras Kxa3 Kxc2 solo quedan los reyes. Si las negras no toman, las blancas capturan en c2 o conservan torre contra torre.",
      },
      solutions: ["Rxa3+"],
      line: ["Rxa3+", "Kxa3", "Kxc2"],
      source: "lichess:DrEXA",
    },
    {
      id: "sacrifices-defensive/a-perpetual",
      stage: "assessment",
      fen: "5rk1/5pp1/3bp3/3p3Q/3P4/6R1/qr3PPP/6K1 w - - 0 1",
      prompt: {
        en: "White is far behind, the rook on g3 is attacked and mate is near. How does White save the game?",
        es: "Las blancas tienen mucho material de menos, la torre de g3 está atacada y el mate está cerca. ¿Cómo se salvan?",
      },
      idea: {
        en: "Strip the pawn that shelters the king. Then the queen can check from two squares forever.",
        es: "Quita el peón que protege al rey. Entonces la dama puede dar jaque desde dos casillas para siempre.",
      },
      explanation: {
        en: "Rxg7+ Kxg7 Qg5+ Kh7 Qh5+ repeats. The king can only move between g7, g8, h7 and h8, and no black piece can block the checks.",
        es: "Rxg7+ Kxg7 Qg5+ Kh7 Qh5+ se repite. El rey solo puede moverse entre g7, g8, h7 y h8, y ninguna pieza negra puede bloquear los jaques.",
      },
      solutions: ["Rxg7+"],
      line: ["Rxg7+", "Kxg7", "Qg5+", "Kh7", "Qh5+"],
    },
    {
      id: "sacrifices-defensive/t-stop-promotion",
      stage: "transfer",
      fen: "8/8/2b5/8/p7/K2k4/1P2N1p1/8 w - - 6 64",
      prompt: {
        en: "Black is about to promote and your knight is attacked. How does White hold?",
        es: "Las negras están por coronar y tu caballo está atacado. ¿Cómo aguantan las blancas?",
      },
      idea: {
        en: "Move the knight with check to a square that also attacks the pawn.",
        es: "Mueve el caballo con jaque a una casilla que también ataque al peón.",
      },
      explanation: {
        en: "Nf4+ gains the time for Nxg2. If the bishop takes the knight, Black has only the a-pawn left, and a1 is dark while the bishop on c6 moves on light squares.",
        es: "Nf4+ gana el tiempo para Nxg2. Si el alfil toma el caballo, a las negras solo les queda el peón a, y a1 es oscura mientras el alfil de c6 va por casillas claras.",
      },
      solutions: ["Nf4+"],
      line: ["Nf4+", "Kc2", "Nxg2"],
      source: "lichess:sppjv",
    },
  ],
  summary: {
    en: "When you are losing, look for the draw first and then for its price.",
    es: "Cuando estás perdiendo, busca primero las tablas y después su precio.",
  },
};

const positionalLesson: Lesson = {
  id: "sacrifices-positional",
  module: "sacrifices",
  title: { en: "The positional sacrifice", es: "El sacrificio posicional" },
  objectives: [
    {
      en: "Sacrifice for lasting advantages without a forced win.",
      es: "Sacrificar por ventajas duraderas sin una victoria forzada.",
    },
    {
      en: "Avoid trades that end your compensation.",
      es: "Evitar los cambios que terminan con tu compensación.",
    },
  ],
  prerequisites: ["sacrifices-compensation", "sacrifices-exchange"],
  concepts: ["positional-sacrifice", "positional-compensation"],
  difficulty: 5,
  minutes: 20,
  intro: [
    {
      en: "A positional sacrifice has no forced end. You get something that lasts: open files, a strong square, a diagonal or a bad enemy structure.",
      es: "Un sacrificio posicional no tiene un final forzado. Recibes algo duradero: columnas abiertas, una casilla fuerte, una diagonal o una mala estructura rival.",
    },
    {
      en: "Because you play with less material, trades usually help the other side. Keep the active pieces, especially the queen.",
      es: "Como juegas con menos material, los cambios suelen ayudar al rival. Conserva las piezas activas, sobre todo la dama.",
    },
    {
      en: "Ask if the advantage will still be there in ten moves. If the opponent can just finish development, it will not.",
      es: "Pregúntate si la ventaja seguirá allí dentro de diez jugadas. Si el rival puede terminar su desarrollo sin problemas, no seguirá.",
    },
  ],
  examples: [
    {
      id: "sacrifices-positional/example-qid",
      fen: "rn1q1rk1/pbppbppp/1p2pn2/8/2PP4/5NP1/PP2PPBP/RNBQ1RK1 w - - 5 7",
      prompt: {
        en: "White gives a pawn in a quiet opening. What is the lasting gain?",
        es: "Las blancas dan un peón en una apertura tranquila. ¿Cuál es la ganancia duradera?",
      },
      line: ["d5", "exd5", "Nh4", "c6", "cxd5", "Nxd5", "Nf5"],
      notes: [
        {
          en: "White closes the long diagonal for the bishop on b7.",
          es: "Las blancas cierran la diagonal larga del alfil de b7.",
        },
        { en: "Black takes.", es: "Las negras toman." },
        {
          en: "The knight heads for f5 and opens the bishop on g2.",
          es: "El caballo va hacia f5 y abre el alfil de g2.",
        },
        { en: "Black supports d5.", es: "Las negras apoyan d5." },
        { en: "White takes back.", es: "Las blancas recapturan." },
        { en: "Black keeps the extra pawn.", es: "Las negras conservan el peón extra." },
        { en: "The knight reaches its square.", es: "El caballo llega a su casilla." },
      ],
      explanation: {
        en: "White is a pawn down. The knight on f5 is hard to drive away, because ...g6 weakens the king. The bishop on b7 is passive behind its own pawn on c6.",
        es: "Las blancas tienen un peón menos. El caballo de f5 es difícil de echar, porque ...g6 debilita al rey. El alfil de b7 está pasivo detrás de su propio peón de c6.",
      },
    },
    {
      id: "sacrifices-positional/example-no-lasting-gain",
      fen: "r1bqkbnr/pp1nppp1/2p4p/6N1/3P4/8/PPP2PPP/R1BQKBNR w KQkq - 0 6",
      prompt: {
        en: "White's knight on g5 is attacked. Should White give it for the f-pawn?",
        es: "El caballo blanco de g5 está atacado. ¿Conviene darlo por el peón f?",
      },
      line: ["Nxf7", "Kxf7"],
      notes: [
        { en: "White takes the pawn.", es: "Las blancas toman el peón." },
        { en: "The king takes the knight.", es: "El rey toma el caballo." },
      ],
      explanation: {
        en: "Black's king looks exposed, but no other white piece is developed. Black will finish development and put the king on g8. White has a pawn for a knight and nothing that lasts: the sacrifice is unjustified.",
        es: "El rey negro parece expuesto, pero las blancas no tienen otra pieza desarrollada. Las negras terminarán su desarrollo y llevarán el rey a g8. Las blancas tienen un peón por un caballo y nada duradero: el sacrificio no se justifica.",
      },
      mistakes: [0],
    },
  ],
  demonstration: {
    id: "sacrifices-positional/demo",
    fen: "rn1qk2r/pp3ppp/2p1pn2/4Nb2/PbpPP3/2N2P2/1P4PP/R1BQKB1R b KQkq - 0 8",
    prompt: {
      en: "White has built a big center in the Slav Defense. Black gives a piece to destroy it.",
      es: "Las blancas armaron un gran centro en la Defensa Eslava. Las negras dan una pieza para destruirlo.",
    },
    line: ["Bxe4", "fxe4", "Nxe4", "Bd2", "Qxd4", "Nxe4", "Qxe4+", "Qe2", "Bxd2+", "Kxd2"],
    notes: [
      { en: "The first pawn falls.", es: "Cae el primer peón." },
      { en: "White takes the bishop.", es: "Las blancas toman el alfil." },
      { en: "The second pawn falls, and c3 is attacked.", es: "Cae el segundo peón y c3 queda atacado." },
      { en: "White breaks the pin.", es: "Las blancas rompen la clavada." },
      { en: "The third pawn falls.", es: "Cae el tercer peón." },
      { en: "White takes the knight.", es: "Las blancas toman el caballo." },
      { en: "The queen recaptures with check.", es: "La dama recaptura con jaque." },
      { en: "White blocks.", es: "Las blancas bloquean." },
      { en: "Black takes the bishop.", es: "Las negras toman el alfil." },
      { en: "White's king must recapture.", es: "El rey blanco tiene que recapturar." },
    ],
    explanation: {
      en: "White has an extra piece, but only four pawns against eight. The king stands on d2 and White has no center left. The compensation stays on the board after the forced moves.",
      es: "Las blancas tienen una pieza extra, pero solo cuatro peones contra ocho. El rey está en d2 y ya no tienen centro. La compensación sigue en el tablero después de las jugadas forzadas.",
    },
  },
  exercises: [
    {
      id: "sacrifices-positional/g-dragon-break",
      stage: "guided",
      fen: "r1bq1rk1/pp2ppbp/2np1np1/8/3NP3/2N1BP2/PPPQ2PP/2KR1B1R b - - 4 9",
      prompt: {
        en: "White has castled queenside and plans g4 and h4. How does Black react in the center, even at the cost of a pawn?",
        es: "Las blancas enrocaron largo y planean g4 y h4. ¿Cómo reaccionan las negras en el centro, incluso a costa de un peón?",
      },
      idea: {
        en: "Open lines toward White's king and for the bishop on g7 before the attack starts.",
        es: "Abre líneas hacia el rey blanco y para el alfil de g7 antes de que empiece el ataque.",
      },
      explanation: {
        en: "After d5 exd5 Nxd5 Nxc6 bxc6 White can win a pawn on d5. Black gets the half-open b-file and a strong bishop on g7, both aimed at White's king.",
        es: "Tras d5 exd5 Nxd5 Nxc6 bxc6 las blancas pueden ganar un peón en d5. Las negras obtienen la columna b semiabierta y un alfil fuerte en g7, ambos apuntando al rey blanco.",
      },
      solutions: ["d5"],
      line: ["d5", "exd5", "Nxd5", "Nxc6", "bxc6"],
    },
    {
      id: "sacrifices-positional/i-keep-queens",
      stage: "independent",
      fen: "r1bq1rk1/p3ppbp/6p1/3Q4/8/4BP2/PPP3PP/2KR1B1R b - - 0 13",
      prompt: {
        en: "White has won a pawn and offers a queen trade. How does Black keep the compensation?",
        es: "Las blancas ganaron un peón y ofrecen cambiar damas. ¿Cómo conservan las negras la compensación?",
      },
      idea: {
        en: "Your open lines point at c2 and b2. The queen must stay to use them.",
        es: "Tus líneas abiertas apuntan a c2 y b2. La dama tiene que quedarse para usarlas.",
      },
      explanation: {
        en: "With queens off, White is simply a pawn up. Qc7 keeps them and puts pressure on c2. If White takes the rook on a8, Bf5 attacks the queen and threatens mate on c2.",
        es: "Sin damas, las blancas simplemente tienen un peón de más. Qc7 las conserva y presiona c2. Si las blancas toman la torre de a8, Bf5 ataca a la dama y amenaza mate en c2.",
      },
      solutions: ["Qc7"],
      line: ["Qc7"],
    },
    {
      id: "sacrifices-positional/i-najdorf",
      stage: "independent",
      fen: "r1b1k2r/2qnbppp/p2pp3/1p4P1/3NPP2/2N2Q2/PPP4P/2KR1B1R w kq - 1 13",
      prompt: {
        en: "Black's king is still in the center. Which pawn advance fights for the light squares at once, even if the g-pawn falls?",
        es: "El rey negro sigue en el centro. ¿Qué avance de peón lucha enseguida por las casillas claras, aunque caiga el peón g?",
      },
      idea: {
        en: "Put the question to the pawn on e6. If it moves or trades, squares open for your knights.",
        es: "Presiona al peón de e6. Si avanza o se cambia, se abren casillas para tus caballos.",
      },
      explanation: {
        en: "After f5 Black can take on g5 with check. White loses a pawn but keeps pressure on e6, and the d5 square may become free for a knight. The gain is a lasting grip, not a forced win.",
        es: "Tras f5 las negras pueden tomar en g5 con jaque. Las blancas pierden un peón, pero mantienen la presión sobre e6, y la casilla d5 puede quedar libre para un caballo. La ganancia es un dominio duradero, no una victoria forzada.",
      },
      solutions: ["f5"],
      unique: false,
    },
    {
      id: "sacrifices-positional/i-poisoned",
      stage: "independent",
      fen: "rnb1kb1r/1p3ppp/p2ppn2/6B1/3NPP2/q1N5/P1PQ2PP/1R2KB1R w Kkq - 2 10",
      prompt: {
        en: "White let Black take the b2 pawn in the Najdorf. How do you judge the position?",
        es: "Las blancas dejaron tomar el peón de b2 en la Najdorf. ¿Cómo evalúas la posición?",
      },
      idea: {
        en: "Count developed pieces on each side. Then look for a weakness in Black's structure.",
        es: "Cuenta las piezas desarrolladas de cada bando. Luego busca una debilidad en la estructura negra.",
      },
      explanation: {
        en: "White has two knights, a bishop, the queen and a rook in play. Black has a queen and one knight. But Black's structure is solid, so the pawn and the activity balance.",
        es: "Las blancas tienen en juego dos caballos, un alfil, la dama y una torre. Las negras, la dama y un caballo. Pero la estructura negra es sólida, así que el peón y la actividad se equilibran.",
      },
      options: [
        { id: "white", text: { en: "White is better", es: "Las blancas están mejor" } },
        { id: "equal", text: { en: "The position is balanced", es: "La posición está equilibrada" } },
        { id: "black", text: { en: "Black is better", es: "Las negras están mejor" } },
      ],
      correct: "equal",
      rule: { type: "verdict", expect: "equal" },
    },
    {
      id: "sacrifices-positional/a-marshall",
      stage: "assessment",
      fen: "r1bq1rk1/5ppp/p1pb4/1p1n4/3P4/1BP5/PP3PPP/RNBQR1K1 b - - 2 13",
      prompt: {
        en: "Black gave the e-pawn in the Marshall Attack. White's queenside is still at home. How does Black make the most of it?",
        es: "Las negras dieron el peón e en el Ataque Marshall. El flanco de dama blanco sigue en casa. ¿Cómo lo aprovechan mejor?",
      },
      idea: {
        en: "Your bishop on d6 already looks at White's king. Add a second attacker to that diagonal's end.",
        es: "Tu alfil de d6 ya mira hacia el rey blanco. Suma otro atacante al final de esa diagonal.",
      },
      explanation: {
        en: "Qh4 threatens to take on h2 with check. White answers g3, which weakens the light squares, and Qh3 settles there. Black has no forced win: the return for the pawn is lasting pressure.",
        es: "Qh4 amenaza capturar en h2 con jaque. Las blancas responden g3, que debilita las casillas claras, y Qh3 se instala allí. Las negras no tienen una victoria forzada: a cambio del peón reciben una presión duradera.",
      },
      solutions: ["Qh4"],
      line: ["Qh4", "g3", "Qh3"],
    },
    {
      id: "sacrifices-positional/t-counterblow",
      stage: "transfer",
      fen: "3q1rk1/pp1bppbp/3p1npB/8/2rNP1P1/2N2P2/PPPQ4/2KR3R b - - 2 16",
      prompt: {
        en: "White wants to trade the bishop on g7 and then attack on the h-file. What is Black's strongest reply?",
        es: "Las blancas quieren cambiar el alfil de g7 y luego atacar por la columna h. ¿Cuál es la mejor respuesta negra?",
      },
      idea: {
        en: "White's queen on d2 is attacked if your knight moves with a capture.",
        es: "La dama blanca de d2 queda atacada si tu caballo se mueve capturando.",
      },
      explanation: {
        en: "Nxe4 attacks the queen. After Qe3 Rxc3 bxc3 Nf6 Black has two pawns for the exchange, White's king has lost its cover and the knight is back to defend h7. If fxe4, Rxd4 wins a knight back.",
        es: "Nxe4 ataca a la dama. Tras Qe3 Rxc3 bxc3 Nf6 las negras tienen dos peones por la calidad, el rey blanco perdió su protección y el caballo volvió para defender h7. Si fxe4, Rxd4 recupera un caballo.",
      },
      solutions: ["Nxe4"],
      line: ["Nxe4", "Qe3", "Rxc3", "bxc3", "Nf6"],
    },
  ],
  summary: {
    en: "Give material for something that lasts, and keep the pieces that use it.",
    es: "Entrega material por algo duradero y conserva las piezas que lo aprovechan.",
  },
};

const sacrifices: AcademyModule = {
  id: "sacrifices",
  title: { en: "Sacrifices", es: "Sacrificios" },
  summary: {
    en: "When giving up material works, when it does not, and how to tell the difference before you play it.",
    es: "Cuándo funciona entregar material, cuándo no, y cómo notar la diferencia antes de jugarlo.",
  },
  lessons: [
    tacticalLesson,
    compensationLesson,
    developmentLesson,
    kingAttackLesson,
    exchangeLesson,
    defensiveLesson,
    positionalLesson,
  ],
};
export default sacrifices;
