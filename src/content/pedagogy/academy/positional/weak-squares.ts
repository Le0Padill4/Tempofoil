import type { Lesson } from "../../../../domain/pedagogy/curriculum.ts";

const weakSquares: Lesson = {
  id: "positional-weak-squares",
  module: "positional",
  title: {
    en: "Weak squares",
    es: "Casillas débiles",
  },
  objectives: [
    {
      en: "Spot a square that enemy pawns can no longer guard and put a piece on it.",
      es: "Detectar una casilla que los peones rivales ya no pueden defender y ocuparla con una pieza.",
    },
  ],
  prerequisites: ["fundamentals-opening-principles"],
  concepts: ["weak-squares"],
  difficulty: 2,
  minutes: 14,
  intro: [
    {
      en: "Pawns never move backwards. When they advance or get traded, some squares lose their pawn guard for good. Such a square is called weak, or a hole.",
      es: "Los peones nunca retroceden. Cuando avanzan o se cambian, algunas casillas pierden para siempre la defensa de un peón. A esa casilla la llamamos débil, o agujero.",
    },
    {
      en: "To test a square, look at the pawns on the two neighbouring files. If none of them can still reach a spot that guards it, the square is a hole.",
      es: "Para comprobar una casilla, mira los peones de las dos columnas vecinas. Si ninguno puede llegar ya a un lugar desde donde la defienda, es un agujero.",
    },
    {
      en: "This is a guide, not a law. A hole matters only if one of your pieces can reach it and stay there.",
      es: "Es una guía, no una ley. Un agujero solo importa si una pieza tuya puede llegar y quedarse.",
    },
  ],
  examples: [
    {
      id: "positional-weak-squares/example-1",
      fen: "r1bqkb1r/5ppp/p1np1n2/1p2p1B1/4P3/N1N5/PPP2PPP/R2QKB1R w KQkq - 0 9",
      prompt: {
        en: "In this Sicilian, Black's c-pawn is gone and the e-pawn has reached e5. Who can guard d5 now?",
        es: "En esta Siciliana, el peón c negro ya no está y el peón e llegó a e5. ¿Quién defiende ahora d5?",
      },
      line: ["Bxf6", "gxf6", "Nd5"],
      notes: [
        {
          en: "The bishop trades itself for the knight that was guarding d5.",
          es: "El alfil se cambia por el caballo que defendía d5.",
        },
        {
          en: "Black takes with the pawn. After …Qxf6, the move Nd5 would hit the queen.",
          es: "Las negras toman con el peón. Tras …Qxf6, la jugada Nd5 atacaría a la dama.",
        },
        {
          en: "The knight lands on the hole. No black pawn can ever chase it from there.",
          es: "El caballo cae en el agujero. Ningún peón negro podrá echarlo de ahí.",
        },
      ],
      squares: ["d5"],
      explanation: {
        en: "A pawn on c6 or e6 would guard d5. Black has no c-pawn and the e-pawn has already passed e6, so d5 is a hole.",
        es: "Un peón en c6 o en e6 defendería d5. Las negras no tienen peón c y el peón e ya pasó de e6, así que d5 es un agujero.",
      },
    },
    {
      id: "positional-weak-squares/example-2",
      fen: "rn1q1rk1/1p2bppp/p2pbn2/4p3/4P3/1NN1B3/PPP1BPPP/R2Q1RK1 w - - 6 10",
      prompt: {
        en: "Here d5 is a hole too, but Black's knight and bishop both watch it. See what happens if White jumps in at once.",
        es: "Aquí d5 también es un agujero, pero el caballo y el alfil negros lo vigilan. Mira qué pasa si las blancas saltan enseguida.",
      },
      line: ["Nd5", "Nxd5", "exd5", "Bf5"],
      notes: [
        {
          en: "The knight occupies the hole.",
          es: "El caballo ocupa el agujero.",
        },
        {
          en: "Black trades it off right away.",
          es: "Las negras lo cambian de inmediato.",
        },
        {
          en: "White recaptures with the pawn, and now that pawn fills the hole.",
          es: "Las blancas recuperan con el peón, y ahora ese peón tapa el agujero.",
        },
        {
          en: "The bishop steps away from the pawn's attack. White has no piece on d5.",
          es: "El alfil se aparta del ataque del peón. Las blancas no tienen ninguna pieza en d5.",
        },
      ],
      squares: ["d5", "f6", "e6"],
      explanation: {
        en: "White's position is still fine, but the hole is no longer available to the pieces. First count who guards the square, then decide whether to trade the guards or to wait.",
        es: "La posición blanca sigue siendo buena, pero las piezas ya no pueden usar el agujero. Primero cuenta quién defiende la casilla y luego decide si cambias a los defensores o esperas.",
      },
    },
  ],
  demonstration: {
    id: "positional-weak-squares/demo",
    fen: "r1bq1rk1/pp1pnpbp/2n1p1p1/2p5/2P1P3/2NP2P1/PP2NPBP/R1BQ1RK1 b - - 0 8",
    prompt: {
      en: "White has pawns on c4 and e4. Play Black and aim for the square between them.",
      es: "Las blancas tienen peones en c4 y e4. Juega con negras y apunta a la casilla que queda entre ellos.",
    },
    line: ["d6", "Be3", "Nd4"],
    notes: [
      {
        en: "Black supports c5 and opens the bishop on c8.",
        es: "Las negras apoyan c5 y abren el alfil de c8.",
      },
      {
        en: "White develops and looks at d4.",
        es: "Las blancas se desarrollan y miran d4.",
      },
      {
        en: "The knight takes the hole. The c- and e-pawns have both passed the third rank, so neither can chase it.",
        es: "El caballo toma el agujero. Los peones c y e ya pasaron la tercera fila, así que ninguno puede echarlo.",
      },
    ],
    squares: ["d4", "c4", "e4"],
    explanation: {
      en: "With pawns on c4 and e4, White controls d5 but gives up d4 forever. Every pawn advance has this price.",
      es: "Con peones en c4 y e4, las blancas controlan d5 pero renuncian a d4 para siempre. Todo avance de peón tiene ese precio.",
    },
  },
  exercises: [
    {
      id: "positional-weak-squares/find-hole",
      stage: "guided",
      fen: "r1bqkbnr/pp1p1ppp/2n5/4p3/3NP3/8/PPP2PPP/RNBQKB1R w KQkq - 0 5",
      prompt: {
        en: "Black has just played …e5. Which of these squares can no black pawn ever guard again?",
        es: "Las negras acaban de jugar …e5. ¿Cuál de estas casillas ya no podrá defender ningún peón negro?",
      },
      idea: {
        en: "For each square, look for a black pawn on a neighbouring file that is still far enough back.",
        es: "Para cada casilla, busca un peón negro en una columna vecina que todavía esté lo bastante atrás.",
      },
      explanation: {
        en: "The c-pawn was traded and the e-pawn has gone past, so nothing can guard d5 with a pawn. The square c5 can still be guarded from d6 or b6, and f5 from g6.",
        es: "El peón c se cambió y el peón e ya pasó de largo, así que ningún peón puede defender d5. La casilla c5 aún se puede defender desde d6 o b6, y f5 desde g6.",
      },
      options: [
        {
          id: "a",
          text: {
            en: "c5",
            es: "c5",
          },
        },
        {
          id: "b",
          text: {
            en: "d5",
            es: "d5",
          },
        },
        {
          id: "c",
          text: {
            en: "f5",
            es: "f5",
          },
        },
      ],
      correct: "b",
    },
    {
      id: "positional-weak-squares/jump-in",
      stage: "independent",
      fen: "r2q1rk1/pp2bppp/2npbn2/4p3/4P3/1NN2B2/PPP2PPP/R1BQ1RK1 w - - 6 10",
      prompt: {
        en: "White's bishop on f3 supports the light squares. Which move puts a knight on Black's hole?",
        es: "El alfil blanco de f3 apoya las casillas claras. ¿Qué jugada pone un caballo en el agujero negro?",
      },
      idea: {
        en: "Look for the square that a black c-pawn or e-pawn would normally protect.",
        es: "Busca la casilla que normalmente protegería un peón negro en la columna c o en la e.",
      },
      explanation: {
        en: "Black has no pawn left that can attack d5. The e4 pawn and the f3 bishop support the knight, so a trade on d5 still leaves White with a strong point there.",
        es: "A las negras no les queda ningún peón que ataque d5. El peón de e4 y el alfil de f3 apoyan al caballo, así que un cambio en d5 deja igualmente a las blancas con un punto fuerte.",
      },
      solutions: ["Nd5"],
      unique: false,
    },
    {
      id: "positional-weak-squares/black-hole",
      stage: "independent",
      fen: "r1bq1rk1/ppp1npbp/2np2p1/4p3/2P1P3/2NP2P1/PP2NPBP/R1BQ1RK1 b - - 4 8",
      prompt: {
        en: "White has set the pawns on c4 and e4. Which knight move uses the hole they left behind?",
        es: "Las blancas pusieron sus peones en c4 y e4. ¿Qué jugada de caballo aprovecha el agujero que dejaron?",
      },
      idea: {
        en: "Compare the squares that a pawn on c2 or e2 could have guarded with the squares White's pawns guard today.",
        es: "Compara las casillas que podría haber defendido un peón en c2 o e2 con las que defienden hoy los peones blancos.",
      },
      explanation: {
        en: "From d4 the knight sits in front of White's d-pawn and no pawn can chase it. If White trades there, the e5 pawn recaptures and still cramps White.",
        es: "En d4 el caballo queda delante del peón d blanco y ningún peón puede echarlo. Si las blancas lo cambian, el peón de e5 recupera y sigue quitándoles espacio.",
      },
      solutions: ["Nd4"],
      unique: false,
    },
    {
      id: "positional-weak-squares/stonewall",
      stage: "assessment",
      fen: "rnbqk2r/pp4pp/2pbpn2/3p1p2/2PP4/5NP1/PP2PPBP/RNBQ1RK1 w kq - 2 7",
      prompt: {
        en: "Black has built the Stonewall wall with pawns on c6, d5, e6 and f5. Which square did it give up for good?",
        es: "Las negras armaron el muro Stonewall con peones en c6, d5, e6 y f5. ¿Qué casilla entregaron para siempre?",
      },
      idea: {
        en: "Check the d-pawn and the f-pawn: what could they have guarded one step earlier?",
        es: "Revisa el peón d y el peón f: ¿qué podían defender un paso antes?",
      },
      explanation: {
        en: "Pawns on d6 or f6 would guard e5, but both pawns have moved past. The square c5 can still be guarded by …b6 and g5 by …h6.",
        es: "Un peón en d6 o en f6 defendería e5, pero los dos ya pasaron de largo. La casilla c5 aún se defiende con …b6 y g5 con …h6.",
      },
      options: [
        {
          id: "a",
          text: {
            en: "c5",
            es: "c5",
          },
        },
        {
          id: "b",
          text: {
            en: "g5",
            es: "g5",
          },
        },
        {
          id: "c",
          text: {
            en: "e5",
            es: "e5",
          },
        },
      ],
      correct: "c",
    },
    {
      id: "positional-weak-squares/king-walk",
      stage: "transfer",
      fen: "8/2p2k2/1p1p4/p2P4/P1P1K3/1P6/8/8 w - - 0 1",
      prompt: {
        en: "Only kings and pawns are left. Which king move heads for the holes on Black's side of the board?",
        es: "Solo quedan reyes y peones. ¿Qué jugada de rey se dirige a los agujeros del lado negro?",
      },
      idea: {
        en: "Black has no pawns on the kingside, so no pawn guards the light squares near the black king.",
        es: "Las negras no tienen peones en el flanco de rey, así que ningún peón defiende las casillas claras cerca de su rey.",
      },
      explanation: {
        en: "In an endgame the king can use the holes. From f5 it looks at e6 and g6 and makes Black defend. Careful play can still hold for Black: a hole gives chances, not an automatic win.",
        es: "En un final, el rey puede usar los agujeros. Desde f5 mira e6 y g6 y obliga a las negras a defenderse. Con cuidado aún pueden resistir: un agujero da posibilidades, no una victoria automática.",
      },
      solutions: ["Kf5"],
      unique: false,
    },
  ],
  summary: {
    en: "Find the squares enemy pawns can no longer guard, check who else guards them, and send a piece that can stay.",
    es: "Busca las casillas que los peones rivales ya no defienden, revisa quién más las vigila y lleva una pieza que pueda quedarse.",
  },
};
export default weakSquares;
