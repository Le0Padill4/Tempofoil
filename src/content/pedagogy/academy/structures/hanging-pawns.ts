import type { Lesson } from "../../../../domain/pedagogy/curriculum.ts";

const hangingPawns: Lesson = {
  id: "structures-hanging-pawns",
  module: "structures",
  title: {
    en: "Hanging pawns",
    es: "Peones colgantes",
  },
  objectives: [
    {
      en: "Use the strength of the c- and d-pawns, or force them to advance and block them.",
      es: "Usar la fuerza de los peones c y d, o forzarlos a avanzar y bloquearlos.",
    },
  ],
  prerequisites: ["structures-isolated-queen-pawn"],
  concepts: ["hanging-pawns", "pawn-breaks"],
  difficulty: 4,
  minutes: 16,
  intro: [
    {
      en: "Hanging pawns are two pawns side by side on the c- and d-files, with no friendly pawns on the b- and e-files. The enemy has half-open files against them.",
      es: "Los peones colgantes son dos peones juntos en las columnas c y d, sin peones propios en las columnas b y e. El rival tiene columnas semiabiertas contra ellos.",
    },
    {
      en: "Side by side they control many central squares and threaten to advance. Once one moves, the other can become weak and the square in front of it can be blocked.",
      es: "Uno al lado del otro controlan muchas casillas centrales y amenazan avanzar. Cuando uno se mueve, el otro puede quedar débil y la casilla de delante puede bloquearse.",
    },
    {
      en: "They arise from the Queen's Indian and from the Tartakower line of the Queen's Gambit Declined.",
      es: "Nacen de la India de Dama y de la línea Tartakower del Gambito de Dama Rehusado.",
    },
  ],
  examples: [
    {
      id: "structures-hanging-pawns/example-1",
      fen: "rn1qk2r/pbp1bppp/1p2pn2/3p4/2PP4/3BPN2/PP3PPP/RNBQ1RK1 w kq - 2 7",
      prompt: {
        en: "This Queen's Indian began 1.d4 Nf6 2.c4 e6 3.Nf3 b6 4.e3. Two trades will give White hanging pawns.",
        es: "Esta India de Dama empezó con 1.d4 Nf6 2.c4 e6 3.Nf3 b6 4.e3. Dos cambios les darán a las blancas peones colgantes.",
      },
      line: ["Nc3", "O-O", "b3", "c5", "Bb2", "cxd4", "exd4", "dxc4", "bxc4"],
      notes: [
        {
          en: "White develops.",
          es: "Las blancas se desarrollan.",
        },
        {
          en: "Black castles.",
          es: "Las negras enrocan.",
        },
        {
          en: "White supports c4.",
          es: "Las blancas apoyan c4.",
        },
        {
          en: "Black attacks the centre.",
          es: "Las negras atacan el centro.",
        },
        {
          en: "The bishop stands behind d4.",
          es: "El alfil queda detrás de d4.",
        },
        {
          en: "The first trade removes White's e-pawn from its file.",
          es: "El primer cambio saca al peón e blanco de su columna.",
        },
        {
          en: "White keeps space.",
          es: "Las blancas conservan espacio.",
        },
        {
          en: "The second trade.",
          es: "El segundo cambio.",
        },
        {
          en: "Now c4 and d4 stand alone.",
          es: "Ahora c4 y d4 quedan solos.",
        },
      ],
      squares: ["c4", "d4"],
      explanation: {
        en: "White's plan is to keep both pawns side by side, place rooks behind them and prepare d5. Black attacks them along the c- and d-files and tries to make one of them move at a bad moment.",
        es: "El plan blanco es mantener los dos peones juntos, poner torres detrás y preparar d5. Las negras los atacan por las columnas c y d e intentan que uno avance en mal momento.",
      },
    },
    {
      id: "structures-hanging-pawns/example-2",
      fen: "rnr3k1/p3qpp1/1p2b2p/2pp4/3P4/Q3PN2/PP3PPP/2R1KB1R w K - 2 14",
      prompt: {
        en: "In the Tartakower line, 1.d4 d5 2.c4 e6 3.Nc3 Nf6 4.Bg5 Be7 5.e3 O-O 6.Nf3 h6 7.Bh4 b6, Black is the one who gets them.",
        es: "En la línea Tartakower, 1.d4 d5 2.c4 e6 3.Nc3 Nf6 4.Bg5 Be7 5.e3 O-O 6.Nf3 h6 7.Bh4 b6, son las negras quienes los reciben.",
      },
      line: ["Bb5", "a6", "dxc5", "bxc5", "O-O"],
      notes: [
        {
          en: "White develops with a small threat to provoke …a6.",
          es: "Las blancas se desarrollan y provocan …a6.",
        },
        {
          en: "Black asks the bishop where it is going.",
          es: "Las negras le preguntan al alfil adónde va.",
        },
        {
          en: "White creates the hanging pawns.",
          es: "Las blancas crean los peones colgantes.",
        },
        {
          en: "Black keeps the pair together.",
          es: "Las negras mantienen la pareja unida.",
        },
        {
          en: "White castles and will press c5 and d5.",
          es: "Las blancas enrocan y presionarán c5 y d5.",
        },
      ],
      squares: ["c5", "d5", "c1"],
      explanation: {
        en: "The queen on a3 and the rook on c1 already look at c5. Black defends with pieces and hopes for …d4 or …c4 at the right time.",
        es: "La dama de a3 y la torre de c1 ya miran c5. Las negras defienden con piezas y esperan jugar …d4 o …c4 en el momento justo.",
      },
    },
  ],
  demonstration: {
    id: "structures-hanging-pawns/demo",
    fen: "r2q1rk1/pb1nbppp/1p2pn2/8/2PP4/2NB1N2/PB3PPP/R2Q1RK1 w - - 1 12",
    prompt: {
      en: "White's pawns are side by side. See what the d-pawn advance does.",
      es: "Los peones blancos están uno al lado del otro. Mira qué hace el avance del peón d.",
    },
    line: ["d5", "exd5", "cxd5", "Nc5"],
    notes: [
      {
        en: "The pawn opens the long diagonal for the b2 bishop.",
        es: "El peón abre la diagonal larga para el alfil de b2.",
      },
      {
        en: "Black accepts the trade.",
        es: "Las negras aceptan el cambio.",
      },
      {
        en: "White now has a passed d-pawn.",
        es: "Las blancas tienen ahora un peón d pasado.",
      },
      {
        en: "The knight attacks d3 and watches the pawn's supporters.",
        es: "El caballo ataca d3 y vigila a los defensores del peón.",
      },
    ],
    squares: ["d5", "b2"],
    explanation: {
      en: "The hanging pawns became one passed pawn. It is strong if pieces support it and weak if Black blocks it on d6 and wins it. The timing decides.",
      es: "Los peones colgantes se convirtieron en un pasado. Es fuerte si las piezas lo apoyan y débil si las negras lo bloquean en d6 y lo ganan. El momento decide.",
    },
  },
  exercises: [
    {
      id: "structures-hanging-pawns/spot-them",
      stage: "guided",
      fen: "r1r3k1/3nqpp1/4b2p/p1pp4/8/Q3PN2/PP2BPPP/2R2RK1 w - - 0 17",
      prompt: {
        en: "Which two pawns are the hanging pawns here?",
        es: "¿Cuáles son aquí los dos peones colgantes?",
      },
      idea: {
        en: "They stand side by side and their neighbour files have no friendly pawns.",
        es: "Están uno al lado del otro y sus columnas vecinas no tienen peones propios.",
      },
      explanation: {
        en: "Black has no pawn on the b- or e-file, so c5 and d5 can only be defended by pieces. Together they control b4, c4, d4 and e4.",
        es: "Las negras no tienen peones en las columnas b ni e, así que solo las piezas pueden defender c5 y d5. Juntos controlan b4, c4, d4 y e4.",
      },
      options: [
        {
          id: "a",
          text: {
            en: "a5 and c5",
            es: "a5 y c5",
          },
        },
        {
          id: "b",
          text: {
            en: "c5 and d5",
            es: "c5 y d5",
          },
        },
        {
          id: "c",
          text: {
            en: "f7 and g7",
            es: "f7 y g7",
          },
        },
      ],
      correct: "b",
    },
    {
      id: "structures-hanging-pawns/support-pair",
      stage: "independent",
      fen: "1nr3k1/r3qpp1/p3b2p/2pp4/8/Q3PN2/PP2BPPP/2R2RK1 b - - 3 17",
      prompt: {
        en: "Play Black. Your last minor piece on the back rank can support the c-pawn. Which move does it?",
        es: "Juega con negras. Tu última pieza menor en la primera línea puede apoyar el peón c. ¿Qué jugada lo hace?",
      },
      idea: {
        en: "Develop it to a square that touches the attacked pawn and leaves both pawns free.",
        es: "Desarróllala a una casilla que toque el peón atacado y deje libres a los dos peones.",
      },
      explanation: {
        en: "The knight protects c5 and connects the pieces. Hanging pawns need piece support before they advance.",
        es: "El caballo protege c5 y conecta las piezas. Los peones colgantes necesitan apoyo de piezas antes de avanzar.",
      },
      solutions: ["Nd7"],
      unique: false,
    },
    {
      id: "structures-hanging-pawns/white-pressure",
      stage: "independent",
      fen: "2r3k1/r2nqpp1/p3b2p/2pp4/8/Q3PN2/PP2BPPP/2R2RK1 w - - 4 18",
      prompt: {
        en: "Black's c-pawn is pinned to the queen on e7. Which knight move uses that and heads for the centre?",
        es: "El peón c negro está clavado contra la dama de e7. ¿Qué jugada de caballo lo aprovecha y va al centro?",
      },
      idea: {
        en: "The square is normally guarded by the c-pawn. Follow the line from your queen on a3.",
        es: "Normalmente el peón c defiende esa casilla. Sigue la línea de tu dama desde a3.",
      },
      explanation: {
        en: "If …cxd4, then Qxe7 wins the queen. The knight also attacks the bishop on e6, and trading it would weaken d5.",
        es: "Si …cxd4, entonces Qxe7 gana la dama. El caballo también ataca el alfil de e6, y cambiarlo debilitaría d5.",
      },
      solutions: ["Nd4"],
      unique: false,
    },
    {
      id: "structures-hanging-pawns/force-them",
      stage: "assessment",
      fen: "2r2qk1/r2n2p1/p3p2p/2pp4/8/Q3P3/PP2BPPP/2R2RK1 w - - 0 20",
      prompt: {
        en: "Black's pawns are now c5, d5 and e6. Which pawn move strikes the centre and forces a decision?",
        es: "Los peones negros están ahora en c5, d5 y e6. ¿Qué jugada de peón golpea el centro y obliga a decidir?",
      },
      idea: {
        en: "Attack the d-pawn from the side, so that it must take, advance or be taken.",
        es: "Ataca el peón d de costado, para que tenga que tomar, avanzar o ser capturado.",
      },
      explanation: {
        en: "If Black takes, the pawns are split. If Black plays …d4, the pair loses its flexibility and White gets the light squares, such as c4 for the bishop. This plan comes from a famous world championship game.",
        es: "Si las negras toman, los peones quedan separados. Si juegan …d4, la pareja pierde flexibilidad y las blancas obtienen casillas claras, como c4 para el alfil. Este plan viene de una famosa partida de campeonato mundial.",
      },
      solutions: ["e4"],
      unique: false,
    },
    {
      id: "structures-hanging-pawns/advance-cost",
      stage: "transfer",
      fen: "3r2k1/p4ppp/8/2p5/2Pp4/1P1N4/P4PPP/4R1K1 b - - 0 1",
      prompt: {
        en: "One hanging pawn has already moved to d4. What did White gain from that?",
        es: "Uno de los peones colgantes ya avanzó a d4. ¿Qué ganaron las blancas con eso?",
      },
      idea: {
        en: "Look at the pawn that stayed behind and at the piece in front of the other one.",
        es: "Mira el peón que quedó atrás y la pieza que está delante del otro.",
      },
      explanation: {
        en: "The knight on d3 stops the passed pawn and attacks c5, which cannot move. The d4 pawn is protected and can still be useful to Black, so both sides have trumps.",
        es: "El caballo de d3 frena el peón pasado y ataca c5, que no puede moverse. El peón de d4 está protegido y puede servir a las negras, así que los dos bandos tienen cartas.",
      },
      options: [
        {
          id: "a",
          text: {
            en: "A blockade on d3 and a fixed target on c5",
            es: "Un bloqueo en d3 y un objetivo fijo en c5",
          },
        },
        {
          id: "b",
          text: {
            en: "Nothing, because Black's pawn is now passed and must win",
            es: "Nada, porque el peón negro ahora es pasado y debe ganar",
          },
        },
        {
          id: "c",
          text: {
            en: "Control of d4 with a pawn",
            es: "El control de d4 con un peón",
          },
        },
      ],
      correct: "a",
    },
  ],
  summary: {
    en: "Side by side they are strong. Attack them with pieces until one must move, then block and win the square.",
    es: "Uno al lado del otro son fuertes. Atácalos con piezas hasta que uno deba avanzar; luego bloquea y toma la casilla.",
  },
};
export default hangingPawns;
