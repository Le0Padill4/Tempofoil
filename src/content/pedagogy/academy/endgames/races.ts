import { text as t } from "../../../../domain/pedagogy/contracts.ts";
import type { Lesson } from "../../../../domain/pedagogy/curriculum.ts";

export const ruleOfSquare: Lesson = {
  id: "endgames-rule-of-the-square",
  module: "endgames",
  title: t("The rule of the square", "La regla del cuadrado"),
  objectives: [
    t(
      "Decide at a glance if a king catches a passed pawn.",
      "Decidir de un vistazo si un rey alcanza a un peón pasado.",
    ),
    t(
      "Correct the count for the double step and for obstacles.",
      "Corregir la cuenta por el paso doble y por los obstáculos.",
    ),
  ],
  prerequisites: ["endgames-king-and-pawn"],
  concepts: ["rule-of-the-square", "passed-pawns"],
  difficulty: 2,
  minutes: 13,
  intro: [
    t(
      "A passed pawn has no enemy pawn that can stop it. When it runs alone, the enemy king must catch it.",
      "Un peón pasado no tiene peones rivales que puedan frenarlo. Cuando corre solo, el rey rival tiene que alcanzarlo.",
    ),
    t(
      "Draw a square from the pawn to its last rank, with the same width towards the enemy king. If the king can step into the square on his turn, he catches the pawn. A pawn on a4 has the square a4, e4, e8, a8.",
      "Dibuja un cuadrado desde el peón hasta su última fila, con el mismo ancho hacia el rey rival. Si el rey puede entrar en el cuadrado cuando le toca, alcanza al peón. Un peón en a4 tiene el cuadrado a4, e4, e8, a8.",
    ),
    t(
      "Two corrections. A pawn on its starting square can jump two squares, so count it one rank further. And if something blocks the king's diagonal, being inside the square may not be enough.",
      "Dos correcciones. Un peón en su casilla inicial puede saltar dos casillas, así que cuéntalo una fila más adelante. Y si algo tapa la diagonal del rey, estar dentro del cuadrado puede no bastar.",
    ),
    t(
      "The rule also assumes that the other king cannot help. If he is near the pawn, count again.",
      "La regla supone además que el otro rey no puede ayudar. Si está cerca del peón, vuelve a contar.",
    ),
  ],
  examples: [
    {
      id: "endgames-rule-of-the-square/outside",
      fen: "8/8/8/8/P4k2/8/8/7K w - - 0 1",
      prompt: t(
        "The square of the pawn is a4, e4, e8, a8. The black king on f4 is outside, and White moves.",
        "El cuadrado del peón es a4, e4, e8, a8. El rey negro de f4 está fuera y mueven las blancas.",
      ),
      line: ["a5", "Ke5", "a6", "Kd6", "a7", "Kc7", "a8=Q"],
      notes: [
        t("The new square is a5, d5, d8, a8.", "El nuevo cuadrado es a5, d5, d8, a8."),
        t("Still one file outside.", "Sigue una columna fuera."),
        t("The square shrinks again.", "El cuadrado vuelve a encogerse."),
        t("Outside again.", "Otra vez fuera."),
        t("One step left.", "Falta un paso."),
        t("The king touches b7 and b8, but not a8.", "El rey alcanza b7 y b8, pero no a8."),
        t("One move too late for Black.", "Las negras llegaron una jugada tarde."),
      ],
      squares: ["a4", "e4", "e8", "a8"],
      explanation: t(
        "A king that starts outside the square stays outside while the pawn runs.",
        "Un rey que empieza fuera del cuadrado sigue fuera mientras el peón corre.",
      ),
    },
    {
      id: "endgames-rule-of-the-square/double-step",
      fen: "8/8/8/8/8/6k1/P7/7K w - - 0 1",
      prompt: t(
        "The pawn is still on a2, so count it as if it stood on a3: a3, f3, f8, a8.",
        "El peón sigue en a2, así que cuéntalo como si estuviera en a3: a3, f3, f8, a8.",
      ),
      line: ["a4", "Kf4", "a5", "Ke5", "a6", "Kd6", "a7"],
      notes: [
        t("The double step leaves the king outside.", "El paso doble deja al rey fuera."),
        t("Black runs along the diagonal.", "Las negras corren por la diagonal."),
        t("The pawn keeps its lead.", "El peón mantiene la ventaja."),
        t("Not inside yet.", "Todavía no está dentro."),
        t("The pawn runs on.", "El peón sigue corriendo."),
        t("One file short.", "Le falta una columna."),
        t("The next move promotes.", "La próxima jugada corona."),
      ],
      squares: ["a3", "f3", "f8", "a8"],
      explanation: t(
        "With the king on f3 instead of g3, Black would be inside and would draw.",
        "Con el rey en f3 en lugar de g3, las negras estarían dentro y harían tablas.",
      ),
    },
  ],
  demonstration: {
    id: "endgames-rule-of-the-square/demo",
    fen: "8/8/8/8/P4k2/8/8/7K b - - 0 1",
    prompt: t(
      "The first position again, but now Black moves. Step into the square and catch the pawn.",
      "La primera posición otra vez, pero ahora mueven las negras. Entra en el cuadrado y alcanza el peón.",
    ),
    line: ["Ke5", "a5", "Kd6", "a6", "Kc7", "a7", "Kb7"],
    notes: [
      t("The king enters the square.", "El rey entra en el cuadrado."),
      t("The pawn makes the square smaller.", "El peón achica el cuadrado."),
      t("Inside again.", "Otra vez dentro."),
      t("The pawn runs.", "El peón corre."),
      t("Still inside.", "Sigue dentro."),
      t("One step from the end.", "A un paso del final."),
      t(
        "The pawn is caught: if it promotes, the king takes it.",
        "El peón está atrapado: si corona, el rey lo captura.",
      ),
    ],
    explanation: t(
      "One tempo changed the result. Always check whose turn it is.",
      "Un tiempo cambió el resultado. Comprueba siempre a quién le toca.",
    ),
  },
  exercises: [
    {
      id: "endgames-rule-of-the-square/run",
      stage: "guided",
      fen: "k7/8/8/2K4p/8/8/8/8 b - - 0 1",
      prompt: t(
        "You play Black. Is the white king inside the square of the h5 pawn? Choose your move.",
        "Juegas con negras. ¿Está el rey blanco dentro del cuadrado del peón de h5? Elige tu jugada.",
      ),
      idea: t(
        "Count the files from the h-file towards the king. Do not give him a free move.",
        "Cuenta las columnas desde la h hacia el rey. No le regales un tiempo.",
      ),
      explanation: t(
        "The square is h5, d5, d1, h1 and the king on c5 is outside. After the pawn moves it is h4, e4, e1, h1, and he is still outside. A king move would let him in.",
        "El cuadrado es h5, d5, d1, h1, y el rey de c5 está fuera. Cuando avanza el peón, es h4, e4, e1, h1, y sigue fuera. Una jugada de rey le permitiría entrar.",
      ),
      solutions: ["h4"],
    },
    {
      id: "endgames-rule-of-the-square/enter",
      stage: "independent",
      fen: "8/8/8/8/1P4k1/8/8/7K b - - 0 1",
      prompt: t(
        "White has a pawn on b4. How does Black get into its square?",
        "Las blancas tienen un peón en b4. ¿Cómo entran las negras en su cuadrado?",
      ),
      idea: t(
        "The square has five files here, starting from the b-file.",
        "Aquí el cuadrado abarca cinco columnas, contando desde la b.",
      ),
      explanation: t(
        "The square is b4, f4, f8, b8. The king enters it on f5 or f4 and catches the pawn. Every other move stays outside.",
        "El cuadrado es b4, f4, f8, b8. El rey entra por f5 o f4 y alcanza al peón. Cualquier otra jugada lo deja fuera.",
      ),
      solutions: ["Kf5", "Kf4"],
    },
    {
      id: "endgames-rule-of-the-square/home-pawn",
      stage: "independent",
      fen: "7k/p7/8/8/6K1/8/8/8 w - - 0 1",
      prompt: t(
        "The black pawn has not moved yet. Which king move holds the draw?",
        "El peón negro todavía no se ha movido. ¿Qué jugada de rey mantiene las tablas?",
      ),
      idea: t(
        "Correct the square for the double step before you count.",
        "Corrige el cuadrado por el paso doble antes de contar.",
      ),
      explanation: t(
        "Counted from a6, the square reaches the f-file and goes down to a1 and f1. White must enter it now, on f5, f4 or f3.",
        "Contado desde a6, el cuadrado llega a la columna f y baja hasta a1 y f1. Las blancas deben entrar ahora, por f5, f4 o f3.",
      ),
      solutions: ["Kf5", "Kf4", "Kf3"],
    },
    {
      id: "endgames-rule-of-the-square/obstacle",
      stage: "independent",
      fen: "8/8/2p5/P2k4/8/8/8/7K w - - 0 1",
      prompt: t(
        "The black king seems close enough to the a-pawn. Which move wins anyway?",
        "El rey negro parece bastante cerca del peón a. ¿Qué jugada gana de todas formas?",
      ),
      idea: t(
        "Follow the king's shortest path square by square. Is it free?",
        "Sigue casilla a casilla el camino más corto del rey. ¿Está libre?",
      ),
      explanation: t(
        "The king needs c6 to enter the new square, but his own pawn stands there. After Kd6 the pawn goes to a7 and Black arrives late.",
        "El rey necesita c6 para entrar en el nuevo cuadrado, pero ahí está su propio peón. Después de Kd6, el peón llega a a7 y las negras llegan tarde.",
      ),
      solutions: ["a6"],
    },
    {
      id: "endgames-rule-of-the-square/verdict",
      stage: "assessment",
      fen: "7k/p7/6K1/8/8/8/8/8 b - - 0 1",
      prompt: t(
        "Black to move. What is the result with correct play?",
        "Juegan negras. ¿Cuál es el resultado con juego correcto?",
      ),
      idea: t(
        "Where can the pawn be after one move? Draw the square from there.",
        "¿Dónde puede estar el peón después de una jugada? Dibuja el cuadrado desde ahí.",
      ),
      explanation: t(
        "The pawn jumps to a5. Its square is a5, e5, e1, a1, and the king on g6 needs two steps to reach the e-file. He is one move late.",
        "El peón salta a a5. Su cuadrado es a5, e5, e1, a1, y el rey de g6 necesita dos pasos para llegar a la columna e. Llega una jugada tarde.",
      ),
      options: [
        { id: "draw", text: t("Draw: the king catches the pawn.", "Tablas: el rey alcanza al peón.") },
        { id: "black", text: t("Black wins: the pawn promotes.", "Ganan las negras: el peón corona.") },
      ],
      correct: "black",
      rule: { type: "verdict", expect: "black-wins" },
    },
    {
      id: "endgames-rule-of-the-square/two-goals",
      stage: "transfer",
      fen: "7K/8/k1P5/7p/8/8/8/8 w - - 0 1",
      prompt: t(
        "In this famous study by Réti, White's king is two tempi too late to enter the square and the white pawn is about to fall. How does White save the game?",
        "En este famoso estudio de Réti, el rey blanco llega dos tiempos tarde al cuadrado y su propio peón está por caer. ¿Cómo se salvan las blancas?",
      ),
      idea: t(
        "One move can serve two purposes. The king walks a diagonal as fast as a straight line.",
        "Una jugada puede servir para dos cosas. El rey avanza en diagonal tan rápido como en línea recta.",
      ),
      explanation: t(
        "The king goes down the long diagonal, towards the h-pawn and towards his own c-pawn at once. Black cannot stop both. When Black promotes, White's pawn is on c7 and ready to promote too.",
        "El rey baja por la gran diagonal y se acerca a la vez al peón h y a su propio peón c. Las negras no pueden impedir las dos cosas. Cuando coronan, el peón blanco está en c7 y también listo para coronar.",
      ),
      solutions: ["Kg7"],
      line: ["Kg7", "h4", "Kf6", "Kb6", "Ke5", "h3", "Kd6", "h2", "c7"],
    },
  ],
  summary: t(
    "Draw the square, check who moves, correct for the double step, and look for obstacles.",
    "Dibuja el cuadrado, mira a quién le toca, corrige el paso doble y busca obstáculos.",
  ),
};

