import type { Lesson } from "../../../../domain/pedagogy/curriculum.ts";

const connectedPassedPawns: Lesson = {
  id: "structures-connected-passed-pawns",
  module: "structures",
  title: {
    en: "Connected passed pawns",
    es: "Peones pasados conectados",
  },
  objectives: [
    {
      en: "Advance two passed pawns together and know when they beat a rook.",
      es: "Avanzar juntos dos peones pasados y saber cuándo vencen a una torre.",
    },
  ],
  prerequisites: ["fundamentals-piece-values"],
  concepts: ["connected-passed-pawns", "passed-pawns"],
  difficulty: 3,
  minutes: 15,
  intro: [
    {
      en: "A passed pawn has no enemy pawn in front of it or on the neighbouring files. Two passed pawns side by side are connected and can protect each other.",
      es: "Un peón pasado no tiene peones rivales delante ni en las columnas vecinas. Dos pasados en columnas vecinas están conectados y pueden protegerse.",
    },
    {
      en: "They are strongest when they advance as a team. If one runs alone, a piece can stand in front of both.",
      es: "Son más fuertes cuando avanzan en equipo. Si uno corre solo, una pieza puede frenar a los dos.",
    },
    {
      en: "They often come from a queenside majority, for example in the Benoni for Black. The defender should block them early, before they reach the sixth rank.",
      es: "Suelen nacer de una mayoría en el flanco de dama, por ejemplo en la Benoni para las negras. El defensor debe bloquearlos pronto, antes de que lleguen a la sexta fila.",
    },
  ],
  examples: [
    {
      id: "structures-connected-passed-pawns/example-1",
      fen: "rnbqkb1r/pp1ppppp/5n2/2pP4/2P5/8/PP2PPPP/RNBQKBNR b KQkq - 0 3",
      prompt: {
        en: "The Modern Benoni goes 1.d4 Nf6 2.c4 c5 3.d5 e6. See how the pawns split into two majorities.",
        es: "La Benoni Moderna sigue 1.d4 Nf6 2.c4 c5 3.d5 e6. Mira cómo los peones se reparten en dos mayorías.",
      },
      line: ["e6", "Nc3", "exd5", "cxd5", "d6", "e4", "g6"],
      notes: [
        {
          en: "Black challenges d5.",
          es: "Las negras desafían d5.",
        },
        {
          en: "White supports it.",
          es: "Las blancas lo apoyan.",
        },
        {
          en: "Black trades.",
          es: "Las negras cambian.",
        },
        {
          en: "White's c-pawn leaves the queenside.",
          es: "El peón c blanco deja el flanco de dama.",
        },
        {
          en: "Black stops d6 and opens the bishop.",
          es: "Las negras impiden d6 y abren el alfil.",
        },
        {
          en: "White takes the centre.",
          es: "Las blancas ocupan el centro.",
        },
        {
          en: "The bishop will support the queenside pawns from g7.",
          es: "El alfil apoyará los peones de dama desde g7.",
        },
      ],
      squares: ["a7", "b7", "c5"],
      explanation: {
        en: "Black has three queenside pawns against two and will push …b5. If they become connected passed pawns they can win a game. White uses the central majority with e5 and often stops …b5 with a4.",
        es: "Las negras tienen tres peones contra dos en el flanco de dama y buscarán …b5. Si se vuelven pasados conectados pueden ganar una partida. Las blancas usan su mayoría central con e5 y suelen frenar …b5 con a4.",
      },
    },
    {
      id: "structures-connected-passed-pawns/example-2",
      fen: "6k1/5ppp/8/1PP5/8/8/5PPP/6K1 w - - 0 1",
      prompt: {
        en: "No pieces are left. Black's king is close, but it faces two pawns at once.",
        es: "No quedan piezas. El rey negro está cerca, pero enfrenta a dos peones a la vez.",
      },
      line: ["b6", "Kf8", "c6", "Ke8", "b7"],
      notes: [
        {
          en: "One pawn steps forward.",
          es: "Un peón da un paso.",
        },
        {
          en: "The king comes to stop them.",
          es: "El rey viene a frenarlos.",
        },
        {
          en: "The partner joins it.",
          es: "Su compañero lo alcanza.",
        },
        {
          en: "The king is one square too far.",
          es: "El rey está una casilla demasiado lejos.",
        },
        {
          en: "The pawn will promote. If the king goes to d8, c7+ or b8=Q decides.",
          es: "El peón va a coronar. Si el rey va a d8, b8=Q+ decide.",
        },
      ],
      squares: ["b7", "c6"],
      explanation: {
        en: "Neither pawn needed the white king. They covered each other's path. The black king also started too far away. When it stands closer, that mutual protection matters even more.",
        es: "Ningún peón necesitó al rey blanco. Se cubrieron el camino entre ellos. Además, el rey negro empezó demasiado lejos. Cuando está más cerca, esa protección mutua importa todavía más.",
      },
    },
  ],
  demonstration: {
    id: "structures-connected-passed-pawns/demo",
    fen: "8/6k1/1PP5/8/8/8/1r6/6K1 w - - 0 1",
    prompt: {
      en: "Two connected pawns on the sixth rank face a lone rook. Beat it.",
      es: "Dos peones conectados en la sexta fila enfrentan a una torre sola. Vence.",
    },
    line: ["c7", "Rc2", "b7"],
    notes: [
      {
        en: "One pawn threatens to promote.",
        es: "Un peón amenaza coronar.",
      },
      {
        en: "The rook stops it from behind.",
        es: "La torre lo frena desde atrás.",
      },
      {
        en: "Now both threaten to promote and the rook can stop only one.",
        es: "Ahora los dos amenazan coronar y la torre solo puede frenar a uno.",
      },
    ],
    squares: ["b7", "c7", "c2"],
    explanation: {
      en: "This is a useful rule: with the kings far away, two connected pawns on the sixth rank beat a rook. Always check the position of the kings before you trust it.",
      es: "Es una regla útil: con los reyes lejos, dos peones conectados en la sexta fila vencen a una torre. Revisa siempre dónde están los reyes antes de confiar en ella.",
    },
  },
  exercises: [
    {
      id: "structures-connected-passed-pawns/far-king",
      stage: "guided",
      fen: "8/2k5/8/1PP5/8/8/8/6K1 w - - 0 1",
      prompt: {
        en: "White's king is far away and Black's king is right in front of the pawns. What is the result with good play?",
        es: "El rey blanco está lejos y el negro está justo delante de los peones. ¿Cuál es el resultado con buen juego?",
      },
      idea: {
        en: "If the king captures one pawn, ask what the other one does.",
        es: "Si el rey captura un peón, pregúntate qué hace el otro.",
      },
      explanation: {
        en: "Black's king cannot take one pawn without letting the other run. That gives White time to bring the king and escort them.",
        es: "El rey negro no puede tomar un peón sin dejar correr al otro. Eso les da tiempo a las blancas para traer el rey y escoltarlos.",
      },
      options: [
        {
          id: "a",
          text: {
            en: "White wins",
            es: "Ganan las blancas",
          },
        },
        {
          id: "b",
          text: {
            en: "It is a draw",
            es: "Es tablas",
          },
        },
        {
          id: "c",
          text: {
            en: "Black wins both pawns",
            es: "Las negras ganan los dos peones",
          },
        },
      ],
      correct: "a",
      rule: {
        type: "verdict",
        expect: "white-wins",
      },
    },
    {
      id: "structures-connected-passed-pawns/black-runs",
      stage: "independent",
      fen: "6k1/5pp1/7p/8/8/1pp5/5PPP/1R4K1 b - - 0 1",
      prompt: {
        en: "Black has two connected pawns on the third rank against a rook. Which pawn moves win?",
        es: "Las negras tienen dos peones conectados en la tercera fila contra una torre. ¿Qué avances ganan?",
      },
      idea: {
        en: "Both pawns are two steps from promotion. The rook cannot watch two files.",
        es: "Los dos peones están a dos pasos de coronar. La torre no puede vigilar dos columnas.",
      },
      explanation: {
        en: "After …c2 the rook on b1 is attacked, and taking on b3 allows …c1=Q+. After …b2 the other pawn follows next. For Black, the third rank is what the sixth is for White.",
        es: "Tras …c2 la torre de b1 queda atacada, y tomar en b3 permite …c1=Q+. Tras …b2 lo sigue el otro peón. Para las negras, la tercera fila equivale a la sexta de las blancas.",
      },
      solutions: ["c2", "b2"],
    },
    {
      id: "structures-connected-passed-pawns/together",
      stage: "independent",
      fen: "1r4k1/5pp1/7p/2PP4/8/8/5PPP/2R3K1 w - - 0 1",
      prompt: {
        en: "White has two connected passed pawns and rooks are on the board. Which plan is right?",
        es: "Las blancas tienen dos peones pasados conectados y hay torres en el tablero. ¿Qué plan es el correcto?",
      },
      idea: {
        en: "Remember when a rook can stop two pawns and when it cannot.",
        es: "Recuerda cuándo una torre puede frenar a dos peones y cuándo no.",
      },
      explanation: {
        en: "The rook on c1 already supports the c-pawn, and each pawn covers the next square of its partner. Black's king is far enough that the pair should decide.",
        es: "La torre de c1 ya apoya el peón c, y cada peón cubre la próxima casilla de su compañero. El rey negro está lo bastante lejos para que la pareja decida.",
      },
      options: [
        {
          id: "a",
          text: {
            en: "Leave the pawns and attack g7",
            es: "Dejar los peones y atacar g7",
          },
        },
        {
          id: "b",
          text: {
            en: "Advance them side by side with the rook behind them",
            es: "Avanzarlos juntos con la torre detrás",
          },
        },
        {
          id: "c",
          text: {
            en: "Run with one pawn and forget the other",
            es: "Correr con un peón y olvidar el otro",
          },
        },
      ],
      correct: "b",
    },
    {
      id: "structures-connected-passed-pawns/too-early",
      stage: "independent",
      fen: "8/6k1/8/1PP5/8/8/1r6/6K1 w - - 0 1",
      prompt: {
        en: "The same pawns stand one rank lower, on the fifth. White moves and Black has a rook. What is the result with best play?",
        es: "Los mismos peones están una fila más atrás, en la quinta. Juegan las blancas y las negras tienen una torre. ¿Cuál es el resultado con el mejor juego?",
      },
      idea: {
        en: "Compare how many moves the pawns need with how many the rook and king need.",
        es: "Compara cuántas jugadas necesitan los peones y cuántas la torre y el rey.",
      },
      explanation: {
        en: "One rank changes everything. Here the rook and the king have time to stop the pawns and win them. The rule about two connected pawns applies on the sixth rank, not before.",
        es: "Una fila lo cambia todo. Aquí la torre y el rey tienen tiempo de frenar los peones y ganarlos. La regla de los dos peones conectados vale en la sexta fila, no antes.",
      },
      options: [
        {
          id: "a",
          text: {
            en: "White wins, as on the sixth rank",
            es: "Ganan las blancas, igual que en la sexta fila",
          },
        },
        {
          id: "b",
          text: {
            en: "It is a draw",
            es: "Es tablas",
          },
        },
        {
          id: "c",
          text: {
            en: "Black wins",
            es: "Ganan las negras",
          },
        },
      ],
      correct: "c",
      rule: {
        type: "verdict",
        expect: "black-wins",
      },
    },
    {
      id: "structures-connected-passed-pawns/seventh-first",
      stage: "assessment",
      fen: "8/8/1PP5/3k4/8/8/2r5/6K1 w - - 0 1",
      prompt: {
        en: "Black's king and rook both attack the c-pawn. Which pawn move wins?",
        es: "El rey y la torre negros atacan el peón c. ¿Qué avance de peón gana?",
      },
      idea: {
        en: "Do not push the pawn the rook is already stopping.",
        es: "No empujes el peón que la torre ya está frenando.",
      },
      explanation: {
        en: "The b-pawn runs to the seventh rank. If the rook goes to b2, c7 follows and one of the two pawns will promote. If Black takes on c6, b8=Q comes at once. The mistake is c7, because …Kd6 lets the king and the rook hold both pawns.",
        es: "El peón b corre a la séptima fila. Si la torre va a b2, sigue c7 y uno de los dos corona. Si las negras toman en c6, llega b8=Q enseguida. El error es c7, porque …Kd6 deja que el rey y la torre frenen a los dos peones.",
      },
      solutions: ["b7"],
    },
    {
      id: "structures-connected-passed-pawns/start-majority",
      stage: "transfer",
      fen: "rnbq1rk1/1p3pbp/p2p1np1/2pP4/4P3/2N5/PP1NBPPP/R1BQ1RK1 b - - 1 10",
      prompt: {
        en: "Black's future passed pawns start here. Which pawn advance begins to move the queenside majority?",
        es: "Los futuros peones pasados negros empiezan aquí. ¿Qué avance de peón pone en marcha la mayoría del flanco de dama?",
      },
      idea: {
        en: "The a-pawn moved to support its neighbour.",
        es: "El peón a se movió para apoyar a su vecino.",
      },
      explanation: {
        en: "White has not stopped the advance with a4, so Black takes space at once. The pawns on b5 and c5 can later push with …b4 or …c4.",
        es: "Las blancas no frenaron el avance con a4, así que las negras ganan espacio enseguida. Los peones de b5 y c5 podrán seguir con …b4 o …c4.",
      },
      solutions: ["b5"],
    },
  ],
  summary: {
    en: "Keep connected passed pawns together and push them as a pair. If you defend, block them early.",
    es: "Mantén juntos los peones pasados conectados y avánzalos en pareja. Si defiendes, bloquéalos pronto.",
  },
};
export default connectedPassedPawns;
