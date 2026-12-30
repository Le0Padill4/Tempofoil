import type { Concept } from "../../../domain/pedagogy/concept.ts";

export const calculationConcepts: Concept[] = [
  {
    id: "candidate-moves",
    category: "calculation",
    name: { en: "Candidate moves", es: "Jugadas candidatas" },
    difficulty: 2,
    prerequisites: ["checks-captures-threats"],
    objective: {
      en: "List two to four serious moves before analyzing any of them.",
      es: "Enumerar de dos a cuatro jugadas serias antes de analizar alguna.",
    },
    explanation: {
      en: "Candidate moves are the few moves that deserve analysis. Make the list first, so you do not get lost in the first idea you see. Include forcing moves, moves that meet the threat and moves that improve your worst piece. If a good candidate shows up during analysis, add it.",
      es: "Las jugadas candidatas son las pocas que merecen análisis. Haz primero la lista, para no perderte en la primera idea que veas. Incluye jugadas forzantes, jugadas que responden a la amenaza y jugadas que mejoran tu peor pieza. Si durante el análisis aparece otra buena candidata, agrégala.",
    },
    patterns: [
      {
        en: "You are about to play the first move you saw.",
        es: "Estás por jugar la primera jugada que viste.",
      },
      {
        en: "The position has several natural moves with different ideas.",
        es: "La posición tiene varias jugadas naturales con ideas distintas.",
      },
    ],
    examples: [
      {
        fen: "8/8/2p5/8/2K1P3/4k3/8/8 w - - 7 56",
        line: ["e5", "Kf4", "e6"],
        squares: ["e4", "e5", "c4", "c6"],
        note: {
          en: "Two candidates stand out: Kc5, which attacks the c6 pawn, and e5, which runs. After Kc5 Black takes on e4 and draws. Only e5 wins, because the pawn cannot be caught.",
          es: "Destacan dos candidatas: Kc5, que ataca el peón de c6, y e5, que corre. Tras Kc5 las negras capturan en e4 y logran tablas. Solo e5 gana, porque el peón no puede ser alcanzado.",
        },
      },
    ],
    counterexamples: [
      {
        fen: "2R3k1/1q3ppp/8/3N4/8/8/5PPP/6K1 b - - 0 1",
        line: ["Qxc8"],
        squares: ["c8", "b7", "g8"],
        note: {
          en: "Black is in check and has a single legal move, taking the rook. There is no list to make. Use the time to look at what comes next: the knight check on e7.",
          es: "Las negras están en jaque y tienen una sola jugada legal, capturar la torre. No hay lista que hacer. Usa el tiempo para ver lo que sigue: el jaque de caballo en e7.",
        },
      },
    ],
    misconceptions: [
      {
        en: "Thinking that more candidates mean better analysis. A long list wastes time.",
        es: "Creer que más candidatas dan mejor análisis. Una lista larga hace perder tiempo.",
      },
      {
        en: "Thinking that only attacking moves count as candidates.",
        es: "Creer que solo las jugadas de ataque son candidatas.",
      },
    ],
    assessment: [
      {
        en: "Names at least two reasonable moves before calculating.",
        es: "Nombra al menos dos jugadas razonables antes de calcular.",
      },
      {
        en: "Includes the best move in the list in most training positions.",
        es: "Incluye la mejor jugada en la lista en la mayoría de los ejercicios.",
      },
    ],
    related: ["calculation-trees", "position-evaluation", "strategic-planning"],
  },
  {
    id: "calculation-trees",
    category: "calculation",
    name: { en: "Calculating variations", es: "Cálculo de variantes" },
    difficulty: 3,
    prerequisites: ["candidate-moves", "board-vision"],
    objective: {
      en: "Follow each line in order and judge the final position.",
      es: "Seguir cada línea en orden y evaluar la posición final.",
    },
    explanation: {
      en: "A tree starts from one move and branches with each good reply. For every move of yours, look for the opponent's strongest answer, not the one you hope for. Go through one branch at a time and stop when the position is quiet. Then compare the final positions, not the number of moves you saw.",
      es: "Un árbol parte de una jugada y se ramifica con cada buena respuesta. Por cada jugada tuya, busca la respuesta más fuerte del rival, no la que te conviene. Recorre una rama a la vez y detente cuando la posición esté tranquila. Después compara las posiciones finales, no la cantidad de jugadas que viste.",
    },
    patterns: [
      {
        en: "There are checks or captures that reduce the replies to one or two.",
        es: "Hay jaques o capturas que reducen las respuestas a una o dos.",
      },
      {
        en: "You notice that you are repeating the same line without a conclusion.",
        es: "Notas que repites la misma línea sin llegar a una conclusión.",
      },
    ],
    examples: [
      {
        fen: "r6k/3p2pp/2b5/1p2p3/3n1NP1/1B1R4/1PPK4/8 w - - 1 33",
        line: ["Ng6+", "hxg6", "Rh3#"],
        squares: ["g6", "h7", "h3", "b3"],
        note: {
          en: "The tree is narrow. After Ng6+ Black has one legal move, because the bishop on b3 covers g8. The capture opens the h-file, and the rook mates on h3.",
          es: "El árbol es estrecho. Tras Ng6+ las negras tienen una sola jugada legal, porque el alfil de b3 cubre g8. La captura abre la columna h y la torre da mate en h3.",
        },
      },
    ],
    counterexamples: [
      {
        fen: "r1bqk2r/pppp1ppp/2n2n2/2b1p3/2B1P3/2PP1N2/PP3PPP/RNBQK2R b KQkq - 0 5",
        line: ["d6"],
        squares: ["c4", "c5", "d3", "d6"],
        note: {
          en: "In this quiet Italian there is no forced line. Black has many good moves, so a deep tree gives little. Check the immediate threats and choose by plan.",
          es: "En esta Italiana tranquila no hay una línea forzada. Las negras tienen muchas jugadas buenas, así que un árbol profundo aporta poco. Revisa las amenazas inmediatas y elige según el plan.",
        },
      },
    ],
    misconceptions: [
      {
        en: "Thinking that good players calculate everything very deeply. They cut useless branches early.",
        es: "Creer que los buenos jugadores calculan todo a gran profundidad. Descartan pronto las ramas inútiles.",
      },
      {
        en: "Thinking that one line is enough if it ends well for me.",
        es: "Creer que basta una línea si termina bien para mí.",
      },
    ],
    assessment: [
      {
        en: "Gives the main line and at least one alternative reply.",
        es: "Da la línea principal y al menos una respuesta alternativa.",
      },
      {
        en: "States an evaluation at the end of each branch.",
        es: "Da una evaluación al final de cada rama.",
      },
    ],
    related: ["zwischenzug", "pawn-races", "tactical-sacrifice"],
  },
  {
    id: "position-evaluation",
    category: "calculation",
    name: { en: "Evaluating a position", es: "Evaluación de la posición" },
    difficulty: 3,
    prerequisites: ["piece-values", "piece-activity", "king-safety"],
    objective: {
      en: "Say who is better and give the two or three main reasons.",
      es: "Decir quién está mejor y dar las dos o tres razones principales.",
    },
    explanation: {
      en: "Start with material, then look at king safety, piece activity, pawn structure and immediate threats. Give each factor its weight in this position: an exposed king may matter more than a pawn. Finish with a sentence that names the better side and the reason. In endgames, known results come before the count.",
      es: "Empieza por el material y luego mira la seguridad de los reyes, la actividad de las piezas, la estructura de peones y las amenazas inmediatas. Dale a cada factor su peso en esta posición: un rey expuesto puede importar más que un peón. Termina con una frase que diga quién está mejor y por qué. En los finales, los resultados conocidos van antes que la cuenta.",
    },
    patterns: [
      {
        en: "A line has ended and there are no more checks or captures.",
        es: "Una línea terminó y ya no hay jaques ni capturas.",
      },
      {
        en: "Material is equal but one side's pieces are doing much more.",
        es: "El material es igual, pero las piezas de un bando hacen mucho más.",
      },
    ],
    examples: [
      {
        fen: "rn2kb1r/ppp1qppp/5n2/4p3/2B1P3/1Q6/PPP2PPP/RNB1K2R w KQkq - 4 8",
        line: [],
        squares: ["b3", "c4", "b7", "f7", "f8"],
        note: {
          en: "Material is equal, but White is much better. The queen attacks b7, two pieces press on f7, and Black's queen blocks the bishop on f8.",
          es: "El material es igual, pero las blancas están mucho mejor. La dama ataca b7, dos piezas presionan f7 y la dama negra tapa al alfil de f8.",
        },
      },
    ],
    counterexamples: [
      {
        fen: "k7/8/PK6/8/3B4/8/8/8 w - - 0 1",
        line: ["a7"],
        squares: ["a6", "a8", "d4"],
        note: {
          en: "By the count White is ahead by four points, yet the position is a draw. The bishop moves on dark squares and a8 is light, so Black's king is safe in the corner.",
          es: "Según la cuenta, las blancas tienen cuatro puntos de ventaja, pero la posición es tablas. El alfil va por casillas oscuras y a8 es clara, así que el rey negro está seguro en la esquina.",
        },
      },
    ],
    misconceptions: [
      {
        en: "Thinking that evaluating means counting material.",
        es: "Creer que evaluar es contar el material.",
      },
      {
        en: "Thinking that an engine number explains the position. You still need the reasons.",
        es: "Creer que el número del motor explica la posición. Todavía necesitas las razones.",
      },
    ],
    assessment: [
      {
        en: "Names the better side with at least two concrete reasons.",
        es: "Dice qué bando está mejor con al menos dos razones concretas.",
      },
      {
        en: "Changes the evaluation when a threat or a known endgame requires it.",
        es: "Cambia la evaluación cuando lo exige una amenaza o un final conocido.",
      },
    ],
    related: ["positional-compensation", "candidate-moves", "drawing-techniques"],
  },
];
