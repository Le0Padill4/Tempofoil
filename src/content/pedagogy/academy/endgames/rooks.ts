import { text as t } from "../../../../domain/pedagogy/contracts.ts";
import type { Lesson } from "../../../../domain/pedagogy/curriculum.ts";

export const rookPrinciples: Lesson = {
  id: "endgames-rook-principles",
  module: "endgames",
  title: t("Rook endgame principles", "Principios de los finales de torres"),
  objectives: [
    t(
      "Put the rook behind passed pawns, yours or the opponent's.",
      "Colocar la torre detrás de los peones pasados, propios o rivales.",
    ),
    t("Cut off the enemy king with the rook.", "Cortar el paso al rey rival con la torre."),
  ],
  prerequisites: ["endgames-passed-pawns", "endgames-king-activity"],
  concepts: ["rook-activity", "passed-pawns", "king-activity"],
  difficulty: 3,
  minutes: 17,
  intro: [
    t(
      "Rook endgames are the most common ones. An active rook is often worth more than a pawn.",
      "Los finales de torres son los más frecuentes. Una torre activa muchas veces vale más que un peón.",
    ),
    t(
      "Behind a passed pawn the rook gains space with every step of the pawn. In front of it, the rook loses space with every step.",
      "Detrás de un peón pasado, la torre gana espacio con cada paso del peón. Delante de él, pierde espacio con cada paso.",
    ),
    t(
      "The rook can also cut off a king: it closes a file or a rank between the king and the pawns.",
      "La torre también puede cortar al rey: cierra una columna o una fila entre el rey y los peones.",
    ),
    t(
      "These are guides, not laws. A check, a skewer or a king next to the pawn can matter more, so always calculate.",
      "Son guías, no leyes. Un jaque, una enfilada o un rey junto al peón pueden pesar más, así que calcula siempre.",
    ),
  ],
  examples: [
    {
      id: "endgames-rook-principles/behind-own-pawn",
      fen: "8/3K4/7P/5k2/8/R7/4r3/8 w - - 0 1",
      prompt: t(
        "White's pawn on h6 is about to be attacked. One move wins.",
        "El peón blanco de h6 está por ser atacado. Una sola jugada gana.",
      ),
      line: ["Rh3"],
      notes: [
        t(
          "The rook protects the pawn from behind and pushes it forward.",
          "La torre protege el peón desde atrás y lo empuja hacia adelante.",
        ),
      ],
      squares: ["h3", "h6"],
      explanation: t(
        "From the side, for example on a6, the rook would be tied to the pawn. Behind it, the rook supports every step up to h8.",
        "Desde el costado, por ejemplo en a6, la torre quedaría atada al peón. Desde atrás apoya cada paso hasta h8.",
      ),
    },
    {
      id: "endgames-rook-principles/behind-enemy-pawn",
      fen: "8/P1k5/8/4K3/5r2/8/8/5R2 b - - 0 1",
      prompt: t(
        "Now Black is defending: the pawn on a7 is one step from promotion and the rook on f4 is attacked.",
        "Ahora defienden las negras: el peón de a7 está a un paso de coronar y la torre de f4 está atacada.",
      ),
      line: ["Ra4"],
      notes: [
        t(
          "The rook escapes and gets behind the enemy pawn.",
          "La torre escapa y se coloca detrás del peón rival.",
        ),
      ],
      squares: ["a4", "a7"],
      explanation: t(
        "The pawn falls and the game is drawn. Every other move loses.",
        "El peón cae y la partida es tablas. Todas las demás jugadas pierden.",
      ),
    },
    {
      id: "endgames-rook-principles/cut-off",
      fen: "8/6K1/1k6/1p6/8/8/8/7R w - - 0 1",
      prompt: t(
        "The white king is far away. The rook cuts the black king off from his pawn.",
        "El rey blanco está lejos. La torre separa al rey negro de su peón.",
      ),
      line: ["Rh5", "b4", "Kf6", "b3", "Rh3", "b2", "Rb3+"],
      notes: [
        t("The fifth rank is closed for the king.", "La quinta fila queda cerrada para el rey."),
        t("The pawn goes alone.", "El peón avanza solo."),
        t("White brings the king and waits.", "Las blancas acercan el rey y esperan."),
        t("The pawn goes too far.", "El peón va demasiado lejos."),
        t("The rook attacks it from the side.", "La torre lo ataca desde el costado."),
        t("One step from promotion, without help.", "A un paso de coronar, pero sin ayuda."),
        t("Check, and next the rook takes on b2.", "Jaque, y luego la torre captura en b2."),
      ],
      squares: ["h5", "a5"],
      explanation: t("A pawn without its king is easy prey.", "Un peón sin su rey es una presa fácil."),
    },
  ],
  demonstration: {
    id: "endgames-rook-principles/demo",
    fen: "R7/P4k2/8/8/8/8/r7/6K1 w - - 0 1",
    prompt: t(
      "White's rook stands in front of the pawn, and the black king is on f7. Use a skewer.",
      "La torre blanca está delante de su peón y el rey negro está en f7. Aprovecha una enfilada.",
    ),
    line: ["Rh8", "Rxa7", "Rh7+"],
    notes: [
      t(
        "The rook leaves with the threat of a8. This is the only winning move.",
        "La torre se aparta con la amenaza a8. Es la única jugada que gana.",
      ),
      t("Black takes the pawn.", "Las negras capturan el peón."),
      t(
        "King and rook stand on the same rank: the rook on a7 falls.",
        "El rey y la torre están en la misma fila: cae la torre de a7.",
      ),
    ],
    explanation: t(
      "That is why the defender keeps the king on g7 or h7 in this ending, out of the skewer.",
      "Por eso, en este final el defensor mantiene el rey en g7 o h7, lejos de la enfilada.",
    ),
  },
  exercises: [
    {
      id: "endgames-rook-principles/cut-the-king",
      stage: "guided",
      fen: "1r6/4k3/8/8/1PK5/8/8/7R w - - 0 1",
      prompt: t(
        "Black's king wants to come in front of the b-pawn. Which rook move keeps him away and wins?",
        "El rey negro quiere ponerse delante del peón b. ¿Qué jugada de torre lo mantiene lejos y gana?",
      ),
      idea: t(
        "Build a wall between the king and your pawn. It can be a file or a rank.",
        "Levanta un muro entre el rey y tu peón. Puede ser una columna o una fila.",
      ),
      explanation: t(
        "On d1 the rook closes the d-file. On h6 it closes the sixth rank. Both win. After any other move the black king gets closer and holds.",
        "En d1 la torre cierra la columna d. En h6 cierra la sexta fila. Las dos ganan. Con cualquier otra jugada, el rey negro se acerca y aguanta.",
      ),
      solutions: ["Rd1", "Rh6"],
    },
    {
      id: "endgames-rook-principles/stop-the-runner",
      stage: "independent",
      fen: "5r2/8/8/5R2/4k3/8/p1K5/8 w - - 0 1",
      prompt: t(
        "Two problems at once: your rook is attacked and the a-pawn is about to promote. What do you play?",
        "Dos problemas a la vez: tu torre está atacada y el peón a está por coronar. ¿Qué juegas?",
      ),
      idea: t(
        "Remember the best place for a rook against a passed pawn.",
        "Recuerda el mejor lugar de una torre contra un peón pasado.",
      ),
      explanation: t(
        "Behind the pawn the rook controls a1 and attacks a2. Taking on f8 loses to the promotion on a1.",
        "Detrás del peón, la torre controla a1 y ataca a2. Capturar en f8 pierde por la coronación en a1.",
      ),
      solutions: ["Ra5"],
    },
    {
      id: "endgames-rook-principles/in-front",
      stage: "independent",
      fen: "R7/P5k1/8/8/8/8/r7/6K1 w - - 0 1",
      prompt: t(
        "White is one step from promotion, with the rook in front of the pawn. Can White win?",
        "Las blancas están a un paso de coronar, con la torre delante del peón. ¿Pueden ganar?",
      ),
      idea: t(
        "Where would the white rook go, and with what threat? Compare the king on g7 with the king on f7.",
        "¿A dónde iría la torre blanca y con qué amenaza? Compara el rey en g7 con el rey en f7.",
      ),
      explanation: t(
        "The rook on a8 is stuck in front of its pawn, and Black's rook waits behind it. The king on g7 avoids the skewer. If White's king comes to b6, Black checks from behind.",
        "La torre de a8 está atrapada delante de su peón y la torre negra espera detrás. El rey en g7 evita la enfilada. Si el rey blanco llega a b6, las negras dan jaques desde atrás.",
      ),
      options: [
        {
          id: "white",
          text: t(
            "White wins: the pawn is too far advanced.",
            "Ganan las blancas: el peón está demasiado avanzado.",
          ),
        },
        { id: "draw", text: t("It is a draw.", "Son tablas.") },
      ],
      correct: "draw",
      rule: { type: "verdict", expect: "draw" },
    },
    {
      id: "endgames-rook-principles/king-helps",
      stage: "independent",
      fen: "7r/8/2K5/3P4/8/4k3/8/8 b - - 0 1",
      prompt: t(
        "You have a rook against a pawn, but White's king escorts it. Which move wins?",
        "Tienes una torre contra un peón, pero el rey blanco lo acompaña. ¿Qué jugada gana?",
      ),
      idea: t(
        "The rook is fine on the last rank. Which piece is still out of play?",
        "La torre está bien en la última fila. ¿Qué pieza sigue fuera de juego?",
      ),
      explanation: t(
        "The king must approach at once, by d4, e4 or f4. With his help the pawn is stopped. Rook moves lose the tempo and allow a draw.",
        "El rey debe acercarse enseguida por d4, e4 o f4. Con su ayuda, el peón queda frenado. Las jugadas de torre pierden el tiempo y permiten tablas.",
      ),
      solutions: ["Kd4", "Ke4", "Kf4"],
    },
    {
      id: "endgames-rook-principles/avoid-the-skewer",
      stage: "assessment",
      fen: "R7/P4k2/8/8/8/8/r7/6K1 b - - 0 1",
      prompt: t(
        "Black to move this time. How does Black save the game?",
        "Esta vez juegan las negras. ¿Cómo salvan la partida?",
      ),
      idea: t(
        "What does White threaten to do with the rook? Take away that trick.",
        "¿Qué amenazan las blancas con su torre? Quítales ese recurso.",
      ),
      explanation: t(
        "White threatens Rh8 with a skewer on the seventh rank. On g7 the king covers h8 and stands safe. A check on a1 first also works, because the king goes to g7 next.",
        "Las blancas amenazan Rh8 con una enfilada en la séptima fila. En g7 el rey controla h8 y está seguro. También sirve dar antes un jaque en a1, porque el rey va a g7 después.",
      ),
      solutions: ["Kg7", "Ra1+"],
    },
    {
      id: "endgames-rook-principles/push-first",
      stage: "transfer",
      fen: "R7/8/P7/8/6k1/8/r7/6K1 w - - 0 1",
      prompt: t(
        "The rook is in front of its pawn, but the black king is far up the board. Which move wins?",
        "La torre está delante de su peón, pero el rey negro está lejos de su refugio. ¿Qué jugada gana?",
      ),
      idea: t(
        "In the drawn version the king had two safe squares. Can he reach them in time?",
        "En la versión de tablas el rey tenía dos casillas seguras. ¿Llega a tiempo a ellas?",
      ),
      explanation: t(
        "The threat is Rg8+ followed by promotion. The king on g4 is too far from g7 and h7. The same structure is a draw when the king is already there.",
        "La amenaza es Rg8+ y luego coronar. El rey de g4 está demasiado lejos de g7 y h7. La misma estructura es tablas cuando el rey ya está ahí.",
      ),
      solutions: ["a7"],
    },
  ],
  summary: t(
    "Rook behind the passed pawn, enemy king cut off, your own king active. Then calculate the checks.",
    "Torre detrás del peón pasado, rey rival cortado y tu rey activo. Después, calcula los jaques.",
  ),
};

