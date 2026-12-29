import type { Lesson } from "../../../../domain/pedagogy/curriculum.ts";

const strategicPlanning: Lesson = {
  id: "positional-strategic-planning",
  module: "positional",
  title: {
    en: "Making a plan",
    es: "Cómo hacer un plan",
  },
  objectives: [
    {
      en: "Build a short plan from the pawn structure, the kings and the worst piece.",
      es: "Armar un plan corto a partir de la estructura de peones, los reyes y la peor pieza.",
    },
  ],
  prerequisites: ["positional-exchange-decisions", "positional-open-files", "positional-prophylaxis"],
  concepts: ["strategic-planning"],
  difficulty: 4,
  minutes: 17,
  intro: [
    {
      en: "A plan is a short series of moves with one goal. Three questions help: where are the targets, where can I open lines, and which piece is worst?",
      es: "Un plan es una serie corta de jugadas con un objetivo. Ayudan tres preguntas: ¿dónde están los objetivos, dónde puedo abrir líneas y qué pieza está peor?",
    },
    {
      en: "The pawn chain often points to the side where you have more space. When the centre is closed, both sides can attack on the wings.",
      es: "La cadena de peones suele apuntar al lado donde tienes más espacio. Con el centro cerrado, los dos bandos pueden atacar en los flancos.",
    },
    {
      en: "A plan is never more important than a tactic. Check captures and threats on every move, then continue.",
      es: "Un plan nunca es más importante que una táctica. Revisa capturas y amenazas en cada jugada y luego sigue.",
    },
  ],
  examples: [
    {
      id: "positional-strategic-planning/example-1",
      fen: "r1bqrnk1/pp2bppp/2p2n2/3p2B1/3P4/2NBP3/PPQ1NPPP/R4RK1 w - - 8 11",
      prompt: {
        en: "White put the knight on e2 to keep the f-pawn free. The plan is a pawn centre with f3 and e4.",
        es: "Las blancas pusieron el caballo en e2 para dejar libre el peón f. El plan es un centro de peones con f3 y e4.",
      },
      line: ["f3", "Be6", "Rad1", "Rc8"],
      notes: [
        {
          en: "The pawn prepares e4.",
          es: "El peón prepara e4.",
        },
        {
          en: "Black develops and watches the centre.",
          es: "Las negras se desarrollan y vigilan el centro.",
        },
        {
          en: "The rook supports d4, which will need help after e4.",
          es: "La torre apoya d4, que necesitará ayuda después de e4.",
        },
        {
          en: "Black prepares …c5 to hit the centre when it moves.",
          es: "Las negras preparan …c5 para golpear el centro cuando avance.",
        },
      ],
      squares: ["f3", "e4", "d1"],
      explanation: {
        en: "Every white move served the same goal, and White did not rush e4. Black also has a plan: strike with …c5 at the right moment.",
        es: "Cada jugada blanca sirvió al mismo objetivo, y las blancas no apuraron e4. Las negras también tienen un plan: golpear con …c5 en el momento justo.",
      },
    },
    {
      id: "positional-strategic-planning/example-2",
      fen: "r1bqkb1r/pppn1ppp/5n2/3p2B1/3P4/2N5/PP2PPPP/R2QKBNR w KQkq - 0 6",
      prompt: {
        en: "White's plan is to press d5, and the knight on f6 looks pinned. Is the pawn free?",
        es: "El plan blanco es presionar d5 y el caballo de f6 parece clavado. ¿El peón es gratis?",
      },
      line: ["Nxd5", "Nxd5", "Bxd8", "Bb4+", "Qd2", "Bxd2+", "Kxd2", "Kxd8"],
      notes: [
        {
          en: "White follows the plan without checking tactics.",
          es: "Las blancas siguen el plan sin revisar la táctica.",
        },
        {
          en: "The knight takes anyway.",
          es: "El caballo toma de todos modos.",
        },
        {
          en: "White wins the queen.",
          es: "Las blancas ganan la dama.",
        },
        {
          en: "This check changes everything. Only the queen can block.",
          es: "Este jaque lo cambia todo. Solo la dama puede tapar.",
        },
        {
          en: "White must give her back.",
          es: "Las blancas tienen que devolverla.",
        },
        {
          en: "Black takes.",
          es: "Las negras toman.",
        },
        {
          en: "White recaptures.",
          es: "Las blancas recuperan.",
        },
        {
          en: "Black ends up a piece ahead.",
          es: "Las negras quedan con una pieza de más.",
        },
      ],
      squares: ["b4", "d5", "d8"],
      explanation: {
        en: "The target was right, but the timing was wrong. A plan tells you where to look, and calculation tells you whether it works now.",
        es: "El objetivo era correcto, pero el momento no. Un plan te dice dónde mirar y el cálculo te dice si funciona ahora.",
      },
      mistakes: [0],
    },
  ],
  demonstration: {
    id: "positional-strategic-planning/demo",
    fen: "r1b1kbnr/pp3ppp/1qn1p3/3pP3/3P4/5N2/PP2BPPP/RNBQK2R b KQkq - 0 7",
    prompt: {
      en: "Black's target in the Advance French is d4. Bring one more attacker.",
      es: "El objetivo negro en la Francesa del Avance es d4. Suma un atacante más.",
    },
    line: ["Nge7", "Nc3", "Nf5"],
    notes: [
      {
        en: "The knight heads for f5, because e5 covers f6.",
        es: "El caballo va hacia f5, porque e5 controla f6.",
      },
      {
        en: "White develops.",
        es: "Las blancas se desarrollan.",
      },
      {
        en: "Now the queen, the c6 knight and the f5 knight all attack d4.",
        es: "Ahora la dama, el caballo de c6 y el de f5 atacan d4.",
      },
    ],
    squares: ["d4", "f5", "b6"],
    explanation: {
      en: "The plan had one target and each move added a piece. White must now defend accurately, for example with Na4.",
      es: "El plan tenía un objetivo y cada jugada sumó una pieza. Ahora las blancas deben defender con precisión, por ejemplo con Na4.",
    },
  },
  exercises: [
    {
      id: "positional-strategic-planning/where-to-play",
      stage: "guided",
      fen: "r1bq1rk1/pppnn1bp/3p2p1/3Ppp2/2P1P3/2NN4/PP1BBPPP/R2Q1RK1 b - - 1 11",
      prompt: {
        en: "The centre is closed in this King's Indian. White's chain runs from e4 to d5. Where is White's natural plan?",
        es: "El centro está cerrado en esta India de Rey. La cadena blanca va de e4 a d5. ¿Dónde está el plan natural de las blancas?",
      },
      idea: {
        en: "Follow the direction of the white pawns and find the pawn that supports e5.",
        es: "Sigue la dirección de los peones blancos y encuentra el peón que apoya e5.",
      },
      explanation: {
        en: "White's pawns point to the queenside and c5 attacks d6, the support of e5. Black will play on the other wing with …f4 and …g5.",
        es: "Los peones blancos apuntan al flanco de dama y c5 ataca d6, el apoyo de e5. Las negras jugarán en el otro flanco con …f4 y …g5.",
      },
      options: [
        {
          id: "a",
          text: {
            en: "Kingside, with g4 and h4 in front of the king",
            es: "Flanco de rey, con g4 y h4 delante del rey",
          },
        },
        {
          id: "b",
          text: {
            en: "Queenside, with the break c5",
            es: "Flanco de dama, con la ruptura c5",
          },
        },
        {
          id: "c",
          text: {
            en: "Centre, by trading on e5",
            es: "Centro, cambiando en e5",
          },
        },
      ],
      correct: "b",
    },
    {
      id: "positional-strategic-planning/follow-the-chain",
      stage: "independent",
      fen: "r1bq1rk1/pppnn1bp/3p2p1/3Pp3/2P1Pp2/2N2P2/PP2BBPP/R2QNRK1 b - - 1 12",
      prompt: {
        en: "Black has taken space on the kingside. Which pawn move continues the plan of advancing towards White's king?",
        es: "Las negras ganaron espacio en el flanco de rey. ¿Qué jugada de peón continúa el plan de avanzar hacia el rey blanco?",
      },
      idea: {
        en: "The f4 pawn needs a neighbour beside or behind it before the next push.",
        es: "El peón de f4 necesita un vecino al lado o detrás antes del próximo avance.",
      },
      explanation: {
        en: "The pawn supports f4 and prepares …g4 to open lines near the king. White will race on the queenside with c5, so each move counts.",
        es: "El peón apoya f4 y prepara …g4 para abrir líneas junto al rey. Las blancas correrán en el flanco de dama con c5, así que cada jugada cuenta.",
      },
      solutions: ["g5"],
    },
    {
      id: "positional-strategic-planning/opposite-castling",
      stage: "independent",
      fen: "r2q1rk1/pp1bppbp/2np1np1/8/2BNP3/2N1BP2/PPPQ2PP/2KR3R b - - 6 10",
      prompt: {
        en: "The kings are on opposite wings and it is Black's move. Which plan suits White next?",
        es: "Los reyes están en flancos opuestos y les toca a las negras. ¿Qué plan les conviene a las blancas después?",
      },
      idea: {
        en: "Which pawns can White push without exposing White's own king?",
        es: "¿Qué peones pueden avanzar las blancas sin exponer a su propio rey?",
      },
      explanation: {
        en: "The kingside pawns are free to advance because White's king is on c1. Black will do the same on the other side, using the half-open c-file.",
        es: "Los peones del flanco de rey pueden avanzar porque el rey blanco está en c1. Las negras harán lo mismo en el otro lado con la columna c semiabierta.",
      },
      options: [
        {
          id: "a",
          text: {
            en: "Push the a- and b-pawns",
            es: "Avanzar los peones a y b",
          },
        },
        {
          id: "b",
          text: {
            en: "Trade everything and play an endgame at once",
            es: "Cambiar todo y jugar un final enseguida",
          },
        },
        {
          id: "c",
          text: {
            en: "Push the h-pawn to open a file against Black's king",
            es: "Avanzar el peón h para abrir una columna contra el rey negro",
          },
        },
      ],
      correct: "c",
    },
    {
      id: "positional-strategic-planning/carry-out",
      stage: "assessment",
      fen: "r1bq1rk1/4bppp/p2p1n2/npp1p3/4P3/2P2N1P/PPBP1PP1/RNBQR1K1 w - - 0 11",
      prompt: {
        en: "White has played c3, Re1 and h3. Which move carries out the plan these moves prepared?",
        es: "Las blancas jugaron c3, Re1 y h3. ¿Qué jugada ejecuta el plan que prepararon?",
      },
      idea: {
        en: "Ask which central advance the c-pawn, the rook and the h-pawn were helping.",
        es: "Pregúntate qué avance central ayudaban el peón c, la torre y el peón h.",
      },
      explanation: {
        en: "The c3 pawn supports the advance, the rook holds e4 and h3 stopped the pin on the f3 knight. The slower d3 is possible, but it does not use the preparation.",
        es: "El peón de c3 apoya el avance, la torre sostiene e4 y h3 evitó la clavada del caballo de f3. La más lenta d3 es posible, pero no aprovecha la preparación.",
      },
      solutions: ["d4"],
    },
    {
      id: "positional-strategic-planning/endgame-plan",
      stage: "transfer",
      fen: "6k1/5p1p/p5p1/8/8/1P6/P1P2PPP/6K1 w - - 0 1",
      prompt: {
        en: "White has three queenside pawns against one. Which plan makes the most of this pawn ending?",
        es: "Las blancas tienen tres peones en el flanco de dama contra uno. ¿Qué plan aprovecha mejor este final de peones?",
      },
      idea: {
        en: "More pawns on one side can produce a pawn that nobody can stop with a pawn.",
        es: "Más peones en un lado pueden producir un peón que ningún otro peón frene.",
      },
      explanation: {
        en: "The extra pawns make a passed pawn, and the king helps it advance. If Black's king goes to stop it, White's king can turn to the kingside pawns.",
        es: "Los peones de más crean un pasado y el rey lo ayuda a avanzar. Si el rey negro va a frenarlo, el blanco puede ir por los peones del flanco de rey.",
      },
      options: [
        {
          id: "a",
          text: {
            en: "Keep the king on g1 and wait",
            es: "Dejar el rey en g1 y esperar",
          },
        },
        {
          id: "b",
          text: {
            en: "Bring the king to the centre and create a passed pawn on the queenside",
            es: "Llevar el rey al centro y crear un peón pasado en el flanco de dama",
          },
        },
        {
          id: "c",
          text: {
            en: "Advance only the kingside pawns to open lines",
            es: "Avanzar solo los peones del flanco de rey para abrir líneas",
          },
        },
      ],
      correct: "b",
    },
  ],
  summary: {
    en: "Ask about targets, pawn breaks and your worst piece. Choose one goal, and check tactics on every move.",
    es: "Pregunta por los objetivos, las rupturas y tu peor pieza. Elige un objetivo y revisa la táctica en cada jugada.",
  },
};
export default strategicPlanning;
