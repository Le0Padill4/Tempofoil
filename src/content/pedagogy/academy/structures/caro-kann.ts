import type { Lesson } from "../../../../domain/pedagogy/curriculum.ts";

const caroKann: Lesson = {
  id: "structures-caro-kann",
  module: "structures",
  title: {
    en: "Caro-Kann structures",
    es: "Estructuras de la Caro-Kann",
  },
  objectives: [
    {
      en: "Handle the three main Caro-Kann structures with the …c5 break in mind.",
      es: "Manejar las tres estructuras principales de la Caro-Kann con la ruptura …c5 en mente.",
    },
  ],
  prerequisites: ["structures-pawn-chains"],
  concepts: ["caro-kann-structures", "pawn-breaks"],
  difficulty: 3,
  minutes: 16,
  intro: [
    {
      en: "The Caro-Kann starts 1.e4 c6 2.d4 d5. Its idea is to support d5 without locking in the c8 bishop.",
      es: "La Caro-Kann empieza con 1.e4 c6 2.d4 d5. Su idea es apoyar d5 sin encerrar el alfil de c8.",
    },
    {
      en: "If Black trades on e4, White has a d-pawn against Black's pawns on c6 and e6. If White plays e5, a chain appears. If White takes on d5, the c-file and the e-file become half-open.",
      es: "Si las negras cambian en e4, las blancas tienen un peón d frente a los negros de c6 y e6. Si las blancas juegan e5, aparece una cadena. Si toman en d5, las columnas c y e quedan semiabiertas.",
    },
    {
      en: "In the first two cases Black's main break is …c5. It costs an extra move, because the pawn already stopped on c6, so it needs good timing.",
      es: "En los dos primeros casos la ruptura principal de las negras es …c5. Cuesta una jugada extra, porque el peón ya se detuvo en c6, así que pide un buen momento.",
    },
  ],
  examples: [
    {
      id: "structures-caro-kann/example-1",
      fen: "rnbqkbnr/pp2pppp/2p5/3p4/3PP3/8/PPP2PPP/RNBQKBNR w KQkq - 0 3",
      prompt: {
        en: "The Classical line goes 3.Nc3 dxe4 4.Nxe4 Bf5. Black's bishop gets out first.",
        es: "La línea Clásica sigue 3.Nc3 dxe4 4.Nxe4 Bf5. El alfil negro sale primero.",
      },
      line: ["Nc3", "dxe4", "Nxe4", "Bf5", "Ng3", "Bg6", "h4", "h6", "Nf3", "Nd7"],
      notes: [
        {
          en: "White defends e4.",
          es: "Las blancas defienden e4.",
        },
        {
          en: "Black trades the d-pawn for the e-pawn.",
          es: "Las negras cambian el peón d por el peón e.",
        },
        {
          en: "White centralises.",
          es: "Las blancas centralizan.",
        },
        {
          en: "The bishop develops with tempo.",
          es: "El alfil se desarrolla ganando tiempo.",
        },
        {
          en: "White gains the time back.",
          es: "Las blancas recuperan el tiempo.",
        },
        {
          en: "The bishop stays on a good diagonal.",
          es: "El alfil sigue en una buena diagonal.",
        },
        {
          en: "White gains kingside space and threatens h5.",
          es: "Las blancas ganan espacio en el flanco de rey y amenazan h5.",
        },
        {
          en: "Black makes a home on h7.",
          es: "Las negras preparan un refugio en h7.",
        },
        {
          en: "White wants Ne5.",
          es: "Las blancas quieren Ne5.",
        },
        {
          en: "Black controls e5.",
          es: "Las negras controlan e5.",
        },
      ],
      squares: ["d4", "c6", "h4"],
      explanation: {
        en: "White has more space thanks to d4 and the h-pawn. Black is solid and will aim for …c5 after castling.",
        es: "Las blancas tienen más espacio gracias a d4 y al peón h. Las negras están sólidas y buscarán …c5 después del enroque.",
      },
    },
    {
      id: "structures-caro-kann/example-2",
      fen: "rnbqkbnr/pp2pppp/2p5/3pP3/3P4/8/PPP2PPP/RNBQKBNR b KQkq - 0 3",
      prompt: {
        en: "In the Advance line, 3.e5, Black can choose the bishop move or break immediately with 3…c5.",
        es: "En la línea del Avance, 3.e5, las negras pueden elegir la jugada de alfil o romper enseguida con 3…c5.",
      },
      line: ["c5", "dxc5", "e6"],
      notes: [
        {
          en: "Black breaks before developing.",
          es: "Las negras rompen antes de desarrollarse.",
        },
        {
          en: "White takes and tries to keep the pawn.",
          es: "Las blancas toman e intentan conservar el peón.",
        },
        {
          en: "Black prepares to win it back, at the price of a blocked c8 bishop.",
          es: "Las negras preparan recuperarlo, al precio de bloquear el alfil de c8.",
        },
      ],
      squares: ["c5", "e5", "c8"],
      explanation: {
        en: "This looks like a French with one move less for Black. The principle of taking the bishop out first is a guide, and here Black prefers speed.",
        es: "Esto parece una Francesa con una jugada menos para las negras. El principio de sacar primero el alfil es una guía, y aquí las negras prefieren la velocidad.",
      },
    },
  ],
  demonstration: {
    id: "structures-caro-kann/demo",
    fen: "rn1qkbnr/pp3ppp/2p1p3/3pPb2/3P4/5N2/PPP2PPP/RNBQKB1R w KQkq - 0 5",
    prompt: {
      en: "Main Advance structure. Follow how both sides handle the …c5 break.",
      es: "Estructura principal del Avance. Mira cómo tratan los dos bandos la ruptura …c5.",
    },
    line: ["Be2", "c5", "Be3", "cxd4", "Nxd4"],
    notes: [
      {
        en: "White develops quietly.",
        es: "Las blancas se desarrollan con calma.",
      },
      {
        en: "Black attacks the base.",
        es: "Las negras atacan la base.",
      },
      {
        en: "White supports d4 with a piece.",
        es: "Las blancas apoyan d4 con una pieza.",
      },
      {
        en: "Black trades.",
        es: "Las negras cambian.",
      },
      {
        en: "The knight takes d4 and attacks the f5 bishop.",
        es: "El caballo toma en d4 y ataca el alfil de f5.",
      },
    ],
    squares: ["d4", "e5", "f5"],
    explanation: {
      en: "White gave up the chain's base but gained active pieces. The e5 pawn now needs piece support, and Black will aim at it with …Nc6.",
      es: "Las blancas entregaron la base de la cadena, pero ganaron piezas activas. El peón de e5 necesita ahora apoyo de piezas y las negras lo atacarán con …Nc6.",
    },
  },
  exercises: [
    {
      id: "structures-caro-kann/key-break",
      stage: "guided",
      fen: "r2qkbnr/pp1n1pp1/2p1p2p/8/3P3P/3Q1NN1/PPP2PP1/R1B1K2R w KQkq - 0 10",
      prompt: {
        en: "White has a pawn on d4 against Black's pawns on c6 and e6. Which break will Black prepare?",
        es: "Las blancas tienen un peón en d4 contra los negros de c6 y e6. ¿Qué ruptura prepararán las negras?",
      },
      idea: {
        en: "Choose the pawn move that touches White's only centre pawn.",
        es: "Elige la jugada de peón que toca el único peón central blanco.",
      },
      explanation: {
        en: "A pawn on c5 attacks d4 and gives Black's pieces more room. Black usually develops and castles first, so that the opened lines do not help White.",
        es: "Un peón en c5 ataca d4 y da más sitio a las piezas negras. Las negras suelen desarrollarse y enrocar primero, para que las líneas abiertas no ayuden a las blancas.",
      },
      options: [
        {
          id: "a",
          text: {
            en: "…c5",
            es: "…c5",
          },
        },
        {
          id: "b",
          text: {
            en: "…g5",
            es: "…g5",
          },
        },
        {
          id: "c",
          text: {
            en: "…b5",
            es: "…b5",
          },
        },
      ],
      correct: "a",
    },
    {
      id: "structures-caro-kann/advance-break",
      stage: "independent",
      fen: "r2qkb1r/pp1nnppp/2p1p3/3pPb2/3P4/5N2/PPPNBPPP/R1BQ1RK1 b kq - 5 7",
      prompt: {
        en: "Black is well developed in the Advance line. Which break challenges White's chain?",
        es: "Las negras están bien desarrolladas en la línea del Avance. ¿Qué ruptura desafía la cadena blanca?",
      },
      idea: {
        en: "The d7 knight can recapture on that square.",
        es: "El caballo de d7 puede recuperar en esa casilla.",
      },
      explanation: {
        en: "The pawn attacks d4, and after dxc5 a knight can take back actively. White keeps space, but the chain is no longer comfortable.",
        es: "El peón ataca d4 y, tras dxc5, un caballo puede recuperar con actividad. Las blancas conservan espacio, pero la cadena ya no está cómoda.",
      },
      solutions: ["c5"],
      unique: false,
    },
    {
      id: "structures-caro-kann/open-the-game",
      stage: "independent",
      fen: "2rq1rk1/pb1nbppp/1pp1p3/8/2PP4/4BNP1/PPQ2PBP/R4RK1 b - - 0 1",
      prompt: {
        en: "This is a Caro-Kann type of structure with c6 and e6 against d4. Black is fully developed. What now?",
        es: "Es una estructura de tipo Caro-Kann, con c6 y e6 contra d4. Las negras están completamente desarrolladas. ¿Y ahora?",
      },
      idea: {
        en: "Your b7 bishop and your c8 rook are both waiting for the same pawn to move.",
        es: "El alfil de b7 y la torre de c8 esperan que se mueva el mismo peón.",
      },
      explanation: {
        en: "One move frees the bishop on b7 and the rook on c8 and attacks d4. If Black waits, White can stop the break and keep a lasting space advantage.",
        es: "Una jugada libera el alfil de b7 y la torre de c8 y ataca d4. Si las negras esperan, las blancas pueden frenar la ruptura y conservar una ventaja de espacio duradera.",
      },
      solutions: ["c5"],
    },
    {
      id: "structures-caro-kann/majorities",
      stage: "assessment",
      fen: "rnbqr1k1/pp3ppp/2pb1p2/8/3P4/2PB4/PP2NPPP/R1BQK2R w KQ - 5 9",
      prompt: {
        en: "Black recaptured with the e-pawn. Which description of the plans is right?",
        es: "Las negras recuperaron con el peón e. ¿Qué descripción de los planes es correcta?",
      },
      idea: {
        en: "Count four against three on each wing and notice the doubled pawns.",
        es: "Cuenta cuatro contra tres en cada flanco y fíjate en los peones doblados.",
      },
      explanation: {
        en: "Black's kingside four include doubled f-pawns, so they make a passed pawn less easily. White likes endgames, and Black likes a middlegame with pieces.",
        es: "Los cuatro peones negros del flanco de rey incluyen peones f doblados, así que les cuesta más crear un pasado. A las blancas les gustan los finales y a las negras el medio juego con piezas.",
      },
      options: [
        {
          id: "a",
          text: {
            en: "Black wants a pawn ending, because of a better majority",
            es: "Las negras quieren un final de peones, por su mejor mayoría",
          },
        },
        {
          id: "b",
          text: {
            en: "White has a useful queenside majority, Black has active pieces and the e-file",
            es: "Las blancas tienen una mayoría útil en el flanco de dama; las negras, piezas activas y la columna e",
          },
        },
        {
          id: "c",
          text: {
            en: "White must attack g7 at once, because endgames favour Black",
            es: "Las blancas deben atacar g7 enseguida, porque los finales favorecen a las negras",
          },
        },
      ],
      correct: "b",
    },
    {
      id: "structures-caro-kann/take-the-pawn",
      stage: "transfer",
      fen: "rnbqkbnr/pp2pppp/8/2ppP3/3P4/8/PPP2PPP/RNBQKBNR w KQkq - 0 4",
      prompt: {
        en: "Black broke at once instead of developing. Which capture makes Black spend time to win the pawn back?",
        es: "Las negras rompieron enseguida en vez de desarrollarse. ¿Qué captura las obliga a gastar tiempo para recuperar el peón?",
      },
      idea: {
        en: "White's base pawn can take the attacker.",
        es: "El peón de la base blanca puede tomar al atacante.",
      },
      explanation: {
        en: "White gives up the d4 base, but Black needs …e6 and …Bxc5 or …Nc6 to regain the pawn. Meanwhile White develops. Quiet moves such as Nf3 are also good.",
        es: "Las blancas ceden la base de d4, pero las negras necesitan …e6 y …Bxc5 o …Nc6 para recuperar el peón. Mientras tanto, las blancas se desarrollan. Jugadas tranquilas como Nf3 también son buenas.",
      },
      solutions: ["dxc5"],
      unique: false,
    },
  ],
  summary: {
    en: "Read the centre: d4 against c6 and e6, a chain, or open files. In the first two, prepare …c5 at the right moment.",
    es: "Lee el centro: d4 contra c6 y e6, una cadena o columnas abiertas. En los dos primeros casos, prepara …c5 en el momento justo.",
  },
};
export default caroKann;