export const lucena: Lesson = {
  id: "endgames-lucena",
  module: "endgames",
  title: t("The Lucena position", "La posición de Lucena"),
  objectives: [
    t(
      "Win with a rook and a pawn on the seventh by building a bridge.",
      "Ganar con torre y peón en séptima construyendo un puente.",
    ),
    t(
      "Check the conditions: file, cut off king and side checks.",
      "Comprobar las condiciones: columna, rey cortado y jaques laterales.",
    ),
  ],
  prerequisites: ["endgames-rook-principles"],
  concepts: ["lucena", "rook-activity"],
  difficulty: 3,
  minutes: 16,
  intro: [
    t(
      "In the Lucena position the attacker has a pawn on the seventh rank with the king in front of it. The enemy king is cut off by at least one file.",
      "En la posición de Lucena, el atacante tiene un peón en la séptima fila con su rey delante. El rey rival está cortado por al menos una columna.",
    ),
    t(
      "The king wants to come out, but checks from the rook would chase him. The solution is the bridge: the attacking rook goes to the fourth rank and later blocks a check.",
      "El rey quiere salir, pero los jaques de la torre lo perseguirían. La solución es el puente: la torre atacante va a la cuarta fila y más tarde tapa un jaque.",
    ),
    t(
      "Conditions matter. A rook pawn usually does not win this way. And if the defending rook can check from the side with at least three files between it and the pawn, the defense may hold.",
      "Las condiciones importan. Un peón de torre normalmente no gana así. Y si la torre defensora puede dar jaques laterales con al menos tres columnas entre ella y el peón, la defensa puede aguantar.",
    ),
  ],
  examples: [
    {
      id: "endgames-lucena/bridge",
      fen: "3K4/3P1k2/8/8/8/8/2r5/4R3 w - - 0 1",
      prompt: t(
        "White builds the bridge with the rook on the fourth rank.",
        "Las blancas construyen el puente con la torre en la cuarta fila.",
      ),
      line: ["Rf1+", "Kg7", "Rf4", "Rc1", "Ke7", "Re1+", "Kd6", "Rd1+", "Ke6", "Re1+", "Kd5", "Rd1+", "Rd4"],
      notes: [
        t("First drive the king one file further.", "Primero aleja al rey una columna más."),
        t("The king has to move away.", "El rey tiene que alejarse."),
        t(
          "The rook goes to the fourth rank. This is the foundation of the bridge.",
          "La torre va a la cuarta fila. Es la base del puente.",
        ),
        t("Black waits.", "Las negras esperan."),
        t("The king comes out.", "El rey sale."),
        t("The checks begin.", "Empiezan los jaques."),
        t("The king stays next to the pawn.", "El rey sigue junto al peón."),
        t("Another check.", "Otro jaque."),
        t("Still protecting d7.", "Sigue protegiendo d7."),
        t("Another check.", "Otro jaque."),
        t("The king walks towards his rook.", "El rey baja hacia su torre."),
        t("The last check.", "El último jaque."),
        t(
          "The bridge is closed. Black runs out of checks and the pawn promotes.",
          "El puente queda cerrado. Se acaban los jaques y el peón corona.",
        ),
      ],
      squares: ["f4", "d4"],
      explanation: t(
        "The rook waited on the fourth rank for the moment to block.",
        "La torre esperó en la cuarta fila el momento de tapar.",
      ),
    },
    {
      id: "endgames-lucena/rook-pawn",
      fen: "K7/P3k3/8/8/8/8/1r6/2R5 w - - 0 1",
      prompt: t(
        "With an a-pawn the king is locked in the corner. White must free him with the rook on b8.",
        "Con un peón a, el rey está encerrado en la esquina. Las blancas deben liberarlo con la torre en b8.",
      ),
      line: ["Rc8", "Kd7", "Rb8", "Ra2", "Kb7", "Rb2+", "Ka6", "Ra2+", "Kb6", "Rb2+", "Kc5"],
      notes: [
        t(
          "The only winning move: the rook heads for b8.",
          "La única jugada ganadora: la torre se dirige a b8.",
        ),
        t("The king comes closer, one step too late.", "El rey se acerca, pero llega un paso tarde."),
        t("The b-file is challenged.", "La torre disputa la columna b."),
        t("Black goes behind the pawn.", "Las negras se ponen detrás del peón."),
        t("The king is out.", "El rey sale."),
        t("Checks.", "Jaques."),
        t("The king goes down the board.", "El rey baja por el tablero."),
        t("Another check.", "Otro jaque."),
        t("Always next to the a-file or b-file.", "Siempre cerca de las columnas a y b."),
        t("Another check.", "Otro jaque."),
        t("The king escapes from the checks.", "El rey se escapa de los jaques."),
      ],
      squares: ["b8", "a7"],
      explanation: t(
        "It works here because the black king was on e7. With the king on d7 he reaches c7 in time, and the game is a draw.",
        "Aquí funciona porque el rey negro estaba en e7. Con el rey en d7 llega a c7 a tiempo y la partida es tablas.",
      ),
    },
  ],
  demonstration: {
    id: "endgames-lucena/demo",
    fen: "2r5/R7/8/8/8/8/1p1K4/1k6 b - - 0 1",
    prompt: t(
      "You play Black with a b-pawn. For Black the bridge rank is the fifth.",
      "Juegas con negras y un peón b. Para las negras, la fila del puente es la quinta.",
    ),
    line: ["Rd8+", "Ke2", "Rd5", "Ra8", "Kc2", "Rc8+", "Kb3", "Rb8+", "Kc3", "Rc8+", "Kb4", "Rb8+", "Rb5"],
    notes: [
      t("Drive the king away.", "Aleja al rey."),
      t("White steps to the e-file.", "Las blancas van a la columna e."),
      t("Prepare the bridge.", "Prepara el puente."),
      t("White gets ready to check.", "Las blancas se preparan para dar jaques."),
      t("Come out.", "Sal con el rey."),
      t("First check.", "Primer jaque."),
      t("Towards your rook.", "Hacia tu torre."),
      t("Second check.", "Segundo jaque."),
      t("Protect the pawn.", "Protege el peón."),
      t("Third check.", "Tercer jaque."),
      t("One more step.", "Un paso más."),
      t("Last check.", "Último jaque."),
      t("The bridge is closed.", "El puente queda cerrado."),
    ],
    explanation: t(
      "Same recipe: check, bridge rank, walk out, block.",
      "La misma receta: jaque, fila del puente, salir con el rey y tapar.",
    ),
  },
  exercises: [
    {
      id: "endgames-lucena/foundation",
      stage: "guided",
      fen: "3K4/3P2k1/8/8/8/8/2r5/5R2 w - - 0 1",
      prompt: t(
        "The black king is cut off on the g-file. Which rook move prepares the bridge?",
        "El rey negro está cortado en la columna g. ¿Qué jugada de torre prepara el puente?",
      ),
      idea: t(
        "The king will come out later. On which rank can the rook help him against checks?",
        "El rey saldrá más tarde. ¿En qué fila puede ayudarlo la torre contra los jaques?",
      ),
      explanation: t(
        "From f4 the rook keeps the f-file closed and can later block on d4 or e4. If the king comes out before that, the checks take much longer to stop.",
        "Desde f4 la torre mantiene cerrada la columna f y más tarde puede tapar en d4 o e4. Si el rey sale antes, cuesta mucho más detener los jaques.",
      ),
      solutions: ["Rf4"],
      unique: false,
    },
    {
      id: "endgames-lucena/close-it",
      stage: "independent",
      fen: "8/1P2k3/8/1K6/3R4/8/8/1r6 w - - 0 1",
      prompt: t(
        "Black has just given check on the b-file. How do you finish the bridge?",
        "Las negras acaban de dar jaque en la columna b. ¿Cómo terminas el puente?",
      ),
      idea: t(
        "Your king is next to the fourth rank. Who can stand between him and the check?",
        "Tu rey está junto a la cuarta fila. ¿Quién puede ponerse entre él y el jaque?",
      ),
      explanation: t(
        "The rook blocks and is protected by the king. After an exchange on b4 the pawn promotes, and otherwise Black has no useful check.",
        "La torre tapa el jaque y el rey la protege. Si se cambian las torres en b4, el peón corona, y si no, las negras no tienen jaques útiles.",
      ),
      solutions: ["Rb4"],
      unique: false,
    },
    {
      id: "endgames-lucena/a-pawn",
      stage: "independent",
      fen: "K7/P2k4/8/8/8/8/1r6/7R w - - 0 1",
      prompt: t(
        "White has a rook pawn and the black king is on d7. What is the result?",
        "Las blancas tienen un peón de torre y el rey negro está en d7. ¿Cuál es el resultado?",
      ),
      idea: t(
        "White needs the rook on b8. Count the moves of the black king to c7.",
        "Las blancas necesitan la torre en b8. Cuenta las jugadas del rey negro hasta c7.",
      ),
      explanation: t(
        "After Rh8 Black plays Kc7. The black king and rook lock the white king in the corner, so White cannot progress.",
        "Después de Rh8, las negras juegan Kc7. El rey y la torre negros encierran al rey blanco en la esquina, así que las blancas no pueden progresar.",
      ),
      options: [
        {
          id: "white",
          text: t("White wins by building a bridge.", "Ganan las blancas construyendo un puente."),
        },
        { id: "draw", text: t("It is a draw.", "Son tablas.") },
      ],
      correct: "draw",
      rule: { type: "verdict", expect: "draw" },
    },
    {
      id: "endgames-lucena/side-checks",
      stage: "independent",
      fen: "4K3/4P1k1/8/8/8/8/r7/5R2 b - - 0 1",
      prompt: t(
        "You defend with Black. The pawn is on the e-file and your rook is on the a-file. What saves you?",
        "Defiendes con negras. El peón está en la columna e y tu torre en la columna a. ¿Qué te salva?",
      ),
      idea: t(
        "There are three files between your rook and the pawn. Use that distance.",
        "Hay tres columnas entre tu torre y el peón. Aprovecha esa distancia.",
      ),
      explanation: t(
        "The rook checks from the side along the last rank and the seventh. The king cannot approach it without leaving the pawn. Any quiet move gives White time for the bridge.",
        "La torre da jaques desde el costado, por la última fila y por la séptima. El rey no puede acercarse a ella sin abandonar el peón. Cualquier jugada tranquila les da tiempo a las blancas para el puente.",
      ),
      solutions: ["Ra8+"],
    },
    {
      id: "endgames-lucena/in-check",
      stage: "assessment",
      fen: "8/3P2k1/8/4K3/5R2/8/8/4r3 w - - 0 1",
      prompt: t(
        "The white king has just been checked on the e-file. How do you secure the win?",
        "El rey blanco acaba de recibir jaque en la columna e. ¿Cómo aseguras la victoria?",
      ),
      idea: t(
        "The rook has been waiting on its rank for exactly this moment.",
        "La torre estaba esperando en su fila justo este momento.",
      ),
      explanation: t(
        "The rook blocks on e4, protected by the king. Black cannot both exchange rooks and stop the d-pawn.",
        "La torre tapa en e4, protegida por el rey. Las negras no pueden cambiar torres y además frenar el peón d.",
      ),
      solutions: ["Re4"],
      unique: false,
    },
    {
      id: "endgames-lucena/too-close",
      stage: "transfer",
      fen: "4K3/4P1k1/8/8/8/8/3r4/5R2 b - - 0 1",
      prompt: t(
        "Black to move, but now the rook is on the d-file. Can Black still defend?",
        "Juegan negras, pero ahora la torre está en la columna d. ¿Todavía pueden defenderse?",
      ),
      idea: t("Which checks does the rook have right now?", "¿Qué jaques tiene la torre en este momento?"),
      explanation: t(
        "The rook has no safe check: on d8 the king or the pawn takes it. If it goes to the a-file, White uses the free move to improve the rook, for example Re1, and wins. Bringing the king out at once would allow the side checks.",
        "La torre no tiene ningún jaque seguro: en d8 la capturan el rey o el peón. Si va a la columna a, las blancas usan ese tiempo para mejorar su torre, por ejemplo Re1, y ganan. Sacar el rey enseguida permitiría los jaques laterales.",
      ),
      options: [
        {
          id: "draw",
          text: t("Yes, it is a draw with side checks.", "Sí, son tablas con jaques laterales."),
        },
        { id: "white", text: t("No, White wins.", "No, ganan las blancas.") },
      ],
      correct: "white",
      rule: { type: "verdict", expect: "white-wins" },
    },
  ],
  summary: t(
    "Cut off the king, rook to the fourth rank, king out, block the check. Beware of rook pawns and long side checks.",
    "Corta al rey, torre a la cuarta fila, saca el rey y tapa el jaque. Cuidado con los peones de torre y los jaques laterales largos.",
  ),
};

