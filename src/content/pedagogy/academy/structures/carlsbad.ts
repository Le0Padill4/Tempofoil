import type { Lesson } from "../../../../domain/pedagogy/curriculum.ts";

const carlsbad: Lesson = {
  id: "structures-carlsbad",
  module: "structures",
  title: {
    en: "The Carlsbad structure",
    es: "La estructura Carlsbad",
  },
  objectives: [
    {
      en: "Recognise the structure and choose between queenside, central and kingside plans.",
      es: "Reconocer la estructura y elegir entre planes en el flanco de dama, en el centro o en el flanco de rey.",
    },
  ],
  prerequisites: ["structures-pawn-chains"],
  concepts: ["carlsbad-structure", "strategic-planning"],
  difficulty: 3,
  minutes: 16,
  intro: [
    {
      en: "The Carlsbad structure appears when White's c-pawn is traded for Black's e-pawn. White keeps d4 and e3, Black keeps d5 and c6.",
      es: "La estructura Carlsbad aparece cuando el peón c blanco se cambia por el peón e negro. Las blancas conservan d4 y e3; las negras, d5 y c6.",
    },
    {
      en: "White has two main plans: push the b-pawn to b5 against c6, or play f3 and e4. Where the g1 knight goes, f3 or e2, usually shows which one is coming.",
      es: "Las blancas tienen dos planes principales: avanzar el peón b hasta b5 contra c6, o jugar f3 y e4. El destino del caballo de g1, f3 o e2, suele mostrar cuál viene.",
    },
    {
      en: "Black uses the half-open e-file and the e4 square, trades pieces and looks for a kingside attack. It comes from the Queen's Gambit Declined Exchange and, with colours reversed, from the Exchange Caro-Kann.",
      es: "Las negras usan la columna e semiabierta y la casilla e4, cambian piezas y buscan ataque en el flanco de rey. Nace del Gambito de Dama Rehusado del Cambio y, con los colores cambiados, de la Caro-Kann del Cambio.",
    },
  ],
  examples: [
    {
      id: "structures-carlsbad/example-1",
      fen: "rnbqkb1r/ppp2ppp/4pn2/3p4/2PP4/2N5/PP2PPPP/R1BQKBNR w KQkq - 2 4",
      prompt: {
        en: "The Queen's Gambit Declined starts 1.d4 d5 2.c4 e6 3.Nc3 Nf6. White now trades on d5.",
        es: "El Gambito de Dama Rehusado empieza con 1.d4 d5 2.c4 e6 3.Nc3 Nf6. Ahora las blancas cambian en d5.",
      },
      line: ["cxd5", "exd5", "Bg5", "c6", "e3", "Be7", "Bd3", "O-O", "Qc2", "Nbd7"],
      notes: [
        {
          en: "White gives the c-pawn for the e-pawn.",
          es: "Las blancas dan el peón c por el peón e.",
        },
        {
          en: "Black recaptures and opens the c8 bishop.",
          es: "Las negras recuperan y abren el alfil de c8.",
        },
        {
          en: "The bishop comes out before e3.",
          es: "El alfil sale antes de e3.",
        },
        {
          en: "Black makes d5 solid.",
          es: "Las negras aseguran d5.",
        },
        {
          en: "The skeleton is complete.",
          es: "El esqueleto está completo.",
        },
        {
          en: "Black breaks the pin.",
          es: "Las negras deshacen la clavada.",
        },
        {
          en: "The bishop takes its best diagonal.",
          es: "El alfil ocupa su mejor diagonal.",
        },
        {
          en: "Black castles.",
          es: "Las negras enrocan.",
        },
        {
          en: "The queen joins the bishop against h7.",
          es: "La dama se une al alfil contra h7.",
        },
        {
          en: "The knight can go to f8 to guard h7.",
          es: "El caballo puede ir a f8 para defender h7.",
        },
      ],
      squares: ["d4", "d5", "c6", "e3"],
      explanation: {
        en: "White has the half-open c-file, Black the half-open e-file. Each side has a clear map, and the first question is where White's king's knight will go.",
        es: "Las blancas tienen la columna c semiabierta y las negras la e. Cada bando tiene un mapa claro, y la primera pregunta es adónde irá el caballo de rey blanco.",
      },
    },
    {
      id: "structures-carlsbad/example-2",
      fen: "rnbqkbnr/pp2pppp/2p5/3p4/3PP3/8/PPP2PPP/RNBQKBNR w KQkq - 0 3",
      prompt: {
        en: "The Exchange Caro-Kann, 1.e4 c6 2.d4 d5 3.exd5 cxd5, gives the same skeleton with colours reversed.",
        es: "La Caro-Kann del Cambio, 1.e4 c6 2.d4 d5 3.exd5 cxd5, da el mismo esqueleto con los colores cambiados.",
      },
      line: ["exd5", "cxd5", "Bd3", "Nc6", "c3", "Nf6", "Bf4", "Bg4"],
      notes: [
        {
          en: "White opens the e-file.",
          es: "Las blancas abren la columna e.",
        },
        {
          en: "Black opens the c-file.",
          es: "Las negras abren la columna c.",
        },
        {
          en: "White takes f5 away from the bishop.",
          es: "Las blancas le quitan f5 al alfil.",
        },
        {
          en: "Black develops.",
          es: "Las negras se desarrollan.",
        },
        {
          en: "White supports d4.",
          es: "Las blancas apoyan d4.",
        },
        {
          en: "Black attacks the centre squares.",
          es: "Las negras controlan las casillas centrales.",
        },
        {
          en: "The bishop takes an open diagonal and controls e5.",
          es: "El alfil sale a una diagonal abierta y controla e5.",
        },
        {
          en: "Black's bishop gets out too.",
          es: "El alfil negro también sale.",
        },
      ],
      squares: ["d4", "d5", "c3"],
      explanation: {
        en: "Now Black has the queenside minority and White has the e-file and the e5 square. Everything you learn for one colour helps with the other.",
        es: "Ahora las negras tienen la minoría en el flanco de dama y las blancas la columna e y la casilla e5. Todo lo que aprendes con un color sirve para el otro.",
      },
    },
  ],
  demonstration: {
    id: "structures-carlsbad/demo",
    fen: "r1bqr1k1/1p2bppp/2p2nn1/3p2B1/1P1P4/2NBPN2/2Q2PPP/1R3RK1 b - - 0 14",
    prompt: {
      en: "Play Black. White is advancing on the queenside. Use the e4 square and trade a pair of bishops.",
      es: "Juega con negras. Las blancas avanzan en el flanco de dama. Usa la casilla e4 y cambia una pareja de alfiles.",
    },
    line: ["Ne4", "Bxe7", "Qxe7"],
    notes: [
      {
        en: "The knight jumps in with support from d5 and the e8 rook.",
        es: "El caballo salta con el apoyo de d5 y de la torre de e8.",
      },
      {
        en: "The bishops are traded.",
        es: "Se cambian los alfiles.",
      },
      {
        en: "The queen joins the e-file and looks at the kingside.",
        es: "La dama se suma a la columna e y mira el flanco de rey.",
      },
    ],
    squares: ["e4", "e8", "e7"],
    explanation: {
      en: "Black does not try to stop everything on the queenside. Active pieces around e4 give a fair share of the play.",
      es: "Las negras no intentan frenar todo en el flanco de dama. Las piezas activas alrededor de e4 les dan su parte del juego.",
    },
  },
  exercises: [
    {
      id: "structures-carlsbad/read-the-map",
      stage: "guided",
      fen: "r1bqr1k1/pp1nbppp/2p2n2/3p2B1/3P4/2NBPN2/PPQ2PPP/R3K2R w KQ - 6 10",
      prompt: {
        en: "White has developed the knight to f3. Which plan fits that choice best?",
        es: "Las blancas llevaron el caballo a f3. ¿Qué plan encaja mejor con esa elección?",
      },
      idea: {
        en: "The knight on f3 blocks one pawn. So look at the other wing.",
        es: "El caballo de f3 bloquea un peón. Mira entonces el otro flanco.",
      },
      explanation: {
        en: "With a knight on f3 the f-pawn cannot support e4, so the queenside advance is natural. With the knight on e2, f3 and e4 would be more likely.",
        es: "Con el caballo en f3 el peón f no puede apoyar e4, así que el avance en el flanco de dama es natural. Con el caballo en e2, serían más probables f3 y e4.",
      },
      options: [
        {
          id: "a",
          text: {
            en: "Play f3 and e4 at once",
            es: "Jugar f3 y e4 enseguida",
          },
        },
        {
          id: "b",
          text: {
            en: "Advance the b-pawn to b5 against c6",
            es: "Avanzar el peón b hasta b5 contra c6",
          },
        },
        {
          id: "c",
          text: {
            en: "Open the h-file with h4 and h5",
            es: "Abrir la columna h con h4 y h5",
          },
        },
      ],
      correct: "b",
    },
    {
      id: "structures-carlsbad/prepare-advance",
      stage: "independent",
      fen: "r1bqrnk1/pp2bppp/2p2n2/3p2B1/3P4/2NBPN2/PPQ2PPP/R4RK1 w - - 8 11",
      prompt: {
        en: "Which rook move prepares the queenside advance by supporting the b-pawn?",
        es: "¿Qué jugada de torre prepara el avance en el flanco de dama apoyando el peón b?",
      },
      idea: {
        en: "Put the rook behind the pawn that is going to run.",
        es: "Pon la torre detrás del peón que va a correr.",
      },
      explanation: {
        en: "From b1 the rook supports b4 and b5 and will be ready when the b-file opens. Quiet moves such as h3 are also sound, but they do not start this plan.",
        es: "Desde b1 la torre apoya b4 y b5 y estará lista cuando se abra la columna b. Jugadas tranquilas como h3 también son buenas, pero no inician este plan.",
      },
      solutions: ["Rab1"],
      unique: false,
    },
    {
      id: "structures-carlsbad/prepare-centre",
      stage: "independent",
      fen: "r1bqrnk1/pp2bppp/2p2n2/3p2B1/3P4/2NBP3/PPQ1NPPP/R4RK1 w - - 9 11",
      prompt: {
        en: "This time the knight stands on e2. Which pawn move prepares a strong centre?",
        es: "Esta vez el caballo está en e2. ¿Qué jugada de peón prepara un centro fuerte?",
      },
      idea: {
        en: "The e-pawn wants to reach the fourth rank. Give it support from a neighbour.",
        es: "El peón e quiere llegar a la cuarta fila. Dale apoyo con un vecino.",
      },
      explanation: {
        en: "The pawn supports e4 and takes that square from Black's knight. The price is a softer e3, so White completes development before pushing.",
        es: "El peón apoya e4 y le quita esa casilla al caballo negro. El precio es un e3 más débil, así que las blancas completan el desarrollo antes de avanzar.",
      },
      solutions: ["f3"],
      unique: false,
    },
    {
      id: "structures-carlsbad/black-map",
      stage: "assessment",
      fen: "r1bqr1k1/pp2bppp/2p2nn1/3p2B1/1P1P4/2NBPN2/P1Q2PPP/1R3RK1 b - - 0 12",
      prompt: {
        en: "White has started the queenside advance. Which plan gives Black useful counterplay?",
        es: "Las blancas empezaron el avance en el flanco de dama. ¿Qué plan da a las negras un contrajuego útil?",
      },
      idea: {
        en: "Look at Black's half-open file and at the pieces near White's king.",
        es: "Mira la columna semiabierta negra y las piezas cercanas al rey blanco.",
      },
      explanation: {
        en: "Black's pieces already point that way: the rook is on e8 and a knight is on g6. Black can also slow White down with …a6. A pure waiting policy usually leaves c6 weak.",
        es: "Las piezas negras ya apuntan ahí: la torre está en e8 y un caballo en g6. También pueden frenar a las blancas con …a6. Solo esperar suele dejar débil a c6.",
      },
      options: [
        {
          id: "a",
          text: {
            en: "Use e4 and the e-file, and bring pieces towards the kingside",
            es: "Usar e4 y la columna e, y llevar piezas hacia el flanco de rey",
          },
        },
        {
          id: "b",
          text: {
            en: "Push the f- and g-pawns before finishing development",
            es: "Avanzar los peones f y g antes de terminar el desarrollo",
          },
        },
        {
          id: "c",
          text: {
            en: "Give up the d5 pawn to open lines",
            es: "Entregar el peón de d5 para abrir líneas",
          },
        },
      ],
      correct: "a",
    },
    {
      id: "structures-carlsbad/reversed",
      stage: "transfer",
      fen: "r4rk1/pp3ppp/2nqpn2/3p4/3P4/1QPB1N2/PP3PPP/4RRK1 b - - 3 13",
      prompt: {
        en: "In this Exchange Caro-Kann the colours are reversed. Which black rook move prepares the b-pawn's advance?",
        es: "En esta Caro-Kann del Cambio los colores están cambiados. ¿Qué jugada de torre negra prepara el avance del peón b?",
      },
      idea: {
        en: "Copy White's plan from the Queen's Gambit.",
        es: "Copia el plan blanco del Gambito de Dama.",
      },
      explanation: {
        en: "The rook supports …b5 and …b4 against c3. White will answer with Ne5 and play on the kingside, just as Black does in the original structure.",
        es: "La torre apoya …b5 y …b4 contra c3. Las blancas responderán con Ne5 y juego en el flanco de rey, igual que las negras en la estructura original.",
      },
      solutions: ["Rab8"],
      unique: false,
    },
  ],
  summary: {
    en: "White chooses between b5 and e4. Black answers with e4, the e-file and kingside play. The same map works with colours reversed.",
    es: "Las blancas eligen entre b5 y e4. Las negras responden con la casilla e4, la columna e y juego en el flanco de rey. El mapa sirve igual con los colores cambiados.",
  },
};
export default carlsbad;
