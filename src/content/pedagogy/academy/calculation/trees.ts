import { text as t } from "../../../../domain/pedagogy/contracts.ts";
import type { Lesson } from "../../../../domain/pedagogy/curriculum.ts";

const defence: Lesson = {
  id: "calculation-defensive-resources",
  module: "calculation",
  title: t("Find the defence", "Encontrar la defensa"),
  objectives: [
    t(
      "Name the enemy threat before choosing a move.",
      "Nombrar la amenaza rival antes de elegir una jugada.",
    ),
    t("Prefer the defence that also attacks something.", "Preferir la defensa que además ataca algo."),
  ],
  prerequisites: ["calculation-candidate-moves"],
  concepts: ["defensive-resources", "candidate-moves"],
  difficulty: 3,
  minutes: 14,
  intro: [
    t(
      "Good defence starts with one sentence: he threatens this. Without it you cannot calculate.",
      "Una buena defensa empieza con una frase: él amenaza esto. Sin ella no puedes calcular.",
    ),
    t(
      "Then go through five answers: capture, block, move away, protect, or make a bigger threat.",
      "Después recorre cinco respuestas: capturar, tapar, irse, proteger o crear una amenaza mayor.",
    ),
    t(
      "Use the same work when you attack. After choosing your move, look for your opponent's best defence.",
      "Usa el mismo trabajo cuando atacas. Después de elegir tu jugada, busca la mejor defensa de tu rival.",
    ),
  ],
  examples: [
    {
      id: "calculation-defensive-resources/example-1",
      fen: "6k1/1p3ppp/1P1R4/4p3/r5PP/1QP2P2/rPK1qB2/8 w - - 1 32",
      prompt: t(
        "White is in check. The king moves lose at once. What else is there?",
        "Las blancas están en jaque. Las jugadas de rey pierden de inmediato. ¿Qué más hay?",
      ),
      line: ["Rd2", "Qxd2+", "Kxd2"],
      notes: [
        t(
          "The rook comes back from d6 and blocks. On b1 or c1 the king would be mated by Ra1.",
          "La torre vuelve desde d6 y tapa. En b1 o c1 el rey recibiría mate con Ra1.",
        ),
        t("Black gives the queen for the rook.", "Las negras dan la dama por la torre."),
        t(
          "White recaptures and has a queen against a rook.",
          "Las blancas recapturan y tienen dama contra torre.",
        ),
      ],
      squares: ["d6", "d2"],
      explanation: t(
        "There were only three legal moves. Checking each one to the end turned a scary position into a winning one.",
        "Solo había tres jugadas legales. Revisar cada una hasta el final convirtió una posición temible en una ganadora.",
      ),
      source: "lichess:NNM9U",
    },
  ],
  demonstration: {
    id: "calculation-defensive-resources/demo",
    fen: "5k2/4r3/1p3P2/5K2/6N1/p1P3P1/8/8 w - - 0 47",
    prompt: t(
      "White can win a rook, but a black pawn is running. Calculate both facts.",
      "Las blancas pueden ganar una torre, pero un peón negro corre. Calcula las dos cosas.",
    ),
    line: ["fxe7+", "Kxe7", "Ne3", "a2", "Nc2"],
    notes: [
      t("First the capture, with check.", "Primero la captura, con jaque."),
      t(
        "Black takes the pawn. Now it is White's move.",
        "Las negras capturan el peón. Ahora mueven las blancas.",
      ),
      t(
        "The threat is …a2 and …a1. The knight hurries back.",
        "La amenaza es …a2 y …a1. El caballo vuelve deprisa.",
      ),
      t("One step from promotion.", "A un paso de coronar."),
      t("Just in time: the knight controls a1.", "Justo a tiempo: el caballo controla a1."),
    ],
    explanation: t(
      "White counted before capturing: the pawn needs two moves and the knight also needs two. The defence was part of the calculation.",
      "Las blancas contaron antes de capturar: el peón necesita dos jugadas y el caballo también dos. La defensa era parte del cálculo.",
    ),
    source: "lichess:8Y7yp",
  },
  exercises: [
    {
      id: "calculation-defensive-resources/king-attacks-back",
      stage: "guided",
      fen: "4R3/8/3rp3/1k3p2/3K1P2/8/8/8 w - - 10 60",
      prompt: t(
        "The black rook gives check. Which king move defends and attacks?",
        "La torre negra da jaque. ¿Qué jugada de rey defiende y ataca?",
      ),
      idea: t(
        "Do not only run away. The king can hit the piece that checks.",
        "No te limites a huir. El rey puede atacar la pieza que da jaque.",
      ),
      solutions: ["Ke5"],
      line: ["Ke5", "Rd5+", "Kxe6"],
      source: "lichess:fCRD2",
      explanation: t(
        "From e5 the king attacks the rook on d6 and the pawn on e6. Black cannot save both. Going back to e3 or c3 would give up all the advantage.",
        "Desde e5 el rey ataca la torre de d6 y el peón de e6. Las negras no pueden salvar los dos. Volver a e3 o c3 regalaría toda la ventaja.",
      ),
    },
    {
      id: "calculation-defensive-resources/protect-and-approach",
      stage: "guided",
      fen: "3r1k1R/2N5/5p2/p7/1p6/n5P1/5P1P/6K1 b - - 2 35",
      prompt: t(
        "White gives check and also attacks the rook on d8 behind the king. How does Black hold everything?",
        "Las blancas dan jaque y también atacan la torre de d8 que está detrás del rey. ¿Cómo sostienen todo las negras?",
      ),
      idea: t(
        "Leave the last rank, but stay close to the rook.",
        "Sal de la última fila, pero quédate cerca de la torre.",
      ),
      solutions: ["Ke7"],
      line: ["Ke7", "Rh7+", "Kd6"],
      source: "lichess:AOkyk",
      explanation: t(
        "From e7 the king protects the rook. After the next check he goes to d6 and attacks the knight on c7. On f7 or g7 he would leave the rook alone.",
        "Desde e7 el rey protege la torre. Tras el siguiente jaque va a d6 y ataca el caballo de c7. En f7 o g7 dejaría sola a la torre.",
      ),
    },
    {
      id: "calculation-defensive-resources/escape-with-tempo",
      stage: "independent",
      fen: "3R4/P5P1/8/r7/4n3/K3k3/3p3P/8 w - - 2 48",
      prompt: t(
        "White is in check and has two pawns ready to promote. Which king move keeps the win?",
        "Las blancas están en jaque y tienen dos peones listos para coronar. ¿Qué jugada de rey conserva la victoria?",
      ),
      idea: t(
        "Escape with a threat, so that Black has no free move.",
        "Escapa con una amenaza, para que las negras no tengan una jugada libre.",
      ),
      solutions: ["Kb4"],
      line: ["Kb4", "Rxa7", "g8=Q"],
      source: "lichess:BC9yi",
      explanation: t(
        "The king attacks the rook on a5. If it takes on a7, the g-pawn promotes. With other king moves Black gets time for …Nf6, which covers g8.",
        "El rey ataca la torre de a5. Si captura en a7, el peón g corona. Con otras jugadas de rey las negras tienen tiempo para …Nf6, que cubre g8.",
      ),
    },
    {
      id: "calculation-defensive-resources/block-later",
      stage: "independent",
      fen: "1r4k1/4ppbp/1q1p2p1/2p3N1/4P3/3P2P1/brR1QPBP/R5K1 w - - 0 23",
      prompt: t(
        "White can capture two black pieces, but the b-file is dangerous. Which capture is safe?",
        "Las blancas pueden capturar dos piezas negras, pero la columna b es peligrosa. ¿Qué captura es segura?",
      ),
      idea: t(
        "Imagine a black check on the first rank after each capture. Who can block?",
        "Imagina un jaque negro en la primera fila después de cada captura. ¿Quién puede tapar?",
      ),
      solutions: ["Rxa2"],
      line: ["Rxa2", "Rb1+", "Bf1"],
      source: "lichess:sHvjC",
      explanation: t(
        "White wins the bishop. The check on b1 is met by the other bishop on f1. If White takes the rook on b2, Black recaptures there with the queen and attacks too much.",
        "Las blancas ganan el alfil. Al jaque en b1 responde el otro alfil en f1. Si capturan la torre de b2, las negras recapturan con la dama y atacan demasiado.",
      ),
    },
    {
      id: "calculation-defensive-resources/close-the-file",
      stage: "assessment",
      difficulty: 4,
      fen: "7R/8/1k6/8/1bP5/p7/5PPP/6K1 b - - 1 31",
      prompt: t(
        "Black's pawn wants to promote, but the white rook can stop it from behind. What should Black play?",
        "El peón negro quiere coronar, pero la torre blanca puede frenarlo desde atrás. ¿Qué deben jugar las negras?",
      ),
      idea: t(
        "Advance, and have your answer ready for the rook. A bishop can close a file.",
        "Avanza y ten lista la respuesta a la torre. Un alfil puede cerrar una columna.",
      ),
      solutions: ["a2"],
      line: ["a2", "Ra8", "Ba5"],
      source: "lichess:M7Pzr",
      explanation: t(
        "The rook goes behind the pawn on a8, and the bishop blocks on a5. The king protects the bishop. If Black delays, the white rook gets time to come back and stop the pawn.",
        "La torre va detrás del peón a a8, y el alfil tapa en a5. El rey protege el alfil. Si las negras se demoran, la torre blanca tiene tiempo de volver y frenar el peón.",
      ),
    },
    {
      id: "calculation-defensive-resources/castling-defends",
      stage: "transfer",
      difficulty: 4,
      fen: "r1b1Q3/pp4pk/4p2p/3p4/8/2P4P/Pq3rP1/R3KB1R w KQ - 3 22",
      prompt: t(
        "Black attacks your king and the rook on a1. A special move can solve both, but it needs preparation. How do you begin?",
        "Las negras atacan a tu rey y a la torre de a1. Una jugada especial puede resolver las dos cosas, pero hay que prepararla. ¿Cómo empiezas?",
      ),
      idea: t(
        "One piece stands between king and rook. Move it with check.",
        "Una pieza está entre el rey y la torre. Muévela con jaque.",
      ),
      solutions: ["Bd3+"],
      line: ["Bd3+", "Rf5", "Bxf5+", "exf5", "O-O"],
      source: "lichess:FnY1u",
      explanation: t(
        "The bishop clears f1 with check and drives the rook away from f2. Then White castles: the king is safe and the rook on f1 protects the one on a1.",
        "El alfil despeja f1 con jaque y saca la torre de f2. Entonces las blancas enrocan: el rey queda a salvo y la torre de f1 protege la de a1.",
      ),
    },
  ],
  summary: t(
    "Name the threat and go through the five answers. The best defence often attacks.",
    "Nombra la amenaza y recorre las cinco respuestas. La mejor defensa muchas veces ataca.",
  ),
};