export const pawnRaces: Lesson = {
  id: "endgames-pawn-races",
  module: "endgames",
  title: t("Pawn races", "Carreras de peones"),
  objectives: [
    t(
      "Count both races and compare who promotes first.",
      "Contar las dos carreras y comparar quién corona primero.",
    ),
    t(
      "See checks and skewers right after promotion.",
      "Ver los jaques y las enfiladas justo después de coronar.",
    ),
    t(
      "Know when a queen beats a pawn on the seventh rank.",
      "Saber cuándo una dama vence a un peón en séptima.",
    ),
  ],
  prerequisites: ["endgames-rule-of-the-square", "endgames-queen-mate"],
  concepts: ["pawn-races", "skewer", "rule-of-the-square"],
  difficulty: 3,
  minutes: 16,
  intro: [
    t(
      "When both sides run, count the moves each pawn needs. Promoting first helps, but the position after both promotions decides.",
      "Cuando los dos bandos corren, cuenta las jugadas que necesita cada peón. Coronar primero ayuda, pero decide la posición después de las dos coronaciones.",
    ),
    t(
      "Ask three questions. Does my new queen give check? Does she control the enemy promotion square? Can she skewer, that is, attack the king and win the queen behind him?",
      "Hazte tres preguntas. ¿Mi nueva dama da jaque? ¿Controla la casilla de coronación rival? ¿Puede enfilar, es decir, atacar al rey y ganar la dama que está detrás?",
    ),
    t(
      "Sometimes you get a queen and the opponent has a pawn one step from promotion, protected by his king. The queen usually wins against a center or knight pawn. Against a rook or bishop pawn it is a draw if your king is far away, because the defender has a stalemate trick.",
      "A veces consigues una dama y al rival le queda un peón a un paso de coronar, protegido por su rey. La dama normalmente gana contra un peón central o de caballo. Contra un peón de torre o de alfil son tablas si tu rey está lejos, porque el defensor tiene un recurso de ahogado.",
    ),
  ],
  examples: [
    {
      id: "endgames-pawn-races/one-move-faster",
      fen: "8/8/8/P6p/8/8/1K6/7k w - - 0 1",
      prompt: t(
        "White needs three moves to promote and Black needs four.",
        "Las blancas necesitan tres jugadas para coronar y las negras cuatro.",
      ),
      line: ["a6", "h4", "a7", "h3", "a8=Q+"],
      notes: [
        t("Two moves to go.", "Faltan dos jugadas."),
        t("Three to go for Black.", "A las negras les faltan tres."),
        t("One to go.", "Falta una."),
        t("Two to go.", "Faltan dos."),
        t(
          "The queen arrives with check on the long diagonal.",
          "La dama llega con jaque por la gran diagonal.",
        ),
      ],
      squares: ["a8", "h1"],
      explanation: t(
        "White is faster and has a check too. The h-pawn will not promote.",
        "Las blancas son más rápidas y además dan jaque. El peón h no coronará.",
      ),
    },
    {
      id: "endgames-pawn-races/queen-against-center-pawn",
      fen: "8/8/8/5K2/8/8/3pk3/Q7 w - - 0 1",
      prompt: t(
        "A queen against a d-pawn. The plan: force the black king in front of the pawn.",
        "Dama contra un peón d. El plan: obligar al rey negro a ponerse delante del peón.",
      ),
      line: ["Qe5+", "Kf2", "Qd4+", "Ke2", "Qe4+", "Kf2", "Qd3", "Ke1", "Qe3+", "Kd1"],
      notes: [
        t("Come closer with checks.", "Acércate con jaques."),
        t("The king stays near the pawn.", "El rey se queda cerca del peón."),
        t("The queen attacks the king and the pawn.", "La dama ataca al rey y al peón."),
        t("He protects the pawn.", "El rey protege el peón."),
        t("Closer again.", "Más cerca otra vez."),
        t("He steps out.", "El rey se aparta."),
        t("The queen controls d1 and attacks the pawn.", "La dama controla d1 y ataca el peón."),
        t("Only this keeps the pawn alive.", "Así mantiene vivo el peón."),
        t("The key check.", "El jaque decisivo."),
        t(
          "The king blocks his own pawn. White has time for a king move.",
          "El rey tapa a su propio peón. Las blancas tienen tiempo para acercar su rey.",
        ),
      ],
      squares: ["d1", "d2"],
      explanation: t(
        "Each time the king blocks the pawn, White's king takes one step closer. In the end king and queen win the pawn.",
        "Cada vez que el rey tapa el peón, el rey blanco da un paso más. Al final, el rey y la dama ganan el peón.",
      ),
    },
  ],
  demonstration: {
    id: "endgames-pawn-races/demo",
    fen: "8/8/1P6/8/8/4k1p1/K7/8 w - - 0 1",
    prompt: t(
      "Both pawns need two moves. White moves first. Look at the board after both promotions.",
      "Los dos peones necesitan dos jugadas. Empiezan las blancas. Mira el tablero después de las dos coronaciones.",
    ),
    line: ["b7", "g2", "b8=Q", "g1=Q", "Qb6+"],
    notes: [
      t("Run.", "Corre."),
      t("Black runs too.", "Las negras también corren."),
      t("The first queen.", "La primera dama."),
      t("The second queen. Material is equal.", "La segunda dama. El material está igualado."),
      t(
        "A skewer: the king on e3 must move and the queen on g1 falls.",
        "Una enfilada: el rey de e3 debe moverse y cae la dama de g1.",
      ),
    ],
    explanation: t(
      "Promoting first gave White the first check. That check won the queen.",
      "Coronar primero les dio a las blancas el primer jaque. Ese jaque ganó la dama.",
    ),
  },
  exercises: [
    {
      id: "endgames-pawn-races/with-check",
      stage: "guided",
      fen: "8/P7/8/8/8/5k2/6p1/2K5 w - - 0 1",
      prompt: t(
        "Both sides are one step from promotion. What wins for White?",
        "Los dos bandos están a un paso de coronar. ¿Qué gana para las blancas?",
      ),
      idea: t(
        "Look at the diagonal your new queen would control.",
        "Mira la diagonal que controlaría tu nueva dama.",
      ),
      explanation: t(
        "The new queen checks the king on f3 along the diagonal, so Black has no time to promote. After any other move Black promotes too and the win is gone.",
        "La nueva dama da jaque al rey de f3 por la diagonal, así que las negras no tienen tiempo de coronar. Con cualquier otra jugada, las negras también coronan y la victoria se escapa.",
      ),
      solutions: ["a8=Q+"],
    },
    {
      id: "endgames-pawn-races/count-black",
      stage: "independent",
      fen: "8/1p6/8/8/5P1K/2k5/8/8 b - - 0 1",
      prompt: t(
        "You play Black and must not lose the race. Which move keeps the balance?",
        "Juegas con negras y no puedes perder la carrera. ¿Qué jugada mantiene el equilibrio?",
      ),
      idea: t(
        "White needs four moves. How many do you need if you use every right your pawn has?",
        "Las blancas necesitan cuatro jugadas. ¿Cuántas necesitas tú si aprovechas todos los derechos de tu peón?",
      ),
      explanation: t(
        "With the double step Black needs five moves and White four. Black starts, so Black promotes right after White and the game is drawn. A single step loses a tempo and the game.",
        "Con el paso doble las negras necesitan cinco jugadas y las blancas cuatro. Como empiezan las negras, coronan justo después de las blancas y son tablas. Un paso simple pierde un tiempo y la partida.",
      ),
      solutions: ["b5"],
    },
    {
      id: "endgames-pawn-races/bishop-pawn",
      stage: "independent",
      fen: "Q7/8/8/5K2/8/8/2p5/1k6 w - - 0 1",
      prompt: t(
        "White promoted first, but Black's c-pawn is one step away. What is the result?",
        "Las blancas coronaron primero, pero el peón c negro está a un paso. ¿Cuál es el resultado?",
      ),
      idea: t(
        "Which kind of pawn is it, and how far is the white king?",
        "¿Qué tipo de peón es y qué tan lejos está el rey blanco?",
      ),
      explanation: t(
        "It is a bishop pawn and the white king is far. If the queen checks from b3, Black plays Ka1, and taking the pawn on c2 is stalemate. White cannot make progress.",
        "Es un peón de alfil y el rey blanco está lejos. Si la dama da jaque desde b3, las negras juegan Ka1, y capturar el peón de c2 es ahogado. Las blancas no pueden progresar.",
      ),
      options: [
        { id: "white", text: t("White wins with checks.", "Ganan las blancas a base de jaques.") },
        { id: "draw", text: t("It is a draw.", "Son tablas.") },
      ],
      correct: "draw",
      rule: { type: "verdict", expect: "draw" },
    },
    {
      id: "endgames-pawn-races/use-the-block",
      stage: "independent",
      fen: "8/p7/8/8/2P5/8/k6K/8 w - - 0 1",
      prompt: t(
        "White's king can also move, but only one plan wins. What do you play?",
        "El rey blanco también puede mover, pero solo gana un plan. ¿Qué juegas?",
      ),
      idea: t(
        "Count both pawns. Do you have a single tempo to give away?",
        "Cuenta los dos peones. ¿Te sobra algún tiempo para regalar?",
      ),
      explanation: t(
        "White needs four moves and Black five, and Black's king on a2 is in the pawn's way. A king move gives that lead away.",
        "Las blancas necesitan cuatro jugadas y las negras cinco, y además su rey de a2 estorba al peón. Si las blancas mueven el rey, pierden esa ventaja.",
      ),
      solutions: ["c5"],
    },
    {
      id: "endgames-pawn-races/patience",
      stage: "assessment",
      fen: "8/1P6/8/3k4/8/8/6p1/4K3 w - - 0 1",
      prompt: t(
        "White can promote at once, but is that the winning move?",
        "Las blancas pueden coronar enseguida, pero ¿es esa la jugada que gana?",
      ),
      idea: t(
        "What does Black do right after your promotion? Compare how fast each king reaches the enemy pawn.",
        "¿Qué hacen las negras justo después de que coronas? Compara qué rey llega antes al peón rival.",
      ),
      explanation: t(
        "The king first stops the g-pawn, and the black king on d5 cannot reach b8 in time. If White promotes at once, Black promotes with check and the win is gone.",
        "Primero el rey frena el peón g, y el rey negro de d5 no llega a tiempo a b8. Si las blancas coronan enseguida, las negras coronan con jaque y la victoria se escapa.",
      ),
      solutions: ["Kf2"],
    },
    {
      id: "endgames-pawn-races/near-king",
      stage: "transfer",
      fen: "8/8/8/8/4K3/8/pk6/6Q1 w - - 0 1",
      prompt: t(
        "Queen against a rook pawn on the seventh, White to move. Is it a draw here too?",
        "Dama contra un peón de torre en séptima, mueven las blancas. ¿Aquí también son tablas?",
      ),
      idea: t(
        "The rule about rook pawns had a condition. Check it.",
        "La regla de los peones de torre tenía una condición. Compruébala.",
      ),
      explanation: t(
        "White wins, because the king on e4 is close. Kd3 is one winning move: even if Black gets a second queen, White's king and queen attack together and are stronger.",
        "Ganan las blancas, porque el rey de e4 está cerca. Kd3 es una de las jugadas ganadoras: aunque las negras consigan otra dama, el rey y la dama blancos atacan juntos y son más fuertes.",
      ),
      options: [
        {
          id: "draw",
          text: t(
            "Draw: a rook pawn always saves the defender.",
            "Tablas: un peón de torre siempre salva al defensor.",
          ),
        },
        { id: "white", text: t("White wins.", "Ganan las blancas.") },
      ],
      correct: "white",
      rule: { type: "verdict", expect: "white-wins" },
    },
  ],
  summary: t(
    "Count both sides, then look at the board after both promotions: check, control, skewer.",
    "Cuenta los dos bandos y luego mira el tablero después de las dos coronaciones: jaque, control, enfilada.",
  ),
};

