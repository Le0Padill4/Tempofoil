import { text as t } from "../../../../domain/pedagogy/contracts.ts";
import type { Lesson } from "../../../../domain/pedagogy/curriculum.ts";

export const kingPawn: Lesson = {
  id: "endgames-king-and-pawn",
  module: "endgames",
  title: t("King and pawn against king", "Rey y peón contra rey"),
  objectives: [
    t(
      "Place your king in front of your pawn before advancing it.",
      "Colocar tu rey delante del peón antes de avanzarlo.",
    ),
    t("Defend by retreating to the right square.", "Defender retrocediendo a la casilla correcta."),
  ],
  prerequisites: ["fundamentals-promotion", "fundamentals-stalemate"],
  concepts: ["king-activity", "key-squares", "stalemate"],
  difficulty: 2,
  minutes: 14,
  intro: [
    t(
      "One extra pawn often decides a game, because it can become a queen. But with only kings left, the pawn alone is not enough.",
      "Un peón de más decide muchas partidas, porque puede convertirse en dama. Pero cuando solo quedan los reyes, el peón por sí solo no basta.",
    ),
    t(
      "The attacker wants the king in front of the pawn, clearing its road. If the king walks behind the pawn, the defender usually blocks it.",
      "El atacante quiere el rey delante del peón, abriéndole camino. Si el rey va detrás, el defensor casi siempre logra bloquearlo.",
    ),
    t(
      "Useful test: when the pawn reaches the seventh rank without giving check, the attacker normally wins. When it arrives with check, the defender usually holds. Pawns on the a-file and h-file are an exception: they are much harder to win.",
      "Una prueba útil: si el peón llega a la séptima fila sin dar jaque, normalmente gana el atacante. Si llega con jaque, el defensor suele aguantar. Los peones de las columnas a y h son una excepción: cuesta mucho más ganar con ellos.",
    ),
  ],
  examples: [
    {
      id: "endgames-king-and-pawn/king-ahead",
      fen: "4k3/8/4K3/4P3/8/8/8/8 w - - 0 1",
      prompt: t(
        "The white king stands on the sixth rank, in front of the pawn.",
        "El rey blanco está en la sexta fila, delante de su peón.",
      ),
      line: ["Kd6", "Kd8", "e6", "Ke8", "e7", "Kf7", "Kd7"],
      notes: [
        t("The king steps aside to let the pawn pass.", "El rey se aparta para dejar pasar al peón."),
        t("Black stays in front as long as possible.", "Las negras se quedan delante todo lo posible."),
        t("Now the pawn advances.", "Ahora avanza el peón."),
        t("Black blocks again.", "Las negras vuelven a bloquear."),
        t("The pawn reaches the seventh rank without check.", "El peón llega a la séptima fila sin jaque."),
        t(
          "The only legal move: the king must leave the road.",
          "La única jugada legal: el rey tiene que dejar el camino libre.",
        ),
        t(
          "The white king controls e8 and the pawn will promote.",
          "El rey blanco controla e8 y el peón coronará.",
        ),
      ],
      squares: ["d7", "e8"],
      explanation: t(
        "With the king on the sixth rank in front of a pawn on the fifth, White wins no matter who moves. This does not work with a rook pawn.",
        "Con el rey en la sexta fila delante de un peón en la quinta, las blancas ganan sin importar a quién le toque. Esto no funciona con un peón de torre.",
      ),
    },
    {
      id: "endgames-king-and-pawn/king-behind",
      fen: "4k3/8/4P3/4K3/8/8/8/8 w - - 0 1",
      prompt: t("Here the pawn is ahead of its king.", "Aquí el peón va por delante de su rey."),
      line: ["Kd6", "Kd8", "e7+", "Ke8", "Ke6"],
      notes: [
        t(
          "White tries to help the pawn from the side.",
          "Las blancas intentan ayudar al peón desde un lado.",
        ),
        t(
          "Black stands in front of the white king. This is the only move that holds.",
          "Las negras se ponen frente al rey blanco. Es la única jugada que aguanta.",
        ),
        t("The pawn arrives with check.", "El peón llega con jaque."),
        t("The king blocks the promotion square.", "El rey bloquea la casilla de coronación."),
        t(
          "This protects the pawn, but Black has no legal move.",
          "Esto protege el peón, pero las negras no tienen jugadas legales.",
        ),
      ],
      squares: ["e8", "e7"],
      explanation: t(
        "Stalemate. Any other last move loses the pawn. A pawn that runs ahead of its king is easy to stop.",
        "Ahogado. Cualquier otra última jugada pierde el peón. Un peón que corre por delante de su rey es fácil de frenar.",
      ),
    },
  ],
  demonstration: {
    id: "endgames-king-and-pawn/demo",
    fen: "8/8/8/8/3p4/3k4/8/3K4 b - - 0 1",
    prompt: t(
      "You play Black. Your king is in front of the pawn: escort it to the first rank.",
      "Juegas con negras. Tu rey está delante del peón: acompáñalo hasta la primera fila.",
    ),
    line: ["Kc3", "Kc1", "d3", "Kd1", "d2", "Ke2", "Kc2"],
    notes: [
      t("Step aside and keep control of d2.", "Apártate sin dejar de controlar d2."),
      t("White stands in front of your king.", "Las blancas se colocan frente a tu rey."),
      t("The pawn moves up.", "El peón avanza."),
      t("White blocks.", "Las blancas bloquean."),
      t(
        "To the seventh rank of Black's pawn, without check.",
        "A la séptima fila del peón negro, sin jaque.",
      ),
      t("White must leave.", "Las blancas tienen que salir."),
      t("The king guards d1. The pawn will be a queen.", "El rey controla d1. El peón será dama."),
    ],
    explanation: t(
      "Same plan with either color: king first, pawn second.",
      "El mismo plan con cualquier color: primero el rey, después el peón.",
    ),
  },
  exercises: [
    {
      id: "endgames-king-and-pawn/no-check",
      stage: "guided",
      fen: "4k3/8/3KP3/8/8/8/8/8 w - - 0 1",
      prompt: t("Only one move wins here. Which one?", "Aquí solo gana una jugada. ¿Cuál?"),
      idea: t(
        "Ask whether the pawn would arrive with check or without check.",
        "Pregúntate si el peón llegaría con jaque o sin jaque.",
      ),
      explanation: t(
        "The pawn reaches the seventh rank without check. Black must play Kf7, and Kd7 secures the promotion. If White waits, Black gets in front of the king and holds.",
        "El peón llega a la séptima fila sin jaque. Las negras deben jugar Kf7, y Kd7 asegura la coronación. Si las blancas esperan, las negras se ponen frente al rey y aguantan.",
      ),
      solutions: ["e7"],
      line: ["e7", "Kf7", "Kd7"],
    },
    {
      id: "endgames-king-and-pawn/step-back",
      stage: "independent",
      fen: "8/4k3/4P3/4K3/8/8/8/8 b - - 0 1",
      prompt: t(
        "You defend with Black and must step back. Where to?",
        "Defiendes con negras y tienes que retroceder. ¿A dónde?",
      ),
      idea: t(
        "After White's king comes up on one side, you want to answer by standing in front of it.",
        "Cuando el rey blanco suba por un lado, quieres responder poniéndote frente a él.",
      ),
      explanation: t(
        "Straight back is the only draw. Then Kd6 is met by Kd8 and Kf6 by Kf8. After Kd8 White plays Kd6, after Kf8 White plays Kf6, and the pawn advances without check.",
        "Retroceder en línea recta es la única forma de hacer tablas. Así, a Kd6 respondes Kd8 y a Kf6 respondes Kf8. Con Kd8 las blancas juegan Kd6, con Kf8 juegan Kf6, y el peón avanza sin jaque.",
      ),
      solutions: ["Ke8"],
    },
    {
      id: "endgames-king-and-pawn/sixth-rank",
      stage: "independent",
      fen: "2k5/8/3K4/2P5/8/8/8/8 w - - 0 1",
      prompt: t("The pawn is not in a hurry. Which move wins?", "El peón no tiene prisa. ¿Qué jugada gana?"),
      idea: t(
        "Remember who should walk first: the king or the pawn.",
        "Recuerda quién debe caminar primero: el rey o el peón.",
      ),
      explanation: t(
        "The king goes to the sixth rank in front of its pawn. If the pawn advances first, Black answers Kd8 and draws.",
        "El rey se pone en la sexta fila delante de su peón. Si avanza primero el peón, las negras responden Kd8 y hacen tablas.",
      ),
      solutions: ["Kc6"],
    },
    {
      id: "endgames-king-and-pawn/white-defends",
      stage: "independent",
      fen: "8/8/8/8/4k3/4p3/4K3/8 w - - 0 1",
      prompt: t(
        "Now White defends against the pawn on e3. Which retreat holds the draw?",
        "Ahora las blancas defienden contra el peón de e3. ¿Qué retirada mantiene las tablas?",
      ),
      idea: t(
        "Keep the choice open until the black king shows its side.",
        "Mantén abierta la elección hasta que el rey negro muestre su lado.",
      ),
      explanation: t(
        "On e1 White can answer Kd3 with Kd1 and Kf3 with Kf1. From d1 or f1 the black king gets there first.",
        "Desde e1 las blancas responden a Kd3 con Kd1 y a Kf3 con Kf1. Desde d1 o f1, el rey negro llega antes.",
      ),
      solutions: ["Ke1"],
    },
    {
      id: "endgames-king-and-pawn/hold-the-front",
      stage: "assessment",
      fen: "8/3k4/8/3KP3/8/8/8/8 b - - 0 1",
      prompt: t(
        "Black to move. Find the only move that saves the game.",
        "Juegan negras. Encuentra la única jugada que salva la partida.",
      ),
      idea: t(
        "The white king wants a square in front of its pawn. Block the road and deny it.",
        "El rey blanco quiere una casilla delante de su peón. Bloquea el camino e impídeselo.",
      ),
      explanation: t(
        "In front of the pawn, the king covers d6, e6 and f6. After e6 Black goes back to e8. Any other move lets White's king reach the sixth rank.",
        "Delante del peón, el rey controla d6, e6 y f6. Después de e6, las negras vuelven a e8. Cualquier otra jugada deja que el rey blanco llegue a la sexta fila.",
      ),
      solutions: ["Ke7"],
    },
    {
      id: "endgames-king-and-pawn/simplify",
      stage: "transfer",
      fen: "3kr3/8/8/3K4/3P4/8/8/4R3 w - - 0 1",
      prompt: t(
        "There are still rooks on the board. Which move leads to a pawn ending you know how to win?",
        "Todavía hay torres en el tablero. ¿Qué jugada lleva a un final de peones que sabes ganar?",
      ),
      idea: t(
        "Imagine the board without rooks. Where is your king compared with your pawn?",
        "Imagina el tablero sin torres. ¿Dónde está tu rey respecto a tu peón?",
      ),
      explanation: t(
        "After the exchange and Kxe8, White's king is in front of the pawn and reaches c6 or e6. Every other move lets Black keep the rook and draw.",
        "Después del cambio y Kxe8, el rey blanco está delante del peón y llega a c6 o e6. Con cualquier otra jugada las negras conservan la torre y hacen tablas.",
      ),
      solutions: ["Rxe8+"],
    },
  ],
  summary: t(
    "Attack: king in front, pawn behind. Defense: stay in front of the pawn and step straight back.",
    "Al atacar: rey delante, peón detrás. Al defender: quédate delante del peón y retrocede en línea recta.",
  ),
};

