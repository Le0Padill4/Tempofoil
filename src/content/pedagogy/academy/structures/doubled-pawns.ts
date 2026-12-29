import type { Lesson } from "../../../../domain/pedagogy/curriculum.ts";

const doubledPawns: Lesson = {
  id: "structures-doubled-pawns",
  module: "structures",
  title: {
    en: "Doubled pawns",
    es: "Peones doblados",
  },
  objectives: [
    {
      en: "Weigh what doubled pawns cost and what they give.",
      es: "Pesar lo que cuestan y lo que dan los peones doblados.",
    },
  ],
  prerequisites: ["fundamentals-opening-principles"],
  concepts: ["doubled-pawns", "semi-open-files"],
  difficulty: 3,
  minutes: 15,
  intro: [
    {
      en: "Doubled pawns are two pawns of one colour on the same file. They cannot protect each other, and a group that contains them may fail to create a passed pawn.",
      es: "Los peones doblados son dos peones del mismo color en una columna. No pueden protegerse entre sí, y un grupo que los incluye puede no lograr un peón pasado.",
    },
    {
      en: "They also bring something: a half-open file, extra control of central squares and often the bishop pair.",
      es: "También aportan algo: una columna semiabierta, más control de casillas centrales y muchas veces la pareja de alfiles.",
    },
    {
      en: "They appear in the Exchange Ruy Lopez, the Nimzo-Indian and some Caro-Kann lines. The usual plans are to attack them with pieces or to use the lines they opened.",
      es: "Aparecen en la Española del Cambio, la Nimzoindia y algunas líneas de la Caro-Kann. Los planes habituales son atacarlos con piezas o usar las líneas que abrieron.",
    },
  ],
  examples: [
    {
      id: "structures-doubled-pawns/example-1",
      fen: "r1bqkbnr/1ppp1ppp/p1n5/1B2p3/4P3/5N2/PPPP1PPP/RNBQK2R w KQkq - 0 4",
      prompt: {
        en: "The Exchange Ruy Lopez begins 1.e4 e5 2.Nf3 Nc6 3.Bb5 a6 4.Bxc6. White doubles Black's c-pawns.",
        es: "La Española del Cambio empieza con 1.e4 e5 2.Nf3 Nc6 3.Bb5 a6 4.Bxc6. Las blancas doblan los peones c negros.",
      },
      line: ["Bxc6", "dxc6", "O-O", "f6", "d4", "exd4", "Nxd4"],
      notes: [
        {
          en: "White gives the bishop for the knight.",
          es: "Las blancas dan el alfil por el caballo.",
        },
        {
          en: "Taking with the d-pawn opens lines for the queen and the c8 bishop.",
          es: "Tomar con el peón d abre líneas para la dama y el alfil de c8.",
        },
        {
          en: "White castles and now attacks e5.",
          es: "Las blancas enrocan y ahora atacan e5.",
        },
        {
          en: "Black protects the pawn.",
          es: "Las negras protegen el peón.",
        },
        {
          en: "White opens the centre.",
          es: "Las blancas abren el centro.",
        },
        {
          en: "Black takes.",
          es: "Las negras toman.",
        },
        {
          en: "White has four kingside pawns against three.",
          es: "Las blancas tienen cuatro peones contra tres en el flanco de rey.",
        },
      ],
      squares: ["c6", "c7", "e4"],
      explanation: {
        en: "White's plan is to trade pieces and use the healthy kingside majority. Black's plan is to use the two bishops and avoid a bare pawn ending.",
        es: "El plan blanco es cambiar piezas y usar su mayoría sana del flanco de rey. El negro es usar los dos alfiles y evitar un final de peones puro.",
      },
    },
    {
      id: "structures-doubled-pawns/example-2",
      fen: "rnbqk2r/pppp1ppp/4pn2/8/1bPP4/2N5/PP2PPPP/R1BQKBNR w KQkq - 2 4",
      prompt: {
        en: "In the Nimzo-Indian, 1.d4 Nf6 2.c4 e6 3.Nc3 Bb4, White can allow doubled pawns on purpose with 4.a3.",
        es: "En la Nimzoindia, 1.d4 Nf6 2.c4 e6 3.Nc3 Bb4, las blancas pueden permitir peones doblados a propósito con 4.a3.",
      },
      line: ["a3", "Bxc3+", "bxc3", "c5", "e3", "Nc6", "Bd3", "O-O", "Ne2", "b6"],
      notes: [
        {
          en: "White asks for the trade.",
          es: "Las blancas piden el cambio.",
        },
        {
          en: "Black doubles the pawns.",
          es: "Las negras doblan los peones.",
        },
        {
          en: "White gets a wide centre and the b-file.",
          es: "Las blancas obtienen un centro amplio y la columna b.",
        },
        {
          en: "Black stops c5, so the c4 pawn cannot move.",
          es: "Las negras impiden c5, así que el peón de c4 no puede moverse.",
        },
        {
          en: "White supports d4.",
          es: "Las blancas apoyan d4.",
        },
        {
          en: "Black presses d4.",
          es: "Las negras presionan d4.",
        },
        {
          en: "The bishop aims at the king and guards c4.",
          es: "El alfil apunta al rey y defiende c4.",
        },
        {
          en: "Black castles.",
          es: "Las negras enrocan.",
        },
        {
          en: "White keeps the f-pawn free.",
          es: "Las blancas dejan libre el peón f.",
        },
        {
          en: "Black prepares …Ba6 against c4.",
          es: "Las negras preparan …Ba6 contra c4.",
        },
      ],
      squares: ["c4", "c3", "d4"],
      explanation: {
        en: "White will push in the centre and on the kingside. Black will attack c4 with …Ba6 and …Na5. Both plans are real, so doubled pawns are not simply bad.",
        es: "Las blancas avanzarán en el centro y en el flanco de rey. Las negras atacarán c4 con …Ba6 y …Na5. Los dos planes son reales, así que los peones doblados no son malos sin más.",
      },
    },
  ],
  demonstration: {
    id: "structures-doubled-pawns/demo",
    fen: "rnbqkb1r/pp3ppp/2p2p2/8/3P4/8/PPP2PPP/R1BQKBNR w KQkq - 0 6",
    prompt: {
      en: "In this Caro-Kann Black accepts doubled f-pawns. White has four queenside pawns against three. Prepare to use them.",
      es: "En esta Caro-Kann las negras aceptan peones f doblados. Las blancas tienen cuatro peones contra tres en el flanco de dama. Prepárate para usarlos.",
    },
    line: ["c3", "Bd6", "Bd3", "O-O", "Ne2"],
    notes: [
      {
        en: "White makes the d-pawn solid.",
        es: "Las blancas aseguran el peón d.",
      },
      {
        en: "Black develops actively.",
        es: "Las negras se desarrollan con actividad.",
      },
      {
        en: "The bishop looks at h7.",
        es: "El alfil mira h7.",
      },
      {
        en: "Black castles behind an extra f-pawn.",
        es: "Las negras enrocan detrás de un peón f extra.",
      },
      {
        en: "From e2 the knight blocks the e-file and can support c4 later.",
        es: "Desde e2 el caballo tapa la columna e y puede apoyar c4 más adelante.",
      },
    ],
    squares: ["f6", "f7", "d4"],
    explanation: {
      en: "Black's doubled pawns shelter the king and open the e-file. In an endgame, however, White's majority can make a passed pawn more easily.",
      es: "Los peones doblados negros protegen al rey y abren la columna e. En un final, en cambio, la mayoría blanca puede crear un pasado con más facilidad.",
    },
  },
  exercises: [
    {
      id: "structures-doubled-pawns/what-opened",
      stage: "guided",
      fen: "rnbqkb1r/ppp2ppp/3p4/8/8/2P2N2/PPP2PPP/R1BQKB1R b KQkq - 0 6",
      prompt: {
        en: "In this Petroff White has doubled c-pawns. Which file did the recapture open for White's queen?",
        es: "En esta Petroff las blancas tienen peones c doblados. ¿Qué columna abrió la captura para la dama blanca?",
      },
      idea: {
        en: "Look at the file the capturing pawn left.",
        es: "Mira la columna que dejó el peón que capturó.",
      },
      explanation: {
        en: "The d-pawn captured towards c3, so White has the half-open d-file and the bishop on c1 can move at once. White may castle long and play actively.",
        es: "El peón d capturó hacia c3, así que las blancas tienen la columna d semiabierta y el alfil de c1 puede salir enseguida. Las blancas pueden enrocar largo y jugar activas.",
      },
      options: [
        {
          id: "a",
          text: {
            en: "The b-file",
            es: "La columna b",
          },
        },
        {
          id: "b",
          text: {
            en: "The d-file",
            es: "La columna d",
          },
        },
        {
          id: "c",
          text: {
            en: "The f-file",
            es: "La columna f",
          },
        },
      ],
      correct: "b",
    },
    {
      id: "structures-doubled-pawns/press-c4",
      stage: "independent",
      fen: "r1bqnrk1/p2p1ppp/1pn1p3/2p5/2PPP3/P1PB4/4NPPP/R1BQ1RK1 b - - 2 10",
      prompt: {
        en: "White's front c-pawn cannot be protected by another pawn. Which black moves attack it?",
        es: "El peón c blanco de adelante no puede ser defendido por otro peón. ¿Qué jugadas negras lo atacan?",
      },
      idea: {
        en: "One minor piece can use the diagonal and another can jump to the edge.",
        es: "Una pieza menor puede usar la diagonal y otra puede saltar al borde.",
      },
      explanation: {
        en: "The bishop and the knight will both attack c4. White defends with pieces, which keeps them away from the kingside attack.",
        es: "El alfil y el caballo atacarán c4 a la vez. Las blancas lo defienden con piezas, y eso las aleja del ataque en el flanco de rey.",
      },
      solutions: ["Na5", "Ba6"],
      unique: false,
    },
    {
      id: "structures-doubled-pawns/choose-capture",
      stage: "independent",
      fen: "rnbqkb1r/ppp2ppp/3p4/8/8/2n2N2/PPPP1PPP/R1BQKB1R w KQkq - 0 6",
      prompt: {
        en: "You will have doubled c-pawns either way. Which recapture gives your pieces the fastest development?",
        es: "Tendrás peones c doblados de cualquier modo. ¿Qué captura les da a tus piezas el desarrollo más rápido?",
      },
      idea: {
        en: "Ask which pawn is blocking your queen and a bishop.",
        es: "Pregúntate qué peón está bloqueando a tu dama y a un alfil.",
      },
      explanation: {
        en: "The bishop on c1 and the queen get open lines at once. Taking towards the centre with bxc3 is also playable and keeps a wider centre, but it develops more slowly.",
        es: "El alfil de c1 y la dama reciben líneas abiertas enseguida. Tomar hacia el centro con bxc3 también es válido y conserva un centro más amplio, pero desarrolla más lento.",
      },
      solutions: ["dxc3"],
      unique: false,
    },
    {
      id: "structures-doubled-pawns/pawn-ending",
      stage: "assessment",
      fen: "4k3/1pp2ppp/p1p5/8/4P3/8/PPP2PPP/4K3 w - - 0 1",
      prompt: {
        en: "This is the pawn ending of the Exchange Ruy Lopez with every piece gone. Who is better?",
        es: "Este es el final de peones de la Española del Cambio, sin ninguna pieza. ¿Quién está mejor?",
      },
      idea: {
        en: "Count the pawns on each side of the board. Can each majority create a passed pawn?",
        es: "Cuenta los peones en cada flanco. ¿Puede cada mayoría crear un peón pasado?",
      },
      explanation: {
        en: "White can make a passed pawn on the e-file. Black's four queenside pawns include a doubled pair, so White's three can hold them. This is why Black keeps pieces on in that opening.",
        es: "Las blancas pueden crear un pasado en la columna e. Los cuatro peones negros del flanco de dama incluyen un par doblado, así que los tres blancos pueden frenarlos. Por eso las negras conservan piezas en esa apertura.",
      },
      options: [
        {
          id: "a",
          text: {
            en: "White, because four healthy pawns face three on the kingside",
            es: "Las blancas, porque cuatro peones sanos enfrentan a tres en el flanco de rey",
          },
        },
        {
          id: "b",
          text: {
            en: "Black, because four queenside pawns face three",
            es: "Las negras, porque cuatro peones enfrentan a tres en el flanco de dama",
          },
        },
        {
          id: "c",
          text: {
            en: "Nobody, because each side has seven pawns",
            es: "Nadie, porque cada bando tiene siete peones",
          },
        },
      ],
      correct: "a",
      rule: {
        type: "verdict",
        expect: "white-better",
      },
    },
    {
      id: "structures-doubled-pawns/winawer",
      stage: "transfer",
      fen: "rnbqk2r/pp2nppp/4p3/2ppP3/3P4/P1P5/2P2PPP/R1BQKBNR w KQkq - 1 7",
      prompt: {
        en: "In the Winawer French White has doubled c-pawns. What did White get in return?",
        es: "En la Francesa Winawer las blancas tienen peones c doblados. ¿Qué obtuvieron a cambio?",
      },
      idea: {
        en: "Ask which black piece disappeared and which squares it used to guard.",
        es: "Pregúntate qué pieza negra desapareció y qué casillas defendía.",
      },
      explanation: {
        en: "Black gave the dark-squared bishop, so squares such as g7 and d6 are harder to guard. White often plays Qg4. Black plays against c3, d4 and the closed centre.",
        es: "Las negras entregaron su alfil de casillas oscuras, así que casillas como g7 y d6 son más difíciles de defender. Las blancas suelen jugar Qg4. Las negras juegan contra c3, d4 y el centro cerrado.",
      },
      options: [
        {
          id: "a",
          text: {
            en: "A safer king than Black's",
            es: "Un rey más seguro que el negro",
          },
        },
        {
          id: "b",
          text: {
            en: "An extra pawn",
            es: "Un peón de más",
          },
        },
        {
          id: "c",
          text: {
            en: "The dark-squared bishop with no black rival",
            es: "El alfil de casillas oscuras sin rival negro",
          },
        },
      ],
      correct: "c",
    },
  ],
  summary: {
    en: "Doubled pawns are a trade: check whether they can be attacked and what lines or pieces their owner received.",
    es: "Los peones doblados son un intercambio: revisa si se pueden atacar y qué líneas o piezas recibió su dueño.",
  },
};
export default doubledPawns;
