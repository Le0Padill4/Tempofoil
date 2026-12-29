import type { Lesson } from "../../../../domain/pedagogy/curriculum.ts";

const bishopPair: Lesson = {
  id: "positional-bishop-pair",
  module: "positional",
  title: {
    en: "The bishop pair",
    es: "La pareja de alfiles",
  },
  objectives: [
    {
      en: "Know when two bishops are an advantage and how to open the game for them.",
      es: "Saber cuándo los dos alfiles son una ventaja y cómo abrir el juego para ellos.",
    },
  ],
  prerequisites: ["positional-piece-activity"],
  concepts: ["bishop-pair"],
  difficulty: 3,
  minutes: 14,
  intro: [
    {
      en: "One bishop can only reach half of the squares. Two bishops cover both colours, so together they are often stronger than bishop and knight.",
      es: "Un alfil solo alcanza la mitad de las casillas. Dos alfiles cubren los dos colores, así que juntos suelen ser más fuertes que alfil y caballo.",
    },
    {
      en: "They need open diagonals. Pawn trades usually help the side with the bishops.",
      es: "Necesitan diagonales abiertas. Los cambios de peones suelen ayudar a quien tiene los alfiles.",
    },
    {
      en: "In closed positions knights can be just as good or better. The pair is a small plus, not a rule that wins games.",
      es: "En posiciones cerradas los caballos pueden ser igual de buenos o mejores. La pareja es una pequeña ventaja, no una regla que gana partidas.",
    },
  ],
  examples: [
    {
      id: "positional-bishop-pair/example-1",
      fen: "rnbqk2r/pppp1ppp/4pn2/8/1bPP4/2N5/PP2PPPP/R1BQKBNR w KQkq - 2 4",
      prompt: {
        en: "In the Classical Nimzo-Indian White spends two moves to win the bishop pair without damaging the pawns.",
        es: "En la Nimzoindia Clásica las blancas gastan dos jugadas para obtener la pareja de alfiles sin dañar los peones.",
      },
      line: ["Qc2", "O-O", "a3", "Bxc3+", "Qxc3", "b6", "Bg5"],
      notes: [
        {
          en: "The queen gets ready to recapture on c3.",
          es: "La dama se prepara para recuperar en c3.",
        },
        {
          en: "Black develops quickly.",
          es: "Las negras se desarrollan rápido.",
        },
        {
          en: "White asks the bishop to decide.",
          es: "Las blancas le piden al alfil que decida.",
        },
        {
          en: "Black gives up the bishop for the knight.",
          es: "Las negras entregan el alfil por el caballo.",
        },
        {
          en: "White now has two bishops and healthy pawns.",
          es: "Las blancas tienen ahora dos alfiles y peones sanos.",
        },
        {
          en: "Black prepares to fight for the long diagonal.",
          es: "Las negras preparan la lucha por la diagonal larga.",
        },
        {
          en: "The bishop comes out before e3 closes its way.",
          es: "El alfil sale antes de que e3 le cierre el paso.",
        },
      ],
      squares: ["c3", "c1", "f1"],
      explanation: {
        en: "White has the pair, Black has better development. Black will try to use the lead in time before the bishops wake up.",
        es: "Las blancas tienen la pareja y las negras mejor desarrollo. Las negras intentarán usar esa ventaja de tiempo antes de que los alfiles despierten.",
      },
    },
    {
      id: "positional-bishop-pair/example-2",
      fen: "r1bqnrk1/p2p1ppp/1pn1p3/2p5/2PPP3/P1PB4/4NPPP/R1BQK2R w KQ - 1 10",
      prompt: {
        en: "White has two bishops here as well, but look at the pawns on c3, c4 and d4.",
        es: "Aquí las blancas también tienen dos alfiles, pero mira los peones de c3, c4 y d4.",
      },
      line: ["O-O", "Ba6", "f4", "Na5"],
      notes: [
        {
          en: "White castles.",
          es: "Las blancas enrocan.",
        },
        {
          en: "The bishop attacks c4.",
          es: "El alfil ataca c4.",
        },
        {
          en: "White looks for play on the kingside.",
          es: "Las blancas buscan juego en el flanco de rey.",
        },
        {
          en: "The knight also attacks c4.",
          es: "El caballo también ataca c4.",
        },
      ],
      squares: ["c4", "a6", "a5"],
      explanation: {
        en: "The bishop on d3 has to look after c4, and White's own pawns block the diagonals. Here the pair is balanced by a real weakness.",
        es: "El alfil de d3 tiene que cuidar c4 y los propios peones blancos bloquean las diagonales. Aquí una debilidad real compensa la pareja.",
      },
    },
  ],
  demonstration: {
    id: "positional-bishop-pair/demo",
    fen: "r1b1kbnr/1pp2ppp/p1p5/8/3NP3/8/PPP2PPP/RNB1K2R b KQkq - 0 7",
    prompt: {
      en: "In the Exchange Ruy Lopez Black has two bishops and doubled c-pawns. Give the bishops room.",
      es: "En la Española del Cambio las negras tienen dos alfiles y peones c doblados. Dales espacio a los alfiles.",
    },
    line: ["Bd7", "Be3", "O-O-O", "Nd2", "c5", "Ne2"],
    notes: [
      {
        en: "The bishop develops and lets Black castle long.",
        es: "El alfil se desarrolla y permite el enroque largo.",
      },
      {
        en: "White develops.",
        es: "Las blancas se desarrollan.",
      },
      {
        en: "King and rook move at once.",
        es: "Rey y torre se mueven a la vez.",
      },
      {
        en: "White supports e4.",
        es: "Las blancas apoyan e4.",
      },
      {
        en: "The pawn chases the knight and opens the c6 square for the bishop.",
        es: "El peón echa al caballo y abre la casilla c6 para el alfil.",
      },
      {
        en: "The knight retreats and Black's bishops have open diagonals.",
        es: "El caballo se retira y los alfiles negros tienen diagonales abiertas.",
      },
    ],
    squares: ["d7", "c5", "c6"],
    explanation: {
      en: "Black used a pawn to push the knight away from the centre. White still has the healthier pawns, so both sides have something to play for.",
      es: "Las negras usaron un peón para alejar al caballo del centro. Las blancas siguen teniendo mejores peones, así que los dos bandos tienen por qué jugar.",
    },
  },
  exercises: [
    {
      id: "positional-bishop-pair/clean-recapture",
      stage: "guided",
      fen: "rnbq1rk1/pppp1ppp/4pn2/8/2PP4/P1b5/1PQ1PPPP/R1B1KBNR w KQ - 0 6",
      prompt: {
        en: "Black has given up a bishop for a knight, with check. Which recapture gives White the bishop pair without doubling pawns?",
        es: "Las negras cambiaron su alfil por un caballo, con jaque. ¿Qué captura les da a las blancas la pareja de alfiles sin doblar peones?",
      },
      idea: {
        en: "White prepared this moment on move four.",
        es: "Las blancas prepararon este momento en la jugada cuatro.",
      },
      explanation: {
        en: "The queen takes and the pawn stays on b2. After bxc3 White would also have two bishops, but with doubled c-pawns.",
        es: "La dama captura y el peón se queda en b2. Tras bxc3 las blancas también tendrían dos alfiles, pero con peones c doblados.",
      },
      solutions: ["Qxc3"],
      unique: false,
    },
    {
      id: "positional-bishop-pair/trade-off",
      stage: "independent",
      fen: "r1bqkbnr/1pp2ppp/p1p5/4p3/4P3/5N2/PPPP1PPP/RNBQK2R w KQkq - 0 5",
      prompt: {
        en: "What did each side get from the trade on c6?",
        es: "¿Qué obtuvo cada bando con el cambio en c6?",
      },
      idea: {
        en: "Count bishops, then look for doubled pawns.",
        es: "Cuenta los alfiles y luego busca peones doblados.",
      },
      explanation: {
        en: "Black kept both bishops and White gave one for a knight. In return Black has doubled c-pawns, which can matter in an endgame.",
        es: "Las negras conservan los dos alfiles y las blancas dieron uno por un caballo. A cambio, las negras tienen peones c doblados, que pueden pesar en un final.",
      },
      options: [
        {
          id: "a",
          text: {
            en: "White has the bishop pair, Black has better pawns",
            es: "Las blancas tienen la pareja de alfiles y las negras mejores peones",
          },
        },
        {
          id: "b",
          text: {
            en: "Black has the bishop pair, White has better pawns",
            es: "Las negras tienen la pareja de alfiles y las blancas mejores peones",
          },
        },
        {
          id: "c",
          text: {
            en: "Neither side has the bishop pair",
            es: "Ningún bando tiene la pareja de alfiles",
          },
        },
      ],
      correct: "b",
    },
    {
      id: "positional-bishop-pair/open-it",
      stage: "independent",
      fen: "r1b2rk1/pp1n1pb1/2p1pqpp/8/2BP4/2N1PN2/PP3PPP/2RQ1RK1 w - - 4 12",
      prompt: {
        en: "Black has the two bishops, so White should act before the game opens. Which knight move brings a piece to the centre and hits the queen?",
        es: "Las negras tienen los dos alfiles, así que las blancas deben actuar antes de que se abra el juego. ¿Qué jugada de caballo centraliza una pieza y ataca a la dama?",
      },
      idea: {
        en: "Use the knight that is not guarding d4.",
        es: "Usa el caballo que no está defendiendo d4.",
      },
      explanation: {
        en: "The knight gains time against the queen on f6 and controls c5, where Black would like to break. Knights must find good squares before the bishops get open lines.",
        es: "El caballo gana tiempo contra la dama de f6 y controla c5, donde las negras quieren romper. Los caballos deben encontrar buenas casillas antes de que los alfiles tengan líneas abiertas.",
      },
      solutions: ["Ne4"],
      unique: false,
    },
    {
      id: "positional-bishop-pair/what-helps",
      stage: "assessment",
      fen: "rn1q1rk1/pbpp1ppp/1p2pn2/6B1/2PP4/P1Q5/1P2PPPP/R3KBNR w KQ - 2 8",
      prompt: {
        en: "White has the bishop pair. As a general guide, which change on the board would help White most?",
        es: "Las blancas tienen la pareja de alfiles. Como guía general, ¿qué cambio en el tablero las ayudaría más?",
      },
      idea: {
        en: "Think about what a bishop needs in order to see far.",
        es: "Piensa qué necesita un alfil para ver lejos.",
      },
      explanation: {
        en: "Open diagonals let both bishops work. Timing still matters: with White's king on e1, development should come before opening the centre.",
        es: "Las diagonales abiertas dejan trabajar a los dos alfiles. El momento también importa: con el rey blanco en e1, el desarrollo debe ir antes de abrir el centro.",
      },
      options: [
        {
          id: "a",
          text: {
            en: "Pawn trades that open the centre",
            es: "Cambios de peones que abran el centro",
          },
        },
        {
          id: "b",
          text: {
            en: "Locking every pawn on the board",
            es: "Bloquear todos los peones del tablero",
          },
        },
        {
          id: "c",
          text: {
            en: "Trading one bishop for a knight",
            es: "Cambiar un alfil por un caballo",
          },
        },
      ],
      correct: "a",
    },
    {
      id: "positional-bishop-pair/two-against-one",
      stage: "transfer",
      fen: "5k2/pp2bppp/1n6/8/8/1P2B1P1/P4PBP/5K2 b - - 0 1",
      prompt: {
        en: "In this endgame Black has a bishop and a knight, White has two bishops, and the pawns are equal. Who is better, and why?",
        es: "En este final las negras tienen alfil y caballo, las blancas dos alfiles, y hay los mismos peones. ¿Quién está mejor y por qué?",
      },
      idea: {
        en: "Count the pieces first. Then ask whether the diagonals are open.",
        es: "Cuenta primero las piezas. Luego pregúntate si las diagonales están abiertas.",
      },
      explanation: {
        en: "The bishops hit two targets on two colors from far away: b7 and the knight on b6. Black cannot cover everything and loses a pawn. The pair is strongest when few pawns stand in the way.",
        es: "Los alfiles atacan desde lejos dos objetivos de distinto color: b7 y el caballo de b6. Las negras no pueden cubrirlo todo y pierden un peón. La pareja es más fuerte cuando pocos peones estorban.",
      },
      options: [
        {
          id: "a",
          text: {
            en: "White: open diagonals on both colours",
            es: "Las blancas: diagonales abiertas en los dos colores",
          },
        },
        {
          id: "b",
          text: {
            en: "Black: knights are always better in endgames",
            es: "Las negras: los caballos siempre son mejores en los finales",
          },
        },
        {
          id: "c",
          text: {
            en: "Nobody: it is balanced",
            es: "Nadie: está igualado",
          },
        },
      ],
      correct: "a",
      rule: {
        type: "verdict",
        expect: "white-wins",
      },
    },
  ],
  summary: {
    en: "Two bishops like open lines. If you have them, trade pawns. If you face them, keep the game closed or act fast.",
    es: "A los dos alfiles les gustan las líneas abiertas. Si los tienes, cambia peones. Si juegas contra ellos, mantén el juego cerrado o actúa rápido.",
  },
};
export default bishopPair;