export const opposition: Lesson = {
  id: "endgames-opposition",
  module: "endgames",
  title: t("The opposition", "La oposición"),
  objectives: [
    t(
      "Take the opposition to make the enemy king give way.",
      "Tomar la oposición para obligar al rey rival a ceder el paso.",
    ),
    t("Know when the opposition is not enough.", "Saber cuándo la oposición no alcanza."),
  ],
  prerequisites: ["endgames-king-and-pawn"],
  concepts: ["opposition"],
  difficulty: 2,
  minutes: 15,
  intro: [
    t(
      "Two kings are in opposition when they stand on the same line with exactly one square between them. The side that does not have to move has the opposition.",
      "Dos reyes están en oposición cuando están en la misma línea con exactamente una casilla entre ellos. Tiene la oposición el bando al que no le toca mover.",
    ),
    t(
      "It matters because the king that must move has to step aside. Then the other king advances.",
      "Importa porque el rey que tiene que mover debe apartarse. Entonces el otro rey avanza.",
    ),
    t(
      "There is also a distant opposition, with three or five squares between the kings. It often becomes the normal one.",
      "También existe la oposición distante, con tres o cinco casillas entre los reyes. Muchas veces se transforma en la normal.",
    ),
    t(
      "The opposition is a tool, not a goal. With a rook pawn it often wins nothing, and a king already in front of its pawn on the sixth rank does not need it.",
      "La oposición es una herramienta, no un objetivo. Con un peón de torre muchas veces no gana nada, y un rey que ya está en la sexta fila delante de su peón no la necesita.",
    ),
  ],
  examples: [
    {
      id: "endgames-opposition/take-it",
      fen: "8/3k4/8/8/3KP3/8/8/8 w - - 0 1",
      prompt: t(
        "White to move can put the kings face to face.",
        "Las blancas mueven y pueden poner los reyes frente a frente.",
      ),
      line: ["Kd5", "Kc7", "Ke6", "Kd8", "Kf7"],
      notes: [
        t(
          "Opposition: the kings are on d5 and d7, and Black must move.",
          "Oposición: los reyes están en d5 y d7, y les toca a las negras.",
        ),
        t("Black gives way to one side.", "Las negras ceden hacia un lado."),
        t("White advances on the other side.", "Las blancas avanzan por el otro lado."),
        t("Black hurries back towards e8.", "Las negras vuelven deprisa hacia e8."),
        t(
          "The king controls e8 and the whole road e6, e7, e8 is safe.",
          "El rey controla e8 y todo el camino e6, e7, e8 queda seguro.",
        ),
      ],
      squares: ["d5", "d7"],
      explanation: t(
        "The white king passed only because Black had to move.",
        "El rey blanco pudo pasar solo porque las negras tenían que mover.",
      ),
    },
    {
      id: "endgames-opposition/who-moves",
      fen: "8/8/4k3/8/4K3/4P3/8/8 b - - 0 1",
      prompt: t(
        "With Black to move White wins. With White to move it would be a draw.",
        "Si mueven las negras, ganan las blancas. Si movieran las blancas, serían tablas.",
      ),
      line: ["Kd6", "Kf5", "Ke7", "Ke5"],
      notes: [
        t("Black must step aside.", "Las negras tienen que apartarse."),
        t("White passes on the free side.", "Las blancas pasan por el lado libre."),
        t("Black returns to the front of the pawn.", "Las negras vuelven delante del peón."),
        t("White takes the opposition again.", "Las blancas toman otra vez la oposición."),
      ],
      squares: ["e4", "e6"],
      explanation: t(
        "The same position has two results depending on who moves. That is why you count moves before you push a pawn.",
        "La misma posición tiene dos resultados según a quién le toque. Por eso hay que contar las jugadas antes de mover un peón.",
      ),
    },
    {
      id: "endgames-opposition/rook-pawn",
      fen: "k7/8/K7/P7/8/8/8/8 b - - 0 1",
      prompt: t(
        "White has the opposition, but the pawn is on the a-file.",
        "Las blancas tienen la oposición, pero el peón está en la columna a.",
      ),
      line: ["Kb8", "Kb6", "Ka8", "a6", "Kb8", "a7+", "Ka8"],
      notes: [
        t("Black steps out of the corner.", "Las negras salen de la esquina."),
        t("White takes the opposition again.", "Las blancas vuelven a tomar la oposición."),
        t("Black simply returns.", "Las negras simplemente regresan."),
        t("The pawn moves up.", "El peón avanza."),
        t("Out again.", "Otra vez fuera."),
        t("The pawn arrives with check.", "El peón llega con jaque."),
        t(
          "White must leave the pawn or give stalemate with Ka6.",
          "Las blancas deben abandonar el peón o ahogar con Ka6.",
        ),
      ],
      squares: ["a8", "b8"],
      explanation: t(
        "At the edge there is no second side to pass through. The defender in the corner draws.",
        "En el borde no hay un segundo lado por donde pasar. El defensor que está en la esquina hace tablas.",
      ),
    },
  ],
  demonstration: {
    id: "endgames-opposition/demo",
    fen: "8/8/8/2kp4/8/8/3K4/8 b - - 0 1",
    prompt: t(
      "You play Black. Take the opposition and lead your king past White's.",
      "Juegas con negras. Toma la oposición y haz pasar tu rey.",
    ),
    line: ["Kd4", "Kc2", "Ke3", "Kd1", "Kd3"],
    notes: [
      t(
        "The kings face each other on the d-file and White must move.",
        "Los reyes se enfrentan en la columna d y les toca a las blancas.",
      ),
      t("White gives way on the queenside.", "Las blancas ceden hacia el flanco de dama."),
      t("You pass on the other side.", "Tú pasas por el otro lado."),
      t("White blocks the d-file.", "Las blancas bloquean la columna d."),
      t(
        "Opposition again. Your king stands in front of the pawn.",
        "Otra vez la oposición. Tu rey está delante del peón.",
      ),
    ],
    explanation: t(
      "Take the opposition, wait for the king to step aside, and advance on the other side.",
      "Toma la oposición, espera a que el rey se aparte y avanza por el otro lado.",
    ),
  },
  exercises: [
    {
      id: "endgames-opposition/e-file",
      stage: "guided",
      fen: "8/4k3/8/8/3KP3/8/8/8 w - - 0 1",
      prompt: t("Which king move makes Black give way?", "¿Qué jugada de rey obliga a las negras a ceder?"),
      idea: t(
        "Same line, one square between the kings, and the opponent to move.",
        "Misma línea, una casilla entre los reyes y que le toque al rival.",
      ),
      explanation: t(
        "The kings stand on e5 and e7 with Black to move. If the king goes to d5 instead, Black takes the opposition with Kd7.",
        "Los reyes quedan en e5 y e7 y les toca a las negras. Si el rey va a d5, son las negras las que toman la oposición con Kd7.",
      ),
      solutions: ["Ke5"],
    },
    {
      id: "endgames-opposition/save-the-draw",
      stage: "independent",
      fen: "8/8/8/3kp3/8/5K2/8/8 w - - 0 1",
      prompt: t(
        "Black threatens to walk in front of the pawn. Which move draws?",
        "Las negras amenazan con pasar delante del peón. ¿Qué jugada hace tablas?",
      ),
      idea: t(
        "Prepare to answer each step of the black king by facing it.",
        "Prepárate para responder a cada paso del rey negro poniéndote frente a él.",
      ),
      explanation: t(
        "From e3 the king covers d4 and blocks the road of the pawn. If the black king goes around, White is ready to face it. All other moves lose.",
        "Desde e3 el rey blanco controla d4 y bloquea el camino del peón. Si el rey negro da un rodeo, las blancas están listas para enfrentarlo. Todas las demás jugadas pierden.",
      ),
      solutions: ["Ke3"],
    },
    {
      id: "endgames-opposition/distant",
      stage: "independent",
      fen: "4k3/8/8/8/4PK2/8/8/8 b - - 0 1",
      prompt: t(
        "The kings are far apart. Which Black move holds the draw?",
        "Los reyes están lejos. ¿Qué jugada negra mantiene las tablas?",
      ),
      idea: t(
        "Count the squares between the kings on a file. You want three, with White to move.",
        "Cuenta las casillas entre los reyes en una columna. Quieres tres y que les toque a las blancas.",
      ),
      explanation: t(
        "On f8 Black has the distant opposition. Kf5 is met by Kf7 and Ke5 by Ke7. After any other move White takes the opposition and wins.",
        "En f8 las negras tienen la oposición distante. A Kf5 responden Kf7 y a Ke5 responden Ke7. Con cualquier otra jugada, las blancas toman la oposición y ganan.",
      ),
      solutions: ["Kf8"],
    },
    {
      id: "endgames-opposition/f-pawn",
      stage: "independent",
      fen: "8/4k3/8/8/4KP2/8/8/8 w - - 0 1",
      prompt: t(
        "You have three forward squares for the king. Which one wins?",
        "Tu rey puede avanzar a varias casillas. ¿Cuál gana?",
      ),
      idea: t(
        "Do not run towards your pawn. Face the enemy king.",
        "No corras hacia tu peón. Enfréntate al rey rival.",
      ),
      explanation: t(
        "With the kings on e5 and e7 Black must give way. If the king goes to f5, Black answers Kf7 and has the opposition.",
        "Con los reyes en e5 y e7, las negras tienen que ceder. Si el rey va a f5, las negras responden Kf7 y tienen la oposición.",
      ),
      solutions: ["Ke5"],
    },
    {
      id: "endgames-opposition/long-look",
      stage: "assessment",
      fen: "5k2/8/8/8/3KP3/8/8/8 b - - 0 1",
      prompt: t(
        "Black to move. Find the only move that does not lose.",
        "Juegan negras. Encuentra la única jugada que no pierde.",
      ),
      idea: t(
        "Check what you would answer to each of White's three advances.",
        "Comprueba qué responderías a cada uno de los tres avances blancos.",
      ),
      explanation: t(
        "From e8 Black meets Kd5 with Kd7, Ke5 with Ke7 and Kc5 with Ke7. Any other move lets White take the opposition.",
        "Desde e8 las negras responden a Kd5 con Kd7, a Ke5 con Ke7 y a Kc5 con Ke7. Cualquier otra jugada permite a las blancas tomar la oposición.",
      ),
      solutions: ["Ke8"],
    },
    {
      id: "endgames-opposition/blocked-pawns",
      stage: "transfer",
      fen: "8/5k2/6p1/6P1/4K3/8/8/8 w - - 0 1",
      prompt: t(
        "The pawns are blocked, so only the kings can move. How does White start winning the g6 pawn?",
        "Los peones están bloqueados y solo se mueven los reyes. ¿Cómo empiezan las blancas a ganar el peón de g6?",
      ),
      idea: t(
        "The direct approach gives Black the opposition. Come from further away.",
        "Acercarse directamente les da la oposición a las negras. Acércate dando un rodeo.",
      ),
      explanation: t(
        "After Kd5 Ke7 Ke5 the kings face each other and Black must give way. If White plays Ke5 at once, Black answers Ke7 and holds.",
        "Después de Kd5 Ke7 Ke5, los reyes quedan frente a frente y las negras tienen que ceder. Si las blancas juegan Ke5 enseguida, las negras responden Ke7 y aguantan.",
      ),
      solutions: ["Kd5"],
      line: ["Kd5", "Ke7", "Ke5"],
    },
  ],
  summary: t(
    "Same line, one square between, opponent to move: that is the opposition. Use it to pass, and remember the rook pawn exception.",
    "Misma línea, una casilla en medio y mueve el rival: esa es la oposición. Úsala para pasar y recuerda la excepción del peón de torre.",
  ),
};

