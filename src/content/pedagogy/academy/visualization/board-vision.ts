import { text as t } from "../../../../domain/pedagogy/contracts.ts";
import type { Lesson } from "../../../../domain/pedagogy/curriculum.ts";

const start = "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1";

const colours: Lesson = {
  id: "visualization-square-colours",
  module: "visualization",
  title: t("Know the colour of any square", "Saber el color de cualquier casilla"),
  objectives: [
    t(
      "Say the colour of a square without looking at the board.",
      "Decir el color de una casilla sin mirar el tablero.",
    ),
    t(
      "Use the colour to know what a bishop or a knight can reach.",
      "Usar el color para saber qué alcanzan un alfil o un caballo.",
    ),
  ],
  prerequisites: ["fundamentals-line-pieces"],
  concepts: ["board-vision", "board-coordinates"],
  difficulty: 1,
  minutes: 9,
  intro: [
    t(
      "Turn the letter into a number: a is 1, b is 2, and so on up to h, which is 8. Add the rank.",
      "Convierte la letra en número: a es 1, b es 2 y así hasta h, que es 8. Suma la fila.",
    ),
    t(
      "If the sum is even, the square is dark. If it is odd, the square is light. For a1 the sum is 2, so it is dark.",
      "Si la suma es par, la casilla es oscura. Si es impar, es clara. Para a1 la suma es 2, así que es oscura.",
    ),
    t(
      "Answer first with your eyes away from the board. Then look and check.",
      "Responde primero sin mirar el tablero. Después mira y comprueba.",
    ),
  ],
  examples: [
    {
      id: "visualization-square-colours/example-1",
      fen: "4k3/8/8/8/8/8/8/2B1K3 w - - 0 1",
      prompt: t("The bishop keeps its colour on every move.", "El alfil conserva su color en cada jugada."),
      line: ["Bf4", "Kd7", "Be5"],
      notes: [
        t(
          "c1 gives 3 + 1 = 4 and f4 gives 6 + 4 = 10. Both sums are even.",
          "c1 da 3 + 1 = 4 y f4 da 6 + 4 = 10. Las dos sumas son pares.",
        ),
        t(
          "The black king goes to d7: 4 + 7 = 11, a light square.",
          "El rey negro va a d7: 4 + 7 = 11, casilla clara.",
        ),
        t("e5 gives 5 + 5 = 10. Dark again.", "e5 da 5 + 5 = 10. Otra vez oscura."),
      ],
      squares: ["c1", "f4", "e5"],
      explanation: t(
        "A dark-squared bishop can never touch the king on d7, because d7 is light.",
        "Un alfil de casillas oscuras nunca puede tocar al rey en d7, porque d7 es clara.",
      ),
    },
  ],
  demonstration: {
    id: "visualization-square-colours/demo",
    fen: "4k3/8/8/8/8/8/8/1N2K3 w - - 0 1",
    prompt: t(
      "Move the knight and say the colour before it lands.",
      "Mueve el caballo y di el color antes de que caiga.",
    ),
    line: ["Nc3", "Kd7", "Nd5"],
    notes: [
      t("From b1, light, to c3, dark.", "De b1, clara, a c3, oscura."),
      t("The king waits.", "El rey espera."),
      t("From c3, dark, to d5, light.", "De c3, oscura, a d5, clara."),
    ],
    explanation: t(
      "A knight changes colour on every move. A bishop never does.",
      "El caballo cambia de color en cada jugada. El alfil nunca.",
    ),
  },
  exercises: [
    {
      id: "visualization-square-colours/centre-square",
      stage: "guided",
      fen: start,
      prompt: t(
        "Look away from the board. What colour is e4?",
        "Aparta la vista del tablero. ¿De qué color es e4?",
      ),
      idea: t(
        "The letter e is 5. Add the rank and see if the result is even or odd.",
        "La letra e vale 5. Suma la fila y mira si el resultado es par o impar.",
      ),
      options: [
        { id: "a", text: t("Light", "Clara") },
        { id: "b", text: t("Dark", "Oscura") },
      ],
      correct: "a",
      explanation: t(
        "5 + 4 = 9, an odd number, so e4 is light.",
        "5 + 4 = 9, un número impar, así que e4 es clara.",
      ),
    },
    {
      id: "visualization-square-colours/find-dark",
      stage: "guided",
      fen: "4k3/8/8/8/8/8/8/4K3 w - - 0 1",
      prompt: t(
        "Only one of these squares is dark. Which one?",
        "Solo una de estas casillas es oscura. ¿Cuál?",
      ),
      idea: t("Do the three sums and look for the even one.", "Haz las tres sumas y busca la que sea par."),
      options: [
        { id: "a", text: t("c6", "c6") },
        { id: "b", text: t("f3", "f3") },
        { id: "c", text: t("g5", "g5") },
      ],
      correct: "c",
      explanation: t(
        "g5 gives 7 + 5 = 12, even. c6 and f3 both give 9, so they are light.",
        "g5 da 7 + 5 = 12, par. c6 y f3 dan 9, así que son claras.",
      ),
    },
    {
      id: "visualization-square-colours/two-bishops",
      stage: "independent",
      fen: "6k1/8/5b2/8/2B5/8/8/6K1 w - - 0 1",
      prompt: t(
        "Can the white bishop ever capture the black bishop?",
        "¿Podrá el alfil blanco capturar alguna vez al alfil negro?",
      ),
      idea: t("Compare the colours of c4 and f6.", "Compara los colores de c4 y f6."),
      options: [
        { id: "a", text: t("Yes, if it finds the right diagonal", "Sí, si encuentra la diagonal correcta") },
        { id: "b", text: t("No, they live on different colours", "No, viven en colores distintos") },
      ],
      correct: "b",
      explanation: t(
        "c4 gives 7, light. f6 gives 12, dark. Bishops of opposite colours never meet.",
        "c4 da 7, clara. f6 da 12, oscura. Los alfiles de distinto color nunca se encuentran.",
      ),
    },
    {
      id: "visualization-square-colours/same-colour-group",
      stage: "independent",
      fen: "4k3/8/8/8/8/8/8/4K3 b - - 0 1",
      prompt: t(
        "In which group do all three squares have the same colour?",
        "¿En qué grupo tienen el mismo color las tres casillas?",
      ),
      idea: t(
        "In each group look for a sum that breaks the pattern.",
        "En cada grupo busca una suma que rompa el patrón.",
      ),
      options: [
        { id: "a", text: t("a1, d5, h8", "a1, d5, h8") },
        { id: "b", text: t("b7, e4, h1", "b7, e4, h1") },
        { id: "c", text: t("c2, d3, e5", "c2, d3, e5") },
      ],
      correct: "b",
      explanation: t(
        "b7, e4 and h1 all give 9, so they are light and lie on one long diagonal. In the other groups d5 and e5 break the pattern.",
        "b7, e4 y h1 dan 9, así que son claras y están en una misma diagonal larga. En los otros grupos, d5 y e5 rompen el patrón.",
      ),
    },
    {
      id: "visualization-square-colours/pawns-and-bishop",
      stage: "assessment",
      fen: "4k3/p4p1p/1p4p1/2p5/8/3B4/8/4K3 w - - 0 1",
      prompt: t(
        "How many black pawns stand on the colour of the white bishop?",
        "¿Cuántos peones negros están en el color del alfil blanco?",
      ),
      idea: t(
        "Find the colour of d3 first. Then go through the pawns in two groups.",
        "Primero halla el color de d3. Después recorre los peones en dos grupos.",
      ),
      options: [
        { id: "a", text: t("Two", "Dos") },
        { id: "b", text: t("Three", "Tres") },
        { id: "c", text: t("Four", "Cuatro") },
      ],
      correct: "b",
      explanation: t(
        "d3 is light. The pawns on f7, g6 and h7 are also on light squares. The ones on a7, b6 and c5 are on dark squares, and this bishop can never attack them.",
        "d3 es clara. Los peones de f7, g6 y h7 también están en casillas claras. Los de a7, b6 y c5 están en oscuras, y este alfil nunca podrá atacarlos.",
      ),
    },
    {
      id: "visualization-square-colours/right-bishop",
      stage: "transfer",
      fen: "r6k/7p/8/8/8/8/6PP/2B1KB2 w - - 0 1",
      prompt: t(
        "White wants to attack the rook on a8 with a bishop. Which of the two can ever do it?",
        "Las blancas quieren atacar la torre de a8 con un alfil. ¿Cuál de los dos podrá hacerlo algún día?",
      ),
      idea: t(
        "Work out the colour of a8 and compare it with c1 and f1.",
        "Calcula el color de a8 y compáralo con c1 y f1.",
      ),
      options: [
        { id: "a", text: t("The bishop on c1", "El alfil de c1") },
        { id: "b", text: t("The bishop on f1", "El alfil de f1") },
        { id: "c", text: t("Either of them", "Cualquiera de los dos") },
      ],
      correct: "b",
      explanation: t(
        "a8 gives 9 and f1 gives 7: both are light. c1 gives 4, dark. The colour tells you which bishop to use before you look for a route.",
        "a8 da 9 y f1 da 7: las dos son claras. c1 da 4, oscura. El color te dice qué alfil usar antes de buscar la ruta.",
      ),
    },
  ],
  summary: t(
    "Even is dark, odd is light. Bishops keep the colour and knights change it.",
    "Par es oscura, impar es clara. El alfil conserva el color y el caballo lo cambia.",
  ),
};

