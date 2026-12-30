import type { Lesson } from "../../../../domain/pedagogy/curriculum.ts";

const openFiles: Lesson = {
  id: "positional-open-files",
  module: "positional",
  title: {
    en: "Open files",
    es: "Columnas abiertas",
  },
  objectives: [
    {
      en: "Place rooks on files where they can enter the enemy position.",
      es: "Colocar las torres en columnas por donde puedan entrar en la posición rival.",
    },
  ],
  prerequisites: ["fundamentals-piece-values"],
  concepts: ["open-files", "semi-open-files"],
  difficulty: 2,
  minutes: 14,
  intro: [
    {
      en: "An open file has no pawns. A semi-open file has only enemy pawns on it. Rooks need these files because their own pawns block them.",
      es: "Una columna abierta no tiene peones. Una semiabierta solo tiene peones rivales. Las torres necesitan esas columnas porque sus propios peones las bloquean.",
    },
    {
      en: "Owning the file is only the first step. The gain comes when a rook enters, often on the seventh rank, where many pawns still stand.",
      es: "Dominar la columna es solo el primer paso. La ganancia llega cuando una torre entra, muchas veces en la séptima fila, donde aún hay muchos peones.",
    },
    {
      en: "If every entry square is guarded, the open file may only lead to trades.",
      es: "Si todas las casillas de entrada están defendidas, la columna abierta puede llevar solo a cambios.",
    },
  ],
  examples: [
    {
      id: "positional-open-files/example-1",
      fen: "r4rk1/pp3ppp/4p3/3p4/3P4/4P3/PP3PPP/R4RK1 w - - 0 1",
      prompt: {
        en: "The c-file is the only open file. Both sides have two rooks.",
        es: "La columna c es la única abierta. Cada bando tiene dos torres.",
      },
      line: ["Rfc1", "Rfc8", "Kf1", "Kf8", "Ke2"],
      notes: [
        {
          en: "White takes the file first and threatens to enter on c7.",
          es: "Las blancas toman primero la columna y amenazan entrar en c7.",
        },
        {
          en: "Black contests the file, so c7 is guarded.",
          es: "Las negras disputan la columna, así que c7 queda defendida.",
        },
        {
          en: "With no way in yet, White brings the king closer.",
          es: "Como todavía no hay entrada, las blancas acercan el rey.",
        },
        {
          en: "Black does the same.",
          es: "Las negras hacen lo mismo.",
        },
        {
          en: "The king now guards d1, d2 and d3, so the rooks are free to act.",
          es: "El rey defiende ahora d1, d2 y d3, y las torres quedan libres.",
        },
      ],
      squares: ["c1", "c7", "c8"],
      explanation: {
        en: "White was first, but Black answered in time. A file is shared as long as both sides can put rooks on it.",
        es: "Las blancas llegaron primero, pero las negras respondieron a tiempo. Una columna se comparte mientras los dos bandos puedan poner torres en ella.",
      },
    },
    {
      id: "positional-open-files/example-2",
      fen: "3rrk2/ppb2ppp/2p2n2/8/8/2P2N2/PPB2PPP/3RRK2 w - - 0 1",
      prompt: {
        en: "The d- and e-files are both open and the position is symmetrical.",
        es: "Las columnas d y e están abiertas y la posición es simétrica.",
      },
      line: ["Rxd8", "Rxd8", "Rd1", "Rxd1+", "Bxd1"],
      notes: [
        {
          en: "White trades one pair of rooks.",
          es: "Las blancas cambian una pareja de torres.",
        },
        {
          en: "Black recaptures and holds the d-file.",
          es: "Las negras recuperan y dominan la columna d.",
        },
        {
          en: "White contests it at once.",
          es: "Las blancas la disputan enseguida.",
        },
        {
          en: "The last rooks leave the board.",
          es: "Las últimas torres salen del tablero.",
        },
        {
          en: "Only minor pieces and pawns remain.",
          es: "Solo quedan piezas menores y peones.",
        },
      ],
      squares: ["d1", "d8", "e7"],
      explanation: {
        en: "The kings guard e2 and e7, and each side can answer on the other file. Here the open files only led to trades and an equal endgame.",
        es: "Los reyes defienden e2 y e7, y cada bando puede responder en la otra columna. Aquí las columnas abiertas solo llevaron a cambios y a un final igualado.",
      },
    },
  ],
  demonstration: {
    id: "positional-open-files/demo",
    fen: "3r2k1/pp3pp1/4p2p/3p4/3P4/4P1P1/PP3P1P/2R3K1 w - - 0 1",
    prompt: {
      en: "White already owns the c-file. Enter with the rook and keep Black passive.",
      es: "Las blancas ya dominan la columna c. Entra con la torre y mantén pasivas a las negras.",
    },
    line: ["Rc7", "Rb8", "b4"],
    notes: [
      {
        en: "The rook reaches the seventh rank and attacks b7.",
        es: "La torre llega a la séptima fila y ataca b7.",
      },
      {
        en: "Black's rook must guard the pawn and becomes passive.",
        es: "La torre negra tiene que defender el peón y queda pasiva.",
      },
      {
        en: "White stops …a5, so the black pawns stay within reach of the rook.",
        es: "Las blancas impiden …a5, así que los peones negros siguen al alcance de la torre.",
      },
    ],
    squares: ["c7", "b7", "b4"],
    explanation: {
      en: "Compare the rooks: White's attacks, Black's only defends. That is what the open file gave White.",
      es: "Compara las torres: la blanca ataca y la negra solo defiende. Eso es lo que la columna abierta les dio a las blancas.",
    },
  },
  exercises: [
    {
      id: "positional-open-files/name-file",
      stage: "guided",
      fen: "r1bq1rk1/pp2bppp/2n1pn2/3p4/3P1B2/2NBPN2/PP3PPP/R2Q1RK1 b - - 4 9",
      prompt: {
        en: "This is the Exchange Slav. Which file is open, with no pawns of either colour?",
        es: "Esta es la Eslava del Cambio. ¿Qué columna está abierta, sin peones de ningún color?",
      },
      idea: {
        en: "Two pawns disappeared in the exchange on d5. Ask which files they came from.",
        es: "Dos peones desaparecieron de su columna con el cambio en d5. Pregúntate de cuál venían.",
      },
      explanation: {
        en: "White's c-pawn captured on d5 and Black's c-pawn recaptured, so the c-file is empty. The d- and e-files still have pawns.",
        es: "El peón c blanco capturó en d5 y el peón c negro recuperó, así que la columna c quedó vacía. En las columnas d y e todavía hay peones.",
      },
      options: [
        {
          id: "a",
          text: {
            en: "The c-file",
            es: "La columna c",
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
            en: "The e-file",
            es: "La columna e",
          },
        },
      ],
      correct: "a",
    },
    {
      id: "positional-open-files/pinned-target",
      stage: "independent",
      fen: "2r1k2r/1p2bppp/1pn1pn2/1B1pN3/3P1B2/P3P3/1P3PPP/1R2K2R w Kk - 0 1",
      prompt: {
        en: "The knight on c6 is pinned to the king. Which rook move adds pressure to it?",
        es: "El caballo de c6 está clavado contra el rey. ¿Qué jugada de torre aumenta la presión sobre él?",
      },
      idea: {
        en: "Look for the file without pawns and see who stands on it.",
        es: "Busca la columna sin peones y mira quién está en ella.",
      },
      explanation: {
        en: "The open c-file points straight at c6. Three white pieces now attack the pinned knight, and only the b7 pawn and the c8 rook guard it.",
        es: "La columna c abierta apunta directo a c6. Ahora tres piezas blancas atacan el caballo clavado, y solo lo defienden el peón de b7 y la torre de c8.",
      },
      solutions: ["Rc1"],
    },
    {
      id: "positional-open-files/seventh",
      stage: "independent",
      fen: "2r3k1/1p3pp1/p3p2p/8/8/1P2P1P1/P4P1P/3R2K1 w - - 0 1",
      prompt: {
        en: "Each side owns one open file. Which rook move enters Black's camp and hits a pawn?",
        es: "Cada bando domina una columna abierta. ¿Qué jugada de torre entra en el campo negro y ataca un peón?",
      },
      idea: {
        en: "The best entry rank is the one where pawns have not moved yet.",
        es: "La mejor fila de entrada es aquella donde los peones todavía no se han movido.",
      },
      explanation: {
        en: "On the seventh rank the rook attacks b7 and also looks at f7. Black must react, for example with …b5.",
        es: "En la séptima fila la torre ataca b7 y también mira f7. Las negras tienen que reaccionar, por ejemplo con …b5.",
      },
      solutions: ["Rd7"],
      unique: false,
    },
    {
      id: "positional-open-files/claim-it",
      stage: "assessment",
      fen: "r4rk1/pp2bppp/2n1p3/3p4/3P4/2N1PN2/PP3PPP/R4RK1 b - - 0 1",
      prompt: {
        en: "It is Black's move and nobody owns the open file yet. Which rook moves take it?",
        es: "Juegan las negras y nadie domina todavía la columna abierta. ¿Qué jugadas de torre la toman?",
      },
      idea: {
        en: "Count the pawns on every file and choose the empty one.",
        es: "Cuenta los peones de cada columna y elige la vacía.",
      },
      explanation: {
        en: "The c-file has no pawns. Either rook can take it, and the other one can join later to double.",
        es: "La columna c no tiene peones. Cualquiera de las dos torres puede tomarla, y la otra puede sumarse después para doblar.",
      },
      solutions: ["Rfc8", "Rac8"],
      unique: false,
    },
    {
      id: "positional-open-files/opening-file",
      stage: "transfer",
      fen: "r1bqkb1r/pppp1ppp/2n5/8/2Bpn3/5N2/PPP2PPP/RNBQ1RK1 w kq - 0 6",
      prompt: {
        en: "Black took the pawn on e4 and the king is still in the centre. Which move uses the file that just opened?",
        es: "Las negras tomaron el peón de e4 y su rey sigue en el centro. ¿Qué jugada usa la columna que se acaba de abrir?",
      },
      idea: {
        en: "A rook can look through an enemy piece at the king behind it.",
        es: "Una torre puede mirar a través de una pieza rival al rey que está detrás.",
      },
      explanation: {
        en: "The rook attacks the knight on e4, which is now pinned to the king on e8. Open files matter from the first moves when a king has not castled.",
        es: "La torre ataca el caballo de e4, que queda clavado contra el rey de e8. Las columnas abiertas importan desde las primeras jugadas cuando un rey no ha enrocado.",
      },
      solutions: ["Re1"],
    },
  ],
  summary: {
    en: "Find the file without pawns, put a rook on it, and look for an entry square with a target.",
    es: "Busca la columna sin peones, pon una torre en ella y encuentra una casilla de entrada con un objetivo.",
  },
};
export default openFiles;
