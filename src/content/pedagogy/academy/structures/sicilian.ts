import type { Lesson } from "../../../../domain/pedagogy/curriculum.ts";

const sicilian: Lesson = {
  id: "structures-sicilian",
  module: "structures",
  title: {
    en: "Sicilian structures",
    es: "Estructuras de la Siciliana",
  },
  objectives: [
    {
      en: "Match each Sicilian pawn setup with the plans of both sides.",
      es: "Relacionar cada esquema de peones de la Siciliana con los planes de los dos bandos.",
    },
  ],
  prerequisites: ["structures-backward-pawns"],
  concepts: ["sicilian-structures", "pawn-breaks"],
  difficulty: 4,
  minutes: 18,
  intro: [
    {
      en: "In the Open Sicilian White trades the d-pawn for Black's c-pawn. White gets the half-open d-file and faster development. Black gets the half-open c-file and an extra centre pawn.",
      es: "En la Siciliana Abierta las blancas cambian el peón d por el peón c negro. Las blancas obtienen la columna d semiabierta y mejor desarrollo. Las negras, la columna c semiabierta y un peón central más.",
    },
    {
      en: "Black's key break is …d5. When it works, Black usually solves the opening problems. White tries to prevent it or to attack before it comes.",
      es: "La ruptura clave de las negras es …d5. Cuando funciona, suelen resolver los problemas de la apertura. Las blancas intentan evitarla o atacar antes de que llegue.",
    },
    {
      en: "The pawn setup tells you the plan. In the Dragon it is …g6, in the Najdorf often …e5, and against the Maroczy Bind, with white pawns on c4 and e4, Black must fight for space.",
      es: "El esquema de peones indica el plan. En el Dragón es …g6, en la Najdorf muchas veces …e5, y contra el Maroczy, con peones blancos en c4 y e4, las negras deben luchar por espacio.",
    },
  ],
  examples: [
    {
      id: "structures-sicilian/example-1",
      fen: "rnbqkbnr/pp2pppp/3p4/2p5/4P3/5N2/PPPP1PPP/RNBQKB1R w KQkq - 0 3",
      prompt: {
        en: "The Dragon starts 1.e4 c5 2.Nf3 d6 3.d4 cxd4 4.Nxd4 Nf6 5.Nc3 g6. Follow the pawns first.",
        es: "El Dragón empieza con 1.e4 c5 2.Nf3 d6 3.d4 cxd4 4.Nxd4 Nf6 5.Nc3 g6. Sigue primero los peones.",
      },
      line: ["d4", "cxd4", "Nxd4", "Nf6", "Nc3", "g6", "Be3", "Bg7", "f3", "O-O"],
      notes: [
        {
          en: "White opens the centre.",
          es: "Las blancas abren el centro.",
        },
        {
          en: "Black trades a wing pawn for a centre pawn.",
          es: "Las negras cambian un peón de flanco por uno central.",
        },
        {
          en: "The knight is active on d4.",
          es: "El caballo es activo en d4.",
        },
        {
          en: "Black attacks e4.",
          es: "Las negras atacan e4.",
        },
        {
          en: "White defends it.",
          es: "Las blancas lo defienden.",
        },
        {
          en: "The bishop will use the long diagonal.",
          es: "El alfil usará la diagonal larga.",
        },
        {
          en: "White prepares Qd2 and long castling.",
          es: "Las blancas preparan Qd2 y el enroque largo.",
        },
        {
          en: "The bishop looks at d4 and c3.",
          es: "El alfil mira d4 y c3.",
        },
        {
          en: "White supports e4 and stops …Ng4.",
          es: "Las blancas apoyan e4 y evitan …Ng4.",
        },
        {
          en: "Black castles into the attack, trusting the counterplay.",
          es: "Las negras enrocan hacia el ataque, confiando en su contrajuego.",
        },
      ],
      squares: ["g7", "d4", "c8"],
      explanation: {
        en: "White attacks with the h-pawn. Black attacks along the c-file with the help of the g7 bishop, or breaks with …d5. Speed matters more than pawns.",
        es: "Las blancas atacan con el peón h. Las negras atacan por la columna c con ayuda del alfil de g7, o rompen con …d5. La velocidad importa más que los peones.",
      },
    },
    {
      id: "structures-sicilian/example-2",
      fen: "r1bqkbnr/pp1ppp1p/2n3p1/8/3NP3/8/PPP2PPP/RNBQKB1R w KQkq - 0 5",
      prompt: {
        en: "In the Accelerated Dragon, 1.e4 c5 2.Nf3 Nc6 3.d4 cxd4 4.Nxd4 g6, White can set up the Maroczy Bind.",
        es: "En el Dragón Acelerado, 1.e4 c5 2.Nf3 Nc6 3.d4 cxd4 4.Nxd4 g6, las blancas pueden armar el Maroczy.",
      },
      line: ["c4", "Nf6", "Nc3", "d6", "Be2", "Nxd4", "Qxd4", "Bg7"],
      notes: [
        {
          en: "Both c4 and e4 now control d5.",
          es: "Ahora c4 y e4 controlan d5.",
        },
        {
          en: "Black attacks e4.",
          es: "Las negras atacan e4.",
        },
        {
          en: "White defends and adds control of d5.",
          es: "Las blancas defienden y suman control sobre d5.",
        },
        {
          en: "Black opens the c8 bishop.",
          es: "Las negras abren el alfil de c8.",
        },
        {
          en: "White develops quietly.",
          es: "Las blancas se desarrollan con calma.",
        },
        {
          en: "Black trades a piece to get more room.",
          es: "Las negras cambian una pieza para tener más sitio.",
        },
        {
          en: "White recaptures.",
          es: "Las blancas recuperan.",
        },
        {
          en: "The bishop now looks at White's queen behind the knight.",
          es: "El alfil mira ahora a la dama blanca detrás del caballo.",
        },
      ],
      squares: ["c4", "e4", "d5"],
      explanation: {
        en: "White has space and slows down …d5. Black trades pieces and prepares …a6 with …b5, or plays on the dark squares. The rule that …d5 frees Black does not work easily here.",
        es: "Las blancas tienen espacio y dificultan …d5. Las negras cambian piezas y preparan …a6 con …b5, o juegan en casillas oscuras. Aquí la idea liberadora …d5 no es fácil de lograr.",
      },
    },
  ],
  demonstration: {
    id: "structures-sicilian/demo",
    fen: "r1bq1rk1/pp2ppbp/2np1np1/8/3NP3/2N1BP2/PPPQ2PP/2KR1B1R b - - 4 9",
    prompt: {
      en: "White has castled long without stopping the central break. Play Black.",
      es: "Las blancas enrocaron largo sin evitar la ruptura central. Juega con negras.",
    },
    line: ["d5", "exd5", "Nxd5", "Nxc6", "bxc6"],
    notes: [
      {
        en: "The break opens the centre before the kingside attack starts.",
        es: "La ruptura abre el centro antes de que empiece el ataque en el flanco de rey.",
      },
      {
        en: "White accepts.",
        es: "Las blancas aceptan.",
      },
      {
        en: "The knight centralises and opens the g7 bishop.",
        es: "El caballo se centraliza y abre el alfil de g7.",
      },
      {
        en: "White trades knights.",
        es: "Las blancas cambian caballos.",
      },
      {
        en: "Black gets the half-open b-file towards White's king.",
        es: "Las negras obtienen la columna b semiabierta hacia el rey blanco.",
      },
    ],
    squares: ["d5", "g7", "b8"],
    explanation: {
      en: "Black's pawns changed, but every piece gained a line. If White wants to avoid this, 9.Bc4 controls d5 first.",
      es: "Los peones negros cambiaron, pero cada pieza ganó una línea. Si las blancas quieren evitarlo, 9.Bc4 controla antes d5.",
    },
  },
  exercises: [
    {
      id: "structures-sicilian/files",
      stage: "guided",
      fen: "rnbqkb1r/1p2pppp/p2p1n2/8/3NP3/2N5/PPP2PPP/R1BQKB1R w KQkq - 0 6",
      prompt: {
        en: "After the trade on d4, which half-open file does each side have?",
        es: "Después del cambio en d4, ¿qué columna semiabierta tiene cada bando?",
      },
      idea: {
        en: "A side's half-open file is the one where its own pawn disappeared.",
        es: "La columna semiabierta de un bando es aquella donde desapareció su propio peón.",
      },
      explanation: {
        en: "White's d-pawn and Black's c-pawn are gone. White's pieces press d6 and Black's rook will often stand on c8.",
        es: "Ya no están el peón d blanco ni el c negro. Las piezas blancas presionan d6 y la torre negra irá muchas veces a c8.",
      },
      options: [
        {
          id: "a",
          text: {
            en: "White the c-file, Black the d-file",
            es: "Las blancas la c, las negras la d",
          },
        },
        {
          id: "b",
          text: {
            en: "White the d-file, Black the c-file",
            es: "Las blancas la d, las negras la c",
          },
        },
        {
          id: "c",
          text: {
            en: "Both the e-file",
            es: "Los dos la e",
          },
        },
      ],
      correct: "b",
    },
    {
      id: "structures-sicilian/meet-the-wing",
      stage: "independent",
      fen: "r1bq1rk1/pp1pppbp/2n2np1/8/3NP2P/2N1BP2/PPP3P1/R2QKB1R b KQ - 0 1",
      prompt: {
        en: "White started a flank attack with the h-pawn, but the king is still on e1. What is the best reaction?",
        es: "Las blancas empezaron un ataque de flanco con el peón h, pero su rey sigue en e1. ¿Cuál es la mejor reacción?",
      },
      idea: {
        en: "A wing attack is often met in the centre.",
        es: "A un ataque de flanco se le suele responder en el centro.",
      },
      explanation: {
        en: "Black's d-pawn is still on d7, so it reaches d5 in one step. The centre opens while White's king is there, and the g7 bishop becomes strong. Slower moves give White time for h5.",
        es: "El peón d negro sigue en d7, así que llega a d5 de una vez. El centro se abre con el rey blanco ahí y el alfil de g7 se vuelve fuerte. Jugadas más lentas dan tiempo a h5.",
      },
      solutions: ["d5"],
    },
    {
      id: "structures-sicilian/set-the-bind",
      stage: "independent",
      fen: "rnbqkbnr/1p1p1ppp/p3p3/8/3NP3/8/PPP2PPP/RNBQKB1R w KQkq - 0 5",
      prompt: {
        en: "Black has not attacked e4 yet. Which pawn move sets up the bind against …d5?",
        es: "Las negras todavía no atacaron e4. ¿Qué jugada de peón arma el control contra …d5?",
      },
      idea: {
        en: "Add a second pawn that controls the central square Black wants.",
        es: "Suma un segundo peón que controle la casilla central que quieren las negras.",
      },
      explanation: {
        en: "The pawns on c4 and e4 both guard d5. White must play it before Nc3, because the knight would block the c-pawn. Other development is fine too, but it does not create the bind.",
        es: "Los peones de c4 y e4 defienden d5. Hay que jugarlo antes de Nc3, porque el caballo taparía el peón c. Otros desarrollos también son buenos, pero no crean este control.",
      },
      solutions: ["c4"],
      unique: false,
    },
    {
      id: "structures-sicilian/storm",
      stage: "assessment",
      fen: "r2q1rk1/1p1nbppp/p2pbn2/4p3/4P3/1NN1BP2/PPPQ2PP/2KR1B1R w - - 5 11",
      prompt: {
        en: "In this English Attack the kings are on opposite sides. Which pawn move starts White's storm and prepares to chase the knight on f6?",
        es: "En este Ataque Inglés los reyes están en lados opuestos. ¿Qué jugada de peón inicia el asalto blanco y prepara echar al caballo de f6?",
      },
      idea: {
        en: "The f3 pawn already supports the square you need.",
        es: "El peón de f3 ya apoya la casilla que necesitas.",
      },
      explanation: {
        en: "Next g5 will push the f6 knight, a guard of d5. Black answers with …b5 and …b4 on the other wing. The same pawn move gains space and fights for d5.",
        es: "Luego g5 echará al caballo de f6, un defensor de d5. Las negras responden con …b5 y …b4 en el otro flanco. La misma jugada gana espacio y lucha por d5.",
      },
      solutions: ["g4"],
      unique: false,
    },
    {
      id: "structures-sicilian/rook-on-c",
      stage: "transfer",
      fen: "2rq1rk1/pp1bppb1/3p1np1/4n1Bp/3NP2P/1BN2P2/PPPQ2P1/2KR3R b - - 1 13",
      prompt: {
        en: "Play Black in the Dragon. Which rook move uses the half-open file to defend along the rank and prepare to double?",
        es: "Juega con negras en el Dragón. ¿Qué jugada de torre usa la columna semiabierta para defender por la fila y preparar doblar torres?",
      },
      idea: {
        en: "From the right square the rook also watches the bishop on g5.",
        es: "Desde la casilla correcta, la torre también vigila el alfil de g5.",
      },
      explanation: {
        en: "The rook looks sideways at d5 and g5 and leaves c8 free for the queen or the other rook. Black's half-open c-file works for attack and defence at once.",
        es: "La torre mira de costado d5 y g5 y deja c8 libre para la dama o la otra torre. La columna c semiabierta sirve a la vez para atacar y defender.",
      },
      solutions: ["Rc5"],
      unique: false,
    },
  ],
  summary: {
    en: "Look at Black's d- and e-pawns, ask whether …d5 is possible, and compare the speed of both attacks.",
    es: "Mira los peones d y e negros, pregúntate si …d5 es posible y compara la velocidad de los dos ataques.",
  },
};
export default sicilian;
