import type { Lesson } from "../../../../domain/pedagogy/curriculum.ts";

const isolatedQueenPawn: Lesson = {
  id: "structures-isolated-queen-pawn",
  module: "structures",
  title: {
    en: "The isolated queen's pawn",
    es: "El peón de dama aislado",
  },
  objectives: [
    {
      en: "Play both sides of the isolated d-pawn: activity and d-pawn break against blockade and trades.",
      es: "Jugar los dos bandos del peón d aislado: actividad y ruptura contra bloqueo y cambios.",
    },
  ],
  prerequisites: ["fundamentals-opening-principles"],
  concepts: ["isolated-pawns", "pawn-breaks"],
  difficulty: 3,
  minutes: 17,
  intro: [
    {
      en: "An isolated pawn has no friendly pawn on the neighbouring files, so only pieces can defend it. The isolated queen's pawn stands on d4 for White or d5 for Black.",
      es: "Un peón aislado no tiene peones propios en las columnas vecinas, así que solo las piezas pueden defenderlo. El peón de dama aislado está en d4 para las blancas o en d5 para las negras.",
    },
    {
      en: "Its owner gets space, open files and support points beside it. The plan is active: pieces to the centre, pressure on the king, or a timely pawn advance.",
      es: "Su dueño obtiene espacio, columnas abiertas y puntos de apoyo a su lado. El plan es activo: piezas al centro, presión sobre el rey o un avance del peón en buen momento.",
    },
    {
      en: "The other side blocks the pawn, which means placing a piece right in front of it, and trades minor pieces. You meet this structure in the Tarrasch Defence, the Queen's Gambit Accepted and the Panov Attack.",
      es: "El otro bando bloquea el peón, es decir, pone una pieza justo delante, y cambia piezas menores. Esta estructura aparece en la Defensa Tarrasch, el Gambito de Dama Aceptado y el Ataque Panov.",
    },
  ],
  examples: [
    {
      id: "structures-isolated-queen-pawn/example-1",
      fen: "rnbqkbnr/pp3ppp/4p3/2pp4/2PP4/2N5/PP2PPPP/R1BQKBNR w KQkq - 0 4",
      prompt: {
        en: "The Tarrasch Defence starts 1.d4 d5 2.c4 e6 3.Nc3 c5. See how Black gets the isolated pawn.",
        es: "La Defensa Tarrasch empieza con 1.d4 d5 2.c4 e6 3.Nc3 c5. Mira cómo las negras quedan con el peón aislado.",
      },
      line: ["cxd5", "exd5", "Nf3", "Nc6", "g3", "Nf6", "Bg2", "Be7", "O-O", "O-O", "Bg5", "cxd4", "Nxd4"],
      notes: [
        {
          en: "White trades on d5.",
          es: "Las blancas cambian en d5.",
        },
        {
          en: "Black's e-pawn moves to the d-file.",
          es: "El peón e negro pasa a la columna d.",
        },
        {
          en: "White develops.",
          es: "Las blancas se desarrollan.",
        },
        {
          en: "Black does too.",
          es: "Las negras también.",
        },
        {
          en: "The bishop will aim at d5.",
          es: "El alfil apuntará a d5.",
        },
        {
          en: "Black defends d5.",
          es: "Las negras defienden d5.",
        },
        {
          en: "Pressure on d5 begins.",
          es: "Empieza la presión sobre d5.",
        },
        {
          en: "Black prepares to castle.",
          es: "Las negras preparan el enroque.",
        },
        {
          en: "White castles.",
          es: "Las blancas enrocan.",
        },
        {
          en: "Black castles.",
          es: "Las negras enrocan.",
        },
        {
          en: "White attacks a defender of d5.",
          es: "Las blancas atacan a un defensor de d5.",
        },
        {
          en: "Black trades and isolates the d-pawn.",
          es: "Las negras cambian y dejan aislado el peón d.",
        },
        {
          en: "The knight blocks the pawn.",
          es: "El caballo bloquea el peón.",
        },
      ],
      squares: ["d5", "d4"],
      explanation: {
        en: "Black has no c- or e-pawn, so d5 is isolated. White blocks it on d4 and attacks it. Black relies on active pieces, the e-file and squares such as e4 and c4.",
        es: "Las negras no tienen peón c ni e, así que d5 está aislado. Las blancas lo bloquean en d4 y lo atacan. Las negras confían en piezas activas, la columna e y casillas como e4 y c4.",
      },
    },
    {
      id: "structures-isolated-queen-pawn/example-2",
      fen: "rnbqkb1r/pp3ppp/4pn2/3p4/2PP4/2N2N2/PP3PPP/R1BQKB1R b KQkq - 1 6",
      prompt: {
        en: "In the Panov Attack, 1.e4 c6 2.d4 d5 3.exd5 cxd5 4.c4, White is the one who accepts the isolated pawn.",
        es: "En el Ataque Panov, 1.e4 c6 2.d4 d5 3.exd5 cxd5 4.c4, son las blancas quienes aceptan el peón aislado.",
      },
      line: ["Be7", "cxd5", "Nxd5", "Bd3", "Nc6", "O-O", "O-O", "Re1"],
      notes: [
        {
          en: "Black develops.",
          es: "Las negras se desarrollan.",
        },
        {
          en: "White opens the c-file and keeps d4.",
          es: "Las blancas abren la columna c y conservan d4.",
        },
        {
          en: "The knight blocks the d-pawn.",
          es: "El caballo bloquea el peón d.",
        },
        {
          en: "The bishop aims at the king.",
          es: "El alfil apunta al rey.",
        },
        {
          en: "Black attacks d4.",
          es: "Las negras atacan d4.",
        },
        {
          en: "White castles.",
          es: "Las blancas enrocan.",
        },
        {
          en: "Black castles.",
          es: "Las negras enrocan.",
        },
        {
          en: "The rook takes the half-open e-file.",
          es: "La torre toma la columna e semiabierta.",
        },
      ],
      squares: ["d4", "d5", "e5"],
      explanation: {
        en: "White's pieces are active and e5 is a good square for a knight. Black holds d5 and hopes to trade pieces. The pawn is a strength while pieces are active and a weakness when they leave.",
        es: "Las piezas blancas son activas y e5 es una buena casilla para un caballo. Las negras controlan d5 y buscan cambios. El peón es una fuerza mientras hay piezas activas y una debilidad cuando desaparecen.",
      },
    },
  ],
  demonstration: {
    id: "structures-isolated-queen-pawn/demo",
    fen: "r1bq1rk1/1p2bppp/p1n1pn2/8/3P4/1BN2N2/PP3PPP/R1BQR1K1 w - - 3 11",
    prompt: {
      en: "This Queen's Gambit Accepted gives White the isolated pawn. Black has not blocked it yet. Push it.",
      es: "Este Gambito de Dama Aceptado les da a las blancas el peón aislado. Las negras todavía no lo bloquearon. Avánzalo.",
    },
    line: ["d5", "exd5", "Nxd5", "Nxd5", "Qxd5"],
    notes: [
      {
        en: "The pawn moves forward while no black piece stands in front of it.",
        es: "El peón avanza mientras ninguna pieza negra está delante.",
      },
      {
        en: "Black takes.",
        es: "Las negras toman.",
      },
      {
        en: "The knight recaptures in the centre.",
        es: "El caballo recupera en el centro.",
      },
      {
        en: "Black trades knights.",
        es: "Las negras cambian caballos.",
      },
      {
        en: "White's queen and rook are active, and the weak pawn is gone.",
        es: "La dama y la torre blancas están activas, y el peón débil ya no existe.",
      },
    ],
    squares: ["d5"],
    explanation: {
      en: "The break trades the weakness for open lines. White has slightly freer pieces, not a decisive attack.",
      es: "La ruptura cambia la debilidad por líneas abiertas. Las blancas tienen piezas algo más libres, no un ataque decisivo.",
    },
  },
  exercises: [
    {
      id: "structures-isolated-queen-pawn/blockade-square",
      stage: "guided",
      fen: "r1b1k2r/pp2bppp/2nqpn2/8/3P4/2N2N2/PP2BPPP/R1BQ1RK1 w kq - 3 10",
      prompt: {
        en: "This is an Alapin Sicilian and White has an isolated pawn on d4. Which square should Black control to block it?",
        es: "Esta es una Siciliana Alapin y las blancas tienen un peón aislado en d4. ¿Qué casilla deben controlar las negras para bloquearlo?",
      },
      idea: {
        en: "A blockade happens directly in front of the pawn.",
        es: "El bloqueo ocurre justo delante del peón.",
      },
      explanation: {
        en: "A piece on d5 stops the pawn for good, and no white pawn can chase it. White will try to play d5 before the blockade is firm.",
        es: "Una pieza en d5 frena el peón y ningún peón blanco puede echarla. Las blancas intentarán jugar d5 antes de que el bloqueo sea firme.",
      },
      options: [
        {
          id: "a",
          text: {
            en: "d5",
            es: "d5",
          },
        },
        {
          id: "b",
          text: {
            en: "e5",
            es: "e5",
          },
        },
        {
          id: "c",
          text: {
            en: "c4",
            es: "c4",
          },
        },
      ],
      correct: "a",
    },
    {
      id: "structures-isolated-queen-pawn/occupy-front",
      stage: "independent",
      fen: "r3k2r/p4ppp/1qN1bn2/3p4/5B2/2P1P3/P4PPP/R2QK2R w KQkq - 0 1",
      prompt: {
        en: "Black's d-pawn is isolated and your knight on c6 is attacked. Which retreat solves both questions?",
        es: "El peón d negro está aislado y tu caballo de c6 está atacado. ¿Qué retirada resuelve las dos cosas?",
      },
      idea: {
        en: "Stop the pawn with a piece that your own pawns protect.",
        es: "Frena el peón con una pieza que protejan tus propios peones.",
      },
      explanation: {
        en: "The knight blocks the isolated pawn, and the pawns on c3 and e3 protect it. From there it also attacks the bishop on e6. Other retreats leave the d-pawn free to advance.",
        es: "El caballo bloquea el peón aislado y los peones de c3 y e3 lo protegen. Desde ahí también ataca el alfil de e6. Otras retiradas dejan libre el avance del peón d.",
      },
      solutions: ["Nd4"],
    },
    {
      id: "structures-isolated-queen-pawn/support-point",
      stage: "independent",
      fen: "r1bq1rk1/pp2nppp/4pb2/3n4/3PB3/2N2N2/PP3PPP/R1BQR1K1 w - - 8 12",
      prompt: {
        en: "White's isolated pawn also gives support. Which knight move uses a square it protects on the kingside?",
        es: "El peón aislado blanco también da apoyo. ¿Qué jugada de caballo usa una casilla que él protege hacia el flanco de rey?",
      },
      idea: {
        en: "A pawn on d4 protects two squares. One of them is closer to Black's king.",
        es: "Un peón en d4 protege dos casillas. Una está más cerca del rey negro.",
      },
      explanation: {
        en: "The knight stands in the centre with support from d4 and looks at f7. White needs this activity, because in a quiet endgame the d-pawn would only be a target.",
        es: "El caballo queda en el centro con el apoyo de d4 y mira f7. Las blancas necesitan esa actividad, porque en un final tranquilo el peón d sería solo un objetivo.",
      },
      solutions: ["Ne5"],
      unique: false,
    },
    {
      id: "structures-isolated-queen-pawn/stop-the-break",
      stage: "assessment",
      fen: "r1bq1rk1/1p2bppp/p1n1pn2/8/P1BP4/2N2N2/1P2QPPP/R1BR2K1 b - - 2 11",
      prompt: {
        en: "White would like to push the d-pawn. Which knight moves strengthen Black's grip on the square in front of it?",
        es: "Las blancas quisieran avanzar el peón d. ¿Qué jugadas de caballo refuerzan el control negro de la casilla que está delante?",
      },
      idea: {
        en: "You can occupy the blockade square or add another guard to it.",
        es: "Puedes ocupar la casilla de bloqueo o añadirle otro defensor.",
      },
      explanation: {
        en: "From b4 the knight guards d5 and no a-pawn can chase it now that White has played a4. Going to d5 at once blocks the pawn directly. Both follow the same plan.",
        es: "Desde b4 el caballo defiende d5, y ya no hay a3 que lo eche porque las blancas jugaron a4. Ir a d5 enseguida bloquea el peón directamente. Las dos siguen el mismo plan.",
      },
      solutions: ["Nb4", "Nd5"],
      unique: false,
    },
    {
      id: "structures-isolated-queen-pawn/rook-ending",
      stage: "transfer",
      fen: "3r2k1/pp3pp1/7p/3p4/3R4/4P1P1/PP3P1P/6K1 w - - 0 1",
      prompt: {
        en: "Only rooks are left and Black's d-pawn is still isolated. What is White's plan?",
        es: "Solo quedan torres y el peón d negro sigue aislado. ¿Cuál es el plan de las blancas?",
      },
      idea: {
        en: "Keep the pawn where it is and ask which piece can join the attack.",
        es: "Mantén el peón donde está y piensa qué pieza puede sumarse al ataque.",
      },
      explanation: {
        en: "The rook blocks and attacks d5, while Black's rook is tied to its defence. The king can come through f1 and e2 and help. The advantage is small but only White can press.",
        es: "La torre bloquea y ataca d5, mientras la negra está atada a defenderlo. El rey puede acercarse por f1 y e2 para ayudar. La ventaja es pequeña, pero solo las blancas pueden presionar.",
      },
      options: [
        {
          id: "a",
          text: {
            en: "Trade rooks on d5 at once",
            es: "Cambiar torres en d5 enseguida",
          },
        },
        {
          id: "b",
          text: {
            en: "Move the rook away and let the pawn advance",
            es: "Apartar la torre y dejar avanzar el peón",
          },
        },
        {
          id: "c",
          text: {
            en: "Hold the blockade on d4 and bring the king to the centre",
            es: "Mantener el bloqueo en d4 y llevar el rey al centro",
          },
        },
      ],
      correct: "c",
    },
  ],
  summary: {
    en: "Owner: stay active and look for the d-pawn advance. Opponent: block the pawn, trade minor pieces and attack it later.",
    es: "Dueño: juega activo y busca el avance del peón d. Rival: bloquea el peón, cambia piezas menores y atácalo después.",
  },
};
export default isolatedQueenPawn;
