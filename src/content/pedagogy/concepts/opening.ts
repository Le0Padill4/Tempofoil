import type { Concept } from "../../../domain/pedagogy/concept.ts";

export const openingConcepts: Concept[] = [
  {
    id: "center-control",
    category: "opening",
    name: { en: "Center control", es: "Control del centro" },
    difficulty: 1,
    prerequisites: ["piece-movement"],
    objective: {
      en: "Fight for e4, d4, e5 and d5 with pawns and pieces from the first moves.",
      es: "Luchar por e4, d4, e5 y d5 con peones y piezas desde las primeras jugadas.",
    },
    explanation: {
      en: "The center is made of e4, d4, e5 and d5. A piece near the center reaches both sides of the board quickly. You control the center by occupying it with pawns or by attacking it with pieces. Occupying it is only good if you can also hold it.",
      es: "El centro lo forman e4, d4, e5 y d5. Una pieza cerca del centro llega rápido a los dos lados del tablero. Controlas el centro si lo ocupas con peones o si lo atacas con piezas. Ocuparlo solo sirve si además puedes sostenerlo.",
    },
    patterns: [
      {
        en: "Count how many of your pawns and pieces attack each central square.",
        es: "Cuenta cuántos peones y piezas tuyos atacan cada casilla central.",
      },
      {
        en: "Your opponent's pawns let you place two pawns on e4 and d4 without a challenge.",
        es: "Los peones del rival te dejan poner dos peones en e4 y d4 sin oposición.",
      },
    ],
    examples: [
      {
        fen: "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1",
        line: ["e4", "e5", "Nf3", "Nc6"],
        squares: ["e4", "e5", "d4", "d5"],
        note: {
          en: "The pawn on e4 attacks d5 and the knight on f3 attacks e5 and d4. Black answers in the same spirit: …e5 takes space and …Nc6 supports it.",
          es: "El peón de e4 ataca d5 y el caballo de f3 ataca e5 y d4. Las negras responden con la misma idea: …e5 gana espacio y …Nc6 lo apoya.",
        },
      },
    ],
    counterexamples: [
      {
        fen: "rnbqk2r/ppp1ppbp/6p1/8/3PP3/2P5/P4PPP/R1BQKBNR w KQkq - 1 7",
        line: ["Nf3", "c5"],
        squares: ["d4", "e4", "g7", "c5"],
        note: {
          en: "In this Grünfeld Defense White owns the pawn center, yet Black has a sound game. The bishop on g7 and the pawn on c5 both attack d4, so the big center is also a target.",
          es: "En esta Defensa Grünfeld las blancas tienen el centro de peones, pero el juego negro es sólido. El alfil de g7 y el peón de c5 atacan d4, así que el gran centro también es un blanco.",
        },
      },
    ],
    misconceptions: [
      {
        en: "Thinking that only pawns control the center. Knights and bishops can do it from a distance.",
        es: "Creer que solo los peones controlan el centro. Los caballos y alfiles pueden hacerlo a distancia.",
      },
      {
        en: "Thinking that more central pawns are always better, even without pieces behind them.",
        es: "Creer que más peones centrales siempre es mejor, aunque no haya piezas que los apoyen.",
      },
    ],
    assessment: [
      {
        en: "Chooses first moves that occupy or attack a central square and says which one.",
        es: "Elige primeras jugadas que ocupan o atacan una casilla central y dice cuál.",
      },
      {
        en: "Notices when a central pawn has more attackers than defenders.",
        es: "Nota cuándo un peón central tiene más atacantes que defensores.",
      },
    ],
    related: ["piece-development", "pawn-breaks", "space-advantage"],
  },
  {
    id: "piece-development",
    category: "opening",
    name: { en: "Piece development", es: "Desarrollo de las piezas" },
    difficulty: 1,
    prerequisites: ["center-control"],
    objective: {
      en: "Bring every minor piece into play before starting an attack.",
      es: "Poner en juego todas las piezas menores antes de empezar un ataque.",
    },
    explanation: {
      en: "To develop is to move a piece from its first square to one where it does something. In the opening, bring out knights and bishops first, then castle and connect the rooks. As a rule, move each piece once until the others are out. Break that rule only for a concrete gain.",
      es: "Desarrollar es llevar una pieza desde su casilla inicial a otra donde cumpla una función. En la apertura saca primero los caballos y los alfiles, luego enroca y conecta las torres. Por regla general, mueve cada pieza una sola vez hasta que salgan las demás. Rompe esa regla solo por una ganancia concreta.",
    },
    patterns: [
      {
        en: "Pieces still on the first rank after eight moves are a warning.",
        es: "Si después de ocho jugadas quedan muchas piezas en la primera fila, es una señal de alerta.",
      },
      {
        en: "Compare how many minor pieces each side has moved.",
        es: "Compara cuántas piezas menores ha sacado cada bando.",
      },
    ],
    examples: [
      {
        fen: "r1bqkbnr/pppp1ppp/2n5/4p3/4P3/5N2/PPPP1PPP/RNBQKB1R w KQkq - 2 3",
        line: ["Bc4", "Bc5"],
        squares: ["c4", "f7", "c5", "f2"],
        note: {
          en: "Each bishop leaves its first square and aims at a weak point: f7 for White, f2 for Black. Both sides are also ready to castle soon.",
          es: "Cada alfil deja su casilla inicial y apunta a un punto débil: f7 para las blancas y f2 para las negras. Además, los dos bandos podrán enrocar pronto.",
        },
      },
    ],
    counterexamples: [
      {
        fen: "r1bqkb1r/pppp1ppp/2n2n2/4p3/2B1P3/5N2/PPPP1PPP/RNBQK2R w KQkq - 4 4",
        line: ["Ng5", "d5", "exd5", "Na5"],
        squares: ["g5", "f7", "c4", "a5"],
        note: {
          en: "White moves the same knight twice, but with a concrete reason: the knight and the bishop on c4 both attack f7. Black must react, usually by giving up a pawn with …d5 and …Na5.",
          es: "Las blancas mueven dos veces el mismo caballo, pero con una razón concreta: el caballo y el alfil de c4 atacan f7. Las negras deben reaccionar, normalmente entregando un peón con …d5 y …Na5.",
        },
      },
    ],
    misconceptions: [
      {
        en: "Thinking that any move that brings a piece out is good. The new square has to be useful and safe.",
        es: "Creer que cualquier jugada que saca una pieza es buena. La casilla nueva tiene que ser útil y segura.",
      },
      {
        en: "Thinking that pawn moves develop pieces. They only open the way for them.",
        es: "Creer que mover peones ya es desarrollar. Solo les abre camino a las piezas.",
      },
    ],
    assessment: [
      {
        en: "Completes the development of the minor pieces in the first ten moves of most games.",
        es: "Completa el desarrollo de las piezas menores en las primeras diez jugadas de la mayoría de sus partidas.",
      },
      {
        en: "Gives a concrete reason whenever a piece moves twice in the opening.",
        es: "Da una razón concreta cada vez que mueve dos veces la misma pieza en la apertura.",
      },
    ],
    related: ["development-tempo", "castling", "piece-coordination"],
  },
  {
    id: "king-safety",
    category: "opening",
    name: { en: "King safety", es: "Seguridad del rey" },
    difficulty: 1,
    prerequisites: ["check-and-mate"],
    objective: {
      en: "Judge how exposed a king is by its pawns, open lines and nearby attackers.",
      es: "Evaluar qué tan expuesto está un rey según sus peones, las líneas abiertas y los atacantes cercanos.",
    },
    explanation: {
      en: "A king is safe when pawns cover it and enemy pieces have no open lines toward it. Each pawn that moves in front of the king leaves squares that it no longer protects. The danger depends on the attackers: with queens on the board an open king suffers much more.",
      es: "Un rey está seguro cuando lo cubren sus peones y las piezas rivales no tienen líneas abiertas hacia él. Cada peón que avanza delante del rey deja casillas que ya no protege. El peligro depende de los atacantes: con damas en el tablero, un rey abierto sufre mucho más.",
    },
    patterns: [
      {
        en: "Look for open files and diagonals that end next to the king.",
        es: "Busca columnas y diagonales abiertas que terminen junto al rey.",
      },
      {
        en: "Count the attackers near the king and the defenders that can reach it.",
        es: "Cuenta los atacantes cerca del rey y los defensores que pueden llegar.",
      },
    ],
    examples: [
      {
        fen: "rnbqkbnr/pppp1ppp/8/4p3/6P1/5P2/PPPPP2P/RNBQKBNR b KQkq - 0 2",
        line: ["Qh4#"],
        squares: ["f3", "g4", "e1", "h4"],
        note: {
          en: "White moved the f- and g-pawns and opened the diagonal from h4 to e1. The queen gives mate because nothing can block it.",
          es: "Las blancas movieron los peones f y g y abrieron la diagonal de h4 a e1. La dama da mate porque nada puede tapar esa línea.",
        },
      },
    ],
    counterexamples: [
      {
        fen: "r1bqkb1r/ppp2ppp/2p5/4Pn2/8/5N2/PPP2PPP/RNBQ1RK1 w kq - 1 8",
        line: ["Qxd8+", "Kxd8"],
        squares: ["d8"],
        note: {
          en: "In this Berlin Defense Black's king loses the right to castle on move eight. It is not a disaster: the queens are gone, so White has fewer ways to attack it.",
          es: "En esta Defensa Berlinesa el rey negro pierde el derecho a enrocar en la jugada ocho. No es un desastre: ya no hay damas, así que las blancas tienen menos medios para atacarlo.",
        },
      },
    ],
    misconceptions: [
      {
        en: "Thinking that a castled king is always safe.",
        es: "Creer que un rey enrocado siempre está seguro.",
      },
      {
        en: "Thinking that pushing the pawns in front of the king keeps attackers away at no cost.",
        es: "Creer que avanzar los peones del enroque aleja a los atacantes sin ningún costo.",
      },
    ],
    assessment: [
      {
        en: "Names the most exposed king in a position and the line that leads to it.",
        es: "Nombra al rey más expuesto de una posición y la línea que llega hasta él.",
      },
      {
        en: "Avoids needless pawn moves in front of the castled king.",
        es: "Evita jugadas de peón innecesarias delante del rey enrocado.",
      },
    ],
    related: ["castling", "mating-patterns", "king-activity"],
  },
  {
    id: "castling",
    category: "opening",
    name: { en: "When to castle", es: "Cuándo enrocar" },
    difficulty: 2,
    prerequisites: ["special-moves", "king-safety"],
    objective: {
      en: "Choose when and to which side to castle.",
      es: "Elegir cuándo enrocar y hacia qué lado.",
    },
    explanation: {
      en: "Castling takes the king away from the center and brings a rook into play with one move. It is usually worth doing before the center opens. First look at the side you are going to: its pawns, the enemy pieces aimed at it and the defenders you have there.",
      es: "El enroque aleja al rey del centro y pone una torre en juego en una sola jugada. Por lo general conviene hacerlo antes de que se abra el centro. Primero mira el lado al que vas: sus peones, las piezas rivales que apuntan ahí y los defensores que tienes.",
    },
    patterns: [
      {
        en: "The e-file or the d-file is about to open and your king is still on it.",
        es: "La columna e o la d está por abrirse y tu rey sigue en ella.",
      },
      {
        en: "An enemy bishop points at h7 or h2 and your knight does not guard that square.",
        es: "Un alfil rival apunta a h7 o h2 y tu caballo no defiende esa casilla.",
      },
    ],
    examples: [
      {
        fen: "r1bqk1nr/pppp1ppp/2n5/2b1p3/2B1P3/5N2/PPPP1PPP/RNBQK2R w KQkq - 4 4",
        line: ["O-O", "Nf6"],
        squares: ["e1", "g1", "h1", "f1"],
        note: {
          en: "White's king leaves the e-file and stands behind three unmoved pawns. The rook reaches f1, closer to the center.",
          es: "El rey blanco deja la columna e y queda detrás de tres peones sin mover. La torre llega a f1, más cerca del centro.",
        },
      },
    ],
    counterexamples: [
      {
        fen: "rnbqk2r/p1p1nppp/1p2p3/3pP3/1b1P4/2NB1N2/PPP2PPP/R1BQK2R b KQkq - 1 6",
        line: ["O-O", "Bxh7+", "Kxh7", "Ng5+"],
        squares: ["d3", "h7", "g5", "g8"],
        note: {
          en: "Castling is a serious mistake here. The bishop on d3 already aims at h7 and no black knight stands on f6. After Bxh7+ and Ng5+ White gets a decisive attack.",
          es: "Aquí enrocar es un error grave. El alfil de d3 ya apunta a h7 y no hay caballo negro en f6. Tras Bxh7+ y Ng5+ las blancas consiguen un ataque decisivo.",
        },
      },
    ],
    misconceptions: [
      {
        en: "Thinking that castling as early as possible is always right.",
        es: "Creer que enrocar lo antes posible siempre es correcto.",
      },
      {
        en: "Thinking that castling long is as safe as castling short. On the queenside the a-pawn is often left without protection.",
        es: "Creer que el enroque largo es tan seguro como el corto. En el flanco de dama, el peón a suele quedar sin protección.",
      },
    ],
    assessment: [
      {
        en: "Castles before the center opens in most games.",
        es: "Enroca antes de que se abra el centro en la mayoría de sus partidas.",
      },
      {
        en: "Delays or changes the side of castling and names the threat that justifies it.",
        es: "Retrasa el enroque o cambia de lado y nombra la amenaza que lo justifica.",
      },
    ],
    related: ["piece-development", "tactical-sacrifice", "development-tempo"],
  },
  {
    id: "development-tempo",
    category: "opening",
    name: { en: "Tempo in development", es: "Tiempos en el desarrollo" },
    difficulty: 2,
    prerequisites: ["piece-development", "piece-safety"],
    objective: {
      en: "Gain time by developing with a threat and avoid losing it with unnecessary moves.",
      es: "Ganar tiempo desarrollando con amenaza y no perderlo con jugadas innecesarias.",
    },
    explanation: {
      en: "A tempo is one move. You gain a tempo when you develop a piece and force your opponent to move an attacked one again. You lose it when you move the same piece twice without a reason. This is why an early queen often helps the other side: every minor piece can chase it.",
      es: "Un tiempo es una jugada. Ganas un tiempo cuando desarrollas una pieza y obligas al rival a mover otra vez una pieza atacada. Lo pierdes cuando mueves dos veces la misma pieza sin motivo. Por eso sacar la dama temprano suele ayudar al otro bando: cualquier pieza menor puede perseguirla.",
    },
    patterns: [
      {
        en: "You can develop a piece with an attack on the enemy queen.",
        es: "Puedes desarrollar una pieza atacando la dama rival.",
      },
      {
        en: "Your opponent's developed piece has to move again because of your threat.",
        es: "Una pieza ya desarrollada del rival tiene que moverse de nuevo por tu amenaza.",
      },
    ],
    examples: [
      {
        fen: "rnb1kbnr/ppp1pppp/8/3q4/8/8/PPPP1PPP/RNBQKBNR w KQkq - 0 3",
        line: ["Nc3", "Qa5"],
        squares: ["c3", "d5", "a5"],
        note: {
          en: "Nc3 develops a knight and attacks the queen on d5. Black spends a second move on the queen while White already has a piece out.",
          es: "Nc3 desarrolla un caballo y ataca la dama de d5. Las negras gastan otra jugada con la dama mientras las blancas ya tienen una pieza en juego.",
        },
      },
    ],
    counterexamples: [
      {
        fen: "rn1qkb1r/ppp2ppp/5n2/4p3/2B1P3/5Q2/PPP2PPP/RNB1K2R w KQkq - 2 7",
        line: ["Qb3"],
        squares: ["f3", "b3", "b7", "f7"],
        note: {
          en: "White moves the queen a second time with most pieces at home, and it is the strongest move. From b3 it attacks b7 and joins the bishop against f7. Black cannot protect both.",
          es: "Las blancas mueven la dama por segunda vez con varias piezas sin salir, y es la jugada más fuerte. Desde b3 ataca b7 y se une al alfil contra f7. Las negras no pueden proteger ambos puntos.",
        },
      },
    ],
    misconceptions: [
      {
        en: "Thinking that any threat gains a tempo. If the answer improves the opponent's position, you gained nothing.",
        es: "Creer que toda amenaza gana un tiempo. Si la respuesta mejora la posición del rival, no ganaste nada.",
      },
      {
        en: "Thinking that the queen must never move early.",
        es: "Creer que la dama nunca debe salir temprano.",
      },
    ],
    assessment: [
      {
        en: "Prefers the developing move that also creates a real threat.",
        es: "Prefiere la jugada de desarrollo que además crea una amenaza real.",
      },
      {
        en: "Counts developed pieces and says who is ahead and by how many moves.",
        es: "Cuenta las piezas desarrolladas y dice quién va adelante y por cuántas jugadas.",
      },
    ],
    related: ["initiative", "double-attack", "opening-move-order"],
  },
  {
    id: "initiative",
    category: "opening",
    name: { en: "Initiative", es: "Iniciativa" },
    difficulty: 3,
    prerequisites: ["development-tempo", "checks-captures-threats"],
    objective: {
      en: "Keep making threats that limit the opponent's choices.",
      es: "Mantener una serie de amenazas que limite las opciones del rival.",
    },
    explanation: {
      en: "You have the initiative when your threats force your opponent to react. It comes from better development, open lines or an unsafe king. It is temporary: if you stop creating threats, the other side finishes developing. Bring new pieces into the attack instead of repeating moves with the same one.",
      es: "Tienes la iniciativa cuando tus amenazas obligan al rival a reaccionar. Nace de un mejor desarrollo, de líneas abiertas o de un rey inseguro. Es temporal: si dejas de crear amenazas, el otro bando termina de desarrollarse. Suma piezas nuevas al ataque en vez de repetir jugadas con la misma.",
    },
    patterns: [
      {
        en: "Your opponent's last moves were all answers to yours.",
        es: "Las últimas jugadas del rival fueron todas respuestas a las tuyas.",
      },
      {
        en: "The enemy king is in the center and you have more pieces in play.",
        es: "El rey rival está en el centro y tú tienes más piezas en juego.",
      },
    ],
    examples: [
      {
        fen: "4kb1r/p2r1ppp/4qn2/1B2p1B1/4P3/1Q6/PPP2PPP/2KR4 w k - 2 15",
        line: ["Bxd7+", "Nxd7", "Qb8+", "Nxb8", "Rd8#"],
        squares: ["d7", "b8", "d8", "e8"],
        note: {
          en: "Morphy's Opera Game. Every white piece takes part, while Black's bishop on f8 and rook on h8 never moved. After …Nxd7 White gives the queen to clear d8 for the rook.",
          es: "La partida de la Ópera, de Morphy. Todas las piezas blancas participan, mientras el alfil de f8 y la torre de h8 nunca se movieron. Tras …Nxd7 las blancas entregan la dama para que la torre llegue a d8.",
        },
      },
    ],
    counterexamples: [
      {
        fen: "r1bqkbnr/pppp1ppp/2n5/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR b KQkq - 3 3",
        line: ["g6", "Qf3", "Nf6"],
        squares: ["h5", "f7", "g6", "f6"],
        note: {
          en: "White makes threats against f7 on every move, but this is not a real initiative. Black answers with …g6 and …Nf6, useful moves, and stands no worse.",
          es: "Las blancas amenazan f7 en cada jugada, pero esa iniciativa no es real. Las negras responden con …g6 y …Nf6, jugadas útiles, y no quedan peor.",
        },
      },
    ],
    misconceptions: [
      {
        en: "Thinking that the initiative is the same as a material advantage. It can disappear in one slow move.",
        es: "Creer que la iniciativa equivale a ventaja material. Puede desaparecer con una sola jugada lenta.",
      },
      {
        en: "Thinking that to keep it you must give check on every move.",
        es: "Creer que para conservarla hay que dar jaque en cada jugada.",
      },
    ],
    assessment: [
      {
        en: "Says which side is making the threats and why the other must answer.",
        es: "Dice qué bando está amenazando y por qué el otro debe responder.",
      },
      {
        en: "Adds an inactive piece to the attack instead of cashing in too early.",
        es: "Suma una pieza inactiva al ataque en vez de cobrar una ganancia pequeña demasiado pronto.",
      },
    ],
    related: ["positional-compensation", "tactical-sacrifice", "king-safety"],
  },
  {
    id: "opening-move-order",
    category: "opening",
    name: { en: "Opening move order", es: "Orden de jugadas en la apertura" },
    difficulty: 3,
    prerequisites: ["piece-development", "center-control"],
    objective: {
      en: "Know what each move order allows and what it prevents.",
      es: "Saber qué permite y qué impide cada orden de jugadas.",
    },
    explanation: {
      en: "Two different orders can lead to the same position. This is called a transposition. The order still matters, because each step gives your opponent different options. Ask what your move allows right now, not only which position you want to reach.",
      es: "Dos órdenes distintos pueden llevar a la misma posición. Eso se llama transposición. El orden igual importa, porque cada paso le da opciones distintas a tu rival. Pregunta qué permite tu jugada ahora mismo, no solo a qué posición quieres llegar.",
    },
    patterns: [
      {
        en: "Your planned moves can be played in more than one order.",
        es: "Las jugadas que planeas pueden hacerse en más de un orden.",
      },
      {
        en: "One of those orders lets the opponent pin, capture or break in the center first.",
        es: "Uno de esos órdenes le permite al rival clavar, capturar o romper en el centro antes.",
      },
    ],
    examples: [
      {
        fen: "rnbqkb1r/pppp1ppp/4pn2/8/2PP4/8/PP2PPPP/RNBQKBNR w KQkq - 0 3",
        line: ["Nc3", "Bb4"],
        squares: ["c3", "b4", "e1"],
        note: {
          en: "With Nc3 White allows …Bb4, the Nimzo-Indian, which pins the knight. Playing Nf3 first avoids that pin, though it allows other setups.",
          es: "Con Nc3 las blancas permiten …Bb4, la Defensa Nimzo-India, que clava el caballo. Jugar antes Nf3 evita esa clavada, aunque permite otros esquemas.",
        },
      },
    ],
    counterexamples: [
      {
        fen: "rnbqkb1r/ppp2ppp/4pn2/3p4/2PP4/2N2N2/PP2PPPP/R1BQKB1R b KQkq - 1 4",
        line: ["Be7"],
        squares: ["f3", "d4", "c4", "c3"],
        note: {
          en: "White began with Nf3, but this is the same Queen's Gambit Declined that arises from d4, c4, Nc3 and Nf3. Once the position is the same, the order no longer matters.",
          es: "Las blancas empezaron con Nf3, pero este es el mismo Gambito de Dama Rehusado que surge de d4, c4, Nc3 y Nf3. Cuando la posición es la misma, el orden ya no importa.",
        },
      },
    ],
    misconceptions: [
      {
        en: "Thinking that if I know the moves, the order is not important.",
        es: "Creer que si conoces las jugadas, el orden no importa.",
      },
      {
        en: "Thinking that an unusual order is a mistake that must be punished.",
        es: "Creer que un orden poco común es un error que hay que castigar.",
      },
    ],
    assessment: [
      {
        en: "Explains what a different order would allow the opponent.",
        es: "Explica qué le permitiría al rival un orden distinto.",
      },
      {
        en: "Recognizes a known position reached through another order.",
        es: "Reconoce una posición conocida a la que se llegó por otro orden.",
      },
    ],
    related: ["development-tempo", "opening-to-middlegame", "prophylaxis"],
  },
  {
    id: "pawn-breaks",
    category: "opening",
    name: { en: "Pawn breaks", es: "Rupturas de peones" },
    difficulty: 2,
    prerequisites: ["center-control"],
    objective: {
      en: "Find the pawn move that opens lines or attacks the enemy center.",
      es: "Encontrar la jugada de peón que abre líneas o ataca el centro rival.",
    },
    explanation: {
      en: "A pawn break is a pawn move that attacks an enemy pawn and offers an exchange. It opens files, frees pieces and changes the structure. When the center is blocked, a break is often the only way to get active. Prepare it: your pieces should benefit from the opened lines more than your opponent's.",
      es: "Una ruptura es una jugada de peón que ataca un peón rival y ofrece un cambio. Abre columnas, libera piezas y cambia la estructura. Cuando el centro está bloqueado, muchas veces es la única forma de activarse. Prepárala: tus piezas deben aprovechar las líneas abiertas más que las del rival.",
    },
    patterns: [
      {
        en: "Look at which enemy pawns your own pawns could attack next.",
        es: "Mira qué peones rivales podrían atacar tus peones en la próxima jugada.",
      },
      {
        en: "Your pieces have no squares because the center is closed.",
        es: "Tus piezas no tienen casillas porque el centro está cerrado.",
      },
    ],
    examples: [
      {
        fen: "rnbqkbnr/ppp2ppp/4p3/3pP3/3P4/8/PPP2PPP/RNBQKBNR b KQkq - 0 3",
        line: ["c5", "c3", "Nc6"],
        squares: ["c5", "d4", "e5"],
        note: {
          en: "In the French Advance, …c5 attacks the pawn on d4, which supports e5. Black gains space on the queenside and gives the knight on c6 a target.",
          es: "En la variante del Avance de la Francesa, …c5 ataca el peón de d4, que sostiene e5. Las negras ganan espacio en el flanco de dama y el caballo de c6 tiene un objetivo.",
        },
      },
    ],
    counterexamples: [
      {
        fen: "rnbqkbnr/pppp1ppp/8/4p3/4P3/5N2/PPPP1PPP/RNBQKB1R b KQkq - 1 2",
        line: ["f5", "Nxe5"],
        squares: ["f5", "e4", "e5", "h5"],
        note: {
          en: "Here …f5 attacks e4, but it is premature. It leaves e5 without protection and opens the diagonal from h5 to the black king. White takes on e5 and stands better.",
          es: "Aquí …f5 ataca e4, pero es prematura. Deja e5 sin protección y abre la diagonal de h5 hacia el rey negro. Las blancas capturan en e5 y quedan mejor.",
        },
      },
    ],
    misconceptions: [
      {
        en: "Thinking that every pawn advance is a break. It must challenge an enemy pawn.",
        es: "Creer que todo avance de peón es una ruptura. Tiene que desafiar a un peón rival.",
      },
      {
        en: "Thinking that it is good to break as soon as possible, even when the other side is better developed.",
        es: "Creer que conviene romper cuanto antes, aunque el otro bando esté mejor desarrollado.",
      },
    ],
    assessment: [
      {
        en: "Names the main breaks for both sides in a given structure.",
        es: "Nombra las rupturas principales de ambos bandos en una estructura dada.",
      },
      {
        en: "Says which files or diagonals open after the exchange.",
        es: "Dice qué columnas o diagonales se abren después del cambio.",
      },
    ],
    related: ["pawn-chains", "french-structures", "strategic-planning"],
  },
  {
    id: "piece-coordination",
    category: "opening",
    name: { en: "Piece coordination", es: "Coordinación de las piezas" },
    difficulty: 2,
    prerequisites: ["piece-development"],
    objective: {
      en: "Place pieces so that they support each other and share a target.",
      es: "Colocar las piezas de modo que se apoyen y compartan un objetivo.",
    },
    explanation: {
      en: "Pieces are coordinated when they protect each other or attack the same point. Two pieces aiming at one square can do what neither could do alone. Before attacking, count which pieces take part and check that none of them hangs. A piece that gets in the way of another needs a better square.",
      es: "Las piezas están coordinadas cuando se protegen entre sí o atacan el mismo punto. Dos piezas que apuntan a una casilla logran lo que ninguna podría sola. Antes de atacar, cuenta qué piezas participan y revisa que ninguna quede colgada. Si una pieza estorba a otra, necesita una casilla mejor.",
    },
    patterns: [
      {
        en: "Two or more pieces attack the same square near the king.",
        es: "Dos o más piezas atacan la misma casilla cerca del rey.",
      },
      {
        en: "One of your pieces blocks the line of another.",
        es: "Una de tus piezas tapa la línea de otra.",
      },
    ],
    examples: [
      {
        fen: "rnbqk2r/pppp1ppp/5n2/2b1p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR w KQkq - 4 4",
        line: ["Qxf7#"],
        squares: ["c4", "h5", "f7"],
        note: {
          en: "Black's …Nf6 attacked the queen but forgot f7. The bishop on c4 protects the queen there, so the king cannot take it. Neither piece could do this alone.",
          es: "Con …Nf6 las negras atacaron la dama, pero olvidaron f7. El alfil de c4 protege a la dama en esa casilla y el rey no puede capturarla. Ninguna de las dos piezas lo lograría sola.",
        },
      },
    ],
    counterexamples: [
      {
        fen: "r1bqk1nr/pppp1ppp/2n5/2b1p3/2B1P3/5N2/PPPP1PPP/RNBQK2R w KQkq - 4 4",
        line: ["Ng5", "Qxg5"],
        squares: ["c4", "g5", "f7", "d8"],
        note: {
          en: "Knight and bishop would both attack f7, but the plan ignores safety. The diagonal from d8 to g5 is open, so the queen simply takes the knight.",
          es: "El caballo y el alfil atacarían f7, pero el plan ignora la seguridad. La diagonal de d8 a g5 está abierta y la dama captura el caballo sin más.",
        },
      },
    ],
    misconceptions: [
      {
        en: "Thinking that developed pieces are automatically coordinated.",
        es: "Creer que las piezas desarrolladas ya están coordinadas.",
      },
      {
        en: "Thinking that one strong piece is enough for an attack.",
        es: "Creer que una sola pieza fuerte basta para atacar.",
      },
    ],
    assessment: [
      {
        en: "Names the square that two of their pieces attack together.",
        es: "Nombra la casilla que dos de sus piezas atacan juntas.",
      },
      {
        en: "Finds the worst placed piece and proposes a square that helps the others.",
        es: "Encuentra la pieza peor ubicada y propone una casilla que ayude a las demás.",
      },
    ],
    related: ["piece-activity", "piece-safety", "mating-patterns"],
  },
  {
    id: "opening-to-middlegame",
    category: "opening",
    name: { en: "From opening to middlegame", es: "De la apertura al medio juego" },
    difficulty: 3,
    prerequisites: ["castling", "piece-coordination", "pawn-breaks"],
    objective: {
      en: "Turn a finished opening into a plan based on the pawn structure.",
      es: "Convertir una apertura terminada en un plan basado en la estructura de peones.",
    },
    explanation: {
      en: "The opening ends when the kings are safe and the pieces are out. Then you need a plan. Read the pawns: they show open files, weak squares and possible breaks. Choose a side of the board, improve the piece that helps least and watch your opponent's idea.",
      es: "La apertura termina cuando los reyes están seguros y las piezas en juego. Entonces necesitas un plan. Lee los peones: muestran columnas abiertas, casillas débiles y rupturas posibles. Elige un sector del tablero, mejora la pieza que menos ayuda y vigila la idea del rival.",
    },
    patterns: [
      {
        en: "Both sides have castled and your rooks see each other.",
        es: "Los dos bandos enrocaron y tus torres están conectadas.",
      },
      {
        en: "You no longer have an obvious developing move.",
        es: "Ya no tienes una jugada de desarrollo evidente.",
      },
    ],
    examples: [
      {
        fen: "r1bqrnk1/pp2bppp/2p2n2/3p2B1/3P4/2NBPN2/PPQ2PPP/R4RK1 w - - 0 11",
        line: ["Rab1", "Ng6", "b4"],
        squares: ["b1", "b4", "c6", "c2"],
        note: {
          en: "White has finished developing. The half-open c-file suggests pressure on c6, so White prepares b4-b5 with the rook on b1.",
          es: "Las blancas terminaron el desarrollo. La columna c semiabierta sugiere presionar c6, así que preparan b4-b5 con la torre en b1.",
        },
      },
    ],
    counterexamples: [
      {
        fen: "rnbqkb1r/1p3ppp/p3pn2/2p5/2BP4/4PN2/PP3PPP/RNBQ1RK1 w kq - 0 7",
        line: ["dxc5", "Qxd1", "Rxd1", "Bxc5"],
        squares: ["d1", "c5", "c4"],
        note: {
          en: "The queens can come off by move eight, before development is complete. The usual middlegame plan does not apply: White needs endgame ideas such as an active king.",
          es: "Las damas pueden cambiarse en la jugada ocho, antes de completar el desarrollo. El plan habitual de medio juego no sirve: las blancas necesitan ideas de final, como activar el rey.",
        },
      },
    ],
    misconceptions: [
      {
        en: "Thinking that once the memorized moves end, any reasonable move is fine.",
        es: "Creer que al acabarse las jugadas memorizadas sirve cualquier jugada razonable.",
      },
      {
        en: "Thinking that the plan must always be an attack on the king.",
        es: "Creer que el plan siempre debe ser un ataque al rey.",
      },
    ],
    assessment: [
      {
        en: "States a plan with a target, a side of the board and a first move.",
        es: "Formula un plan con un objetivo, un sector del tablero y una primera jugada.",
      },
      { en: "Names the opponent's most likely pawn break.", es: "Nombra la ruptura más probable del rival." },
    ],
    related: ["strategic-planning", "carlsbad-structure", "position-evaluation"],
  },
];
