import type { Lesson } from "../../../../domain/pedagogy/curriculum.ts";

const pieceActivity: Lesson = {
  id: "positional-piece-activity",
  module: "positional",
  title: {
    en: "Piece activity",
    es: "Actividad de las piezas",
  },
  objectives: [
    {
      en: "Find your least active piece and give it a job.",
      es: "Encontrar tu pieza menos activa y darle una tarea.",
    },
  ],
  prerequisites: ["fundamentals-opening-principles"],
  concepts: ["piece-activity"],
  difficulty: 2,
  minutes: 14,
  intro: [
    {
      en: "An active piece attacks or controls useful squares. A passive piece is blocked or only defends.",
      es: "Una pieza activa ataca o controla casillas útiles. Una pieza pasiva está bloqueada o solo defiende.",
    },
    {
      en: "When there is no tactic, a good question is: which of my pieces does the least? Improving that one is often a sound plan.",
      es: "Cuando no hay táctica, una buena pregunta es: ¿cuál de mis piezas hace menos? Mejorarla suele ser un buen plan.",
    },
    {
      en: "Active does not mean advanced. A piece far from its friends can be chased or trapped.",
      es: "Activa no significa adelantada. Una pieza lejos de sus compañeras puede ser perseguida o atrapada.",
    },
  ],
  examples: [
    {
      id: "positional-piece-activity/example-1",
      fen: "r2qr1k1/1bpnbppp/p2p1n2/1p2p3/3PP3/2P2N1P/PPBN1PP1/R1BQR1K1 w - - 5 13",
      prompt: {
        en: "In this Ruy Lopez the knight on d2 blocks White's bishop on c1. Watch how it finds a better square.",
        es: "En esta Española, el caballo de d2 bloquea el alfil blanco de c1. Mira cómo encuentra una casilla mejor.",
      },
      line: ["Nf1", "Bf8", "Ng3", "g6"],
      notes: [
        {
          en: "The knight steps back and opens the bishop's diagonal.",
          es: "El caballo retrocede y abre la diagonal del alfil.",
        },
        {
          en: "Black also regroups and opens the e-file for the rook.",
          es: "Las negras también se reagrupan y abren la columna e para la torre.",
        },
        {
          en: "From g3 the knight looks at f5 and supports e4.",
          es: "Desde g3 el caballo mira f5 y apoya e4.",
        },
        {
          en: "Black takes f5 away from the knight.",
          es: "Las negras le quitan f5 al caballo.",
        },
      ],
      squares: ["d2", "g3", "c1"],
      explanation: {
        en: "Two knight moves improved two pieces: the knight and the bishop behind it.",
        es: "Dos jugadas de caballo mejoraron dos piezas: el caballo y el alfil que estaba detrás.",
      },
    },
    {
      id: "positional-piece-activity/example-2",
      fen: "r1bqkbnr/2p2ppp/p2p4/1p6/3pP3/1B6/PPP2PPP/RNBQK2R w KQkq - 0 8",
      prompt: {
        en: "White's queen can become very active with Qxd4. Look at the bishop on b3 first.",
        es: "La dama blanca puede activarse mucho con Qxd4. Antes, mira el alfil de b3.",
      },
      line: ["Qxd4", "c5", "Qd5", "Be6", "Qc6+", "Bd7", "Qd5", "c4"],
      notes: [
        {
          en: "The queen looks strong in the centre, but this is a mistake.",
          es: "La dama parece fuerte en el centro, pero es un error.",
        },
        {
          en: "The pawn attacks the queen and prepares …c4.",
          es: "El peón ataca a la dama y prepara …c4.",
        },
        {
          en: "White threatens mate on f7 and the rook on a8.",
          es: "Las blancas amenazan mate en f7 y la torre de a8.",
        },
        {
          en: "Black defends and attacks the queen.",
          es: "Las negras defienden y atacan a la dama.",
        },
        {
          en: "The queen gives check.",
          es: "La dama da jaque.",
        },
        {
          en: "Black blocks and attacks the queen again.",
          es: "Las negras tapan y vuelven a atacar a la dama.",
        },
        {
          en: "The queen returns with the same threats.",
          es: "La dama vuelve con las mismas amenazas.",
        },
        {
          en: "Now the bishop on b3 is trapped behind the pawns.",
          es: "Ahora el alfil de b3 queda atrapado tras los peones.",
        },
      ],
      squares: ["b3", "c4", "b5"],
      explanation: {
        en: "The queen was active, but her moves let Black's pawns advance with gain of time. White loses the bishop for two pawns.",
        es: "La dama estaba activa, pero sus jugadas dejaron avanzar a los peones negros ganando tiempo. Las blancas pierden el alfil por dos peones.",
      },
      mistakes: [0],
    },
  ],
  demonstration: {
    id: "positional-piece-activity/demo",
    fen: "8/pp3pkp/4p1p1/8/1P6/P3P1P1/r4PKP/3R4 w - - 0 1",
    prompt: {
      en: "Black attacks a3. White can defend with the rook from d3 or look for counterplay. Choose activity.",
      es: "Las negras atacan a3. Las blancas pueden defender con la torre desde d3 o buscar contrajuego. Elige la actividad.",
    },
    line: ["Rd7", "Rxa3", "Rxb7", "a5", "bxa5", "Rxa5"],
    notes: [
      {
        en: "The rook goes to the seventh rank instead of standing guard.",
        es: "La torre va a la séptima fila en lugar de hacer guardia.",
      },
      {
        en: "Black takes the pawn.",
        es: "Las negras toman el peón.",
      },
      {
        en: "White takes one back, and the rook attacks a7 and f7.",
        es: "Las blancas recuperan uno, y la torre ataca a7 y f7.",
      },
      {
        en: "Black saves the a-pawn by advancing it.",
        es: "Las negras salvan el peón a avanzándolo.",
      },
      {
        en: "White trades the last queenside pawns.",
        es: "Las blancas cambian los últimos peones del flanco de dama.",
      },
      {
        en: "Material is equal and White's rook is still active.",
        es: "El material está igualado y la torre blanca sigue activa.",
      },
    ],
    squares: ["d7", "b7", "f7"],
    explanation: {
      en: "In rook endings an active rook is often worth a pawn for a while. Always count first: here White got the pawn back at once.",
      es: "En los finales de torres, una torre activa suele valer un peón por un tiempo. Cuenta siempre primero: aquí las blancas recuperaron el peón de inmediato.",
    },
  },
  exercises: [
    {
      id: "positional-piece-activity/bishop-view",
      stage: "guided",
      fen: "r1bqk2r/ppp2ppp/2np1n2/2b1p3/2B1P3/2PP1N2/PP3PPP/RNBQK2R w KQkq - 0 6",
      prompt: {
        en: "Mark every square that White's bishop on c4 can move to.",
        es: "Marca todas las casillas a las que puede ir el alfil blanco de c4.",
      },
      idea: {
        en: "Follow each diagonal until you meet a piece. You may capture an enemy piece, but your own pieces stop you.",
        es: "Sigue cada diagonal hasta encontrar una pieza. Puedes capturar una rival, pero las tuyas te frenan.",
      },
      explanation: {
        en: "The bishop sees through d5 and e6 to the pawn on f7. White's own pawn on d3 closes the diagonal behind it.",
        es: "El alfil ve a través de d5 y e6 hasta el peón de f7. El propio peón blanco de d3 cierra la diagonal de atrás.",
      },
      squares: ["b5", "a6", "d5", "e6", "f7", "b3"],
      rule: {
        type: "moves",
        from: "c4",
      },
    },
    {
      id: "positional-piece-activity/sleeping-piece",
      stage: "independent",
      fen: "r1b2rk1/pp1nqppp/2p1p3/3n4/2BP4/2N1PN2/PP3PPP/2RQ1RK1 b - - 1 11",
      prompt: {
        en: "In this Queen's Gambit Declined, which black piece is the least active?",
        es: "En este Gambito de Dama Rehusado, ¿cuál es la pieza negra menos activa?",
      },
      idea: {
        en: "Count how many legal moves each of the three pieces has.",
        es: "Cuenta cuántas jugadas legales tiene cada una de las tres piezas.",
      },
      explanation: {
        en: "The bishop on c8 has no legal move: the b7 pawn and the d7 knight block it. The knight and the queen both have several squares.",
        es: "El alfil de c8 no tiene ninguna jugada legal: lo bloquean el peón de b7 y el caballo de d7. El caballo y la dama tienen varias casillas.",
      },
      options: [
        {
          id: "a",
          text: {
            en: "The queen on e7",
            es: "La dama de e7",
          },
        },
        {
          id: "b",
          text: {
            en: "The knight on d5",
            es: "El caballo de d5",
          },
        },
        {
          id: "c",
          text: {
            en: "The bishop on c8",
            es: "El alfil de c8",
          },
        },
      ],
      correct: "c",
    },
    {
      id: "positional-piece-activity/free-the-bishop",
      stage: "independent",
      fen: "r1b2rk1/pp1nqppp/2p1p3/8/2BP4/2R1PN2/PP3PPP/3Q1RK1 b - - 0 12",
      prompt: {
        en: "Black's bishop on c8 is shut in. Which pawn advance fights for the centre and starts to open its diagonal?",
        es: "El alfil negro de c8 está encerrado. ¿Qué avance de peón lucha por el centro y empieza a abrir su diagonal?",
      },
      idea: {
        en: "One pawn stands on the long diagonal from c8 to h3. Push it and see what else it attacks.",
        es: "Un peón está sobre la diagonal que va de c8 a h3. Avánzalo y mira qué más ataca.",
      },
      explanation: {
        en: "The pawn leaves e6 and challenges d4. When the d7 knight moves, the bishop will see all the way to h3.",
        es: "El peón deja e6 y desafía a d4. Cuando se mueva el caballo de d7, el alfil verá hasta h3.",
      },
      solutions: ["e5"],
      unique: false,
    },
    {
      id: "positional-piece-activity/reroute",
      stage: "assessment",
      fen: "r4rk1/2qbbppp/p2p1n2/npp1p3/3PP3/2P2N1P/PPBN1PP1/R1BQR1K1 w - - 3 13",
      prompt: {
        en: "White's knight on d2 blocks a bishop. Which knight move solves that and heads for the kingside?",
        es: "El caballo blanco de d2 bloquea a un alfil. ¿Qué jugada de caballo lo resuelve y se dirige al flanco de rey?",
      },
      idea: {
        en: "It is fine to step back first. Think about the squares g3 and e3.",
        es: "Está bien retroceder primero. Piensa en las casillas g3 y e3.",
      },
      explanation: {
        en: "The knight frees the bishop on c1 and can continue to g3 or e3, close to f5. Going to b3 would also free the bishop, but the knight would be far from the kingside.",
        es: "El caballo libera el alfil de c1 y puede seguir a g3 o e3, cerca de f5. Ir a b3 también liberaría el alfil, pero el caballo quedaría lejos del flanco de rey.",
      },
      solutions: ["Nf1"],
      unique: false,
    },
    {
      id: "positional-piece-activity/active-king",
      stage: "transfer",
      fen: "8/6k1/8/p1p5/P1P5/3K4/8/8 w - - 0 1",
      prompt: {
        en: "The king is also a piece. Which king move wins the race to Black's pawns?",
        es: "El rey también es una pieza. ¿Qué jugada de rey gana la carrera hacia los peones negros?",
      },
      idea: {
        en: "The c5 pawn needs a defender. Take the shortest road to it before the black king arrives.",
        es: "El peón de c5 necesita un defensor. Toma el camino más corto antes de que llegue el rey negro.",
      },
      explanation: {
        en: "From e4 the king reaches d5 and wins the pawn on c5. Slower king moves, such as Ke3, only draw because Black's king gets back in time.",
        es: "Desde e4 el rey llega a d5 y gana el peón de c5. Jugadas de rey más lentas, como Ke3, solo empatan porque el rey negro vuelve a tiempo.",
      },
      solutions: ["Ke4"],
    },
  ],
  summary: {
    en: "Ask which piece does the least, then give it a safe square with something to do.",
    es: "Pregúntate qué pieza hace menos y luego dale una casilla segura con algo que hacer.",
  },
};
export default pieceActivity;
