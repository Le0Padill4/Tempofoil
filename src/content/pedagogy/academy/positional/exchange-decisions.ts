import type { Lesson } from "../../../../domain/pedagogy/curriculum.ts";

const exchangeDecisions: Lesson = {
  id: "positional-exchange-decisions",
  module: "positional",
  title: {
    en: "Which pieces to trade",
    es: "Qué piezas cambiar",
  },
  objectives: [
    {
      en: "Decide a trade by comparing what each side keeps.",
      es: "Decidir un cambio comparando lo que conserva cada bando.",
    },
  ],
  prerequisites: ["positional-good-bad-bishops", "positional-weak-squares"],
  concepts: ["exchange-decisions"],
  difficulty: 3,
  minutes: 16,
  intro: [
    {
      en: "Two pieces of equal value are rarely equal on the board. Before a trade, ask which one was doing more work.",
      es: "Dos piezas del mismo valor rara vez valen lo mismo en el tablero. Antes de cambiar, pregúntate cuál trabajaba más.",
    },
    {
      en: "Common good reasons: you are cramped, you are ahead in material, you remove a key defender, or you give away your worst piece.",
      es: "Buenas razones habituales: tienes poco espacio, vas ganando material, eliminas a un defensor clave o entregas tu peor pieza.",
    },
    {
      en: "Look at the board after the trade, not only at the capture. New lines and new targets appear.",
      es: "Mira el tablero después del cambio, no solo la captura. Aparecen líneas y objetivos nuevos.",
    },
  ],
  examples: [
    {
      id: "positional-exchange-decisions/example-1",
      fen: "r1bqr1k1/pp2bpp1/2n2n1p/3p4/3N4/2N1B1P1/PP2PPBP/R2Q1RK1 w - - 2 12",
      prompt: {
        en: "In this Tarrasch Defence Black has an isolated pawn on d5. White plans a trade that changes the weakness.",
        es: "En esta Defensa Tarrasch las negras tienen un peón aislado en d5. Las blancas planean un cambio que transforma la debilidad.",
      },
      line: ["Rc1", "Bf8", "Nxc6", "bxc6", "Na4"],
      notes: [
        {
          en: "The rook takes the half-open c-file.",
          es: "La torre toma la columna c semiabierta.",
        },
        {
          en: "Black clears the e-file for the rook.",
          es: "Las negras despejan la columna e para la torre.",
        },
        {
          en: "White trades knights.",
          es: "Las blancas cambian caballos.",
        },
        {
          en: "Now c6 and d5 support each other, but c6 is on White's file.",
          es: "Ahora c6 y d5 se apoyan, pero c6 está en la columna blanca.",
        },
        {
          en: "The knight eyes c5, the square in front of the pawns.",
          es: "El caballo mira c5, la casilla delante de los peones.",
        },
      ],
      squares: ["c6", "c5", "c1"],
      explanation: {
        en: "White gave up the strong knight on d4 because the trade created a new target on c6 and a square on c5. A good trade has a purpose you can name.",
        es: "Las blancas entregaron el fuerte caballo de d4 porque el cambio creó un objetivo en c6 y una casilla en c5. Un buen cambio tiene un propósito que puedes nombrar.",
      },
    },
    {
      id: "positional-exchange-decisions/example-2",
      fen: "2rq1rk1/pp1bppb1/3p1np1/4n2p/3NP2P/1BN1BP2/PPPQ2P1/2KR3R w - - 0 13",
      prompt: {
        en: "Trading Black's fianchetto bishop is a typical plan against the Dragon. It is still not automatic.",
        es: "Cambiar el alfil negro de fianchetto es un plan típico contra el Dragón. Aun así, no es automático.",
      },
      line: ["Bh6", "Bxh6", "Qxh6", "Rxc3", "bxc3"],
      notes: [
        {
          en: "White offers the trade.",
          es: "Las blancas ofrecen el cambio.",
        },
        {
          en: "Black accepts and pulls the queen to h6.",
          es: "Las negras aceptan y llevan la dama a h6.",
        },
        {
          en: "The queen is near the king but far from c3.",
          es: "La dama está cerca del rey, pero lejos de c3.",
        },
        {
          en: "Black gives a rook for the knight.",
          es: "Las negras dan una torre por el caballo.",
        },
        {
          en: "White's king has a broken shelter.",
          es: "El refugio del rey blanco queda roto.",
        },
      ],
      squares: ["h6", "c3", "c1"],
      explanation: {
        en: "The trade removed a defender of Black's king but also moved White's queen away. Both sides have chances. After every trade, check what your own piece stopped doing.",
        es: "El cambio quitó un defensor del rey negro, pero también alejó a la dama blanca. Los dos bandos tienen posibilidades. Tras cada cambio, revisa qué dejó de hacer tu propia pieza.",
      },
    },
  ],
  demonstration: {
    id: "positional-exchange-decisions/demo",
    fen: "rnbq1rk1/ppp1bpp1/4pn1p/3p4/2PP3B/2N1PN2/PP3PPP/R2QKB1R b KQ - 1 7",
    prompt: {
      en: "Black has less space in the Queen's Gambit Declined. Lasker's idea is to trade several pieces at once.",
      es: "Las negras tienen menos espacio en el Gambito de Dama Rehusado. La idea de Lasker es cambiar varias piezas seguidas.",
    },
    line: ["Ne4", "Bxe7", "Qxe7", "cxd5", "Nxc3", "bxc3", "exd5"],
    notes: [
      {
        en: "The knight offers two trades.",
        es: "El caballo ofrece dos cambios.",
      },
      {
        en: "Bishops leave the board.",
        es: "Salen los alfiles.",
      },
      {
        en: "The queen gets out of the back rank.",
        es: "La dama sale de la última fila.",
      },
      {
        en: "White opens the centre.",
        es: "Las blancas abren el centro.",
      },
      {
        en: "Knights leave the board too.",
        es: "También salen los caballos.",
      },
      {
        en: "White gets a stronger centre.",
        es: "Las blancas obtienen un centro más fuerte.",
      },
      {
        en: "The bishop on c8 is free again.",
        es: "El alfil de c8 vuelve a estar libre.",
      },
    ],
    squares: ["e4", "e7", "c8"],
    explanation: {
      en: "Two pairs of pieces are gone and Black's remaining pieces have enough room. White has a pawn centre in return.",
      es: "Salieron dos parejas de piezas y las negras tienen sitio para las que quedan. A cambio, las blancas tienen un centro de peones.",
    },
  },
  exercises: [
    {
      id: "positional-exchange-decisions/remove-guard",
      stage: "guided",
      fen: "r2q1rk1/pb1n1pbp/1p1p2p1/7n/3BP3/3B1P2/PP1QN1PP/R3RNK1 w - - 0 1",
      prompt: {
        en: "One black piece is the main guard of the dark squares near the king. Which trade removes it?",
        es: "Una pieza negra es la principal defensora de las casillas oscuras junto al rey. ¿Qué cambio la elimina?",
      },
      idea: {
        en: "Your dark-squared bishop already looks along the same diagonal.",
        es: "Tu alfil de casillas oscuras ya mira por la misma diagonal.",
      },
      explanation: {
        en: "Without that bishop, d6 is easier to attack and the squares around g7 lose a defender. If White waits, Black can take on d4 or play …Ne5 with better chances.",
        es: "Sin ese alfil, d6 es más fácil de atacar y las casillas cercanas a g7 pierden un defensor. Si las blancas esperan, las negras pueden tomar en d4 o jugar …Ne5 con mejores posibilidades.",
      },
      solutions: ["Bxg7"],
    },
    {
      id: "positional-exchange-decisions/win-the-square",
      stage: "independent",
      fen: "r2q1rk1/pp2bppp/2np1n2/4p1B1/4P3/2N2N2/PPP2PPP/R2Q1RK1 w - - 0 1",
      prompt: {
        en: "White wants a strong knight on d5. Which trade removes the black knight that guards that square?",
        es: "Las blancas quieren un caballo fuerte en d5. ¿Qué cambio elimina al caballo negro que defiende esa casilla?",
      },
      idea: {
        en: "Remove the piece that guards the hole, even if it costs a bishop.",
        es: "Elimina la pieza que defiende el agujero, aunque cueste un alfil.",
      },
      explanation: {
        en: "After …Bxf6, Nd5 stands on the hole and Black's bishop on f6 can never challenge it, because d5 is a light square. Black needs another move, …Ne7, to challenge the knight.",
        es: "Tras …Bxf6, Nd5 ocupa el agujero y el alfil negro de f6 nunca podrá disputarlo, porque d5 es una casilla clara. Las negras necesitan otra jugada, …Ne7, para disputar el caballo.",
      },
      solutions: ["Bxf6"],
    },
    {
      id: "positional-exchange-decisions/into-pawn-ending",
      stage: "independent",
      fen: "8/3rk3/8/4K3/4P3/8/3R4/8 w - - 0 1",
      prompt: {
        en: "White is a pawn up with rooks on the board. Which trade gives a winning pawn ending?",
        es: "Las blancas tienen un peón de más y hay torres en el tablero. ¿Qué cambio lleva a un final de peones ganado?",
      },
      idea: {
        en: "Imagine the board without rooks. Is your king in front of the pawn?",
        es: "Imagina el tablero sin torres. ¿Está tu rey delante del peón?",
      },
      explanation: {
        en: "After …Kxd7, Kf6 takes the square the pawn needs and the king leads it home. A trade when you are ahead is good only if the resulting ending really wins, so always check it.",
        es: "Tras …Kxd7, Kf6 domina las casillas que el peón necesita y el rey lo acompaña hasta coronar. Cambiar cuando vas ganando es bueno solo si el final resultante gana de verdad, así que compruébalo siempre.",
      },
      solutions: ["Rxd7+"],
    },
    {
      id: "positional-exchange-decisions/iqp-trades",
      stage: "assessment",
      fen: "r1bq1rk1/pp2bppp/2n1p3/3n4/3P4/2NB1N2/PP3PPP/R1BQ1RK1 w - - 4 10",
      prompt: {
        en: "White has an isolated pawn on d4 and active pieces. As a general guide, which trades does Black want?",
        es: "Las blancas tienen un peón aislado en d4 y piezas activas. Como guía general, ¿qué cambios quieren las negras?",
      },
      idea: {
        en: "Think about who needs pieces for an attack and who wants a quiet ending.",
        es: "Piensa quién necesita piezas para atacar y quién quiere un final tranquilo.",
      },
      explanation: {
        en: "Each minor piece that leaves takes some of White's activity with it, while the pawn on d4 still needs care. White, for the same reason, usually keeps pieces on.",
        es: "Cada pieza menor que sale se lleva parte de la actividad blanca, mientras el peón de d4 sigue necesitando cuidado. Por la misma razón, las blancas suelen conservar piezas.",
      },
      options: [
        {
          id: "a",
          text: {
            en: "None, because White's attack grows with fewer pieces",
            es: "Ninguno, porque el ataque blanco crece con menos piezas",
          },
        },
        {
          id: "b",
          text: {
            en: "Only pawns, to free the pawn on d4",
            es: "Solo peones, para liberar el peón de d4",
          },
        },
        {
          id: "c",
          text: {
            en: "Minor pieces, because the attack fades and d4 stays weak",
            es: "Piezas menores, porque el ataque se apaga y d4 sigue débil",
          },
        },
      ],
      correct: "c",
    },
    {
      id: "positional-exchange-decisions/queen-trade",
      stage: "transfer",
      fen: "rnbqkb1r/1p3ppp/p3pn2/2P5/2B5/4PN2/PP3PPP/RNBQ1RK1 b kq - 0 7",
      prompt: {
        en: "White has just taken on c5. Which trade lets Black win the pawn back without problems for the queen?",
        es: "Las blancas acaban de tomar en c5. ¿Qué cambio permite a las negras recuperar el peón sin problemas para la dama?",
      },
      idea: {
        en: "The d-file is open and the queens face each other.",
        es: "La columna d está abierta y las damas se miran.",
      },
      explanation: {
        en: "After Rxd1 Bxc5 material is level and the position is quiet. Black is not behind in anything important, so a queen trade is comfortable.",
        es: "Tras Rxd1 Bxc5 el material está igualado y la posición es tranquila. Las negras no están atrasadas en nada importante, así que el cambio de damas es cómodo.",
      },
      solutions: ["Qxd1"],
      unique: false,
    },
  ],
  summary: {
    en: "Before trading, name what you gain and look at the pieces that stay.",
    es: "Antes de cambiar, nombra lo que ganas y mira las piezas que se quedan.",
  },
};
export default exchangeDecisions;
