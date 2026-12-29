import type { Lesson } from "../../../../domain/pedagogy/curriculum.ts";

const french: Lesson = {
  id: "structures-french",
  module: "structures",
  title: {
    en: "French structures",
    es: "Estructuras de la Francesa",
  },
  objectives: [
    {
      en: "Play the locked French centre with the right breaks for each side.",
      es: "Jugar el centro cerrado de la Francesa con las rupturas correctas de cada bando.",
    },
  ],
  prerequisites: ["structures-pawn-chains"],
  concepts: ["french-structures", "pawn-chains", "pawn-breaks"],
  difficulty: 3,
  minutes: 16,
  intro: [
    {
      en: "The French Defence starts 1.e4 e6 2.d4 d5. When White plays e5, the centre locks: White has d4 and e5, Black has d5 and e6.",
      es: "La Defensa Francesa empieza con 1.e4 e6 2.d4 d5. Cuando las blancas juegan e5, el centro se cierra: las blancas tienen d4 y e5; las negras, d5 y e6.",
    },
    {
      en: "Black breaks with …c5 against d4 and with …f6 against e5. White has more space on the kingside and tries to use it before the chain falls.",
      es: "Las negras rompen con …c5 contra d4 y con …f6 contra e5. Las blancas tienen más espacio en el flanco de rey e intentan usarlo antes de que caiga la cadena.",
    },
    {
      en: "Black's problem piece is the bishop on c8. If White trades on d5 instead, the centre opens and these plans no longer apply.",
      es: "La pieza problema de las negras es el alfil de c8. Si las blancas cambian en d5, el centro se abre y estos planes dejan de servir.",
    },
  ],
  examples: [
    {
      id: "structures-french/example-1",
      fen: "rnbqkbnr/ppp2ppp/4p3/3p4/3PP3/8/PPP2PPP/RNBQKBNR w KQkq - 0 3",
      prompt: {
        en: "Classical French with the Steinitz plan: 3.Nc3 Nf6 4.e5 Nfd7 5.f4. White builds a wide chain.",
        es: "Francesa Clásica con el plan Steinitz: 3.Nc3 Nf6 4.e5 Nfd7 5.f4. Las blancas arman una cadena amplia.",
      },
      line: ["Nc3", "Nf6", "e5", "Nfd7", "f4", "c5", "Nf3", "Nc6", "Be3"],
      notes: [
        {
          en: "White protects e4.",
          es: "Las blancas protegen e4.",
        },
        {
          en: "Black attacks it.",
          es: "Las negras lo atacan.",
        },
        {
          en: "White locks the centre with gain of time.",
          es: "Las blancas cierran el centro ganando tiempo.",
        },
        {
          en: "The knight retreats and supports …c5.",
          es: "El caballo retrocede y apoya …c5.",
        },
        {
          en: "White supports e5.",
          es: "Las blancas apoyan e5.",
        },
        {
          en: "Black hits the base on d4.",
          es: "Las negras golpean la base en d4.",
        },
        {
          en: "White defends.",
          es: "Las blancas defienden.",
        },
        {
          en: "Another attacker.",
          es: "Otro atacante.",
        },
        {
          en: "Another defender.",
          es: "Otro defensor.",
        },
      ],
      squares: ["d4", "e5", "d5", "e6"],
      explanation: {
        en: "White holds the centre and prepares f5 later. Black keeps pressing d4 and expands on the queenside with …a6 and …b5.",
        es: "Las blancas sostienen el centro y preparan f5 para más adelante. Las negras siguen presionando d4 y se expanden en el flanco de dama con …a6 y …b5.",
      },
    },
    {
      id: "structures-french/example-2",
      fen: "rnbqkbnr/pp3ppp/4p3/2pp4/3PP3/8/PPPN1PPP/R1BQKBNR w KQkq - 0 4",
      prompt: {
        en: "In this Tarrasch French, 3.Nd2 c5, White does not lock the centre. Watch the structure change.",
        es: "En esta Francesa Tarrasch, 3.Nd2 c5, las blancas no cierran el centro. Mira cómo cambia la estructura.",
      },
      line: ["exd5", "exd5", "Ngf3", "Nc6", "Bb5", "Bd6"],
      notes: [
        {
          en: "White opens the e-file.",
          es: "Las blancas abren la columna e.",
        },
        {
          en: "Black's c8 bishop is free at once.",
          es: "El alfil negro de c8 queda libre enseguida.",
        },
        {
          en: "White develops.",
          es: "Las blancas se desarrollan.",
        },
        {
          en: "Black develops and attacks d4.",
          es: "Las negras se desarrollan y atacan d4.",
        },
        {
          en: "White prepares to castle.",
          es: "Las blancas preparan el enroque.",
        },
        {
          en: "Black develops actively.",
          es: "Las negras se desarrollan con actividad.",
        },
      ],
      squares: ["d5", "c5", "c8"],
      explanation: {
        en: "Here Black will often get an isolated d-pawn, with free pieces in return. The locked-centre plans do not apply, so always read the pawns before you choose a plan.",
        es: "Aquí las negras tendrán muchas veces un peón d aislado, con piezas libres a cambio. Los planes del centro cerrado no se aplican, así que lee siempre los peones antes de elegir un plan.",
      },
    },
  ],
  demonstration: {
    id: "structures-french/demo",
    fen: "rnbqk1nr/ppp2ppp/4p3/3p4/1b1PP3/2N5/PPP2PPP/R1BQKBNR w KQkq - 2 4",
    prompt: {
      en: "The Winawer, 3.Nc3 Bb4, gives the sharpest French structure. Play White and accept doubled pawns.",
      es: "La Winawer, 3.Nc3 Bb4, da la estructura francesa más aguda. Juega con blancas y acepta peones doblados.",
    },
    line: ["e5", "c5", "a3", "Bxc3+", "bxc3", "Ne7", "Qg4"],
    notes: [
      {
        en: "White locks the centre.",
        es: "Las blancas cierran el centro.",
      },
      {
        en: "Black attacks the base.",
        es: "Las negras atacan la base.",
      },
      {
        en: "White asks the bishop to decide.",
        es: "Las blancas le piden al alfil que decida.",
      },
      {
        en: "Black damages the queenside pawns.",
        es: "Las negras dañan los peones del flanco de dama.",
      },
      {
        en: "The d4 pawn gets support.",
        es: "El peón de d4 recibe apoyo.",
      },
      {
        en: "The knight heads for f5 or c6.",
        es: "El caballo va hacia f5 o c6.",
      },
      {
        en: "The queen attacks g7, which lost its bishop.",
        es: "La dama ataca g7, que perdió a su alfil defensor.",
      },
    ],
    squares: ["g7", "c3", "d4"],
    explanation: {
      en: "White plays on the dark squares and the kingside. Black plays against c3 and d4 with …Qc7, …Nbc6 and the c-file.",
      es: "Las blancas juegan en las casillas oscuras y el flanco de rey. Las negras juegan contra c3 y d4 con …Qc7, …Nbc6 y la columna c.",
    },
  },
  exercises: [
    {
      id: "structures-french/first-break",
      stage: "guided",
      fen: "rnbqkbnr/ppp2ppp/4p3/3pP3/3P4/8/PPP2PPP/RNBQKBNR b KQkq - 0 3",
      prompt: {
        en: "White has just locked the centre. Which break should Black start with?",
        es: "Las blancas acaban de cerrar el centro. ¿Con qué ruptura deben empezar las negras?",
      },
      idea: {
        en: "Attack the base of White's chain, not the front.",
        es: "Ataca la base de la cadena blanca, no el frente.",
      },
      explanation: {
        en: "The pawn attacks d4 at once and opens a way for the queen to b6. The other break, …f6, is too early here because it exposes Black's king.",
        es: "El peón ataca d4 enseguida y abre el camino de la dama a b6. La otra ruptura, …f6, es prematura aquí porque expone al rey negro.",
      },
      solutions: ["c5"],
      unique: false,
    },
    {
      id: "structures-french/second-break",
      stage: "independent",
      fen: "r1bqkb1r/pp1n1ppp/2n1p3/3pP3/3P4/3B1N2/PP1N1PPP/R1BQK2R b KQkq - 0 8",
      prompt: {
        en: "The base on d4 is now well protected. Which pawn move attacks the front of the chain?",
        es: "La base de d4 ya está bien protegida. ¿Qué jugada de peón ataca el frente de la cadena?",
      },
      idea: {
        en: "The d7 knight already looks at the pawn you want to challenge.",
        es: "El caballo de d7 ya mira el peón que quieres desafiar.",
      },
      explanation: {
        en: "White's e5 pawn takes away f6 and cramps Black. After exf6 Nxf6 Black's pieces are free, but e6 is backward. Black accepts that for activity.",
        es: "El peón blanco de e5 quita f6 y aprieta a las negras. Tras exf6 Nxf6 las piezas negras quedan libres, pero e6 queda retrasado. Las negras lo aceptan a cambio de actividad.",
      },
      solutions: ["f6"],
      unique: false,
    },
    {
      id: "structures-french/trade-bad-bishop",
      stage: "independent",
      fen: "rn2kbnr/pp1b1ppp/1q2p3/2ppP3/3P4/2P2N2/PP2BPPP/RNBQK2R b KQkq - 4 6",
      prompt: {
        en: "Black's light-squared bishop is blocked by e6 and d5. Which move offers to trade it for White's good one?",
        es: "El alfil negro de casillas claras está bloqueado por e6 y d5. ¿Qué jugada ofrece cambiarlo por el bueno de las blancas?",
      },
      idea: {
        en: "Look for the diagonal that leads to White's bishop on e2.",
        es: "Busca la diagonal que llega al alfil blanco de e2.",
      },
      explanation: {
        en: "If White trades, Black loses the worst piece and White the best bishop. That is why the queen went to b6 before …Nc6: the diagonal stays open.",
        es: "Si las blancas cambian, las negras pierden su peor pieza y las blancas su mejor alfil. Por eso la dama fue a b6 antes de …Nc6: la diagonal queda abierta.",
      },
      solutions: ["Bb5"],
      unique: false,
    },
    {
      id: "structures-french/both-plans",
      stage: "assessment",
      fen: "r1bqkb1r/3n1ppp/p1n1p3/1pppP3/3P1P2/2N1BN2/PPPQ2PP/R3KB1R w KQkq - 0 9",
      prompt: {
        en: "Which pair of plans matches this structure?",
        es: "¿Qué par de planes corresponde a esta estructura?",
      },
      idea: {
        en: "Use the direction of the chains and the pawn on f4.",
        es: "Usa la dirección de las cadenas y el peón de f4.",
      },
      explanation: {
        en: "White's pawns on e5 and f4 prepare f5 against e6. Black's pawns on a6 and b5 gain space while c5 keeps hitting d4.",
        es: "Los peones blancos de e5 y f4 preparan f5 contra e6. Los negros de a6 y b5 ganan espacio mientras c5 sigue golpeando d4.",
      },
      options: [
        {
          id: "a",
          text: {
            en: "White attacks on the queenside, Black on the kingside",
            es: "Las blancas atacan en el flanco de dama, las negras en el de rey",
          },
        },
        {
          id: "b",
          text: {
            en: "Both sides rush to trade queens",
            es: "Los dos bandos corren a cambiar damas",
          },
        },
        {
          id: "c",
          text: {
            en: "White plays for f5 and the kingside, Black for queenside space and d4",
            es: "Las blancas buscan f5 y el flanco de rey; las negras, espacio en el flanco de dama y d4",
          },
        },
      ],
      correct: "c",
    },
    {
      id: "structures-french/exchange-line",
      stage: "transfer",
      fen: "rnbqkbnr/ppp2ppp/8/3p4/3P4/8/PPP2PPP/RNBQKBNR w KQkq - 0 4",
      prompt: {
        en: "White traded on d5 instead of locking the centre. What changed most for Black?",
        es: "Las blancas cambiaron en d5 en lugar de cerrar el centro. ¿Qué cambió más para las negras?",
      },
      idea: {
        en: "Look at the diagonal from c8 now that the e6 pawn has moved.",
        es: "Mira la diagonal desde c8 ahora que el peón de e6 se movió.",
      },
      explanation: {
        en: "There is no chain and no white pawn on e5, so …f6 has nothing to attack. Both sides develop freely and fight for the open e-file. The structure, not the opening name, decides the plan.",
        es: "No hay cadena ni peón blanco en e5, así que …f6 no ataca nada. Los dos bandos se desarrollan con libertad y luchan por la columna e abierta. La estructura decide el plan, no el nombre de la apertura.",
      },
      options: [
        {
          id: "a",
          text: {
            en: "Black must attack the pawn on e5 with …f6",
            es: "Las negras deben atacar el peón de e5 con …f6",
          },
        },
        {
          id: "b",
          text: {
            en: "The c8 bishop is free and the e-file is open",
            es: "El alfil de c8 está libre y la columna e está abierta",
          },
        },
        {
          id: "c",
          text: {
            en: "Black has a chain pointing to the queenside",
            es: "Las negras tienen una cadena que apunta al flanco de dama",
          },
        },
      ],
      correct: "b",
    },
  ],
  summary: {
    en: "Black breaks with …c5 and …f6 and tries to solve the c8 bishop. White uses the kingside space while d4 and e5 hold.",
    es: "Las negras rompen con …c5 y …f6 y tratan de resolver el alfil de c8. Las blancas usan el espacio del flanco de rey mientras d4 y e5 resisten.",
  },
};
export default french;
