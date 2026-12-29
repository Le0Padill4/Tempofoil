import type { Lesson } from "../../../../domain/pedagogy/curriculum.ts";

const outposts: Lesson = {
  id: "positional-outposts",
  module: "positional",
  title: {
    en: "Outposts",
    es: "Puestos avanzados",
  },
  objectives: [
    {
      en: "Recognise an outpost and route a knight to it.",
      es: "Reconocer un puesto avanzado y llevar un caballo hasta él.",
    },
  ],
  prerequisites: ["positional-weak-squares"],
  concepts: ["outposts", "weak-squares"],
  difficulty: 2,
  minutes: 13,
  intro: [
    {
      en: "An outpost is a square on the enemy's side that your pawn protects and that no enemy pawn can attack.",
      es: "Un puesto avanzado es una casilla en el lado rival que tu peón protege y que ningún peón rival puede atacar.",
    },
    {
      en: "Knights gain the most from it. They move slowly, so a safe advanced square makes them much stronger.",
      es: "El caballo es quien más lo aprovecha. Se mueve despacio, así que una casilla avanzada y segura lo hace mucho más fuerte.",
    },
    {
      en: "An outpost far from any target can be useless. Ask what the piece attacks from there.",
      es: "Un puesto avanzado lejos de todo objetivo puede no servir. Pregúntate qué ataca la pieza desde ahí.",
    },
  ],
  examples: [
    {
      id: "positional-outposts/example-1",
      fen: "rnbqk2r/pp4pp/2pbpn2/3p1p2/2PP4/5NP1/PP2PPBP/RNBQ1RK1 w kq - 2 7",
      prompt: {
        en: "In the Dutch Stonewall, d4 protects e5 and Black's d- and f-pawns have already passed it.",
        es: "En la Stonewall de la Holandesa, d4 protege e5 y los peones d y f negros ya pasaron de largo.",
      },
      line: ["b3", "Qe7", "Ne5", "O-O"],
      notes: [
        {
          en: "White prepares to bring the bishop to b2 or a3.",
          es: "Las blancas preparan llevar el alfil a b2 o a3.",
        },
        {
          en: "The queen covers a3 and stops the bishop trade.",
          es: "La dama vigila a3 y evita el cambio de alfiles.",
        },
        {
          en: "The knight takes the outpost.",
          es: "El caballo ocupa el puesto avanzado.",
        },
        {
          en: "Black castles. The knight can be traded, but no pawn can push it back.",
          es: "Las negras enrocan. El caballo se puede cambiar, pero ningún peón puede echarlo.",
        },
      ],
      squares: ["e5", "d4"],
      explanation: {
        en: "The square e5 meets both conditions: a white pawn protects it and no black pawn can attack it.",
        es: "La casilla e5 cumple las dos condiciones: un peón blanco la protege y ningún peón negro puede atacarla.",
      },
    },
    {
      id: "positional-outposts/example-2",
      fen: "r1bqk2r/pp2bppp/2n1pn2/2pp4/3P1B2/2P1PN2/PP1N1PPP/R2QKB1R w KQkq - 3 7",
      prompt: {
        en: "The knight can also go to e5 here, but look at Black's f-pawn.",
        es: "Aquí el caballo también puede ir a e5, pero mira el peón f negro.",
      },
      line: ["Ne5", "Nxe5", "dxe5", "Nd7"],
      notes: [
        {
          en: "The knight jumps forward with support from d4 and f4.",
          es: "El caballo avanza con el apoyo de d4 y f4.",
        },
        {
          en: "Black trades at once.",
          es: "Las negras cambian enseguida.",
        },
        {
          en: "A white pawn now stands on e5 instead of a knight.",
          es: "Ahora hay un peón blanco en e5 en lugar de un caballo.",
        },
        {
          en: "The black knight leaves and looks at the pawn on e5.",
          es: "El caballo negro se retira y mira el peón de e5.",
        },
      ],
      squares: ["e5", "f7"],
      explanation: {
        en: "This is not a true outpost, because …f6 could still attack e5. The knight move is playable, but the square does not belong to White for good.",
        es: "No es un puesto avanzado de verdad, porque …f6 todavía podría atacar e5. La jugada de caballo es válida, pero la casilla no pertenece a las blancas para siempre.",
      },
    },
  ],
  demonstration: {
    id: "positional-outposts/demo",
    fen: "2r1r1k1/pp1qbppp/3p4/4p3/4P3/3Q1N2/PPP2PPP/3RR1K1 w - - 0 1",
    prompt: {
      en: "White's knight on f3 is far from the outpost on d5. Take it there step by step.",
      es: "El caballo blanco de f3 está lejos del puesto avanzado de d5. Llévalo paso a paso.",
    },
    line: ["Nd2", "g6", "Nf1", "Kg7", "Ne3", "Rc5", "Nd5"],
    notes: [
      {
        en: "The knight steps back to change direction.",
        es: "El caballo retrocede para cambiar de rumbo.",
      },
      {
        en: "Black makes a small useful move.",
        es: "Las negras hacen una pequeña jugada útil.",
      },
      {
        en: "From f1 the knight can go to e3.",
        es: "Desde f1 el caballo puede ir a e3.",
      },
      {
        en: "Black waits. No pawn can take control of d5.",
        es: "Las negras esperan. Ningún peón puede controlar d5.",
      },
      {
        en: "Now d5 is one jump away.",
        es: "Ahora d5 está a un salto.",
      },
      {
        en: "The rook adds a guard on d5.",
        es: "La torre añade una defensa sobre d5.",
      },
      {
        en: "The knight arrives and attacks the bishop on e7.",
        es: "El caballo llega y ataca el alfil de e7.",
      },
    ],
    squares: ["d5", "e4"],
    explanation: {
      en: "Moving backwards first cost a few moves, but Black had no way to close d5. Slow manoeuvres work when the position is quiet.",
      es: "Retroceder primero costó unas jugadas, pero las negras no tenían cómo cerrar d5. Las maniobras lentas funcionan cuando la posición es tranquila.",
    },
  },
  exercises: [
    {
      id: "positional-outposts/black-outpost",
      stage: "guided",
      fen: "r1bqkb1r/pp3ppp/2n1pn2/2pp4/3P1P2/2PBPN2/PP4PP/RNBQK2R b KQkq - 2 6",
      prompt: {
        en: "White's pawns stand on d4 and f4. Which square is an outpost for a black knight?",
        es: "Los peones blancos están en d4 y f4. ¿Qué casilla es un puesto avanzado para un caballo negro?",
      },
      idea: {
        en: "It must be protected by a black pawn and safe from every white pawn.",
        es: "Debe estar protegida por un peón negro y a salvo de todos los peones blancos.",
      },
      explanation: {
        en: "The d5 pawn protects e4, and White's d- and f-pawns have already passed it. The pawn on c3 attacks b4, and h3 can chase a piece from g4.",
        es: "El peón de d5 protege e4, y los peones d y f blancos ya pasaron de largo. El peón de c3 ataca b4, y h3 puede echar a una pieza de g4.",
      },
      options: [
        {
          id: "a",
          text: {
            en: "b4",
            es: "b4",
          },
        },
        {
          id: "b",
          text: {
            en: "e4",
            es: "e4",
          },
        },
        {
          id: "c",
          text: {
            en: "g4",
            es: "g4",
          },
        },
      ],
      correct: "b",
    },
    {
      id: "positional-outposts/what-it-hits",
      stage: "independent",
      fen: "r4rk1/1p1qbppp/p2p4/3Np3/4P3/3Q4/PPP2PPP/3R1RK1 b - - 0 1",
      prompt: {
        en: "White's knight has settled on d5. Mark every square it attacks.",
        es: "El caballo blanco se instaló en d5. Marca todas las casillas que ataca.",
      },
      idea: {
        en: "Follow the L-shape in each direction: two steps, then one to the side.",
        es: "Sigue la forma de L en cada dirección: dos pasos y luego uno al costado.",
      },
      explanation: {
        en: "From the centre a knight reaches eight squares. Here they include b6, c7, e7 and f6 inside Black's camp, and the bishop on e7 is under attack.",
        es: "Desde el centro un caballo alcanza ocho casillas. Aquí incluyen b6, c7, e7 y f6 en el campo negro, y el alfil de e7 está atacado.",
      },
      squares: ["c7", "e7", "b6", "f6", "b4", "f4", "c3", "e3"],
      rule: {
        type: "attacks",
        from: "d5",
      },
    },
    {
      id: "positional-outposts/take-post",
      stage: "independent",
      fen: "rnb2rk1/pp2q1pp/2pbpn2/3p1p2/2PP4/1P3NP1/PB2PPBP/RN1Q1RK1 w - - 3 9",
      prompt: {
        en: "Which knight move occupies the outpost that Black's pawn wall left open?",
        es: "¿Qué jugada de caballo ocupa el puesto avanzado que dejó libre el muro de peones negro?",
      },
      idea: {
        en: "Look for the square that your d-pawn protects and that Black's d- and f-pawns have passed.",
        es: "Busca la casilla que protege tu peón d y que los peones d y f negros ya dejaron atrás.",
      },
      explanation: {
        en: "The knight on e5 is backed by the d4 pawn, with the b2 bishop behind it. Black can trade it but cannot chase it with a pawn.",
        es: "El caballo de e5 cuenta con el apoyo del peón de d4, con el alfil de b2 detrás. Las negras pueden cambiarlo, pero no echarlo con un peón.",
      },
      solutions: ["Ne5"],
      unique: false,
    },
    {
      id: "positional-outposts/black-jumps",
      stage: "assessment",
      fen: "r2q1rk1/pb1n1ppp/1p2pn2/2pp4/3P1P2/2PBPN2/PP1N2PP/R2Q1RK1 b - - 0 1",
      prompt: {
        en: "White's pawns on d4 and f4 have left a square behind. Which black knight move takes it?",
        es: "Los peones blancos de d4 y f4 dejaron una casilla atrás. ¿Qué jugada de caballo negra la ocupa?",
      },
      idea: {
        en: "Your d-pawn already protects the square, and the bishop on b7 supports it from afar.",
        es: "Tu peón d ya protege la casilla y el alfil de b7 la apoya desde lejos.",
      },
      explanation: {
        en: "The d5 pawn protects e4 and no white pawn can attack it. If White captures there, …dxe4 is backed by the bishop on b7.",
        es: "El peón de d5 protege e4 y ningún peón blanco puede atacarla. Si las blancas capturan ahí, …dxe4 tiene el apoyo del alfil de b7.",
      },
      solutions: ["Ne4"],
      unique: false,
    },
    {
      id: "positional-outposts/endgame-post",
      stage: "transfer",
      fen: "2b3k1/5p1p/3p2p1/p2Pp3/4P3/3N1P2/P5PP/6K1 w - - 0 1",
      prompt: {
        en: "In this endgame White wants a permanent home for the knight on d3. Which square fits?",
        es: "En este final, las blancas quieren un lugar permanente para el caballo de d3. ¿Qué casilla sirve?",
      },
      idea: {
        en: "Test each square twice: does a white pawn protect it, and can a black pawn attack it?",
        es: "Prueba cada casilla dos veces: ¿la protege un peón blanco? ¿Puede atacarla un peón negro?",
      },
      explanation: {
        en: "White's d5 pawn protects c6, and Black has no b-pawn or d-pawn that can attack it. From there the knight would attack a5 and e5. The f7 pawn guards e6 and the g6 pawn guards f5.",
        es: "El peón de d5 protege c6, y las negras no tienen peón b ni peón d que pueda atacarla. Desde ahí el caballo atacaría a5 y e5. El peón de f7 defiende e6 y el de g6 defiende f5.",
      },
      options: [
        {
          id: "a",
          text: {
            en: "c6",
            es: "c6",
          },
        },
        {
          id: "b",
          text: {
            en: "e6",
            es: "e6",
          },
        },
        {
          id: "c",
          text: {
            en: "f5",
            es: "f5",
          },
        },
      ],
      correct: "a",
    },
  ],
  summary: {
    en: "An outpost is protected by your pawn and safe from theirs. Check what your piece attacks from there before you travel.",
    es: "Un puesto avanzado está protegido por tu peón y a salvo de los del rival. Antes de viajar, revisa qué ataca tu pieza desde ahí.",
  },
};
export default outposts;