export const passedPawns: Lesson = {
  id: "endgames-passed-pawns",
  module: "endgames",
  title: t("Passed pawns", "Peones pasados"),
  objectives: [
    t(
      "Create a passed pawn with an exchange or a sacrifice.",
      "Crear un peón pasado con un cambio o un sacrificio.",
    ),
    t(
      "Use a distant passed pawn to pull the enemy king away.",
      "Usar un peón pasado lejano para alejar al rey rival.",
    ),
    t("Block an enemy passed pawn in time.", "Bloquear a tiempo un peón pasado rival."),
  ],
  prerequisites: ["endgames-rule-of-the-square"],
  concepts: ["passed-pawns", "connected-passed-pawns", "pawn-majorities"],
  difficulty: 3,
  minutes: 17,
  intro: [
    t(
      "A passed pawn ties down an enemy piece, usually the king. The further it is from the other pawns, the more it disturbs.",
      "Un peón pasado ata a una pieza rival, casi siempre al rey. Cuanto más lejos está de los demás peones, más molesta.",
    ),
    t(
      "An outside passed pawn is one far away from the rest. You can give it up: while the enemy king takes it, your king eats on the other side.",
      "Un peón pasado alejado es uno que está lejos del resto. Puedes entregarlo: mientras el rey rival lo captura, tu rey come en el otro lado.",
    ),
    t(
      "When pawns face each other and the enemy king is far, a breakthrough can create a passed pawn: you sacrifice one or two so that another gets through.",
      "Cuando los peones están enfrentados y el rey rival está lejos, una ruptura puede crear un peón pasado: sacrificas uno o dos para que otro logre pasar.",
    ),
    t(
      "Two passed pawns can protect each other. Connected pawns support each other side by side, and separated ones make the king guard two sides.",
      "Dos peones pasados pueden protegerse. Los unidos se apoyan uno al lado del otro y los separados obligan al rey a atender dos lados.",
    ),
  ],
  examples: [
    {
      id: "endgames-passed-pawns/breakthrough",
      fen: "8/ppp5/8/PPP5/5k2/8/8/7K w - - 0 1",
      prompt: t(
        "Three pawns against three, and the black king is near. White has only one winning move.",
        "Tres peones contra tres y el rey negro está cerca. Las blancas tienen una sola jugada ganadora.",
      ),
      line: ["b6", "axb6", "c6", "bxc6", "a6"],
      notes: [
        t(
          "The middle pawn attacks a7 and c7. Black must take it.",
          "El peón del medio ataca a7 y c7. Las negras deben capturarlo.",
        ),
        t(
          "If Black takes with the c-pawn, White plays a6 instead.",
          "Si las negras capturan con el peón c, las blancas juegan a6.",
        ),
        t("The second sacrifice removes the b-pawn.", "El segundo sacrificio quita de en medio el peón b."),
        t("Black has no better choice.", "Las negras no tienen nada mejor."),
        t(
          "The a-pawn is passed, and the king on f4 is outside its square.",
          "El peón a está pasado y el rey de f4 está fuera de su cuadrado.",
        ),
      ],
      squares: ["a6", "b6", "c6"],
      explanation: t(
        "Two pawns bought a free road for the third. If White waits one move, the black king arrives and wins the pawns.",
        "Dos peones le compraron el camino libre al tercero. Si las blancas esperan una jugada, el rey negro llega y gana los peones.",
      ),
    },
    {
      id: "endgames-passed-pawns/separated-pair",
      fen: "8/8/2P1P3/3k4/8/8/8/6K1 w - - 0 1",
      prompt: t(
        "Two pawns on the sixth rank with one file between them.",
        "Dos peones en la sexta fila con una columna en medio.",
      ),
      line: ["c7", "Kd6", "c8=Q"],
      notes: [
        t("One pawn runs.", "Uno de los peones corre."),
        t("The king can come closer, but he cannot reach c8.", "El rey puede acercarse, pero no llega a c8."),
        t("The first one promotes.", "El primero corona."),
      ],
      squares: ["c6", "e6"],
      explanation: t(
        "On the sixth rank the pair wins if White moves. If Black moves, he takes one pawn and still catches the other.",
        "En la sexta fila la pareja gana si mueven las blancas. Si mueven las negras, capturan un peón y todavía alcanzan al otro.",
      ),
    },
  ],
  demonstration: {
    id: "endgames-passed-pawns/demo",
    fen: "8/8/1p1k4/1P6/3K3P/8/8/8 w - - 0 1",
    prompt: t(
      "Your h-pawn is an outside passed pawn. Use it as bait and win the pawn on b6.",
      "Tu peón h es un peón pasado alejado. Úsalo como cebo y gana el peón de b6.",
    ),
    line: ["h5", "Ke6", "Ke4", "Kf6", "Kd5", "Kg5", "Kc6", "Kxh5", "Kxb6"],
    notes: [
      t("The pawn runs and the black king must follow.", "El peón corre y el rey negro tiene que seguirlo."),
      t("He goes to the kingside.", "Va hacia el flanco de rey."),
      t("White stays close to the center.", "Las blancas se quedan cerca del centro."),
      t("Black goes for the h-pawn.", "Las negras van por el peón h."),
      t("Now White turns to the queenside.", "Ahora las blancas giran hacia el flanco de dama."),
      t("Black attacks the bait.", "Las negras atacan el cebo."),
      t("White attacks b6.", "Las blancas atacan b6."),
      t("The bait is taken.", "El cebo cae."),
      t(
        "The b-pawn is now passed, and the black king is far away.",
        "El peón b ahora está pasado y el rey negro está muy lejos.",
      ),
    ],
    explanation: t(
      "The h-pawn did not promote. It won the time to eat on the other side.",
      "El peón h no coronó. Ganó el tiempo necesario para comer en el otro lado.",
    ),
  },
  exercises: [
    {
      id: "endgames-passed-pawns/connected",
      stage: "guided",
      fen: "8/k7/P1P5/8/8/8/8/7K w - - 0 1",
      prompt: t(
        "The black king blocks the a-pawn. Which move wins?",
        "El rey negro bloquea el peón a. ¿Qué jugada gana?",
      ),
      idea: t(
        "One king cannot stop two roads. Which one is he not guarding?",
        "Un rey no puede cerrar dos caminos. ¿Cuál no está vigilando?",
      ),
      explanation: t(
        "From a7 the king cannot reach c8. If White delays, Black plays Kb6 and stops both pawns.",
        "Desde a7 el rey no llega a c8. Si las blancas se demoran, las negras juegan Kb6 y frenan los dos peones.",
      ),
      solutions: ["c7"],
    },
    {
      id: "endgames-passed-pawns/make-one",
      stage: "independent",
      fen: "8/1p6/8/PP2k3/8/8/8/6K1 w - - 0 1",
      prompt: t(
        "White has two pawns against one. How do you create a passed pawn that cannot be caught?",
        "Las blancas tienen dos peones contra uno. ¿Cómo creas un peón pasado que no puedan alcanzar?",
      ),
      idea: t(
        "Offer an exchange that leaves you with the more advanced pawn.",
        "Ofrece un cambio que te deje con el peón más avanzado.",
      ),
      explanation: t(
        "After a6 bxa6 bxa6 the pawn is on a6 and the king on e5 is outside its square. If White plays b6 instead, the pawns are blocked and Black's king arrives.",
        "Después de a6 bxa6 bxa6, el peón está en a6 y el rey de e5 está fuera de su cuadrado. Si las blancas juegan b6, los peones quedan bloqueados y llega el rey negro.",
      ),
      solutions: ["a6"],
      line: ["a6", "bxa6", "bxa6"],
    },
    {
      id: "endgames-passed-pawns/blockade",
      stage: "independent",
      fen: "1k6/8/1P6/3K4/8/8/8/8 b - - 0 1",
      prompt: t(
        "You defend with Black against the b-pawn. Which move draws?",
        "Defiendes con negras contra el peón b. ¿Qué jugada hace tablas?",
      ),
      idea: t(
        "Stop the pawn as early as you can, and watch the squares the white king wants.",
        "Frena el peón lo antes posible y vigila las casillas que quiere el rey blanco.",
      ),
      explanation: t(
        "Right in front of the pawn, the king also covers c6 and a6. After any other move White's king reaches c6 and escorts the pawn.",
        "Justo delante del peón, el rey también controla c6 y a6. Con cualquier otra jugada, el rey blanco llega a c6 y acompaña al peón.",
      ),
      solutions: ["Kb7"],
    },
    {
      id: "endgames-passed-pawns/two-files-apart",
      stage: "independent",
      fen: "8/3k4/2P2P2/8/8/8/8/6K1 b - - 0 1",
      prompt: t(
        "The pawns on c6 and f6 stand alone, and Black takes first. What is the result?",
        "Los peones de c6 y f6 están solos y las negras capturan primero. ¿Cuál es el resultado?",
      ),
      idea: t(
        "After Black takes one pawn, use the rule of the square with the other.",
        "Cuando las negras capturen un peón, usa la regla del cuadrado con el otro.",
      ),
      explanation: t(
        "After Kxc6 the f-pawn goes to f7 and the king cannot reach f8. With two files between them, the pawns win even when Black moves first.",
        "Después de Kxc6 el peón va a f7 y el rey no llega a f8. Con dos columnas en medio, los peones ganan aunque muevan primero las negras.",
      ),
      options: [
        { id: "draw", text: t("Draw: Black wins both pawns.", "Tablas: las negras ganan los dos peones.") },
        { id: "white", text: t("White wins: one pawn promotes.", "Ganan las blancas: un peón corona.") },
      ],
      correct: "white",
      rule: { type: "verdict", expect: "white-wins" },
    },
    {
      id: "endgames-passed-pawns/protected",
      stage: "assessment",
      fen: "6k1/8/8/6pp/6P1/8/4K3/8 b - - 0 1",
      prompt: t(
        "White attacks your h-pawn. Which reply is the only one that wins?",
        "Las blancas atacan tu peón h. ¿Qué respuesta es la única que gana?",
      ),
      idea: t(
        "Exchanges help the defender. Think of a passed pawn protected by another pawn.",
        "Los cambios ayudan al defensor. Piensa en un peón pasado protegido por otro peón.",
      ),
      explanation: t(
        "The h-pawn becomes passed and the g5 pawn protects it. White's king must stay near it, so Black's king is free to walk in. After hxg4 White answers Kf2 and holds the draw.",
        "El peón h queda pasado y lo protege el de g5. El rey blanco debe quedarse cerca, así que el rey negro puede entrar con libertad. Después de hxg4, las blancas responden Kf2 y hacen tablas.",
      ),
      solutions: ["h4"],
    },
    {
      id: "endgames-passed-pawns/with-rooks",
      stage: "transfer",
      fen: "6K1/4R3/3P4/1k5r/8/8/8/8 w - - 0 1",
      prompt: t(
        "Now each side has a rook. How does White keep the win with the passed pawn?",
        "Ahora cada bando tiene una torre. ¿Cómo mantienen las blancas la victoria con su peón pasado?",
      ),
      idea: t(
        "The black king is about to attack the pawn. Where would your rook protect it?",
        "El rey negro está por atacar el peón. ¿Dónde lo protegería tu torre?",
      ),
      explanation: t(
        "On d7 the pawn is protected by the rook and only one step from promotion. If White plays Kf7 first, Black answers Kc6, attacks the pawn and draws.",
        "En d7 el peón está protegido por la torre y a un solo paso de coronar. Si las blancas juegan primero Kf7, las negras responden Kc6, atacan el peón y hacen tablas.",
      ),
      solutions: ["d7"],
    },
  ],
  summary: t(
    "Create it, push it at the right moment, or use it as bait. Against one, blockade early.",
    "Créalo, avánzalo en el momento justo o úsalo como cebo. Contra uno rival, bloquea pronto.",
  ),
};

