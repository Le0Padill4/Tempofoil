import type { Lesson } from "../../../../domain/pedagogy/curriculum.ts";

const kingSafety: Lesson = {
  id: "positional-king-safety",
  module: "positional",
  title: {
    en: "King safety",
    es: "Seguridad del rey",
  },
  objectives: [
    {
      en: "Judge when to castle and what weakens the king's shelter.",
      es: "Juzgar cuándo enrocar y qué debilita el refugio del rey.",
    },
  ],
  prerequisites: ["fundamentals-opening-principles"],
  concepts: ["king-safety", "castling"],
  difficulty: 2,
  minutes: 13,
  intro: [
    {
      en: "A king in the centre is in danger when central files open. Castling moves it away and brings a rook into play.",
      es: "Un rey en el centro corre peligro cuando se abren columnas centrales. El enroque lo aleja y pone una torre en juego.",
    },
    {
      en: "The pawns in front of the castled king are its shelter. Each pawn move there may leave a hole that cannot be repaired.",
      es: "Los peones delante del rey enrocado son su refugio. Cada avance ahí puede dejar un agujero que no se repara.",
    },
    {
      en: "Danger depends on the attackers. When queens are traded, a central king is often fine and even useful.",
      es: "El peligro depende de los atacantes. Cuando se cambian las damas, un rey en el centro suele estar bien e incluso ser útil.",
    },
  ],
  examples: [
    {
      id: "positional-king-safety/example-1",
      fen: "r1bqk2r/ppp2ppp/2np1n2/2b1p3/2B1P3/2PP1N2/PP3PPP/RNBQK2R w KQkq - 0 6",
      prompt: {
        en: "In the Italian Game both sides castle before opening the centre.",
        es: "En la Italiana los dos bandos enrocan antes de abrir el centro.",
      },
      line: ["O-O", "O-O", "h3"],
      notes: [
        {
          en: "White's king leaves the e-file.",
          es: "El rey blanco deja la columna e.",
        },
        {
          en: "Black does the same.",
          es: "Las negras hacen lo mismo.",
        },
        {
          en: "A small pawn move stops …Bg4 and gives the king air on h2.",
          es: "Una pequeña jugada de peón evita …Bg4 y le da aire al rey en h2.",
        },
      ],
      squares: ["g1", "g8", "h3"],
      explanation: {
        en: "The pawns on f2 and g2 stay home. The move h3 is a small concession that White accepts for a clear reason.",
        es: "Los peones de f2 y g2 se quedan en casa. La jugada h3 es una pequeña concesión que las blancas aceptan por una razón clara.",
      },
    },
    {
      id: "positional-king-safety/example-2",
      fen: "r1bk1b1r/ppp2ppp/2p5/4Pn2/8/5N2/PPP2PPP/RNB2RK1 w - - 0 9",
      prompt: {
        en: "In the Berlin Defence Black loses the right to castle on move eight. Is that a disaster?",
        es: "En la Defensa Berlinesa las negras pierden el derecho a enrocar en la jugada ocho. ¿Es un desastre?",
      },
      line: ["Nc3", "Ke8", "h3", "h5"],
      notes: [
        {
          en: "White develops.",
          es: "Las blancas se desarrollan.",
        },
        {
          en: "The king steps off the open d-file.",
          es: "El rey sale de la columna d abierta.",
        },
        {
          en: "White prepares g4.",
          es: "Las blancas preparan g4.",
        },
        {
          en: "Black slows g4 down and gives the rook on h8 a way into the game.",
          es: "Las negras frenan g4 y le dan juego a la torre de h8.",
        },
      ],
      squares: ["e8", "d8"],
      explanation: {
        en: "Without queens there is no quick attack, so Black's king can live in the centre. The rule about castling did not apply here.",
        es: "Sin damas no hay un ataque rápido, así que el rey negro puede vivir en el centro. Aquí la regla del enroque no se aplicó.",
      },
    },
  ],
  demonstration: {
    id: "positional-king-safety/demo",
    fen: "rnbqkb1r/pppp1ppp/8/4N3/4n3/8/PPPPQPPP/RNB1KB1R b KQkq - 1 4",
    prompt: {
      en: "Black's knight on e4 is attacked and the e-file is about to open. See why a natural retreat fails.",
      es: "El caballo negro de e4 está atacado y la columna e está por abrirse. Mira por qué falla una retirada natural.",
    },
    line: ["Nf6", "Nc6+", "Be7", "Nxd8"],
    notes: [
      {
        en: "The knight saves itself but forgets the king behind it.",
        es: "El caballo se salva, pero olvida al rey que está detrás.",
      },
      {
        en: "The knight moves away and the queen gives check. The knight also attacks d8.",
        es: "El caballo se aparta y la dama da jaque. El caballo también ataca d8.",
      },
      {
        en: "Black must block the check.",
        es: "Las negras tienen que tapar el jaque.",
      },
      {
        en: "The queen is lost.",
        es: "La dama se pierde.",
      },
    ],
    squares: ["e2", "e8", "c6"],
    explanation: {
      en: "The king and a white queen stood on the same file. Before any move, check which lines lead to your king.",
      es: "El rey y la dama blanca estaban en la misma columna. Antes de jugar, revisa qué líneas llevan a tu rey.",
    },
    mistakes: [0],
  },
  exercises: [
    {
      id: "positional-king-safety/castle-now",
      stage: "guided",
      fen: "r1bqk2r/pppp1ppp/2n5/8/1bBPn3/2N2N2/PP3PPP/R1BQK2R w KQkq - 0 8",
      prompt: {
        en: "The centre is open, Black attacks c3 and White's king is on e1. Which move makes the king safe first?",
        es: "El centro está abierto, las negras atacan c3 y el rey blanco está en e1. ¿Qué jugada asegura primero al rey?",
      },
      idea: {
        en: "Count what matters more now: one pawn, or the pin on the diagonal from b4.",
        es: "Piensa qué importa más ahora: un peón o la clavada en la diagonal desde b4.",
      },
      explanation: {
        en: "Castling breaks the pin on the c3 knight and brings the rook towards the open e-file. White may lose a pawn but gets quick play for it.",
        es: "El enroque deshace la clavada del caballo de c3 y acerca la torre a la columna e abierta. Las blancas pueden perder un peón, pero obtienen juego rápido a cambio.",
      },
      solutions: ["O-O"],
    },
    {
      id: "positional-king-safety/leave-file",
      stage: "independent",
      fen: "rnbqk2r/ppp2ppp/3b1n2/3p4/3P4/3B1N2/PPP2PPP/RNBQK2R w KQkq - 4 6",
      prompt: {
        en: "In the Exchange French the e-file is open. Which move takes White's king off it and activates a rook?",
        es: "En la Francesa del Cambio la columna e está abierta. ¿Qué jugada saca al rey blanco de ella y activa una torre?",
      },
      idea: {
        en: "One special move does both jobs at once.",
        es: "Una jugada especial hace las dos cosas a la vez.",
      },
      explanation: {
        en: "The king reaches g1 behind three pawns and the rook can go to e1. Now the open file belongs to White's pieces, not to an attack on White's king.",
        es: "El rey llega a g1 detrás de tres peones y la torre puede ir a e1. Ahora la columna abierta sirve a las piezas blancas y no a un ataque contra su rey.",
      },
      solutions: ["O-O"],
      unique: false,
    },
    {
      id: "positional-king-safety/shelter-hole",
      stage: "independent",
      fen: "r1bq1rk1/ppp2p2/2np1n1p/2b1p1p1/2B1P3/2PP1NB1/PP3PPP/RN1Q1RK1 b - - 1 9",
      prompt: {
        en: "Black pushed the h- and g-pawns to chase the bishop. Which square lost its pawn guard for good?",
        es: "Las negras avanzaron los peones h y g para echar al alfil. ¿Qué casilla perdió para siempre la defensa de un peón?",
      },
      idea: {
        en: "Pawns do not go back. Ask what a pawn on g7 could have guarded.",
        es: "Los peones no vuelven atrás. Pregúntate qué podía defender un peón en g7.",
      },
      explanation: {
        en: "A pawn on g6 would guard f5, but the g-pawn has gone past and the e-pawn stands on e5. The f7 pawn still guards g6 and e6. A white knight would love f5.",
        es: "Un peón en g6 defendería f5, pero el peón g ya pasó de largo y el peón e está en e5. El peón de f7 aún defiende g6 y e6. A un caballo blanco le encantaría f5.",
      },
      options: [
        {
          id: "a",
          text: {
            en: "g6",
            es: "g6",
          },
        },
        {
          id: "b",
          text: {
            en: "f5",
            es: "f5",
          },
        },
        {
          id: "c",
          text: {
            en: "e6",
            es: "e6",
          },
        },
      ],
      correct: "b",
    },
    {
      id: "positional-king-safety/step-out",
      stage: "assessment",
      fen: "r3kr2/p1p2p2/2pq1B1p/3p2p1/2PP4/2n1PQ2/P4PPP/R3K2R w KQq - 0 1",
      prompt: {
        en: "Material is level and both kings are in the centre. Which move removes White's king from the danger on the open diagonal?",
        es: "El material está igualado y los dos reyes están en el centro. ¿Qué jugada aleja al rey blanco del peligro en la diagonal abierta?",
      },
      idea: {
        en: "If the black queen reaches b4, moving the c3 knight could give check. Get out before that happens.",
        es: "Si la dama negra llega a b4, mover el caballo de c3 podría dar jaque. Sal antes de que eso pase.",
      },
      explanation: {
        en: "After castling, …Qb4 no longer lines up with the king on e1. White's pressure on d5 and the strong bishop on f6 remain.",
        es: "Tras el enroque, …Qb4 ya no apunta al rey de e1. La presión blanca sobre d5 y el fuerte alfil de f6 se mantienen.",
      },
      solutions: ["O-O"],
    },
    {
      id: "positional-king-safety/king-comes-out",
      stage: "transfer",
      fen: "4k3/pp3ppp/4p3/8/8/4P3/PP3PPP/4K3 w - - 0 1",
      prompt: {
        en: "All the pieces are gone. Which king moves fit this phase of the game?",
        es: "Ya no quedan piezas. ¿Qué jugadas de rey convienen en esta fase de la partida?",
      },
      idea: {
        en: "No piece can give mate now. Ask what the king can do for you instead.",
        es: "Ya ninguna pieza puede dar mate. Pregúntate qué puede hacer el rey por ti.",
      },
      explanation: {
        en: "The king walks to the centre, where it can support pawns and attack Black's. Hiding it on g1 would waste time in this endgame.",
        es: "El rey camina al centro, donde puede apoyar sus peones y atacar los negros. Esconderlo en g1 sería perder tiempo en este final.",
      },
      solutions: ["Ke2", "Kd2"],
      unique: false,
    },
  ],
  summary: {
    en: "Castle before the centre opens, move shelter pawns only for a reason, and use the king when the attackers are gone.",
    es: "Enroca antes de que se abra el centro, mueve los peones del refugio solo con motivo y usa el rey cuando ya no haya atacantes.",
  },
};
export default kingSafety;
