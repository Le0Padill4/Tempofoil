import type { Concept } from "../../../domain/pedagogy/concept.ts";

export const sacrificeConcepts: Concept[] = [
  {
    id: "tactical-sacrifice",
    category: "sacrifice",
    name: { en: "Tactical sacrifice", es: "Sacrificio táctico" },
    difficulty: 3,
    prerequisites: ["calculation-trees", "mating-patterns"],
    objective: {
      en: "Give material only when a calculated line gives back more.",
      es: "Entregar material solo cuando una línea calculada devuelve más.",
    },
    explanation: {
      en: "A tactical sacrifice gives up material for a result you can calculate: mate, a bigger material gain or a forced draw. It depends on concrete details, such as which defenders can reach the king. Check the replies one by one, including declining the offer. If you cannot see the end, it is a gamble or another type of sacrifice.",
      es: "Un sacrificio táctico entrega material por un resultado que puedes calcular: mate, una ganancia mayor o tablas forzadas. Depende de detalles concretos, como qué defensores llegan al rey. Revisa las respuestas una por una, incluido rechazar la oferta. Si no ves el final, es una apuesta u otro tipo de sacrificio.",
    },
    patterns: [
      {
        en: "The enemy king has few defenders and you have several pieces near it.",
        es: "El rey rival tiene pocos defensores y tú tienes varias piezas cerca.",
      },
      {
        en: "For the bishop sacrifice on h7: bishop, knight to g5 and queen to h5, with no black knight on f6.",
        es: "Para el sacrificio de alfil en h7: alfil, caballo a g5 y dama a h5, sin caballo negro en f6.",
      },
    ],
    examples: [
      {
        fen: "r1bq1rk1/pppn1ppp/2n1p3/3pP3/1b1P4/2NB1N2/PPP2PPP/R1BQK2R w KQ - 0 1",
        line: ["Bxh7+", "Kxh7", "Ng5+", "Kg8", "Qh5"],
        squares: ["h7", "g5", "h5", "g8", "f6"],
        note: {
          en: "This is the Greek gift. No black minor piece guards h7 or controls g5. After Qh5 White threatens mate on h7, and Black must give up the queen to prevent it.",
          es: "Es el regalo griego. Ninguna pieza menor negra defiende h7 ni controla g5. Tras Qh5 las blancas amenazan mate en h7 y las negras deben entregar la dama para evitarlo.",
        },
      },
    ],
    counterexamples: [
      {
        fen: "r1bqr1k1/pppnbppp/5n2/3p2B1/3P4/2NBPN2/PP3PPP/R2QK2R w KQ - 5 9",
        line: ["Bxh7+", "Nxh7"],
        squares: ["h7", "f6", "d3"],
        note: {
          en: "The bishop also aims at h7 here, but the black knight on f6 protects that square. It simply takes the bishop, and White has only one pawn for the piece.",
          es: "Aquí el alfil también apunta a h7, pero el caballo negro de f6 protege esa casilla. Captura el alfil sin más y las blancas solo tienen un peón por la pieza.",
        },
      },
    ],
    misconceptions: [
      {
        en: "Thinking that a sacrifice is good because it is beautiful or surprising.",
        es: "Creer que un sacrificio es bueno por ser bello o sorprendente.",
      },
      { en: "Thinking that the opponent will always accept.", es: "Creer que el rival siempre aceptará." },
    ],
    assessment: [
      {
        en: "Shows the main line and the refusal before sacrificing.",
        es: "Muestra la línea principal y el rechazo antes de sacrificar.",
      },
      {
        en: "Rejects a typical sacrifice when one defender is in place.",
        es: "Descarta un sacrificio típico cuando hay un defensor en su lugar.",
      },
    ],
    related: ["decoy", "king-safety", "positional-sacrifice"],
  },
  {
    id: "positional-sacrifice",
    category: "sacrifice",
    name: { en: "Positional sacrifice", es: "Sacrificio posicional" },
    difficulty: 5,
    prerequisites: ["positional-compensation", "strategic-planning"],
    objective: {
      en: "Give material for lasting advantages and explain why they are enough.",
      es: "Entregar material por ventajas duraderas y explicar por qué alcanzan.",
    },
    explanation: {
      en: "A positional sacrifice has no immediate forced gain. You give a pawn or more for something that lasts, such as open lines, control of key squares or a cramped opponent. You cannot calculate it to the end, so you judge it by the plans of both sides. Ask what happens if the opponent gives the material back.",
      es: "Un sacrificio posicional no tiene una ganancia forzada inmediata. Entregas un peón o más por algo que dura, como líneas abiertas, control de casillas clave o un rival sin espacio. No se puede calcular hasta el final, así que lo juzgas por los planes de ambos bandos. Pregunta qué pasa si el rival devuelve el material.",
    },
    patterns: [
      {
        en: "Your opponent would need many moves to use the extra pawn.",
        es: "Tu rival necesitaría muchas jugadas para aprovechar el peón de más.",
      },
      {
        en: "One of your pieces gets a long open line that nobody can challenge soon.",
        es: "Una de tus piezas obtiene una línea abierta y larga que nadie puede disputar pronto.",
      },
    ],
    examples: [
      {
        fen: "rnbqkb1r/ppp2ppp/4pn2/8/2pP4/6P1/PP2PPBP/RNBQK1NR w KQkq - 0 5",
        line: ["Nf3"],
        squares: ["g2", "b7", "c4", "f3"],
        note: {
          en: "In the Open Catalan White lets Black keep the pawn on c4 for a while. In return the bishop on g2 presses along the diagonal to b7, and Black has trouble developing the queenside.",
          es: "En la Catalana abierta las blancas dejan que las negras conserven un tiempo el peón de c4. A cambio, el alfil de g2 presiona la diagonal hasta b7 y a las negras les cuesta desarrollar el flanco de dama.",
        },
      },
    ],
    counterexamples: [
      {
        fen: "rnbqkbnr/pppp1ppp/8/8/2B1P3/8/PB3PPP/RN1QK1NR b KQkq - 0 5",
        line: ["d5", "Bxd5", "Nf6", "Bxf7+", "Kxf7", "Qxd8", "Bb4+", "Qd2", "Bxd2+", "Nxd2"],
        squares: ["b2", "c4", "d5", "b4"],
        note: {
          en: "In the Danish Gambit White gives two pawns for two strong bishops. Black returns material with …d5, the queens come off and the game is level. The compensation did not last.",
          es: "En el Gambito Danés las blancas dan dos peones por dos alfiles fuertes. Las negras devuelven material con …d5, se cambian las damas y el juego queda igualado. La compensación no duró.",
        },
      },
    ],
    misconceptions: [
      {
        en: "Thinking that it is the same as a gamble. A good one rests on concrete, lasting features.",
        es: "Creer que es lo mismo que una apuesta. Uno bueno se apoya en ventajas concretas y duraderas.",
      },
      {
        en: "Thinking that you must win the material back quickly.",
        es: "Creer que hay que recuperar el material enseguida.",
      },
    ],
    assessment: [
      {
        en: "Names the lasting advantage received for the material.",
        es: "Nombra la ventaja duradera que recibe por el material.",
      },
      {
        en: "Considers how the opponent could return the material.",
        es: "Considera cómo podría el rival devolver el material.",
      },
    ],
    related: ["exchange-sacrifice", "initiative", "tactical-sacrifice"],
  },
  {
    id: "exchange-sacrifice",
    category: "sacrifice",
    name: { en: "Exchange sacrifice", es: "Sacrificio de calidad" },
    difficulty: 5,
    prerequisites: ["positional-compensation", "exchange-decisions"],
    objective: {
      en: "Judge when a rook is worth giving for a knight or a bishop.",
      es: "Evaluar cuándo conviene dar una torre por un caballo o un alfil.",
    },
    explanation: {
      en: "Here the exchange means the difference between a rook and a minor piece. You can sacrifice it to break the pawns around a king, remove a key defender or gain control of important squares. It works best when enemy rooks have no open files. If the structure stays healthy, you have only lost material.",
      es: "La calidad es la diferencia entre una torre y una pieza menor. Puedes sacrificarla para romper los peones que cubren al rey, eliminar un defensor clave o dominar casillas importantes. Funciona mejor cuando las torres rivales no tienen columnas abiertas. Si la estructura rival sigue sana, solo perdiste material.",
    },
    patterns: [
      {
        en: "Your rook can take a knight that protects the king, and a pawn must recapture.",
        es: "Tu torre puede capturar un caballo que protege al rey y debe recapturar un peón.",
      },
      {
        en: "Your minor pieces are ready to use the squares that become weak.",
        es: "Tus piezas menores están listas para usar las casillas que se debilitan.",
      },
    ],
    examples: [
      {
        fen: "r1b2rk1/ppq3p1/2nbp1Bp/3p3n/3P3B/5N2/PPQ1NPPP/R4RK1 b - - 1 15",
        line: ["Rxf3", "gxf3", "Bxh2+", "Kg2", "Nf4+"],
        squares: ["f3", "h2", "g1", "f4"],
        note: {
          en: "A typical idea in the French Tarrasch. Black removes the knight that guards h2, takes that pawn and leaves the white king without cover. This is the engine's first choice here. It still slightly prefers White, but the exposed king gives Black real practical play.",
          es: "Una idea típica de la Francesa Tarrasch. Las negras eliminan el caballo que cuida h2, capturan ese peón y dejan al rey blanco sin cobertura. Es la primera opción del motor aquí. Aún prefiere un poco a las blancas, pero el rey expuesto da a las negras juego práctico real.",
        },
      },
    ],
    counterexamples: [
      {
        fen: "2rq1rk1/pp1bppbp/3p1np1/4n1B1/3NP3/1BN2P2/PPPQ2PP/2KR3R b - - 10 12",
        line: ["Rxc3", "Qxc3"],
        squares: ["c3", "d2", "b2", "c2"],
        note: {
          en: "The capture on c3 is famous in the Sicilian, but here the queen recaptures. White's pawns stay intact and the king is safe, so Black has too little. The move …Nc4 was better.",
          es: "La captura en c3 es famosa en la Siciliana, pero aquí recaptura la dama. Los peones blancos siguen intactos y el rey está seguro, así que las negras reciben muy poco. Era mejor …Nc4.",
        },
      },
    ],
    misconceptions: [
      {
        en: "Thinking that a typical sacrifice works in every similar position. The recapture matters.",
        es: "Creer que un sacrificio típico funciona en toda posición parecida. Importa con qué se recaptura.",
      },
      {
        en: "Thinking that a rook is always stronger than a minor piece.",
        es: "Creer que una torre siempre es más fuerte que una pieza menor.",
      },
    ],
    assessment: [
      {
        en: "Names what is damaged or gained in return for the exchange.",
        es: "Nombra qué se daña o qué se gana a cambio de la calidad.",
      },
      {
        en: "Checks which piece will recapture before sacrificing.",
        es: "Comprueba qué pieza recapturará antes de sacrificar.",
      },
    ],
    related: ["positional-sacrifice", "sicilian-structures", "outposts"],
  },
];
