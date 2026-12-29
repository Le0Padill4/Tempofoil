import type { Lesson } from "../../../../domain/pedagogy/curriculum.ts";

const coordination: Lesson = {
  id: "positional-coordination",
  module: "positional",
  title: {
    en: "Piece coordination",
    es: "Coordinación de las piezas",
  },
  objectives: [
    {
      en: "Make pieces work on the same target or cover each other's gaps.",
      es: "Hacer que las piezas trabajen sobre el mismo objetivo o se cubran entre sí.",
    },
  ],
  prerequisites: ["positional-piece-activity"],
  concepts: ["piece-coordination"],
  difficulty: 3,
  minutes: 13,
  intro: [
    {
      en: "Pieces are coordinated when they support each other and aim at the same area. One attacker can be stopped easily. Two or three are harder to hold.",
      es: "Las piezas están coordinadas cuando se apoyan y apuntan a la misma zona. A un atacante se lo frena fácil. A dos o tres cuesta más.",
    },
    {
      en: "A battery is two pieces on the same line, such as queen and bishop on a diagonal or two rooks on a file.",
      es: "Una batería son dos piezas en la misma línea, como dama y alfil en una diagonal o dos torres en una columna.",
    },
    {
      en: "Coordination can be broken. One pawn move may cut the line between two pieces.",
      es: "La coordinación se puede romper. Una jugada de peón puede cortar la línea entre dos piezas.",
    },
  ],
  examples: [
    {
      id: "positional-coordination/example-1",
      fen: "rnbq1rk1/pp2bppp/2p2n2/3p2B1/3P4/2NBP3/PPQ2PPP/R3K1NR b KQ - 3 8",
      prompt: {
        en: "White's bishop on d3 and queen on c2 form a battery against h7. The bishop on g5 attacks the knight that guards it.",
        es: "El alfil de d3 y la dama de c2 forman una batería contra h7. El alfil de g5 ataca al caballo que la defiende.",
      },
      line: ["h6", "Bf4", "Re8"],
      notes: [
        {
          en: "Black moves the pawn away from the battery and attacks the bishop.",
          es: "Las negras apartan el peón de la batería y atacan al alfil.",
        },
        {
          en: "The bishop keeps a good diagonal.",
          es: "El alfil conserva una buena diagonal.",
        },
        {
          en: "Black takes the half-open e-file and frees f8.",
          es: "Las negras ocupan la columna e semiabierta y liberan f8.",
        },
      ],
      squares: ["c2", "d3", "h7"],
      explanation: {
        en: "Three white pieces worked together and Black had to react with a pawn move near the king. That is how coordination creates small gains.",
        es: "Tres piezas blancas trabajaron juntas y las negras tuvieron que mover un peón junto a su rey. Así la coordinación crea pequeñas ganancias.",
      },
    },
    {
      id: "positional-coordination/example-2",
      fen: "r1bqkb1r/pppp1ppp/2n2n2/4p3/2B1P3/5N2/PPPP1PPP/RNBQK2R w KQkq - 4 4",
      prompt: {
        en: "In the Two Knights Defence, White can aim the bishop and the knight at f7. Black cuts the line.",
        es: "En la Defensa de los Dos Caballos, las blancas pueden apuntar el alfil y el caballo a f7. Las negras cortan la línea.",
      },
      line: ["Ng5", "d5", "exd5", "Na5"],
      notes: [
        {
          en: "Two pieces now attack f7.",
          es: "Ahora dos piezas atacan f7.",
        },
        {
          en: "The pawn blocks the bishop's diagonal.",
          es: "El peón bloquea la diagonal del alfil.",
        },
        {
          en: "White takes it and the diagonal is closed by White's own pawn.",
          es: "Las blancas lo toman y su propio peón cierra la diagonal.",
        },
        {
          en: "Black attacks the bishop.",
          es: "Las negras atacan al alfil.",
        },
      ],
      squares: ["c4", "g5", "f7"],
      explanation: {
        en: "The two attackers looked strong, but one line was enough to separate them. Before attacking, check whether the opponent can block a line.",
        es: "Los dos atacantes parecían fuertes, pero bastó cortar una línea para separarlos. Antes de atacar, revisa si el rival puede bloquearla.",
      },
    },
  ],
  demonstration: {
    id: "positional-coordination/demo",
    fen: "r4rk1/pp3pp1/4p2p/3p4/3P4/2R1P3/PP3PPP/2R3K1 w - - 0 1",
    prompt: {
      en: "White's rooks are doubled on the open c-file. Use the support of the second rook.",
      es: "Las torres blancas están dobladas en la columna c abierta. Usa el apoyo de la segunda torre.",
    },
    line: ["Rc7", "Rfb8", "Kf1"],
    notes: [
      {
        en: "The front rook enters. The rook on c1 protects it, so Black cannot trade it for free.",
        es: "La torre de adelante entra. La de c1 la protege, así que las negras no pueden echarla gratis.",
      },
      {
        en: "Black defends b7.",
        es: "Las negras defienden b7.",
      },
      {
        en: "White brings the king before the next step.",
        es: "Las blancas acercan el rey antes del próximo paso.",
      },
    ],
    squares: ["c7", "c1", "b7"],
    explanation: {
      en: "One rook on c7 could be challenged. Two rooks on the file hold the entry square together.",
      es: "Una sola torre en c7 se podría disputar. Dos torres en la columna sostienen juntas la casilla de entrada.",
    },
  },
  exercises: [
    {
      id: "positional-coordination/common-target",
      stage: "guided",
      fen: "r1bqkb1r/pppp1ppp/2n2n2/4p1N1/2B1P3/8/PPPP1PPP/RNBQK2R b KQkq - 5 4",
      prompt: {
        en: "Mark every black unit that a white piece attacks right now.",
        es: "Marca todas las unidades negras que una pieza blanca ataca en este momento.",
      },
      idea: {
        en: "Only two white pieces have left home. Follow the lines of each one.",
        es: "Solo dos piezas blancas salieron de casa. Sigue las líneas de cada una.",
      },
      explanation: {
        en: "The knight on g5 attacks f7 and h7, and the bishop on c4 also attacks f7. The shared target f7 is the one that matters.",
        es: "El caballo de g5 ataca f7 y h7, y el alfil de c4 también ataca f7. El objetivo compartido, f7, es el que importa.",
      },
      squares: ["f7", "h7"],
      rule: {
        type: "targets",
        by: "w",
      },
    },
    {
      id: "positional-coordination/join-diagonal",
      stage: "independent",
      fen: "r1bqkb1r/p2n1ppp/2p1pn2/1p6/3P4/2NBPN2/PP3PPP/R1BQK2R b KQkq - 1 8",
      prompt: {
        en: "In this Meran, Black's knights protect each other. Which bishop move adds a piece that aims at e4?",
        es: "En esta Merano, los caballos negros se protegen entre sí. ¿Qué jugada de alfil suma una pieza que apunta a e4?",
      },
      idea: {
        en: "The b-pawn has moved, so a new square is free behind it.",
        es: "El peón b se movió, así que hay una casilla libre detrás de él.",
      },
      explanation: {
        en: "The c6 pawn still covers the diagonal, but after …c5 the bishop will join the f6 knight against e4. The pieces prepare the break together.",
        es: "El peón de c6 todavía tapa la diagonal, pero tras …c5 el alfil se unirá al caballo de f6 contra e4. Las piezas preparan juntas la ruptura.",
      },
      solutions: ["Bb7"],
      unique: false,
    },
    {
      id: "positional-coordination/support-e4",
      stage: "independent",
      fen: "r1b2rk1/ppq2ppp/2n1pn2/2bp4/4P3/2PB1N2/PP1N1PPP/R1BQ1RK1 w - - 1 10",
      prompt: {
        en: "In the Colle, White wants to push the e-pawn further. Which queen move supports it and lets the rooks connect later?",
        es: "En la Colle, las blancas quieren avanzar más el peón e. ¿Qué jugada de dama lo apoya y permite conectar las torres más adelante?",
      },
      idea: {
        en: "Place the queen behind the pawn she should help.",
        es: "Coloca la dama detrás del peón que debe ayudar.",
      },
      explanation: {
        en: "The queen stands behind the e-pawn, together with the bishop on d3 and the knights. All of them now support e5.",
        es: "La dama queda detrás del peón e, junto al alfil de d3 y los caballos. Todos apoyan ahora el avance e5.",
      },
      solutions: ["Qe2"],
      unique: false,
    },
    {
      id: "positional-coordination/pressure-map",
      stage: "assessment",
      fen: "r3kb1r/pp3ppp/2n1pn2/q7/3P2b1/2N2N2/PP2BPPP/R1BQ1RK1 w kq - 4 10",
      prompt: {
        en: "Mark every white unit that Black attacks right now, whether or not it is defended.",
        es: "Marca todas las unidades blancas que las negras atacan ahora, estén defendidas o no.",
      },
      idea: {
        en: "Check the queen, the bishop on g4 and the two knights one by one.",
        es: "Revisa una por una la dama, el alfil de g4 y los dos caballos.",
      },
      explanation: {
        en: "The queen on a5 hits a2 and c3, the bishop on g4 hits f3 and the knight on c6 hits d4. The bishop's attack on f3 also weakens the defence of d4: that is coordination.",
        es: "La dama de a5 ataca a2 y c3, el alfil de g4 ataca f3 y el caballo de c6 ataca d4. El ataque del alfil a f3 también debilita la defensa de d4: eso es coordinación.",
      },
      squares: ["d4", "c3", "f3", "a2"],
      rule: {
        type: "targets",
        by: "b",
      },
    },
    {
      id: "positional-coordination/mate-team",
      stage: "transfer",
      fen: "2r4k/R7/5N2/6p1/8/8/5PPP/6K1 w - - 0 1",
      prompt: {
        en: "A rook and a knight can trap a king in the corner. Which move gives mate?",
        es: "Una torre y un caballo pueden atrapar a un rey en la esquina. ¿Qué jugada da mate?",
      },
      idea: {
        en: "The knight guards the escape square and can also protect the rook.",
        es: "El caballo vigila la casilla de escape y también puede proteger a la torre.",
      },
      explanation: {
        en: "The knight on f6 protects the rook on h7 and covers g8, and the rook covers g7. Neither piece could give this mate alone.",
        es: "El caballo de f6 protege la torre de h7 y cubre g8, y la torre cubre g7. Ninguna de las dos piezas podría dar este mate sola.",
      },
      solutions: ["Rh7#"],
    },
  ],
  summary: {
    en: "Point several pieces at one target and check that no pawn can cut their lines.",
    es: "Apunta varias piezas a un objetivo y revisa que ningún peón pueda cortar sus líneas.",
  },
};
export default coordination;
