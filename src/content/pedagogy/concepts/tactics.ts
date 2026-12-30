import type { Concept } from "../../../domain/pedagogy/concept.ts";

export const tacticsConcepts: Concept[] = [
  {
    id: "checks-captures-threats",
    category: "tactics",
    name: { en: "Checks, captures and threats", es: "Jaques, capturas y amenazas" },
    difficulty: 1,
    prerequisites: ["check-and-mate", "piece-safety"],
    objective: {
      en: "Scan the forcing moves of both sides before choosing a move.",
      es: "Revisar las jugadas forzantes de ambos bandos antes de elegir una jugada.",
    },
    explanation: {
      en: "A forcing move leaves few good answers. Checks force the most, then captures, then direct threats. Look at them in that order for you and then for your opponent. Looking does not mean playing: each one still has to work after the best reply.",
      es: "Una jugada forzante deja pocas respuestas buenas. Los jaques son lo que más obliga, luego las capturas y después las amenazas directas. Revísalos en ese orden para ti y luego para tu rival. Revisar no significa jugar: cada uno tiene que funcionar después de la mejor respuesta.",
    },
    patterns: [
      {
        en: "List every legal check, even the ones that look absurd.",
        es: "Enumera todos los jaques legales, incluso los que parecen absurdos.",
      },
      {
        en: "After your opponent moves, ask what they would play if you passed.",
        es: "Después de la jugada del rival, pregunta qué jugaría si tú pasaras el turno.",
      },
    ],
    examples: [
      {
        fen: "6k1/5ppp/8/8/8/1q6/P4PPP/3R2K1 w - - 0 1",
        line: ["Rd8#"],
        squares: ["d1", "d8", "a2", "b3"],
        note: {
          en: "The capture axb3 wins a queen, but the check comes first in the scan. Rd8 is mate, because the black queen cannot reach the eighth rank in time.",
          es: "La captura axb3 gana una dama, pero en la revisión el jaque va primero. Rd8 es mate, porque la dama negra no puede tapar la octava fila.",
        },
      },
    ],
    counterexamples: [
      {
        fen: "r1bqkb1r/pppp1ppp/2n2n2/4p3/2B1P3/5N2/PPPP1PPP/RNBQK2R w KQkq - 4 4",
        line: ["Bxf7+", "Kxf7", "Ng5+", "Kg8"],
        squares: ["f7", "g5", "g8"],
        note: {
          en: "White has two checks in a row and still loses a bishop for a pawn. The king returns safely to g8. A forcing move is only good if the final position is good.",
          es: "Las blancas dan dos jaques seguidos y aun así pierden un alfil por un peón. El rey vuelve seguro a g8. Una jugada forzante solo sirve si la posición final es buena.",
        },
      },
    ],
    misconceptions: [
      {
        en: "Thinking that you should always give a check when you can.",
        es: "Creer que siempre hay que dar jaque cuando se puede.",
      },
      {
        en: "The scan is only for your own moves. The opponent's checks and captures matter just as much.",
        es: "Revisar solo tus jugadas. Los jaques y capturas del rival importan igual.",
      },
    ],
    assessment: [
      {
        en: "Names all checks and captures in a position before giving an answer.",
        es: "Nombra todos los jaques y capturas de una posición antes de responder.",
      },
      {
        en: "Rejects a check and explains which reply refutes it.",
        es: "Descarta un jaque y explica qué respuesta lo refuta.",
      },
    ],
    related: ["candidate-moves", "calculation-trees", "piece-safety"],
  },
  {
    id: "fork",
    category: "tactics",
    name: { en: "Fork", es: "Horquilla" },
    difficulty: 1,
    prerequisites: ["checks-captures-threats"],
    objective: {
      en: "Attack two targets with one piece and win one of them.",
      es: "Atacar dos objetivos con una sola pieza y ganar uno de ellos.",
    },
    explanation: {
      en: "A fork is an attack by one piece on two or more targets. The opponent can usually save only one. Forks with check are the strongest because the king must answer first. Any piece can fork, but the knight is the most feared because its targets often cannot attack it back.",
      es: "La horquilla, o ataque doble con una sola pieza, amenaza dos o más objetivos a la vez. El rival casi siempre salva solo uno. Las más fuertes dan jaque, porque el rey debe responder primero. Cualquier pieza puede hacerla, pero el caballo es el más temido, porque muchas veces sus objetivos no pueden atacarlo.",
    },
    patterns: [
      {
        en: "The king and another piece stand on squares of the same color, within a knight's reach.",
        es: "El rey y otra pieza están en casillas del mismo color, al alcance de un caballo.",
      },
      {
        en: "There is a safe square from which your piece touches two loose targets.",
        es: "Hay una casilla segura desde la que tu pieza toca dos objetivos sueltos.",
      },
    ],
    examples: [
      {
        fen: "2q3k1/pp3ppp/8/3N4/8/8/PP3PPP/6K1 w - - 0 1",
        line: ["Ne7+", "Kf8", "Nxc8"],
        squares: ["e7", "g8", "c8"],
        note: {
          en: "The knight on e7 attacks the king on g8 and the queen on c8. The king must move, and then the knight takes the queen.",
          es: "El caballo en e7 ataca al rey de g8 y a la dama de c8. El rey tiene que moverse y entonces el caballo captura la dama.",
        },
      },
    ],
    counterexamples: [
      {
        fen: "2qb2k1/pp3ppp/8/3N4/8/8/PP3PPP/6K1 w - - 0 1",
        line: ["Ne7+", "Bxe7"],
        squares: ["e7", "d8", "c8"],
        note: {
          en: "The same fork loses the knight. Now a black bishop on d8 controls e7 and captures it. The forking square must be safe.",
          es: "La misma horquilla pierde el caballo. Ahora un alfil negro en d8 controla e7 y lo captura. La casilla de la horquilla tiene que ser segura.",
        },
      },
    ],
    misconceptions: [
      {
        en: "Thinking that only knights fork. Pawns, queens and even kings can do it.",
        es: "Creer que solo los caballos hacen horquillas. También pueden los peones, las damas e incluso el rey.",
      },
      {
        en: "Thinking that attacking two protected pieces of lower value wins something.",
        es: "Creer que se gana algo al atacar dos piezas protegidas de menor valor.",
      },
    ],
    assessment: [
      {
        en: "Finds the forking square and checks that no enemy piece controls it.",
        es: "Encuentra la casilla de la horquilla y comprueba que ninguna pieza rival la controla.",
      },
      {
        en: "Moves a king or queen away from a possible fork before it happens.",
        es: "Aleja al rey o a la dama de una posible horquilla antes de que ocurra.",
      },
    ],
    related: ["double-attack", "decoy", "piece-safety"],
  },
  {
    id: "pin",
    category: "tactics",
    name: { en: "Pin", es: "Clavada" },
    difficulty: 2,
    prerequisites: ["checks-captures-threats"],
    objective: {
      en: "Recognize a pinned piece and attack it again.",
      es: "Reconocer una pieza clavada y volver a atacarla.",
    },
    explanation: {
      en: "A piece is pinned when moving it would expose a more valuable piece behind it. If the king is behind, the pin is absolute and leaving the line is illegal. If another piece is behind, the pin is relative and the move is legal, though it may cost material. A pinned piece is also a poor defender.",
      es: "Una pieza está clavada cuando al moverse dejaría expuesta otra más valiosa que está detrás. Si detrás está el rey, la clavada es absoluta y salir de la línea es ilegal. Si detrás hay otra pieza, es relativa y la jugada es legal, aunque puede costar material. Además, una pieza clavada defiende mal.",
    },
    patterns: [
      {
        en: "A bishop, rook or queen, an enemy piece and its king or queen stand on one line.",
        es: "Un alfil, una torre o una dama, una pieza rival y su rey o su dama están en la misma línea.",
      },
      {
        en: "Look for a pawn that can attack the pinned piece.",
        es: "Busca un peón que pueda atacar la pieza clavada.",
      },
    ],
    examples: [
      {
        fen: "4k3/ppp2ppp/2n5/1B6/3P4/8/PP3PPP/4K3 w - - 0 1",
        line: ["d5", "a6", "dxc6"],
        squares: ["b5", "c6", "e8", "d5"],
        note: {
          en: "The knight on c6 cannot move because the bishop on b5 would attack the king on e8. White attacks it again with a pawn and wins it.",
          es: "El caballo de c6 no puede moverse, porque el alfil de b5 atacaría al rey de e8. Las blancas lo atacan de nuevo con un peón y lo ganan.",
        },
      },
    ],
    counterexamples: [
      {
        fen: "rn1qkbnr/ppp2p1p/3p2p1/4p3/2B1P1b1/2N2N2/PPPP1PPP/R1BQK2R w KQkq - 0 5",
        line: ["Nxe5", "Bxd1", "Bxf7+", "Ke7", "Nd5#"],
        squares: ["f3", "g4", "d1", "f7", "d5"],
        note: {
          en: "The knight on f3 is pinned to the queen, not to the king, so it can move. If Black takes the queen, White mates. A relative pin does not always hold.",
          es: "El caballo de f3 está clavado contra la dama, no contra el rey, así que puede moverse. Si las negras capturan la dama, reciben mate. Una clavada relativa no siempre sujeta.",
        },
      },
    ],
    misconceptions: [
      {
        en: "Thinking that a pinned piece can never move. That is only true off the line of an absolute pin.",
        es: "Creer que una pieza clavada nunca puede moverse. Solo es cierto si la clavada es absoluta y quiere salir de la línea.",
      },
      {
        en: "Thinking that you should capture the pinned piece at once. Attacking it again is often stronger.",
        es: "Creer que hay que capturar enseguida la pieza clavada. Muchas veces es más fuerte atacarla otra vez.",
      },
    ],
    assessment: [
      {
        en: "Says whether a pin is absolute or relative and what stands behind.",
        es: "Dice si una clavada es absoluta o relativa y qué hay detrás.",
      },
      {
        en: "Adds an attacker to a pinned piece instead of releasing the pin.",
        es: "Suma un atacante contra la pieza clavada en vez de soltar la clavada.",
      },
    ],
    related: ["skewer", "removing-defender", "discovered-attack"],
  },
  {
    id: "skewer",
    category: "tactics",
    name: { en: "Skewer", es: "Enfilada" },
    difficulty: 2,
    prerequisites: ["checks-captures-threats"],
    objective: {
      en: "Attack a valuable piece so that it moves and exposes the one behind it.",
      es: "Atacar una pieza valiosa para que se mueva y deje expuesta la que está detrás.",
    },
    explanation: {
      en: "A skewer is a pin in reverse: the more valuable piece is in front. When it moves, you capture the one behind. It works on files, ranks and diagonals, so only bishops, rooks and queens can do it. A skewer with check is the strongest because the king has to leave the line.",
      es: "La enfilada es una clavada al revés: la pieza más valiosa está adelante. Cuando se mueve, capturas la que está detrás. Funciona en columnas, filas y diagonales, así que solo la hacen alfiles, torres y damas. Con jaque es más fuerte, porque el rey tiene que salir de la línea.",
    },
    patterns: [
      {
        en: "The enemy king and queen stand on one line with nothing between them.",
        es: "El rey y la dama rivales están en la misma línea sin nada entre ellos.",
      },
      {
        en: "After a check on an open board, look at what stands behind the king.",
        es: "Después de un jaque en un tablero abierto, mira qué hay detrás del rey.",
      },
    ],
    examples: [
      {
        fen: "4q3/8/8/4k3/8/8/6K1/R7 w - - 0 1",
        line: ["Re1+", "Kd6", "Rxe8"],
        squares: ["e1", "e5", "e8"],
        note: {
          en: "The rook gives check on the e-file. The king must step aside, and the queen on e8 is left without protection.",
          es: "La torre da jaque en la columna e. El rey tiene que apartarse y la dama de e8 queda sin protección.",
        },
      },
    ],
    counterexamples: [
      {
        fen: "8/8/3r4/8/3k4/8/8/R5K1 w - - 0 1",
        line: ["Rd1+", "Kc5", "Rxd6", "Kxd6"],
        squares: ["d1", "d4", "c5", "d6"],
        note: {
          en: "The geometry is the same, but the king moves next to its rook and protects it. White only trades rooks, and the game is drawn.",
          es: "La geometría es la misma, pero el rey se pone al lado de su torre y la protege. Las blancas solo cambian torres y la partida es tablas.",
        },
      },
    ],
    misconceptions: [
      {
        en: "Thinking that a pin and a skewer are the same. The order of the two pieces decides which one it is.",
        es: "Creer que clavada y enfilada son lo mismo. El orden de las dos piezas las distingue.",
      },
      {
        en: "Thinking that it always wins the back piece, even if the front one can protect it.",
        es: "Creer que siempre gana la pieza de atrás, aunque la de adelante pueda protegerla.",
      },
    ],
    assessment: [
      {
        en: "Finds a skewer on a file, a rank and a diagonal.",
        es: "Encuentra una enfilada en una columna, una fila y una diagonal.",
      },
      {
        en: "Checks whether the front piece can defend the back one after moving.",
        es: "Comprueba si la pieza de adelante puede defender a la de atrás después de moverse.",
      },
    ],
    related: ["pin", "double-attack", "rook-activity"],
  },
  {
    id: "discovered-attack",
    category: "tactics",
    name: { en: "Discovered attack", es: "Ataque a la descubierta" },
    difficulty: 2,
    prerequisites: ["checks-captures-threats"],
    objective: {
      en: "Move one piece to open the line of another and create two threats.",
      es: "Mover una pieza para abrir la línea de otra y crear dos amenazas.",
    },
    explanation: {
      en: "In a discovered attack a piece moves away and uncovers an attack by the piece behind it. The piece that moves can make its own threat, so there are two at once. If the uncovered line reaches the king, it is a discovered check. The strongest version moves with check and uncovers an attack on the queen.",
      es: "En un ataque a la descubierta una pieza se aparta y abre el ataque de la que está detrás. La pieza que se mueve puede crear su propia amenaza, así que hay dos a la vez. Si la línea que se abre llega al rey, es un jaque a la descubierta. La versión más fuerte da jaque con la pieza que se mueve y descubre un ataque a la dama.",
    },
    patterns: [
      {
        en: "Your own piece stands between your rook, bishop or queen and an enemy target.",
        es: "Una pieza tuya está entre tu torre, alfil o dama y un objetivo rival.",
      },
      {
        en: "The piece in front can move with a check or a capture.",
        es: "La pieza de adelante puede moverse con jaque o con captura.",
      },
    ],
    examples: [
      {
        fen: "3qk3/pp3ppp/8/8/8/3B4/PP3PPP/3RK3 w - - 0 1",
        line: ["Bb5+", "Ke7", "Rxd8"],
        squares: ["d3", "b5", "d1", "d8"],
        note: {
          en: "The bishop leaves the d-file with check. Black must answer the check, and the rook on d1 takes the queen on d8.",
          es: "El alfil deja la columna d con jaque. Las negras deben responder al jaque y la torre de d1 captura la dama de d8.",
        },
      },
      {
        fen: "r1b1kbnr/pp3ppp/4p3/3pP3/3q4/3B4/PP3PPP/RNBQK2R w KQkq - 0 9",
        line: ["Bb5+", "Bd7", "Bxd7+", "Kxd7", "Qxd4"],
        squares: ["d3", "b5", "d1", "d4"],
        note: {
          en: "A well-known trap in the French Defense. Black took the pawn on d4, but the bishop check uncovers the white queen's attack on the black one.",
          es: "Una trampa conocida de la Defensa Francesa. Las negras tomaron el peón de d4, pero el jaque del alfil descubre el ataque de la dama blanca a la negra.",
        },
      },
    ],
    counterexamples: [
      {
        fen: "r3kbnr/pp1b1ppp/4p3/3pP3/3q4/3B4/PP3PPP/RNBQ1RK1 w kq - 0 10",
        line: ["Bb5", "Qxd1"],
        squares: ["d7", "b5", "d1", "d4"],
        note: {
          en: "Here Black has a bishop on d7, so Bb5 is not check. Black has time to take the queen on d1. Without a strong threat from the moving piece, the discovery fails.",
          es: "Aquí las negras tienen un alfil en d7 y Bb5 no es jaque. Les da tiempo de capturar la dama de d1. Sin una amenaza fuerte de la pieza que se mueve, la descubierta falla.",
        },
      },
    ],
    misconceptions: [
      {
        en: "Thinking that the piece that moves is not important. Its threat is what stops the opponent from reacting.",
        es: "Creer que la pieza que se mueve no importa. Su amenaza es la que impide que el rival reaccione.",
      },
      {
        en: "A discovered check and a double check are the same. In a double check both pieces attack the king.",
        es: "Confundir jaque a la descubierta con jaque doble. En el jaque doble las dos piezas atacan al rey.",
      },
    ],
    assessment: [
      {
        en: "Spots the line hidden behind their own piece.",
        es: "Detecta la línea escondida detrás de una pieza propia.",
      },
      {
        en: "Chooses the move of the front piece that creates the strongest second threat.",
        es: "Elige la jugada de la pieza de adelante que crea la segunda amenaza más fuerte.",
      },
    ],
    related: ["double-attack", "pin", "zwischenzug"],
  },
  {
    id: "double-attack",
    category: "tactics",
    name: { en: "Double attack", es: "Ataque doble" },
    difficulty: 2,
    prerequisites: ["fork"],
    objective: {
      en: "Create two threats at once that one move cannot answer.",
      es: "Crear dos amenazas a la vez que no se puedan responder con una sola jugada.",
    },
    explanation: {
      en: "A double attack is any move that makes two threats. A fork is one kind, but the threats can also be a mate and a capture, or come from two different pieces. The queen is very good at this because it attacks in eight directions. Look for loose pieces: they are the natural second target.",
      es: "Un ataque doble es cualquier jugada que crea dos amenazas. La horquilla es un tipo, pero las amenazas también pueden ser un mate y una captura, o venir de dos piezas distintas. La dama es muy buena para esto porque ataca en ocho direcciones. Busca piezas sueltas: son el segundo objetivo natural.",
    },
    patterns: [
      {
        en: "One square gives both a check and an attack on a loose enemy piece.",
        es: "Desde una misma casilla puedes dar jaque y atacar una pieza rival suelta.",
      },
      {
        en: "One queen move threatens mate and also attacks a piece.",
        es: "Una jugada de dama amenaza mate y además ataca una pieza.",
      },
    ],
    examples: [
      {
        fen: "rnbqkb1r/pp1ppppp/2p2n2/6B1/3P4/4P3/PPP2PPP/RN1QKBNR b KQkq - 0 3",
        line: ["Qa5+", "Nc3", "Qxg5"],
        squares: ["a5", "e1", "g5"],
        note: {
          en: "From a5 the queen gives check to the king on e1 and attacks the loose bishop on g5. White answers the check and loses the bishop.",
          es: "Desde a5 la dama da jaque al rey de e1 y ataca el alfil suelto de g5. Las blancas responden al jaque y pierden el alfil.",
        },
      },
    ],
    counterexamples: [
      {
        fen: "rnbqkb1r/pp1ppppp/2p2n2/6B1/3P4/5N2/PPP1PPPP/RN1QKB1R b KQkq - 1 3",
        line: ["Qa5+", "Nbd2"],
        squares: ["a5", "g5", "f3"],
        note: {
          en: "The same check wins nothing here. White played Nf3 instead of e3, so the knight protects the bishop on g5. An attack on a protected bishop by a queen is not a real threat.",
          es: "El mismo jaque aquí no gana nada. Las blancas jugaron Nf3 en vez de e3 y el caballo protege el alfil de g5. Que una dama ataque un alfil protegido no es una amenaza real.",
        },
      },
    ],
    misconceptions: [
      {
        en: "Thinking that two attacked pieces are always two threats. A protected piece may not be in danger.",
        es: "Creer que dos piezas atacadas siempre son dos amenazas. Una pieza protegida puede no correr peligro.",
      },
      {
        en: "Thinking that there is never a defense. Sometimes one move saves a piece and creates a counter-threat.",
        es: "Creer que nunca hay defensa. A veces una jugada salva una pieza y crea una contraamenaza.",
      },
    ],
    assessment: [
      { en: "Names both threats of a double attack.", es: "Nombra las dos amenazas de un ataque doble." },
      {
        en: "Finds loose pieces first and then the move that hits two targets.",
        es: "Localiza primero las piezas sueltas y luego la jugada que ataca dos objetivos.",
      },
    ],
    related: ["discovered-attack", "piece-safety", "development-tempo"],
  },
  {
    id: "removing-defender",
    category: "tactics",
    name: { en: "Removing the defender", es: "Eliminar al defensor" },
    difficulty: 2,
    prerequisites: ["checks-captures-threats", "piece-values"],
    objective: {
      en: "Capture or exchange the piece that holds the defense together.",
      es: "Capturar o cambiar la pieza que sostiene la defensa.",
    },
    explanation: {
      en: "Many pieces are safe only because one defender protects them. If you capture that defender, the target is left alone. The exchange may look equal, but the next capture wins material. Always ask what the opponent can recapture with and whether the target can escape.",
      es: "Muchas piezas están seguras solo porque un defensor las protege. Si capturas a ese defensor, el objetivo queda solo. El cambio puede parecer parejo, pero la siguiente captura gana material. Pregunta siempre con qué puede recapturar el rival y si el objetivo puede escapar.",
    },
    patterns: [
      {
        en: "You attack a piece that has only one defender.",
        es: "Atacas una pieza que tiene un solo defensor.",
      },
      {
        en: "One of your pieces can capture that defender.",
        es: "Una de tus piezas puede capturar a ese defensor.",
      },
    ],
    examples: [
      {
        fen: "6k1/pp3ppp/5n2/3b2B1/8/P5P1/1P3P1P/3R2K1 w - - 0 1",
        line: ["Bxf6", "gxf6", "Rxd5"],
        squares: ["g5", "f6", "d5", "d1"],
        note: {
          en: "The rook attacks the bishop on d5, and only the knight on f6 protects it. White takes the knight first. After …gxf6 the bishop on d5 has no defender.",
          es: "La torre ataca el alfil de d5 y solo lo protege el caballo de f6. Las blancas capturan primero el caballo. Tras …gxf6 el alfil de d5 ya no tiene defensor.",
        },
      },
    ],
    counterexamples: [
      {
        fen: "r1bqkbnr/1ppp1ppp/p1n5/1B2p3/4P3/5N2/PPPP1PPP/RNBQK2R w KQkq - 0 4",
        line: ["Bxc6", "dxc6", "Nxe5", "Qd4", "Nf3", "Qxe4+"],
        squares: ["c6", "e5", "d4", "e4"],
        note: {
          en: "White removes the defender of e5 and takes the pawn, but does not keep it. With …Qd4 Black attacks the knight and the pawn on e4, and gets the pawn back.",
          es: "Las blancas eliminan al defensor de e5 y capturan el peón, pero no lo conservan. Con …Qd4 las negras atacan el caballo y el peón de e4, y recuperan el peón.",
        },
      },
    ],
    misconceptions: [
      {
        en: "Thinking that it is enough to capture the defender. You must also check the replies after it.",
        es: "Creer que basta con capturar al defensor. También hay que revisar las respuestas.",
      },
      {
        en: "Thinking that the piece that recaptures never defends the target. Sometimes it takes over the same job.",
        es: "Creer que la pieza que recaptura nunca defiende el objetivo. A veces asume la misma tarea.",
      },
    ],
    assessment: [
      {
        en: "Names the only defender of a target piece.",
        es: "Nombra al único defensor de una pieza atacada.",
      },
      {
        en: "Calculates the exchange and the next capture before starting.",
        es: "Calcula el cambio y la captura siguiente antes de empezar.",
      },
    ],
    related: ["deflection", "overloading", "exchange-decisions"],
  },
  {
    id: "deflection",
    category: "tactics",
    name: { en: "Deflection", es: "Desviación" },
    difficulty: 3,
    prerequisites: ["removing-defender"],
    objective: {
      en: "Force a defender to leave its post.",
      es: "Obligar a un defensor a abandonar su puesto.",
    },
    explanation: {
      en: "Deflection pulls a piece away from an important task, such as guarding a square, a file or another piece. It is usually done with a sacrifice or a strong threat. The defender is not captured: it is dragged somewhere else. It only works if the opponent cannot afford to refuse.",
      es: "La desviación aparta a una pieza de una tarea importante, como cuidar una casilla, una columna u otra pieza. Suele hacerse con un sacrificio o una amenaza fuerte. Al defensor no lo capturas: lo arrastras a otro lugar. Solo funciona si el rival no puede darse el lujo de rechazarla.",
    },
    patterns: [
      {
        en: "One enemy piece prevents a mate or a promotion by itself.",
        es: "Una sola pieza rival impide un mate o una coronación.",
      },
      {
        en: "You can attack that piece from a square where it would have to capture.",
        es: "Puedes atacar esa pieza desde una casilla donde tendría que capturar.",
      },
    ],
    examples: [
      {
        fen: "1r4k1/1P3ppp/8/8/8/8/5PPP/R5K1 w - - 0 1",
        line: ["Ra8", "Rxa8", "bxa8=Q#"],
        squares: ["a8", "b8", "b7"],
        note: {
          en: "The rook on b8 blocks the pawn and guards the back rank. Ra8 forces the issue: if it captures, the pawn takes on a8 with mate. If it does not, White wins the rook.",
          es: "La torre de b8 frena al peón y cuida la última fila. Ra8 la obliga a decidir: si captura, el peón toma en a8 con mate. Si no captura, las blancas ganan la torre.",
        },
      },
    ],
    counterexamples: [
      {
        fen: "1r6/1P3pkp/6p1/8/8/8/5PPP/R5K1 w - - 0 1",
        line: ["Ra8", "Rxb7"],
        squares: ["a8", "b8", "b7", "g7"],
        note: {
          en: "With the king on g7 the rook on b8 is not pinned and there is no mate. Black ignores the offer and takes the pawn. White should protect it with Rb1 instead.",
          es: "Con el rey en g7, la torre de b8 no está clavada y no hay mate. Las negras ignoran la oferta y capturan el peón. Las blancas debían protegerlo con Rb1.",
        },
      },
    ],
    misconceptions: [
      {
        en: "Thinking that the opponent must always accept the sacrifice.",
        es: "Creer que el rival siempre tiene que aceptar el sacrificio.",
      },
      {
        en: "Deflection and decoy are the same. One pulls a piece away from a job, the other pulls it onto a bad square.",
        es: "Confundir desviación y atracción. Una aleja a la pieza de una tarea y la otra la lleva a una mala casilla.",
      },
    ],
    assessment: [
      {
        en: "Says which task the defender performs before trying to deflect it.",
        es: "Dice qué tarea cumple el defensor antes de intentar desviarlo.",
      },
      {
        en: "Checks what happens if the opponent declines.",
        es: "Comprueba qué pasa si el rival no acepta.",
      },
    ],
    related: ["decoy", "overloading", "back-rank"],
  },
  {
    id: "decoy",
    category: "tactics",
    name: { en: "Decoy", es: "Atracción" },
    difficulty: 3,
    prerequisites: ["fork", "piece-values"],
    objective: {
      en: "Lure an enemy piece onto a square where it can be exploited.",
      es: "Atraer una pieza rival a una casilla donde puedas aprovecharte de ella.",
    },
    explanation: {
      en: "A decoy offers material to bring a king or another piece to a bad square. Once it is there, a fork, a pin or a mate follows. Start from the end: which square would make your tactic work? Then look for a way to force the piece onto it.",
      es: "La atracción ofrece material para llevar al rey u otra pieza a una mala casilla. Una vez ahí, llega una horquilla, una clavada o un mate. Empieza por el final: ¿qué casilla haría funcionar tu táctica? Después busca cómo obligar a la pieza a ir a ella.",
    },
    patterns: [
      {
        en: "A fork or mate would work if one enemy piece stood one square away.",
        es: "Una horquilla o un mate funcionaría si una pieza rival estuviera en otra casilla cercana.",
      },
      {
        en: "You have a check or capture that can only be answered by taking.",
        es: "Tienes un jaque o una captura que solo se puede responder capturando.",
      },
    ],
    examples: [
      {
        fen: "6k1/1q3ppp/8/3N4/8/8/5PPP/2R3K1 w - - 0 1",
        line: ["Rc8+", "Qxc8", "Ne7+", "Kf8", "Nxc8"],
        squares: ["c8", "b7", "e7", "g8"],
        note: {
          en: "The queen must capture on c8, and there it can be forked. The knight checks from e7 and then takes the queen. White gives a rook and wins a queen.",
          es: "La dama tiene que capturar en c8, y ahí queda al alcance de una horquilla. El caballo da jaque desde e7 y luego la captura. Las blancas dan una torre y ganan una dama.",
        },
      },
    ],
    counterexamples: [
      {
        fen: "3r2k1/1q3ppp/8/3N4/8/8/5PPP/2R3K1 w - - 0 1",
        line: ["Rc8", "Rxc8", "Ne7+", "Qxe7"],
        squares: ["c8", "d8", "e7", "b7"],
        note: {
          en: "With a black rook on d8 the idea fails. The rook blocks the check and can capture on c8 itself, so the queen stays on b7 and takes the knight on e7.",
          es: "Con una torre negra en d8 la idea falla. Esa torre tapa el jaque y puede capturar en c8, así que la dama se queda en b7 y toma el caballo en e7.",
        },
      },
    ],
    misconceptions: [
      {
        en: "Thinking that any sacrifice near the king is a decoy. The target square must lead to a concrete tactic.",
        es: "Creer que todo sacrificio cerca del rey es una atracción. La casilla debe llevar a una táctica concreta.",
      },
      {
        en: "Thinking that it does not matter which piece captures. The wrong recapture ruins the idea.",
        es: "Creer que da igual qué pieza captura. Si captura otra, la idea se arruina.",
      },
    ],
    assessment: [
      {
        en: "Names the target square and the tactic that follows.",
        es: "Nombra la casilla objetivo y la táctica que sigue.",
      },
      {
        en: "Lists every piece that could accept the offer.",
        es: "Enumera todas las piezas que podrían aceptar la oferta.",
      },
    ],
    related: ["deflection", "mating-patterns", "tactical-sacrifice"],
  },
  {
    id: "overloading",
    category: "tactics",
    name: { en: "Overloaded piece", es: "Pieza sobrecargada" },
    difficulty: 3,
    prerequisites: ["removing-defender", "back-rank"],
    objective: {
      en: "Find a defender with two jobs and force it to give one up.",
      es: "Encontrar un defensor con dos tareas y obligarlo a dejar una.",
    },
    explanation: {
      en: "A piece is overloaded when it defends two things at once. Attack or capture one of them, and when the defender responds, the other is left unprotected. List the duties of each enemy defender. The one with two duties is your target.",
      es: "Una pieza está sobrecargada cuando defiende dos cosas a la vez. Ataca o captura una de ellas y, cuando el defensor responda, la otra quedará sin protección. Haz una lista de las tareas de cada defensor rival. El que tenga dos es tu objetivo.",
    },
    patterns: [
      {
        en: "The same enemy piece protects a piece and also guards the back rank.",
        es: "La misma pieza rival protege a otra y además cuida la última fila.",
      },
      {
        en: "You attack two targets that share one defender.",
        es: "Atacas dos objetivos que comparten un solo defensor.",
      },
    ],
    examples: [
      {
        fen: "3r2k1/5ppp/8/3b4/8/8/5PPP/3RR1K1 w - - 0 1",
        line: ["Rxd5", "Rxd5", "Re8#"],
        squares: ["d8", "d5", "e8", "e1"],
        note: {
          en: "The rook on d8 protects the bishop on d5 and the square e8. White takes the bishop. If the rook recaptures, e8 is free for mate.",
          es: "La torre de d8 protege el alfil de d5 y la casilla e8. Las blancas capturan el alfil. Si la torre recaptura, e8 queda libre para el mate.",
        },
      },
    ],
    counterexamples: [
      {
        fen: "3r2k1/5pp1/7p/3b4/8/8/5PPP/3RR1K1 w - - 0 1",
        line: ["Rxd5", "Rxd5", "Re8+", "Kh7"],
        squares: ["h6", "h7", "d5", "e8"],
        note: {
          en: "With the pawn on h6 the king escapes to h7. The rook on d8 has only one real job, so White has given a rook for a bishop.",
          es: "Con el peón en h6 el rey escapa a h7. La torre de d8 tiene una sola tarea real, así que las blancas entregaron una torre por un alfil.",
        },
      },
    ],
    misconceptions: [
      {
        en: "Thinking that a piece that defends two things is always overloaded. Both duties must matter at the same time.",
        es: "Creer que defender dos cosas siempre es sobrecarga. Las dos tareas deben importar al mismo tiempo.",
      },
      {
        en: "Thinking that it is the same as attacking a piece twice.",
        es: "Creer que es lo mismo que atacar una pieza dos veces.",
      },
    ],
    assessment: [
      {
        en: "Names the two duties of the overloaded piece.",
        es: "Nombra las dos tareas de la pieza sobrecargada.",
      },
      {
        en: "Verifies that the second target really falls when the defender leaves.",
        es: "Verifica que el segundo objetivo caiga de verdad cuando el defensor se va.",
      },
    ],
    related: ["deflection", "back-rank", "defensive-resources"],
  },
  {
    id: "interference",
    category: "tactics",
    name: { en: "Interference", es: "Interferencia" },
    difficulty: 4,
    prerequisites: ["removing-defender"],
    objective: {
      en: "Cut the line between a defender and what it protects.",
      es: "Cortar la línea entre un defensor y lo que protege.",
    },
    explanation: {
      en: "Rooks, bishops and queens defend along lines. Interference places a piece or pawn on that line, so the defense stops working. It is strongest when the blocking move also makes a threat, because the opponent has no time to restore the line. Look at the empty squares between a defender and its target.",
      es: "Las torres, los alfiles y las damas defienden a través de líneas. La interferencia coloca una pieza o un peón en esa línea y la defensa deja de funcionar. Es más fuerte si la jugada que tapa también amenaza algo, porque el rival no tiene tiempo de recuperar la línea. Mira las casillas vacías entre un defensor y su objetivo.",
    },
    patterns: [
      {
        en: "A target is protected from far away, with empty squares in between.",
        es: "Un objetivo está protegido desde lejos, con casillas vacías en medio.",
      },
      {
        en: "You can place something on that line with a threat.",
        es: "Puedes poner algo en esa línea creando una amenaza.",
      },
    ],
    examples: [
      {
        fen: "2r1r1k1/p1n4p/2pNp1p1/5p2/2Pq4/3P2QP/PP3PP1/R3R1K1 b - - 1 22",
        line: ["f4", "Qf3", "Qxd6"],
        squares: ["g3", "f4", "d6", "d4"],
        note: {
          en: "The white queen on g3 protects the knight on d6 along the diagonal. The pawn move …f4 closes it and attacks the queen at the same time. Then Black takes the knight.",
          es: "La dama blanca de g3 protege el caballo de d6 por la diagonal. El avance …f4 la cierra y ataca la dama a la vez. Después las negras capturan el caballo.",
        },
      },
    ],
    counterexamples: [
      {
        fen: "6k1/5ppp/2b5/2N5/8/8/5PPP/R5K1 w - - 0 1",
        line: ["Nb7", "Bxb7"],
        squares: ["c6", "b7", "a8"],
        note: {
          en: "The bishop on c6 guards a8, so White blocks the diagonal on b7. But the bishop simply takes the knight and still guards a8. The blocking piece must not be free to capture.",
          es: "El alfil de c6 cuida a8, así que las blancas tapan la diagonal en b7. Pero el alfil captura el caballo sin más y sigue cuidando a8. La pieza que tapa no puede quedar regalada.",
        },
      },
    ],
    misconceptions: [
      {
        en: "Thinking that any piece placed on the line is an interference. If the defender can take it, the line stays open.",
        es: "Creer que cualquier pieza en la línea es una interferencia. Si el defensor puede capturarla, la línea sigue abierta.",
      },
      {
        en: "Thinking that it works against knights. Knights jump, so their protection cannot be blocked.",
        es: "Creer que sirve contra caballos. Los caballos saltan y su protección no se puede tapar.",
      },
    ],
    assessment: [
      {
        en: "Marks the squares on which a line of defense can be cut.",
        es: "Marca las casillas donde se puede cortar una línea de defensa.",
      },
      {
        en: "Chooses the blocking move that also makes a threat.",
        es: "Elige la jugada que tapa y además amenaza.",
      },
    ],
    related: ["deflection", "overloading", "discovered-attack"],
  },
  {
    id: "zwischenzug",
    category: "tactics",
    name: { en: "In-between move", es: "Jugada intermedia" },
    difficulty: 3,
    prerequisites: ["checks-captures-threats", "piece-values"],
    objective: {
      en: "Before recapturing, look for a stronger forcing move.",
      es: "Antes de recapturar, buscar una jugada forzante más fuerte.",
    },
    explanation: {
      en: "An in-between move, or zwischenzug, is inserted before the expected one, usually a recapture. It makes a threat that cannot wait, often a check. When the opponent has answered, you play the original move in better conditions. Your opponent can do it too, so do not assume a recapture is automatic.",
      es: "La jugada intermedia, o zwischenzug, se inserta antes de la que todos esperan, que suele ser una recaptura. Crea una amenaza que no puede esperar, muchas veces un jaque. Cuando el rival responde, haces la jugada original en mejores condiciones. Tu rival también puede hacerlo, así que no des por hecha ninguna recaptura.",
    },
    patterns: [
      {
        en: "An exchange is in progress and you have a check available.",
        es: "Hay un cambio en marcha y tienes un jaque disponible.",
      },
      {
        en: "The piece you want to take will still be there after your check.",
        es: "La pieza que quieres capturar seguirá ahí después de tu jaque.",
      },
    ],
    examples: [
      {
        fen: "rn1qk2r/ppp3pp/5b2/3Q4/8/2N5/PPP2PPP/R3K1NR b KQkq - 0 11",
        line: ["Bxc3+", "bxc3", "Qxd5"],
        squares: ["f6", "c3", "d8", "d5"],
        note: {
          en: "If Black takes on d5 at once, the knight on c3 recaptures. The check on c3 removes that knight first. After White answers, the queen on d5 falls for free.",
          es: "Si las negras capturan en d5 de inmediato, el caballo de c3 recaptura. El jaque en c3 elimina antes ese caballo. Tras la respuesta blanca, la dama de d5 cae gratis.",
        },
      },
      {
        fen: "6k1/1r1R3p/1p2rRp1/8/4P3/8/6PP/6K1 w - - 0 33",
        line: ["Rd8+", "Kg7", "Rxe6"],
        squares: ["d7", "d8", "e6", "b7"],
        note: {
          en: "Taking on e6 at once lets Black take the rook on d7. The check on d8 moves that rook out of danger first, and White wins a rook.",
          es: "Capturar en e6 de inmediato permite que las negras tomen la torre de d7. El jaque en d8 pone antes esa torre a salvo y las blancas ganan una torre.",
        },
      },
    ],
    counterexamples: [
      {
        fen: "rnbqkbnr/ppp2ppp/8/4p3/4P3/8/PPP2PPP/RNBQKBNR w KQkq - 0 4",
        line: ["Qxd8+", "Kxd8"],
        squares: ["d1", "d8", "e8"],
        note: {
          en: "Here Black has no time for an in-between move. The capture on d8 gives check, and taking the queen is the only legal move.",
          es: "Aquí las negras no tienen tiempo para una jugada intermedia. La captura en d8 da jaque y tomar la dama es la única jugada legal.",
        },
      },
    ],
    misconceptions: [
      {
        en: "Thinking that recaptures are always forced. Check first whether you have something stronger.",
        es: "Creer que las recapturas siempre son obligadas. Revisa antes si tienes algo más fuerte.",
      },
      {
        en: "Thinking that any check works. If the answer saves the piece you wanted, you lost your chance.",
        es: "Creer que cualquier jaque sirve. Si la respuesta salva la pieza que querías, perdiste la oportunidad.",
      },
    ],
    assessment: [
      {
        en: "Pauses before a recapture and names the available checks.",
        es: "Se detiene antes de recapturar y nombra los jaques disponibles.",
      },
      {
        en: "Includes the opponent's in-between moves when calculating an exchange.",
        es: "Incluye las jugadas intermedias del rival al calcular un cambio.",
      },
    ],
    related: ["calculation-trees", "exchange-decisions", "discovered-attack"],
  },
  {
    id: "trapped-piece",
    category: "tactics",
    name: { en: "Trapped piece", es: "Pieza atrapada" },
    difficulty: 2,
    prerequisites: ["piece-safety"],
    objective: {
      en: "Notice when a piece has no safe squares and attack it.",
      es: "Notar cuándo una pieza no tiene casillas seguras y atacarla.",
    },
    explanation: {
      en: "A piece is trapped when it is attacked and every square it can reach is also lost. Bishops and queens deep in enemy territory are common victims. First take away the escape squares, then attack. Before entering the enemy side, ask how your piece will come back.",
      es: "Una pieza está atrapada cuando la atacan y todas las casillas a las que puede ir también la pierden. Los alfiles y las damas metidos en campo rival son víctimas comunes. Primero quita las casillas de escape y después ataca. Antes de entrar en campo rival, pregunta cómo va a volver tu pieza.",
    },
    patterns: [
      {
        en: "An enemy piece has one or two exits and pawns can close them.",
        es: "Una pieza rival tiene una o dos salidas y los peones pueden cerrarlas.",
      },
      {
        en: "A bishop on b3 or b6 faces pawns that can advance against it.",
        es: "Un alfil en b3 o b6 tiene enfrente peones que pueden avanzar contra él.",
      },
    ],
    examples: [
      {
        fen: "r1bqkbnr/2p2ppp/p2p4/1p6/3QP3/1B6/PPP2PPP/RNB1K2R b KQkq - 0 8",
        line: ["c5", "Qd5", "Be6", "Qc6+", "Bd7", "Qd5", "c4"],
        squares: ["b3", "c4", "c5", "b5"],
        note: {
          en: "This is the Noah's Ark trap. Black gains time against the queen, and the pawns on a6, b5 and c4 shut in the bishop on b3. White loses it for pawns.",
          es: "Es la trampa del Arca de Noé. Las negras ganan tiempo contra la dama y los peones de a6, b5 y c4 encierran el alfil de b3. Las blancas lo pierden a cambio de peones.",
        },
      },
    ],
    counterexamples: [
      {
        fen: "r1bqkbnr/2p2ppp/p2p4/1p6/3pP3/1B6/PPP2PPP/RNBQK2R w KQkq - 0 8",
        line: ["Bd5", "Rb8", "Bc6+", "Bd7", "Bxd7+", "Qxd7", "Qxd4"],
        squares: ["b3", "d5", "a8", "c6"],
        note: {
          en: "One move earlier the bishop is not trapped yet. It leaves with an attack on the rook on a8, exchanges itself on d7, and White recovers the pawn.",
          es: "Una jugada antes el alfil todavía no está atrapado. Sale atacando la torre de a8, se cambia en d7 y las blancas recuperan el peón.",
        },
      },
    ],
    misconceptions: [
      {
        en: "Thinking that a piece with few moves is already lost. It must also be attacked.",
        es: "Creer que una pieza con pocas jugadas ya está perdida. Además tiene que estar atacada.",
      },
      {
        en: "Thinking that you must attack it immediately. Closing the exit first is often better.",
        es: "Creer que hay que atacarla enseguida. Muchas veces es mejor cerrar antes la salida.",
      },
    ],
    assessment: [
      {
        en: "Counts the safe squares of an advanced piece.",
        es: "Cuenta las casillas seguras de una pieza avanzada.",
      },
      { en: "Closes the last exit before attacking.", es: "Cierra la última salida antes de atacar." },
    ],
    related: ["piece-activity", "piece-safety", "removing-defender"],
  },
  {
    id: "back-rank",
    category: "tactics",
    name: { en: "Back-rank weakness", es: "Debilidad de la última fila" },
    difficulty: 2,
    prerequisites: ["checks-captures-threats"],
    objective: {
      en: "Use and prevent mates on the first and eighth ranks.",
      es: "Aprovechar y evitar los mates en la primera y la octava fila.",
    },
    explanation: {
      en: "A castled king behind unmoved pawns has no way out if a rook or queen checks on its back rank. The mate works when the defenders of that rank are gone or busy. You can prevent it by moving a pawn to make an escape square. That square only helps if no enemy piece controls it.",
      es: "Un rey enrocado detrás de sus peones sin mover no tiene salida si una torre o una dama da jaque en su última fila. El mate funciona cuando los defensores de esa fila faltan o están ocupados. Puedes evitarlo moviendo un peón para abrir una casilla de escape. Esa casilla solo sirve si ninguna pieza rival la controla.",
    },
    patterns: [
      {
        en: "The king is on g8 or g1 with pawns on f, g and h unmoved.",
        es: "El rey está en g8 o g1 con los peones f, g y h sin mover.",
      },
      {
        en: "Count attackers and defenders of the last rank.",
        es: "Cuenta los atacantes y los defensores de la última fila.",
      },
    ],
    examples: [
      {
        fen: "r2r2k1/5ppp/8/8/8/8/3Q1PPP/3R2K1 w - - 0 1",
        line: ["Qxd8+", "Rxd8", "Rxd8#"],
        squares: ["d8", "a8", "d1", "g8"],
        note: {
          en: "White attacks d8 twice and Black defends it once. The queen gives itself up on d8, and the rook finishes with mate.",
          es: "Las blancas atacan d8 dos veces y las negras lo defienden una. La dama se entrega en d8 y la torre termina con mate.",
        },
      },
    ],
    counterexamples: [
      {
        fen: "6k1/5pp1/7p/8/8/3B4/5PPP/4R1K1 w - - 0 1",
        line: ["Re8#"],
        squares: ["d3", "h7", "e8"],
        note: {
          en: "Black made an escape square with …h6, but it does not help. The bishop on d3 controls h7, so it is still mate.",
          es: "Las negras abrieron una casilla de escape con …h6, pero no sirve. El alfil de d3 controla h7 y sigue siendo mate.",
        },
      },
    ],
    misconceptions: [
      {
        en: "Thinking that one escape square always removes the danger.",
        es: "Creer que una casilla de escape siempre elimina el peligro.",
      },
      {
        en: "Thinking that you must always play h3 or h6 early. Without rooks or queens near the rank, it may waste time.",
        es: "Creer que siempre hay que jugar h3 o h6 temprano. Sin torres ni damas cerca, puede ser una pérdida de tiempo.",
      },
    ],
    assessment: [
      {
        en: "Finds the back-rank mate when the defender is overworked or missing.",
        es: "Encuentra el mate de la última fila cuando el defensor falta o está ocupado.",
      },
      {
        en: "Creates an escape square at the right moment and checks that it is not attacked.",
        es: "Abre una casilla de escape a tiempo y comprueba que no esté atacada.",
      },
    ],
    related: ["overloading", "deflection", "check-and-mate"],
  },
  {
    id: "mating-patterns",
    category: "tactics",
    name: { en: "Mating patterns", es: "Patrones de mate" },
    difficulty: 3,
    prerequisites: ["back-rank", "piece-coordination"],
    objective: {
      en: "Recognize typical mates and the pieces each one needs.",
      es: "Reconocer mates típicos y las piezas que necesita cada uno.",
    },
    explanation: {
      en: "Certain mates repeat with the same squares and pieces. Knowing them lets you see the end before you calculate the moves. For each pattern remember three things: who gives check, who covers the escape squares and which pieces block the king. If one part is missing, look for a way to add it.",
      es: "Algunos mates se repiten con las mismas casillas y piezas. Conocerlos te permite ver el final antes de calcular las jugadas. De cada patrón recuerda tres cosas: quién da jaque, quién cubre las casillas de escape y qué piezas encierran al rey. Si falta una parte, busca cómo agregarla.",
    },
    patterns: [
      {
        en: "The king is in the corner and its own pieces occupy its squares.",
        es: "El rey está en la esquina y sus propias piezas ocupan sus casillas.",
      },
      {
        en: "Your knight can give check to a cornered king.",
        es: "Tu caballo puede llegar a dar jaque a un rey arrinconado.",
      },
    ],
    examples: [
      {
        fen: "r6k/6pp/7N/8/8/1Q6/5PPP/6K1 w - - 0 1",
        line: ["Qg8+", "Rxg8", "Nf7#"],
        squares: ["g8", "h8", "f7", "h6"],
        note: {
          en: "This is smothered mate. The knight on h6 protects the queen on g8, so the rook must take. Now the king is walled in by its own rook and pawns, and the knight mates on f7.",
          es: "Es el mate de la coz. El caballo de h6 protege la dama en g8, así que la torre debe capturar. El rey queda encerrado por su torre y sus peones, y el caballo da mate en f7.",
        },
      },
    ],
    counterexamples: [
      {
        fen: "r6k/4q1pp/7N/8/8/1Q6/5PPP/6K1 w - - 0 1",
        line: ["Qg8+", "Rxg8", "Nf7+", "Qxf7"],
        squares: ["e7", "f7", "g8"],
        note: {
          en: "It looks like the same mate, but the black queen on e7 controls f7 and takes the knight. White has given the queen for nothing.",
          es: "Parece el mismo mate, pero la dama negra de e7 controla f7 y captura el caballo. Las blancas entregaron la dama por nada.",
        },
      },
    ],
    misconceptions: [
      {
        en: "Thinking that if the shape looks familiar, the mate works. One extra defender changes everything.",
        es: "Creer que si la forma se parece, el mate funciona. Un defensor más lo cambia todo.",
      },
      {
        en: "Thinking that patterns replace calculation. They only tell you what to calculate.",
        es: "Creer que los patrones reemplazan el cálculo. Solo te dicen qué calcular.",
      },
    ],
    assessment: [
      {
        en: "Names the piece that gives mate and the ones that cover the escape squares.",
        es: "Nombra la pieza que da mate y las que cubren las casillas de escape.",
      },
      {
        en: "Solves short mates with different pieces at a steady pace.",
        es: "Resuelve mates cortos con piezas distintas a buen ritmo.",
      },
    ],
    related: ["tactical-sacrifice", "king-safety", "decoy"],
  },
  {
    id: "defensive-resources",
    category: "tactics",
    name: { en: "Defensive resources", es: "Recursos defensivos" },
    difficulty: 4,
    prerequisites: ["checks-captures-threats", "stalemate"],
    objective: {
      en: "Look for the most stubborn defense in a bad position.",
      es: "Buscar la defensa más resistente en una posición mala.",
    },
    explanation: {
      en: "Bad positions often hide a way out: an exchange, a counterattack, perpetual check or stalemate. Perpetual check is a series of checks the opponent cannot escape. First understand the threat exactly, then list everything that stops it. When you are lost, ask what single event would save the game.",
      es: "Las posiciones malas suelen esconder una salida: un cambio, un contraataque, el jaque perpetuo o el ahogado. El jaque perpetuo es una serie de jaques de la que el rival no puede escapar. Primero entiende la amenaza con exactitud y luego enumera todo lo que la detiene. Si estás perdido, pregunta qué hecho concreto salvaría la partida.",
    },
    patterns: [
      {
        en: "Your king has no legal moves and only one of your pieces can still move.",
        es: "Tu rey no tiene jugadas legales y solo una de tus piezas puede moverse.",
      },
      {
        en: "The enemy king is exposed and you have a queen that can keep checking.",
        es: "El rey rival está expuesto y tienes una dama que puede seguir dando jaques.",
      },
    ],
    examples: [
      {
        fen: "8/8/8/8/R7/6k1/5q2/7K w - - 0 1",
        line: ["Rg4+", "Kxg4"],
        squares: ["h1", "g4", "f2"],
        note: {
          en: "Black threatens mate and has a queen against a rook. White gives the rook with check. If the king takes, White has no legal moves and the game is drawn by stalemate.",
          es: "Las negras amenazan mate y tienen dama contra torre. Las blancas entregan la torre con jaque. Si el rey captura, las blancas no tienen jugadas legales y hay tablas por ahogado.",
        },
      },
    ],
    counterexamples: [
      {
        fen: "8/8/8/8/R7/6k1/P4q2/7K w - - 0 1",
        line: ["Rg4+", "Kxg4", "a3"],
        squares: ["a2", "a3", "h1"],
        note: {
          en: "With an extra pawn on a2 the trick fails. After the capture that pawn can still move, so there is no stalemate and White is lost. Extra material can hurt this defense.",
          es: "Con un peón más en a2 el truco falla. Tras la captura ese peón todavía puede moverse, así que no hay ahogado y las blancas están perdidas. Tener más material puede arruinar esta defensa.",
        },
      },
    ],
    misconceptions: [
      {
        en: "Thinking that defending means only moving back. A counter-threat is often the best defense.",
        es: "Creer que defender es solo retroceder. Muchas veces la mejor defensa es una contraamenaza.",
      },
      {
        en: "Thinking that a lost position has nothing left to find.",
        es: "Creer que en una posición perdida ya no hay nada que buscar.",
      },
    ],
    assessment: [
      {
        en: "States the opponent's threat before proposing a defense.",
        es: "Dice cuál es la amenaza rival antes de proponer una defensa.",
      },
      {
        en: "Finds a stalemate or a perpetual check in a lost position.",
        es: "Encuentra un ahogado o un jaque perpetuo en una posición perdida.",
      },
    ],
    related: ["prophylaxis", "drawing-techniques", "calculation-trees"],
  },
];
