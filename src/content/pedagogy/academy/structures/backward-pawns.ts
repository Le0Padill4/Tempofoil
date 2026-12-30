import type { Lesson } from "../../../../domain/pedagogy/curriculum.ts";

const backwardPawns: Lesson = {
  id: "structures-backward-pawns",
  module: "structures",
  title: {
    en: "Backward pawns",
    es: "Peones retrasados",
  },
  objectives: [
    {
      en: "Attack a backward pawn through the square in front of it, or free it with a break.",
      es: "Atacar un peón retrasado por la casilla que tiene delante, o liberarlo con una ruptura.",
    },
  ],
  prerequisites: ["structures-isolated-queen-pawn"],
  concepts: ["backward-pawns", "weak-squares"],
  difficulty: 3,
  minutes: 15,
  intro: [
    {
      en: "A backward pawn has fallen behind its neighbours. No friendly pawn can protect it, and an enemy pawn controls the square in front, so it cannot advance safely.",
      es: "Un peón retrasado quedó detrás de sus vecinos. Ningún peón propio puede protegerlo y un peón rival controla la casilla de delante, así que no puede avanzar con seguridad.",
    },
    {
      en: "The attacker first controls the square in front and then piles up on the pawn. The defender looks for the moment to push it, which often solves everything.",
      es: "El atacante primero controla la casilla de delante y luego acumula piezas sobre el peón. El defensor busca el momento de avanzarlo, y eso muchas veces lo resuelve todo.",
    },
    {
      en: "You meet it on d6 in many Sicilians with …e5, on e6 in the French after …f6, and on c6 after a minority attack.",
      es: "Aparece en d6 en muchas Sicilianas con …e5, en e6 en la Francesa después de …f6 y en c6 tras un ataque de minorías.",
    },
  ],
  examples: [
    {
      id: "structures-backward-pawns/example-1",
      fen: "rnbqkb1r/1p2pppp/p2p1n2/8/3NP3/2N5/PPP2PPP/R1BQKB1R w KQkq - 0 6",
      prompt: {
        en: "The Najdorf starts 1.e4 c5 2.Nf3 d6 3.d4 cxd4 4.Nxd4 Nf6 5.Nc3 a6. After …e5 the d6 pawn stays behind.",
        es: "La Najdorf empieza con 1.e4 c5 2.Nf3 d6 3.d4 cxd4 4.Nxd4 Nf6 5.Nc3 a6. Después de …e5 el peón de d6 queda atrás.",
      },
      line: ["Be2", "e5", "Nb3", "Be7", "O-O", "O-O", "Be3", "Be6"],
      notes: [
        {
          en: "White develops calmly.",
          es: "Las blancas se desarrollan con calma.",
        },
        {
          en: "Black gains space but leaves d6 without pawn support.",
          es: "Las negras ganan espacio, pero dejan d6 sin apoyo de peones.",
        },
        {
          en: "The knight steps back.",
          es: "El caballo retrocede.",
        },
        {
          en: "The bishop guards d6.",
          es: "El alfil defiende d6.",
        },
        {
          en: "White castles.",
          es: "Las blancas enrocan.",
        },
        {
          en: "Black castles.",
          es: "Las negras enrocan.",
        },
        {
          en: "White watches b6 and c5.",
          es: "Las blancas vigilan b6 y c5.",
        },
        {
          en: "Black fights for d5.",
          es: "Las negras luchan por d5.",
        },
      ],
      squares: ["d6", "d5", "e4"],
      explanation: {
        en: "White wants to control d5 and press d6. Black wants to play …d5, use the c-file and keep pieces active. The pawn is a weakness only if Black runs out of activity.",
        es: "Las blancas quieren controlar d5 y presionar d6. Las negras quieren jugar …d5, usar la columna c y mantener activas sus piezas. El peón es débil solo si a las negras se les acaba la actividad.",
      },
    },
    {
      id: "structures-backward-pawns/example-2",
      fen: "r1bqkb1r/pp1n1ppp/2n1p3/3pP3/3P4/3B4/PP1NNPPP/R1BQK2R b KQkq - 0 8",
      prompt: {
        en: "In the Tarrasch French Black opens the centre and accepts a backward pawn on e6.",
        es: "En la Francesa Tarrasch las negras abren el centro y aceptan un peón retrasado en e6.",
      },
      line: ["f6", "exf6", "Nxf6", "O-O", "Bd6", "Nf3", "O-O"],
      notes: [
        {
          en: "Black attacks the front of the chain.",
          es: "Las negras atacan el frente de la cadena.",
        },
        {
          en: "White takes.",
          es: "Las blancas toman.",
        },
        {
          en: "The knight becomes active, but e6 is now backward.",
          es: "El caballo se activa, pero e6 queda retrasado.",
        },
        {
          en: "White castles.",
          es: "Las blancas enrocan.",
        },
        {
          en: "Black controls e5.",
          es: "Las negras controlan e5.",
        },
        {
          en: "White also fights for e5.",
          es: "Las blancas también luchan por e5.",
        },
        {
          en: "Black gets the half-open f-file.",
          es: "Las negras obtienen la columna f semiabierta.",
        },
      ],
      squares: ["e6", "e5", "f8"],
      explanation: {
        en: "White tries to hold e5. Black dreams of …e5, and meanwhile has the f-file and free pieces. Activity can fully compensate for a backward pawn.",
        es: "Las blancas intentan dominar e5. Las negras sueñan con …e5 y mientras tanto tienen la columna f y piezas libres. La actividad puede compensar por completo un peón retrasado.",
      },
    },
  ],
  demonstration: {
    id: "structures-backward-pawns/demo",
    fen: "r1r3k1/pp3ppp/2p2n2/3p4/1P1P4/2N1P3/P4PPP/R1R3K1 w - - 0 1",
    prompt: {
      en: "White can create a backward pawn on c6. Do it and then control the square in front.",
      es: "Las blancas pueden crear un peón retrasado en c6. Hazlo y luego controla la casilla de delante.",
    },
    line: ["b5", "Kf8", "bxc6", "bxc6", "Na4"],
    notes: [
      {
        en: "The pawn attacks c6.",
        es: "El peón ataca c6.",
      },
      {
        en: "Black waits and centralises the king.",
        es: "Las negras esperan y centralizan el rey.",
      },
      {
        en: "White opens lines.",
        es: "Las blancas abren líneas.",
      },
      {
        en: "Now no black pawn can protect c6.",
        es: "Ahora ningún peón negro puede proteger c6.",
      },
      {
        en: "The knight controls c5, so the pawn cannot advance, and the c1 rook attacks it.",
        es: "El caballo controla c5, así que el peón no puede avanzar, y la torre de c1 lo ataca.",
      },
    ],
    squares: ["c6", "c5"],
    explanation: {
      en: "First fix the pawn, then attack it. If White forgot about c5, Black would free himself with …c5.",
      es: "Primero fija el peón y después atácalo. Si las blancas olvidaran c5, las negras se liberarían con …c5.",
    },
  },
  exercises: [
    {
      id: "structures-backward-pawns/identify",
      stage: "guided",
      fen: "r1bqkb1r/pp3ppp/2np1n2/1N2p3/4P3/2N5/PPP2PPP/R1BQKB1R w KQkq - 0 7",
      prompt: {
        en: "In this Sveshnikov Sicilian, which black pawn is backward?",
        es: "En esta Siciliana Sveshnikov, ¿qué peón negro está retrasado?",
      },
      idea: {
        en: "Find a pawn whose neighbours are gone or ahead, with an enemy pawn guarding the square in front.",
        es: "Busca un peón cuyos vecinos ya no están o van adelante, con un peón rival controlando la casilla de delante.",
      },
      explanation: {
        en: "Black has no c-pawn and the e-pawn is already on e5, so no pawn can protect d6. White's e4 pawn controls d5.",
        es: "Las negras no tienen peón c y el peón e ya está en e5, así que ningún peón protege d6. El peón blanco de e4 controla d5.",
      },
      options: [
        {
          id: "a",
          text: {
            en: "The pawn on b7",
            es: "El peón de b7",
          },
        },
        {
          id: "b",
          text: {
            en: "The pawn on d6",
            es: "El peón de d6",
          },
        },
        {
          id: "c",
          text: {
            en: "The pawn on f7",
            es: "El peón de f7",
          },
        },
      ],
      correct: "b",
    },
    {
      id: "structures-backward-pawns/sit-in-front",
      stage: "independent",
      fen: "r2q1rk1/1p2bppp/p1npbn2/4p3/4P3/1NN1BP2/PPPQ2PP/2KR1B1R w - - 0 1",
      prompt: {
        en: "Black's backward d-pawn wants to advance. Which move plants a piece in its way?",
        es: "El peón d retrasado de las negras quiere avanzar. ¿Qué jugada le planta una pieza en el camino?",
      },
      idea: {
        en: "Use the square your e-pawn already controls.",
        es: "Usa la casilla que ya controla tu peón e.",
      },
      explanation: {
        en: "The knight stops …d5, which was Black's freeing idea. If Black trades it, the recapture closes the d-file but gives White space on the queenside.",
        es: "El caballo impide …d5, que era la idea liberadora de las negras. Si lo cambian, la captura cierra la columna d, pero da espacio a las blancas en el flanco de dama.",
      },
      solutions: ["Nd5"],
      unique: false,
    },
    {
      id: "structures-backward-pawns/remove-defender",
      stage: "independent",
      fen: "rn1qk2r/1p2bppp/p2pbn2/4p1B1/4P3/1NN5/PPP1BPPP/R2QK2R w KQkq - 4 9",
      prompt: {
        en: "White wants firm control of the square in front of d6. Which trade removes one of its guards?",
        es: "Las blancas quieren un control firme de la casilla delante de d6. ¿Qué cambio elimina a uno de sus defensores?",
      },
      idea: {
        en: "Two black minor pieces watch that square. One of them is within reach of your bishop.",
        es: "Dos piezas menores negras vigilan esa casilla. Una está al alcance de tu alfil.",
      },
      explanation: {
        en: "The knight on f6 guarded d5. After …Bxf6, Nd5 is easier to maintain. White gives up the bishop pair for that square, so it is a real decision.",
        es: "El caballo de f6 defendía d5. Tras …Bxf6, es más fácil mantener Nd5. Las blancas ceden la pareja de alfiles por esa casilla, así que es una decisión de verdad.",
      },
      solutions: ["Bxf6"],
      unique: false,
    },
    {
      id: "structures-backward-pawns/black-goal",
      stage: "assessment",
      fen: "r2q1rk1/pp2bppp/2npbn2/4p3/4P3/1NN1B3/PPP1BPPP/R2Q1RK1 w - - 6 10",
      prompt: {
        en: "Now think as Black. Which pawn move would solve the backward pawn if it can be prepared well?",
        es: "Ahora piensa como las negras. ¿Qué jugada de peón resolvería el problema del peón retrasado si se prepara bien?",
      },
      idea: {
        en: "The cure is to make the weak pawn itself useful.",
        es: "El remedio es que el propio peón débil sea útil.",
      },
      explanation: {
        en: "If …d5 works, the weak pawn trades itself and Black's pieces open up. That is why White spends moves controlling d5. The other moves leave d6 where it is.",
        es: "Si …d5 funciona, el peón débil se cambia y las piezas negras se abren. Por eso las blancas gastan jugadas en controlar d5. Las otras dejan d6 donde está.",
      },
      options: [
        {
          id: "a",
          text: {
            en: "…h6",
            es: "…h6",
          },
        },
        {
          id: "b",
          text: {
            en: "…b6",
            es: "…b6",
          },
        },
        {
          id: "c",
          text: {
            en: "…d5",
            es: "…d5",
          },
        },
      ],
      correct: "c",
    },
    {
      id: "structures-backward-pawns/count-attackers",
      stage: "transfer",
      fen: "1rr3k1/5ppp/2p5/3p4/3P4/2R1P2P/5PP1/2R3K1 w - - 0 1",
      prompt: {
        en: "Black's backward pawn is under fire. Can White win it right now? Play the move.",
        es: "El peón retrasado negro está bajo ataque. ¿Pueden ganarlo ya las blancas? Haz la jugada.",
      },
      idea: {
        en: "Count attackers and defenders on the c-file.",
        es: "Cuenta atacantes y defensores en la columna c.",
      },
      explanation: {
        en: "Two white rooks attack c6 and only the rook on c8 defends it. After …Rxc6 Rxc6 White is a pawn ahead. If Black then checks on b1, the king has h2. Without the pawn on h3, that check would be a back-rank disaster, so look at your king before you count. Waiting is also possible, because the pawn cannot run away.",
        es: "Dos torres blancas atacan c6 y solo la torre de c8 lo defiende. Tras …Rxc6 Rxc6 las blancas quedan con un peón de más. Si las negras dan jaque en b1, el rey tiene h2. Sin el peón en h3, ese jaque sería un desastre en la primera fila, así que mira a tu rey antes de contar. También se puede esperar, porque el peón no puede escapar.",
      },
      solutions: ["Rxc6"],
      unique: false,
    },
  ],
  summary: {
    en: "Control the square in front of a backward pawn before attacking it. If the pawn is yours, prepare its advance.",
    es: "Controla la casilla de delante de un peón retrasado antes de atacarlo. Si es tuyo, prepara su avance.",
  },
};
export default backwardPawns;
