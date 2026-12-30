import type { Concept } from "../../../domain/pedagogy/concept.ts";

export const visualizationConcepts: Concept[] = [
  {
    id: "board-vision",
    category: "visualization",
    name: { en: "Board vision", es: "Visión del tablero" },
    difficulty: 2,
    prerequisites: ["piece-movement", "board-coordinates"],
    objective: {
      en: "See quickly what every piece attacks, including from far away.",
      es: "Ver con rapidez qué ataca cada pieza, incluso desde lejos.",
    },
    explanation: {
      en: "Board vision is noticing attacks, protections and open lines without searching square by square. Most oversights come from long diagonals, backward moves and pieces hidden behind others. Train it by following each line to the edge of the board. Then ask what would change if one piece moved.",
      es: "La visión del tablero es notar ataques, protecciones y líneas abiertas sin buscar casilla por casilla. La mayoría de los descuidos vienen de diagonales largas, jugadas hacia atrás y piezas escondidas detrás de otras. Entrénala siguiendo cada línea hasta el borde del tablero. Luego pregunta qué cambiaría si una pieza se moviera.",
    },
    patterns: [
      {
        en: "Two of your pieces stand on the same diagonal, one behind the other.",
        es: "Dos piezas tuyas están en la misma diagonal, una detrás de la otra.",
      },
      {
        en: "A piece on one side of the board attacks something on the other.",
        es: "Una pieza en un lado del tablero ataca algo en el otro.",
      },
    ],
    examples: [
      {
        fen: "5rk1/5p1p/8/8/8/2Q5/1B3PPP/6K1 w - - 0 1",
        line: ["Qg7#"],
        squares: ["b2", "c3", "g7", "h8"],
        note: {
          en: "Follow the diagonal from b2 to h8. The queen on c3 can go to g7 or h8, and the bishop behind it protects both squares. Either move is mate.",
          es: "Sigue la diagonal de b2 a h8. La dama de c3 puede ir a g7 o h8, y el alfil que está detrás protege las dos casillas. Cualquiera de las dos jugadas es mate.",
        },
      },
    ],
    counterexamples: [
      {
        fen: "rnbqkbnr/ppp1pppp/8/3p4/3P4/4P3/PPP2PPP/RNBQKBNR b KQkq - 0 2",
        line: [],
        squares: ["c1", "e3", "h6"],
        note: {
          en: "The bishop on c1 looks toward h6, but its own pawn on e3 blocks the way. Seeing a line on the board is not enough: check whether it is open.",
          es: "El alfil de c1 mira hacia h6, pero su propio peón de e3 le cierra el paso. No basta con ver la línea en el tablero: comprueba si está abierta.",
        },
      },
    ],
    misconceptions: [
      {
        en: "Thinking that it is a talent you either have or lack. Short daily practice improves it.",
        es: "Creer que es un talento que se tiene o no. Mejora con práctica breve y diaria.",
      },
      {
        en: "Looking only at the area where the last move was played.",
        es: "Mirar solo la zona donde se hizo la última jugada.",
      },
    ],
    assessment: [
      {
        en: "Lists all attacked pieces of a position in a few seconds.",
        es: "Enumera todas las piezas atacadas de una posición en pocos segundos.",
      },
      {
        en: "Stops leaving pieces exposed to long-range attacks.",
        es: "Deja de regalar piezas ante ataques de largo alcance.",
      },
    ],
    related: ["visual-memory", "piece-safety", "discovered-attack"],
  },
  {
    id: "visual-memory",
    category: "visualization",
    name: { en: "Visual memory", es: "Memoria visual" },
    difficulty: 3,
    prerequisites: ["board-vision"],
    objective: {
      en: "Remember a position and update it in your mind after each move.",
      es: "Recordar una posición y actualizarla en la mente después de cada jugada.",
    },
    explanation: {
      en: "Players do not remember thirty separate pieces. They remember groups with a meaning, such as a castled king with its three pawns. To calculate, picture the first group, then change only the pieces that move. Check small differences with care, because one pawn can change the whole result.",
      es: "Los jugadores no recuerdan treinta piezas sueltas. Recuerdan grupos con significado, como un rey enrocado con sus tres peones. Para calcular, imagina los grupos y cambia solo las piezas que se mueven. Revisa con cuidado las diferencias pequeñas, porque un peón puede cambiar todo el resultado.",
    },
    patterns: [
      {
        en: "Divide the board into groups: each king, the center and the open files.",
        es: "Divide el tablero en grupos: cada rey, el centro y las columnas abiertas.",
      },
      {
        en: "After each imagined move, say which square became empty and which one is now occupied.",
        es: "Tras cada jugada imaginada, di qué casilla quedó vacía y cuál está ocupada ahora.",
      },
    ],
    examples: [
      {
        fen: "r1bqk1nr/pppp1ppp/2n5/2b1p3/2B1P3/5N2/PPPP1PPP/RNBQK2R w KQkq - 4 4",
        line: ["O-O", "Nf6"],
        squares: ["e4", "e5", "f3", "c6", "c4", "c5"],
        note: {
          en: "Remember it as an idea: both sides have the e-pawn, one knight and one bishop out. Then update only the pieces that move: king to g1, rook to f1, black knight to f6.",
          es: "Recuérdala como una idea: los dos bandos sacaron el peón e, un caballo y un alfil. Luego actualiza solo lo que se mueve: rey a g1, torre a f1 y caballo negro a f6.",
        },
      },
    ],
    counterexamples: [
      {
        fen: "6k1/1p3pp1/p6p/8/8/8/PP3PPP/4R1K1 w - - 0 1",
        line: ["Re8+", "Kh7"],
        squares: ["h6", "h7", "e8"],
        note: {
          en: "The castled king looks like the familiar back-rank mate. But the pawn is on h6, not h7, and the king escapes. Memory gives the idea, and the board must confirm it.",
          es: "El rey enrocado recuerda al conocido mate de la última fila. Pero el peón está en h6 y no en h7, y el rey escapa. La memoria da la idea y el tablero debe confirmarla.",
        },
      },
    ],
    misconceptions: [
      {
        en: "Thinking that you need a photographic memory to calculate.",
        es: "Creer que necesitas memoria fotográfica para calcular.",
      },
      {
        en: "Thinking that a similar position has the same solution.",
        es: "Creer que una posición parecida tiene la misma solución.",
      },
    ],
    assessment: [
      {
        en: "Rebuilds a simple position after looking at it for ten seconds.",
        es: "Reconstruye una posición sencilla después de mirarla diez segundos.",
      },
      {
        en: "Names the location of each piece after a line of three moves.",
        es: "Dice dónde está cada pieza después de una línea de tres jugadas.",
      },
    ],
    related: ["calculation-trees", "mating-patterns", "board-coordinates"],
  },
];