const attackMap: Lesson = {
  id: "visualization-attack-map",
  module: "visualization",
  title: t("See what is attacked", "Ver lo que está atacado"),
  objectives: [
    t(
      "Mark every square a piece attacks, including those of its own side.",
      "Marcar todas las casillas que ataca una pieza, incluidas las de su propio bando.",
    ),
    t("Count attackers and defenders of a square.", "Contar atacantes y defensores de una casilla."),
  ],
  prerequisites: ["fundamentals-knight-king-pawn", "fundamentals-piece-values"],
  concepts: ["board-vision", "piece-safety"],
  difficulty: 1,
  minutes: 11,
  intro: [
    t(
      "A piece attacks a square if it could capture something there. The square may be empty.",
      "Una pieza ataca una casilla si podría capturar algo allí. La casilla puede estar vacía.",
    ),
    t(
      "If one of your own pieces stands on that square, your piece defends it. Defending and attacking are the same line seen from two sides.",
      "Si en esa casilla hay una pieza tuya, tu pieza la defiende. Defender y atacar son la misma línea vista desde dos lados.",
    ),
    t(
      "Pawns are special. They attack diagonally, not the square in front of them.",
      "Los peones son especiales. Atacan en diagonal, no la casilla que tienen enfrente.",
    ),
  ],
  examples: [
    {
      id: "visualization-attack-map/example-1",
      fen: "4k3/8/8/3p4/8/2N5/1P6/4K3 w - - 0 1",
      prompt: t(
        "The knight attacks d5 and the pawn on b2 defends the knight.",
        "El caballo ataca d5 y el peón de b2 defiende el caballo.",
      ),
      line: ["Nxd5"],
      notes: [
        t(
          "No black unit attacks d5, so the capture is safe.",
          "Ninguna pieza ni peón negro ataca d5, así que la captura es segura.",
        ),
      ],
      squares: ["d5", "c3"],
      explanation: t(
        "Two questions were enough: what do I attack, and who could recapture there?",
        "Bastaron dos preguntas: ¿qué ataco?, ¿quién podría recapturar allí?",
      ),
    },
  ],
  demonstration: {
    id: "visualization-attack-map/demo",
    fen: "r5k1/pp3ppp/2n5/8/8/8/PP2QPPP/4K3 w - - 0 1",
    prompt: t(
      "Move the queen around while the knight on c6 controls several squares.",
      "Mueve la dama mientras el caballo de c6 controla varias casillas.",
    ),
    line: ["Qe4", "Rd8", "Qc4"],
    notes: [
      t(
        "The knight attacks e5, d4, b4 and a5 near the centre. The square e4 is free of danger.",
        "Cerca del centro, el caballo ataca e5, d4, b4 y a5. La casilla e4 no tiene peligro.",
      ),
      t(
        "The rook takes the open d-file. Now d3 and d5 are also controlled.",
        "La torre toma la columna d abierta. Ahora también controla d3 y d5.",
      ),
      t(
        "On c4 the queen is outside every black line.",
        "En c4 la dama está fuera de todas las líneas negras.",
      ),
    ],
    squares: ["e5", "d4", "b4", "a5"],
    explanation: t(
      "Redraw the map after every enemy move. A new piece on a line changes many squares.",
      "Vuelve a dibujar el mapa después de cada jugada rival. Una pieza nueva en una línea cambia muchas casillas.",
    ),
  },
  exercises: [
    {
      id: "visualization-attack-map/rook-map",
      stage: "guided",
      fen: "4k3/8/8/1p6/8/1R3p2/8/1N2K3 w - - 0 1",
      prompt: t(
        "Touch every square the rook attacks. Include the piece it defends.",
        "Toca todas las casillas que ataca la torre. Incluye la pieza que defiende.",
      ),
      idea: t(
        "Each line ends on the first unit, whatever its colour.",
        "Cada línea termina en la primera pieza o peón, sea del color que sea.",
      ),
      squares: ["b4", "b5", "b2", "b1", "a3", "c3", "d3", "e3", "f3"],
      rule: { type: "attacks", from: "b3" },
      explanation: t(
        "The rook defends the knight on b1 and attacks the pawns on b5 and f3. It does not see beyond them.",
        "La torre defiende el caballo de b1 y ataca los peones de b5 y f3. No ve más allá de ellos.",
      ),
    },
    {
      id: "visualization-attack-map/pawn-map",
      stage: "guided",
      fen: "4k3/8/8/3p4/8/8/8/4K3 b - - 0 1",
      prompt: t("Touch the squares this black pawn attacks.", "Toca las casillas que ataca este peón negro."),
      idea: t("Black pawns look towards the first rank.", "Los peones negros miran hacia la primera fila."),
      squares: ["c4", "e4"],
      rule: { type: "attacks", from: "d5" },
      explanation: t(
        "It attacks c4 and e4. It can move to d4 but does not attack it, so a white piece could stand there safely.",
        "Ataca c4 y e4. Puede avanzar a d4, pero no la ataca, así que una pieza blanca podría pararse ahí sin peligro.",
      ),
    },
    {
      id: "visualization-attack-map/bishop-map",
      stage: "independent",
      fen: "4k3/6p1/8/8/3B4/2P5/8/4K3 w - - 0 1",
      prompt: t(
        "Touch every square the bishop attacks or defends.",
        "Toca todas las casillas que ataca o defiende el alfil.",
      ),
      idea: t(
        "Go around in four directions. One of them is blocked at once by a friend.",
        "Recorre las cuatro direcciones. En una de ellas lo frena enseguida una pieza propia.",
      ),
      squares: ["e5", "f6", "g7", "c5", "b6", "a7", "c3", "e3", "f2", "g1"],
      rule: { type: "attacks", from: "d4" },
      explanation: t(
        "The bishop attacks g7 and defends the pawn on c3. The squares b2 and a1 stay hidden behind that pawn.",
        "El alfil ataca g7 y defiende el peón de c3. Las casillas b2 y a1 quedan tapadas por ese peón.",
      ),
    },
    {
      id: "visualization-attack-map/under-fire",
      stage: "independent",
      fen: "r3k3/ppp2ppp/2n5/8/1b1P4/2N2N2/PPP2PPP/R3K3 w - - 0 1",
      prompt: t(
        "Touch every white piece or pawn that Black attacks, even if it is defended.",
        "Toca cada pieza o peón blanco que las negras atacan, aunque esté defendido.",
      ),
      idea: t(
        "Only two black pieces are close enough. Draw the map of each one.",
        "Solo dos piezas negras están lo bastante cerca. Dibuja el mapa de cada una.",
      ),
      squares: ["d4", "c3"],
      rule: { type: "targets", by: "b" },
      explanation: t(
        "The knight on c6 attacks d4 and the bishop on b4 attacks c3. Both are defended: d4 by the knight on f3 and c3 by the pawn on b2.",
        "El caballo de c6 ataca d4 y el alfil de b4 ataca c3. Los dos están defendidos: d4 por el caballo de f3 y c3 por el peón de b2.",
      ),
    },
    {
      id: "visualization-attack-map/count-f7",
      stage: "independent",
      fen: "r1bqkb1r/pppp1ppp/2n2n2/4p3/2B1P3/5N2/PPPP1PPP/RNBQK2R w KQkq - 4 4",
      prompt: t(
        "Count for the square f7. How many white attackers and how many black defenders does it have?",
        "Cuenta en la casilla f7. ¿Cuántos atacantes blancos y cuántos defensores negros tiene?",
      ),
      idea: t(
        "Look along the diagonal from c4. Then check whether the black queen really sees f7.",
        "Mira la diagonal desde c4. Después comprueba si la dama negra ve de verdad f7.",
      ),
      options: [
        { id: "a", text: t("One attacker, one defender", "Un atacante, un defensor") },
        { id: "b", text: t("One attacker, two defenders", "Un atacante, dos defensores") },
        { id: "c", text: t("Two attackers, one defender", "Dos atacantes, un defensor") },
      ],
      correct: "a",
      explanation: t(
        "The bishop on c4 attacks f7 through d5 and e6. Only the king defends it: the queen on d8 has no line to f7. That is why this pawn is often the first target.",
        "El alfil de c4 ataca f7 por d5 y e6. Solo la defiende el rey: la dama de d8 no tiene línea hacia f7. Por eso este peón suele ser el primer objetivo.",
      ),
    },
    {
      id: "visualization-attack-map/all-targets",
      stage: "assessment",
      fen: "2r3k1/1b3ppp/p1n5/1p1q4/8/1B2N3/PP2QPPP/3R2K1 w - - 0 1",
      prompt: t(
        "Touch every black unit that White attacks.",
        "Toca cada pieza o peón negro que atacan las blancas.",
      ),
      idea: t(
        "Go piece by piece: bishop, knight, rook and queen.",
        "Ve pieza por pieza: alfil, caballo, torre y dama.",
      ),
      squares: ["d5", "b5"],
      rule: { type: "targets", by: "w" },
      explanation: t(
        "Three pieces attack the queen on d5: the bishop, the knight and the rook. The white queen reaches the pawn on b5 through d3 and c4.",
        "Tres piezas atacan la dama de d5: el alfil, el caballo y la torre. La dama blanca llega al peón de b5 por d3 y c4.",
      ),
    },
    {
      id: "visualization-attack-map/safe-centre",
      stage: "transfer",
      fen: "rnbqkb1r/pppppppp/5n2/4P3/8/8/PPPP1PPP/RNBQKBNR b KQkq - 0 2",
      prompt: t(
        "The pawn on e5 attacks the knight. Which knight move finds a safe square in the centre?",
        "El peón de e5 ataca el caballo. ¿Qué jugada de caballo encuentra una casilla central segura?",
      ),
      idea: t(
        "White has no piece out yet. Check each jump against the white pawns first.",
        "Las blancas todavía no sacaron piezas. Revisa cada salto, empezando por los peones blancos.",
      ),
      solutions: ["Nd5"],
      unique: false,
      explanation: t(
        "No white unit attacks d5 at this moment. On g4 the queen would take the knight, and on e4 the pawn could chase it with d3. On d5 only c4 can bother it, and then b6 is free.",
        "En este momento nada blanco ataca d5. En g4 la dama capturaría el caballo, y en e4 el peón podría echarlo con d3. En d5 solo c4 puede molestarlo, y entonces b6 está libre.",
      ),
    },
  ],
  summary: t(
    "Attack and defence are the same map. Draw it before you put a piece on a square.",
    "El ataque y la defensa son el mismo mapa. Dibújalo antes de poner una pieza en una casilla.",
  ),
};

