import type { Lesson } from "../../../../domain/pedagogy/curriculum.ts";

const prophylaxis: Lesson = {
  id: "positional-prophylaxis",
  module: "positional",
  title: {
    en: "Prophylaxis: stop their plan first",
    es: "Profilaxis: frena primero su plan",
  },
  objectives: [
    {
      en: "Name your opponent's idea and prevent it when it is worth a move.",
      es: "Nombrar la idea de tu rival y evitarla cuando merece una jugada.",
    },
  ],
  prerequisites: ["positional-space", "positional-king-safety"],
  concepts: ["prophylaxis"],
  difficulty: 4,
  minutes: 15,
  intro: [
    {
      en: "Prophylaxis means preventing the opponent's plan before it starts. Ask: if I passed now, what would they play?",
      es: "Profilaxis es evitar el plan rival antes de que empiece. Pregúntate: si yo pasara ahora, ¿qué jugaría mi rival?",
    },
    {
      en: "A good preventive move also helps your own position. It may give a piece a retreat or gain a square.",
      es: "Una buena jugada preventiva también ayuda a tu posición. Puede darle retirada a una pieza o ganar una casilla.",
    },
    {
      en: "Do not prevent what is not a threat. Too many small pawn moves cost time that you need for development.",
      es: "No evites lo que no es una amenaza. Demasiadas jugadas pequeñas de peón cuestan tiempo que necesitas para desarrollarte.",
    },
  ],
  examples: [
    {
      id: "positional-prophylaxis/example-1",
      fen: "r1bq1rk1/2p1bppp/p1np1n2/1p2p3/4P3/1BP2N2/PP1P1PPP/RNBQR1K1 w - - 1 9",
      prompt: {
        en: "In the Closed Ruy Lopez White wants d4. Black would like to answer with …Bg4, pinning the knight that supports it.",
        es: "En la Española Cerrada las blancas quieren d4. A las negras les gustaría responder con …Bg4, clavando el caballo que la apoya.",
      },
      line: ["h3", "Na5", "Bc2", "c5", "d4"],
      notes: [
        {
          en: "White takes g4 away from the bishop.",
          es: "Las blancas le quitan g4 al alfil.",
        },
        {
          en: "Black attacks the bishop and frees the c-pawn.",
          es: "Las negras atacan el alfil y liberan el peón c.",
        },
        {
          en: "The bishop keeps an eye on e4.",
          es: "El alfil sigue cuidando e4.",
        },
        {
          en: "Black fights for d4.",
          es: "Las negras luchan por d4.",
        },
        {
          en: "Now the advance comes without the pin.",
          es: "Ahora el avance llega sin la clavada.",
        },
      ],
      squares: ["h3", "g4", "d4"],
      explanation: {
        en: "One quiet move made the main plan stronger. That is the difference between a useful prevention and a wasted move.",
        es: "Una jugada tranquila reforzó el plan principal. Esa es la diferencia entre una prevención útil y una jugada perdida.",
      },
    },
    {
      id: "positional-prophylaxis/example-2",
      fen: "r1bqk1nr/pppp1ppp/2n5/2b1p3/2B1P3/5N2/PPPP1PPP/RNBQK2R w KQkq - 4 4",
      prompt: {
        en: "Should White play h3 here as well, to stop the pin from g4?",
        es: "¿Deberían las blancas jugar h3 también aquí, para evitar la clavada desde g4?",
      },
      line: ["h3", "Nf6", "d3", "d6"],
      notes: [
        {
          en: "The move is playable, but nothing was threatened yet.",
          es: "La jugada es válida, pero todavía no había amenaza.",
        },
        {
          en: "Black develops and attacks e4.",
          es: "Las negras se desarrollan y atacan e4.",
        },
        {
          en: "White defends.",
          es: "Las blancas defienden.",
        },
        {
          en: "Only now can the c8 bishop move.",
          es: "Solo ahora puede moverse el alfil de c8.",
        },
      ],
      squares: ["c8", "d7", "h3"],
      explanation: {
        en: "Black's d-pawn still blocked the bishop, so the pin was not possible. White could have used the move to play c3 or castle.",
        es: "El peón d negro todavía tapaba al alfil, así que la clavada no era posible. Las blancas podrían haber usado esa jugada para c3 o para enrocar.",
      },
    },
  ],
  demonstration: {
    id: "positional-prophylaxis/demo",
    fen: "rnbq1rk1/1p3pbp/p2p1np1/2pP4/4P3/2N2N2/PP2BPPP/R1BQ1RK1 w - - 0 10",
    prompt: {
      en: "In the Benoni Black has more pawns on the queenside and wants …b5. Slow it down and improve your pieces.",
      es: "En la Benoni las negras tienen más peones en el flanco de dama y quieren …b5. Frénalo y mejora tus piezas.",
    },
    line: ["a4", "Re8", "Nd2", "Nbd7"],
    notes: [
      {
        en: "The pawn controls b5.",
        es: "El peón controla b5.",
      },
      {
        en: "Black puts pressure on e4.",
        es: "Las negras presionan e4.",
      },
      {
        en: "The knight protects e4 and can go to c4, where it looks at d6.",
        es: "El caballo protege e4 y puede ir a c4, desde donde mira d6.",
      },
      {
        en: "Black develops and will prepare …b5 with more care.",
        es: "Las negras se desarrollan y prepararán …b5 con más cuidado.",
      },
    ],
    squares: ["a4", "b5", "c4"],
    explanation: {
      en: "White did not stop …b5 forever, but Black now needs more preparation. Buying time is often enough.",
      es: "Las blancas no evitaron …b5 para siempre, pero ahora las negras necesitan más preparación. Ganar tiempo suele bastar.",
    },
  },
  exercises: [
    {
      id: "positional-prophylaxis/save-bishop",
      stage: "guided",
      fen: "r1bqk2r/pp2bppp/2n1pn2/2pp4/3P1B2/2P1PN2/PP1N1PPP/R2QKB1R w KQkq - 3 7",
      prompt: {
        en: "In the London System Black may play …Nh5 to trade your bishop. Which small pawn move gives it a retreat?",
        es: "En el Sistema Londres las negras pueden jugar …Nh5 para cambiar tu alfil. ¿Qué pequeña jugada de peón le da una retirada?",
      },
      idea: {
        en: "If a knight attacks f4, where would the bishop like to hide on its own diagonal?",
        es: "Si un caballo ataca f4, ¿dónde le gustaría esconderse al alfil en su propia diagonal?",
      },
      explanation: {
        en: "After …Nh5 the bishop can go to h2 and stay on its diagonal. The move also takes g4 from Black's pieces.",
        es: "Tras …Nh5 el alfil puede ir a h2 y seguir en su diagonal. La jugada también les quita g4 a las piezas negras.",
      },
      solutions: ["h3"],
      unique: false,
    },
    {
      id: "positional-prophylaxis/hold-c5",
      stage: "independent",
      fen: "rnbq1rk1/ppp2pbp/3p1np1/3Pp3/2P1P3/2N2N2/PP2BPPP/R1BQK2R b KQ - 0 7",
      prompt: {
        en: "Play Black. A knight would like to live on c5, but White plans to chase it with the b-pawn. Which pawn move prevents that?",
        es: "Juega con negras. Un caballo quisiera vivir en c5, pero las blancas planean echarlo con el peón b. ¿Qué jugada de peón lo evita?",
      },
      idea: {
        en: "Control the square two steps in front of White's b-pawn.",
        es: "Controla la casilla dos pasos delante del peón b blanco.",
      },
      explanation: {
        en: "The pawn guards b4, so White needs a3 and b3 before b4 works. Black gains time to bring a knight through a6 or d7 to c5.",
        es: "El peón vigila b4, así que las blancas necesitan a3 y b3 antes de que b4 funcione. Las negras ganan tiempo para llevar un caballo por a6 o d7 a c5.",
      },
      solutions: ["a5"],
      unique: false,
    },
    {
      id: "positional-prophylaxis/quiet-king",
      stage: "independent",
      fen: "2rq1rk1/pp1bppbp/3p1np1/4n3/3NP3/1BN1BP2/PPPQ2PP/2KR3R w - - 9 12",
      prompt: {
        en: "Black's rook faces White's king on the c-file. Which king move removes tactics before White attacks?",
        es: "La torre negra mira al rey blanco por la columna c. ¿Qué jugada de rey elimina tácticas antes de atacar?",
      },
      idea: {
        en: "Step off the file and also protect the a-pawn.",
        es: "Sal de la columna y de paso protege el peón a.",
      },
      explanation: {
        en: "The king leaves the c-file and guards a2. A move such as …Nc4 or a sacrifice on c3 will now hurt less. White spends one move, so this choice competes with the direct h4.",
        es: "El rey deja la columna c y defiende a2. Una jugada como …Nc4 o un sacrificio en c3 dolerá menos. Las blancas gastan una jugada, así que esta opción compite con la directa h4.",
      },
      solutions: ["Kb1"],
    },
    {
      id: "positional-prophylaxis/spot-threat",
      stage: "assessment",
      fen: "r1bqk2r/1pppbppp/p1n2n2/4p3/B3P3/5N2/PPPP1PPP/RNBQR1K1 b kq - 5 6",
      prompt: {
        en: "White has protected e4, so taking on c6 and then on e5 is now a real threat. Which pawn moves stop it?",
        es: "Las blancas defendieron e4, así que tomar en c6 y luego en e5 ya es una amenaza real. ¿Qué jugadas de peón la frenan?",
      },
      idea: {
        en: "Either push the bishop away or give the e-pawn a second guard.",
        es: "Echa al alfil o dale al peón e un segundo defensor.",
      },
      explanation: {
        en: "With …b5 the bishop must leave the diagonal to c6. With …d6 the pawn on e5 no longer depends on the knight. One move earlier the threat did not work, because e4 was loose.",
        es: "Con …b5 el alfil debe dejar la diagonal hacia c6. Con …d6 el peón de e5 ya no depende del caballo. Una jugada antes la amenaza no funcionaba, porque e4 estaba sin defensa.",
      },
      solutions: ["b5", "d6"],
    },
    {
      id: "positional-prophylaxis/third-rank",
      stage: "transfer",
      fen: "4k3/R7/8/3KP3/8/7r/8/8 b - - 0 1",
      prompt: {
        en: "Black is a pawn down in a rook ending. Which rook move stops White's king from advancing?",
        es: "Las negras tienen un peón menos en un final de torres. ¿Qué jugada de torre impide que avance el rey blanco?",
      },
      idea: {
        en: "Imagine the king reaching the sixth rank. Put a barrier there first.",
        es: "Imagina al rey llegando a la sexta fila. Pon antes una barrera ahí.",
      },
      explanation: {
        en: "The rook cuts the king off along the sixth rank. Some waiting moves also hold, but this is the simplest method. When the pawn later steps to e6, the rook goes to the first rank and checks from behind, with no shelter for the king. This is Philidor's defence.",
        es: "La torre corta al rey en la sexta fila. Algunas jugadas de espera también resisten, pero este es el método más simple. Cuando el peón pase a e6, la torre va a la primera fila y da jaques desde atrás, sin refugio para el rey. Es la defensa de Philidor.",
      },
      solutions: ["Rh6"],
      unique: false,
    },
  ],
  summary: {
    en: "Ask what your opponent would play next. If it hurts, prevent it with a move that also helps you.",
    es: "Pregúntate qué jugaría tu rival a continuación. Si duele, evítalo con una jugada que también te ayude.",
  },
};
export default prophylaxis;