export const keySquares: Lesson = {
  id: "endgames-key-squares",
  module: "endgames",
  title: t("Key squares", "Casillas clave"),
  objectives: [
    t("Name the key squares of any pawn.", "Nombrar las casillas clave de cualquier peón."),
    t(
      "Choose the king's route to reach or defend them.",
      "Elegir la ruta del rey para alcanzarlas o defenderlas.",
    ),
  ],
  prerequisites: ["endgames-opposition"],
  concepts: ["key-squares", "opposition"],
  difficulty: 2,
  minutes: 15,
  intro: [
    t(
      "The key squares of a pawn are the ones that win when the attacking king reaches them, no matter who moves next.",
      "Las casillas clave de un peón son aquellas que dan la victoria cuando el rey atacante las alcanza, sin importar a quién le toque.",
    ),
    t(
      "For a pawn that has not crossed the middle, they are three squares two ranks ahead. A pawn on e4 has d6, e6 and f6. A pawn on d2 has c4, d4 and e4.",
      "Para un peón que no ha pasado la mitad del tablero, son tres casillas situadas dos filas más adelante. Un peón en e4 tiene d6, e6 y f6. Un peón en d2 tiene c4, d4 y e4.",
    ),
    t(
      "On the fifth rank the squares one rank ahead are key squares too. The rook pawn is different: for an a-pawn they are b7 and b8, and the defender draws if his king reaches the corner area first.",
      "En la quinta fila también son clave las casillas de la fila siguiente. El peón de torre es distinto: para un peón a son b7 y b8, y el defensor hace tablas si su rey llega antes a la zona de la esquina.",
    ),
  ],
  examples: [
    {
      id: "endgames-key-squares/e4-pawn",
      fen: "8/1k6/8/8/4P3/3K4/8/8 w - - 0 1",
      prompt: t(
        "The pawn on e4 has the key squares d6, e6 and f6.",
        "El peón de e4 tiene las casillas clave d6, e6 y f6.",
      ),
      line: ["Kd4", "Kc6", "Ke5", "Kd7", "Kf6"],
      notes: [
        t("The king walks ahead of the pawn.", "El rey camina por delante del peón."),
        t("Black comes closer.", "Las negras se acercan."),
        t("White touches d6, e6 and f6 at the same time.", "Las blancas tocan d6, e6 y f6 a la vez."),
        t("Black covers d6 and e6, but not f6.", "Las negras cubren d6 y e6, pero no f6."),
        t(
          "A key square is reached. The pawn will promote.",
          "Se alcanzó una casilla clave. El peón coronará.",
        ),
      ],
      squares: ["d6", "e6", "f6"],
      explanation: t(
        "The defender could not guard three squares at once.",
        "El defensor no pudo vigilar las tres casillas a la vez.",
      ),
    },
    {
      id: "endgames-key-squares/a-pawn",
      fen: "3k4/8/2K5/P7/8/8/8/8 w - - 0 1",
      prompt: t("With an a-pawn White aims for b7.", "Con un peón a, las blancas buscan b7."),
      line: ["Kb7", "Kd7", "a6"],
      notes: [
        t(
          "The key square keeps the black king away from a8, b8 and c8.",
          "La casilla clave mantiene al rey negro lejos de a8, b8 y c8.",
        ),
        t("Black cannot come closer.", "Las negras no pueden acercarse más."),
        t("Now the pawn runs.", "Ahora corre el peón."),
      ],
      squares: ["b7", "b8"],
      explanation: t(
        "If the black king reached a8, or stood on c8 with White's king on a7, it would be a draw.",
        "Si el rey negro llegara a a8, o estuviera en c8 con el rey blanco en a7, serían tablas.",
      ),
    },
  ],
  demonstration: {
    id: "endgames-key-squares/demo",
    fen: "8/8/2k5/8/8/8/3PK3/8 w - - 0 1",
    prompt: t(
      "Your pawn on d2 has the key squares c4, d4 and e4. Reach one of them.",
      "Tu peón de d2 tiene las casillas clave c4, d4 y e4. Llega a una de ellas.",
    ),
    line: ["Ke3", "Kd5", "Kd3", "Kc5", "Ke4"],
    notes: [
      t("Go forward without blocking your options.", "Avanza sin perder opciones."),
      t("Black guards c4, d4 and e4.", "Las negras vigilan c4, d4 y e4."),
      t("Opposition: Black has to choose a side.", "Oposición: las negras tienen que elegir un lado."),
      t("Black covers c4 and d4.", "Las negras cubren c4 y d4."),
      t("The third key square is free.", "La tercera casilla clave está libre."),
    ],
    explanation: t(
      "Key squares tell you where to go. The opposition helps you get there.",
      "Las casillas clave te dicen a dónde ir. La oposición te ayuda a llegar.",
    ),
  },
  exercises: [
    {
      id: "endgames-key-squares/name-them",
      stage: "guided",
      fen: "8/5k2/8/8/2P5/2K5/8/8 w - - 0 1",
      prompt: t(
        "Which are the key squares of the pawn on c4?",
        "¿Cuáles son las casillas clave del peón de c4?",
      ),
      idea: t(
        "The pawn has not crossed the middle of the board. Count two ranks ahead.",
        "El peón no ha pasado la mitad del tablero. Cuenta dos filas hacia adelante.",
      ),
      explanation: t(
        "Two ranks ahead of c4 is the sixth rank: b6, c6 and d6. If the white king reaches any of them, White wins.",
        "Dos filas por delante de c4 está la sexta: b6, c6 y d6. Si el rey blanco llega a cualquiera de ellas, las blancas ganan.",
      ),
      options: [
        { id: "fifth", text: t("b5, c5 and d5", "b5, c5 y d5") },
        { id: "sixth", text: t("b6, c6 and d6", "b6, c6 y d6") },
        { id: "seventh", text: t("b7, c7 and d7", "b7, c7 y d7") },
      ],
      correct: "sixth",
    },
    {
      id: "endgames-key-squares/e3-route",
      stage: "independent",
      fen: "8/2k5/8/8/8/3KP3/8/8 w - - 0 1",
      prompt: t(
        "The pawn stands on e3. Which king move is the only one that wins?",
        "El peón está en e3. ¿Qué jugada de rey es la única que gana?",
      ),
      idea: t(
        "Name the three key squares first. Then see which one is hardest for Black to cover.",
        "Nombra primero las tres casillas clave. Luego mira cuál le cuesta más cubrir a las negras.",
      ),
      explanation: t(
        "The key squares are d5, e5 and f5. From e4 the king touches all three, and Black arrives too late. After Kd4 Black answers Kd6 and holds.",
        "Las casillas clave son d5, e5 y f5. Desde e4 el rey toca las tres y las negras llegan tarde. Después de Kd4, las negras responden Kd6 y aguantan.",
      ),
      solutions: ["Ke4"],
    },
    {
      id: "endgames-key-squares/black-guards",
      stage: "independent",
      fen: "8/8/2k5/8/8/8/3PK3/8 b - - 0 1",
      prompt: t(
        "Now Black moves first. Which move guards all the key squares of the d2 pawn?",
        "Ahora mueven primero las negras. ¿Qué jugada vigila todas las casillas clave del peón de d2?",
      ),
      idea: t(
        "Wait at a distance: you want to answer the white king by facing it.",
        "Espera a distancia: quieres responder al rey blanco poniéndote frente a él.",
      ),
      explanation: t(
        "From d6 Black answers Kd3 with Kd5 and Ke3 with Ke5. If Black goes to d5 at once, White replies Kd3 and takes the opposition.",
        "Desde d6 las negras responden a Kd3 con Kd5 y a Ke3 con Ke5. Si van enseguida a d5, las blancas juegan Kd3 y toman la oposición.",
      ),
      solutions: ["Kd6"],
    },
    {
      id: "endgames-key-squares/rook-pawn-defence",
      stage: "independent",
      fen: "8/3k4/1K6/P7/8/8/8/8 b - - 0 1",
      prompt: t(
        "White has an a-pawn. Which Black move draws?",
        "Las blancas tienen un peón a. ¿Qué jugada negra hace tablas?",
      ),
      idea: t(
        "Which squares does an a-pawn need? Do not let the white king have them.",
        "¿Qué casillas necesita un peón a? No dejes que el rey blanco las tenga.",
      ),
      explanation: t(
        "From c8 the king guards b7 and b8. White can only go to a7, and then Kc7 locks the white king in front of its own pawn.",
        "Desde c8 el rey vigila b7 y b8. Las blancas solo pueden ir a a7, y entonces Kc7 encierra al rey blanco delante de su propio peón.",
      ),
      solutions: ["Kc8"],
    },
    {
      id: "endgames-key-squares/rook-pawn-attack",
      stage: "independent",
      fen: "8/8/3k4/1K6/P7/8/8/8 w - - 0 1",
      prompt: t("White wins with one move only. Which one?", "Las blancas ganan con una sola jugada. ¿Cuál?"),
      idea: t(
        "Head for the key squares of the a-pawn and keep the black king out.",
        "Dirígete a las casillas clave del peón a y deja fuera al rey negro.",
      ),
      explanation: t(
        "From b6 the king will take b7 next. If the pawn moves first, Black plays Kc7 and reaches the corner in time.",
        "Desde b6 el rey ocupará b7 en la siguiente. Si avanza primero el peón, las negras juegan Kc7 y llegan a tiempo a la esquina.",
      ),
      solutions: ["Kb6"],
    },
    {
      id: "endgames-key-squares/far-pawn",
      stage: "assessment",
      fen: "8/2k5/8/8/1K2P3/8/8/8 w - - 0 1",
      prompt: t(
        "Your king is far from the e4 pawn. Which move still wins?",
        "Tu rey está lejos del peón de e4. ¿Qué jugada gana de todas formas?",
      ),
      idea: t(
        "The key squares are d6, e6 and f6. Do not walk backwards to the pawn.",
        "Las casillas clave son d6, e6 y f6. No retrocedas hacia el peón.",
      ),
      explanation: t(
        "With the kings on c5 and c7 Black must give way. After Kd7 White plays Kd5 and is still in opposition, right next to the key squares.",
        "Con los reyes en c5 y c7, las negras tienen que ceder. Después de Kd7, las blancas juegan Kd5 y siguen en oposición, junto a las casillas clave.",
      ),
      solutions: ["Kc5"],
      line: ["Kc5", "Kd7", "Kd5"],
    },
    {
      id: "endgames-key-squares/around-the-pawn",
      stage: "transfer",
      fen: "8/8/8/3k4/1p6/1P6/2K5/8 b - - 0 1",
      prompt: t(
        "Black wants to win the blocked pawn on b3. Which move starts the winning plan?",
        "Las negras quieren ganar el peón bloqueado de b3. ¿Qué jugada inicia el plan ganador?",
      ),
      idea: t(
        "A blocked pawn also has entry squares at its side. White guards the near ones, so go around.",
        "Un peón bloqueado también tiene casillas de entrada a su lado. Las blancas vigilan las cercanas, así que rodea.",
      ),
      explanation: t(
        "White answers Kd4 with Kd2 and holds. From e4 Black meets Kd2 with Kd4, and now White must move and let the king in.",
        "A Kd4 las blancas responden Kd2 y aguantan. Desde e4, las negras responden a Kd2 con Kd4, y ahora las blancas tienen que mover y dejar pasar al rey.",
      ),
      solutions: ["Ke4"],
    },
  ],
  summary: t(
    "First name the key squares, then choose the king's route. Rook pawns have only two, next to the corner.",
    "Primero nombra las casillas clave y después elige la ruta del rey. Los peones de torre solo tienen dos, junto a la esquina.",
  ),
};
