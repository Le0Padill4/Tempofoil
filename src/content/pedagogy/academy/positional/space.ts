import type { Lesson } from "../../../../domain/pedagogy/curriculum.ts";

const space: Lesson = {
  id: "positional-space",
  module: "positional",
  title: {
    en: "Space",
    es: "Espacio",
  },
  objectives: [
    {
      en: "Gain space with pawns, use it, and know how to play when you have less.",
      es: "Ganar espacio con los peones, aprovecharlo y saber jugar cuando tienes menos.",
    },
  ],
  prerequisites: ["positional-piece-activity"],
  concepts: ["space-advantage"],
  difficulty: 3,
  minutes: 14,
  intro: [
    {
      en: "Space is the area behind and in front of your advanced pawns where your pieces can move freely. More space makes it easier to switch from one side to the other.",
      es: "El espacio es la zona alrededor de tus peones avanzados donde tus piezas se mueven con libertad. Con más espacio es más fácil pasar de un flanco al otro.",
    },
    {
      en: "The side with less space usually welcomes trades, because fewer pieces need fewer squares. The side with more space usually avoids them.",
      es: "Quien tiene menos espacio suele agradecer los cambios, porque menos piezas necesitan menos casillas. Quien tiene más suele evitarlos.",
    },
    {
      en: "Advanced pawns also need protection. Too many of them can become targets.",
      es: "Los peones avanzados también necesitan protección. Demasiados pueden convertirse en objetivos.",
    },
  ],
  examples: [
    {
      id: "positional-space/example-1",
      fen: "rnbqkbnr/pp2pppp/2p5/3p4/3PP3/8/PPP2PPP/RNBQKBNR w KQkq - 0 3",
      prompt: {
        en: "In the Advance Caro-Kann, White pushes e5 on move three. Count which squares that pawn takes from Black.",
        es: "En la Caro-Kann del Avance, las blancas juegan e5 en la jugada tres. Mira qué casillas les quita ese peón a las negras.",
      },
      line: ["e5", "Bf5", "Nf3", "e6", "Be2", "Nd7", "O-O", "Ne7"],
      notes: [
        {
          en: "The pawn controls d6 and f6, so a black knight cannot use f6 safely.",
          es: "El peón controla d6 y f6, así que un caballo negro no puede usar f6 con seguridad.",
        },
        {
          en: "Black brings the bishop out before closing its diagonal.",
          es: "Las negras sacan el alfil antes de cerrar su diagonal.",
        },
        {
          en: "White develops behind the pawns.",
          es: "Las blancas se desarrollan detrás de los peones.",
        },
        {
          en: "Black sets a solid wall on light squares.",
          es: "Las negras arman un muro sólido en casillas claras.",
        },
        {
          en: "White has easy squares for every piece.",
          es: "Las blancas tienen casillas cómodas para todas sus piezas.",
        },
        {
          en: "This knight already gets in the way of other pieces.",
          es: "Este caballo ya estorba a otras piezas.",
        },
        {
          en: "White castles without hurry.",
          es: "Las blancas enrocan sin apuro.",
        },
        {
          en: "The other knight has to take a modest square.",
          es: "El otro caballo tiene que conformarse con una casilla modesta.",
        },
      ],
      squares: ["e5", "d6", "f6"],
      explanation: {
        en: "White has more room and Black has a solid position. Black will later attack the chain with …c5 to win space back.",
        es: "Las blancas tienen más espacio y las negras una posición sólida. Más adelante, las negras atacarán la cadena con …c5 para recuperar espacio.",
      },
    },
    {
      id: "positional-space/example-2",
      fen: "r2qkb1r/ppp2ppp/1nn1p3/4Pb2/2PP4/2N1BN2/PP4PP/R2QKB1R b KQkq - 1 9",
      prompt: {
        en: "In the Four Pawns Attack against Alekhine's Defence, White has a lot of space. Black now plays against it.",
        es: "En el Ataque de los Cuatro Peones contra la Alekhine, las blancas tienen mucho espacio. Ahora las negras juegan contra él.",
      },
      line: ["Be7", "Be2", "O-O", "O-O", "f6"],
      notes: [
        {
          en: "Black finishes development first.",
          es: "Las negras completan primero su desarrollo.",
        },
        {
          en: "White does the same.",
          es: "Las blancas hacen lo mismo.",
        },
        {
          en: "The king is safe.",
          es: "El rey está seguro.",
        },
        {
          en: "Both sides are ready.",
          es: "Los dos bandos están listos.",
        },
        {
          en: "The pawn strikes at e5, the front of White's centre.",
          es: "El peón golpea en e5, el frente del centro blanco.",
        },
      ],
      squares: ["c4", "d4", "e5"],
      explanation: {
        en: "The pawns on c4, d4 and e5 take space but need constant care. Space is worth having only if you can support it.",
        es: "Los peones de c4, d4 y e5 ganan espacio, pero piden cuidado constante. El espacio vale solo si puedes sostenerlo.",
      },
    },
  ],
  demonstration: {
    id: "positional-space/demo",
    fen: "r1bq1rk1/pp1n1ppp/4pn2/2p5/1bBP4/2N1PN2/PP3PPP/R1BQ1RK1 w - - 1 9",
    prompt: {
      en: "White wants room for the queen and the bishop on c1. Gain space on both sides of the centre.",
      es: "Las blancas quieren sitio para la dama y el alfil de c1. Gana espacio a los dos lados del centro.",
    },
    line: ["Qe2", "b6", "d5"],
    notes: [
      {
        en: "The queen supports the centre and clears d1 for a rook.",
        es: "La dama apoya el centro y deja d1 libre para una torre.",
      },
      {
        en: "Black prepares to develop the bishop.",
        es: "Las negras preparan el desarrollo del alfil.",
      },
      {
        en: "The pawn advances with support from c4 and c3.",
        es: "El peón avanza con apoyo desde c4 y c3.",
      },
    ],
    squares: ["d5", "c4", "c3"],
    explanation: {
      en: "The advance opens lines and gives White's pieces more room. It works because the bishop on c4 and the knight on c3 watch d5.",
      es: "El avance abre líneas y da más sitio a las piezas blancas. Funciona porque el alfil de c4 y el caballo de c3 vigilan d5.",
    },
  },
  exercises: [
    {
      id: "positional-space/french-push",
      stage: "guided",
      fen: "rnbqkb1r/ppp2ppp/4pn2/3p4/3PP3/2N5/PPP2PPP/R1BQKBNR w KQkq - 2 4",
      prompt: {
        en: "Which pawn move gains space and attacks a piece at the same time?",
        es: "¿Qué jugada de peón gana espacio y ataca una pieza a la vez?",
      },
      idea: {
        en: "Black's knight on f6 can be hit by a centre pawn.",
        es: "Un peón central puede atacar el caballo negro de f6.",
      },
      explanation: {
        en: "The pawn pushes the knight away and takes d6 and f6 from Black. Black will answer with …c5 against the d4 pawn.",
        es: "El peón echa al caballo y les quita d6 y f6 a las negras. Las negras responderán con …c5 contra el peón de d4.",
      },
      solutions: ["e5"],
      unique: false,
    },
    {
      id: "positional-space/cramped-trade",
      stage: "independent",
      fen: "r1bqkb1r/pp2pp1p/2np1np1/8/2PNP3/2N5/PP2BPPP/R1BQK2R b KQkq - 1 7",
      prompt: {
        en: "White's pawns on c4 and e4 cramp Black. Which move eases that by trading a pair of knights?",
        es: "Los peones blancos de c4 y e4 les quitan espacio a las negras. ¿Qué jugada alivia eso cambiando una pareja de caballos?",
      },
      idea: {
        en: "Fewer pieces need fewer squares. See which of your knights already touches an enemy knight.",
        es: "Menos piezas necesitan menos casillas. Mira cuál de tus caballos ya toca a un caballo rival.",
      },
      explanation: {
        en: "After Qxd4 Black has one piece less to place and can attack the queen's diagonal with …Bg7. This is a standard method against the c4 and e4 setup.",
        es: "Tras Qxd4 las negras tienen una pieza menos que ubicar y pueden apuntar a la dama con …Bg7. Es un método habitual contra los peones en c4 y e4.",
      },
      solutions: ["Nxd4"],
      unique: false,
    },
    {
      id: "positional-space/who-avoids",
      stage: "independent",
      fen: "rnbq1rk1/pp3pbp/3p1np1/2pP4/4P3/2N2N2/PP2BPPP/R1BQ1RK1 b - - 5 9",
      prompt: {
        en: "In this Benoni, White's pawns on d5 and e4 control more space. As a general guide, who should avoid piece trades?",
        es: "En esta Benoni, los peones blancos de d5 y e4 controlan más espacio. Como guía general, ¿quién debería evitar los cambios de piezas?",
      },
      idea: {
        en: "Think about whose pieces are short of squares.",
        es: "Piensa a qué piezas les faltan casillas.",
      },
      explanation: {
        en: "Black's pieces compete for few squares, so each trade helps Black. A concrete gain can still justify a trade: this is a guide.",
        es: "Las piezas negras compiten por pocas casillas, así que cada cambio las ayuda. Aun así, una ganancia concreta puede justificar un cambio: es una guía.",
      },
      options: [
        {
          id: "a",
          text: {
            en: "Black, because the side with less space needs every piece",
            es: "Las negras, porque quien tiene menos espacio necesita todas sus piezas",
          },
        },
        {
          id: "b",
          text: {
            en: "White, because trades relieve Black's cramped position",
            es: "Las blancas, porque los cambios alivian la posición apretada de las negras",
          },
        },
        {
          id: "c",
          text: {
            en: "Nobody, because space has no effect on trades",
            es: "Nadie, porque el espacio no influye en los cambios",
          },
        },
      ],
      correct: "b",
    },
    {
      id: "positional-space/space-with-tempo",
      stage: "assessment",
      fen: "r1bqnrk1/ppp2pbp/3p2p1/2nPp3/2P1P3/2N2N2/PPQ1BPPP/R1B2RK1 w - - 0 1",
      prompt: {
        en: "The centre is closed and White already has more room. Which pawn move gains even more with a threat?",
        es: "El centro está cerrado y las blancas ya tienen más espacio. ¿Qué jugada de peón gana todavía más con una amenaza?",
      },
      idea: {
        en: "One black piece stands on a square that a wing pawn can attack.",
        es: "Una pieza negra está en una casilla que un peón del flanco puede atacar.",
      },
      explanation: {
        en: "The pawn attacks the knight on c5, which has to retreat, and prepares a later c5. Slower moves would let Black secure the knight with …a5.",
        es: "El peón ataca el caballo de c5, que tiene que retirarse, y prepara c5 para después. Jugadas más lentas dejarían que las negras aseguren el caballo con …a5.",
      },
      solutions: ["b4"],
    },
    {
      id: "positional-space/kingside-space",
      stage: "transfer",
      fen: "r1bq1rk1/pppnn1bp/3p2p1/3Ppp2/2P1P3/2N1BP2/PP2B1PP/R2QNRK1 b - - 0 11",
      prompt: {
        en: "Now play Black in a King's Indian. Which pawn move takes space in front of White's king and hits a piece?",
        es: "Ahora juega con negras en una India de Rey. ¿Qué jugada de peón gana espacio frente al rey blanco y ataca una pieza?",
      },
      idea: {
        en: "White's bishop on e3 stands close to your most advanced kingside pawn.",
        es: "El alfil blanco de e3 está cerca de tu peón más avanzado del flanco de rey.",
      },
      explanation: {
        en: "The pawn chases the bishop and claims the kingside. It also releases the pressure on e4, so Black must follow up with …g5 and …g4.",
        es: "El peón echa al alfil y reclama el flanco de rey. También quita presión sobre e4, así que las negras deben seguir con …g5 y …g4.",
      },
      solutions: ["f4"],
      unique: false,
    },
  ],
  summary: {
    en: "Take space you can support. With more room keep pieces on, with less room look for trades and pawn breaks.",
    es: "Gana el espacio que puedas sostener. Con más sitio conserva piezas; con menos, busca cambios y rupturas de peones.",
  },
};
export default space;