const intermediate: Lesson = {
  id: "calculation-intermediate-moves",
  module: "calculation",
  title: t("Intermediate moves in your calculation", "Jugadas intermedias en el cálculo"),
  objectives: [
    t(
      "Before each recapture, look for something more urgent.",
      "Antes de cada recaptura, buscar algo más urgente.",
    ),
    t(
      "Notice when your opponent has an intermediate move.",
      "Notar cuándo tu rival tiene una jugada intermedia.",
    ),
  ],
  prerequisites: ["calculation-captures", "tactics-zwischenzug"],
  concepts: ["zwischenzug", "calculation-trees"],
  difficulty: 4,
  minutes: 14,
  intro: [
    t(
      "In an exchange we expect a recapture. An intermediate move comes before it, usually a check or a bigger threat.",
      "En un cambio esperamos una recaptura. Una jugada intermedia llega antes, normalmente un jaque o una amenaza mayor.",
    ),
    t(
      "The opponent must answer it, and your recapture is still there afterwards.",
      "El rival debe responderla, y tu recaptura sigue estando disponible después.",
    ),
    t(
      "So add one question to every capture you calculate: is the recapture really forced now?",
      "Por eso agrega una pregunta a cada captura que calcules: ¿la recaptura es de verdad obligatoria ahora?",
    ),
  ],
  examples: [
    {
      id: "calculation-intermediate-moves/example-1",
      fen: "r5k1/p2q1pp1/6bp/4r3/P6P/2P2Q2/5PP1/4R1K1 w - - 0 27",
      prompt: t(
        "White can take the rook on e5 at once. But the rook on a8 is loose too.",
        "Las blancas pueden capturar enseguida la torre de e5. Pero la torre de a8 también está suelta.",
      ),
      line: ["Qxa8+", "Kh7", "Rxe5"],
      notes: [
        t("First the capture with check.", "Primero la captura con jaque."),
        t(
          "The king leaves the last rank. Black had no time to save e5.",
          "El rey deja la última fila. Las negras no tuvieron tiempo de salvar e5.",
        ),
        t(
          "The rook on e5 is still there. White has won two rooks for none.",
          "La torre de e5 sigue ahí. Las blancas ganaron dos torres a cambio de nada.",
        ),
      ],
      squares: ["a8", "e5"],
      explanation: t(
        "With Rxe5 first, the rook on a8 would escape. The check changes the order, and the order changes the result.",
        "Con Rxe5 primero, la torre de a8 escaparía. El jaque cambia el orden, y el orden cambia el resultado.",
      ),
      source: "lichess:pcRfZ",
    },
  ],
  demonstration: {
    id: "calculation-intermediate-moves/demo",
    fen: "5r1k/1p1r2p1/1R5p/3Rn3/8/5B1P/5PP1/6K1 b - - 0 43",
    prompt: t(
      "Rooks face each other on d5 and d7. The bishop on f3 protects d5.",
      "Las torres se enfrentan en d5 y d7. El alfil de f3 protege d5.",
    ),
    line: ["Nxf3+", "gxf3", "Rxd5"],
    notes: [
      t(
        "Before the exchange, Black takes the protector with check.",
        "Antes del cambio, las negras capturan al protector con jaque.",
      ),
      t(
        "White recaptures. There was no time to take on d7.",
        "Las blancas recapturan. No hubo tiempo de capturar en d7.",
      ),
      t("Now nobody protects the rook on d5.", "Ahora nadie protege la torre de d5."),
    ],
    explanation: t(
      "After …Rxd5 at once the bishop would recapture. One intermediate check wins a whole rook.",
      "Tras …Rxd5 de inmediato, el alfil recapturaría. Un jaque intermedio gana una torre entera.",
    ),
    source: "lichess:qMqsz",
  },
  exercises: [
    {
      id: "calculation-intermediate-moves/rook-steps-out",
      stage: "guided",
      fen: "5r1k/p1p3p1/2b5/2p5/2PR4/1r4P1/P4P2/5RK1 w - - 0 32",
      prompt: t(
        "White can take the rook on b3, but the rook on d4 is attacked. How do you save one and win the other?",
        "Las blancas pueden capturar la torre de b3, pero la de d4 está atacada. ¿Cómo salvas una y ganas la otra?",
      ),
      idea: t("Move the attacked rook with check first.", "Mueve primero la torre atacada con jaque."),
      solutions: ["Rh4+"],
      line: ["Rh4+", "Kg8", "axb3"],
      source: "lichess:zOBx8",
      explanation: t(
        "The check takes the rook out of the pawn's attack and Black must move the king. The rook on b3 is still attacked, and the pawn takes it.",
        "El jaque saca la torre del ataque del peón y las negras deben mover el rey. La torre de b3 sigue atacada, y el peón la captura.",
      ),
    },
    {
      id: "calculation-intermediate-moves/avoid-the-pin",
      stage: "guided",
      fen: "2kr4/pp1rb1pp/2p2p2/2B1p3/P1B1P3/1P3P1P/2P1KP2/R6R b - - 0 18",
      prompt: t(
        "Black wants to take the bishop on c5. What should come first?",
        "Las negras quieren capturar el alfil de c5. ¿Qué debe ir antes?",
      ),
      idea: t(
        "After the natural capture, a white bishop could pin the rook on d7.",
        "Tras la captura natural, un alfil blanco podría clavar la torre de d7.",
      ),
      solutions: ["Rd2+"],
      line: ["Rd2+", "Ke1", "Bxc5"],
      source: "lichess:nXy6E",
      explanation: t(
        "The rook leaves d7 with check, and only then Black takes. If …Bxc5 comes first, Be6 pins the rook to the king on c8, and White wins it for a bishop.",
        "La torre deja d7 con jaque, y solo entonces las negras capturan. Si primero juegan …Bxc5, Be6 clava la torre contra el rey de c8, y las blancas la ganan por un alfil.",
      ),
    },
    {
      id: "calculation-intermediate-moves/bishop-with-check",
      stage: "independent",
      fen: "r2qkb1r/p2bpppp/1p1p4/nBpP4/Q3nB2/2P2N2/PP3PPP/RN2K2R w KQkq - 0 9",
      prompt: t(
        "The knight on e4 is loose, but your bishop on b5 is attacked. What is the right order?",
        "El caballo de e4 está suelto, pero tu alfil de b5 está atacado. ¿Cuál es el orden correcto?",
      ),
      idea: t(
        "Resolve the tension on the diagonal with check before you go for the knight.",
        "Resuelve la tensión en la diagonal con jaque antes de ir por el caballo.",
      ),
      solutions: ["Bxd7+"],
      line: ["Bxd7+", "Qxd7", "Qxe4"],
      source: "lichess:RQhjd",
      explanation: t(
        "White exchanges the bishops with check, and then the queen takes the knight along the fourth rank. If she takes it first, Black answers …Bxb5.",
        "Las blancas cambian los alfiles con jaque, y después la dama captura el caballo por la cuarta fila. Si lo captura primero, las negras responden …Bxb5.",
      ),
    },
    {
      id: "calculation-intermediate-moves/rook-before-queen",
      stage: "independent",
      fen: "r3r1k1/pb1Q1ppp/5n2/3p2B1/8/6P1/PP3PBP/RN2R1K1 b - - 0 16",
      prompt: t(
        "Black can take the white queen right now. Is there something better first?",
        "Las negras pueden capturar la dama blanca ahora mismo. ¿Hay algo mejor antes?",
      ),
      idea: t(
        "The queen will not run away if White is in check.",
        "La dama no se escapa si las blancas están en jaque.",
      ),
      solutions: ["Rxe1+"],
      line: ["Rxe1+", "Bf1", "Nxd7"],
      source: "lichess:Qyrm1",
      explanation: t(
        "The rook takes on e1 with check. White can only block with the bishop on f1, and then the knight takes the queen. With …Nxd7 first, White takes the rook on e8 with check.",
        "La torre captura en e1 con jaque. Las blancas solo pueden tapar con el alfil en f1, y entonces el caballo captura la dama. Con …Nxd7 primero, las blancas capturan la torre de e8 con jaque.",
      ),
    },
    {
      id: "calculation-intermediate-moves/both-sides-insert",
      stage: "assessment",
      fen: "r3r1k1/1bq1bp1p/p3p1p1/1p1n2B1/7P/P1N5/1PQRBPP1/3R2K1 w - - 12 22",
      prompt: t(
        "Queens face each other on the c-file with a knight between them. How does White win a piece?",
        "Las damas se enfrentan en la columna c con un caballo en medio. ¿Cómo ganan una pieza las blancas?",
      ),
      idea: t(
        "Let the knight move with gain, and plan a second jump with check.",
        "Haz que el caballo se mueva ganando algo y planea un segundo salto con jaque.",
      ),
      solutions: ["Nxd5"],
      line: ["Nxd5", "Qxc2", "Nxe7+", "Rxe7", "Rxc2"],
      source: "lichess:lVDkB",
      explanation: t(
        "The knight takes on d5 and opens the c-file. Black takes the queen, but the knight takes on e7 with check before White recaptures on c2. White has won two pieces for one.",
        "El caballo captura en d5 y abre la columna c. Las negras capturan la dama, pero el caballo captura en e7 con jaque antes de que las blancas recapturen en c2. Las blancas ganaron dos piezas por una.",
      ),
    },
    {
      id: "calculation-intermediate-moves/endgame-order",
      stage: "transfer",
      fen: "8/7p/p2k2p1/2R5/1p2rN2/5K1P/PP6/8 b - - 0 34",
      prompt: t(
        "Kings attack rooks on both sides. Which capture comes first for Black?",
        "En los dos bandos un rey ataca una torre. ¿Qué captura va primero para las negras?",
      ),
      idea: t(
        "Your rook is attacked. Let it take something with check before it disappears.",
        "Tu torre está atacada. Que capture algo con jaque antes de desaparecer.",
      ),
      solutions: ["Rxf4+"],
      line: ["Rxf4+", "Kxf4", "Kxc5"],
      source: "lichess:Dq7N3",
      explanation: t(
        "The rook takes the knight with check, White must react, and then the king takes on c5. If …Kxc5 comes first, White takes the rook on e4 and keeps the knight.",
        "La torre captura el caballo con jaque, las blancas deben reaccionar, y después el rey captura en c5. Si primero juegan …Kxc5, las blancas capturan la torre de e4 y conservan el caballo.",
      ),
    },
  ],
  summary: t(
    "Before you recapture, look for a check. Then give your opponent the same chance in your calculation.",
    "Antes de recapturar, busca un jaque. Después dale la misma oportunidad a tu rival en tu cálculo.",
  ),
};

