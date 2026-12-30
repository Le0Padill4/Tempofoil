import type { Concept } from "../../../domain/pedagogy/concept.ts";

export const positionalConcepts: Concept[] = [
  {
    id: "weak-squares",
    category: "positional",
    name: { en: "Weak squares", es: "Casillas débiles" },
    difficulty: 3,
    prerequisites: ["center-control", "piece-activity"],
    objective: {
      en: "Find squares that enemy pawns can no longer defend and use them.",
      es: "Encontrar casillas que los peones rivales ya no pueden defender y aprovecharlas.",
    },
    explanation: {
      en: "A square is weak for a side when none of its pawns can ever protect it. Pieces can still defend it, but that ties them down. A weak square matters when your pieces can reach it and do something there. Every pawn advance leaves squares behind, so think before you push.",
      es: "Una casilla es débil para un bando cuando ninguno de sus peones podrá protegerla. Las piezas aún pueden defenderla, pero quedan atadas a esa tarea. Una casilla débil importa si tus piezas pueden llegar y hacer algo ahí. Cada avance de peón deja casillas atrás, así que piensa antes de avanzar.",
    },
    patterns: [
      {
        en: "The pawns on both neighboring files have advanced past the square or are gone.",
        es: "Los peones de las dos columnas vecinas ya pasaron la casilla o no existen.",
      },
      { en: "Your knight has a route to that square.", es: "Tu caballo tiene un camino hacia esa casilla." },
    ],
    examples: [
      {
        fen: "r1bqkb1r/5ppp/p1np1n2/1p2p1B1/4P3/N1N5/PPP2PPP/R2QKB1R w KQkq - 0 9",
        line: ["Nd5"],
        squares: ["d5", "d6", "e5"],
        note: {
          en: "In the Sveshnikov Sicilian Black no longer has a c-pawn, and the e-pawn is already on e5. No black pawn can attack d5, so White's knight settles there.",
          es: "En la Siciliana Sveshnikov las negras ya no tienen peón c y el peón e está en e5. Ningún peón negro puede atacar d5, así que el caballo blanco se instala ahí.",
        },
      },
    ],
    counterexamples: [
      {
        fen: "r1bqk2r/5ppp/p1np1b2/1p1Np3/4P3/N7/PPP2PPP/R2QKB1R w KQkq - 0 11",
        line: ["c3", "O-O"],
        squares: ["d5", "f6", "a3"],
        note: {
          en: "The hole on d5 is real, yet White has only a small edge. Black has the bishop pair, White's other knight is far away on a3, and Black can prepare …f5 by moving the f6 bishop first. A weakness must be weighed against activity.",
          es: "El hueco de d5 es real, pero la ventaja blanca es pequeña. Las negras tienen la pareja de alfiles, el otro caballo blanco está lejos en a3 y las negras pueden preparar …f5 moviendo antes el alfil de f6. Una debilidad se compara con la actividad.",
        },
      },
    ],
    misconceptions: [
      {
        en: "Thinking that any undefended square is weak. It is only weak if pawns cannot protect it later.",
        es: "Creer que toda casilla sin defensa es débil. Solo lo es si los peones no podrán protegerla después.",
      },
      {
        en: "Thinking that one weak square decides the game by itself.",
        es: "Creer que una sola casilla débil decide la partida.",
      },
    ],
    assessment: [
      {
        en: "Marks the squares that no enemy pawn can defend.",
        es: "Marca las casillas que ningún peón rival puede defender.",
      },
      {
        en: "Plans a route for a piece to a weak square.",
        es: "Planea la ruta de una pieza hacia una casilla débil.",
      },
    ],
    related: ["outposts", "backward-pawns", "sicilian-structures"],
  },
  {
    id: "outposts",
    category: "positional",
    name: { en: "Outposts", es: "Puestos avanzados" },
    difficulty: 3,
    prerequisites: ["weak-squares"],
    objective: {
      en: "Place a piece on a protected square that enemy pawns cannot attack.",
      es: "Colocar una pieza en una casilla protegida que los peones rivales no puedan atacar.",
    },
    explanation: {
      en: "An outpost is a square in or near enemy territory, protected by your pawn, from which enemy pawns cannot drive your piece away. Knights benefit most because they have short range. The piece must do something there, such as attack weak points or restrict the enemy. Check also whether an enemy piece can simply exchange it.",
      es: "Un puesto avanzado es una casilla en campo rival o cerca de él, protegida por un peón tuyo, de donde los peones rivales no pueden echar a tu pieza. Los caballos son los que más ganan, porque tienen poco alcance. La pieza debe cumplir una función ahí, como atacar debilidades o restringir al rival. Revisa también si una pieza rival puede cambiarla.",
    },
    patterns: [
      {
        en: "Your pawn protects a square on your fourth, fifth or sixth rank and no enemy pawn can attack it.",
        es: "Tu peón protege una casilla de tu cuarta, quinta o sexta fila y ningún peón rival puede atacarla.",
      },
      {
        en: "The enemy has no bishop of that square's color to exchange your knight.",
        es: "El rival no tiene un alfil del color de esa casilla para cambiar tu caballo.",
      },
    ],
    examples: [
      {
        fen: "6k1/pp2bppp/3p4/4p3/4P3/2N5/PPP2PPP/6K1 w - - 0 1",
        line: ["Nd5"],
        squares: ["d5", "e4", "e7", "d6"],
        note: {
          en: "The pawn on e4 protects d5 and no black pawn can attack it. Black's bishop moves on dark squares, so it can never exchange the knight on that light square.",
          es: "El peón de e4 protege d5 y ningún peón negro puede atacarla. El alfil negro va por casillas oscuras, así que nunca podrá cambiar el caballo en esa casilla clara.",
        },
      },
    ],
    counterexamples: [
      {
        fen: "6k1/pp3ppp/3pb3/4p3/4P3/2N5/PPP2PPP/6K1 w - - 0 1",
        line: ["Nd5", "Bxd5", "exd5"],
        squares: ["d5", "e6"],
        note: {
          en: "Now the bishop moves on light squares and takes the knight at once. White's pawn ends up on d5, so no piece can use that outpost anymore.",
          es: "Ahora el alfil va por casillas claras y captura el caballo enseguida. El peón blanco queda en d5 y ninguna pieza puede usar ya ese puesto.",
        },
      },
    ],
    misconceptions: [
      {
        en: "Thinking that any advanced knight is on an outpost, even if a pawn can kick it.",
        es: "Creer que todo caballo avanzado está en un puesto, aunque un peón pueda echarlo.",
      },
      {
        en: "Thinking that reaching the outpost is the goal. It is a base for the next plan.",
        es: "Creer que llegar al puesto es la meta. Es una base para el plan siguiente.",
      },
    ],
    assessment: [
      {
        en: "Identifies an outpost and the pawn that supports it.",
        es: "Identifica un puesto avanzado y el peón que lo sostiene.",
      },
      {
        en: "Exchanges the enemy piece that could take the outposted knight.",
        es: "Cambia la pieza rival que podría capturar al caballo del puesto.",
      },
    ],
    related: ["weak-squares", "exchange-decisions", "piece-activity"],
  },
  {
    id: "open-files",
    category: "positional",
    name: { en: "Open files", es: "Columnas abiertas" },
    difficulty: 2,
    prerequisites: ["piece-activity"],
    objective: {
      en: "Put rooks on open files and use them to enter the enemy position.",
      es: "Poner las torres en columnas abiertas y usarlas para entrar en campo rival.",
    },
    explanation: {
      en: "A file is open when it has no pawns. Rooks belong there because they reach the far side of the board. The goal is not the file itself but an entry square, often on the seventh rank. If both sides can oppose rooks, the usual result is an exchange.",
      es: "Una columna está abierta cuando no tiene peones. Ahí van las torres, porque llegan hasta el otro lado del tablero. La meta no es la columna en sí, sino una casilla de entrada, muchas veces en la séptima fila. Si los dos bandos pueden oponer torres, lo normal es que se cambien.",
    },
    patterns: [
      {
        en: "There are no pawns of either color on a file.",
        es: "En una columna no hay peones de ningún color.",
      },
      {
        en: "Your rook can reach the seventh rank without being attacked.",
        es: "Tu torre puede llegar a la séptima fila sin ser atacada.",
      },
    ],
    examples: [
      {
        fen: "r5k1/pp3ppp/8/8/8/8/PP3PPP/2R3K1 w - - 0 1",
        line: ["Rc7", "b5"],
        squares: ["c1", "c7", "b7", "f7"],
        note: {
          en: "White's rook owns the c-file and enters on c7, where it attacks b7 and looks along the seventh rank. It gives White the easier play, though Black can still hold.",
          es: "La torre blanca domina la columna c y entra en c7, desde donde ataca b7 y mira la séptima fila. Da a las blancas un juego más cómodo, aunque las negras todavía resisten.",
        },
      },
    ],
    counterexamples: [
      {
        fen: "r2q1rk1/pp3ppp/2n1pn2/1B1p1b2/1b1P1B2/1QN1PN2/PP3PPP/R4RK1 b - - 5 10",
        line: [],
        squares: ["c7", "c2", "d8", "b3"],
        note: {
          en: "The c-file is open in this Exchange Slav, but neither side can use it yet. Black's queen covers c7 and White's queen covers c2. Without an entry square the file gives little.",
          es: "En esta Eslava del Cambio la columna c está abierta, pero nadie puede aprovecharla todavía. La dama negra cubre c7 y la blanca cubre c2. Sin casilla de entrada, la columna da poco.",
        },
      },
    ],
    misconceptions: [
      {
        en: "Thinking that placing a rook on an open file is always a complete plan.",
        es: "Creer que poner una torre en una columna abierta ya es un plan completo.",
      },
      {
        en: "Thinking that both rooks must go to the first open file, even if they leave something undefended.",
        es: "Creer que las dos torres deben ir a la primera columna abierta, aunque dejen algo sin defensa.",
      },
    ],
    assessment: [
      {
        en: "Names the open file and the square where a rook could enter.",
        es: "Nombra la columna abierta y la casilla por donde podría entrar una torre.",
      },
      {
        en: "Doubles rooks or opposes them with a reason.",
        es: "Dobla las torres o las opone con una razón.",
      },
    ],
    related: ["semi-open-files", "rook-activity", "exchange-decisions"],
  },
  {
    id: "semi-open-files",
    category: "positional",
    name: { en: "Half-open files", es: "Columnas semiabiertas" },
    difficulty: 2,
    prerequisites: ["open-files"],
    objective: {
      en: "Use a file without your own pawn to press on an enemy pawn.",
      es: "Usar una columna sin peón propio para presionar un peón rival.",
    },
    explanation: {
      en: "A file is half-open for you when your pawn is gone but an enemy pawn is still there. Your rook can press on that pawn from far away. The pressure counts most if the pawn cannot advance or be protected by another pawn. If it is firmly protected, you need a pawn attack to weaken it.",
      es: "Una columna está semiabierta para ti cuando ya no tienes peón en ella, pero el rival sí. Tu torre puede presionar ese peón desde lejos. La presión vale más si el peón no puede avanzar ni recibir apoyo de otro. Si está bien protegido, necesitas un ataque de peones para debilitarlo.",
    },
    patterns: [
      {
        en: "You exchanged a pawn and that file now faces an enemy pawn or piece.",
        es: "Cambiaste un peón y esa columna ahora apunta a un peón o una pieza rival.",
      },
      {
        en: "The enemy pawn on the file has no neighbor that can protect it.",
        es: "El peón rival de la columna no tiene un vecino que lo proteja.",
      },
    ],
    examples: [
      {
        fen: "r2q1rk1/pp1bppbp/2np1np1/8/2BNP3/2N1BP2/PPPQ2PP/2KR3R b - - 6 10",
        line: ["Rc8", "Bb3", "Ne5"],
        squares: ["c8", "c3", "c2", "c1"],
        note: {
          en: "Black exchanged the c-pawn, so the c-file is half-open. In this Dragon the rook on c8 looks toward c3, c2 and the king on c1.",
          es: "Las negras cambiaron el peón c, así que la columna c está semiabierta. En esta variante del Dragón la torre de c8 apunta a c3, c2 y el rey de c1.",
        },
      },
    ],
    counterexamples: [
      {
        fen: "r1bqr1k1/pp1nbppp/2p2n2/3p2B1/3P4/2NBPN2/PPQ2PPP/R3K2R w KQ - 0 10",
        line: ["O-O", "Nf8"],
        squares: ["c6", "b7", "c2"],
        note: {
          en: "White has the half-open c-file, but the pawn on c6 is protected by the one on b7. Rooks alone will not win it. White usually needs b4-b5 first.",
          es: "Las blancas tienen la columna c semiabierta, pero el peón de c6 está protegido por el de b7. Con las torres solas no lo ganan. Normalmente necesitan antes b4-b5.",
        },
      },
    ],
    misconceptions: [
      {
        en: "Thinking that a half-open file is worse than an open one. It can be better, because it has a target.",
        es: "Creer que una columna semiabierta es peor que una abierta. Puede ser mejor, porque tiene un objetivo.",
      },
      {
        en: "Thinking that the file is half-open for both sides. It is so only for the side without a pawn.",
        es: "Creer que está semiabierta para los dos bandos. Solo lo está para el que no tiene peón.",
      },
    ],
    assessment: [
      {
        en: "Says for which side a file is half-open and what the target is.",
        es: "Dice para qué bando está semiabierta una columna y cuál es el objetivo.",
      },
      {
        en: "Adds a pawn attack when rook pressure is not enough.",
        es: "Suma un ataque de peones cuando la presión de las torres no basta.",
      },
    ],
    related: ["backward-pawns", "minority-attack", "sicilian-structures"],
  },
  {
    id: "space-advantage",
    category: "positional",
    name: { en: "Space advantage", es: "Ventaja de espacio" },
    difficulty: 3,
    prerequisites: ["center-control", "piece-activity"],
    objective: {
      en: "Use extra space to move freely and keep the opponent cramped.",
      es: "Usar el espacio extra para moverte con libertad y mantener incómodo al rival.",
    },
    explanation: {
      en: "You have more space when your pawns are further forward and leave more safe squares behind them. Your pieces change sides more easily. The cramped side usually wants exchanges, and you usually want to avoid them. Advanced pawns can also become targets, so support them.",
      es: "Tienes más espacio cuando tus peones están más adelantados y dejan más casillas seguras detrás. Tus piezas cambian de flanco con más facilidad. El bando apretado suele querer cambios y a ti normalmente te conviene evitarlos. Los peones avanzados también pueden ser objetivos, así que apóyalos.",
    },
    patterns: [
      {
        en: "Your central pawn is on the fifth rank and is well protected.",
        es: "Tu peón central está en la quinta fila y bien protegido.",
      },
      {
        en: "Enemy pieces compete for the same few squares.",
        es: "Las piezas rivales compiten por las mismas pocas casillas.",
      },
    ],
    examples: [
      {
        fen: "rnbq1rk1/ppp2pbp/3p1np1/4p3/2PPP3/2N2N2/PP2BPPP/R1BQK2R w KQ - 0 7",
        line: ["d5", "a5"],
        squares: ["d5", "e4", "c4"],
        note: {
          en: "In this King's Indian White closes the center with d5. The pawns on c4, d5 and e4 give White more room on the queenside and take c6 from Black's knight.",
          es: "En esta India de Rey las blancas cierran el centro con d5. Los peones de c4, d5 y e4 les dan más espacio en el flanco de dama y le quitan c6 al caballo negro.",
        },
      },
    ],
    counterexamples: [
      {
        fen: "rnbqkb1r/pppppppp/8/2PnP3/8/8/PP1P1PPP/RNBQKBNR w KQkq - 1 5",
        line: ["Bc4", "e6"],
        squares: ["e5", "c5", "d5"],
        note: {
          en: "White has pushed pawns to c5 and e5, but the gain is small. No white pawn can drive the knight from d5 now, and Black can attack the front pawns with …d6.",
          es: "Las blancas avanzaron hasta c5 y e5, pero ganan poco. Ningún peón blanco puede echar ya al caballo de d5, y las negras pueden atacar los peones avanzados con …d6.",
        },
      },
    ],
    misconceptions: [
      {
        en: "Thinking that every pawn advance gains useful space. If you cannot hold the pawn, it is a weakness.",
        es: "Creer que todo avance gana espacio útil. Si no puedes sostener el peón, es una debilidad.",
      },
      {
        en: "Thinking that with more space you should exchange everything.",
        es: "Creer que con más espacio conviene cambiar todo.",
      },
    ],
    assessment: [
      {
        en: "Says who has more space and names the pawns that create it.",
        es: "Dice quién tiene más espacio y nombra los peones que lo crean.",
      },
      {
        en: "Avoids unnecessary exchanges when the opponent is cramped.",
        es: "Evita cambios innecesarios cuando el rival está apretado.",
      },
    ],
    related: ["pawn-chains", "kings-indian-structures", "exchange-decisions"],
  },
  {
    id: "piece-activity",
    category: "positional",
    name: { en: "Piece activity", es: "Actividad de las piezas" },
    difficulty: 2,
    prerequisites: ["piece-development"],
    objective: {
      en: "Compare pieces by what they do and improve the least useful one.",
      es: "Comparar las piezas por lo que hacen y mejorar la menos útil.",
    },
    explanation: {
      en: "An active piece attacks useful squares, creates threats or limits the enemy. A passive piece only defends or has no moves. When there is no tactic, find your worst piece and look for a better square for it. Counting squares helps, but what matters is whether those squares are important.",
      es: "Una pieza activa ataca casillas útiles, crea amenazas o limita al rival. Una pieza pasiva solo defiende o no tiene jugadas. Cuando no hay táctica, busca tu peor pieza y una casilla mejor para ella. Contar casillas ayuda, pero lo importante es que esas casillas sirvan de algo.",
    },
    patterns: [
      {
        en: "One of your pieces has not moved for many turns or has only one or two moves.",
        es: "Una pieza tuya lleva muchas jugadas quieta o tiene solo una o dos opciones.",
      },
      {
        en: "An enemy piece is tied to the defense of a pawn.",
        es: "Una pieza rival está atada a la defensa de un peón.",
      },
    ],
    examples: [
      {
        fen: "1r4k1/pp3ppp/8/8/8/8/PP3PPP/3R2K1 w - - 0 1",
        line: ["Rd7"],
        squares: ["d7", "b8", "b7"],
        note: {
          en: "Material is equal. White's rook on d7 attacks b7 and f7, while Black's rook on b8 has to stay behind its pawn. White is the active side.",
          es: "El material es igual. La torre blanca en d7 ataca b7 y f7, mientras la torre negra de b8 tiene que quedarse detrás de su peón. Las blancas son el bando activo.",
        },
      },
    ],
    counterexamples: [
      {
        fen: "r1bqr1k1/pppnbppp/5n2/3p2B1/3P4/2NBPN2/PPQ2PPP/R3K2R b KQ - 6 9",
        line: ["Nf8"],
        squares: ["f8", "h7", "d3", "c2"],
        note: {
          en: "The knight steps back to f8, which looks passive. It has a purpose: it protects h7 against the queen and bishop, opens the bishop on c8 and can go to g6 or e6.",
          es: "El caballo retrocede a f8 y parece pasivo. Tiene un propósito: protege h7 de la dama y el alfil, abre el alfil de c8 y puede ir a g6 o e6.",
        },
      },
    ],
    misconceptions: [
      {
        en: "Thinking that a piece near the enemy king is always active. It may have no targets.",
        es: "Creer que una pieza cerca del rey rival siempre es activa. Puede no tener objetivos.",
      },
      {
        en: "Thinking that moving backward is always a loss of time.",
        es: "Creer que retroceder siempre es perder el tiempo.",
      },
    ],
    assessment: [
      {
        en: "Names the worst piece of each side and explains why.",
        es: "Nombra la peor pieza de cada bando y explica por qué.",
      },
      { en: "Improves that piece in quiet positions.", es: "Mejora esa pieza en posiciones tranquilas." },
    ],
    related: ["piece-coordination", "bad-bishop", "rook-activity"],
  },
  {
    id: "bad-bishop",
    category: "positional",
    name: { en: "Good and bad bishops", es: "Alfil bueno y alfil malo" },
    difficulty: 3,
    prerequisites: ["piece-activity"],
    objective: {
      en: "Judge a bishop by the color of its own pawns and its real activity.",
      es: "Evaluar un alfil por el color de sus propios peones y por su actividad real.",
    },
    explanation: {
      en: "A bishop is called bad when its own pawns, above all the central ones, stand on squares of its color and block it. You can exchange it, move the pawns or bring it outside the pawn chain. The name is only a label: a bad bishop can still be active or defend something important.",
      es: "Un alfil se llama malo cuando sus propios peones, sobre todo los centrales, están en casillas de su color y lo bloquean. Puedes cambiarlo, mover los peones o sacarlo fuera de la cadena. El nombre es solo una etiqueta: un alfil malo puede ser activo o defender algo importante.",
    },
    patterns: [
      {
        en: "Your central pawns are fixed on the same color as your bishop.",
        es: "Tus peones centrales están fijos en el mismo color que tu alfil.",
      },
      {
        en: "The bishop has few moves because its own pawns are in the way.",
        es: "El alfil tiene pocas jugadas porque sus propios peones le estorban.",
      },
    ],
    examples: [
      {
        fen: "r1bqkbnr/pp3ppp/2n1p3/2ppP3/3P4/2P2N2/PP3PPP/RNBQKB1R b KQkq - 2 5",
        line: ["Bd7"],
        squares: ["c8", "d7", "e6", "d5"],
        note: {
          en: "In the French Defense the pawns on e6 and d5 stand on light squares, like the bishop from c8. It can only reach d7 for now. This is Black's typical problem piece.",
          es: "En la Defensa Francesa los peones de e6 y d5 están en casillas claras, igual que el alfil de c8. Por ahora solo puede llegar a d7. Es la pieza problemática típica de las negras.",
        },
      },
    ],
    counterexamples: [
      {
        fen: "rnbqkbnr/pp2pppp/2p5/3pP3/3P4/8/PPP2PPP/RNBQKBNR b KQkq - 0 3",
        line: ["Bf5"],
        squares: ["f5", "c6", "d5"],
        note: {
          en: "In the Caro-Kann the pawns on c6 and d5 are also on light squares. Yet the bishop leaves for f5 before …e6, so it stands outside the chain and is active.",
          es: "En la Caro-Kann los peones de c6 y d5 también están en casillas claras. Pero el alfil sale a f5 antes de …e6, así que queda fuera de la cadena y es activo.",
        },
      },
    ],
    misconceptions: [
      {
        en: "Thinking that a bad bishop is worth less than a pawn or is useless.",
        es: "Creer que un alfil malo es inútil o vale menos que un peón.",
      },
      {
        en: "Thinking that pawns on the bishop's color are always wrong. They may be needed to protect each other.",
        es: "Creer que los peones en el color del alfil siempre están mal. A veces hacen falta ahí para protegerse entre sí.",
      },
    ],
    assessment: [
      {
        en: "Says which bishop is bad and which pawns make it so.",
        es: "Dice qué alfil es malo y qué peones lo causan.",
      },
      { en: "Proposes a way to activate or exchange it.", es: "Propone una forma de activarlo o cambiarlo." },
    ],
    related: ["pawn-chains", "french-structures", "minor-piece-endings"],
  },
  {
    id: "bishop-pair",
    category: "positional",
    name: { en: "The bishop pair", es: "La pareja de alfiles" },
    difficulty: 3,
    prerequisites: ["bad-bishop"],
    objective: {
      en: "Know when two bishops are an advantage and how to open the game for them.",
      es: "Saber cuándo dos alfiles son una ventaja y cómo abrir el juego para ellos.",
    },
    explanation: {
      en: "Two bishops cover both colors and work very well together. They are strongest in open positions, with pawns on both sides of the board. The side with the pair wants to open lines. The side with a knight wants closed positions and a firm square for it.",
      es: "Dos alfiles cubren ambos colores y se complementan muy bien. Son más fuertes en posiciones abiertas, con peones en los dos flancos. El bando que tiene la pareja quiere abrir líneas. El que tiene un caballo prefiere posiciones cerradas y una casilla firme para él.",
    },
    patterns: [
      {
        en: "You have both bishops and your opponent has given up one of theirs.",
        es: "Tú tienes los dos alfiles y tu rival entregó uno de los suyos.",
      },
      {
        en: "The center can be opened with a pawn exchange.",
        es: "El centro puede abrirse con un cambio de peones.",
      },
    ],
    examples: [
      {
        fen: "rnbq1rk1/pppp1ppp/4pn2/8/2PP4/P1Q5/1P2PPPP/R1B1KBNR b KQ - 0 6",
        line: [],
        squares: ["c1", "f1", "c3"],
        note: {
          en: "In this Nimzo-Indian Black gave a bishop for a knight and White kept a healthy structure. White hopes to open the game later. Black is ahead in development and should act soon.",
          es: "En esta Nimzo-India las negras dieron un alfil por un caballo y las blancas conservaron una estructura sana. Las blancas esperan abrir el juego más tarde. Las negras van adelante en desarrollo y deben actuar pronto.",
        },
      },
    ],
    counterexamples: [
      {
        fen: "r1bqk2r/pp2nppp/3p1n2/2pPp3/2P1P3/2PB1N2/P4PPP/R1BQK2R w KQkq - 1 10",
        line: [],
        squares: ["d3", "c4", "d5", "e4"],
        note: {
          en: "White has two bishops, but the center is blocked. The bishop on d3 is shut in by its own pawns on c4 and e4. Here Black's knights are not inferior.",
          es: "Las blancas tienen dos alfiles, pero el centro está bloqueado. El alfil de d3 está encerrado por sus propios peones de c4 y e4. Aquí los caballos negros no son inferiores.",
        },
      },
    ],
    misconceptions: [
      {
        en: "Thinking that two bishops are always better than bishop and knight.",
        es: "Creer que dos alfiles siempre son mejores que alfil y caballo.",
      },
      {
        en: "Thinking that you must keep the pair at any cost. Exchanging one at the right moment can be the way to win.",
        es: "Creer que hay que conservar la pareja a toda costa. Cambiar uno en el momento justo puede ser la forma de ganar.",
      },
    ],
    assessment: [
      {
        en: "Looks for pawn exchanges when holding the bishop pair.",
        es: "Busca cambios de peones cuando tiene la pareja de alfiles.",
      },
      {
        en: "Explains why a closed structure reduces its value.",
        es: "Explica por qué una estructura cerrada reduce su valor.",
      },
    ],
    related: ["exchange-decisions", "minor-piece-endings", "pawn-breaks"],
  },
  {
    id: "prophylaxis",
    category: "positional",
    name: { en: "Prophylaxis", es: "Profilaxis" },
    difficulty: 4,
    prerequisites: ["checks-captures-threats", "strategic-planning"],
    objective: {
      en: "Discover the opponent's plan and prevent it when it is worth a move.",
      es: "Descubrir el plan del rival y evitarlo cuando valga una jugada.",
    },
    explanation: {
      en: "Prophylaxis is preventing the opponent's idea before it happens. Ask what they would do if you passed. If the idea is strong, look for a move that stops it and also helps you. If it is harmless, ignore it. Prevention does not replace answering a threat that already exists.",
      es: "La profilaxis consiste en evitar la idea del rival antes de que ocurra. Pregunta qué haría si tú pasaras el turno. Si la idea es fuerte, busca una jugada que la impida y además te ayude. Si es inofensiva, ignórala. Prevenir no reemplaza responder a una amenaza que ya existe.",
    },
    patterns: [
      {
        en: "Your opponent has one clear useful move next.",
        es: "Tu rival tiene una jugada útil muy clara para el turno siguiente.",
      },
      {
        en: "Your own plan is ready but would be weaker after that move.",
        es: "Tu plan está listo, pero sería más débil después de esa jugada.",
      },
    ],
    examples: [
      {
        fen: "r1bq1rk1/2p1bppp/p1np1n2/1p2p3/4P3/1BP2N2/PP1P1PPP/RNBQR1K1 w - - 1 9",
        line: ["h3"],
        squares: ["h3", "g4", "f3", "d4"],
        note: {
          en: "White wants to play d4. First comes h3, which prevents …Bg4 and the pin on the knight that supports the center. It is the main move of the Closed Ruy Lopez.",
          es: "Las blancas quieren jugar d4. Antes juegan h3, que evita …Bg4 y la clavada del caballo que apoya el centro. Es la jugada principal de la Española cerrada.",
        },
      },
    ],
    counterexamples: [
      {
        fen: "r1bqkb1r/pppp1ppp/2n2n2/4p1N1/2B1P3/8/PPPP1PPP/RNBQK2R b KQkq - 5 4",
        line: ["h6", "Nxf7"],
        squares: ["g5", "f7", "h6"],
        note: {
          en: "Playing …h6 now is too late. White is already attacking f7 and the knight takes there, forking the queen and the rook. The safest move was to block the bishop with …d5.",
          es: "Jugar …h6 ahora es tarde. Las blancas ya atacan f7 y el caballo captura ahí, con horquilla a la dama y la torre. Lo más seguro era tapar el alfil con …d5.",
        },
      },
    ],
    misconceptions: [
      {
        en: "Thinking that prophylaxis means playing passively. A good preventive move also improves your position.",
        es: "Creer que la profilaxis es jugar pasivo. Una buena jugada preventiva también mejora tu posición.",
      },
      {
        en: "Thinking that you should prevent everything. Some plans are not dangerous.",
        es: "Creer que hay que impedirlo todo. Algunos planes no son peligrosos.",
      },
    ],
    assessment: [
      {
        en: "States the opponent's next useful move before choosing.",
        es: "Dice cuál es la próxima jugada útil del rival antes de elegir.",
      },
      {
        en: "Separates real threats from ideas that can be ignored.",
        es: "Distingue las amenazas reales de las ideas que puede ignorar.",
      },
    ],
    related: ["defensive-resources", "opening-move-order", "candidate-moves"],
  },
  {
    id: "exchange-decisions",
    category: "positional",
    name: { en: "Deciding on exchanges", es: "Decidir los cambios" },
    difficulty: 3,
    prerequisites: ["piece-values", "piece-activity"],
    objective: {
      en: "Exchange pieces for a reason: what leaves and what remains.",
      es: "Cambiar piezas con una razón: qué se va y qué queda.",
    },
    explanation: {
      en: "An exchange of equal value still changes the position. Compare the pieces that remain, not only the ones that leave. As a guide, exchange when you are ahead in material, cramped or under attack, and keep pieces when you attack. Before entering an endgame, evaluate it first.",
      es: "Un cambio de igual valor también cambia la posición. Compara las piezas que quedan, no solo las que se van. Como guía, cambia si tienes ventaja material, poco espacio o estás bajo ataque, y conserva piezas si atacas. Antes de entrar en un final, evalúalo primero.",
    },
    patterns: [
      {
        en: "You can exchange your worst piece for a good one of the opponent.",
        es: "Puedes cambiar tu peor pieza por una buena del rival.",
      },
      {
        en: "An exchange would leave a simpler position with your extra pawn.",
        es: "Un cambio dejaría una posición más simple con tu peón de más.",
      },
    ],
    examples: [
      {
        fen: "3r4/pp2k1pp/5p2/8/8/5P2/PPP2KPP/3R4 w - - 0 1",
        line: ["Rxd8", "Kxd8", "Ke3"],
        squares: ["d1", "d8", "e3"],
        note: {
          en: "White has an extra pawn and exchanges the last rooks. In the pawn ending Black has no active piece left, so the extra pawn becomes much stronger.",
          es: "Las blancas tienen un peón de más y cambian las últimas torres. En el final de peones las negras no conservan piezas activas y el peón extra pesa mucho más.",
        },
      },
    ],
    counterexamples: [
      {
        fen: "8/5rk1/8/8/7P/3B4/5R2/6K1 w - - 0 1",
        line: ["Rxf7+", "Kxf7"],
        squares: ["f7", "h4", "d3", "h8"],
        note: {
          en: "White is far ahead, but exchanging rooks here only draws. The bishop on d3 cannot control h8, where the pawn promotes, and the black king reaches that corner. White should keep the rooks.",
          es: "Las blancas tienen mucha ventaja, pero cambiar las torres aquí solo da tablas. El alfil de d3 no controla h8, donde corona el peón, y el rey negro llega a esa esquina. Deben conservar las torres.",
        },
      },
    ],
    misconceptions: [
      {
        en: "Thinking that when ahead, every exchange helps.",
        es: "Creer que con ventaja todo cambio ayuda.",
      },
      {
        en: "Thinking that pieces of equal value are always interchangeable.",
        es: "Creer que las piezas de igual valor siempre son equivalentes.",
      },
    ],
    assessment: [
      {
        en: "Explains what each side has left after an exchange.",
        es: "Explica qué le queda a cada bando después de un cambio.",
      },
      { en: "Declines an exchange that helps the opponent.", es: "Rechaza un cambio que favorece al rival." },
    ],
    related: ["conversion", "bishop-pair", "drawing-techniques"],
  },
  {
    id: "positional-compensation",
    category: "positional",
    name: { en: "Positional compensation", es: "Compensación posicional" },
    difficulty: 4,
    prerequisites: ["piece-activity", "initiative"],
    objective: {
      en: "Decide whether activity, structure or time is worth the missing material.",
      es: "Decidir si la actividad, la estructura o el tiempo valen el material que falta.",
    },
    explanation: {
      en: "Compensation is what you have in return for less material. It can be better development, active pieces, the bishop pair, an unsafe enemy king or a damaged structure. Name it concretely and ask how long it will last. If the opponent can finish developing without trouble, the material will count.",
      es: "La compensación es lo que tienes a cambio de material. Puede ser mejor desarrollo, piezas activas, la pareja de alfiles, un rey rival inseguro o una estructura dañada. Nómbrala de forma concreta y pregunta cuánto va a durar. Si el rival termina de desarrollarse sin problemas, el material pesará.",
    },
    patterns: [
      {
        en: "You are a pawn down but your pieces are out and the opponent's are not.",
        es: "Tienes un peón menos, pero tus piezas están en juego y las del rival no.",
      },
      {
        en: "The opponent has to spend several moves to consolidate.",
        es: "El rival necesita varias jugadas para consolidarse.",
      },
    ],
    examples: [
      {
        fen: "r1bq1rk1/2p1bppp/p7/1p1nR3/8/1BP5/PP1P1PPP/RNBQ2K1 b - - 0 11",
        line: ["c6", "d4", "Bd6"],
        squares: ["e5", "d6", "b1", "c1"],
        note: {
          en: "The Marshall Attack. Black is a pawn down, but the bishop gains time against the rook and White's queenside pieces are still at home. This is lasting, well-studied pressure, although the engine still gives White a slight edge.",
          es: "El Ataque Marshall. Las negras tienen un peón menos, pero el alfil gana tiempo contra la torre y las piezas blancas del flanco de dama siguen en casa. Es una presión duradera y muy estudiada, aunque el motor aún da una ligera ventaja a las blancas.",
        },
      },
    ],
    counterexamples: [
      {
        fen: "rnbqkbnr/pppp1ppp/8/4p3/3P4/8/PPP1PPPP/RNBQKBNR w KQkq - 0 2",
        line: ["dxe5", "Nc6", "Nf3"],
        squares: ["e5", "f3", "c6"],
        note: {
          en: "In the Englund Gambit Black gives a pawn and gets one developed knight. White protects the pawn while developing, so there is not enough in return.",
          es: "En el Gambito Englund las negras dan un peón y solo consiguen un caballo desarrollado. Las blancas protegen el peón mientras se desarrollan, así que la compensación no alcanza.",
        },
      },
    ],
    misconceptions: [
      {
        en: "Thinking that having some activity is always enough for a pawn.",
        es: "Creer que un poco de actividad siempre compensa un peón.",
      },
      {
        en: "Thinking that the side with more material is better by definition.",
        es: "Creer que el bando con más material está mejor por definición.",
      },
    ],
    assessment: [
      {
        en: "Lists the concrete compensation in a gambit position.",
        es: "Enumera la compensación concreta en una posición de gambito.",
      },
      {
        en: "Says what the side with more material must do to neutralize it.",
        es: "Dice qué debe hacer el bando con más material para neutralizarla.",
      },
    ],
    related: ["positional-sacrifice", "exchange-sacrifice", "position-evaluation"],
  },
  {
    id: "strategic-planning",
    category: "positional",
    name: { en: "Making a plan", es: "Crear un plan" },
    difficulty: 3,
    prerequisites: ["piece-activity", "pawn-breaks"],
    objective: {
      en: "Turn the features of a position into a short, realistic plan.",
      es: "Convertir las características de una posición en un plan corto y realista.",
    },
    explanation: {
      en: "A plan is a goal and the moves that lead to it. Start from facts: pawn structure, king safety, weak points and the worst piece. Choose one goal, such as a pawn break or a better square for a knight. Check tactics on every move and change the plan when the position changes.",
      es: "Un plan es una meta y las jugadas que llevan a ella. Parte de los hechos: estructura de peones, seguridad de los reyes, puntos débiles y la peor pieza. Elige una sola meta, como una ruptura o una casilla mejor para un caballo. Revisa la táctica en cada jugada y cambia el plan cuando cambie la posición.",
    },
    patterns: [
      {
        en: "No side has immediate threats and there are several reasonable moves.",
        es: "Nadie tiene amenazas inmediatas y hay varias jugadas razonables.",
      },
      {
        en: "The pawns point to the side of the board where you have more space.",
        es: "Los peones señalan el sector del tablero donde tienes más espacio.",
      },
    ],
    examples: [
      {
        fen: "r1bq1rk1/ppp1npbp/3p1np1/3Pp3/2P1P3/2N2N2/PP2BPPP/R1BQ1RK1 w - - 1 9",
        line: ["Ne1", "Nd7", "Nd3", "f5"],
        squares: ["d5", "c5", "f5", "d3"],
        note: {
          en: "The center is closed, so each side plays on a flank. White moves the knight to d3 to support c5. Black frees the f-pawn and plays …f5 toward the white king.",
          es: "El centro está cerrado, así que cada bando juega en un flanco. Las blancas llevan el caballo a d3 para apoyar c5. Las negras liberan el peón f y juegan …f5 hacia el rey blanco.",
        },
      },
    ],
    counterexamples: [
      {
        fen: "r1bqkbnr/pppp1ppp/2n5/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR b KQkq - 3 3",
        line: ["Nf6", "Qxf7#"],
        squares: ["h5", "f7", "c4"],
        note: {
          en: "Black follows a sensible general plan, developing the knight to f6, and is mated. A direct threat always comes before any plan.",
          es: "Las negras siguen un plan general sensato, desarrollar el caballo a f6, y reciben mate. Una amenaza directa siempre va antes que cualquier plan.",
        },
      },
    ],
    misconceptions: [
      {
        en: "Thinking that a plan must be long. Three or four moves are usually enough.",
        es: "Creer que un plan debe ser largo. Tres o cuatro jugadas suelen bastar.",
      },
      {
        en: "Thinking that once you choose a plan you must finish it.",
        es: "Creer que una vez elegido el plan hay que terminarlo.",
      },
    ],
    assessment: [
      {
        en: "Explains a plan with one goal and two or three moves.",
        es: "Explica un plan con una meta y dos o tres jugadas.",
      },
      {
        en: "Adjusts the plan after an important exchange or pawn move.",
        es: "Ajusta el plan después de un cambio o avance de peón importante.",
      },
    ],
    related: ["position-evaluation", "opening-to-middlegame", "prophylaxis"],
  },
];
