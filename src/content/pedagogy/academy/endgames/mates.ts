import { text as t } from "../../../../domain/pedagogy/contracts.ts";
import type { Lesson } from "../../../../domain/pedagogy/curriculum.ts";

export const queenMate: Lesson = {
  id: "endgames-queen-mate",
  module: "endgames",
  title: t("Mate with king and queen", "Mate de rey y dama"),
  objectives: [
    t(
      "Shrink the enemy king's space with the queen alone.",
      "Reducir el espacio del rey rival solo con la dama.",
    ),
    t(
      "Bring your king and finish without giving stalemate.",
      "Acercar tu rey y rematar sin ahogar al rival.",
    ),
  ],
  prerequisites: ["fundamentals-checkmate", "fundamentals-stalemate"],
  concepts: ["basic-mates", "stalemate"],
  difficulty: 1,
  minutes: 12,
  intro: [
    t(
      "The queen cannot give mate alone against a bare king. She builds a cage, and your king comes to help with the final blow.",
      "La dama sola no puede dar mate a un rey solitario. Ella construye una jaula y tu rey llega para ayudar en el golpe final.",
    ),
    t(
      "A simple method is the knight's distance: put the queen a knight's jump away from the enemy king. She takes many squares from him and he cannot attack her.",
      "Un método sencillo es la distancia de caballo: coloca la dama a un salto de caballo del rey rival. Le quita muchas casillas y él no puede atacarla.",
    ),
    t(
      "The danger is stalemate: the opponent has no legal move and is not in check. That is a draw. Before each quiet queen move, check that the enemy king still has a square.",
      "El peligro es el ahogado: el rival no tiene jugadas legales y no está en jaque. Eso es tablas. Antes de cada jugada tranquila de dama, comprueba que al rey rival le quede una casilla.",
    ),
  ],
  examples: [
    {
      id: "endgames-queen-mate/cage",
      fen: "8/8/8/4k3/8/8/8/K2Q4 w - - 0 1",
      prompt: t(
        "The black king stands in the center. The queen starts to build the cage.",
        "El rey negro está en el centro. La dama empieza a construir la jaula.",
      ),
      line: ["Qd3", "Kf4", "Qe2", "Kf5", "Qe3", "Kf6", "Qe4", "Kf7", "Qe5"],
      notes: [
        t(
          "From d3 to e5 there is a knight's jump. The d-file and the third rank are now closed.",
          "De d3 a e5 hay un salto de caballo. La columna d y la tercera fila quedan cerradas.",
        ),
        t("The king looks for room on the kingside.", "El rey busca espacio en el flanco de rey."),
        t(
          "Again a knight's jump, now from f4. The e-file is closed.",
          "Otra vez un salto de caballo, ahora desde f4. La columna e queda cerrada.",
        ),
        t("The king steps back.", "El rey retrocede."),
        t(
          "The queen follows and keeps the same distance.",
          "La dama lo sigue y mantiene la misma distancia.",
        ),
        t("The king steps back again.", "El rey vuelve a retroceder."),
        t("The fourth rank is closed.", "La cuarta fila queda cerrada."),
        t("The king is close to the edge.", "El rey ya está cerca del borde."),
        t(
          "The black king has only the top right corner left. Now the white king can walk over.",
          "Al rey negro solo le queda la esquina superior derecha. Ahora el rey blanco puede acercarse.",
        ),
      ],
      squares: ["d3", "e5"],
      explanation: t(
        "Without a single check, the queen pushed the king towards the corner. Checks would often let him run back to the center.",
        "Sin un solo jaque, la dama empujó al rey hacia la esquina. Con jaques, muchas veces podría volver al centro.",
      ),
    },
    {
      id: "endgames-queen-mate/stalemate",
      fen: "7k/3Q4/8/6K1/8/8/8/8 w - - 0 1",
      prompt: t(
        "White is winning, but one natural queen move spoils everything.",
        "Las blancas ganan, pero una jugada natural de dama lo arruina todo.",
      ),
      line: ["Qf7"],
      mistakes: [0],
      notes: [
        t(
          "The queen covers g8, g7 and h7, and she does not give check.",
          "La dama controla g8, g7 y h7, y no da jaque.",
        ),
      ],
      squares: ["g8", "g7", "h7"],
      explanation: t(
        "Black has no legal move and is not in check, so the game is a draw. With the king in the corner, a knight's jump away is too close. Kg6 wins instead: it threatens mate and leaves g8 free.",
        "Las negras no tienen jugadas legales y no están en jaque, así que son tablas. Con el rey en la esquina, un salto de caballo es demasiado cerca. En cambio, Kg6 gana: amenaza mate y deja libre g8.",
      ),
    },
  ],
  demonstration: {
    id: "endgames-queen-mate/demo",
    fen: "7k/8/8/8/8/3K4/6Q1/8 w - - 0 1",
    prompt: t(
      "The queen on g2 already locks the king on the h-file. Leave her there and bring your king.",
      "La dama de g2 ya encierra al rey en la columna h. Déjala ahí y trae tu rey.",
    ),
    line: ["Ke4", "Kh7", "Kf5", "Kh8", "Kf6", "Kh7", "Qg7#"],
    notes: [
      t(
        "The king starts walking. The queen does not need to move.",
        "El rey empieza a caminar. La dama no necesita moverse.",
      ),
      t("Black can only move along the h-file.", "Las negras solo pueden moverse por la columna h."),
      t("One step closer.", "Un paso más cerca."),
      t("Black waits.", "Las negras esperan."),
      t(
        "The square h7 is still free, so this is not stalemate.",
        "La casilla h7 sigue libre, así que no hay ahogado.",
      ),
      t("The only legal move.", "La única jugada legal."),
      t(
        "The king on f6 protects the queen, and she covers every escape.",
        "El rey de f6 protege la dama, y ella controla todas las salidas.",
      ),
    ],
    explanation: t(
      "Cage, king, mate: when the enemy king is locked on the edge, your king does the walking.",
      "Jaula, rey, mate: cuando el rey rival está encerrado en el borde, el que camina es tu rey.",
    ),
  },
  exercises: [
    {
      id: "endgames-queen-mate/protected",
      stage: "guided",
      fen: "8/8/8/8/8/2k5/4q3/K7 b - - 0 1",
      prompt: t(
        "You play Black and your king is already close. Which queen move gives mate?",
        "Juegas con negras y tu rey ya está cerca. ¿Qué jugada de dama da mate?",
      ),
      idea: t(
        "The queen can stand next to the enemy king if your own king protects her.",
        "La dama puede ponerse al lado del rey rival si tu propio rey la protege.",
      ),
      explanation: t(
        "The king on c3 protects b2, so the queen cannot be taken, and she attacks a1, a2 and b1. The check on e1 is weaker: White answers Ka2.",
        "El rey de c3 protege b2, así que la dama no puede ser capturada, y ella ataca a1, a2 y b1. El jaque en e1 es peor: las blancas responden Ka2.",
      ),
      solutions: ["Qb2#"],
    },
    {
      id: "endgames-queen-mate/king-first",
      stage: "independent",
      fen: "k7/8/8/3K4/8/8/8/1Q6 w - - 0 1",
      prompt: t(
        "Find mate in two. Which piece should move first?",
        "Encuentra el mate en dos. ¿Qué pieza debe mover primero?",
      ),
      idea: t(
        "The queen already closes the b-file. Who is missing for the final blow?",
        "La dama ya cierra la columna b. ¿Quién falta para el golpe final?",
      ),
      explanation: t(
        "The king reaches c6, from where it protects b7. Black can only play Ka7, and the protected queen gives mate on b7.",
        "El rey llega a c6 y desde ahí protege b7. Las negras solo pueden jugar Ka7, y la dama protegida da mate en b7.",
      ),
      solutions: ["Kc6"],
      line: ["Kc6", "Ka7", "Qb7#"],
      unique: false,
    },
    {
      id: "endgames-queen-mate/is-it-won",
      stage: "independent",
      fen: "k7/2Q5/8/8/3K4/8/8/8 b - - 0 1",
      prompt: t(
        "White has just put the queen on c7 and it is Black's turn. What is the result?",
        "Las blancas acaban de poner la dama en c7 y le toca a las negras. ¿Cuál es el resultado?",
      ),
      idea: t(
        "List the legal moves of the king before thinking about material.",
        "Haz la lista de jugadas legales del rey antes de pensar en el material.",
      ),
      explanation: t(
        "The queen covers a7, b7 and b8, but she does not attack a8. Black has no legal move and is not in check: stalemate.",
        "La dama controla a7, b7 y b8, pero no ataca a8. Las negras no tienen jugadas legales y no están en jaque: es ahogado.",
      ),
      options: [
        { id: "win", text: t("White wins: the king is caged.", "Ganan las blancas: el rey está enjaulado.") },
        { id: "draw", text: t("It is a draw.", "Son tablas.") },
        { id: "play", text: t("Black can still run away.", "Las negras todavía pueden escapar.") },
      ],
      correct: "draw",
      rule: { type: "verdict", expect: "draw" },
    },
    {
      id: "endgames-queen-mate/edge",
      stage: "independent",
      fen: "8/8/8/7k/4K3/8/6Q1/8 w - - 0 1",
      prompt: t(
        "Black is locked on the h-file. Which move prepares mate against both replies?",
        "Las negras están encerradas en la columna h. ¿Qué jugada prepara el mate contra las dos respuestas?",
      ),
      idea: t(
        "Bring help without taking the last free squares from the king.",
        "Trae ayuda sin quitarle al rey sus últimas casillas libres.",
      ),
      explanation: t(
        "From f5 the king supports both g6 and g4. After Kh6, Qg6 is mate. After Kh4, Qg4 is mate.",
        "Desde f5 el rey apoya tanto g6 como g4. Después de Kh6, Qg6 es mate. Después de Kh4, Qg4 es mate.",
      ),
      solutions: ["Kf5"],
      line: ["Kf5", "Kh6", "Qg6#"],
      unique: false,
    },
    {
      id: "endgames-queen-mate/quiet-queen",
      stage: "assessment",
      fen: "8/8/8/2K5/8/k7/8/4Q3 w - - 0 1",
      prompt: t(
        "Your king is well placed. Find the quiet move that forces mate next move.",
        "Tu rey está bien colocado. Encuentra la jugada tranquila que obliga al mate en la siguiente.",
      ),
      idea: t(
        "Close a whole file and leave the king exactly one square.",
        "Cierra una columna entera y déjale al rey exactamente una casilla.",
      ),
      explanation: t(
        "From b1 the queen closes the b-file and covers a2. Black must play Ka4, and there Qb4 or Qa2 is mate.",
        "Desde b1 la dama cierra la columna b y controla a2. Las negras deben jugar Ka4, y ahí Qb4 o Qa2 es mate.",
      ),
      solutions: ["Qb1"],
      line: ["Qb1", "Ka4", "Qb4#"],
      unique: false,
    },
    {
      id: "endgames-queen-mate/with-pawn",
      stage: "transfer",
      fen: "8/8/8/2Q5/8/1K6/p7/1k6 w - - 0 1",
      prompt: t(
        "Black's pawn is one step from promotion. How do you finish the game right now?",
        "El peón negro está a un paso de coronar. ¿Cómo terminas la partida ahora mismo?",
      ),
      idea: t(
        "Here your king already covers the escape squares. Attack along the edge from far away.",
        "Aquí tu rey ya controla las casillas de escape. Ataca por el borde desde lejos.",
      ),
      explanation: t(
        "The queen attacks along the first rank from g1. The king on b3 covers b2 and c2, and the pawn on a2 blocks its own king. Qc2+ lets the king go to a1.",
        "La dama ataca por la primera fila desde g1. El rey de b3 controla b2 y c2, y el peón de a2 estorba a su propio rey. Con Qc2+ el rey se va a a1.",
      ),
      solutions: ["Qg1#"],
    },
  ],
  summary: t(
    "Cage the king with the queen, bring your king, and always leave a free square until the mating move.",
    "Encierra al rey con la dama, acerca tu rey y deja siempre una casilla libre hasta la jugada de mate.",
  ),
};