const evaluation: Lesson = {
  id: "calculation-final-position",
  module: "calculation",
  title: t("Judge the final position", "Valorar la posición final"),
  objectives: [
    t(
      "Decide who stands better when the forced moves end.",
      "Decidir quién está mejor cuando terminan las jugadas forzadas.",
    ),
    t(
      "Choose or avoid an exchange because of the endgame it leaves.",
      "Elegir o evitar un cambio por el final que deja.",
    ),
  ],
  prerequisites: ["calculation-captures", "fundamentals-promotion"],
  concepts: ["position-evaluation", "exchange-decisions"],
  difficulty: 4,
  minutes: 15,
  intro: [
    t(
      "A line is worth what its last position is worth. Calculating without judging is only half of the work.",
      "Una línea vale lo que vale su última posición. Calcular sin valorar es solo la mitad del trabajo.",
    ),
    t(
      "Use a short list: safety of the kings, material, passed pawns, active pieces, and who moves. A passed pawn has no enemy pawn in its way or beside it.",
      "Usa una lista corta: seguridad de los reyes, material, peones pasados, piezas activas y a quién le toca. Un peón pasado no tiene peones rivales delante ni en las columnas vecinas.",
    ),
    t(
      "In pawn endings a key idea is the opposition: the kings face each other with one square between them, and the side that must move has to give way.",
      "En los finales de peones una idea clave es la oposición: los reyes quedan frente a frente con una casilla en medio, y el que debe mover tiene que ceder.",
    ),
  ],
  examples: [
    {
      id: "calculation-final-position/example-1",
      fen: "8/R6r/4p1k1/8/3K4/8/5P2/8 w - - 0 54",
      prompt: t(
        "White can exchange rooks. Is the pawn ending won?",
        "Las blancas pueden cambiar las torres. ¿El final de peones está ganado?",
      ),
      line: ["Rxh7", "Kxh7", "Ke5", "Kg6", "Kxe6"],
      notes: [
        t("The exchange pulls the black king to h7.", "El cambio lleva al rey negro a h7."),
        t("Now he is far from his pawn.", "Ahora está lejos de su peón."),
        t("The white king attacks the pawn on e6.", "El rey blanco ataca el peón de e6."),
        t("Black comes back too late.", "Las negras vuelven demasiado tarde."),
        t(
          "White is a pawn up, with the king in front of it.",
          "Las blancas tienen un peón de más, con el rey por delante.",
        ),
      ],
      squares: ["h7", "e6", "f2"],
      explanation: t(
        "The final position is won, because the king goes ahead of the pawn and clears its way. With the rooks still on the board the engine sees no real advantage.",
        "La posición final está ganada, porque el rey va delante del peón y le abre camino. Con las torres en el tablero, el motor no ve una ventaja real.",
      ),
      source: "lichess:ApdlK",
    },
  ],
  demonstration: {
    id: "calculation-final-position/demo",
    fen: "8/1p6/p7/3P3p/PP2p2k/5K2/8/8 w - - 0 48",
    prompt: t(
      "Take the pawn and judge the race that follows.",
      "Captura el peón y valora la carrera que sigue.",
    ),
    line: ["Kxe4", "Kg5", "Ke5", "Kg6", "Ke6"],
    notes: [
      t("The black e-pawn was dangerous. Now it is gone.", "El peón e negro era peligroso. Ya no está."),
      t("The black king turns back to stop the d-pawn.", "El rey negro vuelve para frenar el peón d."),
      t("The white king goes with his pawn.", "El rey blanco acompaña a su peón."),
      t("Black tries to come closer.", "Las negras intentan acercarse."),
      t(
        "The king covers the squares in front of the pawn. It will promote.",
        "El rey cubre las casillas de delante del peón. Va a coronar.",
      ),
    ],
    explanation: t(
      "Black has a passed pawn too, on the h-file, but it needs one move more. That count belongs to the evaluation.",
      "Las negras también tienen un peón pasado, en la columna h, pero necesita una jugada más. Esa cuenta es parte de la valoración.",
    ),
    source: "lichess:fZH3w",
  },
  exercises: [
    {
      id: "calculation-final-position/king-in-front",
      stage: "guided",
      fen: "4k3/8/4K3/4P3/8/8/8/8 b - - 0 1",
      prompt: t(
        "Your line ends here, with Black to move. What is the result?",
        "Tu línea termina aquí y mueven las negras. ¿Cuál es el resultado?",
      ),
      idea: t(
        "The kings face each other. Who has to give way?",
        "Los reyes están frente a frente. ¿Quién tiene que ceder?",
      ),
      options: [
        { id: "a", text: t("White wins", "Ganan las blancas") },
        { id: "b", text: t("Draw", "Tablas") },
      ],
      correct: "a",
      rule: { type: "verdict", expect: "white-wins" },
      explanation: t(
        "The black king must step aside to d8 or f8. The white king goes to the other side and the pawn walks to promotion.",
        "El rey negro debe apartarse a d8 o f8. El rey blanco pasa por el otro lado y el peón camina hasta coronar.",
      ),
    },
    {
      id: "calculation-final-position/same-but-behind",
      stage: "guided",
      fen: "8/4k3/8/4K3/4P3/8/8/8 w - - 0 1",
      prompt: t(
        "Another line ends here, with White to move. What is the result?",
        "Otra línea termina aquí y mueven las blancas. ¿Cuál es el resultado?",
      ),
      idea: t(
        "Compare with the previous position: the rank of the king and the side to move.",
        "Compara con la posición anterior: la fila del rey y a quién le toca.",
      ),
      options: [
        { id: "a", text: t("White wins", "Ganan las blancas") },
        { id: "b", text: t("Draw", "Tablas") },
      ],
      correct: "b",
      rule: { type: "verdict", expect: "draw" },
      explanation: t(
        "Now White must give way. When the white king steps aside, the black one faces him again. With Black to move White would win. One tempo changes the verdict.",
        "Ahora ceden las blancas. Cuando el rey blanco se aparta, el negro vuelve a ponerse enfrente. Si movieran las negras, ganarían las blancas. Un solo tiempo cambia el veredicto.",
      ),
    },
    {
      id: "calculation-final-position/wrong-corner",
      stage: "independent",
      fen: "6k1/8/6KP/8/8/3B4/8/8 w - - 0 1",
      prompt: t(
        "White is a bishop and a pawn up. Is this final position won?",
        "Las blancas tienen un alfil y un peón de más. ¿Está ganada esta posición final?",
      ),
      idea: t(
        "What colour is the corner where the pawn promotes? And the bishop?",
        "¿De qué color es la esquina donde corona el peón? ¿Y el alfil?",
      ),
      options: [
        { id: "a", text: t("Yes, the material decides", "Sí, el material decide") },
        { id: "b", text: t("No, it is a draw", "No, es tablas") },
      ],
      correct: "b",
      rule: { type: "verdict", expect: "draw" },
      explanation: t(
        "The corner h8 is dark and the bishop moves on light squares. It can never drive the king out of there. Going closer ends in stalemate.",
        "La esquina h8 es oscura y el alfil va por casillas claras. Nunca podrá sacar al rey de allí. Acercarse más termina en ahogado.",
      ),
    },
    {
      id: "calculation-final-position/right-pawn-capture",
      stage: "independent",
      fen: "8/8/K2P4/1p3b2/1P6/k7/8/8 w - - 0 47",
      prompt: t(
        "Both white pawns can become dangerous. Which move leads to a won final position?",
        "Los dos peones blancos pueden ser peligrosos. ¿Qué jugada lleva a una posición final ganada?",
      ),
      idea: t(
        "One bishop cannot stop two passed pawns that are far apart.",
        "Un solo alfil no puede frenar dos peones pasados separados.",
      ),
      solutions: ["Kxb5"],
      line: ["Kxb5", "Kb3", "Kc5", "Be6", "b5"],
      source: "lichess:zC1q8",
      explanation: t(
        "The capture frees the b-pawn and protects it. The bishop has to watch d7 as well. If White plays another king move, Black takes on b4 and wins.",
        "La captura libera el peón b y lo protege. El alfil además debe vigilar d7. Si las blancas mueven el rey a otro lado, las negras capturan en b4 y ganan.",
      ),
    },
    {
      id: "calculation-final-position/knight-or-pawn",
      stage: "assessment",
      fen: "6k1/p5p1/1p6/2p3N1/8/7P/PP1p2P1/7K w - - 0 31",
      prompt: t(
        "White has an extra knight and it is White's move. How do you judge this final position?",
        "Las blancas tienen un caballo de más y les toca mover. ¿Cómo valoras esta posición final?",
      ),
      idea: t(
        "Try to stop the pawn on d2. Which white piece can reach its way?",
        "Intenta frenar el peón de d2. ¿Qué pieza blanca llega a su camino?",
      ),
      options: [
        { id: "a", text: t("White wins with the extra piece", "Ganan las blancas con la pieza de más") },
        { id: "b", text: t("The position is equal", "La posición está igualada") },
        { id: "c", text: t("Black wins with the pawn", "Ganan las negras con el peón") },
      ],
      correct: "c",
      rule: { type: "verdict", expect: "black-wins" },
      explanation: t(
        "The knight can attack d2 from f3 or e4, but it does not control d1. The pawn promotes on the next move. A passed pawn on the second rank can be worth more than a piece.",
        "El caballo puede atacar d2 desde f3 o e4, pero no controla d1. El peón corona en la próxima jugada. Un peón pasado a un paso de coronar puede valer más que una pieza.",
      ),
    },
    {
      id: "calculation-final-position/only-exchange",
      stage: "assessment",
      fen: "2k5/p5p1/2R2p2/PPr1p3/4K2p/5P1P/5P2/8 b - - 6 42",
      prompt: t(
        "White gives check. Black can exchange rooks or move the king. Which final position holds?",
        "Las blancas dan jaque. Las negras pueden cambiar torres o mover el rey. ¿Qué posición final se sostiene?",
      ),
      idea: t(
        "After the exchange White has a far advanced pawn. Can your king reach it?",
        "Tras el cambio las blancas tienen un peón muy avanzado. ¿Puede alcanzarlo tu rey?",
      ),
      solutions: ["Rxc6"],
      line: ["Rxc6", "bxc6", "Kc7", "Kf5", "Kxc6"],
      source: "lichess:MIUSc",
      explanation: t(
        "The king is close enough to win the pawn on c6. If the king moves instead, White takes on c5 and Black is a whole rook down.",
        "El rey está lo bastante cerca para ganar el peón de c6. Si en cambio se mueve el rey, las blancas capturan en c5 y las negras quedan con una torre menos.",
      ),
    },
    {
      id: "calculation-final-position/give-the-pawn",
      stage: "transfer",
      fen: "5k2/pp3ppp/3P4/3K1N2/n7/P7/6PP/8 w - - 2 36",
      prompt: t(
        "White has a passed pawn but fewer pawns in total. Which line leaves a good final position?",
        "Las blancas tienen un peón pasado, pero menos peones en total. ¿Qué línea deja una buena posición final?",
      ),
      idea: t(
        "The passed pawn may be lost if the enemy knight is lost with it.",
        "El peón pasado puede perderse si con él se pierde el caballo rival.",
      ),
      solutions: ["d7"],
      line: ["d7", "Nb6+", "Kd6", "Nxd7", "Kxd7"],
      source: "lichess:tQ1cU",
      explanation: t(
        "Black has to give the knight for the pawn. At the end White has a knight against some extra pawns, and the active king will win several of them.",
        "Las negras tienen que dar el caballo por el peón. Al final las blancas tienen un caballo contra algunos peones de más, y el rey activo ganará varios.",
      ),
    },
  ],
  summary: t(
    "Kings, material, passed pawns, activity, turn. Judge there, not halfway.",
    "Reyes, material, peones pasados, actividad, turno. Valora ahí, no a mitad de camino.",
  ),
};

