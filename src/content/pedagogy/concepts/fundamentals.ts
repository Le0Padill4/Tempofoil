import type { Concept } from "../../../domain/pedagogy/concept.ts";

export const fundamentalsConcepts: Concept[] = [
  {
    id: "board-coordinates",
    category: "fundamentals",
    name: { en: "Board coordinates", es: "Coordenadas del tablero" },
    difficulty: 1,
    prerequisites: [],
    objective: {
      en: "Name any square and read a move without counting from the corner.",
      es: "Nombrar cualquier casilla y leer una jugada sin contar desde la esquina.",
    },
    explanation: {
      en: "Every square has one name: a letter for the file and a number for the rank. Files go from a to h, starting on White's left. Ranks go from 1, where White's pieces start, to 8, where Black's pieces start. A written move gives the piece letter and the square where it lands.",
      es: "Cada casilla tiene un solo nombre: una letra para la columna y un número para la fila. Las columnas van de la a a la h, empezando a la izquierda de las blancas. Las filas van de la 1, donde empiezan las piezas blancas, a la 8, donde empiezan las negras. Una jugada escrita dice qué pieza se mueve y a qué casilla llega.",
    },
    patterns: [
      {
        en: "Find the file letter first, then go up to the rank number.",
        es: "Busca primero la letra de la columna y luego sube hasta el número de la fila.",
      },
      {
        en: "a1 and h8 are dark. If the letter's position and the number are both odd or both even, the square is dark.",
        es: "a1 y h8 son oscuras. Si el lugar de la letra en el abecedario y el número son los dos pares o los dos impares, la casilla es oscura.",
      },
    ],
    examples: [
      {
        fen: "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1",
        line: ["e4", "e5"],
        squares: ["e2", "e4", "e7", "e5"],
        note: {
          en: "A pawn move has no piece letter. White's pawn goes from e2 to e4 and Black's pawn answers from e7 to e5.",
          es: "Las jugadas de peón no llevan letra de pieza. El peón blanco va de e2 a e4 y el negro responde de e7 a e5.",
        },
      },
    ],
    counterexamples: [
      {
        fen: "4k3/8/8/8/8/5N2/8/1N2K3 w - - 0 1",
        line: ["Nbd2"],
        squares: ["b1", "f3", "d2"],
        note: {
          en: "Here the piece and the square are not enough. Both knights can reach d2, so the move must also say which one goes: the knight from the b-file.",
          es: "Aquí no basta con la pieza y la casilla. Los dos caballos pueden llegar a d2, así que la jugada también debe decir cuál se mueve: el de la columna b.",
        },
      },
    ],
    misconceptions: [
      {
        en: "Thinking that the names change when you play Black. They do not: e4 is the same square from both sides.",
        es: "Creer que los nombres cambian cuando juegas con negras. No cambian: e4 es la misma casilla desde los dos lados.",
      },
      {
        en: "Saying the number before the letter, as in 4e.",
        es: "Decir el número antes que la letra, como 4e.",
      },
    ],
    assessment: [
      {
        en: "Points to a named square within a few seconds, from either side of the board.",
        es: "Señala una casilla nombrada en pocos segundos, desde cualquiera de los dos lados.",
      },
      {
        en: "Plays a short written line on the board without errors.",
        es: "Reproduce en el tablero una línea escrita corta sin errores.",
      },
    ],
    related: ["piece-movement", "board-vision"],
  },
  {
    id: "piece-movement",
    category: "fundamentals",
    name: { en: "How the pieces move", es: "Movimiento de las piezas" },
    difficulty: 1,
    prerequisites: ["board-coordinates"],
    objective: {
      en: "See every legal move of a piece, including its captures.",
      es: "Ver todas las jugadas legales de una pieza, incluidas sus capturas.",
    },
    explanation: {
      en: "Rooks, bishops and queens slide along open lines and stop at the first piece they meet. Knights jump in an L shape, so nothing blocks them. Pawns move straight ahead but capture one square diagonally forward. The king moves one square and may never step onto an attacked square.",
      es: "Las torres, los alfiles y las damas se deslizan por líneas abiertas y se detienen ante la primera pieza que encuentran. Los caballos saltan en forma de L, así que nada los bloquea. Los peones avanzan de frente, pero capturan en diagonal, una casilla hacia adelante. El rey se mueve una casilla y nunca puede pisar una casilla atacada.",
    },
    patterns: [
      {
        en: "For a long-range piece, follow each line until something stands in the way.",
        es: "Con una pieza de largo alcance, sigue cada línea hasta que algo se interponga.",
      },
      {
        en: "A knight always lands on a square of the opposite color.",
        es: "Un caballo siempre cae en una casilla del color contrario.",
      },
    ],
    examples: [
      {
        fen: "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1",
        line: ["Nf3"],
        squares: ["g1", "f3"],
        note: {
          en: "At the start only pawns and knights can move. The knight jumps over the pawns to f3. The bishops, rooks and queen are still blocked.",
          es: "Al inicio solo pueden moverse los peones y los caballos. El caballo salta sobre los peones hasta f3. Los alfiles, las torres y la dama siguen bloqueados.",
        },
      },
    ],
    counterexamples: [
      {
        fen: "4k3/8/8/8/1b6/2N5/8/4K3 w - - 0 1",
        line: [],
        squares: ["b4", "c3", "e1"],
        note: {
          en: "A knight on c3 normally has up to eight moves. Here it has none: if it leaves, the bishop on b4 attacks the king on e1, and that is illegal.",
          es: "Un caballo en c3 suele tener hasta ocho jugadas. Aquí no tiene ninguna: si se va, el alfil de b4 ataca al rey de e1, y eso es ilegal.",
        },
      },
    ],
    misconceptions: [
      {
        en: "Thinking that a pawn can capture the piece directly in front of it.",
        es: "Creer que un peón puede capturar la pieza que tiene justo enfrente.",
      },
      {
        en: "Thinking that a piece may always move if its path is free, even when that exposes its own king.",
        es: "Creer que una pieza siempre puede moverse si su camino está libre, aunque deje expuesto a su propio rey.",
      },
    ],
    assessment: [
      {
        en: "Marks all legal squares of a chosen piece, with none missing or extra.",
        es: "Marca todas las casillas legales de una pieza, sin que falte ni sobre ninguna.",
      },
      {
        en: "Notices when a piece cannot move because it covers its king.",
        es: "Nota cuándo una pieza no puede moverse porque cubre a su rey.",
      },
    ],
    related: ["special-moves", "pin", "board-vision"],
  },
  {
    id: "check-and-mate",
    category: "fundamentals",
    name: { en: "Check and checkmate", es: "Jaque y jaque mate" },
    difficulty: 1,
    prerequisites: ["piece-movement"],
    objective: {
      en: "Tell check from checkmate by testing the three ways to answer a check.",
      es: "Distinguir el jaque del mate revisando las tres formas de responder a un jaque.",
    },
    explanation: {
      en: "Check means the king is attacked and the attack must be answered at once. There are three answers: move the king, capture the attacker or block the line. If none of them is possible, it is checkmate and the game ends. A knight's check cannot be blocked.",
      es: "Hay jaque cuando el rey está atacado, y hay que responder de inmediato. Existen tres respuestas: mover el rey, capturar la pieza que ataca o tapar la línea. Si ninguna es posible, es jaque mate y la partida termina. El jaque de un caballo no se puede tapar.",
    },
    patterns: [
      {
        en: "After a check, ask in order: can the king move, can I capture, can I block?",
        es: "Ante un jaque, pregunta en orden: ¿puede moverse el rey?, ¿puedo capturar?, ¿puedo tapar?",
      },
      {
        en: "A king behind its own unmoved pawns has few squares to escape.",
        es: "Un rey detrás de sus propios peones sin mover tiene pocas casillas de escape.",
      },
    ],
    examples: [
      {
        fen: "6k1/5ppp/8/8/8/8/8/R5K1 w - - 0 1",
        line: ["Ra8#"],
        squares: ["a8", "g8", "f7", "g7", "h7"],
        note: {
          en: "The rook attacks along the eighth rank. The king's own pawns occupy f7, g7 and h7, and no black piece can block or capture. It is mate.",
          es: "La torre ataca por la octava fila. Los propios peones ocupan f7, g7 y h7, y ninguna pieza negra puede tapar ni capturar. Es mate.",
        },
      },
    ],
    counterexamples: [
      {
        fen: "6k1/5pp1/7p/8/8/8/8/R5K1 w - - 0 1",
        line: ["Ra8+", "Kh7"],
        squares: ["a8", "h7"],
        note: {
          en: "The same check is not mate here. The h-pawn stands on h6, so the king escapes to h7.",
          es: "El mismo jaque aquí no es mate. El peón está en h6, así que el rey escapa a h7.",
        },
      },
    ],
    misconceptions: [
      {
        en: "Thinking that every check is useful. A check that the king answers easily may achieve nothing.",
        es: "Creer que todo jaque es útil. Un jaque que el rey responde con facilidad puede no lograr nada.",
      },
      {
        en: "Thinking that it is mate as soon as the king cannot move. You must also rule out captures and blocks.",
        es: "Creer que es mate en cuanto el rey no puede moverse. También hay que descartar capturas y bloqueos.",
      },
    ],
    assessment: [
      { en: "Lists every legal answer to a check.", es: "Enumera todas las respuestas legales a un jaque." },
      {
        en: "Finds a mate in one with a rook or a queen.",
        es: "Encuentra un mate en una con torre o con dama.",
      },
    ],
    related: ["stalemate", "back-rank", "basic-mates"],
  },
  {
    id: "stalemate",
    category: "fundamentals",
    name: { en: "Stalemate", es: "Ahogado" },
    difficulty: 1,
    prerequisites: ["check-and-mate"],
    objective: {
      en: "Recognize a stalemate before playing the move that causes it.",
      es: "Reconocer un ahogado antes de hacer la jugada que lo provoca.",
    },
    explanation: {
      en: "Stalemate happens when the side to move is not in check and has no legal move. The game is a draw, even if the other side has a huge advantage. The danger is greatest when the losing side has only a king left, so check its free squares before every quiet move.",
      es: "Hay ahogado cuando a un bando le toca jugar, no está en jaque y no tiene ninguna jugada legal. La partida es tablas, aunque el otro bando tenga una ventaja enorme. El peligro es mayor cuando al bando débil solo le queda el rey, así que revisa sus casillas libres antes de cada jugada tranquila.",
    },
    patterns: [
      {
        en: "The enemy king is in a corner or on the edge, and your queen is close without giving check.",
        es: "El rey rival está en una esquina o en el borde y tu dama está cerca sin dar jaque.",
      },
      {
        en: "The opponent has no pawns or pieces that can move.",
        es: "El rival no tiene peones ni piezas que puedan moverse.",
      },
    ],
    examples: [
      {
        fen: "k7/8/8/8/1Q6/8/8/4K3 w - - 0 1",
        line: ["Qb6"],
        squares: ["b6", "a7", "b7", "b8", "a8"],
        note: {
          en: "Qb6 is a mistake. The queen covers a7, b7 and b8 but does not attack a8. Black has no legal move, so the game is drawn.",
          es: "Qb6 es un error. La dama cubre a7, b7 y b8, pero no ataca a8. Las negras no tienen jugada legal y la partida es tablas.",
        },
      },
    ],
    counterexamples: [
      {
        fen: "k7/7p/1Q6/8/8/8/8/4K3 b - - 0 1",
        line: ["h5"],
        squares: ["a8", "h7", "h5"],
        note: {
          en: "The black king has no moves, but this is not stalemate. The pawn on h7 can still move, so the game goes on.",
          es: "El rey negro no tiene jugadas, pero esto no es ahogado. El peón de h7 todavía puede moverse, así que la partida sigue.",
        },
      },
    ],
    misconceptions: [
      {
        en: "Thinking that leaving the king without moves wins the game. Without check it is only a draw.",
        es: "Creer que dejar al rey sin jugadas gana la partida. Sin jaque es solo tablas.",
      },
      {
        en: "Thinking that only the king matters. Any legal move by another piece or pawn prevents stalemate.",
        es: "Creer que solo cuenta el rey. Cualquier jugada legal de otra pieza o peón evita el ahogado.",
      },
    ],
    assessment: [
      {
        en: "Rejects a queen move that leaves the lone king without legal moves.",
        es: "Descarta una jugada de dama que deja sin jugadas legales al rey solo.",
      },
      {
        en: "Classifies a final position as mate, stalemate or neither.",
        es: "Clasifica una posición final como mate, ahogado o ninguno de los dos.",
      },
    ],
    related: ["basic-mates", "drawing-techniques", "defensive-resources"],
  },
  {
    id: "special-moves",
    category: "fundamentals",
    name: { en: "Castling, promotion and en passant", es: "Enroque, coronación y captura al paso" },
    difficulty: 1,
    prerequisites: ["check-and-mate"],
    objective: {
      en: "Use the three special moves and know when each one is legal.",
      es: "Usar las tres jugadas especiales y saber cuándo es legal cada una.",
    },
    explanation: {
      en: "Castling moves the king two squares toward a rook, and the rook lands on the other side of the king. There must be no pieces between them. Neither piece may have moved before, and the king cannot start, pass or land on an attacked square. A pawn that reaches the last rank becomes a queen, rook, bishop or knight. En passant captures a pawn that has just advanced two squares and landed beside yours.",
      es: "En el enroque el rey se mueve dos casillas hacia una torre, y la torre queda al otro lado del rey. No puede haber piezas entre ellos. Ninguna de las dos piezas puede haberse movido antes, y el rey no puede salir de una casilla atacada, pasar por ella ni llegar a ella. Un peón que llega a la última fila se convierte en dama, torre, alfil o caballo. La captura al paso toma un peón que acaba de avanzar dos casillas y quedó junto al tuyo.",
    },
    patterns: [
      {
        en: "Before castling, check the king's square and the next two squares for attacks.",
        es: "Antes de enrocar, revisa si están atacadas la casilla del rey y las dos siguientes.",
      },
      {
        en: "Your pawn is on its fifth rank and an enemy pawn has just jumped next to it.",
        es: "Tu peón está en su quinta fila y un peón rival acaba de saltar a su lado.",
      },
    ],
    examples: [
      {
        fen: "4k3/8/8/3pP3/8/8/8/4K3 w - d6 0 2",
        line: ["exd6"],
        squares: ["e5", "d5", "d6"],
        note: {
          en: "Black has just played …d7-d5. White's pawn on e5 captures it as if it had stopped on d6. This right lasts for one move only.",
          es: "Las negras acaban de jugar …d7-d5. El peón blanco de e5 lo captura como si se hubiera detenido en d6. Este derecho dura una sola jugada.",
        },
      },
      {
        fen: "8/P6k/8/8/8/8/8/K7 w - - 0 1",
        line: ["a8=Q"],
        squares: ["a7", "a8"],
        note: {
          en: "The pawn reaches a8 and becomes a queen. You may have more than one queen.",
          es: "El peón llega a a8 y se convierte en dama. Puedes tener más de una dama.",
        },
      },
    ],
    counterexamples: [
      {
        fen: "4k3/8/8/8/2b5/8/8/4K2R w K - 0 1",
        line: [],
        squares: ["c4", "f1", "e1", "h1"],
        note: {
          en: "The king and rook have not moved and the space between them is empty. Even so, White cannot castle now, because the bishop on c4 attacks f1 and the king would pass through it.",
          es: "El rey y la torre no se han movido y no hay piezas entre ellos. Aun así, las blancas no pueden enrocar ahora, porque el alfil de c4 ataca f1 y el rey pasaría por ahí.",
        },
      },
    ],
    misconceptions: [
      {
        en: "Thinking that you lose the right to castle after any check. You only lose it if the king or that rook moves.",
        es: "Creer que pierdes el derecho a enrocar por haber recibido un jaque. Solo lo pierdes si se mueve el rey o esa torre.",
      },
      {
        en: "Thinking that you can only promote to a piece that was captured.",
        es: "Creer que solo puedes coronar una pieza que ya fue capturada.",
      },
      {
        en: "Thinking that en passant can be played later. It must be the very next move.",
        es: "Creer que la captura al paso puede hacerse después. Tiene que ser en la jugada inmediata.",
      },
    ],
    assessment: [
      {
        en: "Says whether castling is legal and names the square that prevents it.",
        es: "Dice si el enroque es legal y nombra la casilla que lo impide.",
      },
      {
        en: "Plays en passant only when the last move allows it.",
        es: "Captura al paso solo cuando la última jugada lo permite.",
      },
    ],
    related: ["castling", "passed-pawns", "piece-movement"],
  },
  {
    id: "piece-values",
    category: "fundamentals",
    name: { en: "Value of the pieces", es: "Valor de las piezas" },
    difficulty: 1,
    prerequisites: ["piece-movement"],
    objective: {
      en: "Decide whether an exchange gains or loses material.",
      es: "Decidir si un cambio gana o pierde material.",
    },
    explanation: {
      en: "The usual scale is pawn 1, knight 3, bishop 3, rook 5 and queen 9. The king has no price because losing it ends the game. Add up what you capture and what you lose until the captures stop. These numbers are a guide: a forced mate is worth more than any material.",
      es: "La escala habitual es peón 1, caballo 3, alfil 3, torre 5 y dama 9. El rey no tiene precio, porque sin él termina la partida. Suma lo que capturas y lo que pierdes hasta que se acaben las capturas. Estos números son una guía: un mate forzado vale más que cualquier material.",
    },
    patterns: [
      {
        en: "A cheaper piece attacks a more expensive one, even a protected one.",
        es: "Una pieza barata ataca a una más cara, aunque esté protegida.",
      },
      {
        en: "Count both sides after the last capture, not in the middle of the sequence.",
        es: "Cuenta el material de los dos bandos después de la última captura, no a mitad de la secuencia.",
      },
    ],
    examples: [
      {
        fen: "4k3/5ppp/4p3/3r4/8/8/5PBP/6K1 w - - 0 1",
        line: ["Bxd5", "exd5"],
        squares: ["g2", "d5", "e6"],
        note: {
          en: "The rook on d5 is protected by the e6 pawn, but White still gains. The bishop costs 3 and the rook is worth 5.",
          es: "La torre de d5 está protegida por el peón de e6, pero las blancas ganan igual. El alfil cuesta 3 y la torre vale 5.",
        },
      },
    ],
    counterexamples: [
      {
        fen: "r5k1/5ppp/8/8/8/8/4QPPP/4R1K1 w - - 0 1",
        line: ["Qe8+", "Rxe8", "Rxe8#"],
        squares: ["e2", "e8", "a8", "e1"],
        note: {
          en: "By the numbers, giving a queen for a rook loses 4 points. Here it is the right choice: Black must take, and the second rook gives mate on e8.",
          es: "Según los números, dar la dama por una torre pierde 4 puntos. Aquí es lo correcto: las negras tienen que capturar y la torre blanca da mate en e8.",
        },
      },
    ],
    misconceptions: [
      {
        en: "Thinking that the values are fixed rules. The position can make a piece worth more or less.",
        es: "Creer que los valores son reglas fijas. La posición puede hacer que una pieza valga más o menos.",
      },
      {
        en: "Thinking that a knight and a bishop for a rook and a pawn is always equal because both add up to 6.",
        es: "Creer que caballo y alfil por torre y peón siempre es igual porque ambos suman 6.",
      },
    ],
    assessment: [
      {
        en: "Gives the material result of a series of captures on one square.",
        es: "Da el resultado material de una serie de capturas en una casilla.",
      },
      {
        en: "Accepts or rejects an exchange and explains it with the count.",
        es: "Acepta o rechaza un cambio y lo explica con la cuenta.",
      },
    ],
    related: ["piece-safety", "exchange-decisions", "tactical-sacrifice"],
  },
  {
    id: "piece-safety",
    category: "fundamentals",
    name: { en: "Piece safety", es: "Seguridad de las piezas" },
    difficulty: 1,
    prerequisites: ["piece-values"],
    objective: {
      en: "Check before every move that no piece is left to be taken for free.",
      es: "Comprobar antes de cada jugada que ninguna pieza quede regalada.",
    },
    explanation: {
      en: "A piece is loose when nothing protects it. An attacked loose piece can be taken for free. A protected piece can also be in danger if the attacker is worth less or if there are more attackers than defenders. Look at what your opponent attacks before you follow your own plan.",
      es: "Una pieza está suelta cuando nada la protege. Si además está atacada, se puede capturar gratis. Una pieza protegida también corre peligro si el atacante vale menos o si hay más atacantes que defensores. Mira qué ataca tu rival antes de seguir con tu propio plan.",
    },
    patterns: [
      {
        en: "After the opponent's move, ask what that piece attacks now.",
        es: "Después de la jugada del rival, pregunta qué ataca ahora esa pieza.",
      },
      {
        en: "Count attackers and defenders of the square, starting with the cheapest attacker.",
        es: "Cuenta los atacantes y defensores de la casilla, empezando por el atacante más barato.",
      },
    ],
    examples: [
      {
        fen: "rnbqkbnr/pppp1ppp/8/4p3/4P3/5N2/PPPP1PPP/RNBQKB1R b KQkq - 1 2",
        line: ["Nc6"],
        squares: ["f3", "e5", "c6"],
        note: {
          en: "White's knight on f3 attacks the pawn on e5, which nobody protects. With …Nc6 Black defends it and develops a piece.",
          es: "El caballo blanco de f3 ataca el peón de e5, que nadie protege. Con …Nc6 las negras lo defienden y desarrollan una pieza.",
        },
      },
    ],
    counterexamples: [
      {
        fen: "4k3/ppp2ppp/3p4/4n3/3PP3/8/PPP2PPP/4K3 w - - 0 1",
        line: ["dxe5", "dxe5"],
        squares: ["d4", "e5", "d6"],
        note: {
          en: "The knight on e5 is protected by the d6 pawn, but it is not safe. White's d4 pawn takes it, and Black gets only a pawn back.",
          es: "El caballo de e5 está protegido por el peón de d6, pero no está seguro. El peón blanco de d4 lo captura y las negras solo recuperan un peón.",
        },
      },
    ],
    misconceptions: [
      {
        en: "Thinking that a protected piece is always safe.",
        es: "Creer que una pieza protegida siempre está segura.",
      },
      {
        en: "Thinking that it is enough to look at the piece you are moving. The move can also leave another piece without its defender.",
        es: "Creer que basta con mirar la pieza que mueves. La jugada también puede dejar a otra pieza sin su defensor.",
      },
    ],
    assessment: [
      {
        en: "Names all attacked and unprotected pieces of both sides.",
        es: "Nombra todas las piezas atacadas y sin protección de ambos bandos.",
      },
      {
        en: "Saves a piece attacked by a cheaper one, even if it was protected.",
        es: "Pone a salvo una pieza atacada por otra más barata, aunque estuviera protegida.",
      },
    ],
    related: ["double-attack", "checks-captures-threats", "removing-defender"],
  },
];