const knightRoutes: Lesson = {
  id: "visualization-knight-routes",
  module: "visualization",
  title: t("Knight routes", "Rutas del caballo"),
  objectives: [
    t(
      "Find the way of a knight to a square two or three moves away.",
      "Encontrar el camino de un caballo a una casilla que está a dos o tres jugadas.",
    ),
    t("Choose the route that avoids attacked squares.", "Elegir la ruta que evita casillas atacadas."),
  ],
  prerequisites: ["visualization-square-colours", "visualization-attack-map"],
  concepts: ["board-vision"],
  difficulty: 2,
  minutes: 11,
  intro: [
    t(
      "Work backwards. Mark the squares from which a knight reaches the goal, then see which of them your knight can reach now.",
      "Trabaja hacia atrás. Marca las casillas desde las que un caballo llega a la meta y mira a cuáles puede ir tu caballo ahora.",
    ),
    t(
      "The colour helps. To a square of the same colour the knight needs an even number of moves. To the other colour it needs an odd number.",
      "El color ayuda. A una casilla del mismo color el caballo necesita un número par de jugadas. A una del otro color, un número impar.",
    ),
    t(
      "Close squares can be far for a knight. In the middle of the board, the next square on the same file takes three moves.",
      "Una casilla cercana puede quedar lejos para el caballo. En medio del tablero, la casilla de al lado en la misma columna cuesta tres jugadas.",
    ),
  ],
  examples: [
    {
      id: "visualization-knight-routes/example-1",
      fen: "4k3/8/8/8/8/8/8/1N2K3 w - - 0 1",
      prompt: t("The knight goes from b1 to g5. How?", "El caballo va de b1 a g5. ¿Cómo?"),
      line: ["Nd2", "Kd7", "Ne4", "Kc6", "Ng5"],
      notes: [
        t(
          "b1 is light and g5 is dark, so the number of moves is odd.",
          "b1 es clara y g5 es oscura, así que el número de jugadas es impar.",
        ),
        t("The black king moves without disturbing.", "El rey negro se mueve sin molestar."),
        t(
          "From e4 a knight reaches g5. This was the square to look for.",
          "Desde e4 un caballo llega a g5. Esta era la casilla que había que buscar.",
        ),
        t("The king moves again.", "El rey vuelve a moverse."),
        t("The goal, in three moves.", "La meta, en tres jugadas."),
      ],
      squares: ["b1", "d2", "e4", "g5"],
      explanation: t(
        "The square e4 touches both the goal and d2. Finding the middle square solves the route.",
        "La casilla e4 conecta la meta con d2. Encontrar la casilla intermedia resuelve la ruta.",
      ),
    },
  ],
  demonstration: {
    id: "visualization-knight-routes/demo",
    fen: "4k3/8/8/8/4N3/8/8/4K3 w - - 0 1",
    prompt: t(
      "Take the knight one square up, from e4 to e5. It needs three moves.",
      "Sube el caballo una casilla, de e4 a e5. Necesita tres jugadas.",
    ),
    line: ["Nd2", "Ke7", "Nf3", "Kd7", "Ne5+"],
    notes: [
      t(
        "e4 is light and e5 is dark, so the number of moves is odd. The route starts backwards.",
        "e4 es clara y e5 es oscura, así que el número de jugadas es impar. La ruta empieza hacia atrás.",
      ),
      t("The king waits.", "El rey espera."),
      t(
        "From f3 a knight reaches e5. This is the middle square.",
        "Desde f3 un caballo llega a e5. Esta es la casilla intermedia.",
      ),
      t("The king moves to d7.", "El rey va a d7."),
      t("The goal, and with check.", "La meta, y además con jaque."),
    ],
    explanation: t(
      "One square up cost three moves. A rook would do it in one, so choose the piece that fits the task.",
      "Subir una casilla costó tres jugadas. Una torre lo haría en una, así que elige la pieza adecuada para cada tarea.",
    ),
  },
  exercises: [
    {
      id: "visualization-knight-routes/middle-square",
      stage: "guided",
      fen: "4k3/8/8/8/8/8/PPP5/1N2K3 w - - 0 1",
      prompt: t(
        "The knight on b1 wants to reach d5 in two moves. Which square does it pass through?",
        "El caballo de b1 quiere llegar a d5 en dos jugadas. ¿Por qué casilla pasa?",
      ),
      idea: t(
        "Which of these squares is a knight's jump from both b1 and d5?",
        "¿Cuál de estas casillas está a un salto de caballo de b1 y también de d5?",
      ),
      options: [
        { id: "a", text: t("a3", "a3") },
        { id: "b", text: t("c3", "c3") },
        { id: "c", text: t("d2", "d2") },
      ],
      correct: "b",
      explanation: t(
        "From c3 the knight jumps to d5. From a3 it reaches b5 and c4, and from d2 it reaches c4 and e4, but not d5.",
        "Desde c3 el caballo salta a d5. Desde a3 llega a b5 y c4, y desde d2 llega a c4 y e4, pero no a d5.",
      ),
    },
    {
      id: "visualization-knight-routes/how-many",
      stage: "guided",
      fen: "6k1/8/8/8/8/2N5/8/6K1 w - - 0 1",
      prompt: t(
        "How many moves does the knight on c3 need to reach e7?",
        "¿Cuántas jugadas necesita el caballo de c3 para llegar a e7?",
      ),
      idea: t(
        "Both squares are dark, so the number is even.",
        "Las dos casillas son oscuras, así que el número es par.",
      ),
      options: [
        { id: "a", text: t("Two", "Dos") },
        { id: "b", text: t("Three", "Tres") },
        { id: "c", text: t("Four", "Cuatro") },
      ],
      correct: "a",
      explanation: t(
        "The route is c3, d5, e7. The square d5 is a jump away from both.",
        "La ruta es c3, d5, e7. La casilla d5 está a un salto de las dos.",
      ),
    },
    {
      id: "visualization-knight-routes/safe-route",
      stage: "independent",
      fen: "r4rk1/ppp2ppp/3p1n2/4p3/4P3/3P1N2/PPP2PPP/R4RK1 w - - 0 1",
      prompt: t(
        "The knight on f3 wants to reach f5 in two moves without being captured on the way. Which first move is right?",
        "El caballo de f3 quiere llegar a f5 en dos jugadas sin que lo capturen en el camino. ¿Cuál es la primera jugada correcta?",
      ),
      idea: t(
        "There are two middle squares. A black pawn attacks one of them.",
        "Hay dos casillas intermedias. Un peón negro ataca una de ellas.",
      ),
      solutions: ["Nh4"],
      unique: false,
      explanation: t(
        "The knight can pass through d4 or h4. The pawn on e5 attacks d4, so h4 is the safe way. From there it jumps to f5.",
        "El caballo puede pasar por d4 o por h4. El peón de e5 ataca d4, así que h4 es el camino seguro. Desde allí salta a f5.",
      ),
    },
    {
      id: "visualization-knight-routes/towards-fork",
      stage: "independent",
      fen: "r3k3/pp3ppp/8/8/3N4/8/PP3PPP/R3K3 w - - 0 1",
      prompt: t(
        "From c7 the knight would attack king and rook. Which safe move prepares that jump?",
        "Desde c7 el caballo atacaría al rey y a la torre. ¿Qué jugada segura prepara ese salto?",
      ),
      idea: t(
        "Two squares connect d4 with c7. Look at who controls each one.",
        "Dos casillas conectan d4 con c7. Mira quién controla cada una.",
      ),
      solutions: ["Nb5"],
      unique: false,
      explanation: t(
        "From b5 the knight threatens to jump to c7. The other way goes through e6, where the pawn on f7 would capture it. Black must now spend a move on defence.",
        "Desde b5 el caballo amenaza saltar a c7. El otro camino pasa por e6, donde lo capturaría el peón de f7. Las negras deben gastar ahora una jugada en defenderse.",
      ),
    },
    {
      id: "visualization-knight-routes/one-square-up",
      stage: "assessment",
      fen: "7k/8/8/8/8/2N5/8/7K w - - 0 1",
      prompt: t(
        "How many moves does the knight on c3 need to reach c4?",
        "¿Cuántas jugadas necesita el caballo de c3 para llegar a c4?",
      ),
      idea: t(
        "Compare the colours. That already rules out some answers.",
        "Compara los colores. Eso ya descarta algunas respuestas.",
      ),
      options: [
        { id: "a", text: t("Two", "Dos") },
        { id: "b", text: t("Three", "Tres") },
        { id: "c", text: t("Four", "Cuatro") },
      ],
      correct: "b",
      explanation: t(
        "c3 is dark and c4 is light, so the number is odd. One move is not enough, and three are: for example c3, a4, b2, c4.",
        "c3 es oscura y c4 es clara, así que el número es impar. Una jugada no alcanza y tres sí: por ejemplo c3, a4, b2, c4.",
      ),
    },
    {
      id: "visualization-knight-routes/spanish-tour",
      stage: "transfer",
      fen: "r1bq1rk1/2p1bppp/p1np1n2/1p2p3/4P3/1BPP1N1P/PP1N1PP1/R1BQR1K1 w - - 1 11",
      prompt: t(
        "In this Spanish game the knight on d2 wants to reach g3 in two moves. Which move starts the route?",
        "En esta partida española el caballo de d2 quiere llegar a g3 en dos jugadas. ¿Qué jugada inicia la ruta?",
      ),
      idea: t(
        "Your own pieces occupy some of the middle squares. Sometimes the way forward starts backwards.",
        "Tus propias piezas ocupan algunas casillas intermedias. A veces el camino hacia adelante empieza hacia atrás.",
      ),
      solutions: ["Nf1"],
      unique: false,
      explanation: t(
        "From f1 the knight goes to g3, near the black king. The rook left that square for e1 earlier. The pawn on e4 blocks the other route.",
        "Desde f1 el caballo va a g3, cerca del rey negro. La torre dejó antes esa casilla para ir a e1. El peón de e4 tapa la otra ruta.",
      ),
    },
  ],
  summary: t(
    "Start from the goal, find the middle square and check that nobody attacks it.",
    "Empieza por la meta, encuentra la casilla intermedia y comprueba que nadie la ataque.",
  ),
};

