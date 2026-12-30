import type { Lesson } from "../../../../domain/pedagogy/curriculum.ts";

const pawnChains: Lesson = {
  id: "structures-pawn-chains",
  module: "structures",
  title: {
    en: "Pawn chains",
    es: "Cadenas de peones",
  },
  objectives: [
    {
      en: "Find the base and the front of a chain and choose the right break.",
      es: "Encontrar la base y el frente de una cadena y elegir la ruptura correcta.",
    },
  ],
  prerequisites: ["fundamentals-opening-principles"],
  concepts: ["pawn-chains", "pawn-breaks"],
  difficulty: 3,
  minutes: 15,
  intro: [
    {
      en: "A pawn chain is a diagonal line of pawns that protect each other. The last pawn, which no pawn protects, is the base. The most advanced one is the front.",
      es: "Una cadena es una diagonal de peones que se protegen entre sí. El último, al que ningún peón protege, es la base. El más avanzado es el frente.",
    },
    {
      en: "A break is a pawn move that attacks another pawn. Attacking the base is the classic method, because the whole chain rests on it. Attacking the front is also common.",
      es: "Una ruptura es una jugada de peón que ataca a otro peón. Atacar la base es el método clásico, porque toda la cadena se apoya en ella. Atacar el frente también es habitual.",
    },
    {
      en: "Each side tends to play where its chain points. The French Defence, the Advance Caro-Kann and the King's Indian all produce chains.",
      es: "Cada bando suele jugar hacia donde apunta su cadena. La Defensa Francesa, la Caro-Kann del Avance y la India de Rey producen cadenas.",
    },
  ],
  examples: [
    {
      id: "structures-pawn-chains/example-1",
      fen: "rnbqkbnr/ppp2ppp/4p3/3p4/3PP3/8/PPP2PPP/RNBQKBNR w KQkq - 0 3",
      prompt: {
        en: "In the Advance French, 1.e4 e6 2.d4 d5 3.e5, two chains lock the centre.",
        es: "En la Francesa del Avance, 1.e4 e6 2.d4 d5 3.e5, dos cadenas cierran el centro.",
      },
      line: ["e5", "c5", "c3", "Nc6", "Nf3", "Qb6"],
      notes: [
        {
          en: "White's chain goes from d4 to e5.",
          es: "La cadena blanca va de d4 a e5.",
        },
        {
          en: "Black attacks its base at once.",
          es: "Las negras atacan su base enseguida.",
        },
        {
          en: "White extends the chain so that d4 is protected.",
          es: "Las blancas alargan la cadena para proteger d4.",
        },
        {
          en: "A second attacker on d4.",
          es: "Un segundo atacante sobre d4.",
        },
        {
          en: "White defends again.",
          es: "Las blancas vuelven a defender.",
        },
        {
          en: "A third attacker. The queen also looks at b2.",
          es: "Un tercer atacante. La dama también mira b2.",
        },
      ],
      squares: ["d4", "e5", "c3"],
      explanation: {
        en: "Black plays against d4 on the queenside. White's chain points to the kingside, so White looks for play there once d4 is safe.",
        es: "Las negras juegan contra d4 en el flanco de dama. La cadena blanca apunta al flanco de rey, así que las blancas buscan juego ahí cuando d4 está seguro.",
      },
    },
    {
      id: "structures-pawn-chains/example-2",
      fen: "r1bqkb1r/pp1n1ppp/2n1p3/2ppP3/3P4/2PB4/PP1NNPPP/R1BQK2R b KQkq - 2 7",
      prompt: {
        en: "The base is not always the best target. Black first trades on d4 and then hits the front.",
        es: "La base no siempre es el mejor objetivo. Las negras primero cambian en d4 y luego golpean el frente.",
      },
      line: ["cxd4", "cxd4", "f6", "exf6", "Nxf6"],
      notes: [
        {
          en: "Black opens the c-file.",
          es: "Las negras abren la columna c.",
        },
        {
          en: "The base stays on d4, but it is well defended.",
          es: "La base sigue en d4, pero está bien defendida.",
        },
        {
          en: "So Black attacks e5 instead.",
          es: "Por eso las negras atacan e5.",
        },
        {
          en: "White takes.",
          es: "Las blancas toman.",
        },
        {
          en: "White's chain is gone and Black's pieces breathe.",
          es: "La cadena blanca desaparece y las piezas negras respiran.",
        },
      ],
      squares: ["e5", "d4", "f6"],
      explanation: {
        en: "Black got freedom and paid with a backward pawn on e6. Compare the defenders of the base and of the front before you choose.",
        es: "Las negras ganaron libertad y pagaron con un peón retrasado en e6. Compara los defensores de la base y del frente antes de elegir.",
      },
    },
  ],
  demonstration: {
    id: "structures-pawn-chains/demo",
    fen: "r1bq1rk1/pppnnpbp/3p2p1/3Pp3/2P1P3/2NN4/PP2BPPP/R1BQ1RK1 b - - 4 10",
    prompt: {
      en: "In the King's Indian, 1.d4 Nf6 2.c4 g6 3.Nc3 Bg7 4.e4 d6, Black's chain points to the kingside. Attack the chain that ends on d5.",
      es: "En la India de Rey, 1.d4 Nf6 2.c4 g6 3.Nc3 Bg7 4.e4 d6, la cadena negra apunta al flanco de rey. Ataca la cadena que termina en d5.",
    },
    line: ["f5", "Bd2", "Nf6", "f3", "f4"],
    notes: [
      {
        en: "The break hits e4, the pawn that supports d5.",
        es: "La ruptura golpea e4, el peón que sostiene d5.",
      },
      {
        en: "White develops and prepares c5.",
        es: "Las blancas se desarrollan y preparan c5.",
      },
      {
        en: "Another attacker on e4.",
        es: "Otro atacante sobre e4.",
      },
      {
        en: "The pawn on f3 supports e4 and becomes the new target.",
        es: "El peón de f3 refuerza e4 y será el nuevo objetivo.",
      },
      {
        en: "Black gains space and will aim at the new base with …g5 and …g4.",
        es: "Las negras ganan espacio y apuntarán a la nueva base con …g5 y …g4.",
      },
    ],
    squares: ["e4", "f3", "f4"],
    explanation: {
      en: "When White moved the base back, Black moved the attack with it. White will answer on the queenside with c5 against d6.",
      es: "Cuando las blancas retrasaron la base, las negras trasladaron el ataque. Las blancas responderán en el flanco de dama con c5 contra d6.",
    },
  },
  exercises: [
    {
      id: "structures-pawn-chains/find-base",
      stage: "guided",
      fen: "rn1qkbnr/pp3ppp/2p1p3/3pPb2/3P4/5N2/PPP2PPP/RNBQKB1R w KQkq - 0 5",
      prompt: {
        en: "White's central chain has two pawns. Which pawn is its base?",
        es: "La cadena central blanca tiene dos peones. ¿Cuál es su base?",
      },
      idea: {
        en: "The base is the pawn that no other pawn protects.",
        es: "La base es el peón que ningún otro peón protege.",
      },
      explanation: {
        en: "The d4 pawn protects e5, but no pawn protects d4 yet. White may add c3 later, and then the base moves further back.",
        es: "El peón de d4 protege e5, pero ningún peón protege d4 todavía. Las blancas pueden añadir c3 después, y entonces la base se mueve más atrás.",
      },
      options: [
        {
          id: "a",
          text: {
            en: "The pawn on e5",
            es: "El peón de e5",
          },
        },
        {
          id: "b",
          text: {
            en: "The pawn on d4",
            es: "El peón de d4",
          },
        },
        {
          id: "c",
          text: {
            en: "The pawn on f2",
            es: "El peón de f2",
          },
        },
      ],
      correct: "b",
    },
    {
      id: "structures-pawn-chains/hit-base",
      stage: "independent",
      fen: "rn1qkbnr/pp3ppp/2p1p3/3pPb2/3P4/5N2/PPP1BPPP/RNBQK2R b KQkq - 1 5",
      prompt: {
        en: "Play Black in the Advance Caro-Kann. Which break attacks the base of White's chain?",
        es: "Juega con negras en la Caro-Kann del Avance. ¿Qué ruptura ataca la base de la cadena blanca?",
      },
      idea: {
        en: "You already moved this pawn once. Moving it again is worth the time here.",
        es: "Ya moviste este peón una vez. Aquí vale la pena moverlo de nuevo.",
      },
      explanation: {
        en: "The pawn attacks d4 and prepares …Nc6. Black spends an extra move on the c-pawn, but the bishop is already outside the chain.",
        es: "El peón ataca d4 y prepara …Nc6. Las negras gastan una jugada extra con el peón c, pero el alfil ya está fuera de la cadena.",
      },
      solutions: ["c5"],
      unique: false,
    },
    {
      id: "structures-pawn-chains/prepare-c5",
      stage: "independent",
      fen: "r1bq1rk1/pppnn1bp/3p4/3Pp1p1/2P1Pp2/2N2P2/PP2BBPP/R2QNRK1 w - - 0 13",
      prompt: {
        en: "White wants to break against d6 with c5, but the square is not ready. Which pawn move prepares it?",
        es: "Las blancas quieren romper contra d6 con c5, pero la casilla no está lista. ¿Qué jugada de peón la prepara?",
      },
      idea: {
        en: "Give the c-pawn a neighbour that can recapture.",
        es: "Dale al peón c un vecino que pueda recuperar.",
      },
      explanation: {
        en: "Now c5 will have pawn support. Playing c5 at once is possible as a pawn offer, but Black can simply take it with the d7 knight. Black meanwhile rushes with …h5 and …g4.",
        es: "Ahora c5 tendrá apoyo de un peón. Jugar c5 enseguida es entregar un peón que las negras pueden tomar con el caballo de d7. Mientras tanto, las negras corren con …h5 y …g4.",
      },
      solutions: ["b4"],
      unique: false,
    },
    {
      id: "structures-pawn-chains/where-to-play",
      stage: "assessment",
      fen: "r2qkb1r/pp1bnppp/2n1p3/2ppP3/3P4/2P2N2/PP2BPPP/RNBQ1RK1 b kq - 6 7",
      prompt: {
        en: "White's chain is c3-d4-e5 and Black's is f7-e6-d5. Where does each side usually play?",
        es: "La cadena blanca es c3-d4-e5 y la negra f7-e6-d5. ¿Dónde suele jugar cada bando?",
      },
      idea: {
        en: "Imagine each chain as an arrow.",
        es: "Imagina cada cadena como una flecha.",
      },
      explanation: {
        en: "White's arrow points to the kingside and Black's to the queenside, where …c5 already attacks. Exceptions exist: the break …f6 is also part of Black's play.",
        es: "La flecha blanca apunta al flanco de rey y la negra al de dama, donde …c5 ya ataca. Hay excepciones: la ruptura …f6 también es parte del juego negro.",
      },
      options: [
        {
          id: "a",
          text: {
            en: "White on the kingside, Black on the queenside",
            es: "Las blancas en el flanco de rey, las negras en el de dama",
          },
        },
        {
          id: "b",
          text: {
            en: "White on the queenside, Black on the kingside",
            es: "Las blancas en el flanco de dama, las negras en el de rey",
          },
        },
        {
          id: "c",
          text: {
            en: "Both only in the centre",
            es: "Los dos solo en el centro",
          },
        },
      ],
      correct: "a",
    },
    {
      id: "structures-pawn-chains/closed-benoni",
      stage: "transfer",
      fen: "rnbq1rk1/pp3pbp/3p1np1/2pPp3/2P1P3/2N2N2/PP2BPPP/R1BQ1RK1 b - - 5 8",
      prompt: {
        en: "This closed Benoni has a locked centre. Which black break attacks the pawn on e4 that supports d5?",
        es: "Esta Benoni cerrada tiene el centro bloqueado. ¿Qué ruptura negra ataca el peón de e4 que sostiene d5?",
      },
      idea: {
        en: "Which black pawn can reach a square from which it attacks e4?",
        es: "¿Qué peón negro puede llegar a una casilla desde la que ataque e4?",
      },
      explanation: {
        en: "A pawn on f5 attacks e4. Black must first move the f6 knight, for example to e8 or h5. The move …a6 prepares …b5, which attacks c4 instead.",
        es: "Un peón en f5 ataca e4. Antes, las negras deben mover el caballo de f6, por ejemplo a e8 o h5. La jugada …a6 prepara …b5, que ataca c4.",
      },
      options: [
        {
          id: "a",
          text: {
            en: "…h5",
            es: "…h5",
          },
        },
        {
          id: "b",
          text: {
            en: "…a6",
            es: "…a6",
          },
        },
        {
          id: "c",
          text: {
            en: "…f5",
            es: "…f5",
          },
        },
      ],
      correct: "c",
    },
  ],
  summary: {
    en: "Look for the base, count its defenders, and break where your own chain points.",
    es: "Busca la base, cuenta sus defensores y rompe hacia donde apunta tu propia cadena.",
  },
};
export default pawnChains;