export const rookMate: Lesson = {
  id: "endgames-rook-mate",
  module: "endgames",
  title: t("Mate with king and rook", "Mate de rey y torre"),
  objectives: [
    t(
      "Use the rook as a wall and the king as the attacker.",
      "Usar la torre como muro y el rey como atacante.",
    ),
    t(
      "Recognize the final position with the kings face to face.",
      "Reconocer la posición final con los reyes frente a frente.",
    ),
    t("Lose a move with the rook when it helps you.", "Perder un tiempo con la torre cuando te conviene."),
  ],
  prerequisites: ["endgames-queen-mate"],
  concepts: ["basic-mates", "king-activity"],
  difficulty: 2,
  minutes: 14,
  intro: [
    t(
      "A rook closes a whole rank or file, like a wall. The enemy king cannot cross it, but he can attack the rook on a diagonal.",
      "Una torre cierra una fila o una columna entera, como un muro. El rey rival no puede cruzarlo, pero sí puede atacar la torre en diagonal.",
    ),
    t(
      "Your king must do half of the work. Mate usually comes when the kings stand face to face with one square between them and the rook checks along the edge.",
      "Tu rey debe hacer la mitad del trabajo. El mate suele llegar cuando los reyes están frente a frente con una casilla entre ellos y la torre da jaque por el borde.",
    ),
    t(
      "Sometimes you want the opponent to move. Then make a waiting move: slide the rook along its wall without opening it.",
      "A veces quieres que mueva el rival. Entonces haz una jugada de espera: desliza la torre por su muro sin abrirlo.",
    ),
  ],
  examples: [
    {
      id: "endgames-rook-mate/pattern",
      fen: "4k3/8/4K3/8/8/8/8/R7 w - - 0 1",
      prompt: t(
        "The kings stand face to face on the e-file.",
        "Los reyes están frente a frente en la columna e.",
      ),
      line: ["Ra8#"],
      notes: [
        t(
          "The rook takes the last rank. The white king covers d7, e7 and f7.",
          "La torre toma la última fila. El rey blanco controla d7, e7 y f7.",
        ),
      ],
      squares: ["d7", "e7", "f7"],
      explanation: t(
        "Remember this picture. The whole method tries to reach it.",
        "Recuerda esta imagen. Todo el método busca llegar a ella.",
      ),
    },
    {
      id: "endgames-rook-mate/safe-distance",
      fen: "8/8/8/3K4/8/2R5/1k6/8 w - - 0 1",
      prompt: t(
        "The black king attacks the rook. Keep the wall on the third rank.",
        "El rey negro ataca la torre. Mantén el muro en la tercera fila.",
      ),
      line: ["Rh3", "Kc2", "Kd4", "Kd2", "Rh2+"],
      notes: [
        t(
          "The rook goes far away on the same rank. The wall is still closed.",
          "La torre se va lejos por la misma fila. El muro sigue cerrado.",
        ),
        t("The king walks towards the center.", "El rey camina hacia el centro."),
        t("The white king comes closer.", "El rey blanco se acerca."),
        t(
          "Now the kings are face to face, and it is White's turn.",
          "Ahora los reyes están frente a frente y le toca a las blancas.",
        ),
        t(
          "This is the moment to check: the black king has to go to the first rank.",
          "Este es el momento del jaque: el rey negro tiene que ir a la primera fila.",
        ),
      ],
      squares: ["c3", "h3"],
      explanation: t(
        "Check when the kings face each other. A check at another moment often only helps the enemy king to move.",
        "Da jaque cuando los reyes se enfrentan. Un jaque en otro momento muchas veces solo ayuda al rey rival a moverse.",
      ),
    },
  ],
  demonstration: {
    id: "endgames-rook-mate/demo",
    fen: "3k4/7R/4K3/8/8/8/8/8 w - - 0 1",
    prompt: t(
      "The wall is on the seventh rank. Waste a move with the rook and follow the king.",
      "El muro está en la séptima fila. Pierde un tiempo con la torre y sigue al rey.",
    ),
    line: ["Rg7", "Kc8", "Kd6", "Kb8", "Kc6", "Ka8", "Kb6", "Kb8", "Rg8#"],
    notes: [
      t(
        "A waiting move. If the king goes to e8, Rg8 is mate at once.",
        "Una jugada de espera. Si el rey va a e8, Rg8 es mate enseguida.",
      ),
      t("The king runs to the other side.", "El rey huye hacia el otro lado."),
      t("The white king follows one file behind.", "El rey blanco lo sigue una columna por detrás."),
      t("The king keeps running.", "El rey sigue huyendo."),
      t(
        "Still one file behind. Black will soon run out of board.",
        "Sigue una columna por detrás. A las negras pronto se les acaba el tablero.",
      ),
      t("The corner.", "La esquina."),
      t("Now b8 is the only free square.", "Ahora b8 es la única casilla libre."),
      t(
        "Black has to stand face to face with the white king.",
        "Las negras tienen que ponerse frente al rey blanco.",
      ),
      t("The same picture as in the first example.", "La misma imagen del primer ejemplo."),
    ],
    explanation: t(
      "The enemy king reaches the corner, must turn back, and walks into the face to face position.",
      "El rey rival llega a la esquina, tiene que volver y entra solo en la posición frente a frente.",
    ),
  },
  exercises: [
    {
      id: "endgames-rook-mate/waiting",
      stage: "guided",
      fen: "3k4/8/4K3/8/4R3/8/8/8 w - - 0 1",
      prompt: t(
        "Find mate in two: which rook move leaves Black a single reply?",
        "Encuentra el mate en dos: ¿qué jugada de torre deja a las negras una sola respuesta?",
      ),
      idea: t(
        "You want the black king in front of yours. Close the other side.",
        "Quieres al rey negro frente al tuyo. Cierra el otro lado.",
      ),
      explanation: t(
        "The rook closes the c-file from c4. Black must play Ke8, face to face with your king, and Rc8 is mate.",
        "La torre cierra la columna c desde c4. Las negras deben jugar Ke8, frente a tu rey, y Rc8 es mate.",
      ),
      solutions: ["Rc4"],
      line: ["Rc4", "Ke8", "Rc8#"],
      unique: false,
    },
    {
      id: "endgames-rook-mate/side-wall",
      stage: "independent",
      fen: "8/8/8/R4K2/7k/8/8/8 w - - 0 1",
      prompt: t(
        "The black king is on the edge. How do you force mate in two?",
        "El rey negro está en el borde. ¿Cómo fuerzas el mate en dos?",
      ),
      idea: t(
        "Build the wall on the side where the king would escape from yours.",
        "Levanta el muro por el lado donde el rey se escaparía del tuyo.",
      ),
      explanation: t(
        "The rook closes the third rank. The black king has only h5, face to face with yours, and Rh3 is mate.",
        "La torre cierra la tercera fila. Al rey negro solo le queda h5, frente al tuyo, y Rh3 es mate.",
      ),
      solutions: ["Ra3"],
      line: ["Ra3", "Kh5", "Rh3#"],
      unique: false,
    },
    {
      id: "endgames-rook-mate/black-attacks",
      stage: "independent",
      fen: "8/2r5/8/8/8/6k1/8/5K2 b - - 0 1",
      prompt: t(
        "Now you attack with Black. Which move forces mate on the next one?",
        "Ahora atacas con negras. ¿Qué jugada obliga al mate en la siguiente?",
      ),
      idea: t(
        "The white king wants to run to the center. Take that road away first.",
        "El rey blanco quiere correr al centro. Quítale primero ese camino.",
      ),
      explanation: t(
        "The rook closes the e-file. White has only Kg1, in front of your king on g3, and Re1 is mate.",
        "La torre cierra la columna e. A las blancas solo les queda Kg1, frente a tu rey de g3, y Re1 es mate.",
      ),
      solutions: ["Re7"],
      line: ["Re7", "Kg1", "Re1#"],
      unique: false,
    },
    {
      id: "endgames-rook-mate/careful",
      stage: "independent",
      fen: "1R6/8/8/8/8/K7/8/k7 b - - 0 1",
      prompt: t(
        "Black is to move with the rook on b8. What is the result?",
        "Les toca a las negras y la torre está en b8. ¿Cuál es el resultado?",
      ),
      idea: t(
        "A wall next to the corner can be too tight.",
        "Un muro pegado a la esquina puede quedar demasiado apretado.",
      ),
      explanation: t(
        "The rook covers b1 and b2, and the white king covers a2. Black is not in check and cannot move: stalemate.",
        "La torre controla b1 y b2, y el rey blanco controla a2. Las negras no están en jaque y no pueden mover: ahogado.",
      ),
      options: [
        { id: "white", text: t("White wins.", "Ganan las blancas.") },
        { id: "draw", text: t("It is a draw.", "Son tablas.") },
      ],
      correct: "draw",
      rule: { type: "verdict", expect: "draw" },
    },
    {
      id: "endgames-rook-mate/lift",
      stage: "assessment",
      fen: "2K5/k7/8/8/8/3R4/8/8 w - - 0 1",
      prompt: t(
        "Your king stands on the last rank. Where does the rook go to force mate in two?",
        "Tu rey está en la última fila. ¿A dónde va la torre para forzar el mate en dos?",
      ),
      idea: t(
        "Mate will come along the a-file. Which rank must be closed before that?",
        "El mate llegará por la columna a. ¿Qué fila hay que cerrar antes?",
      ),
      explanation: t(
        "The rook closes the sixth rank from d6. Your king covers b7 and b8, so Black can only play Ka8, and Ra6 is mate.",
        "La torre cierra la sexta fila desde d6. Tu rey controla b7 y b8, así que las negras solo pueden jugar Ka8, y Ra6 es mate.",
      ),
      solutions: ["Rd6"],
      line: ["Rd6", "Ka8", "Ra6#"],
      unique: false,
    },
    {
      id: "endgames-rook-mate/two-rooks",
      stage: "transfer",
      fen: "8/6k1/R7/1R6/8/8/8/K7 w - - 0 1",
      prompt: t(
        "With two rooks your king can stay at home. How do you give mate in two?",
        "Con dos torres tu rey puede quedarse en casa. ¿Cómo das mate en dos?",
      ),
      idea: t(
        "One rook is already a wall. Use the other one to push.",
        "Una torre ya es un muro. Usa la otra para empujar.",
      ),
      explanation: t(
        "The rook on a6 closes the sixth rank, so the check on the seventh sends the king to the last one. The rooks climb like a ladder and Ra8 is mate.",
        "La torre de a6 cierra la sexta fila, así que el jaque en la séptima manda al rey a la última. Las torres suben como por una escalera y Ra8 es mate.",
      ),
      solutions: ["Rb7+"],
      line: ["Rb7+", "Kg8", "Ra8#"],
      unique: false,
    },
  ],
  summary: t(
    "Rook as a wall, king face to face, check at that moment. If it is the wrong side's turn, wait with the rook.",
    "Torre como muro, rey frente a frente y jaque en ese momento. Si le toca al bando equivocado, espera con la torre.",
  ),
};