export const kingActivity: Lesson = {
  id: "endgames-king-activity",
  module: "endgames",
  title: t("The active king", "El rey activo"),
  objectives: [
    t("Use the king as a fighting piece in the endgame.", "Usar el rey como pieza de combate en el final."),
    t("Go around blocked pawns to attack them.", "Rodear los peones bloqueados para atacarlos."),
  ],
  prerequisites: ["endgames-key-squares"],
  concepts: ["king-activity", "opposition"],
  difficulty: 3,
  minutes: 15,
  intro: [
    t(
      "With queens off the board the king is rarely in danger of mate. He becomes an attacker, about as useful as a minor piece.",
      "Sin damas en el tablero, el rey rara vez corre peligro de mate. Se convierte en un atacante, casi tan útil como una pieza menor.",
    ),
    t(
      "The active king attacks pawns, escorts his own and takes squares from the other king. Often one step decides the game.",
      "El rey activo ataca peones, acompaña a los suyos y le quita casillas al otro rey. Muchas veces un solo paso decide la partida.",
    ),
    t(
      "Going around is called outflanking: the king passes by the side when the front is closed.",
      "Dar la vuelta se llama flanquear: el rey pasa por un costado cuando el frente está cerrado.",
    ),
    t(
      "Before you leave, check the way back. An active king is useless if an enemy pawn runs behind him.",
      "Antes de irte, revisa el camino de vuelta. Un rey activo no sirve si un peón rival corre a sus espaldas.",
    ),
  ],
  examples: [
    {
      id: "endgames-king-activity/outflank",
      fen: "8/4k3/3p4/3P1K2/8/8/8/8 w - - 0 1",
      prompt: t(
        "The pawns are blocked. White wants the pawn on d6.",
        "Los peones están bloqueados. Las blancas quieren el peón de d6.",
      ),
      line: ["Kg6", "Ke8", "Kf6", "Kd7", "Kf7", "Kd8", "Ke6", "Kc7", "Ke7"],
      notes: [
        t(
          "The king goes around. Kf5 to e4 would lead nowhere.",
          "El rey da la vuelta. Volver a e4 no llevaría a nada.",
        ),
        t("Black tries to stay close.", "Las negras intentan quedarse cerca."),
        t("White comes nearer to d6.", "Las blancas se acercan a d6."),
        t("Black protects the pawn.", "Las negras protegen el peón."),
        t("The kings stand face to face on the seventh rank.", "Los reyes se enfrentan en la séptima fila."),
        t("Black gives way.", "Las negras ceden."),
        t("White attacks the pawn.", "Las blancas atacan el peón."),
        t("The last defense.", "La última defensa."),
        t("Opposition again. The pawn on d6 will fall.", "Otra vez la oposición. El peón de d6 caerá."),
      ],
      squares: ["d6", "e7"],
      explanation: t(
        "The king did all the work and no pawn moved.",
        "El rey hizo todo el trabajo y no se movió ningún peón.",
      ),
    },
    {
      id: "endgames-king-activity/help-the-rook",
      fen: "8/8/4K3/8/3p4/2k5/8/7R w - - 0 1",
      prompt: t(
        "The rook alone cannot stop the pawn supported by its king.",
        "La torre sola no puede frenar el peón apoyado por su rey.",
      ),
      line: ["Kd5", "d3", "Ke4", "d2", "Ke3", "Kc2", "Ke2"],
      notes: [
        t("The king runs back towards the pawn.", "El rey corre de vuelta hacia el peón."),
        t("The pawn advances.", "El peón avanza."),
        t("This is the only winning move here.", "Aquí es la única jugada que gana."),
        t("One step from promotion.", "A un paso de coronar."),
        t("The king attacks the pawn.", "El rey ataca el peón."),
        t("Black protects it.", "Las negras lo protegen."),
        t(
          "King and rook control d1. The pawn is lost.",
          "El rey y la torre controlan d1. El peón está perdido.",
        ),
      ],
      squares: ["d1", "d2"],
      explanation: t(
        "The rook was already well placed. The king was the piece to improve.",
        "La torre ya estaba bien colocada. La pieza que había que mejorar era el rey.",
      ),
    },
  ],
  demonstration: {
    id: "endgames-king-activity/demo",
    fen: "8/8/5kp1/8/3K2P1/8/8/8 b - - 0 1",
    prompt: t(
      "You play Black. Attack the pawn on g4 and then clear the road for yours.",
      "Juegas con negras. Ataca el peón de g4 y luego abre camino al tuyo.",
    ),
    line: ["Kg5", "Ke3", "Kxg4", "Kf2", "Kh3"],
    notes: [
      t(
        "The king attacks at once. Any other move lets White draw.",
        "El rey ataca de inmediato. Cualquier otra jugada permite tablas.",
      ),
      t("White cannot protect the pawn in time.", "Las blancas no llegan a proteger el peón."),
      t("A pawn up, with the king in front of it.", "Un peón de más y el rey por delante."),
      t("White defends the promotion area.", "Las blancas defienden la zona de coronación."),
      t(
        "The king keeps White away from the road of the g-pawn.",
        "El rey aleja a las blancas del camino del peón g.",
      ),
    ],
    explanation: t("One active step won the pawn and the game.", "Un paso activo ganó el peón y la partida."),
  },
  exercises: [
    {
      id: "endgames-king-activity/keep-room",
      stage: "guided",
      fen: "8/3k4/3p4/3PK3/8/8/8/8 w - - 0 1",
      prompt: t(
        "Your king is attacked by the pawn. Which side should he go to in order to win?",
        "El peón ataca a tu rey. ¿Hacia qué lado debe ir para ganar?",
      ),
      idea: t(
        "Going around needs space. On which side can Black's king not follow?",
        "Para rodear hace falta espacio. ¿Por qué lado no puede seguirte el rey negro?",
      ),
      explanation: t(
        "On the kingside the king can go around to e7 or attack d6 from e6. Kd4 or Ke4 lets Black hold the draw.",
        "Por el flanco de rey, el rey puede dar la vuelta y atacar d6. Con Kd4 o Ke4 las negras mantienen las tablas.",
      ),
      solutions: ["Kf6", "Kf5", "Kf4"],
    },
    {
      id: "endgames-king-activity/rook-and-king",
      stage: "independent",
      fen: "8/8/8/5K2/8/2kp4/8/7R w - - 0 1",
      prompt: t(
        "Black's pawn is supported by the king. Which piece must White improve, and how?",
        "El rey negro apoya su peón. ¿Qué pieza deben mejorar las blancas y cómo?",
      ),
      idea: t(
        "The rook already watches the last rank. Who can still help?",
        "La torre ya vigila la última fila. ¿Quién más puede ayudar?",
      ),
      explanation: t(
        "The king must come down now: e4, f4 and g4 all arrive in time. Rook moves only waste the tempo that the king needs.",
        "El rey debe bajar ahora mismo: e4, f4 y g4 llegan a tiempo. Las jugadas de torre desperdician el tiempo que necesita el rey.",
      ),
      solutions: ["Ke4", "Kf4", "Kg4"],
    },
    {
      id: "endgames-king-activity/defend-actively",
      stage: "independent",
      fen: "8/8/2k1p3/4P3/2K5/8/8/8 w - - 0 1",
      prompt: t(
        "White has the more advanced pawn, but it can become weak. Which king moves hold the draw?",
        "Las blancas tienen el peón más avanzado, pero puede volverse débil. ¿Con qué jugada de rey mantienes las tablas?",
      ),
      idea: t(
        "Your pawn needs its king nearby. Do not let Black's king reach it alone.",
        "Tu peón necesita al rey cerca. No dejes que el rey negro llegue solo.",
      ),
      explanation: t(
        "White goes back towards the center with d4, d3 or c3 and can answer Kd5 in time. If the king goes to the b-file, Black takes on e5 and wins.",
        "Las blancas vuelven hacia el centro por d4, d3 o c3 y llegan a tiempo contra Kd5. Si el rey se va a la columna b, las negras ganan el peón de e5 y la partida.",
      ),
      solutions: ["Kd4", "Kd3", "Kc3"],
    },
    {
      id: "endgames-king-activity/two-sides",
      stage: "assessment",
      fen: "8/6k1/6p1/6P1/4K3/8/8/8 w - - 0 1",
      prompt: t(
        "The black king stands next to his pawn. Find a king move that keeps the win.",
        "El rey negro está junto a su peón. Encuentra una jugada de rey que conserve la victoria.",
      ),
      idea: t(
        "You need to be ready to face the king when he comes out.",
        "Tienes que estar listo para enfrentar al rey cuando salga.",
      ),
      explanation: t(
        "White stays in the center, on d5, e5 or d4, and enters around the back through e6 or d7. Going to the f-file lets Black hold.",
        "Las blancas se quedan en el centro, en d5, e5 o d4, y luego entran por detrás. Ir a la columna f permite a las negras aguantar.",
      ),
      solutions: ["Kd5", "Ke5", "Kd4"],
    },
    {
      id: "endgames-king-activity/escort",
      stage: "transfer",
      fen: "6K1/8/5P1k/8/3R4/8/8/6r1 w - - 0 1",
      prompt: t(
        "Your king is in check in a rook ending. Which square keeps the win?",
        "Tu rey está en jaque en un final de torres. ¿Qué casilla conserva la victoria?",
      ),
      idea: t(
        "The king should escort the pawn without standing in its way for long, and hide from side checks.",
        "El rey debe acompañar al peón y esconderse de los jaques laterales.",
      ),
      explanation: t(
        "On f8 the king supports the pawn from the last rank. After Kf7 Black has time for a check from the far side: with the rook on a1, b1 or c1 it is a draw.",
        "En f8 el rey apoya al peón desde la última fila. Después de Kf7, las negras preparan jaques desde el lado lejano: con la torre en a1, b1 o c1 son tablas.",
      ),
      solutions: ["Kf8"],
    },
  ],
  summary: t(
    "In the endgame, ask first how to improve your king. If the front is closed, go around.",
    "En el final, pregúntate primero cómo mejorar tu rey. Si el frente está cerrado, da la vuelta.",
  ),
};