export const philidor: Lesson = {
  id: "endgames-philidor",
  module: "endgames",
  title: t("The Philidor position", "La posición de Philidor"),
  objectives: [
    t(
      "Draw with rook against rook and pawn by holding the third rank.",
      "Hacer tablas con torre contra torre y peón controlando la tercera fila.",
    ),
    t(
      "Recognize the moment to switch to checks from behind.",
      "Reconocer el momento de pasar a los jaques desde atrás.",
    ),
  ],
  prerequisites: ["endgames-rook-principles"],
  concepts: ["philidor", "rook-activity", "defensive-resources"],
  difficulty: 3,
  minutes: 16,
  intro: [
    t(
      "The defender stands with the king on the pawn's promotion square, or next to it, and the pawn has not reached his third rank yet. This is the Philidor position.",
      "El defensor tiene el rey en la casilla de coronación o al lado, y el peón todavía no ha llegado a su tercera fila. Esta es la posición de Philidor.",
    ),
    t(
      "Step one: put the rook on your third rank, counted from your side. The enemy king cannot cross it.",
      "Paso uno: coloca la torre en tu tercera fila, contada desde tu lado. El rey rival no puede cruzarla.",
    ),
    t(
      "Step two: when the pawn moves onto that rank, the enemy king loses his shelter. Go far behind him and give checks.",
      "Paso dos: cuando el peón avanza a esa fila, el rey rival pierde su refugio. Vete lejos, detrás de él, y da jaques.",
    ),
    t(
      "Passive defense, with the rook on the last rank, holds against a knight or rook pawn. Against a center or bishop pawn it often loses. If you miss the third rank, your king should usually go to the short side, the one with fewer files.",
      "La defensa pasiva, con la torre en la última fila, aguanta contra un peón de caballo o de torre. Contra uno central o de alfil muchas veces pierde. Si no llegas a la tercera fila, tu rey normalmente debe ir al lado corto, el que tiene menos columnas.",
    ),
  ],
  examples: [
    {
      id: "endgames-philidor/two-steps",
      fen: "4k3/R7/8/3KP3/8/8/8/1r6 b - - 0 1",
      prompt: t("Black defends in two steps.", "Las negras se defienden en dos pasos."),
      line: ["Rb6", "e6", "Rb1", "Kd6", "Rd1+", "Ke5", "Re1+"],
      notes: [
        t(
          "The rook closes the sixth rank. White's king cannot get in.",
          "La torre cierra la sexta fila. El rey blanco no puede entrar.",
        ),
        t("The pawn moves up to chase the rook away.", "El peón avanza para echar a la torre."),
        t(
          "At once to the other end of the board. The square e6 no longer shelters the king.",
          "Enseguida al otro extremo del tablero. La casilla e6 ya no protege al rey.",
        ),
        t("White threatens mate on the last rank.", "Las blancas amenazan mate en la última fila."),
        t("Checks from behind.", "Jaques desde atrás."),
        t("The king comes back.", "El rey regresa."),
        t("There is no place to hide.", "No hay dónde esconderse."),
      ],
      squares: ["b6", "b1"],
      explanation: t(
        "The order matters: wait on the rank until the pawn moves, and only then go behind.",
        "El orden importa: espera en la fila hasta que avance el peón, y solo entonces vete detrás.",
      ),
    },
    {
      id: "endgames-philidor/passive",
      fen: "1r2k3/R7/4K3/4P3/8/8/8/8 w - - 0 1",
      prompt: t(
        "Black's rook is passive on the last rank, against a center pawn. White wins.",
        "La torre negra está pasiva en la última fila, contra un peón central. Las blancas ganan.",
      ),
      line: ["Kf6", "Rb6+", "e6", "Rb8", "Rh7"],
      notes: [
        t("The king makes room for the pawn.", "El rey le abre camino al peón."),
        t("Black tries to become active too late.", "Las negras intentan activarse demasiado tarde."),
        t(
          "The pawn blocks the check and White threatens Ra8+.",
          "El peón tapa el jaque y las blancas amenazan Ra8+.",
        ),
        t("Back to passive defense.", "De vuelta a la defensa pasiva."),
        t(
          "The rook changes sides and threatens mate on h8.",
          "La torre cambia de lado y amenaza mate en h8.",
        ),
      ],
      squares: ["a8", "h8"],
      explanation: t(
        "A center pawn leaves room on both sides, so the passive rook cannot stop everything.",
        "Un peón central deja espacio a los dos lados, así que la torre pasiva no puede detenerlo todo.",
      ),
    },
  ],
  demonstration: {
    id: "endgames-philidor/demo",
    fen: "1R6/8/8/8/3kp3/8/r7/4K3 w - - 0 1",
    prompt: t(
      "Now White defends. White's third rank is the real third rank.",
      "Ahora defienden las blancas. Su tercera fila es la tercera del tablero.",
    ),
    line: ["Rb3", "e3", "Rb8", "Kd3", "Rd8+", "Ke4", "Re8+"],
    notes: [
      t("Step one: close the third rank.", "Paso uno: cierra la tercera fila."),
      t("The pawn advances.", "El peón avanza."),
      t("Step two: far behind.", "Paso dos: lejos, por detrás."),
      t("Black threatens mate.", "Las negras amenazan mate."),
      t("Check from behind.", "Jaque desde atrás."),
      t("The king steps back.", "El rey retrocede."),
      t("And again. It is a draw.", "Y otra vez. Son tablas."),
    ],
    explanation: t("The method is the same for both colors.", "El método es el mismo para los dos colores."),
  },
  exercises: [
    {
      id: "endgames-philidor/switch",
      stage: "guided",
      fen: "3k4/7R/r2P4/4K3/8/8/8/8 b - - 0 1",
      prompt: t(
        "White has just pushed the pawn to d6 and threatens Ke6. Where should your rook go?",
        "Las blancas acaban de avanzar el peón a d6 y amenazan Ke6. ¿A dónde debe ir tu torre?",
      ),
      idea: t(
        "Step one is over. You need room for checks from behind.",
        "El paso uno terminó. Necesitas espacio para dar jaques desde atrás.",
      ),
      explanation: t(
        "The rook goes down the a-file, far from the king, and will check on the e-file and d-file. If it stays near, White plays Ke6 and wins.",
        "La torre baja por la columna a, lejos del rey, y dará jaques en las columnas e y d. Si se queda cerca, las blancas juegan Ke6 y ganan.",
      ),
      solutions: ["Ra1", "Ra2", "Ra3", "Ra4"],
    },
    {
      id: "endgames-philidor/bishop-pawn",
      stage: "independent",
      fen: "2k5/7R/2K5/2P5/8/8/8/3r4 b - - 0 1",
      prompt: t(
        "White threatens Rh8+ and you missed the third rank. Which move draws?",
        "Las blancas amenazan Rh8+ y no llegaste a la tercera fila. ¿Qué jugada hace tablas?",
      ),
      idea: t(
        "Leave the long side for your rook. Where does that leave your king?",
        "Deja el lado largo para tu torre. ¿Dónde queda entonces tu rey?",
      ),
      explanation: t(
        "The king goes to the short side, and the rook keeps the kingside files for its checks. If the king goes to d8, White wins.",
        "El rey va al lado corto y la torre conserva las columnas del otro lado para sus jaques. Si el rey va a d8, ganan las blancas.",
      ),
      solutions: ["Kb8"],
    },
    {
      id: "endgames-philidor/last-chance",
      stage: "independent",
      fen: "1r2k3/R7/4K3/4P3/8/8/8/8 b - - 0 1",
      prompt: t(
        "Your rook is on the last rank against a center pawn, but it is your move. What must you do now?",
        "Tu torre está en la última fila contra un peón central, pero te toca mover. ¿Qué debes hacer ahora?",
      ),
      idea: t(
        "Do not wait. From where can your rook drive the white king away?",
        "No esperes. ¿Desde dónde puede tu torre echar al rey blanco?",
      ),
      explanation: t(
        "The check on the sixth rank drives the white king away, and the rook has reached its good post. One waiting move would lose.",
        "El jaque en la sexta fila aleja al rey blanco y la torre llega a su buen puesto. Una sola jugada de espera perdería.",
      ),
      solutions: ["Rb6+"],
    },
    {
      id: "endgames-philidor/knight-pawn",
      stage: "independent",
      fen: "r5k1/7R/5KP1/8/8/8/8/8 b - - 0 1",
      prompt: t(
        "White has a g-pawn and Black's rook is on the last rank. What is the result?",
        "Las blancas tienen un peón g y la torre negra está en la última fila. ¿Cuál es el resultado?",
      ),
      idea: t(
        "Passive defense depends on the file of the pawn. How much room is there on each side?",
        "La defensa pasiva depende de la columna del peón. ¿Cuánto espacio hay a cada lado?",
      ),
      explanation: t(
        "Against a knight pawn the passive defense holds. The attacking rook has no room to change sides and create a second threat.",
        "Contra un peón de caballo, la defensa pasiva aguanta. La torre atacante no tiene espacio para cambiar de lado y crear una segunda amenaza.",
      ),
      options: [
        {
          id: "white",
          text: t(
            "White wins: the rook is too passive.",
            "Ganan las blancas: la torre está demasiado pasiva.",
          ),
        },
        { id: "draw", text: t("It is a draw.", "Son tablas.") },
      ],
      correct: "draw",
      rule: { type: "verdict", expect: "draw" },
    },
    {
      id: "endgames-philidor/white-check",
      stage: "assessment",
      fen: "8/8/8/8/8/3kp3/7r/R3K3 w - - 0 1",
      prompt: t(
        "You defend with White and Black threatens mate on h1. Which move saves the game?",
        "Defiendes con blancas y las negras amenazan mate en h1. ¿Qué jugada salva la partida?",
      ),
      idea: t(
        "There is no time for a quiet move. The black king has no shelter.",
        "No hay tiempo para una jugada tranquila. El rey negro no tiene refugio.",
      ),
      explanation: t(
        "A check comes first, from the side on a3 or from behind on d1. Quiet moves allow the mate.",
        "Primero hay que dar jaque: desde el costado en a3 o desde atrás en d1. Las jugadas tranquilas permiten el mate.",
      ),
      solutions: ["Ra3+", "Rd1+"],
    },
    {
      id: "endgames-philidor/from-behind",
      stage: "transfer",
      fen: "6R1/8/8/8/8/2kp4/r7/3K4 w - - 0 1",
      prompt: t(
        "The black pawn is already on d3 and mate on a1 is threatened. What is White's only defense?",
        "El peón negro ya está en d3 y hay amenaza de mate en a1. ¿Cuál es la única defensa blanca?",
      ),
      idea: t(
        "The pawn no longer covers its king. Use the distance of your rook.",
        "El peón ya no protege a su rey. Aprovecha la distancia de tu torre.",
      ),
      explanation: t(
        "The rook checks from the far end of the c-file. The black king cannot hide without leaving the d-pawn.",
        "La torre da jaque desde el otro extremo de la columna c. El rey negro no puede esconderse sin abandonar el peón d.",
      ),
      solutions: ["Rc8+"],
    },
  ],
  summary: t(
    "Third rank first. When the pawn steps onto it, go far behind and check.",
    "Primero la tercera fila. Cuando el peón la pisa, vete lejos por detrás y da jaques.",
  ),
};
