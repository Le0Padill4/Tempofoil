import type { Lesson } from "../../../../domain/pedagogy/curriculum.ts";

const development: Lesson = {
  id: "positional-development",
  module: "positional",
  title: {
    en: "Development with a purpose",
    es: "Desarrollo con propósito",
  },
  objectives: [
    {
      en: "Develop pieces while creating or meeting threats.",
      es: "Desarrollar piezas creando amenazas o respondiendo a ellas.",
    },
  ],
  prerequisites: ["fundamentals-opening-principles"],
  concepts: ["piece-development", "development-tempo"],
  difficulty: 2,
  minutes: 12,
  intro: [
    {
      en: "Development means bringing pieces from their starting squares to useful ones. The side with more pieces out usually has more options.",
      es: "Desarrollar es llevar las piezas de sus casillas iniciales a otras útiles. Quien tiene más piezas en juego suele tener más opciones.",
    },
    {
      en: "A tempo is one move of time. If you develop and attack something, your opponent spends a move answering, so you gain a tempo.",
      es: "Un tiempo es una jugada. Si desarrollas y a la vez atacas algo, tu rival gasta una jugada en responder y tú ganas un tiempo.",
    },
    {
      en: "Threats come first. If your opponent threatens mate or material, answer that before you count developed pieces.",
      es: "Las amenazas van primero. Si tu rival amenaza mate o ganar material, responde a eso antes de contar piezas desarrolladas.",
    },
  ],
  examples: [
    {
      id: "positional-development/example-1",
      fen: "rnb1kbnr/ppp1pppp/8/3q4/8/8/PPPP1PPP/RNBQKBNR w KQkq - 0 3",
      prompt: {
        en: "In the Scandinavian Defence Black's queen comes out early. White can gain time.",
        es: "En la Defensa Escandinava la dama negra sale pronto. Las blancas pueden ganar tiempo.",
      },
      line: ["Nc3", "Qa5", "d4", "Nf6", "Nf3"],
      notes: [
        {
          en: "The knight develops and attacks the queen.",
          es: "El caballo se desarrolla y ataca a la dama.",
        },
        {
          en: "Black spends a second move with the same piece.",
          es: "Las negras gastan una segunda jugada con la misma pieza.",
        },
        {
          en: "White takes the centre.",
          es: "Las blancas ocupan el centro.",
        },
        {
          en: "Black starts to develop.",
          es: "Las negras empiezan a desarrollarse.",
        },
        {
          en: "White has two knights and a centre pawn out.",
          es: "Las blancas ya tienen dos caballos y un peón central en juego.",
        },
      ],
      squares: ["c3", "d5"],
      explanation: {
        en: "White gained one tempo. Black's position is still playable: one tempo is an edge, not a win.",
        es: "Las blancas ganaron un tiempo. La posición negra sigue siendo jugable: un tiempo es una ventaja, no una victoria.",
      },
    },
    {
      id: "positional-development/example-2",
      fen: "r1bqkbnr/pppp1ppp/2n5/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR b KQkq - 3 3",
      prompt: {
        en: "Black would love to develop with …Nf6. First look at what White threatens.",
        es: "A las negras les gustaría desarrollarse con …Nf6. Primero mira qué amenazan las blancas.",
      },
      line: ["g6", "Qf3", "Nf6"],
      notes: [
        {
          en: "White threatened Qxf7#. The pawn stops it and attacks the queen.",
          es: "Las blancas amenazaban Qxf7#. El peón lo evita y ataca a la dama.",
        },
        {
          en: "White renews the threat on f7.",
          es: "Las blancas renuevan la amenaza sobre f7.",
        },
        {
          en: "Now the knight develops and closes the f-file.",
          es: "Ahora el caballo se desarrolla y cierra la columna f.",
        },
      ],
      squares: ["f7", "h5", "c4"],
      explanation: {
        en: "The automatic …Nf6 would have lost to Qxf7#. The principle works only after the threats are answered.",
        es: "El automático …Nf6 habría perdido por Qxf7#. El principio funciona solo después de atender las amenazas.",
      },
    },
  ],
  demonstration: {
    id: "positional-development/demo",
    fen: "rnbqkbnr/pppp1ppp/8/4p3/4P3/8/PPPP1PPP/RNBQKBNR w KQkq - 0 2",
    prompt: {
      en: "Develop White's kingside and castle in the Italian Game.",
      es: "Desarrolla el flanco de rey blanco y enroca en la Apertura Italiana.",
    },
    line: ["Nf3", "Nc6", "Bc4", "Bc5", "O-O", "Nf6", "d3"],
    notes: [
      {
        en: "The knight develops and attacks e5.",
        es: "El caballo se desarrolla y ataca e5.",
      },
      {
        en: "Black defends with a developing move.",
        es: "Las negras defienden desarrollando una pieza.",
      },
      {
        en: "The bishop looks at f7.",
        es: "El alfil mira f7.",
      },
      {
        en: "Black mirrors the idea.",
        es: "Las negras copian la idea.",
      },
      {
        en: "The king is safe and the rook gets closer to the centre.",
        es: "El rey queda seguro y la torre se acerca al centro.",
      },
      {
        en: "Black attacks e4.",
        es: "Las negras atacan e4.",
      },
      {
        en: "White defends the pawn and opens the bishop on c1.",
        es: "Las blancas defienden el peón y abren el alfil de c1.",
      },
    ],
    squares: ["f3", "c4", "g1"],
    explanation: {
      en: "Every move did two jobs: it developed a piece and touched the centre or the king's safety.",
      es: "Cada jugada cumplió dos tareas: desarrolló una pieza y tocó el centro o la seguridad del rey.",
    },
  },
  exercises: [
    {
      id: "positional-development/defend-and-develop",
      stage: "guided",
      fen: "rnbqkb1r/pppp1ppp/5n2/4p3/4P3/5N2/PPPP1PPP/RNBQKB1R w KQkq - 2 3",
      prompt: {
        en: "Black attacks the pawn on e4. Which knight move defends it and develops?",
        es: "Las negras atacan el peón de e4. ¿Qué jugada de caballo lo defiende y desarrolla?",
      },
      idea: {
        en: "Both white knights can move. Only one of them can protect the pawn without giving up its own work.",
        es: "Los dos caballos blancos pueden moverse. Solo uno puede proteger el peón sin abandonar su propia tarea.",
      },
      explanation: {
        en: "The knight protects e4 and controls d5. A pawn move such as d3 also defends, but it does not bring out a piece.",
        es: "El caballo protege e4 y controla d5. Una jugada de peón como d3 también defiende, pero no saca ninguna pieza.",
      },
      solutions: ["Nc3"],
      unique: false,
    },
    {
      id: "positional-development/regain-pawn",
      stage: "independent",
      fen: "rnbqkb1r/ppp2ppp/4pn2/8/2pP4/4PN2/PP3PPP/RNBQKB1R w KQkq - 0 5",
      prompt: {
        en: "In the Queen's Gambit Accepted, which move wins the pawn back and develops a piece?",
        es: "En el Gambito de Dama Aceptado, ¿qué jugada recupera el peón y desarrolla una pieza?",
      },
      idea: {
        en: "The move e3 opened a diagonal for one of your pieces.",
        es: "La jugada e3 abrió una diagonal para una de tus piezas.",
      },
      explanation: {
        en: "The bishop recaptures and lands on an active diagonal. White is now ready to castle.",
        es: "El alfil recupera el peón y queda en una diagonal activa. Las blancas ya pueden enrocar.",
      },
      solutions: ["Bxc4"],
      unique: false,
    },
    {
      id: "positional-development/count",
      stage: "independent",
      fen: "rn2kb1r/pp2qppp/2p2n2/4p1B1/2B1P3/1QN5/PPP2PPP/R3K2R b KQkq - 1 9",
      prompt: {
        en: "How many knights and bishops has each side brought out and kept on the board?",
        es: "¿Cuántos caballos y alfiles ha sacado cada bando y conserva en el tablero?",
      },
      idea: {
        en: "Look at the first and eighth ranks and see who is still at home.",
        es: "Mira la primera y la octava fila y fíjate quién sigue en casa.",
      },
      explanation: {
        en: "White has the bishops on c4 and g5 and the knight on c3. Black has only the knight on f6. Black used moves to trade a bishop, move the queen and defend.",
        es: "Las blancas tienen los alfiles de c4 y g5 y el caballo de c3. Las negras solo tienen el caballo de f6: gastaron jugadas en cambiar un alfil, mover la dama y defender.",
      },
      options: [
        {
          id: "a",
          text: {
            en: "White 2, Black 2",
            es: "Blancas 2, negras 2",
          },
        },
        {
          id: "b",
          text: {
            en: "White 3, Black 1",
            es: "Blancas 3, negras 1",
          },
        },
        {
          id: "c",
          text: {
            en: "White 3, Black 2",
            es: "Blancas 3, negras 2",
          },
        },
      ],
      correct: "b",
    },
    {
      id: "positional-development/answer-queen",
      stage: "assessment",
      fen: "r1b1kbnr/pppp1ppp/2n5/8/3NP2q/8/PPP2PPP/RNBQKB1R w KQkq - 1 5",
      prompt: {
        en: "Black's queen attacks e4. Which knight move protects the pawn and brings out a new piece?",
        es: "La dama negra ataca e4. ¿Qué jugada de caballo protege el peón y saca una pieza nueva?",
      },
      idea: {
        en: "Do not move the same piece again. Use one that is still at home.",
        es: "No muevas otra vez la misma pieza. Usa una que siga en casa.",
      },
      explanation: {
        en: "The knight guards e4 and also prepares Nd5 or Nb5. Moving the d4 knight to f3 would hit the queen, but it would not defend e4.",
        es: "El caballo defiende e4 y además prepara Nd5 o Nb5. Llevar el caballo de d4 a f3 atacaría a la dama, pero no defendería e4.",
      },
      solutions: ["Nc3"],
    },
    {
      id: "positional-development/last-bishop",
      stage: "transfer",
      fen: "rnbq1rk1/p1p1bpp1/1p2pn1p/3p4/2PP3B/2N1PN2/PP2BPPP/R2QK2R b KQ - 1 8",
      prompt: {
        en: "Black has castled but one bishop still sleeps on c8. Which move gives it a long diagonal?",
        es: "Las negras ya enrocaron, pero un alfil sigue dormido en c8. ¿Qué jugada le da una diagonal larga?",
      },
      idea: {
        en: "The move …b6 was played for this bishop.",
        es: "La jugada …b6 se hizo para este alfil.",
      },
      explanation: {
        en: "The e6 pawn blocks the short way out, so the bishop develops on the flank. It supports d5 and looks at e4.",
        es: "El peón de e6 cierra la salida corta, así que el alfil se desarrolla por el flanco. Apoya d5 y mira e4.",
      },
      solutions: ["Bb7"],
      unique: false,
    },
  ],
  summary: {
    en: "Bring pieces out with a threat when you can, and answer threats before you follow the rule.",
    es: "Saca las piezas con amenaza cuando puedas y responde a las amenazas antes de seguir la regla.",
  },
};
export default development;
