import type { Concept } from "../../../domain/pedagogy/concept.ts";

export const pawnStructureConcepts: Concept[] = [
  {
    id: "isolated-pawns",
    category: "pawn-structure",
    name: { en: "Isolated pawns", es: "Peones aislados" },
    difficulty: 3,
    prerequisites: ["weak-squares", "open-files"],
    objective: {
      en: "Judge an isolated pawn as a weakness or a strength.",
      es: "Evaluar si un peón aislado es una debilidad o una fuerza.",
    },
    explanation: {
      en: "A pawn is isolated when there is no friendly pawn on the neighboring files. No pawn can protect it, and the square in front of it is a good post for an enemy piece. In return, an isolated central pawn gives space and open files. As pieces come off, the weakness usually matters more.",
      es: "Un peón está aislado cuando no hay peones propios en las columnas vecinas. Ningún peón puede protegerlo y la casilla de enfrente es un buen puesto para una pieza rival. A cambio, un peón central aislado da espacio y columnas abiertas. Cuantas más piezas se cambian, más suele pesar la debilidad.",
    },
    patterns: [
      {
        en: "A pawn has no friend on either side of it.",
        es: "Un peón no tiene compañeros en las columnas de al lado.",
      },
      {
        en: "An enemy piece can settle right in front of the pawn.",
        es: "Una pieza rival puede instalarse justo delante del peón.",
      },
    ],
    examples: [
      {
        fen: "r5k1/pp3ppp/5n2/3p4/3N4/4P3/PP3PPP/R5K1 w - - 0 1",
        line: ["Rc1"],
        squares: ["d5", "d4", "c1"],
        note: {
          en: "The pawn on d5 is isolated and the knight on d4 blocks it. Few pieces remain, so Black gets little activity in return. White takes the open file and is more comfortable.",
          es: "El peón de d5 está aislado y el caballo de d4 lo bloquea. Quedan pocas piezas, así que las negras reciben poca actividad a cambio. Las blancas toman la columna abierta y están más cómodas.",
        },
      },
    ],
    counterexamples: [
      {
        fen: "r1bq1rk1/4bppp/p1n1pn2/1p6/3P4/P1N2N2/BP3PPP/R1BQR1K1 w - - 0 12",
        line: ["d5", "exd5", "Nxd5"],
        squares: ["d4", "d5", "a2", "e1"],
        note: {
          en: "Here the isolated d-pawn is a strength. White pushes it to d5 and opens lines for the bishop on a2 and the rook on e1. White is better, and the weakness has disappeared.",
          es: "Aquí el peón d aislado es una fuerza. Las blancas lo avanzan a d5 y abren líneas para el alfil de a2 y la torre de e1. Las blancas están mejor y la debilidad desapareció.",
        },
      },
    ],
    misconceptions: [
      {
        en: "Thinking that an isolated pawn is always bad.",
        es: "Creer que un peón aislado siempre es malo.",
      },
      {
        en: "Thinking that the attacker should win the pawn at once. Blocking it first is often the better method.",
        es: "Creer que hay que ganar el peón enseguida. Muchas veces conviene bloquearlo primero.",
      },
    ],
    assessment: [
      {
        en: "Names the blocking square and the best piece to put there.",
        es: "Nombra la casilla de bloqueo y la mejor pieza para ocuparla.",
      },
      {
        en: "Chooses activity with the pawn and exchanges against it.",
        es: "Busca actividad cuando tiene el peón y cambios cuando juega contra él.",
      },
    ],
    related: ["hanging-pawns", "pawn-islands", "caro-kann-structures"],
  },
  {
    id: "doubled-pawns",
    category: "pawn-structure",
    name: { en: "Doubled pawns", es: "Peones doblados" },
    difficulty: 3,
    prerequisites: ["open-files", "weak-squares"],
    objective: {
      en: "Weigh the damage of doubled pawns against the lines they open.",
      es: "Comparar el daño de los peones doblados con las líneas que abren.",
    },
    explanation: {
      en: "Doubled pawns are two pawns of one color on the same file. They cannot protect each other, and they make it harder to create a passed pawn. They also open a file and can control key squares. Ask whether the enemy can attack them and whether your pieces use the open lines.",
      es: "Los peones doblados son dos peones del mismo color en una columna. No pueden protegerse entre sí y dificultan crear un peón pasado. También abren una columna y pueden controlar casillas clave. Pregunta si el rival puede atacarlos y si tus piezas aprovechan las líneas abiertas.",
    },
    patterns: [
      {
        en: "A pawn captured toward a file where you already had one.",
        es: "Un peón capturó hacia una columna donde ya tenías otro.",
      },
      {
        en: "No neighboring pawn can defend the front pawn.",
        es: "Ningún peón vecino puede defender al peón de adelante.",
      },
    ],
    examples: [
      {
        fen: "r1bqk2r/p2p1ppp/1pn1pn2/2p5/2PP4/P1PBP3/5PPP/R1BQK1NR w KQkq - 0 8",
        line: [],
        squares: ["c3", "c4", "a6", "a5"],
        note: {
          en: "In this Nimzo-Indian White has pawns on c3 and c4. No white pawn can protect c4, so Black plans …Ba6 and …Na5 against it. White gets the bishop pair and a strong center in return.",
          es: "En esta Nimzo-India las blancas tienen peones en c3 y c4. Ningún peón blanco protege c4, así que las negras planean …Ba6 y …Na5 contra él. A cambio, las blancas tienen la pareja de alfiles y un centro fuerte.",
        },
      },
    ],
    counterexamples: [
      {
        fen: "rnbqkb1r/pp2pppp/2p2n2/8/3PN3/8/PPP2PPP/R1BQKBNR w KQkq - 1 5",
        line: ["Nxf6+", "exf6"],
        squares: ["f6", "f7", "e8"],
        note: {
          en: "Black accepts doubled f-pawns in this Caro-Kann and stays close to equality. The pawn on f6 helps to cover the king, the e-file opens and the bishop on f8 can come out.",
          es: "En esta Caro-Kann las negras aceptan peones doblados en la columna f y siguen cerca de la igualdad. El peón de f6 ayuda a cubrir al rey, se abre la columna e y el alfil de f8 puede salir.",
        },
      },
    ],
    misconceptions: [
      {
        en: "Thinking that doubled pawns always lose the endgame.",
        es: "Creer que los peones doblados siempre pierden el final.",
      },
      {
        en: "Thinking that it is worth giving a bishop every time to double pawns.",
        es: "Creer que siempre vale la pena dar un alfil para doblar peones.",
      },
    ],
    assessment: [
      {
        en: "Says what the doubled pawns lose and what they gain.",
        es: "Dice qué pierden y qué ganan los peones doblados.",
      },
      {
        en: "Chooses a recapture by comparing structure and activity.",
        es: "Elige cómo recapturar comparando estructura y actividad.",
      },
    ],
    related: ["pawn-majorities", "bishop-pair", "isolated-pawns"],
  },
  {
    id: "backward-pawns",
    category: "pawn-structure",
    name: { en: "Backward pawns", es: "Peones retrasados" },
    difficulty: 3,
    prerequisites: ["semi-open-files", "weak-squares"],
    objective: {
      en: "Recognize a backward pawn and fight for the square in front of it.",
      es: "Reconocer un peón retrasado y luchar por la casilla que tiene delante.",
    },
    explanation: {
      en: "A backward pawn has fallen behind its neighbors, so no pawn can support its advance. On a half-open file it is a natural target for rooks. The square in front decides the fight: if the enemy controls it, the pawn stays weak. If the pawn can advance safely, the problem is solved.",
      es: "Un peón retrasado quedó detrás de sus vecinos, así que ningún peón puede apoyar su avance. En una columna semiabierta es un objetivo natural para las torres. La casilla de enfrente decide la lucha: si la controla el rival, el peón sigue débil. Si puede avanzar con seguridad, el problema se resuelve.",
    },
    patterns: [
      {
        en: "The neighboring pawns have advanced and this one stayed behind on a half-open file.",
        es: "Los peones vecinos avanzaron y este quedó atrás en una columna semiabierta.",
      },
      {
        en: "Count who controls the square in front of the pawn.",
        es: "Cuenta quién controla la casilla que está delante del peón.",
      },
    ],
    examples: [
      {
        fen: "r1bqkb1r/pp3ppp/2np1n2/4p3/4P3/1NN5/PPP1BPPP/R1BQK2R b KQkq - 1 7",
        line: ["Be7"],
        squares: ["d6", "d5", "e5", "c3"],
        note: {
          en: "Black's pawn on d6 is backward: the e-pawn has passed it and there is no c-pawn. White watches d5 with the knight and the e4 pawn to stop it from advancing.",
          es: "El peón negro de d6 está retrasado: el peón e ya lo pasó y no hay peón c. Las blancas vigilan d5 con el caballo y el peón de e4 para impedir su avance.",
        },
      },
    ],
    counterexamples: [
      {
        fen: "r1bq1rk1/pp2bppp/2np1n2/4p3/4P3/1NN2P2/PPP1B1PP/R1BQ1RK1 b - - 0 9",
        line: ["Be6", "Be3", "d5"],
        squares: ["d6", "d5", "e6"],
        note: {
          en: "The same structure, but White spent a move on f3. Black prepares with …Be6 and advances …d5. The backward pawn is exchanged and the game is balanced.",
          es: "Es la misma estructura, pero las blancas gastaron una jugada en f3. Las negras preparan …d5 con …Be6 y avanzan. El peón retrasado se cambia y el juego queda equilibrado.",
        },
      },
    ],
    misconceptions: [
      {
        en: "Thinking that every pawn that is behind is backward. If another pawn can support it, it is not.",
        es: "Creer que todo peón que está atrás es retrasado. Si otro peón puede apoyarlo, no lo es.",
      },
      {
        en: "Thinking that the pawn itself is the only target. The square in front is often worth more.",
        es: "Creer que el único objetivo es el peón. Muchas veces vale más la casilla de enfrente.",
      },
    ],
    assessment: [
      {
        en: "Counts the control of the square in front of the pawn.",
        es: "Cuenta el control de la casilla que está delante del peón.",
      },
      {
        en: "Advances the backward pawn when it is tactically possible.",
        es: "Avanza el peón retrasado cuando la táctica lo permite.",
      },
    ],
    related: ["sicilian-structures", "outposts", "minority-attack"],
  },
  {
    id: "passed-pawns",
    category: "pawn-structure",
    name: { en: "Passed pawns", es: "Peones pasados" },
    difficulty: 2,
    prerequisites: ["special-moves", "piece-activity"],
    objective: {
      en: "Create, advance and block passed pawns.",
      es: "Crear, avanzar y bloquear peones pasados.",
    },
    explanation: {
      en: "A pawn is passed when no enemy pawn can stop it on its file or on the neighboring ones. The enemy must use pieces or the king to hold it. Its value grows as it advances and as pieces are exchanged. A firm blockade right in front of it reduces its strength.",
      es: "Un peón es pasado cuando ningún peón rival puede detenerlo, ni en su columna ni en las vecinas. El rival debe usar piezas o el rey para frenarlo. Su valor crece al avanzar y al cambiarse piezas. Un bloqueo firme justo delante le quita fuerza.",
    },
    patterns: [
      {
        en: "Look ahead of your pawn on three files: there are no enemy pawns.",
        es: "Mira delante de tu peón en tres columnas: no hay peones rivales.",
      },
      {
        en: "The passed pawn is far from the other pawns and pulls the enemy king away.",
        es: "El peón pasado está lejos de los demás y aleja al rey rival.",
      },
    ],
    examples: [
      {
        fen: "8/5kpp/5p2/8/P7/5P2/5KPP/8 w - - 0 1",
        line: ["a5", "Ke6", "a6"],
        squares: ["a4", "a8", "f7"],
        note: {
          en: "The a-pawn has no enemy pawn in its way. Black's king is too far to catch it, so White wins by simply running.",
          es: "El peón a no tiene peones rivales en su camino. El rey negro está demasiado lejos para alcanzarlo, así que las blancas ganan simplemente corriendo.",
        },
      },
    ],
    counterexamples: [
      {
        fen: "8/8/3k4/3P4/3K4/8/8/8 w - - 0 1",
        line: ["Kc4", "Kd7"],
        squares: ["d5", "d6"],
        note: {
          en: "White has a passed pawn and an extra pawn, but the black king blocks it on d6. With correct defense the game is a draw.",
          es: "Las blancas tienen un peón pasado y de ventaja, pero el rey negro lo bloquea en d6. Con defensa correcta la partida es tablas.",
        },
      },
    ],
    misconceptions: [
      {
        en: "Thinking that you should push a passed pawn as fast as possible. Without support it can be lost.",
        es: "Creer que hay que avanzar el peón pasado lo más rápido posible. Sin apoyo se puede perder.",
      },
      { en: "Thinking that a passed pawn always wins.", es: "Creer que un peón pasado siempre gana." },
    ],
    assessment: [
      {
        en: "Identifies all passed pawns and possible ones.",
        es: "Identifica todos los peones pasados y los que pueden llegar a serlo.",
      },
      {
        en: "Uses a king or a knight to block an enemy passed pawn.",
        es: "Usa el rey o un caballo para bloquear un peón pasado rival.",
      },
    ],
    related: ["connected-passed-pawns", "rule-of-the-square", "pawn-majorities"],
  },
  {
    id: "connected-passed-pawns",
    category: "pawn-structure",
    name: { en: "Connected passed pawns", es: "Peones pasados ligados" },
    difficulty: 3,
    prerequisites: ["passed-pawns"],
    objective: {
      en: "Advance two neighboring passed pawns so that they support each other.",
      es: "Avanzar dos peones pasados vecinos de modo que se apoyen.",
    },
    explanation: {
      en: "Two passed pawns on neighboring files are connected. When one advances, the other can protect it. If both reach the sixth rank, they usually beat a lone rook. While they are still far back, the enemy king and rook can attack them together and win them.",
      es: "Dos peones pasados en columnas vecinas están ligados. Cuando uno avanza, el otro puede protegerlo. Si los dos llegan a la sexta fila, suelen vencer a una torre sola. Mientras siguen atrasados, el rey y la torre rivales pueden atacarlos juntos y ganarlos.",
    },
    patterns: [
      {
        en: "Two of your passed pawns stand on neighboring files.",
        es: "Dos peones pasados tuyos están en columnas vecinas.",
      },
      {
        en: "Check how far the enemy king is and which rank the pawns have reached.",
        es: "Mira a qué distancia está el rey rival y a qué fila llegaron los peones.",
      },
    ],
    examples: [
      {
        fen: "6k1/8/PP6/8/8/8/1r6/7K w - - 0 1",
        line: ["b7", "Kg7", "a7"],
        squares: ["a6", "b6", "b7", "a7", "b2"],
        note: {
          en: "The rook cannot stop both pawns on the sixth rank, and the black king is far away. After a7 one of them promotes.",
          es: "La torre no puede detener a los dos peones de la sexta fila y el rey negro está lejos. Tras a7 uno de ellos corona.",
        },
      },
    ],
    counterexamples: [
      {
        fen: "8/8/2k5/8/PP6/8/1r6/7K b - - 0 1",
        line: ["Rxb4"],
        squares: ["a4", "b4", "c6", "b2"],
        note: {
          en: "The pawns are only on the fourth rank and the black king is near. The rook takes one, and the other cannot get past the king and rook. Black wins.",
          es: "Los peones están apenas en la cuarta fila y el rey negro está cerca. La torre captura uno y el otro no puede superar al rey y a la torre. Ganan las negras.",
        },
      },
    ],
    misconceptions: [
      {
        en: "Thinking that they must advance side by side at every moment. Often one steps ahead and the other protects it.",
        es: "Creer que deben avanzar siempre a la par. Muchas veces uno se adelanta y el otro lo protege.",
      },
      {
        en: "Thinking that they are unstoppable on any rank.",
        es: "Creer que son imparables en cualquier fila.",
      },
    ],
    assessment: [
      {
        en: "Chooses which pawn to push first and avoids a blockade.",
        es: "Elige qué peón avanzar primero y evita el bloqueo.",
      },
      {
        en: "Compares pawn progress with the distance of the enemy king.",
        es: "Compara el avance de los peones con la distancia del rey rival.",
      },
    ],
    related: ["pawn-races", "rook-activity", "pawn-chains"],
  },
  {
    id: "pawn-chains",
    category: "pawn-structure",
    name: { en: "Pawn chains", es: "Cadenas de peones" },
    difficulty: 3,
    prerequisites: ["pawn-breaks"],
    objective: {
      en: "Find the base of a chain and the breaks that attack it.",
      es: "Encontrar la base de una cadena y las rupturas que la atacan.",
    },
    explanation: {
      en: "A pawn chain is a diagonal line of pawns that protect each other. The rear pawn, the base, has no pawn protecting it. Attacking the base is the usual plan because the whole chain rests on it. The front pawn, the head, can also be attacked. The chain points to the side where you have more space.",
      es: "Una cadena es una línea diagonal de peones que se protegen entre sí. El último, la base, no tiene otro peón que lo proteja. Atacar la base es el plan habitual, porque toda la cadena se apoya en ella. También se puede atacar el peón de adelante, la cabeza. La cadena apunta al flanco donde tienes más espacio.",
    },
    patterns: [
      {
        en: "Two or more pawns of one color stand on a diagonal.",
        es: "Dos o más peones de un color están en diagonal.",
      },
      {
        en: "A pawn of yours can advance and attack the base.",
        es: "Un peón tuyo puede avanzar y atacar la base.",
      },
    ],
    examples: [
      {
        fen: "rnbqkbnr/ppp2ppp/4p3/3pP3/3P4/8/PPP2PPP/RNBQKBNR b KQkq - 0 3",
        line: ["c5"],
        squares: ["d4", "e5", "c5"],
        note: {
          en: "White's chain is d4 and e5. Its base is d4, and Black attacks it at once with …c5. If d4 falls, e5 loses its support.",
          es: "La cadena blanca es d4 y e5. Su base es d4 y las negras la atacan enseguida con …c5. Si cae d4, e5 pierde su apoyo.",
        },
      },
    ],
    counterexamples: [
      {
        fen: "r1bqkb1r/pp1n1ppp/2n1p3/3pP3/3P4/3B4/PP1NNPPP/R1BQK2R b KQkq - 0 8",
        line: ["f6", "exf6", "Nxf6"],
        squares: ["e5", "f6", "d4"],
        note: {
          en: "Black has already attacked the base, and d4 is well defended. Now the right break is against the head: …f6 removes the pawn on e5 and frees the pieces.",
          es: "Las negras ya atacaron la base y d4 está bien defendido. Ahora la ruptura correcta va contra la cabeza: …f6 elimina el peón de e5 y libera las piezas.",
        },
      },
    ],
    misconceptions: [
      { en: "Thinking that you may only attack the base.", es: "Creer que solo se puede atacar la base." },
      {
        en: "Thinking that a chain cannot move or change. One exchange can dissolve it.",
        es: "Creer que una cadena no cambia. Un solo cambio puede deshacerla.",
      },
    ],
    assessment: [
      {
        en: "Marks the base and the head of both chains.",
        es: "Marca la base y la cabeza de las dos cadenas.",
      },
      {
        en: "Chooses a break according to which point is less protected.",
        es: "Elige la ruptura según el punto menos protegido.",
      },
    ],
    related: ["french-structures", "kings-indian-structures", "space-advantage"],
  },
  {
    id: "pawn-islands",
    category: "pawn-structure",
    name: { en: "Pawn islands", es: "Islas de peones" },
    difficulty: 2,
    prerequisites: ["piece-safety", "open-files"],
    objective: {
      en: "Count pawn groups and use the count to compare structures.",
      es: "Contar los grupos de peones y usar la cuenta para comparar estructuras.",
    },
    explanation: {
      en: "A pawn island is a group of pawns separated from the others by a file without friendly pawns. Fewer islands are usually easier to defend because pawns can protect each other. The difference is felt most in endgames with rooks. It is one factor among several, and active pieces can outweigh it.",
      es: "Una isla de peones es un grupo separado de los demás por una columna sin peones propios. Tener menos islas suele ser más fácil de defender, porque los peones se protegen entre sí. La diferencia se nota más en los finales con torres. Es un factor entre varios, y las piezas activas pueden pesar más.",
    },
    patterns: [
      {
        en: "Go file by file and count each gap between groups.",
        es: "Recorre las columnas una por una y cuenta cada hueco entre grupos.",
      },
      {
        en: "Look for islands of one pawn, or of doubled pawns only.",
        es: "Busca islas de un solo peón o formadas solo por peones doblados.",
      },
    ],
    examples: [
      {
        fen: "r5k1/p1p2ppp/2p5/8/8/8/PPP2PPP/R5K1 w - - 0 1",
        line: [],
        squares: ["a7", "c7", "c6", "f7"],
        note: {
          en: "White has two islands and Black has three: a7, the doubled c-pawns, and the kingside. Material is equal, but Black's queenside pawns are easier to attack, so White is better.",
          es: "Las blancas tienen dos islas y las negras tres: a7, los peones c doblados y el flanco de rey. El material es igual, pero los peones negros del flanco de dama son más fáciles de atacar y las blancas están mejor.",
        },
      },
    ],
    counterexamples: [
      {
        fen: "r1bq1rk1/pp3ppp/2n2n2/2bp4/8/2N2NP1/PP2PPBP/R1BQ1RK1 w - - 0 10",
        line: [],
        squares: ["d5", "c5", "c6", "f6"],
        note: {
          en: "In this Tarrasch Defense Black has three islands and White has two. Even so, White's edge is small, because Black's pieces are active and the d-pawn takes space.",
          es: "En esta Defensa Tarrasch las negras tienen tres islas y las blancas dos. Aun así, la ventaja blanca es pequeña, porque las piezas negras son activas y el peón d gana espacio.",
        },
      },
    ],
    misconceptions: [
      {
        en: "Thinking that the side with fewer islands is always better.",
        es: "Creer que el bando con menos islas siempre está mejor.",
      },
      {
        en: "Thinking that counting islands replaces looking at each weak pawn.",
        es: "Creer que contar islas reemplaza mirar cada peón débil.",
      },
    ],
    assessment: [
      { en: "Counts the islands of both sides correctly.", es: "Cuenta bien las islas de ambos bandos." },
      {
        en: "Considers islands before choosing a pawn recapture.",
        es: "Tiene en cuenta las islas antes de elegir con qué peón recapturar.",
      },
    ],
    related: ["isolated-pawns", "doubled-pawns", "rook-activity"],
  },
  {
    id: "hanging-pawns",
    category: "pawn-structure",
    name: { en: "Hanging pawns", es: "Peones colgantes" },
    difficulty: 4,
    prerequisites: ["isolated-pawns", "pawn-breaks"],
    objective: {
      en: "Play with and against two neighboring central pawns without pawn support.",
      es: "Jugar con y contra dos peones centrales vecinos sin apoyo de otros peones.",
    },
    explanation: {
      en: "Hanging pawns are two neighboring pawns, usually on the c- and d-files, with no friendly pawns on the files beside them. Side by side they control many central squares. If one is forced to advance, the other can become weak. The owner wants a well-timed push, and the opponent wants to fix and attack them.",
      es: "Los peones colgantes son dos peones vecinos, casi siempre en las columnas c y d, sin peones propios en las columnas de al lado. Juntos controlan muchas casillas centrales. Si uno se ve obligado a avanzar, el otro puede quedar débil. Su dueño busca un avance oportuno, y el rival quiere fijarlos y atacarlos.",
    },
    patterns: [
      {
        en: "Pawns on c and d stand side by side, with no b- or e-pawn next to them.",
        es: "Los peones c y d están lado a lado, sin peón b ni e junto a ellos.",
      },
      {
        en: "Both files in front of them are half-open for the enemy rooks.",
        es: "Las dos columnas están semiabiertas para las torres rivales.",
      },
    ],
    examples: [
      {
        fen: "rnr3k1/4qpp1/p3b2p/1Bpp4/8/Q3PN2/PP3PPP/2R2RK1 b - - 1 16",
        line: [],
        squares: ["c5", "d5", "c1", "a3"],
        note: {
          en: "Black's pawns on c5 and d5 are hanging. White already attacks c5 with the queen and the rook. For now Black defends them and the position is balanced.",
          es: "Los peones negros de c5 y d5 son colgantes. Las blancas ya atacan c5 con la dama y la torre. Por ahora las negras los defienden y la posición está equilibrada.",
        },
      },
    ],
    counterexamples: [
      {
        fen: "r2q1rk1/pb2bppp/1pn1pn2/8/2PP4/2NB1N2/PB3PPP/R2QR1K1 w - - 0 1",
        line: ["d5"],
        squares: ["c4", "d4", "d5", "b2"],
        note: {
          en: "Here White's hanging pawns are an attacking weapon. The push d5 hits the knight on c6, challenges e6 and opens lines. Once the c3 knight moves, the b2 bishop joins in.",
          es: "Aquí los peones colgantes blancos son un arma de ataque. El avance d5 golpea el caballo de c6, desafía e6 y abre líneas. Si el caballo de c3 se mueve, también despierta el alfil de b2.",
        },
      },
    ],
    misconceptions: [
      {
        en: "Thinking that the name means that they are about to be captured.",
        es: "Creer que el nombre significa que están a punto de caer.",
      },
      {
        en: "Thinking that the owner should wait. Without activity the pawns become targets.",
        es: "Creer que su dueño debe esperar. Sin actividad, los peones se vuelven objetivos.",
      },
    ],
    assessment: [
      {
        en: "Recognizes the structure and names the push that both sides watch.",
        es: "Reconoce la estructura y nombra el avance que ambos bandos vigilan.",
      },
      {
        en: "Says which square becomes weak after one of the pawns advances.",
        es: "Dice qué casilla se debilita cuando avanza uno de los peones.",
      },
    ],
    related: ["pawn-islands", "piece-activity", "strategic-planning"],
  },
  {
    id: "pawn-majorities",
    category: "pawn-structure",
    name: { en: "Pawn majorities", es: "Mayorías de peones" },
    difficulty: 3,
    prerequisites: ["passed-pawns"],
    objective: {
      en: "Turn a majority on one side into a passed pawn.",
      es: "Convertir una mayoría en un flanco en un peón pasado.",
    },
    explanation: {
      en: "You have a majority when you have more pawns than your opponent on one side of the board. A healthy majority can create a passed pawn. Usually the pawn without an enemy pawn in front advances first, and the others support it. A majority with doubled pawns may produce nothing.",
      es: "Tienes una mayoría cuando en un flanco hay más peones tuyos que del rival. Una mayoría sana puede crear un peón pasado. Por lo general avanza primero el peón que no tiene un peón rival enfrente, y los demás lo apoyan. Una mayoría con peones doblados puede no producir nada.",
    },
    patterns: [
      {
        en: "Count the pawns on each side of the board separately.",
        es: "Cuenta por separado los peones de cada flanco.",
      },
      {
        en: "Find the pawn of yours that faces no enemy pawn on its file.",
        es: "Busca tu peón que no tiene un peón rival en su columna.",
      },
    ],
    examples: [
      {
        fen: "6k1/pp3ppp/8/8/8/8/PPP3PP/6K1 w - - 0 1",
        line: ["Kf2", "f5", "Ke3", "Kf7", "Kd4"],
        squares: ["a2", "b2", "c2", "a7", "b7", "d4"],
        note: {
          en: "White has three pawns against two on the queenside. The c-pawn faces no enemy pawn, so it is the candidate to become passed. White first brings the king to d4 to support it.",
          es: "Las blancas tienen tres peones contra dos en el flanco de dama. El peón c no tiene rival enfrente, así que es el candidato a pasado. Primero llevan el rey a d4 para apoyarlo.",
        },
      },
    ],
    counterexamples: [
      {
        fen: "4k3/1pp2ppp/p1p5/8/4P3/8/PPP2PPP/4K3 b - - 0 1",
        line: [],
        squares: ["c6", "c7", "b7", "a6", "e4"],
        note: {
          en: "Black has four pawns against three on the queenside, but two of them are doubled. White can hold them with three. White's own majority on the kingside is healthy, so White is better.",
          es: "Las negras tienen cuatro peones contra tres en el flanco de dama, pero dos están doblados. Las blancas pueden frenarlos con tres. La mayoría blanca del flanco de rey es sana, así que las blancas están mejor.",
        },
      },
    ],
    misconceptions: [
      {
        en: "Thinking that more pawns on one side always mean a passed pawn.",
        es: "Creer que tener más peones en un flanco siempre da un peón pasado.",
      },
      {
        en: "Thinking that a queenside majority wins by itself. King activity also counts.",
        es: "Creer que una mayoría en el flanco de dama gana sola. La actividad del rey también cuenta.",
      },
    ],
    assessment: [
      {
        en: "Names the majority of each side and its candidate pawn.",
        es: "Nombra la mayoría de cada bando y su peón candidato.",
      },
      {
        en: "Advances the majority without letting it be blocked.",
        es: "Avanza la mayoría sin dejar que la bloqueen.",
      },
    ],
    related: ["minority-attack", "conversion", "doubled-pawns"],
  },
  {
    id: "minority-attack",
    category: "pawn-structure",
    name: { en: "Minority attack", es: "Ataque de minorías" },
    difficulty: 4,
    prerequisites: ["semi-open-files", "pawn-majorities"],
    objective: {
      en: "Use fewer pawns to create a weakness in a larger group.",
      es: "Usar menos peones para crear una debilidad en un grupo mayor.",
    },
    explanation: {
      en: "In a minority attack you advance a small group of pawns against a larger one. The goal is not a passed pawn but a weakness: after the exchange the opponent keeps a backward or isolated pawn. In the Carlsbad structure White does it with b4-b5 against c6. Then the rooks press on the half-open file.",
      es: "En el ataque de minorías avanzas un grupo pequeño de peones contra uno más grande. La meta no es un peón pasado, sino una debilidad: tras el cambio, al rival le queda un peón retrasado o aislado. En la estructura Carlsbad las blancas lo hacen con b4-b5 contra c6. Después las torres presionan por la columna semiabierta.",
    },
    patterns: [
      {
        en: "You have two pawns against three and a half-open file next to them.",
        es: "Tienes dos peones contra tres y una columna semiabierta al lado.",
      },
      {
        en: "An enemy pawn on c6 or c3 can be attacked by your b-pawn.",
        es: "Un peón rival en c6 o c3 puede ser atacado por tu peón b.",
      },
    ],
    examples: [
      {
        fen: "r1bqr1k1/pp2bppp/2p2nn1/3p2B1/3P4/2NBPN2/PPQ2PPP/1R3RK1 w - - 2 12",
        line: ["b4", "a6", "a4"],
        squares: ["b4", "b5", "c6", "b1", "c2"],
        note: {
          en: "White advances the a- and b-pawns against three black pawns. The next step is b5. If the pawns are exchanged there, Black can be left with a weak pawn on c6.",
          es: "Las blancas avanzan los peones a y b contra tres peones negros. El paso siguiente es b5. Si se cambian los peones ahí, a las negras les puede quedar un peón débil en c6.",
        },
      },
    ],
    counterexamples: [
      {
        fen: "r1bqr1k1/1p1nbppp/p1p2n2/3p2B1/3P4/2NBPN2/PP3PPP/1R1Q1RK1 w - - 0 11",
        line: ["b4", "b5"],
        squares: ["b5", "b4", "c6", "c4", "d7"],
        note: {
          en: "Black stops the attack with …b5, so White cannot play b5. The pawn on c6 is backward, but the knight on d7 can go to b6 and c4. The game is about equal.",
          es: "Las negras frenan el ataque con …b5 y las blancas ya no pueden jugar b5. El peón de c6 queda retrasado, pero el caballo de d7 puede ir a b6 y c4. El juego está casi igualado.",
        },
      },
    ],
    misconceptions: [
      {
        en: "Thinking that the aim is to win the pawn at once.",
        es: "Creer que la meta es ganar el peón enseguida.",
      },
      {
        en: "Thinking that you can ignore the other side of the board. The opponent usually attacks the king meanwhile.",
        es: "Creer que puedes ignorar el otro flanco. Mientras tanto, el rival suele atacar al rey.",
      },
    ],
    assessment: [
      {
        en: "Explains which weakness should remain after the exchange.",
        es: "Explica qué debilidad debe quedar después del cambio.",
      },
      {
        en: "Prepares the advance with a rook and checks Black's counterplay.",
        es: "Prepara el avance con una torre y revisa el contrajuego negro.",
      },
    ],
    related: ["carlsbad-structure", "backward-pawns", "strategic-planning"],
  },
  {
    id: "carlsbad-structure",
    category: "pawn-structure",
    name: { en: "Carlsbad structure", es: "Estructura Carlsbad" },
    difficulty: 4,
    prerequisites: ["minority-attack", "opening-to-middlegame"],
    objective: {
      en: "Know the plans of both sides after cxd5 and exd5.",
      es: "Conocer los planes de ambos bandos después de cxd5 y exd5.",
    },
    explanation: {
      en: "It arises from the Queen's Gambit when White takes on d5 and Black recaptures with the e-pawn. White has pawns on d4 and e3 and the half-open c-file. Black has pawns on d5 and c6 and the half-open e-file. White often plays b4-b5 or prepares e4. Black looks for play on the kingside and for the square e4.",
      es: "Surge del Gambito de Dama cuando las blancas capturan en d5 y las negras retoman con el peón e. Las blancas tienen peones en d4 y e3 y la columna c semiabierta. Las negras tienen peones en d5 y c6 y la columna e semiabierta. Las blancas suelen jugar b4-b5 o preparar e4. Las negras buscan juego en el flanco de rey y la casilla e4.",
    },
    patterns: [
      {
        en: "White pawns on d4 and e3 face black pawns on d5 and c6.",
        es: "Peones blancos en d4 y e3 frente a peones negros en d5 y c6.",
      },
      {
        en: "White has no c-pawn and Black has no e-pawn.",
        es: "Las blancas no tienen peón c y las negras no tienen peón e.",
      },
    ],
    examples: [
      {
        fen: "r1bqrnk1/pp2bppp/2p2n2/3p2B1/3P4/2NBPN2/PPQ2PPP/R4RK1 w - - 8 11",
        line: ["Rab1"],
        squares: ["d4", "d5", "c6", "e4", "b1"],
        note: {
          en: "Both plans are visible. White puts the rook on b1 to prepare b4-b5. Black's rook on e8 and the knights look toward e4 and the kingside.",
          es: "Se ven los dos planes. Las blancas ponen la torre en b1 para preparar b4-b5. La torre negra de e8 y los caballos miran hacia e4 y el flanco de rey.",
        },
      },
    ],
    counterexamples: [
      {
        fen: "r1bqrnk1/pp2bppp/2p2n2/3p2B1/3P4/2NBP3/PPQ1NPPP/R4RK1 w - - 0 11",
        line: ["f3"],
        squares: ["e2", "f3", "e4"],
        note: {
          en: "The pawns are the same, but the knight is on e2, not f3. Now White can choose f3 and prepare e4 in the center instead of the minority attack.",
          es: "Los peones son los mismos, pero el caballo está en e2 y no en f3. Ahora las blancas pueden elegir f3 y preparar e4 en el centro en vez del ataque de minorías.",
        },
      },
    ],
    misconceptions: [
      {
        en: "Thinking that White must always play the minority attack.",
        es: "Creer que las blancas siempre deben jugar el ataque de minorías.",
      },
      {
        en: "Thinking that Black can only wait. The e-file and the kingside offer real play.",
        es: "Creer que las negras solo pueden esperar. La columna e y el flanco de rey dan juego real.",
      },
    ],
    assessment: [
      {
        en: "Names two white plans and one black plan in this structure.",
        es: "Nombra dos planes blancos y uno negro en esta estructura.",
      },
      {
        en: "Chooses the plan according to the position of the knight on f3 or e2.",
        es: "Elige el plan según el caballo esté en f3 o en e2.",
      },
    ],
    related: ["semi-open-files", "outposts", "strategic-planning"],
  },
  {
    id: "sicilian-structures",
    category: "pawn-structure",
    name: { en: "Sicilian structures", es: "Estructuras de la Siciliana" },
    difficulty: 4,
    prerequisites: ["semi-open-files", "backward-pawns"],
    objective: {
      en: "Use the imbalance that arises when Black gives the c-pawn for the d-pawn.",
      es: "Aprovechar el desequilibrio que surge cuando las negras cambian el peón c por el peón d.",
    },
    explanation: {
      en: "In the Open Sicilian Black exchanges the c-pawn for White's d-pawn. Black gets the half-open c-file and two central pawns against one. White gets faster development and more space. White often attacks quickly, while Black presses on the c-file and prepares …d5 or …b5.",
      es: "En la Siciliana Abierta las negras cambian su peón c por el peón d blanco. Obtienen la columna c semiabierta y dos peones centrales contra uno. Las blancas obtienen un desarrollo más rápido y más espacio. Las blancas suelen atacar pronto, mientras las negras presionan por la columna c y preparan …d5 o …b5.",
    },
    patterns: [
      {
        en: "White has no d-pawn and Black has no c-pawn.",
        es: "Las blancas no tienen peón d y las negras no tienen peón c.",
      },
      {
        en: "Check whether Black's e-pawn is on e7, e6 or e5: it changes the value of d5.",
        es: "Mira si el peón e negro está en e7, e6 o e5: eso cambia el valor de d5.",
      },
    ],
    examples: [
      {
        fen: "rnbqkb1r/1p2pppp/p2p1n2/8/3NP3/2N5/PPP2PPP/R1BQKB1R w KQkq - 0 6",
        line: ["Be2", "e5", "Nb3"],
        squares: ["d6", "d5", "e5", "c8"],
        note: {
          en: "In the Najdorf Black can play …e5. It takes space and drives the knight away, but it leaves d6 backward and d5 without pawn control. The c-file is Black's natural source of play.",
          es: "En la Najdorf las negras pueden jugar …e5. Gana espacio y echa al caballo, pero deja d6 retrasado y d5 sin control de peones. La columna c es la fuente natural de juego negro.",
        },
      },
    ],
    counterexamples: [
      {
        fen: "r1bqkbnr/pp1ppp1p/2n3p1/8/3NP3/8/PPP2PPP/RNBQKB1R w KQkq - 0 5",
        line: ["c4", "Nf6", "Nc3"],
        squares: ["c4", "e4", "d5"],
        note: {
          en: "With c4 White builds the Maroczy Bind. The pawns on c4 and e4 make …d5 very difficult, and a quick attack is no longer White's main idea. Black must look for other breaks, such as …b5 or …f5.",
          es: "Con c4 las blancas forman el Muro de Maroczy. Los peones de c4 y e4 dificultan mucho …d5, y el ataque rápido deja de ser la idea principal blanca. Las negras deben buscar otras rupturas, como …b5 o …f5.",
        },
      },
    ],
    misconceptions: [
      {
        en: "Thinking that all Sicilians have the same plan.",
        es: "Creer que todas las Sicilianas tienen el mismo plan.",
      },
      {
        en: "Thinking that the pawn on d6 is always weak. If …d5 works, it is a strength.",
        es: "Creer que el peón de d6 siempre es débil. Si …d5 funciona, es una fuerza.",
      },
    ],
    assessment: [
      {
        en: "Names the half-open file of each side and its use.",
        es: "Nombra la columna semiabierta de cada bando y su uso.",
      },
      { en: "Recognizes when …d5 frees Black's game.", es: "Reconoce cuándo …d5 libera el juego negro." },
    ],
    related: ["weak-squares", "exchange-sacrifice", "initiative"],
  },
  {
    id: "french-structures",
    category: "pawn-structure",
    name: { en: "French structures", es: "Estructuras de la Francesa" },
    difficulty: 3,
    prerequisites: ["pawn-chains", "bad-bishop"],
    objective: {
      en: "Play on the correct side of the board in the locked French center.",
      es: "Jugar en el flanco correcto en el centro cerrado de la Francesa.",
    },
    explanation: {
      en: "When White plays e5, the center is locked: d4 and e5 against d5 and e6. White has more space on the kingside. Black attacks the chain with …c5 and sometimes …f6. Black's main problem is the bishop on c8, shut in by the pawn on e6.",
      es: "Cuando las blancas juegan e5, el centro se cierra: d4 y e5 contra d5 y e6. Las blancas tienen más espacio en el flanco de rey. Las negras atacan la cadena con …c5 y a veces con …f6. Su problema principal es el alfil de c8, encerrado por el peón de e6.",
    },
    patterns: [
      {
        en: "White pawns on d4 and e5 face black pawns on d5 and e6.",
        es: "Peones blancos en d4 y e5 frente a peones negros en d5 y e6.",
      },
      { en: "Black's pieces gather against d4.", es: "Las piezas negras se reúnen contra d4." },
    ],
    examples: [
      {
        fen: "r1bqkbnr/pp3ppp/2n1p3/2ppP3/3P4/2P2N2/PP3PPP/RNBQKB1R b KQkq - 2 5",
        line: ["Qb6"],
        squares: ["d4", "c5", "b6", "c6", "b2"],
        note: {
          en: "Black adds pressure on d4: the pawn on c5, the knight on c6 and now the queen on b6. The queen also attacks b2.",
          es: "Las negras suman presión sobre d4: el peón de c5, el caballo de c6 y ahora la dama en b6. La dama también ataca b2.",
        },
      },
    ],
    counterexamples: [
      {
        fen: "rnbqkbnr/ppp2ppp/4p3/3p4/3PP3/8/PPP2PPP/RNBQKBNR w KQkq - 0 3",
        line: ["exd5", "exd5"],
        squares: ["d4", "d5", "c8", "e1"],
        note: {
          en: "In the Exchange Variation there is no chain. The structure is symmetrical, the e-file is open and the bishop on c8 is free. The usual plans against d4 and e5 do not apply.",
          es: "En la variante del Cambio no hay cadena. La estructura es simétrica, la columna e está abierta y el alfil de c8 queda libre. Los planes habituales contra d4 y e5 no se aplican.",
        },
      },
    ],
    misconceptions: [
      {
        en: "Thinking that Black is cramped and must only defend.",
        es: "Creer que las negras, por tener poco espacio, solo deben defenderse.",
      },
      {
        en: "Thinking that White can attack the king without caring about d4.",
        es: "Creer que las blancas pueden atacar al rey sin cuidar d4.",
      },
    ],
    assessment: [
      {
        en: "Names Black's two breaks and what each one attacks.",
        es: "Nombra las dos rupturas negras y qué ataca cada una.",
      },
      { en: "Counts the attackers and defenders of d4.", es: "Cuenta los atacantes y defensores de d4." },
    ],
    related: ["pawn-breaks", "space-advantage", "caro-kann-structures"],
  },
  {
    id: "caro-kann-structures",
    category: "pawn-structure",
    name: { en: "Caro-Kann structures", es: "Estructuras de la Caro-Kann" },
    difficulty: 3,
    prerequisites: ["pawn-breaks", "isolated-pawns"],
    objective: {
      en: "Understand the solid c6-e6 structure and when it changes.",
      es: "Entender la sólida estructura c6-e6 y cuándo cambia.",
    },
    explanation: {
      en: "After …dxe4 White keeps a pawn on d4, and Black sets pawns on c6 and e6. White has more space and a freer game. Black has few weaknesses and usually develops the light-squared bishop before …e6. Black's main break is …c5, and sometimes …e5.",
      es: "Después de …dxe4 las blancas conservan un peón en d4 y las negras colocan peones en c6 y e6. Las blancas tienen más espacio y un juego más libre. Las negras tienen pocas debilidades y suelen sacar el alfil de casillas claras antes de …e6. Su ruptura principal es …c5 y a veces …e5.",
    },
    patterns: [
      {
        en: "White has a pawn on d4 and no e-pawn; Black has no d-pawn.",
        es: "Las blancas tienen un peón en d4 y no tienen peón e; las negras no tienen peón d.",
      },
      {
        en: "Black's light-squared bishop is outside the pawns on c6 and e6.",
        es: "El alfil negro de casillas claras está fuera de los peones de c6 y e6.",
      },
    ],
    examples: [
      {
        fen: "rn1qkbnr/pp2pppp/2p3b1/8/3P4/6N1/PPP2PPP/R1BQKBNR w KQkq - 3 6",
        line: ["Nf3", "Nd7"],
        squares: ["d4", "c6", "g6", "d7"],
        note: {
          en: "In the Classical Variation the bishop is already on g6, so …e6 will not shut it in. White has a little more space. Black's knight on d7 prepares …Ngf6 and later …c5.",
          es: "En la variante Clásica el alfil ya está en g6, así que …e6 no lo encerrará. Las blancas tienen un poco más de espacio. El caballo negro de d7 prepara …Ngf6 y más tarde …c5.",
        },
      },
    ],
    counterexamples: [
      {
        fen: "rnbqkbnr/pp2pppp/8/3p4/3P4/8/PPP2PPP/RNBQKBNR w KQkq - 0 4",
        line: ["c4", "Nf6", "Nc3"],
        squares: ["c4", "d4", "d5"],
        note: {
          en: "The Panov Attack gives a different game. White opens the center and often accepts an isolated pawn on d4 for activity. The slow c6-e6 plans do not fit here.",
          es: "El Ataque Panov lleva a otro tipo de juego. Las blancas abren el centro y muchas veces aceptan un peón aislado en d4 a cambio de actividad. Los planes lentos con c6 y e6 no encajan aquí.",
        },
      },
    ],
    misconceptions: [
      {
        en: "Thinking that solid means passive. Black needs the break …c5 to equalize fully.",
        es: "Creer que sólido significa pasivo. Las negras necesitan la ruptura …c5 para igualar del todo.",
      },
      {
        en: "Thinking that all variations have the same structure.",
        es: "Creer que todas las variantes tienen la misma estructura.",
      },
    ],
    assessment: [
      {
        en: "Develops the light-squared bishop before closing it in.",
        es: "Desarrolla el alfil de casillas claras antes de encerrarlo.",
      },
      {
        en: "Recognizes when the position has become an isolated-pawn structure.",
        es: "Reconoce cuándo la posición pasó a ser una estructura de peón aislado.",
      },
    ],
    related: ["bad-bishop", "french-structures", "space-advantage"],
  },
  {
    id: "kings-indian-structures",
    category: "pawn-structure",
    name: { en: "King's Indian structures", es: "Estructuras de la India de Rey" },
    difficulty: 4,
    prerequisites: ["pawn-chains", "space-advantage"],
    objective: {
      en: "Choose the flank and the break when the King's Indian center closes.",
      es: "Elegir el flanco y la ruptura cuando se cierra el centro en la India de Rey.",
    },
    explanation: {
      en: "When White answers …e5 with d5, the center is locked. White's chain points to the queenside, where the break is c5. Black's chain points to the kingside, where the break is …f5. Both sides race on opposite flanks, so each tempo counts. If the center opens instead, the plans change.",
      es: "Cuando las blancas responden a …e5 con d5, el centro se cierra. La cadena blanca apunta al flanco de dama, donde la ruptura es c5. La cadena negra apunta al flanco de rey, donde la ruptura es …f5. Los dos bandos corren en flancos opuestos, así que cada tiempo cuenta. Si el centro se abre, los planes cambian.",
    },
    patterns: [
      {
        en: "White pawns on d5 and e4 face black pawns on d6 and e5.",
        es: "Peones blancos en d5 y e4 frente a peones negros en d6 y e5.",
      },
      {
        en: "Black's knight leaves f6 to let the f-pawn advance.",
        es: "El caballo negro deja f6 para que avance el peón f.",
      },
    ],
    examples: [
      {
        fen: "r1bq1rk1/pppnnpbp/3p2p1/3Pp3/2P1P3/2N5/PP2BPPP/R1BQNRK1 w - - 3 10",
        line: ["Be3", "f5", "f3"],
        squares: ["c5", "f5", "d5", "e5"],
        note: {
          en: "Black plays …f5 and White supports e4 with f3. White will open the queenside with c5, while Black can continue with …f4 and advance the g-pawn.",
          es: "Las negras juegan …f5 y las blancas apoyan e4 con f3. Las blancas abrirán el flanco de dama con c5, mientras las negras pueden seguir con …f4 y avanzar el peón g.",
        },
      },
    ],
    counterexamples: [
      {
        fen: "rnbq1rk1/ppp2pbp/3p1np1/4p3/2PPP3/2N2N2/PP2BPPP/R1BQK2R w KQ - 0 7",
        line: ["dxe5", "dxe5", "Qxd8", "Rxd8"],
        squares: ["d8", "e5", "d4", "d5"],
        note: {
          en: "White can exchange on e5 and take off the queens. The d-file is open and there is no kingside attack. Now the squares d4 and d5 matter more than …f5.",
          es: "Las blancas pueden cambiar en e5 y quitar las damas. La columna d queda abierta y no hay ataque al rey. Ahora importan más las casillas d4 y d5 que …f5.",
        },
      },
    ],
    misconceptions: [
      {
        en: "Thinking that Black should attack the king in every King's Indian.",
        es: "Creer que las negras deben atacar al rey en toda India de Rey.",
      },
      {
        en: "Thinking that White can ignore the kingside because the queenside is faster.",
        es: "Creer que las blancas pueden ignorar el flanco de rey porque su ataque es más rápido.",
      },
    ],
    assessment: [
      {
        en: "Says which side of the board each player should use and why.",
        es: "Dice en qué flanco debe jugar cada bando y por qué.",
      },
      { en: "Changes the plan when the center opens.", es: "Cambia de plan cuando se abre el centro." },
    ],
    related: ["pawn-breaks", "strategic-planning", "king-safety"],
  },
];