const trees: Lesson = {
  id: "calculation-trees",
  module: "calculation",
  title: t("The tree of variations", "El árbol de variantes"),
  objectives: [
    t(
      "Separate the branches by the opponent's replies.",
      "Separar las ramas según las respuestas del rival.",
    ),
    t(
      "Examine each branch once, starting with the most dangerous reply.",
      "Examinar cada rama una sola vez, empezando por la respuesta más peligrosa.",
    ),
  ],
  prerequisites: [
    "calculation-forcing-variations",
    "calculation-defensive-resources",
    "calculation-final-position",
  ],
  concepts: ["calculation-trees", "candidate-moves", "position-evaluation"],
  difficulty: 5,
  minutes: 20,
  intro: [
    t(
      "When the opponent has several replies, the line divides. Your first move is the trunk and each reply is a branch.",
      "Cuando el rival tiene varias respuestas, la línea se divide. Tu primera jugada es el tronco y cada respuesta es una rama.",
    ),
    t(
      "Write down the branches first. Then calculate them one by one, and do not jump between them.",
      "Primero anota las ramas. Después calcúlalas una por una, sin saltar de una a otra.",
    ),
    t(
      "Your move is only as good as its worst branch. One good defence is enough to refute it.",
      "Tu jugada vale lo que vale su peor rama. Una sola buena defensa basta para refutarla.",
    ),
  ],
  examples: [
    {
      id: "calculation-trees/example-1",
      fen: "8/p5kp/6p1/2Bp4/2p4Q/2b4P/Pq3PP1/5K2 w - - 6 34",
      prompt: t(
        "White checks on e7. Black has three replies: Kg8, Kh8 and Kh6.",
        "Las blancas dan jaque en e7. Las negras tienen tres respuestas: Kg8, Kh8 y Kh6.",
      ),
      line: ["Qe7+", "Kh6", "Be3+", "g5", "Qxg5#"],
      notes: [
        t(
          "The trunk. Two branches are short: after Kg8 or Kh8, Qf8 is mate.",
          "El tronco. Dos ramas son cortas: tras Kg8 o Kh8, Qf8 es mate.",
        ),
        t("The longest branch.", "La rama más larga."),
        t(
          "A second check. Black can block or play Kh5.",
          "Un segundo jaque. Las negras pueden tapar o jugar Kh5.",
        ),
        t("If Kh5 instead, Qg5 is mate.", "Si en cambio Kh5, Qg5 es mate."),
        t(
          "The bishop protects the queen. All branches end in mate.",
          "El alfil protege la dama. Todas las ramas terminan en mate.",
        ),
      ],
      squares: ["e7", "g8", "h8", "h6"],
      explanation: t(
        "Close the short branches first and spend your time on the long one. Here every branch wins, so the first move is correct.",
        "Cierra primero las ramas cortas y dedica el tiempo a la larga. Aquí todas ganan, así que la primera jugada es correcta.",
      ),
      source: "lichess:FM8CI",
    },
  ],
  demonstration: {
    id: "calculation-trees/demo",
    fen: "8/2k5/p6Q/1ppB4/5p2/3K4/PbP1r3/8 b - - 13 47",
    prompt: t(
      "Black has three checks. Follow the one that brings the bishop.",
      "Las negras tienen tres jaques. Sigue el que trae al alfil.",
    ),
    line: ["Re3+", "Kd2", "Bc3+", "Kc1", "Re1#"],
    notes: [
      t(
        "Only one reply is legal, so there is no branch yet.",
        "Solo hay una respuesta legal, así que todavía no hay ramas.",
      ),
      t("The king is close to his own pawn on c2.", "El rey está cerca de su propio peón de c2."),
      t("Here the tree divides: Kc1 or Kd1.", "Aquí el árbol se divide: Kc1 o Kd1."),
      t("After Kd1 the same mate comes.", "Tras Kd1 llega el mismo mate."),
      t(
        "The bishop protects the rook and covers d2 and b2. One move closes both branches.",
        "El alfil protege la torre y cubre d2 y b2. Una sola jugada cierra las dos ramas.",
      ),
    ],
    explanation: t(
      "When two branches have the same answer, treat them as one. That makes the tree smaller.",
      "Cuando dos ramas tienen la misma respuesta, trátalas como una. Así el árbol se hace más pequeño.",
    ),
    source: "lichess:YhOfY",
  },
  exercises: [
    {
      id: "calculation-trees/discover-and-win",
      stage: "guided",
      fen: "2r3k1/5Rb1/p5pp/1p6/3n4/1B4P1/PP3P1P/5K2 w - - 3 26",
      prompt: t(
        "The rook on f7 is attacked, but the bishop on b3 stands behind it. Which rook move is the trunk?",
        "La torre de f7 está atacada, pero el alfil de b3 está detrás. ¿Qué jugada de torre es el tronco?",
      ),
      idea: t(
        "Any rook move gives check. Choose the one that also attacks something loose.",
        "Cualquier jugada de la torre da jaque. Elige la que además ataca algo suelto.",
      ),
      solutions: ["Rc7+"],
      line: ["Rc7+", "Kh7", "Rxc8"],
      source: "lichess:MSGt8",
      explanation: t(
        "The bishop gives the check and the rook attacks c8. Black has five legal replies, and after all of them White takes the rook on c8.",
        "El alfil da el jaque y la torre ataca c8. Las negras tienen cinco respuestas legales, y después de todas ellas las blancas capturan la torre de c8.",
      ),
    },
    {
      id: "calculation-trees/critical-branch",
      stage: "guided",
      fen: "2r3k1/2R3b1/p5pp/1p6/3n4/1B4P1/PP3P1P/5K2 b - - 4 26",
      prompt: t(
        "One branch looks dangerous: Black takes the bishop on b3. What does White answer?",
        "Una rama parece peligrosa: las negras capturan el alfil de b3. ¿Qué responden las blancas?",
      ),
      idea: t("The recapture can wait. Look for a check.", "La recaptura puede esperar. Busca un jaque."),
      options: [
        { id: "a", text: t("First axb3, then the rook", "Primero axb3 y después la torre") },
        { id: "b", text: t("First Rxc8+, then axb3", "Primero Rxc8+ y después axb3") },
        { id: "c", text: t("White has lost a piece", "Las blancas perdieron una pieza") },
      ],
      correct: "b",
      explanation: t(
        "The rook on c8 falls with check, and the knight on b3 is still there for the pawn. After axb3 first, Black would take the rook on c7.",
        "La torre de c8 cae con jaque, y el caballo de b3 sigue ahí para el peón. Tras axb3 primero, las negras capturarían la torre de c7.",
      ),
    },
    {
      id: "calculation-trees/three-replies",
      stage: "independent",
      difficulty: 4,
      fen: "4rrk1/3R1p1p/ppb3p1/2q5/2B2p2/PQP2P2/6PP/5R1K w - - 2 24",
      prompt: t(
        "Two white pieces can take the same pawn. Check all the replies. Which capture wins?",
        "Dos piezas blancas pueden capturar el mismo peón. Revisa todas las respuestas. ¿Qué captura gana?",
      ),
      idea: t(
        "In the branch where Black recaptures, look at the diagonal of your queen.",
        "En la rama en que las negras recapturan, mira la diagonal de tu dama.",
      ),
      solutions: ["Bxf7+"],
      line: ["Bxf7+", "Kg7", "Bxe8+", "Bxd7", "Bxd7"],
      source: "lichess:qLUfJ",
      explanation: t(
        "If …Rxf7, the queen takes on f7 with check and mates on h7. If the king moves to g7 or h8, the bishop takes the rook on e8. If White starts with Rxf7, the bishop on c4 blocks the queen and the advantage is gone.",
        "Si …Rxf7, la dama captura en f7 con jaque y da mate en h7. Si el rey va a g7 o h8, el alfil captura la torre de e8. Si las blancas empiezan con Rxf7, el alfil de c4 tapa la dama y la ventaja desaparece.",
      ),
    },
    {
      id: "calculation-trees/after-the-exchange",
      stage: "independent",
      fen: "8/8/p7/1p2r1k1/4p3/5PP1/PP4K1/4R3 b - - 0 43",
      prompt: t(
        "Black can look for an exchange of rooks. White has several replies. Which move holds in every branch?",
        "Las negras pueden buscar un cambio de torres. Las blancas tienen varias respuestas. ¿Qué jugada resiste todas las ramas?",
      ),
      idea: t(
        "In each branch count the pawns and compare the kings after the rooks go.",
        "En cada rama cuenta los peones y compara los reyes cuando se vayan las torres.",
      ),
      solutions: ["exf3+"],
      line: ["exf3+", "Kf1", "Rxe1+", "Kxe1", "Kg4"],
      source: "lichess:e3yWb",
      explanation: t(
        "If the king takes on f3, Black takes the rook on e1. If he goes to f1 or f2, the rooks are exchanged and the black king reaches g4 to protect the f-pawn and attack g3. Rook moves would lose the e-pawn.",
        "Si el rey captura en f3, las negras capturan la torre de e1. Si va a f1 o f2, se cambian las torres y el rey negro llega a g4, protege el peón f y ataca g3. Las jugadas de torre perderían el peón e.",
      ),
    },
    {
      id: "calculation-trees/queen-for-the-rank",
      stage: "independent",
      fen: "r3r1k1/p1p2pbp/1p1p2p1/6B1/4Q3/1P3N2/Pq3PPP/4R1K1 w - - 5 22",
      prompt: t(
        "White gives the queen for two rooks and calculates more. What is the first move?",
        "Las blancas dan la dama por dos torres y calculan más allá. ¿Cuál es la primera jugada?",
      ),
      idea: t(
        "After the exchanges, the bishop on f8 is pinned. Which white piece can attack it?",
        "Después de los cambios, el alfil de f8 queda clavado. ¿Qué pieza blanca puede atacarlo?",
      ),
      solutions: ["Qxe8+"],
      line: ["Qxe8+", "Rxe8", "Rxe8+", "Bf8", "Bh6", "Qa1+", "Ne1"],
      source: "lichess:Fz5dP",
      explanation: t(
        "After …Bf8 White plays Bh6 and threatens mate on f8. The dangerous branch is the check on a1, and the knight answers it from e1. Without that last detail the plan would fail.",
        "Tras …Bf8 las blancas juegan Bh6 y amenazan mate en f8. La rama peligrosa es el jaque en a1, y el caballo la responde desde e1. Sin ese último detalle, el plan fallaría.",
      ),
    },
    {
      id: "calculation-trees/unexpected-piece",
      stage: "assessment",
      fen: "8/4k3/1R2P3/3p1P2/3P4/p4K2/rp6/8 w - - 2 54",
      prompt: t(
        "Black is about to promote on b1. Calculate the check and its five replies. How does White begin?",
        "Las negras están por coronar en b1. Calcula el jaque y sus cinco respuestas. ¿Cómo empiezan las blancas?",
      ),
      idea: t(
        "In the main branch your pawn also promotes. A queen is not the piece you need.",
        "En la rama principal tu peón también corona. La pieza que necesitas no es una dama.",
      ),
      solutions: ["Rb7+"],
      line: ["Rb7+", "Kd6", "e7", "b1=Q", "e8=N+", "Kc6", "Rxb1"],
      source: "lichess:gDeEg",
      explanation: t(
        "After …Kd6 the pawn advances and both sides promote. A new queen would not give check, and Black would take the rook on b7. The new knight checks, so White has time to take the queen on b1.",
        "Tras …Kd6 el peón avanza y los dos coronan. Una dama nueva no daría jaque, y las negras capturarían la torre de b7. El caballo nuevo da jaque, así que las blancas tienen tiempo de capturar la dama de b1.",
      ),
    },
    {
      id: "calculation-trees/fork-and-race",
      stage: "transfer",
      fen: "8/8/8/p2Kp1p1/1r2Pk2/1P6/5P2/2N5 w - - 6 47",
      prompt: t(
        "White has two knight checks. In each branch look beyond the win of material. Which one is right?",
        "Las blancas tienen dos jaques de caballo. En cada rama mira más allá de la ganancia de material. ¿Cuál es el correcto?",
      ),
      idea: t(
        "One check also attacks the rook. Then count the pawn race.",
        "Uno de los jaques también ataca la torre. Después cuenta la carrera de peones.",
      ),
      solutions: ["Nd3+"],
      line: ["Nd3+", "Kf3", "Nxb4", "axb4", "Kxe5"],
      source: "lichess:SIs8L",
      explanation: t(
        "The knight wins the rook and is recaptured. White then takes on e5 and has a passed e-pawn with the king beside it. The other check wins nothing, and Black keeps the rook.",
        "El caballo gana la torre y es recapturado. Después las blancas capturan en e5 y tienen un peón e pasado con el rey al lado. El otro jaque no gana nada, y las negras conservan la torre.",
      ),
    },
  ],
  summary: t(
    "Trunk, list of branches, the most dangerous first, and one verdict for each.",
    "Tronco, lista de ramas, primero la más peligrosa y un veredicto para cada una.",
  ),
};

export const treeLessons = [defence, intermediate, evaluation, trees];