const openLines: Lesson = {
  id: "visualization-lines-that-open",
  module: "visualization",
  title: t("What one move changes", "Lo que cambia una jugada"),
  objectives: [
    t(
      "Imagine the lines that open when a piece leaves its square.",
      "Imaginar las líneas que se abren cuando una pieza deja su casilla.",
    ),
    t("Notice the lines that close where it arrives.", "Notar las líneas que se cierran donde llega."),
  ],
  prerequisites: ["visualization-attack-map"],
  concepts: ["board-vision", "visual-memory"],
  difficulty: 2,
  minutes: 11,
  intro: [
    t(
      "Every move does two things. It empties a square and it fills another one.",
      "Cada jugada hace dos cosas. Vacía una casilla y ocupa otra.",
    ),
    t(
      "On the empty square, ask which rook, bishop or queen can now see through it. It may be yours or your opponent's.",
      "En la casilla que queda vacía, pregúntate qué torre, alfil o dama puede ver ahora a través de ella. Puede ser tuya o del rival.",
    ),
    t(
      "On the new square, ask which line has just been cut.",
      "En la casilla nueva, pregúntate qué línea quedó cortada.",
    ),
  ],
  examples: [
    {
      id: "visualization-lines-that-open/example-1",
      fen: "r3k3/ppp2ppp/8/3n4/8/1P1B4/P1P2PPP/3RK3 w - - 0 1",
      prompt: t(
        "The bishop on d3 stands between the rook and the knight on d5.",
        "El alfil de d3 está entre la torre y el caballo de d5.",
      ),
      line: ["Bb5+", "c6"],
      notes: [
        t(
          "The bishop gives check from b5. The d-file is now open, and the rook attacks the knight.",
          "El alfil da jaque desde b5. La columna d queda abierta y la torre ataca el caballo.",
        ),
        t(
          "The pawn cuts the bishop's line and also defends d5.",
          "El peón corta la línea del alfil y además defiende d5.",
        ),
      ],
      squares: ["d3", "d1", "d5"],
      explanation: t(
        "The bishop attacked from its new square, and the rook attacked through the old one. One move, two attacks.",
        "El alfil atacó desde su casilla nueva y la torre atacó a través de la vieja. Una jugada, dos ataques.",
      ),
    },
  ],
  demonstration: {
    id: "visualization-lines-that-open/demo",
    fen: start,
    prompt: t(
      "After each move say which line opens and which one closes.",
      "Después de cada jugada di qué línea se abre y cuál se cierra.",
    ),
    line: ["e4", "e5", "Nf3", "d6", "Bc4"],
    notes: [
      t(
        "It opens a diagonal for the bishop on f1 and one for the queen.",
        "Abre una diagonal para el alfil de f1 y otra para la dama.",
      ),
      t("Black opens the same lines.", "Las negras abren las mismas líneas."),
      t(
        "The knight closes the queen's diagonal to h5.",
        "El caballo cierra la diagonal de la dama hacia h5.",
      ),
      t(
        "It opens the diagonal of the bishop on c8 and closes the one of the bishop on f8.",
        "Abre la diagonal del alfil de c8 y cierra la del alfil de f8.",
      ),
      t(
        "The bishop leaves f1, so king and rook can now see each other.",
        "El alfil deja f1, así que el rey y la torre ya se ven.",
      ),
    ],
    explanation: t(
      "Even quiet moves change the map. With practice you see it before moving.",
      "Hasta las jugadas tranquilas cambian el mapa. Con práctica lo ves antes de mover.",
    ),
  },
  exercises: [
    {
      id: "visualization-lines-that-open/closing-queen",
      stage: "guided",
      fen: "rnbqkbnr/pppp1ppp/8/4p3/4P3/8/PPPP1PPP/RNBQKBNR w KQkq - 0 2",
      prompt: t(
        "If White plays Nf3, which white piece loses part of its line?",
        "Si las blancas juegan Nf3, ¿qué pieza blanca pierde parte de su línea?",
      ),
      idea: t("Which diagonal passes through f3?", "¿Qué diagonal pasa por f3?"),
      options: [
        { id: "a", text: t("The queen on d1", "La dama de d1") },
        { id: "b", text: t("The bishop on f1", "El alfil de f1") },
        { id: "c", text: t("The bishop on c1", "El alfil de c1") },
      ],
      correct: "a",
      explanation: t(
        "The queen sees e2, f3, g4 and h5. A knight on f3 cuts that diagonal. The bishop on f1 looks the other way, towards a6.",
        "La dama ve e2, f3, g4 y h5. Un caballo en f3 corta esa diagonal. El alfil de f1 mira hacia el otro lado, hacia a6.",
      ),
    },
    {
      id: "visualization-lines-that-open/two-attacks",
      stage: "guided",
      fen: "r4rk1/ppp2ppp/5nb1/8/4P3/3B4/PPP2PPP/R4RK1 w - - 0 1",
      prompt: t(
        "Imagine White plays e5. Which black pieces are attacked then?",
        "Imagina que las blancas juegan e5. ¿Qué piezas negras quedan atacadas?",
      ),
      idea: t(
        "The pawn attacks from its new square. Then look through the square it left.",
        "El peón ataca desde su casilla nueva. Después mira a través de la que dejó.",
      ),
      options: [
        { id: "a", text: t("Only the knight on f6", "Solo el caballo de f6") },
        { id: "b", text: t("The knight on f6 and the bishop on g6", "El caballo de f6 y el alfil de g6") },
        { id: "c", text: t("Only the bishop on g6", "Solo el alfil de g6") },
      ],
      correct: "b",
      explanation: t(
        "From e5 the pawn attacks f6. With e4 empty, the bishop on d3 sees e4, f5 and g6. The bishop on g6 is defended, but the knight must run.",
        "Desde e5 el peón ataca f6. Con e4 vacía, el alfil de d3 ve e4, f5 y g6. El alfil de g6 está defendido, pero el caballo debe huir.",
      ),
    },
    {
      id: "visualization-lines-that-open/hidden-rook",
      stage: "independent",
      fen: "3rr1k1/ppq2ppp/2pb1p2/2P5/8/2PQBN1P/PP3PP1/R3R1K1 b - - 0 17",
      prompt: t(
        "White attacks the bishop on d6. How does Black win the queen?",
        "Las blancas atacan el alfil de d6. ¿Cómo ganan la dama las negras?",
      ),
      idea: t(
        "What does the rook on d8 see if the bishop leaves? Make the bishop leave with a check.",
        "¿Qué ve la torre de d8 si el alfil se va? Haz que se vaya con jaque.",
      ),
      solutions: ["Bh2+"],
      line: ["Bh2+", "Nxh2", "Rxd3"],
      source: "lichess:Rtj33",
      explanation: t(
        "The bishop checks from h2 and opens the d-file. White must answer the check, and then the rook takes the queen on d3.",
        "El alfil da jaque desde h2 y abre la columna d. Las blancas deben responder al jaque, y entonces la torre captura la dama de d3.",
      ),
    },
    {
      id: "visualization-lines-that-open/danger-behind",
      stage: "independent",
      fen: "3r2k1/5ppp/8/8/8/3B4/3Q1PPP/6K1 w - - 0 1",
      prompt: t(
        "White thinks about Be4. What happens then?",
        "Las blancas piensan en Be4. ¿Qué pasa entonces?",
      ),
      idea: t(
        "The bishop is closing a file. Who is waiting at each end?",
        "El alfil está tapando una columna. ¿Quién espera en cada extremo?",
      ),
      options: [
        { id: "a", text: t("Nothing special happens", "No pasa nada especial") },
        { id: "b", text: t("White wins the rook at once", "Las blancas ganan la torre de inmediato") },
        { id: "c", text: t("Black takes the queen on d2", "Las negras capturan la dama de d2") },
      ],
      correct: "c",
      explanation: t(
        "With d3 empty, queen and rook attack each other. It is Black's turn, so the rook takes first. A line that opens belongs to the side that moves next.",
        "Con d3 vacía, la dama y la torre se atacan. Les toca a las negras, así que la torre captura primero. Una línea que se abre es de quien mueve después.",
      ),
    },
    {
      id: "visualization-lines-that-open/which-bishop-opens",
      stage: "assessment",
      fen: "rnbqkbnr/pppp1ppp/4p3/8/3PP3/8/PPP2PPP/RNBQKBNR b KQkq - 0 2",
      prompt: t(
        "Black has the moves …d5 and …d6. After …d6, how are the two black bishops?",
        "Las negras pueden jugar …d5 o …d6. Tras …d6, ¿cómo quedan los dos alfiles negros?",
      ),
      idea: t(
        "Follow both diagonals and stop at the first pawn.",
        "Sigue las dos diagonales y detente en el primer peón.",
      ),
      options: [
        { id: "a", text: t("The bishop on f8 can go only to e7", "El alfil de f8 solo puede ir a e7") },
        { id: "b", text: t("The bishop on f8 can go to c5", "El alfil de f8 puede ir a c5") },
        { id: "c", text: t("The bishop on c8 can go to g4", "El alfil de c8 puede ir a g4") },
      ],
      correct: "a",
      explanation: t(
        "The pawn on d6 cuts the diagonal from f8 after e7. The pawn on e6 cuts the diagonal from c8 after d7, so g4 is out of reach too.",
        "El peón de d6 corta la diagonal de f8 después de e7. El peón de e6 corta la diagonal de c8 después de d7, así que tampoco se llega a g4.",
      ),
    },
    {
      id: "visualization-lines-that-open/pawn-steps-aside",
      stage: "transfer",
      fen: "r5r1/pppbqpbk/4p2P/3pB2Q/3P4/4P3/PPPN1P2/R3K3 w Q - 0 19",
      prompt: t("White mates in one. Which move does it?", "Las blancas dan mate en una. ¿Qué jugada es?"),
      idea: t(
        "Your own pawn stands between the queen and the king.",
        "Tu propio peón está entre la dama y el rey.",
      ),
      solutions: ["hxg7#"],
      source: "lichess:TcrAK",
      explanation: t(
        "The pawn captures on g7 and opens the h-file for the queen. The pawn also covers h8, and the bishop on e5 protects it, so the king cannot take it.",
        "El peón captura en g7 y abre la columna h para la dama. El peón también cubre h8, y el alfil de e5 lo protege, así que el rey no puede capturarlo.",
      ),
    },
  ],
  summary: t(
    "Look at the square that empties and at the square that fills. Lines change in both.",
    "Mira la casilla que se vacía y la que se ocupa. Las líneas cambian en las dos.",
  ),
};

export const boardVisionLessons = [colours, attackMap, knightRoutes, openLines];
