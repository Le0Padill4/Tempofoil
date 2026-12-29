import type { Lesson } from "../../../../domain/pedagogy/curriculum.ts";

const goodBadBishops: Lesson = {
  id: "positional-good-bad-bishops",
  module: "positional",
  title: {
    en: "Good and bad bishops",
    es: "Alfiles buenos y malos",
  },
  objectives: [
    {
      en: "Judge a bishop by its pawns and decide whether to activate it or trade it.",
      es: "Juzgar un alfil según sus peones y decidir si activarlo o cambiarlo.",
    },
  ],
  prerequisites: ["positional-piece-activity", "positional-outposts"],
  concepts: ["bad-bishop", "piece-activity"],
  difficulty: 3,
  minutes: 14,
  intro: [
    {
      en: "A bad bishop is blocked by its own pawns, because the central ones are fixed on squares of its colour. A good bishop has its pawns on the other colour.",
      es: "Un alfil malo está bloqueado por sus propios peones, porque los centrales están fijos en casillas de su color. Uno bueno tiene sus peones en el color contrario.",
    },
    {
      en: "There are three common cures: bring it outside the pawn chain, trade it, or move the pawns that block it.",
      es: "Hay tres remedios habituales: sacarlo fuera de la cadena de peones, cambiarlo o mover los peones que lo bloquean.",
    },
    {
      en: "The label can mislead. A so-called bad bishop outside the chain can be very active, and one inside it can defend important pawns.",
      es: "La etiqueta puede engañar. Un alfil llamado malo, fuera de la cadena, puede ser muy activo, y uno de adentro puede defender peones importantes.",
    },
  ],
  examples: [
    {
      id: "positional-good-bad-bishops/example-1",
      fen: "r1bqkbnr/pp3ppp/2n1p3/2ppP3/3P4/2P2N2/PP3PPP/RNBQKB1R b KQkq - 2 5",
      prompt: {
        en: "In the Advance French Black's pawns on d5 and e6 stand on light squares. The bishop on c8 is light-squared too.",
        es: "En la Francesa del Avance los peones negros de d5 y e6 están en casillas claras. El alfil de c8 también es de casillas claras.",
      },
      line: ["Bd7", "Be2", "Nge7", "O-O", "Nf5"],
      notes: [
        {
          en: "The bishop leaves c8, but its own pawns still limit it.",
          es: "El alfil sale de c8, pero sus propios peones lo siguen limitando.",
        },
        {
          en: "White develops.",
          es: "Las blancas se desarrollan.",
        },
        {
          en: "The knight heads for f5.",
          es: "El caballo va hacia f5.",
        },
        {
          en: "White castles.",
          es: "Las blancas enrocan.",
        },
        {
          en: "The knight attacks d4. Black plays with the other pieces while the bishop waits.",
          es: "El caballo ataca d4. Las negras juegan con las otras piezas mientras el alfil espera.",
        },
      ],
      squares: ["d7", "e6", "d5"],
      explanation: {
        en: "Black accepts a bad bishop in exchange for a solid centre and pressure on d4. The bishop may still reach b5 later.",
        es: "Las negras aceptan un alfil malo a cambio de un centro sólido y presión sobre d4. El alfil todavía puede llegar a b5 más adelante.",
      },
    },
    {
      id: "positional-good-bad-bishops/example-2",
      fen: "r2qkbnr/pp1n1ppp/2p1p3/3pPb2/3P4/5N2/PPP1BPPP/RNBQ1RK1 b kq - 3 6",
      prompt: {
        en: "The Caro-Kann has the same light-squared pawns. Compare the bishop on f5 with the one from the French.",
        es: "La Caro-Kann tiene los mismos peones en casillas claras. Compara el alfil de f5 con el de la Francesa.",
      },
      line: ["Bg6", "Nbd2", "Nh6", "Nb3", "Nf5"],
      notes: [
        {
          en: "The bishop keeps the b1-h7 diagonal and leaves f5 for a knight.",
          es: "El alfil conserva la diagonal b1-h7 y deja f5 para un caballo.",
        },
        {
          en: "White develops.",
          es: "Las blancas se desarrollan.",
        },
        {
          en: "The knight takes the route through h6.",
          es: "El caballo toma la ruta de h6.",
        },
        {
          en: "White watches c5.",
          es: "Las blancas vigilan c5.",
        },
        {
          en: "Black's pieces cooperate around f5.",
          es: "Las piezas negras cooperan alrededor de f5.",
        },
      ],
      squares: ["g6", "f5", "e6"],
      explanation: {
        en: "By the colour rule this bishop is bad, yet it is active because it stands outside the chain. Judge what a bishop does, not just its name.",
        es: "Según la regla del color este alfil es malo, pero es activo porque está fuera de la cadena. Juzga lo que hace un alfil, no solo su nombre.",
      },
    },
  ],
  demonstration: {
    id: "positional-good-bad-bishops/demo",
    fen: "rnb1kbnr/p1pq1ppp/1p2p3/3pP3/3P4/2P2N2/PP3PPP/RNBQKB1R b KQkq - 2 5",
    prompt: {
      en: "Black wants to get rid of the bad light-squared bishop. Trade it.",
      es: "Las negras quieren deshacerse de su alfil malo de casillas claras. Cámbialo.",
    },
    line: ["Ba6", "Bxa6", "Nxa6"],
    notes: [
      {
        en: "The bishop offers itself on the a6-f1 diagonal. The queen on d7 already covers a check on a4.",
        es: "El alfil se ofrece en la diagonal a6-f1. La dama de d7 ya cubre un jaque en a4.",
      },
      {
        en: "White accepts the trade.",
        es: "Las blancas aceptan el cambio.",
      },
      {
        en: "The knight is on the edge for now, but the blocked bishop is gone.",
        es: "El caballo queda en el borde por ahora, pero el alfil bloqueado ya no está.",
      },
    ],
    squares: ["a6", "f1"],
    explanation: {
      en: "Black traded a blocked bishop for White's active one. The price was some time and a knight on a6 that must return to play. Without …Qd7 first, Qa4+ would win that knight.",
      es: "Las negras cambiaron un alfil bloqueado por el activo de las blancas. El precio fue algo de tiempo y un caballo en a6 que debe volver al juego. Sin …Qd7 antes, Qa4+ ganaría ese caballo.",
    },
  },
  exercises: [
    {
      id: "positional-good-bad-bishops/get-outside",
      stage: "guided",
      fen: "rnbqkbnr/pp2pppp/2p5/3pP3/3P4/8/PPP2PPP/RNBQKBNR b KQkq - 0 3",
      prompt: {
        en: "Black plans to put a pawn on e6. Which bishop move should come first?",
        es: "Las negras planean poner un peón en e6. ¿Qué jugada de alfil conviene hacer antes?",
      },
      idea: {
        en: "Once the e-pawn moves, one diagonal closes. Use it while it is open.",
        es: "Cuando se mueva el peón e, una diagonal se cierra. Úsala mientras esté abierta.",
      },
      explanation: {
        en: "The bishop gets outside the future chain c6-d5-e6. If …e6 came first, the bishop would stay locked in as in the French.",
        es: "El alfil sale fuera de la futura cadena c6-d5-e6. Si …e6 llegara antes, quedaría encerrado como en la Francesa.",
      },
      solutions: ["Bf5"],
      unique: false,
    },
    {
      id: "positional-good-bad-bishops/white-side",
      stage: "independent",
      fen: "r1bqkbnr/pp3ppp/2n1p3/2ppP3/3P4/2P5/PP3PPP/RNBQKBNR w KQkq - 1 5",
      prompt: {
        en: "White's central pawns stand on c3, d4 and e5. Which white bishop is the good one?",
        es: "Los peones centrales blancos están en c3, d4 y e5. ¿Cuál es el alfil bueno de las blancas?",
      },
      idea: {
        en: "Name the colour of those three squares first.",
        es: "Di primero de qué color son esas tres casillas.",
      },
      explanation: {
        en: "The squares c3, d4 and e5 are dark. The bishop on f1 moves on light squares, so its own centre does not block it. The one on c1 has to work around the pawns.",
        es: "Las casillas c3, d4 y e5 son oscuras. El alfil de f1 va por las claras, así que su propio centro no lo bloquea. El de c1 tiene que rodear los peones.",
      },
      options: [
        {
          id: "a",
          text: {
            en: "The bishop on f1",
            es: "El alfil de f1",
          },
        },
        {
          id: "b",
          text: {
            en: "The bishop on c1",
            es: "El alfil de c1",
          },
        },
        {
          id: "c",
          text: {
            en: "Both are equally good",
            es: "Los dos son igual de buenos",
          },
        },
      ],
      correct: "a",
    },
    {
      id: "positional-good-bad-bishops/trade-the-good-one",
      stage: "independent",
      fen: "rnbq1rk1/pp2b1pp/2p1pn2/3p1p2/2PP4/1P3NP1/P3PPBP/RNBQ1RK1 w - - 0 8",
      prompt: {
        en: "Black's Stonewall pawns are on light squares, so the bishop on e7 is Black's good one. Which move offers to trade it?",
        es: "Los peones negros de la Stonewall están en casillas claras, así que el alfil de e7 es el bueno. ¿Qué jugada ofrece cambiarlo?",
      },
      idea: {
        en: "White's b-pawn has moved and opened a second diagonal for a bishop.",
        es: "El peón b blanco se movió y abrió una segunda diagonal para un alfil.",
      },
      explanation: {
        en: "After the trade Black keeps the blocked bishop on c8 and the dark squares, such as e5, become weaker. That is why White prepared the move with b3.",
        es: "Tras el cambio las negras se quedan con el alfil bloqueado de c8, y las casillas oscuras, como e5, se debilitan. Por eso las blancas prepararon la jugada con b3.",
      },
      solutions: ["Ba3"],
      unique: false,
    },
    {
      id: "positional-good-bad-bishops/knight-or-bishop",
      stage: "assessment",
      fen: "8/1p1b1k2/2p1p1p1/3pPp1p/3P1P1P/2PN1KP1/1P6/8 w - - 0 1",
      prompt: {
        en: "White has a good knight against a bad bishop, but every pawn is locked. What is a fair verdict?",
        es: "Las blancas tienen un buen caballo contra un alfil malo, pero todos los peones están bloqueados. ¿Cuál es un juicio justo?",
      },
      idea: {
        en: "A better piece needs a way in. Look for an open path for White's king or a pawn break.",
        es: "Una pieza mejor necesita una entrada. Busca un camino para el rey blanco o una ruptura de peones.",
      },
      explanation: {
        en: "The pawns on c6, d5, e6, f5, g6 and h5 block Black's bishop, and the knight can use c5. Even so, the bishop defends those pawns and the kings cannot get through easily. A bad bishop is a drawback, not a lost game.",
        es: "Los peones de c6, d5, e6, f5, g6 y h5 bloquean al alfil negro, y el caballo puede usar c5. Aun así, el alfil defiende esos peones y los reyes no pasan con facilidad. Un alfil malo es una desventaja, no una partida perdida.",
      },
      options: [
        {
          id: "a",
          text: {
            en: "Black is better, because a bishop is always better than a knight",
            es: "Las negras están mejor, porque un alfil siempre es mejor que un caballo",
          },
        },
        {
          id: "b",
          text: {
            en: "Balanced: White's knight is better, but there is no easy way in",
            es: "Igualado: el caballo blanco es mejor, pero no hay una entrada fácil",
          },
        },
        {
          id: "c",
          text: {
            en: "White is winning, because a bad bishop always loses",
            es: "Las blancas ganan, porque un alfil malo siempre pierde",
          },
        },
      ],
      correct: "b",
      rule: {
        type: "verdict",
        expect: "equal",
      },
    },
    {
      id: "positional-good-bad-bishops/london",
      stage: "transfer",
      fen: "rnbqkb1r/ppp1pppp/5n2/3p4/3P4/5N2/PPP1PPPP/RNBQKB1R w KQkq - 2 3",
      prompt: {
        en: "White wants a solid pawn on e3 but does not want to lock in a bishop. Which move comes first in the London System?",
        es: "Las blancas quieren un peón sólido en e3 sin encerrar un alfil. ¿Qué jugada va primero en el Sistema Londres?",
      },
      idea: {
        en: "It is the same idea as in the Caro-Kann, with colours reversed.",
        es: "Es la misma idea que en la Caro-Kann, con los colores cambiados.",
      },
      explanation: {
        en: "The dark-squared bishop goes outside the chain, and then e3 is safe to play. If e3 came first, the bishop on c1 would stay behind its pawns.",
        es: "El alfil de casillas oscuras sale fuera de la cadena y después se puede jugar e3. Si e3 llegara antes, el alfil de c1 quedaría detrás de sus peones.",
      },
      solutions: ["Bf4"],
      unique: false,
    },
  ],
  summary: {
    en: "Compare the bishop with the colour of its fixed pawns, then look at what it actually does.",
    es: "Compara el alfil con el color de sus peones fijos y luego mira qué hace en realidad.",
  },
};
export default goodBadBishops;
