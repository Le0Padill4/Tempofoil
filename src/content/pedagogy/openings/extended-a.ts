import type { Color, Square } from "chess.js";
import type { ConceptId } from "../../../domain/pedagogy/concept.ts";
import type { DifficultyLevel, Text } from "../../../domain/pedagogy/contracts.ts";
import type { OpeningProfile } from "../../../domain/pedagogy/opening.ts";

/** English first, Spanish second. */
type Pair = readonly [en: string, es: string];
/** Short notation for an extended profile. Moves are SAN from move one. */
export type Brief = {
  family: string;
  level: DifficultyLevel;
  idea: Pair;
  white: Pair;
  black: Pair;
  squares: Partial<Record<Square, Pair>>;
  breaks: [side: Color, push: Square, why: Pair][];
  lines: [moves: string, note: Pair][];
  tactics?: [concept: ConceptId, moves: string, from: number, note: Pair][];
  mistakes?: [moves: string, refutation: string, why: Pair][];
  plans: { w: Pair; b: Pair };
  structures?: ConceptId[];
  needs?: ConceptId[];
};
const text = ([en, es]: Pair): Text => ({ en, es });
export const extendedProfile = (b: Brief): OpeningProfile => ({
  family: b.family,
  tier: "extended",
  idea: text(b.idea),
  white: text(b.white),
  black: text(b.black),
  placement: [],
  squares: (Object.entries(b.squares) as [Square, Pair][]).map(([square, why]) => ({
    square,
    why: text(why),
  })),
  breaks: b.breaks.map(([side, push, why]) => ({ side, push, why: text(why) })),
  structures: b.structures ?? [],
  continuations: b.lines.map(([moves, note]) => ({ moves, note: text(note) })),
  tactics: (b.tactics ?? []).map(([concept, moves, from, note]) => ({
    concept,
    moves,
    from,
    note: text(note),
  })),
  mistakes: (b.mistakes ?? []).map(([moves, reply, why]) => ({
    moves,
    refutation: reply.split(" "),
    why: text(why),
  })),
  plans: [
    { side: "w", text: text(b.plans.w) },
    { side: "b", text: text(b.plans.b) },
  ],
  difficulty: b.level,
  prerequisites: b.needs ?? [],
});

const briefs: Brief[] = [
  {
    family: "Amar Opening",
    level: 2,
    idea: [
      "White castles quickly with g3 and Bg2, but the h3 knight will spend another move to rejoin the game, usually through f4.",
      "Las blancas enrocan rápido con g3 y Bg2, pero el caballo de h3 gastará otra jugada para volver al juego, casi siempre por f4.",
    ],
    white: [
      "Castle, then hit Black's center with d4 before it becomes solid.",
      "Enroca y golpea el centro negro con d4 antes de que se consolide.",
    ],
    black: [
      "Keep the pawns on d5 and e5 defended and enjoy the extra space.",
      "Mantén defendidos los peones de d5 y e5 y aprovecha el espacio extra.",
    ],
    squares: {
      f4: [
        "The h3 knight returns to play here once Black's e-pawn no longer guards it.",
        "El caballo de h3 vuelve al juego por aquí cuando el peón e negro deja de controlarla.",
      ],
      h3: [
        "A knight here blocks the h-pawn and can be taken by the c8 bishop.",
        "Un caballo aquí bloquea el peón h y queda al alcance del alfil de c8.",
      ],
    },
    breaks: [
      [
        "w",
        "d4",
        [
          "It challenges e5 without exposing the king the way f4 does.",
          "Disputa e5 sin exponer al rey, algo que f4 sí hace.",
        ],
      ],
    ],
    lines: [
      [
        "Nh3 d5 g3 Nf6 Bg2 e5 O-O",
        [
          "White is safe but slightly worse, because Black owns the center.",
          "Las blancas están seguras pero algo peor, porque el centro es negro.",
        ],
      ],
      [
        "Nh3 e5 g3 d5 Bg2 Nf6 d4",
        [
          "Striking at once with d4 is the most honest way to fight back.",
          "Golpear de inmediato con d4 es la forma más sana de reaccionar.",
        ],
      ],
    ],
    mistakes: [
      [
        "Nh3 d5 g3 e5 f4",
        "Bxh3 Bxh3 exf4",
        [
          "Black removes the h3 knight and wins the f4 pawn. White gets some development for it, not enough.",
          "Las negras eliminan el caballo de h3 y ganan el peón de f4. Las blancas obtienen algo de desarrollo, pero no basta.",
        ],
      ],
    ],
    plans: {
      w: [
        "Trade a pair of central pawns, then look for Nf4 to press d5 together with the g2 bishop.",
        "Cambia un par de peones centrales y busca Nf4 para presionar d5 junto con el alfil de g2.",
      ],
      b: [
        "Develop knights to f6 and c6, put a bishop on e7 and castle. Do not rush to trade for the h3 knight.",
        "Saca los caballos a f6 y c6, pon un alfil en e7 y enroca. No te apures por cambiar el caballo de h3.",
      ],
    },
    needs: ["piece-development", "castling"],
  },
  {
    family: "Amsterdam Attack",
    level: 2,
    idea: [
      "White plays a Sicilian with colors reversed and an extra move, holding back the d-pawn until the b2 bishop is ready.",
      "Las blancas juegan una Siciliana con colores invertidos y un tiempo de más, y guardan el peón d hasta tener listo el alfil de b2.",
    ],
    white: [
      "Open the long diagonal by playing d4 at a moment when Black must exchange.",
      "Abre la gran diagonal con d4 en un momento en que las negras tengan que cambiar.",
    ],
    black: [
      "Blunt the b2 bishop with a solid e5 pawn and a bishop on g7.",
      "Frena al alfil de b2 con un peón firme en e5 y un alfil en g7.",
    ],
    squares: {
      e5: [
        "This pawn blocks the b2 bishop's path toward Black's kingside.",
        "Este peón cierra el paso del alfil de b2 hacia el flanco de rey negro.",
      ],
    },
    breaks: [
      [
        "w",
        "d4",
        ["It attacks e5 and can release the b2 bishop.", "Ataca e5 y puede liberar al alfil de b2."],
      ],
      [
        "b",
        "d5",
        [
          "Played after preparation, it challenges c4 and opens the center.",
          "Bien preparado, desafía c4 y abre el centro.",
        ],
      ],
    ],
    lines: [
      [
        "e3 e5 c4 d6 Nc3 Nc6 b3 Nf6 Bb2 g6 Nf3 Bg7",
        [
          "Both long-diagonal bishops look at e5 from opposite sides. The game is level.",
          "Los dos alfiles de la gran diagonal miran a e5 desde lados opuestos. La partida está igualada.",
        ],
      ],
      [
        "e3 e5 c4 d6 Nc3 Nc6 b3 Nf6 d4",
        [
          "White can also strike first and place the bishop later.",
          "Las blancas también pueden golpear primero y situar el alfil después.",
        ],
      ],
    ],
    mistakes: [
      [
        "e3 e5 c4 d6 Nc3 Nc6 b3 e4",
        "Nxe4",
        [
          "The pawn on e4 has no defender, so the c3 knight simply takes it.",
          "El peón de e4 no tiene defensa, así que el caballo de c3 lo captura sin más.",
        ],
      ],
      [
        "e3 e5 c4 d6 Nc3 Nc6 b3 Nf6 f4",
        "exf4",
        [
          "After the exchange on f4 White's king is open and the dark-squared bishop is still on c1.",
          "Tras el cambio en f4 el rey blanco queda abierto y el alfil sigue en c1.",
        ],
      ],
    ],
    plans: {
      w: [
        "Castle short, exchange on e5 or d4 and use the c4 pawn to keep an eye on d5.",
        "Enroca corto, cambia en e5 o d4 y usa el peón de c4 para vigilar d5.",
      ],
      b: [
        "After castling, prepare …f5 to gain kingside space while e5 stays protected.",
        "Después del enroque prepara …f5 para ganar espacio en el flanco de rey con e5 protegido.",
      ],
    },
  },
  {
    family: "Anderssen's Opening",
    level: 1,
    idea: [
      "White passes the move and hopes that a3 will be useful later, for example in a Sicilian or Queen's Gambit with colors reversed.",
      "Las blancas ceden el turno y esperan que a3 sirva más tarde, por ejemplo en una Siciliana o un Gambito de Dama con colores invertidos.",
    ],
    white: [
      "Reach a familiar setup where no black piece can use b4.",
      "Llega a un esquema conocido en el que ninguna pieza negra pueda usar b4.",
    ],
    black: [
      "Play normal central moves and do not try to punish a3 at once.",
      "Haz jugadas centrales normales y no intentes castigar a3 de inmediato.",
    ],
    squares: {
      b4: [
        "The a3 pawn covers it, which matters after c4 and Nc3.",
        "El peón de a3 la controla, y eso importa después de c4 y Nc3.",
      ],
    },
    breaks: [
      [
        "w",
        "c4",
        [
          "Against …e5 it turns a3 into a real Sicilian move.",
          "Contra …e5 convierte a3 en una jugada típica de la Siciliana.",
        ],
      ],
    ],
    lines: [
      [
        "a3 e5 c4 Nf6 Nc3 d5 cxd5 Nxd5",
        [
          "This is an Open Sicilian with reversed colors, where a3 is useful.",
          "Es una Siciliana Abierta con colores invertidos, donde a3 es útil.",
        ],
      ],
      [
        "a3 d5 d4 Nf6 Nf3",
        [
          "White has a quiet queen's pawn game with equal chances.",
          "Las blancas tienen una partida tranquila de peón de dama con chances iguales.",
        ],
      ],
    ],
    mistakes: [
      [
        "a3 a5 b4",
        "axb4",
        [
          "The a3 pawn cannot recapture without losing the a1 rook, because the a-file is open and nothing defends that rook.",
          "El peón de a3 no puede recapturar sin perder la torre de a1, porque la columna a se abre y nada defiende esa torre.",
        ],
      ],
    ],
    plans: {
      w: [
        "Choose c4 against …e5 and d4 against …d5. Add b4 only when the a1 rook is protected.",
        "Elige c4 contra …e5 y d4 contra …d5. Añade b4 solo cuando la torre de a1 esté protegida.",
      ],
      b: [
        "If White copies your favorite defense, remember that lines relying on …Bb4 no longer work.",
        "Si las blancas copian tu defensa favorita, recuerda que las líneas con …Bb4 ya no funcionan.",
      ],
    },
    needs: ["opening-move-order"],
  },
  {
    family: "Barnes Opening",
    level: 1,
    idea: [
      "The move f3 takes the knight's best square and opens a path to the white king, so White already has to defend with care.",
      "La jugada f3 le quita al caballo su mejor casilla y abre un camino hacia el rey blanco, así que las blancas ya deben defenderse con cuidado.",
    ],
    white: [
      "Reach a normal center with e4 or d4 and avoid moving the g-pawn.",
      "Consigue un centro normal con e4 o d4 y evita mover el peón g.",
    ],
    black: [
      "Take the center and keep the h4 square available for the queen.",
      "Ocupa el centro y conserva la casilla h4 para la dama.",
    ],
    squares: {
      h4: [
        "A queen check from here is the main danger after f3.",
        "Un jaque de dama desde aquí es el mayor peligro después de f3.",
      ],
      f3: [
        "The pawn occupies the square the g1 knight needs.",
        "El peón ocupa la casilla que necesita el caballo de g1.",
      ],
    },
    breaks: [
      [
        "b",
        "d5",
        [
          "It opens lines while White's king is still in the center.",
          "Abre líneas mientras el rey blanco sigue en el centro.",
        ],
      ],
      ["w", "e4", ["It is the one push that gives f3 a purpose.", "Es el único avance que da sentido a f3."]],
    ],
    lines: [
      [
        "f3 e5 e4 Nf6 Nc3",
        [
          "Black is a little better, but White is developing.",
          "Las negras están un poco mejor, pero las blancas se desarrollan.",
        ],
      ],
      [
        "f3 d5 d4 Nf6 Bg5",
        [
          "White tries to win e4 back by attacking the f6 knight.",
          "Las blancas intentan recuperar e4 atacando al caballo de f6.",
        ],
      ],
    ],
    mistakes: [
      [
        "f3 e5 g4",
        "Qh4#",
        [
          "This is the fastest checkmate in chess. The f- and g-pawns have moved and nothing can block between h4 and e1.",
          "Es el mate más rápido del ajedrez. Los peones f y g ya se movieron y nada puede interponerse entre h4 y e1.",
        ],
      ],
      [
        "f3 e5 Kf2",
        "d5",
        [
          "White gives up castling for nothing. Black builds a full center with tempo to spare.",
          "Las blancas renuncian al enroque a cambio de nada. Las negras forman un centro completo con tiempo de sobra.",
        ],
      ],
    ],
    plans: {
      w: [
        "Bring the g1 knight out through e2, develop the c1 bishop and castle long if the kingside feels loose.",
        "Saca el caballo de g1 por e2, desarrolla el alfil de c1 y enroca largo si el flanco de rey se ve débil.",
      ],
      b: [
        "Develop toward the king with …Bc5 and castle, so the diagonal from c5 to g1 stops White from castling short.",
        "Desarrolla hacia el rey con …Bc5 y enroca. La diagonal de c5 a g1 impide el enroque corto blanco.",
      ],
    },
    needs: ["check-and-mate", "king-safety"],
  },
  {
    family: "Clemenz Opening",
    level: 1,
    idea: [
      "White offers Black the first move of a normal game and keeps a small bonus, since …Bg4 will never pin the f3 knight.",
      "Las blancas le ofrecen a las negras la primera jugada de una partida normal y guardan una pequeña ventaja: …Bg4 nunca clavará al caballo de f3.",
    ],
    white: [
      "Transpose to an opening in which h3 is a move you would play anyway.",
      "Pasa a una apertura en la que h3 sea una jugada que harías de todos modos.",
    ],
    black: [
      "Use the free turn for a central pawn, not for a wing adventure.",
      "Usa el turno gratis para un peón central, no para una aventura en el flanco.",
    ],
    squares: {
      g4: [
        "Black's c8 bishop has to look for another post, such as f5.",
        "El alfil de c8 tiene que buscar otro puesto, como f5.",
      ],
    },
    breaks: [
      [
        "w",
        "c4",
        ["It fights for d5 when Black starts with …e5.", "Lucha por d5 cuando las negras empiezan con …e5."],
      ],
    ],
    lines: [
      [
        "h3 d5 d4 Nf6 Nf3",
        [
          "A London setup next would use h3 as a retreat square for the bishop on h2.",
          "Un esquema Londres a continuación aprovecharía h3 para retirar el alfil a h2.",
        ],
      ],
      [
        "h3 e5 c4 Nf6 Nc3",
        [
          "White plays an English Opening with a harmless extra pawn move.",
          "Las blancas juegan una Inglesa con una jugada de peón extra e inofensiva.",
        ],
      ],
    ],
    mistakes: [
      [
        "h3 h5 g4",
        "hxg4",
        [
          "White loses a pawn. Recapturing with hxg4 leaves the h1 rook facing the h8 rook with no defender.",
          "Las blancas pierden un peón. Recapturar con hxg4 deja la torre de h1 frente a la de h8 y sin defensa.",
        ],
      ],
    ],
    plans: {
      w: [
        "Place the dark bishop on f4 and tuck it on h2 if it is chased.",
        "Pon el alfil de casillas oscuras en f4 y guárdalo en h2 si lo atacan.",
      ],
      b: [
        "Develop as you would with White. If White castles short, the h3 pawn can become a target for a bishop on c8.",
        "Desarrolla como lo harías con blancas. Si las blancas enrocan corto, el peón de h3 puede ser un objetivo para el alfil de c8.",
      ],
    },
  },
  {
    family: "Creepy Crawly Formation",
    level: 1,
    idea: [
      "White has spent two moves on the edge pawns, so Black plays as if having the white pieces and one extra tempo.",
      "Las blancas gastaron dos jugadas en los peones de los bordes, así que las negras juegan como si tuvieran las blancas y un tiempo de más.",
    ],
    white: [
      "Attack the d5 and e5 duo with c4 before it moves forward.",
      "Ataca la pareja de d5 y e5 con c4 antes de que avance.",
    ],
    black: [
      "Support both center pawns with pieces before pushing either of them.",
      "Apoya ambos peones centrales con piezas antes de avanzar cualquiera de ellos.",
    ],
    squares: {
      e5: [
        "This pawn needs a guard as soon as a white knight reaches f3.",
        "Este peón necesita defensa en cuanto un caballo blanco llega a f3.",
      ],
    },
    breaks: [
      [
        "w",
        "c4",
        [
          "It is White's best try to dissolve the d5 pawn.",
          "Es el mejor intento blanco de disolver el peón de d5.",
        ],
      ],
      [
        "b",
        "e4",
        ["It gains space when it hits a knight on f3.", "Gana espacio cuando golpea a un caballo en f3."],
      ],
    ],
    lines: [
      [
        "h3 d5 a3 e5 e3 Nf6 c4",
        [
          "White gets a reversed French or Sicilian with a playable game.",
          "Las blancas obtienen una Francesa o Siciliana invertida con juego aceptable.",
        ],
      ],
      [
        "h3 d5 a3 e5 d3 Nf6 Nf3 Bd6",
        [
          "Black defends e5 while preparing to castle.",
          "Las negras defienden e5 mientras preparan el enroque.",
        ],
      ],
    ],
    mistakes: [
      [
        "h3 d5 a3 e5 e4",
        "dxe4",
        [
          "Opening the center helps the side that is ahead in development, and here White also loses a pawn.",
          "Abrir el centro ayuda a quien va adelante en desarrollo, y aquí las blancas además pierden un peón.",
        ],
      ],
    ],
    plans: {
      w: [
        "Keep the position closed until your knights are out and your king has castled.",
        "Mantén la posición cerrada hasta sacar los caballos y enrocar.",
      ],
      b: [
        "Castle first. Then open the center with …e4 or …d4 while White is still catching up.",
        "Primero enroca. Luego abre el centro con …e4 o …d4 mientras las blancas intentan ponerse al día.",
      ],
    },
    needs: ["development-tempo"],
  },
  {
    family: "Formation",
    level: 2,
    idea: [
      "White builds a low wall on the third rank, called the Hippopotamus when every pawn stays there, and dares Black to overextend.",
      "Las blancas levantan un muro bajo en la tercera fila, llamado Hipopótamo cuando todos los peones se quedan ahí, y retan a las negras a excederse.",
    ],
    white: [
      "Finish development behind the wall, then break where Black is thinnest.",
      "Completa el desarrollo detrás del muro y rompe donde las negras estén más débiles.",
    ],
    black: [
      "Improve every piece before opening the game, since White threatens nothing yet.",
      "Mejora todas tus piezas antes de abrir la partida, porque las blancas aún no amenazan nada.",
    ],
    squares: {
      e4: [
        "Black gains room by advancing here if White allows it.",
        "Las negras ganan espacio si logran avanzar hasta aquí.",
      ],
      g2: [
        "The bishop on this square protects the king and presses d5.",
        "El alfil en esta casilla protege al rey y presiona d5.",
      ],
    },
    breaks: [
      [
        "w",
        "c4",
        [
          "It questions d5 while the g2 bishop looks at the same pawn.",
          "Cuestiona d5 mientras el alfil de g2 mira el mismo peón.",
        ],
      ],
      ["w", "f4", ["It attacks e5 once the king has castled.", "Ataca e5 una vez que el rey ha enrocado."]],
    ],
    lines: [
      [
        "a3 e5 g3 d5 Bg2 Nf6 d3 Nc6 Nd2 Bd6 e3 O-O h3 Re8 Ne2",
        [
          "Every white piece has a place, but Black has more room.",
          "Cada pieza blanca tiene su lugar, pero las negras tienen más espacio.",
        ],
      ],
    ],
    mistakes: [
      [
        "a3 e5 g3 d5 Bg2 Nf6 d3 Nc6 Nf3 e4 Ng5",
        "h6",
        [
          "The knight is sent to h3, where it bites on nothing, and Black keeps the e4 wedge.",
          "El caballo es expulsado a h3, donde no hace nada, y las negras conservan la cuña de e4.",
        ],
      ],
    ],
    plans: {
      w: [
        "Castle and choose one break, c4 or f4. Playing neither leaves you waiting to be squeezed.",
        "Enroca y elige una ruptura, c4 o f4. Si no juegas ninguna, solo esperas a que te aprieten.",
      ],
      b: [
        "Centralize the rooks on e8 and d8 and push …e4 or …d4 when it opens a file for them.",
        "Centraliza las torres en e8 y d8 y avanza …e4 o …d4 cuando eso les abra una columna.",
      ],
    },
    structures: ["space-advantage"],
  },
  {
    family: "Global Opening",
    level: 1,
    idea: [
      "Both rook pawns have moved, so White's real opening starts on move three, usually with c4 or d3.",
      "Los dos peones de torre ya se movieron, así que la verdadera apertura blanca empieza en la jugada tres, normalmente con c4 o d3.",
    ],
    white: [
      "Stay flexible and avoid opening the e1-h4 diagonal.",
      "Mantente flexible y evita abrir la diagonal e1-h4.",
    ],
    black: [
      "Claim d5 as well and develop the knights behind the pawns.",
      "Ocupa también d5 y desarrolla los caballos detrás de los peones.",
    ],
    squares: {
      g3: [
        "With the pawn on h3, a queen on g3 cannot be captured by the h-pawn.",
        "Con el peón en h3, una dama negra en g3 ya no puede ser capturada por el peón h.",
      ],
    },
    breaks: [
      [
        "w",
        "c4",
        [
          "It leads to an English Opening where a3 prevents …Bb4.",
          "Lleva a una Inglesa en la que a3 impide …Bb4.",
        ],
      ],
    ],
    lines: [
      [
        "h3 e5 a3 Nf6 c4",
        [
          "White is hardly worse because the center is not fixed yet.",
          "Las blancas casi no están peor, porque el centro aún no está definido.",
        ],
      ],
      [
        "h3 e5 a3 d5 d3 Nf6 Nf3",
        [
          "White attacks e5 with a piece and prepares g3.",
          "Las blancas atacan e5 con una pieza y preparan g3.",
        ],
      ],
    ],
    mistakes: [
      [
        "h3 e5 a3 d5 d4 e4 f3",
        "Qh4+ Kd2",
        [
          "The move h3 removed the pawn cover from g3. A block with g3 loses that pawn with check, so the king must walk.",
          "La jugada h3 quitó el apoyo de peón a g3. Interponer g3 pierde ese peón con jaque, así que el rey debe caminar.",
        ],
      ],
    ],
    plans: {
      w: [
        "Develop the kingside first and castle. The a3 pawn may later support b4.",
        "Desarrolla primero el flanco de rey y enroca. El peón de a3 podrá apoyar b4 más adelante.",
      ],
      b: [
        "Keep the queen's route to h4 in mind whenever the f2 pawn moves.",
        "Ten presente la ruta de la dama a h4 cada vez que se mueva el peón de f2.",
      ],
    },
  },
  {
    family: "Grob Opening",
    level: 3,
    idea: [
      "White gambles on surprise. The g2 bishop and a later c4 aim at b7, but the kingside pawns never recover.",
      "Las blancas apuestan a la sorpresa. El alfil de g2 y un c4 posterior apuntan a b7, pero los peones del flanco de rey no se recuperan.",
    ],
    white: [
      "Provoke Black into grabbing pawns while the long diagonal opens.",
      "Provoca que las negras capturen peones mientras se abre la gran diagonal.",
    ],
    black: [
      "Defend b7 and d5 first with …c6. The g4 pawn will remain weak.",
      "Defiende primero b7 y d5 con …c6. El peón de g4 seguirá siendo débil.",
    ],
    squares: {
      b7: [
        "It loses its guard when the c8 bishop leaves to capture on g4.",
        "Pierde su defensa cuando el alfil de c8 sale a capturar en g4.",
      ],
      h4: ["A black queen here attacks both f2 and g4.", "Una dama negra aquí ataca f2 y g4."],
    },
    breaks: [
      [
        "w",
        "c4",
        [
          "It tries to pull the d5 pawn off the bishop's diagonal.",
          "Intenta sacar al peón de d5 de la diagonal del alfil.",
        ],
      ],
      [
        "b",
        "e5",
        [
          "With pawns on d5 and e5 Black has a clear edge.",
          "Con peones en d5 y e5 las negras tienen clara ventaja.",
        ],
      ],
    ],
    lines: [
      [
        "g4 d5 Bg2 c6 h3",
        [
          "Black shuts the long diagonal and is comfortably better.",
          "Las negras cierran la gran diagonal y están cómodamente mejor.",
        ],
      ],
      [
        "g4 d5 h3 e5 Bg2",
        ["Protecting g4 costs White the center.", "Proteger g4 les cuesta el centro a las blancas."],
      ],
    ],
    mistakes: [
      [
        "g4 d5 Bg2 Bxg4 c4 dxc4",
        "Bxb7",
        [
          "The d5 pawn was the lock on the diagonal. Now b7 falls and the a8 rook is attacked, so …c6 was needed.",
          "El peón de d5 cerraba la diagonal. Ahora cae b7 y la torre de a8 queda atacada; hacía falta …c6.",
        ],
      ],
      [
        "g4 e5 f3",
        "Qh4#",
        [
          "Defending g4 with the f-pawn walks into mate, since no piece can block on f2 or g3.",
          "Defender g4 con el peón f permite el mate, porque ninguna pieza puede interponerse en f2 o g3.",
        ],
      ],
    ],
    plans: {
      w: [
        "Do not castle short out of habit. Put the king on the queenside after d3, Nc3 and Bd2.",
        "No enroques corto por costumbre. Lleva el rey al flanco de dama tras d3, Nc3 y Bd2.",
      ],
      b: [
        "Strike with …h5 at a calm moment. It breaks the g4 chain and opens a file toward the white king.",
        "Golpea con …h5 en un momento tranquilo. Rompe los peones de g4 y h3 y abre una columna hacia el rey blanco.",
      ],
    },
    needs: ["king-safety", "check-and-mate"],
  },
  {
    family: "Hungarian Opening",
    level: 2,
    idea: [
      "This first move can become a King's Indian with an extra tempo, a Catalan or an English, so move order matters more than memory.",
      "Esta primera jugada puede convertirse en una India de Rey con un tiempo de más, una Catalana o una Inglesa, por lo que importa más el orden que la memoria.",
    ],
    white: [
      "Wait to see Black's center, then choose between d4, c4 and d3.",
      "Espera a ver el centro negro y luego elige entre d4, c4 y d3.",
    ],
    black: [
      "Pick a setup you know with White's bishop on g2 already in mind.",
      "Elige un esquema conocido contando ya con el alfil blanco en g2.",
    ],
    squares: {
      d5: [
        "The long diagonal runs through it, so any exchange there wakes the g2 bishop.",
        "La gran diagonal pasa por aquí, así que cualquier cambio en ella despierta al alfil de g2.",
      ],
    },
    breaks: [
      [
        "w",
        "e4",
        [
          "It works after d3 and Nbd2 against a black pawn on d5.",
          "Funciona después de d3 y Nbd2 contra un peón negro en d5.",
        ],
      ],
      ["w", "c4", ["It pressures d5 from the side.", "Presiona d5 desde el costado."]],
    ],
    lines: [
      [
        "g3 d5 Bg2 Nf6 Nf3 g6 O-O Bg7 d4",
        [
          "White reaches a calm double-fianchetto position with d4.",
          "Las blancas llegan con d4 a una posición tranquila con ambos fianchettos de rey.",
        ],
      ],
      [
        "g3 e5 Bg2 d5 d3 Nf6 Nf3",
        [
          "Black takes the full center and White plays a reversed Pirc.",
          "Las negras toman todo el centro y las blancas juegan una Pirc invertida.",
        ],
      ],
    ],
    mistakes: [
      [
        "g3 d5 Bg2 e5 b4",
        "Bxb4",
        [
          "The gambit offers a wing pawn, but the d5 and e5 pawns are still standing after Black takes it.",
          "El gambito ofrece un peón del flanco, pero los peones de d5 y e5 siguen firmes después de la captura.",
        ],
      ],
    ],
    plans: {
      w: [
        "With Black pawns on d5 and e5, play like a King's Indian: castle, d3, Nbd2 and e4.",
        "Con peones negros en d5 y e5, juega como en la India de Rey: enroque, d3, Nbd2 y e4.",
      ],
      b: [
        "Place the c-pawn on c6 to make the g2 bishop stare at a solid chain.",
        "Pon el peón en c6 para que el alfil de g2 choque contra una cadena sólida.",
      ],
    },
    needs: ["opening-move-order"],
  },
  {
    family: "Kádas Opening",
    level: 2,
    idea: [
      "White gains a little wing space and gives up a tempo plus the safest place for the king.",
      "Las blancas ganan algo de espacio en el flanco y entregan un tiempo y el refugio más seguro para su rey.",
    ],
    white: [
      "Return to central play right away and think about castling long.",
      "Vuelve enseguida al centro y piensa en el enroque largo.",
    ],
    black: [
      "Take the center and leave the h-pawn alone, since it is not a threat.",
      "Toma el centro y deja en paz el peón h, porque no es una amenaza.",
    ],
    squares: {
      g4: [
        "With no h3 available, a black bishop or knight can settle here.",
        "Como ya no existe h3, un alfil o caballo negro puede instalarse aquí.",
      ],
    },
    breaks: [
      [
        "b",
        "c5",
        [
          "It attacks d4 before White has finished developing.",
          "Ataca d4 antes de que las blancas terminen su desarrollo.",
        ],
      ],
      ["w", "h5", ["It only makes sense against a pawn on g6.", "Solo tiene sentido contra un peón en g6."]],
    ],
    lines: [
      [
        "h4 d5 d4 Nf6 Nf3",
        [
          "Black already has an easy game with the light bishop free.",
          "Las negras ya tienen un juego fácil con el alfil de casillas claras libre.",
        ],
      ],
      [
        "h4 e5 e4 Nf6 Nc3",
        [
          "White returns to a Vienna-like position with a weakened g4.",
          "Las blancas regresan a una posición tipo Vienesa con g4 debilitada.",
        ],
      ],
    ],
    mistakes: [
      [
        "h4 d5 Rh3",
        "Bxh3",
        [
          "The rook steps onto the c8 bishop's diagonal, which …d5 has just opened.",
          "La torre pisa la diagonal del alfil de c8, que …d5 acaba de abrir.",
        ],
      ],
    ],
    plans: {
      w: [
        "Develop the queenside pieces first so the king can leave the center to the left.",
        "Desarrolla primero las piezas del flanco de dama para que el rey salga del centro por ese lado.",
      ],
      b: [
        "Post a piece on g4, castle and open the c-file if White castles long.",
        "Sitúa una pieza en g4, enroca y abre la columna c si las blancas enrocan largo.",
      ],
    },
    needs: ["castling"],
  },
  {
    family: "Lasker Simul Special",
    level: 2,
    idea: [
      "Black attacks a castled position that does not exist yet, and White can answer calmly in the center.",
      "Las negras atacan un enroque que todavía no existe, y las blancas pueden responder con calma en el centro.",
    ],
    white: [
      "Meet the wing push with d4 or stop it by placing the pawn on h4.",
      "Responde al avance lateral con d4 o detenlo poniendo el peón en h4.",
    ],
    black: [
      "Open the h-file only when a rook and another piece can use it.",
      "Abre la columna h solo cuando una torre y otra pieza puedan usarla.",
    ],
    squares: {
      g5: [
        "After h4 a white knight or bishop gets a stable post here, since …h5 gave up …h6.",
        "Tras h4, un caballo o alfil blanco tiene aquí un puesto estable, porque …h5 renunció a …h6.",
      ],
    },
    breaks: [
      [
        "b",
        "h4",
        [
          "It attacks g3 and tries to give the h8 rook a file.",
          "Ataca g3 e intenta darle una columna a la torre de h8.",
        ],
      ],
      [
        "w",
        "d4",
        [
          "It punishes the time Black spent on the rim.",
          "Castiga el tiempo que las negras gastaron en el borde.",
        ],
      ],
    ],
    lines: [
      [
        "g3 h5 Nf3 d5 d4",
        [
          "The f3 knight covers h4 and White has the better center.",
          "El caballo de f3 cubre h4 y las blancas tienen mejor centro.",
        ],
      ],
      [
        "g3 h5 h4 d5 Bg2",
        [
          "Blocking the pawn keeps the kingside closed.",
          "Bloquear el peón mantiene cerrado el flanco de rey.",
        ],
      ],
    ],
    mistakes: [
      [
        "g3 h5 h4 g5",
        "hxg5",
        [
          "Black loses the g5 pawn and opens the h-file for White. The h1 rook now attacks h5.",
          "Las negras pierden el peón de g5 y abren la columna h a las blancas. Ahora la torre de h1 ataca h5.",
        ],
      ],
    ],
    plans: {
      w: [
        "Delay castling short while …h4 is possible. Build with d4, Nf3 and Bf4 first.",
        "Retrasa el enroque corto mientras exista …h4. Construye antes con d4, Nf3 y Bf4.",
      ],
      b: [
        "Bring the b8 knight and c8 bishop out before pushing again, or the h-pawn becomes a weakness.",
        "Saca el caballo de b8 y el alfil de c8 antes de avanzar otra vez, o el peón h será una debilidad.",
      ],
    },
  },
  {
    family: "Mieses Opening",
    level: 1,
    idea: [
      "White copies Black's Pirc and Philidor setups with an extra move, giving up the first claim to the center.",
      "Las blancas copian los esquemas negros de la Pirc y la Philidor con una jugada de más, y ceden el primer turno en el centro.",
    ],
    white: ["Set up Nf3, g3 and Bg2, then aim for e4 or c4.", "Coloca Nf3, g3 y Bg2 y busca luego e4 o c4."],
    black: [
      "Occupy d5 and e5 but keep both pawns supported by pieces.",
      "Ocupa d5 y e5, pero mantén ambos peones apoyados por piezas.",
    ],
    squares: {
      e4: [
        "White's d3 pawn guards it, so a black pawn landing here can be taken.",
        "El peón de d3 la controla, así que un peón negro que llegue aquí puede ser capturado.",
      ],
    },
    breaks: [
      [
        "w",
        "e4",
        [
          "It challenges d5 and gives the center a fixed shape.",
          "Desafía d5 y le da al centro una forma fija.",
        ],
      ],
      [
        "w",
        "c4",
        ["It attacks d5 while the g2 bishop supports it.", "Ataca d5 con el apoyo del alfil de g2."],
      ],
    ],
    lines: [
      [
        "d3 e5 Nf3 Nc6 g3 d5 Bg2 Nf6 O-O",
        [
          "White has a reversed Pirc and is only a touch behind.",
          "Las blancas tienen una Pirc invertida y apenas están por detrás.",
        ],
      ],
      [
        "d3 d5 Nf3 Nf6 g3",
        ["This heads for a King's Indian Attack.", "Esto lleva a un Ataque Indio de Rey."],
      ],
    ],
    mistakes: [
      [
        "d3 e5 Nf3 e4",
        "dxe4",
        [
          "Chasing the f3 knight forgets that d3 already guards e4. White wins a clean pawn.",
          "Perseguir al caballo de f3 olvida que d3 ya controla e4. Las blancas ganan un peón limpio.",
        ],
      ],
      [
        "d3 g6 g4",
        "d5",
        [
          "The g4 pawn is left exposed: the c8 bishop now looks straight at it.",
          "El peón de g4 queda expuesto: el alfil de c8 ahora lo mira de frente.",
        ],
      ],
    ],
    plans: {
      w: [
        "After castling, prepare e4 with Nbd2 and place a rook on e1.",
        "Tras enrocar, prepara e4 con Nbd2 y coloca una torre en e1.",
      ],
      b: [
        "Use your extra room to develop freely, and reply to e4 by keeping the tension in the center.",
        "Usa tu mayor espacio para desarrollarte con libertad y responde a e4 manteniendo la tensión central.",
      ],
    },
  },
  {
    family: "Polish Opening",
    level: 2,
    idea: [
      "White trades the b-pawn for Black's e-pawn in the main line, getting more central pawns but less development.",
      "En la línea principal las blancas cambian el peón b por el peón e negro: obtienen más peones centrales pero menos desarrollo.",
    ],
    white: [
      "Use the extra central pawn after b4 for e5 and castle before it is too late.",
      "Aprovecha el peón central de más tras el cambio de b4 por e5 y enroca a tiempo.",
    ],
    black: [
      "Develop fast and open the center while White's king is uncastled.",
      "Desarrolla rápido y abre el centro mientras el rey blanco no ha enrocado.",
    ],
    squares: {
      e5: [
        "The b2 bishop wins this pawn if Black spends time taking on b4.",
        "El alfil de b2 gana este peón si las negras usan un tiempo en capturar b4.",
      ],
      g7: [
        "Once the b2 bishop reaches e5, this pawn is under fire.",
        "Cuando el alfil de b2 llega a e5, este peón queda bajo ataque.",
      ],
    },
    breaks: [
      [
        "w",
        "c4",
        ["It turns wing space into control of d5.", "Transforma el espacio del flanco en control de d5."],
      ],
      [
        "b",
        "a5",
        ["It asks the b4 pawn to advance or be exchanged.", "Obliga al peón de b4 a avanzar o a cambiarse."],
      ],
    ],
    lines: [
      [
        "b4 e5 Bb2 Bxb4 Bxe5 Nf6 Nf3 O-O e3",
        [
          "Black leads in development and White has a central pawn majority.",
          "Las negras van adelante en desarrollo y las blancas tienen mayoría de peones centrales.",
        ],
      ],
      [
        "b4 Nf6 Bb2 e6 b5 d5 e3",
        [
          "The b-pawn moves on, leaving a balanced game.",
          "El peón b sigue avanzando y la partida queda equilibrada.",
        ],
      ],
    ],
    mistakes: [
      [
        "b4 e5 Bb2 Bxb4 Bxe5 Nc6",
        "Bxg7",
        [
          "Attacking the bishop overlooks that it eats g7 and then the h8 rook.",
          "Atacar al alfil pasa por alto que captura g7 y luego la torre de h8.",
        ],
      ],
      [
        "b4 e5 Bb2 f6 b5 d5 e3 Be6 Bxe5",
        "fxe5 Qh5+",
        [
          "The check on h5 wins back only pawns. White has given a whole bishop for them.",
          "El jaque en h5 solo recupera peones. Las blancas han dado un alfil entero por ellos.",
        ],
      ],
    ],
    plans: {
      w: [
        "Complete e3, Be2 and castling, then roll c4 and d4 with the long diagonal behind them.",
        "Completa e3, Be2 y el enroque, y luego avanza c4 y d4 con la gran diagonal detrás.",
      ],
      b: [
        "Put a rook on e8 and play …d5 so White never gets a free hand in the center.",
        "Pon una torre en e8 y juega …d5 para que las blancas no dominen el centro.",
      ],
    },
    needs: ["piece-safety"],
  },
  {
    family: "Polish Opening, with d5",
    level: 2,
    idea: [
      "Black refuses to trade the e-pawn for the b-pawn, so White keeps the queenside clamp but gets no central majority.",
      "Las negras no aceptan cambiar el peón e por el peón b: las blancas conservan la presión en el flanco de dama, pero sin mayoría central.",
    ],
    white: [
      "Guard b4 with a3 or move it to b5, and fight for e5 with pieces.",
      "Defiende b4 con a3 o avánzalo a b5, y lucha por e5 con piezas.",
    ],
    black: [
      "Hit b4 with …e6 or …a5 to make White spend a move on it.",
      "Ataca b4 con …e6 o …a5 para que las blancas gasten una jugada en él.",
    ],
    squares: {
      b4: [
        "The f8 bishop attacks this pawn the moment …e6 is played.",
        "El alfil de f8 ataca este peón en cuanto se juega …e6.",
      ],
      e5: [
        "White's knight and b2 bishop share this square.",
        "El caballo y el alfil de b2 comparten esta casilla.",
      ],
    },
    breaks: [
      [
        "w",
        "c4",
        [
          "It challenges d5 with the b-pawn already covering c5.",
          "Desafía d5 con el peón b controlando ya c5.",
        ],
      ],
      [
        "b",
        "c5",
        [
          "After b5 this push is possible, but check bxc6 en passant.",
          "Tras b5 este avance es posible, pero calcula bxc6 al paso.",
        ],
      ],
    ],
    lines: [
      [
        "b4 d5 Bb2 Nf6 Nf3 e6 a3 Be7 e3",
        [
          "White has protected b4 in time and stands level.",
          "Las blancas protegieron b4 a tiempo y la partida está igualada.",
        ],
      ],
      [
        "b4 d5 Bb2 Bf5 e3 e6 b5 Nf6",
        [
          "Black develops the light bishop outside the pawn chain.",
          "Las negras sacan el alfil de casillas claras fuera de la cadena de peones.",
        ],
      ],
    ],
    mistakes: [
      [
        "b4 d5 Bb2 Nf6 Nf3 e6 e3",
        "Bxb4",
        [
          "The move …e6 uncovered an attack on b4. White continued developing and lost the pawn for nothing.",
          "La jugada …e6 descubrió un ataque a b4. Las blancas siguieron desarrollando y perdieron el peón a cambio de nada.",
        ],
      ],
    ],
    plans: {
      w: [
        "Play Be2, castle and prepare c4. A knight on e5 supports the queenside push.",
        "Juega Be2, enroca y prepara c4. Un caballo en e5 apoya el avance en el flanco de dama.",
      ],
      b: [
        "Trade pieces on e5 and use the c5 square if the b-pawn has gone to b5.",
        "Cambia piezas en e5 y usa la casilla c5 si el peón b ya llegó a b5.",
      ],
    },
  },
  {
    family: "Saragossa Opening",
    level: 1,
    idea: [
      "White asks for a Slav or Caro-Kann structure with an extra tempo, which is solid but puts no pressure on Black.",
      "Las blancas buscan una estructura de Eslava o Caro-Kann con un tiempo de más: es sólida, pero no presiona a las negras.",
    ],
    white: [
      "Get d4 in with a pawn ready to recapture there.",
      "Logra jugar d4 con un peón listo para recapturar.",
    ],
    black: [
      "Take a fair share of the center with …d5 and free piece play.",
      "Toma tu parte del centro con …d5 y juego libre de piezas.",
    ],
    squares: {
      d4: [
        "If Black trades here, the c-pawn recaptures and keeps a pawn in the center.",
        "Si las negras cambian aquí, el peón c recaptura y mantiene un peón en el centro.",
      ],
    },
    breaks: [["w", "d4", ["It is the whole point of c3.", "Es la razón de ser de c3."]]],
    lines: [
      [
        "c3 e5 d4 exd4 cxd4 d5",
        [
          "The Exchange Queen's Gambit (Carlsbad) structure appears; it is not symmetrical.",
          "Aparece la estructura del Gambito de Dama del Cambio (Carlsbad), que no es simétrica.",
        ],
      ],
      [
        "c3 d5 d4 Nf6 Bf4",
        [
          "White plays a London with the c-pawn already placed.",
          "Las blancas juegan un Londres con el peón c ya colocado.",
        ],
      ],
    ],
    mistakes: [
      [
        "c3 e5 f4",
        "exf4",
        [
          "The c3 pawn does not help recover f4, and the h4 check becomes a real problem.",
          "El peón de c3 no ayuda a recuperar f4, y el jaque en h4 pasa a ser un problema real.",
        ],
      ],
    ],
    plans: {
      w: [
        "In the Carlsbad structure develop Nc3, Bf4 and e3, and use the c-file for a rook.",
        "En la estructura Carlsbad desarrolla Nc3, Bf4 y e3, y usa la columna c para una torre.",
      ],
      b: [
        "Mirror White's development and bring the c8 bishop to f5 before playing …e6.",
        "Imita el desarrollo blanco y saca el alfil de c8 a f5 antes de jugar …e6.",
      ],
    },
  },
  {
    family: "Sodium Attack",
    level: 2,
    idea: [
      "The knight's trip through a3 only makes sense if it reaches c4, and Black can use those moves to take the center.",
      "El viaje del caballo por a3 solo tiene sentido si llega a c4, y las negras pueden usar esas jugadas para tomar el centro.",
    ],
    white: [
      "Bring the a3 knight back to life through c4 or c2.",
      "Devuelve la vida al caballo de a3 por c4 o c2.",
    ],
    black: [
      "Build the pawn center and chase the knight if it settles on c4.",
      "Forma el centro de peones y persigue al caballo si se instala en c4.",
    ],
    squares: {
      c4: [
        "From here the knight attacks e5, but …d5 or …b5 can drive it off.",
        "Desde aquí el caballo ataca e5, pero …d5 o …b5 pueden echarlo.",
      ],
      a3: [
        "The f8 bishop can take the knight here and double White's a-pawns.",
        "El alfil de f8 puede capturar aquí el caballo y doblar los peones a blancos.",
      ],
    },
    breaks: [
      [
        "w",
        "c3",
        [
          "It prepares d4 and gives the knight the c2 square.",
          "Prepara d4 y le da al caballo la casilla c2.",
        ],
      ],
      ["b", "d5", ["It takes c4 away from the knight.", "Le quita c4 al caballo."]],
    ],
    lines: [
      [
        "Na3 d5 d4 Nf6 Bf4",
        [
          "White plays a London with a misplaced knight.",
          "Las blancas juegan un Londres con un caballo mal ubicado.",
        ],
      ],
      [
        "Na3 e5 d3 Nf6 c3",
        [
          "White prepares Nc2, but Black already leads in the center.",
          "Las blancas preparan Nc2, pero las negras ya dominan el centro.",
        ],
      ],
    ],
    mistakes: [
      [
        "Na3 g6 g4",
        "d5",
        [
          "White weakens the second wing as well. The d5 pawn opens the c8 bishop toward g4.",
          "Las blancas debilitan también el otro flanco. El avance a d5 abre el alfil de c8 hacia g4.",
        ],
      ],
      [
        "Na3 e5 Nc4 d5 Nxe5 Qg5",
        "d4",
        [
          "The queen attacks e5 and g2, but d4 opens the c1 bishop against her and protects the knight.",
          "La dama ataca e5 y g2, pero d4 abre el alfil de c1 contra ella y protege el caballo.",
        ],
      ],
    ],
    plans: {
      w: [
        "Route the knight Nc2-e3 when the center closes, so it presses d5.",
        "Lleva el caballo por c2 a e3 cuando se cierre el centro, para presionar d5.",
      ],
      b: [
        "Consider …Bxa3 only if you can keep the position closed against White's two bishops.",
        "Considera …Bxa3 solo si puedes mantener la posición cerrada frente a los dos alfiles blancos.",
      ],
    },
  },
  {
    family: "Valencia Opening",
    level: 2,
    idea: [
      "White prepares a Philidor-style setup, but the d2 knight must move again before the c1 bishop can join the game.",
      "Las blancas preparan un esquema tipo Philidor, pero el caballo de d2 debe moverse otra vez para que el alfil de c1 entre en juego.",
    ],
    white: [
      "Get e4 in, castle and reroute the d2 knight to c4 or f1.",
      "Juega e4, enroca y reubica el caballo de d2 en c4 o f1.",
    ],
    black: [
      "Use the free hand to place pawns on d5 and e5.",
      "Aprovecha la libertad para colocar peones en d5 y e5.",
    ],
    squares: {
      c4: [
        "The d2 knight can jump here after …dxe4 and press e5.",
        "El caballo de d2 puede saltar aquí tras …dxe4 y presionar e5.",
      ],
    },
    breaks: [
      [
        "w",
        "e4",
        ["It stops Black from expanding any further.", "Impide que las negras sigan expandiéndose."],
      ],
    ],
    lines: [
      [
        "d3 e5 Nd2 Nf6 e4 Bc5 Ngf3",
        [
          "White has a tidy position in which e5 needs care.",
          "Las blancas tienen una posición ordenada en la que hay que cuidar e5.",
        ],
      ],
      [
        "d3 e5 Nd2 d5 Ngf3 Nc6 g3",
        [
          "The kingside fianchetto leads to a reversed Pirc.",
          "El fianchetto de rey lleva a una Pirc invertida.",
        ],
      ],
    ],
    mistakes: [
      [
        "d3 e5 Nd2 Nf6 g4",
        "Nxg4",
        [
          "The d2 knight blocks the c1 bishop, so nothing recaptures and White has only lost a pawn.",
          "El caballo de d2 tapa al alfil de c1; nada recaptura y las blancas solo han perdido un peón.",
        ],
      ],
    ],
    plans: {
      w: [
        "Follow with Be2, castling and Re1, then Nf1 to free the c1 bishop.",
        "Sigue con Be2, enroque y Re1, y luego Nf1 para liberar el alfil de c1.",
      ],
      b: [
        "Point a bishop at f2 from c5 and castle before White untangles.",
        "Apunta con un alfil a f2 desde c5 y enroca antes de que las blancas se desenreden.",
      ],
    },
  },
  {
    family: "Van Geet Opening",
    level: 2,
    idea: [
      "White invites …d5 in order to hit it with e4, reaching open play while Black decides whether to push or exchange.",
      "Las blancas invitan a …d5 para golpear con e4 y llegar a un juego abierto mientras las negras deciden si avanzan o cambian.",
    ],
    white: [
      "Keep pieces active, because the c-pawn is blocked behind the knight.",
      "Mantén activas las piezas, porque el peón c está bloqueado detrás del caballo.",
    ],
    black: [
      "Gain time on the c3 knight with …d4 when it is safe.",
      "Gana tiempo sobre el caballo de c3 con …d4 cuando sea seguro.",
    ],
    squares: {
      e4: [
        "White recaptures here with a well-placed knight after an exchange.",
        "Las blancas recapturan aquí con un caballo bien situado tras un cambio.",
      ],
      g3: [
        "The knight often travels by e2 to this square to watch f5.",
        "El caballo suele viajar por e2 a esta casilla para vigilar f5.",
      ],
    },
    breaks: [
      ["w", "e4", ["It attacks d5 on move two.", "Ataca d5 en la segunda jugada."]],
      [
        "w",
        "f4",
        ["It attacks e5, the base of the chain on d4 and e5.", "Ataca e5, la base de la cadena de d4 y e5."],
      ],
    ],
    lines: [
      [
        "Nc3 d5 e4 d4 Nce2 e5 Ng3",
        [
          "Black has space and White plays around the chain.",
          "Las negras tienen espacio y las blancas juegan alrededor de la cadena.",
        ],
      ],
      [
        "Nc3 d5 e4 dxe4 Nxe4 Nf6",
        [
          "The exchange clears d5 and e4 of pawns, and Black develops by attacking the e4 knight.",
          "El cambio despeja de peones d5 y e4, y las negras se desarrollan atacando al caballo de e4.",
        ],
      ],
    ],
    mistakes: [
      [
        "Nc3 e5 Nf3 Bc5",
        "Nxe5",
        [
          "Black developed the wrong piece. The e5 pawn had no defender, and d4 will gain time on the bishop.",
          "Las negras desarrollaron la pieza equivocada. El peón de e5 no tenía defensa y d4 ganará tiempo sobre el alfil.",
        ],
      ],
      [
        "Nc3 d5 f4 d4 Nb5",
        "a6",
        [
          "The knight is pushed to a3 and has no good way back, so Ne4 was the right retreat.",
          "El caballo es empujado a a3 y no tiene buen regreso; la salida correcta era Ne4.",
        ],
      ],
    ],
    plans: {
      w: [
        "Against a pawn on d4, put the bishop on c4, play d3 and prepare f4.",
        "Contra un peón en d4, pon el alfil en c4, juega d3 y prepara f4.",
      ],
      b: [
        "With pawns on d4 and e5 add …c5 and develop toward the kingside, where White wants to attack.",
        "Con peones en d4 y e5 agrega …c5 y desarrolla hacia el flanco de rey, donde las blancas quieren atacar.",
      ],
    },
    structures: ["pawn-chains"],
  },
  {
    family: "Van't Kruijs Opening",
    level: 1,
    idea: [
      "White hides the plan behind e3 and may end up in a French with an extra move, a Bird or a Larsen setup.",
      "Las blancas esconden su plan detrás de e3 y pueden terminar en una Francesa con un tiempo de más, una Bird o un esquema Larsen.",
    ],
    white: [
      "Choose d4 against …e5 and a flexible Nf3 setup against …d5.",
      "Elige d4 contra …e5 y un esquema flexible con Nf3 contra …d5.",
    ],
    black: [
      "Take space, knowing that White has not contested any central square yet.",
      "Toma espacio, sabiendo que las blancas aún no disputan ninguna casilla central.",
    ],
    squares: {
      d4: [
        "White's e3 pawn supports a push to this square.",
        "El peón de e3 apoya un avance a esta casilla.",
      ],
    },
    breaks: [
      [
        "w",
        "d4",
        [
          "It gives an Exchange French structure after …exd4.",
          "Tras …exd4 da una estructura de Francesa del Cambio.",
        ],
      ],
      [
        "w",
        "b3",
        ["It lets the c1 bishop avoid the e3 pawn.", "Permite que el alfil de c1 esquive el peón de e3."],
      ],
    ],
    lines: [
      [
        "e3 e5 d4 exd4 exd4 d5 Nf3",
        [
          "This is exactly the Exchange French, with no extra tempo.",
          "Es exactamente la Francesa del Cambio, sin tiempo extra.",
        ],
      ],
      [
        "e3 d5 Nf3 Nf6 b3",
        [
          "The bishop heads for b2 and the game stays quiet.",
          "El alfil va hacia b2 y la partida sigue tranquila.",
        ],
      ],
    ],
    mistakes: [
      [
        "e3 e5 Bc4 b5",
        "Bxb5",
        [
          "The sacrifice gains one tempo on the bishop but not enough play for a pawn. The move …d5 gains the same tempo free of charge.",
          "El sacrificio gana un tiempo sobre el alfil, pero no juego suficiente por un peón. Con …d5 se gana el mismo tiempo sin pagar nada.",
        ],
      ],
      [
        "e3 e5 Nc3 d5 f4",
        "exf4",
        [
          "After exf4 the open e-file and the d5 pawn favor Black, whose next push to d4 hits the knight.",
          "Tras exf4, la columna e abierta y el peón de d5 favorecen a las negras, que con …d4 golpearán el caballo.",
        ],
      ],
    ],
    plans: {
      w: [
        "In the symmetrical line place the bishop on d3, castle and take the e-file with a rook.",
        "En la línea simétrica pon el alfil en d3, enroca y toma la columna e con una torre.",
      ],
      b: [
        "Keep the c8 bishop outside the chain, since White has already locked in the c1 bishop.",
        "Mantén tu alfil de c8 fuera de la cadena, ya que las blancas encerraron el suyo de c1.",
      ],
    },
  },
  {
    family: "Ware Opening",
    level: 1,
    idea: [
      "White starts on the edge and hands Black the initiative in the center, so sensible development matters more than the a-pawn.",
      "Las blancas empiezan por el borde y le dan a las negras la iniciativa en el centro, así que importa más el desarrollo que el peón a.",
    ],
    white: [
      "Play as Black would, using a4 only to restrain …b5.",
      "Juega como lo harían las negras y usa a4 solo para frenar …b5.",
    ],
    black: [
      "Place a knight or bishop on b4, a square that a4 has weakened.",
      "Coloca un caballo o un alfil en b4, casilla que a4 ha debilitado.",
    ],
    squares: {
      b4: [
        "After a4 there is no a3; only c3 can chase a piece from here.",
        "Tras a4 ya no existe a3; solo c3 puede echar una pieza de aquí.",
      ],
    },
    breaks: [
      [
        "w",
        "e4",
        [
          "It reaches an open game despite the lost tempo.",
          "Logra una partida abierta a pesar del tiempo perdido.",
        ],
      ],
    ],
    lines: [
      [
        "a4 e5 e4 Nf6 Nc3",
        [
          "White has a Vienna with a4 thrown in, close to equality.",
          "Las blancas tienen una Vienesa con a4 incluido, cerca de la igualdad.",
        ],
      ],
      [
        "a4 d5 d4 Nf6 Nf3",
        [
          "The game becomes a normal queen's pawn opening.",
          "La partida se convierte en una apertura normal de peón de dama.",
        ],
      ],
    ],
    mistakes: [
      [
        "a4 e5 Ra3",
        "Bxa3",
        [
          "The move …e5 opened the f8 bishop's diagonal to a3, so the rook is lost for a bishop.",
          "La jugada …e5 abrió la diagonal del alfil de f8 hacia a3, y la torre se pierde por un alfil.",
        ],
      ],
    ],
    plans: {
      w: [
        "Castle short and use the a1 rook only after the center is settled.",
        "Enroca corto y usa la torre de a1 solo cuando el centro esté definido.",
      ],
      b: [
        "Answer with …a5 at some point to fix the b4 square for good.",
        "Juega …a5 en algún momento para asegurar b4 de forma definitiva.",
      ],
    },
  },
  {
    family: "Nimzo-Larsen Attack",
    level: 2,
    idea: [
      "White lets Black build a center on e5 and d5, then attacks it from b2 and by pinning the c6 knight from b5.",
      "Las blancas dejan que las negras formen un centro en e5 y d5 y lo atacan desde b2 y con una clavada del caballo de c6 desde b5.",
    ],
    white: [
      "Win control of e5, the square where both bishops' work meets.",
      "Gana el control de e5, la casilla donde se junta el trabajo de ambos alfiles.",
    ],
    black: [
      "Hold e5 firmly with a piece on d6 rather than by weakening pawn moves.",
      "Sostén e5 con firmeza mediante una pieza en d6 y no con jugadas de peón que debilitan.",
    ],
    squares: {
      e5: [
        "If this pawn falls, the b2 bishop reaches g7.",
        "Si cae este peón, el alfil de b2 llega hasta g7.",
      ],
      b5: [
        "A bishop here pins or removes the knight that guards e5.",
        "Un alfil aquí clava o elimina al caballo que defiende e5.",
      ],
    },
    breaks: [
      ["w", "f4", ["It adds a third attacker to e5.", "Suma un tercer atacante contra e5."]],
      [
        "w",
        "c4",
        [
          "It undermines d5 when Black chooses that setup.",
          "Socava d5 cuando las negras eligen ese esquema.",
        ],
      ],
    ],
    lines: [
      [
        "b3 e5 Bb2 Nc6 e3 d5 Bb5 Bd6",
        [
          "The bishop on d6 defends e5 and Black keeps the center.",
          "El alfil en d6 defiende e5 y las negras conservan el centro.",
        ],
      ],
      [
        "b3 d5 Bb2 Nf6 Nf3 e6 e3 Be7",
        [
          "A quieter setup in which White will fight for e5 with a knight.",
          "Un esquema más tranquilo en el que las blancas lucharán por e5 con un caballo.",
        ],
      ],
    ],
    mistakes: [
      [
        "b3 e5 Bb2 Nc6 e3 d5 Bb5 Nf6",
        "Bxe5",
        [
          "With …d5 played, the c6 knight is pinned to the king and no longer protects e5.",
          "Después de …d5, el caballo de c6 está clavado al rey y ya no protege e5.",
        ],
      ],
    ],
    plans: {
      w: [
        "Exchange on c6 at the right time and plant a knight on e5.",
        "Cambia en c6 en el momento justo e instala un caballo en e5.",
      ],
      b: [
        "Play …Qe7 or …f6 only after castling, and look for …d4 to shut the long diagonal.",
        "Juega …Qe7 o …f6 solo después de enrocar y busca …d4 para cerrar la gran diagonal.",
      ],
    },
    needs: ["pin"],
  },
  {
    family: "Bird Opening",
    level: 3,
    idea: [
      "White plays a Dutch Defense with an extra move and must remember that the e1-h4 diagonal is open from the start.",
      "Las blancas juegan una Defensa Holandesa con un tiempo de más y deben recordar que la diagonal e1-h4 está abierta desde el inicio.",
    ],
    white: [
      "Prepare a kingside attack around the e5 square after castling.",
      "Prepara un ataque en el flanco de rey alrededor de e5 después de enrocar.",
    ],
    black: [
      "Fianchetto on g7 to fight for e5, or offer From's Gambit if you like open play.",
      "Haz fianchetto en g7 para luchar por e5, u ofrece el Gambito From si te gusta el juego abierto.",
    ],
    squares: {
      e4: [
        "The f-pawn no longer helps here, so Black can aim a knight at it.",
        "El peón f ya no ayuda aquí, así que las negras pueden dirigir un caballo a esta casilla.",
      ],
      g3: [
        "In From's Gambit Black's d6 bishop and queen meet at this point.",
        "En el Gambito From, el alfil de d6 y la dama negra se encuentran en este punto.",
      ],
    },
    breaks: [
      [
        "w",
        "e4",
        ["It frees the c1 bishop and starts the attack.", "Libera el alfil de c1 e inicia el ataque."],
      ],
      [
        "b",
        "e5",
        ["As a gambit it exposes the white king at once.", "Como gambito expone de inmediato al rey blanco."],
      ],
    ],
    lines: [
      [
        "f4 d5 Nf3 g6 e3 Bg7 Be2 Nf6 O-O O-O",
        [
          "Black's g7 bishop competes for e5 and the chances are even.",
          "El alfil de g7 compite por e5 y las chances son parejas.",
        ],
      ],
      [
        "f4 e5 fxe5 d6 Nf3 dxe5 e4",
        [
          "Returning the pawn is the calm answer to From's Gambit.",
          "Devolver el peón es la respuesta tranquila al Gambito From.",
        ],
      ],
    ],
    mistakes: [
      [
        "f4 e5 fxe5 d6 exd6 Bxd6 Nc3",
        "Qh4+ g3 Bxg3+ hxg3 Qxg3#",
        [
          "White needed Nf3 to cover h4. The bishop sacrifice on g3 removes the only pawn shield and the king is mated.",
          "Las blancas necesitaban Nf3 para cubrir h4. El sacrificio en g3 elimina el único escudo de peones y el rey recibe mate.",
        ],
      ],
    ],
    plans: {
      w: [
        "Swing the queen by e1 to h4 and lift a rook to h3 when the center is closed.",
        "Lleva la dama por e1 a h4 y sube una torre a h3 cuando el centro esté cerrado.",
      ],
      b: [
        "Break with …c5 and …d4, or prepare …e5, before White's attack is ready.",
        "Rompe con …c5 y …d4, o prepara …e5, antes de que el ataque blanco esté listo.",
      ],
    },
    needs: ["king-safety", "check-and-mate"],
  },
  {
    family: "Colle System",
    level: 2,
    idea: [
      "In this branch Black meets the Colle triangle with …g6 and …c5, so the d3 bishop runs into a wall and White needs a plan in the center.",
      "En esta rama las negras responden al triángulo Colle con …g6 y …c5: el alfil de d3 choca con un muro y las blancas necesitan un plan central.",
    ],
    white: ["Keep a pawn on d4 with c3 and prepare e4.", "Mantén un peón en d4 con c3 y prepara e4."],
    black: [
      "Force White to resolve the tension on d4 and then use the open lines.",
      "Obliga a las blancas a resolver la tensión en d4 y usa luego las líneas abiertas.",
    ],
    squares: {
      d4: [
        "Two black units attack this point, so White needs a pawn that can recapture.",
        "Dos unidades negras atacan este punto; las blancas necesitan un peón que pueda recapturar.",
      ],
      a5: [
        "A queen check here gains time if White forgets c3.",
        "Un jaque de dama aquí gana tiempo si las blancas olvidan c3.",
      ],
    },
    breaks: [
      ["w", "e4", ["It frees the c1 bishop and gains space.", "Libera al alfil de c1 y gana espacio."]],
      ["b", "d5", ["It stops e4 and equalizes the center.", "Impide e4 y equilibra el centro."]],
    ],
    lines: [
      [
        "d4 g6 Nf3 Bg7 e3 c5 Bd3 Qa5+ c3",
        [
          "The pawn answers the check and supports d4 together.",
          "El peón responde al jaque y a la vez apoya d4.",
        ],
      ],
      [
        "d4 g6 Nf3 Bg7 e3 c5 Bd3 cxd4 exd4 Nc6 c3 d6",
        [
          "The e-file opens for White and the c1 bishop is free.",
          "Se abre la columna e para las blancas y el alfil de c1 queda libre.",
        ],
      ],
    ],
    mistakes: [
      [
        "d4 g6 Nf3 Bg7 e3 c5 Bd3 Qa5+ b4",
        "Qxb4+",
        [
          "The queen takes with check, so the b-pawn is gone. A block with c3 or Bd2 costs nothing.",
          "La dama captura con jaque y el peón b se pierde. Interponer c3 o Bd2 no cuesta nada.",
        ],
      ],
    ],
    plans: {
      w: [
        "Castle, place the rook on e1 and push e4 with Nbd2 behind it.",
        "Enroca, sitúa la torre en e1 y juega e4 con Nbd2 detrás.",
      ],
      b: [
        "Retreat the queen before it becomes a target, then press d4 with …Nc6.",
        "Retira la dama antes de que sea un objetivo y presiona d4 con …Nc6.",
      ],
    },
  },
  {
    family: "Zukertort Defense",
    level: 2,
    idea: [
      "Black sends a knight to the rim on move one, and White simply takes the whole center with pawns.",
      "Las negras mandan un caballo al borde en la primera jugada, y las blancas simplemente ocupan todo el centro con peones.",
    ],
    white: [
      "Occupy d4 and e4 and develop. No quick refutation is needed.",
      "Ocupa d4 y e4 y desarrolla. No hace falta buscar una refutación rápida.",
    ],
    black: [
      "Bring the rim knight back, by f7 from h6 or by c7 from a6.",
      "Devuelve el caballo del borde al juego: por f7 desde h6 o por c7 desde a6.",
    ],
    squares: {
      h6: [
        "The c1 bishop can capture a knight here and damage the pawns.",
        "El alfil de c1 puede capturar aquí un caballo y dañar los peones.",
      ],
      a6: [
        "The f1 bishop can do the same on this side.",
        "El alfil de f1 puede hacer lo mismo en este lado.",
      ],
    },
    breaks: [
      [
        "b",
        "f5",
        [
          "It gives the h6 knight a job, at the cost of loosening the king.",
          "Le da una función al caballo de h6, a costa de aflojar al rey.",
        ],
      ],
      [
        "b",
        "c5",
        [
          "It uses the a6 knight, which can recapture there.",
          "Aprovecha el caballo de a6, que puede recapturar allí.",
        ],
      ],
    ],
    lines: [
      [
        "Nf3 Nh6 d4 g6 e4 d6",
        [
          "White has a clear space advantage and an easy development.",
          "Las blancas tienen clara ventaja de espacio y un desarrollo fácil.",
        ],
      ],
      [
        "Nf3 Na6 e4 c5 d4 cxd4 Nxd4",
        [
          "An Open Sicilian with the knight on a6 is pleasant for White.",
          "Una Siciliana Abierta con el caballo en a6 es agradable para las blancas.",
        ],
      ],
    ],
    mistakes: [
      [
        "Nf3 Na6 e4 e5",
        "Nxe5",
        [
          "From a6 the knight does not defend e5, which it would do from c6.",
          "Desde a6 el caballo no defiende e5, cosa que sí haría desde c6.",
        ],
      ],
    ],
    plans: {
      w: [
        "Prepare to capture the rim knight only if the doubled pawns really hurt Black.",
        "Prepara la captura del caballo del borde solo si los peones doblados perjudican de verdad a las negras.",
      ],
      b: [
        "Finish the fianchetto and castle, then attack the pawn on d4 or e4.",
        "Termina el fianchetto y enroca; luego ataca el peón de d4 o e4.",
      ],
    },
    needs: ["piece-activity"],
  },
  {
    family: "Zukertort Opening",
    level: 1,
    idea: [
      "The knight move prevents …e5 and reveals nothing, so White can still choose d4, c4, e4 or g3 after seeing Black's reply.",
      "La salida del caballo impide …e5 y no revela nada: las blancas aún pueden elegir d4, c4, e4 o g3 tras ver la respuesta negra.",
    ],
    white: [
      "Steer the game to the structure you know best.",
      "Lleva la partida a la estructura que mejor conoces.",
    ],
    black: [
      "Reply with a useful move that fits several setups, such as …Nf6 or …d5.",
      "Responde con una jugada útil para varios esquemas, como …Nf6 o …d5.",
    ],
    squares: {
      e5: [
        "The f3 knight controls it, so Black cannot place an undefended pawn there.",
        "El caballo de f3 la controla, así que las negras no pueden poner ahí un peón sin defensa.",
      ],
    },
    breaks: [
      ["w", "c4", ["It leads to English or Réti territory.", "Lleva a terrenos de la Inglesa o la Réti."]],
      ["w", "d4", ["It returns to queen's pawn openings.", "Regresa a las aperturas de peón de dama."]],
    ],
    lines: [
      [
        "Nf3 d5 d4 Nf6 c4 e6",
        [
          "The game becomes a Queen's Gambit Declined.",
          "La partida se convierte en un Gambito de Dama Rehusado.",
        ],
      ],
      [
        "Nf3 c5 e4 Nc6",
        [
          "White has reached a Sicilian by another road.",
          "Las blancas llegaron a una Siciliana por otro camino.",
        ],
      ],
    ],
    mistakes: [
      [
        "Nf3 e5",
        "Nxe5",
        [
          "The pawn is free. Black gets a little development and White keeps the extra pawn with d4.",
          "El peón es gratis. Las negras obtienen algo de desarrollo y las blancas conservan el peón de más con d4.",
        ],
      ],
    ],
    plans: {
      w: [
        "Take a share of the center with d4 or c4, bring out both kingside pieces and castle before choosing a plan.",
        "Ocupa parte del centro con d4 o c4, saca las dos piezas del flanco de rey y enroca antes de elegir un plan.",
      ],
      b: [
        "Check whether White can still play e4 or c4 before copying a defense you know from another move order.",
        "Comprueba si las blancas aún pueden jugar e4 o c4 antes de repetir una defensa que conoces por otro orden.",
      ],
    },
    needs: ["opening-move-order"],
  },
  {
    family: "King's Indian Attack",
    level: 2,
    idea: [
      "White uses one setup, Nf3, g3, Bg2, d3 and Nbd2, against most defenses and attacks on the kingside after e4 and e5.",
      "Las blancas usan un mismo esquema, Nf3, g3, Bg2, d3 y Nbd2, contra casi cualquier defensa y atacan en el flanco de rey después de e4 y e5.",
    ],
    white: [
      "Close the center with e5 and bring pieces toward Black's king.",
      "Cierra el centro con e5 y lleva piezas hacia el rey negro.",
    ],
    black: [
      "Expand on the queenside before White's attack arrives.",
      "Expándete en el flanco de dama antes de que llegue el ataque blanco.",
    ],
    squares: {
      e5: [
        "A pawn here drives away the f6 knight and shields the attack.",
        "Un peón aquí expulsa al caballo de f6 y protege el ataque.",
      ],
      g5: [
        "White's knight and bishop use this square against h7.",
        "El caballo y el alfil blancos usan esta casilla contra h7.",
      ],
    },
    breaks: [
      [
        "w",
        "e4",
        [
          "It challenges d5 with a pawn, a knight on d2 and the d3 pawn in support.",
          "Desafía d5 con el apoyo del caballo de d2 y del peón de d3.",
        ],
      ],
      ["b", "b5", ["It starts the race on the other wing.", "Inicia la carrera en el otro flanco."]],
    ],
    lines: [
      [
        "Nf3 d5 g3 Nf6 Bg2 e6 O-O Be7 d3 O-O Nbd2 c5 e4",
        [
          "The tension between e4 and d5 defines the middlegame.",
          "La tensión entre e4 y d5 define el medio juego.",
        ],
      ],
      [
        "Nf3 Nf6 g3 g6 Bg2 Bg7 O-O O-O d3 d5 Nbd2",
        [
          "Against a fianchetto White prepares e4 without expecting a quick attack.",
          "Contra un fianchetto las blancas preparan e4 sin esperar un ataque rápido.",
        ],
      ],
    ],
    mistakes: [
      [
        "Nf3 Nf6 g3 d5 Bg2 e6 O-O Bd6 d3 O-O Nbd2 c5 e4 b6",
        "e5",
        [
          "One pawn attacks the d6 bishop and the f6 knight. Black should put a piece on c6 or the bishop on e7 before this push.",
          "Un solo peón ataca el alfil de d6 y el caballo de f6. Las negras debían cubrir e5 con …Nc6 o llevar el alfil a e7.",
        ],
      ],
    ],
    plans: {
      w: [
        "After e5 play Re1, Nf1, h4 and Bf4 to load the kingside.",
        "Tras e5 juega Re1, Nf1, h4 y Bf4 para cargar el flanco de rey.",
      ],
      b: [
        "Advance …b5, …a5 and …b4, and open a file before the h-pawn reaches h6.",
        "Avanza …b5, …a5 y …b4, y abre una columna antes de que el peón h llegue a h6.",
      ],
    },
    structures: ["french-structures", "pawn-chains"],
    needs: ["fork"],
  },
  {
    family: "King's Indian Attack, with Bf5",
    level: 3,
    idea: [
      "Black develops the light bishop before …e6, so e4 will gain time on it and Black needs a retreat square ready.",
      "Las negras sacan el alfil de casillas claras antes de …e6; e4 ganará tiempo contra él y necesitan tener lista una casilla de retirada.",
    ],
    white: ["Play e4 with tempo against the f5 bishop.", "Juega e4 ganando tiempo contra el alfil de f5."],
    black: [
      "Give the bishop the h7 square with …h6 and keep it on its diagonal.",
      "Dale al alfil la casilla h7 con …h6 y consérvalo en su diagonal.",
    ],
    squares: {
      h7: [
        "The retreat square that lets the bishop keep watching e4 and d3.",
        "La casilla de retirada que permite al alfil seguir mirando e4 y d3.",
      ],
      e4: ["White's break here hits d5 and f5 together.", "La ruptura blanca aquí golpea d5 y f5 a la vez."],
    },
    breaks: [
      [
        "w",
        "e4",
        [
          "A queen on e1 can support it when the rook is not needed there.",
          "Una dama en e1 puede apoyarla cuando la torre no hace falta allí.",
        ],
      ],
      [
        "w",
        "c4",
        ["It tests the c6 and d5 chain instead.", "En su lugar, pone a prueba la cadena de c6 y d5."],
      ],
    ],
    lines: [
      [
        "Nf3 Nf6 g3 d5 Bg2 c6 O-O Bf5 d3 h6 Nbd2 e6 Qe1 Be7 e4 Bh7",
        [
          "The bishop is safe and Black has no weakness.",
          "El alfil está a salvo y las negras no tienen debilidades.",
        ],
      ],
      [
        "Nf3 Nf6 g3 d5 Bg2 c6 O-O Bf5 d3 e6 Nh4 Bg4",
        [
          "White hunts the bishop and Black steps aside with an attack on e2.",
          "Las blancas persiguen al alfil y las negras se apartan mirando a e2.",
        ],
      ],
    ],
    mistakes: [
      [
        "Nf3 Nf6 g3 d5 Bg2 c6 O-O Bf5 d3 e6 Nbd2 Bd6 Re1 O-O",
        "e4",
        [
          "The push attacks f5 and prepares e5, a fork of d6 and f6. With …Bg6 first, Black has time to answer e4 with …Bc7.",
          "El avance ataca f5 y prepara e5, un doble ataque a d6 y f6. Con …Bg6 antes, las negras tienen tiempo de responder a e4 con …Bc7.",
        ],
      ],
    ],
    plans: {
      w: [
        "If the bishop reaches h7, gain space on the queenside with b3, a4 and Ba3 instead of forcing an attack.",
        "Si el alfil llega a h7, gana espacio en el flanco de dama con b3, a4 y Ba3 en vez de forzar un ataque.",
      ],
      b: [
        "Put the other bishop on e7, not d6, and expand with …a5 and …b5.",
        "Pon el otro alfil en e7, no en d6, y expándete con …a5 y …b5.",
      ],
    },
    needs: ["fork", "opening-move-order"],
  },
  {
    family: "King's Indian Attack, with e6",
    level: 2,
    idea: [
      "Because Black locks in the c8 bishop, White can choose between a French-style attack with e4 and a Catalan with c4 and d4.",
      "Como las negras encierran su alfil de c8, las blancas pueden elegir entre un ataque de tipo Francesa con e4 y una Catalana con c4 y d4.",
    ],
    white: [
      "Exploit the passive c8 bishop, either by closing the center or by pressing on the long diagonal.",
      "Aprovecha el alfil pasivo de c8, ya sea cerrando el centro o presionando en la gran diagonal.",
    ],
    black: [
      "Solve the c8 bishop with …b6 or by freeing the center with …c5.",
      "Resuelve el alfil de c8 con …b6 o liberando el centro con …c5.",
    ],
    squares: {
      e5: [
        "When White's pawn lands here, Black's kingside loses its f6 defender.",
        "Cuando el peón blanco llega aquí, el flanco de rey negro pierde al defensor de f6.",
      ],
      b7: [
        "The c8 bishop can oppose its rival on g2 from here.",
        "El alfil de c8 puede oponerse desde aquí a su rival de g2.",
      ],
    },
    breaks: [
      ["w", "e4", ["It fits with d3, Nbd2 and Re1.", "Combina con d3, Nbd2 y Re1."]],
      [
        "b",
        "c5",
        [
          "It gains queenside space before White commits.",
          "Gana espacio en el flanco de dama antes de que las blancas se definan.",
        ],
      ],
    ],
    lines: [
      [
        "Nf3 Nf6 g3 d5 Bg2 e6 O-O Be7 d3 c5 Nbd2 Nc6 e4 O-O Re1",
        ["Wing against wing. White will push e5 next.", "Flanco contra flanco. Las blancas avanzarán e5."],
      ],
      [
        "Nf3 Nf6 g3 d5 Bg2 e6 O-O Be7 c4 O-O d4 dxc4 Qc2",
        [
          "White switches to a Catalan and will regain c4.",
          "Las blancas pasan a una Catalana y recuperarán c4.",
        ],
      ],
    ],
    plans: {
      w: [
        "In the closed center, transfer the d2 knight by f1 to e3 or h2 and advance the h-pawn.",
        "Con el centro cerrado, lleva el caballo de d2 por f1 a e3 o h2 y avanza el peón h.",
      ],
      b: [
        "Delay castling when White is ready for e5, and start …b5 with …a5 first.",
        "Retrasa el enroque si las blancas están listas para e5 e inicia antes …b5 y …a5.",
      ],
    },
    structures: ["french-structures"],
  },
  {
    family: "Réti Opening",
    level: 3,
    idea: [
      "White attacks d5 from the wing and makes Black decide at once: support the pawn, push it past or take on c4.",
      "Las blancas atacan d5 desde el flanco y obligan a decidir ya: apoyar el peón, avanzarlo o capturar en c4.",
    ],
    white: [
      "Remove Black's central pawns with wing pawns and bishops.",
      "Elimina los peones centrales negros con peones de flanco y alfiles.",
    ],
    black: [
      "Keep a healthy center without trying to hold a pawn won on c4.",
      "Mantén un centro sano sin empeñarte en conservar un peón ganado en c4.",
    ],
    squares: {
      d4: [
        "A black pawn here gains space but can be attacked by e3 and b4.",
        "Un peón negro aquí gana espacio, pero puede ser atacado con e3 y b4.",
      ],
      c4: [
        "White usually regains a pawn taken here with the f1 bishop.",
        "Las blancas suelen recuperar aquí el peón con el alfil de f1.",
      ],
    },
    breaks: [
      ["w", "e3", ["It undermines an advanced pawn on d4.", "Socava un peón avanzado en d4."]],
      ["w", "b4", ["It prevents …c5 from supporting d4.", "Impide que …c5 apoye d4."]],
    ],
    lines: [
      [
        "Nf3 d5 c4 e6 g3 Nf6 Bg2 Be7 O-O O-O b3 c5",
        [
          "Both sides have developed naturally and the fight is about d5.",
          "Ambos bandos se desarrollaron con naturalidad y la lucha gira en torno a d5.",
        ],
      ],
      [
        "Nf3 d5 c4 d4 g3 Nc6 Bg2 e5 d3",
        [
          "This is a Benoni with colors reversed and an extra move for White.",
          "Es una Benoni con colores invertidos y una jugada más para las blancas.",
        ],
      ],
    ],
    mistakes: [
      [
        "Nf3 d5 c4 dxc4 e3 b5 a4 a6",
        "axb5",
        [
          "The a6 pawn cannot recapture because the a8 rook would hang. Holding c4 collapses the queenside.",
          "El peón de a6 no puede recapturar porque colgaría la torre de a8. Empeñarse en c4 derrumba el flanco de dama.",
        ],
      ],
    ],
    plans: {
      w: [
        "After b3 and Bb2 trade on d5 and press the pawn that remains with rooks on c1 and d1.",
        "Tras b3 y Bb2 cambia en d5 y presiona el peón restante con torres en c1 y d1.",
      ],
      b: [
        "If you advanced to d4, support it with …c5 and …Nc6 and then play …e5.",
        "Si avanzaste a d4, apóyalo con …c5 y …Nc6 y luego juega …e5.",
      ],
    },
    needs: ["center-control"],
  },
  {
    family: "English Orangutan",
    level: 2,
    idea: [
      "White combines the English with an early b4, which works well against a fianchetto and less well against …e6.",
      "Las blancas combinan la Inglesa con un b4 temprano, que funciona bien contra un fianchetto y no tanto contra …e6.",
    ],
    white: [
      "Dominate the queenside dark squares and meet the g7 bishop with one on b2.",
      "Domina las casillas oscuras del flanco de dama y enfrenta al alfil de g7 con otro en b2.",
    ],
    black: [
      "Attack b4 quickly with …e6 or …a5 to disrupt the setup.",
      "Ataca b4 rápido con …e6 o …a5 para desordenar el esquema.",
    ],
    squares: {
      b4: ["It is undefended until White plays a3.", "Está sin defensa hasta que las blancas juegan a3."],
      c5: [
        "The b4 pawn keeps black pieces and pawns from landing here easily.",
        "El peón de b4 dificulta que piezas y peones negros se instalen aquí.",
      ],
    },
    breaks: [
      [
        "w",
        "c5",
        [
          "It gains more queenside space when b4 is secure.",
          "Gana más espacio en el flanco de dama cuando b4 está seguro.",
        ],
      ],
      [
        "b",
        "a5",
        [
          "It opens the a-file or drags the b-pawn forward.",
          "Abre la columna a o arrastra el peón b hacia adelante.",
        ],
      ],
    ],
    lines: [
      [
        "c4 Nf6 Nf3 g6 b4 Bg7 Bb2 O-O e3 d6",
        [
          "With the f8 bishop on g7, b4 is no longer a target.",
          "Con el alfil de f8 en g7, b4 deja de ser un objetivo.",
        ],
      ],
      [
        "c4 Nf6 b4 e6 a3 d5",
        [
          "White must spend a move on a3 and Black takes the center.",
          "Las blancas gastan una jugada en a3 y las negras toman el centro.",
        ],
      ],
    ],
    mistakes: [
      [
        "c4 Nf6 b4 e6 Bb2",
        "Bxb4",
        [
          "The bishop on b2 does not protect b4. White needed a3 or b5 first.",
          "El alfil en b2 no protege b4. Antes hacía falta a3 o b5.",
        ],
      ],
    ],
    plans: {
      w: [
        "Castle, play d3 or d4, and push a4 and b5 to gain ground on the queenside.",
        "Enroca, juega d3 o d4 y avanza a4 y b5 para ganar terreno en el flanco de dama.",
      ],
      b: [
        "Prepare …e5 to shorten the b2 bishop's diagonal and shift the play to the kingside.",
        "Prepara …e5 para acortar la diagonal del alfil de b2 y llevar el juego al flanco de rey.",
      ],
    },
  },
  {
    family: "Australian Defense",
    level: 2,
    idea: [
      "Black gives up the center for a knight that supports only one break, …c5, so White is better with plain development.",
      "Las negras ceden el centro por un caballo que solo apoya una ruptura, …c5, así que las blancas están mejor con un desarrollo simple.",
    ],
    white: ["Take e4 and restrain …c5 with a solid d4.", "Toma e4 y frena …c5 con un d4 sólido."],
    black: ["Get …c5 in or redeploy the knight through c7.", "Consigue …c5 o reubica el caballo por c7."],
    squares: {
      c5: [
        "The only central square the a6 knight helps to control.",
        "La única casilla central que el caballo de a6 ayuda a controlar.",
      ],
      a6: [
        "A capture by the f1 bishop here doubles Black's pawns but gives up the bishop pair.",
        "Capturar aquí con el alfil de f1 dobla los peones negros, pero entrega la pareja de alfiles.",
      ],
    },
    breaks: [
      [
        "b",
        "c5",
        [
          "The knight can recapture on c5 and return to play.",
          "El caballo puede recapturar en c5 y volver al juego.",
        ],
      ],
      ["w", "e4", ["White gets this push for free.", "Las blancas consiguen este avance gratis."]],
    ],
    lines: [
      [
        "d4 Na6 e4 d6 Nf3 g6",
        [
          "Black reaches a Pirc in which the knight stands oddly.",
          "Las negras llegan a una Pirc con el caballo en un lugar extraño.",
        ],
      ],
      [
        "d4 Na6 c4 e6 Nf3 d5",
        [
          "A Queen's Gambit where Black has spent a move on the rim.",
          "Un Gambito de Dama en el que las negras gastaron una jugada en el borde.",
        ],
      ],
    ],
    mistakes: [
      [
        "d4 Na6 e4 d5",
        "exd5 Qxd5 Nc3",
        [
          "The queen is dragged out and attacked with development. In a normal Scandinavian Black's knight would be on a better square.",
          "La dama sale y es atacada con desarrollo. En una Escandinava normal, el caballo negro estaría mejor situado.",
        ],
      ],
      [
        "d4 Na6 e4 Nf6",
        "e5",
        [
          "White drives the second knight as well, while the first one watches from a6.",
          "Las blancas expulsan también al segundo caballo mientras el primero mira desde a6.",
        ],
      ],
    ],
    plans: {
      w: [
        "Develop Nc3, Nf3 and Be2 and keep the bishop pair unless taking on a6 wins something concrete.",
        "Desarrolla Nc3, Nf3 y Be2 y conserva la pareja de alfiles salvo que capturar en a6 gane algo concreto.",
      ],
      b: ["Play …c6 and …Nc7 so the knight supports …d5.", "Juega …c6 y …Nc7 para que el caballo apoye …d5."],
    },
    needs: ["piece-activity"],
  },
  {
    family: "Benoni Defense",
    level: 4,
    idea: [
      "Black accepts less space to get a queenside majority, an open diagonal for the g7 bishop and pressure on the e-file.",
      "Las negras aceptan menos espacio a cambio de una mayoría en el flanco de dama, la gran diagonal para el alfil de g7 y presión en la columna e.",
    ],
    white: [
      "Use the central majority to push e5 at a favorable moment.",
      "Usa la mayoría central para jugar e5 en un momento favorable.",
    ],
    black: [
      "Prepare …b5 and stop e5 with pieces on e8 and g7.",
      "Prepara …b5 y frena e5 con piezas en e8 y g7.",
    ],
    squares: {
      e5: [
        "White wants a pawn break here, and Black wants a knight.",
        "Las blancas quieren romper aquí y las negras quieren instalar un caballo.",
      ],
      d6: [
        "This pawn is the weak point of Black's structure.",
        "Este peón es el punto débil de la estructura negra.",
      ],
      c4: [
        "A white knight on this square attacks d6 and restrains …b5.",
        "Un caballo blanco en esta casilla ataca d6 y frena …b5.",
      ],
    },
    breaks: [
      ["b", "b5", ["It mobilizes the queenside majority.", "Pone en marcha la mayoría del flanco de dama."]],
      ["w", "e5", ["It opens the center toward Black's king.", "Abre el centro hacia el rey negro."]],
    ],
    lines: [
      [
        "d4 Nf6 c4 c5 d5 e6 Nc3 exd5 cxd5 d6 e4 g6 Nf3 Bg7 Be2 O-O O-O Re8",
        [
          "The Modern Benoni. White has more space and Black has active pieces.",
          "La Benoni Moderna. Las blancas tienen más espacio y las negras piezas activas.",
        ],
      ],
      [
        "d4 c5 d5 Nf6 Nc3 g6 e4 d6",
        [
          "Without c4 White keeps that square free for a knight.",
          "Sin c4, las blancas dejan esa casilla libre para un caballo.",
        ],
      ],
    ],
    mistakes: [
      [
        "d4 c5 dxc5 e6 b4 a5 c3",
        "axb4",
        [
          "Holding the c5 pawn fails, because after cxb4 the queen on f6 would attack the a1 rook.",
          "Defender el peón de c5 falla: tras cxb4, una dama en f6 atacaría la torre de a1.",
        ],
      ],
      [
        "d4 Nf6 c4 c5 d5 e6 Nc3 exd5 cxd5 d6 e4 g6 Nf3 Bg7 Be2 O-O O-O Nxe4",
        "Nxe4",
        [
          "The e4 pawn is protected by the c3 knight. Black has no discovered attack that wins the piece back.",
          "El peón de e4 está protegido por el caballo de c3. Las negras no tienen un ataque descubierto que recupere la pieza.",
        ],
      ],
    ],
    plans: {
      w: [
        "Bring the f3 knight by d2 to c4, support it with a4 and prepare f4 and e5.",
        "Lleva el caballo de f3 por d2 a c4, apóyalo con a4 y prepara f4 y e5.",
      ],
      b: [
        "Play …a6 and …Nbd7, trade the c8 bishop for a knight if space is short and push …b5.",
        "Juega …a6 y …Nbd7, cambia el alfil de c8 por un caballo si falta espacio y avanza …b5.",
      ],
    },
    structures: ["pawn-majorities", "space-advantage"],
    needs: ["pawn-majorities"],
  },
  {
    family: "Borg Defense",
    level: 3,
    idea: [
      "The Grob with Black is a full tempo worse than with White, and the g5 pawn already needs protection.",
      "Es el Grob con negras, un tiempo entero peor que con blancas, y el peón de g5 ya necesita protección.",
    ],
    white: [
      "Take the center or the pawn, and develop without hurry.",
      "Toma el centro o el peón y desarrolla sin prisa.",
    ],
    black: ["Secure g5 with …h6 and press d4 from g7.", "Asegura g5 con …h6 y presiona d4 desde g7."],
    squares: {
      h5: [
        "With g7 gone from the shelter, a queen on this square targets f7.",
        "Sin el peón g en su lugar, una dama en esta casilla apunta a f7.",
      ],
      f5: [
        "No black g-pawn can ever guard this square again.",
        "Ningún peón g negro podrá volver a controlar esta casilla.",
      ],
    },
    breaks: [
      [
        "w",
        "h4",
        ["It breaks the g5 pawn's support at once.", "Rompe de inmediato el apoyo del peón de g5."],
      ],
      [
        "b",
        "c5",
        ["It adds pressure on d4 to the g7 bishop.", "Suma presión sobre d4 a la del alfil de g7."],
      ],
    ],
    lines: [
      [
        "e4 g5 Nf3 h6",
        [
          "Attacking g5 forces Black to spend a second pawn move.",
          "Atacar g5 obliga a las negras a gastar otra jugada de peón.",
        ],
      ],
      [
        "d4 g5 g3 h6",
        [
          "A modest setup still leaves White better, with g2 ready for the bishop.",
          "Un esquema modesto también deja mejor a las blancas, con g2 lista para el alfil.",
        ],
      ],
    ],
    mistakes: [
      [
        "d4 g5",
        "Bxg5",
        [
          "The d-pawn opened the c1 bishop, so g5 simply hangs. Black gets quick play with …c5, not a full pawn's worth.",
          "El peón d abrió el alfil de c1, así que g5 está colgado. Las negras logran juego rápido con …c5, pero no compensa el peón.",
        ],
      ],
      [
        "e4 g5",
        "d4",
        [
          "White gains the full center and the c1 bishop now attacks g5.",
          "Las blancas ganan todo el centro y el alfil de c1 ya ataca g5.",
        ],
      ],
    ],
    plans: {
      w: [
        "Develop Nc3, Be3 and Qd2, castle long and then open the h-file.",
        "Desarrolla Nc3, Be3 y Qd2, enroca largo y luego abre la columna h.",
      ],
      b: [
        "Keep the king in the center for a while and avoid castling into the open wing.",
        "Deja el rey en el centro por un tiempo y evita enrocar en el flanco abierto.",
      ],
    },
    needs: ["king-safety"],
  },
  {
    family: "English Defense",
    level: 4,
    idea: [
      "Black invites e4 and then attacks that pawn with …Bb7, …Bb4 and sometimes …f5, so g2 and e4 are linked for White.",
      "Las negras invitan a e4 y luego atacan ese peón con …Bb7, …Bb4 y a veces …f5; para las blancas, g2 y e4 quedan conectados.",
    ],
    white: ["Support e4 without leaving g2 undefended.", "Apoya e4 sin dejar g2 sin defensa."],
    black: [
      "Exchange a piece on c3 to weaken White's hold on e4.",
      "Cambia una pieza en c3 para debilitar el control blanco sobre e4.",
    ],
    squares: {
      e4: [
        "Everything in this opening turns around this pawn.",
        "Todo en esta apertura gira en torno a este peón.",
      ],
      g2: [
        "If the e4 pawn leaves the diagonal, the b7 bishop attacks this pawn and the h1 rook behind it.",
        "Si el peón de e4 sale de la diagonal, el alfil de b7 ataca este peón y la torre de h1 que está detrás.",
      ],
    },
    breaks: [
      [
        "b",
        "f5",
        [
          "It attacks e4 from the side and opens the long diagonal.",
          "Ataca e4 desde el costado y abre la gran diagonal.",
        ],
      ],
      ["w", "d5", ["It closes the b7 bishop's diagonal.", "Cierra la diagonal del alfil de b7."]],
    ],
    lines: [
      [
        "d4 e6 c4 b6 e4 Bb7 Bd3 Bb4+ Bd2",
        [
          "White meets the check without damaging the pawns.",
          "Las blancas responden al jaque sin dañar sus peones.",
        ],
      ],
      [
        "d4 b6 c4 Bb7 Nc3 e6 e4 Bb4 Bd3",
        [
          "The c3 knight is pinned and Black will strike e4 again.",
          "El caballo de c3 está clavado y las negras volverán a golpear e4.",
        ],
      ],
    ],
    mistakes: [
      [
        "d4 e6 c4 b6 e4 Bb7 Nc3 Bb4 Bd3 f5 exf5",
        "Bxg2",
        [
          "The bishop attacks the trapped h1 rook. After Qh5+ Black must play …Kf8, because …g6 loses to fxg6.",
          "El alfil ataca a la torre encerrada de h1. Tras Qh5+ las negras deben jugar …Kf8, porque …g6 pierde por fxg6.",
        ],
      ],
      [
        "d4 b6 c4 Bb7 Nc3 e5",
        "dxe5",
        [
          "Black gives a pawn and gets some activity with …Bb4, yet White can return to normal development and stay ahead.",
          "Las negras dan un peón y obtienen algo de actividad con …Bb4, pero las blancas se desarrollan y siguen mejor.",
        ],
      ],
    ],
    plans: {
      w: [
        "Use Qe2 or f3 to guard e4, castle and then advance d5.",
        "Usa Qe2 o f3 para proteger e4, enroca y después avanza d5.",
      ],
      b: [
        "Trade on c3, place pawns on d6 and e5 and play against the doubled c-pawns.",
        "Cambia en c3, coloca peones en d6 y e5 y juega contra los peones doblados de la columna c.",
      ],
    },
    needs: ["pin", "center-control"],
  },
  {
    family: "Englund Gambit",
    level: 2,
    idea: [
      "Black gives up a pawn for one trap on b2. When White knows it, the queen on e7 only blocks Black's own bishop.",
      "Las negras entregan un peón por una trampa en b2. Si las blancas la conocen, la dama en e7 solo estorba a su propio alfil.",
    ],
    white: [
      "Keep the extra pawn or return it for a lead in development.",
      "Conserva el peón de más o devuélvelo a cambio de ventaja en desarrollo.",
    ],
    black: [
      "Regain e5 before White finishes developing.",
      "Recupera e5 antes de que las blancas completen su desarrollo.",
    ],
    squares: {
      b2: [
        "The queen reaches this pawn from b4 when the c1 bishop leaves.",
        "La dama llega a este peón desde b4 cuando el alfil sale de c1.",
      ],
      e5: [
        "Black needs three moves to win this pawn back.",
        "Las negras necesitan tres jugadas para recuperar este peón.",
      ],
    },
    breaks: [
      [
        "b",
        "d6",
        [
          "It offers a real gambit to open the c8 bishop.",
          "Ofrece un gambito de verdad para abrir el alfil de c8.",
        ],
      ],
      [
        "w",
        "e4",
        ["It secures space once e5 has been exchanged.", "Asegura espacio cuando e5 ya se ha cambiado."],
      ],
    ],
    lines: [
      [
        "d4 e5 dxe5 Nc6 Nf3 Qe7 Qd5",
        [
          "The queen defends e5 and White is comfortably better.",
          "La dama defiende e5 y las blancas están cómodamente mejor.",
        ],
      ],
      [
        "d4 e5 dxe5 Nc6 Nf3 Qe7",
        [
          "Here Nc3 is even stronger, because Nd5 will hit the queen.",
          "Aquí Nc3 es aún más fuerte, porque Nd5 golpeará a la dama.",
        ],
      ],
    ],
    mistakes: [
      [
        "d4 e5 dxe5 Nc6 Nf3 Qe7 Bf4 Qb4+ Bd2 Qxb2 Bc3",
        "Bb4",
        [
          "The c3 bishop is pinned to the king and the queen attacks a1. White should play Nc3 and give the b2 pawn.",
          "El alfil de c3 queda clavado al rey y la dama ataca a1. Las blancas debían jugar Nc3 y entregar el peón de b2.",
        ],
      ],
    ],
    plans: {
      w: [
        "Play Nc3 and e4, and use the tempo gained from Nd5 to castle long or attack c7.",
        "Juega Nc3 y e4, y usa el tiempo ganado con Nd5 para enrocar largo o atacar c7.",
      ],
      b: [
        "Accept that you are a little worse, move the queen off the e-file and castle long.",
        "Acepta que estás algo peor, saca la dama de la columna e y enroca largo.",
      ],
    },
    needs: ["pin", "double-attack"],
  },
  {
    family: "Englund Gambit Declined",
    level: 2,
    idea: [
      "By not taking on e5 White avoids the traps but also gives Black an easy open game.",
      "Al no capturar en e5 las blancas evitan las trampas, pero también regalan a las negras un juego abierto y cómodo.",
    ],
    white: [
      "Pick a structure you know, such as the reversed French with e3.",
      "Elige una estructura que conozcas, como la Francesa invertida con e3.",
    ],
    black: [
      "Develop the f8 bishop to c5 where it watches f2.",
      "Desarrolla el alfil de f8 en c5, desde donde mira a f2.",
    ],
    squares: {
      f2: [
        "The c5 bishop and a queen on h4 can attack it together by move three.",
        "El alfil de c5 y una dama en h4 pueden atacarla juntos ya en la jugada tres.",
      ],
      e4: [
        "After Nf3 Black can push here and chase the knight.",
        "Después de Nf3 las negras pueden avanzar aquí y perseguir al caballo.",
      ],
    },
    breaks: [
      [
        "w",
        "c4",
        [
          "It undermines d5 after a pawn on e4 has been fixed.",
          "Socava d5 cuando el peón negro de e4 ha quedado fijo.",
        ],
      ],
      [
        "b",
        "f5",
        [
          "It attacks a white pawn on e4 when d5 has been played.",
          "Ataca un peón blanco en e4 cuando se ha jugado d5.",
        ],
      ],
    ],
    lines: [
      [
        "d4 e5 e3 exd4 exd4 d5",
        ["An Exchange French with even chances.", "Una Francesa del Cambio con chances iguales."],
      ],
      [
        "d4 e5 d5 Bc5 e4 d6 Nf3 Nf6",
        [
          "Black has free pieces and White has space.",
          "Las negras tienen piezas libres y las blancas espacio.",
        ],
      ],
    ],
    mistakes: [
      [
        "d4 e5 d5 Bc5 e4 Qh4 Nc3",
        "Qxf2#",
        [
          "White defended e4 and ignored f2. A queen move to e2 or f3 covers the mate.",
          "Las blancas defendieron e4 e ignoraron f2. Jugar la dama a e2 o f3 cubre el mate.",
        ],
      ],
      [
        "d4 e5 Nf3 e4 Ng5",
        "d5",
        [
          "The knight is cut off and …h6 will send it to h3. Going back with Nfd2 keeps it useful against e4.",
          "El caballo queda aislado y …h6 lo enviará a h3. Volver con Nfd2 lo mantiene útil contra e4.",
        ],
      ],
    ],
    plans: {
      w: [
        "With d5 and e4 in place, develop Bd3 and Nf3 and challenge the c5 bishop from e3.",
        "Con d5 y e4 en su lugar, desarrolla Bd3 y Nf3 y desafía al alfil de c5 desde e3.",
      ],
      b: [
        "Castle quickly and prepare …f5 against the e4 pawn.",
        "Enroca rápido y prepara …f5 contra el peón de e4.",
      ],
    },
    needs: ["check-and-mate"],
  },
  {
    family: "Horwitz Defense",
    level: 1,
    idea: [
      "The move …e6 is a crossroads. White may allow a French with e4 or keep to queen's pawn openings with c4 or Nf3.",
      "La jugada …e6 es un cruce de caminos. Las blancas pueden permitir una Francesa con e4 o seguir en aperturas de peón de dama con c4 o Nf3.",
    ],
    white: [
      "Decide whether you are happy to face the French before touching the e-pawn.",
      "Decide si te gusta enfrentar la Francesa antes de tocar el peón e.",
    ],
    black: [
      "Hide your choice between a French, a Dutch and a Nimzo-Indian for one more move.",
      "Oculta por una jugada más si quieres una Francesa, una Holandesa o una Nimzo-India.",
    ],
    squares: {
      b4: [
        "The f8 bishop can already go here, which matters if White plays c4 and Nc3.",
        "El alfil de f8 ya puede ir aquí, y eso importa si las blancas juegan c4 y Nc3.",
      ],
    },
    breaks: [
      [
        "b",
        "d5",
        ["It gives a French or a Queen's Gambit Declined.", "Da una Francesa o un Gambito de Dama Rehusado."],
      ],
      [
        "b",
        "f5",
        [
          "It reaches a Dutch without allowing the early gambits.",
          "Llega a una Holandesa sin permitir los gambitos tempranos.",
        ],
      ],
    ],
    lines: [
      ["d4 e6 e4 d5 Nc3 Nf6", ["The Classical French arises.", "Surge la Francesa Clásica."]],
      [
        "d4 e6 c4 Nf6 Nf3 d5",
        [
          "The game has become a Queen's Gambit Declined.",
          "La partida pasó a ser un Gambito de Dama Rehusado.",
        ],
      ],
    ],
    mistakes: [
      [
        "d4 e6 c4 e5",
        "dxe5",
        [
          "This is an Englund Gambit with White's useful c4 added. Black has a pawn less and nothing to show.",
          "Es un Gambito Englund con el útil c4 incluido. Las negras tienen un peón menos y nada a cambio.",
        ],
      ],
    ],
    plans: {
      w: [
        "Compare the resulting structure with your repertoire and use Nf3 if you want to avoid …Bb4 lines.",
        "Compara la estructura con tu repertorio y usa Nf3 si quieres evitar las líneas con …Bb4.",
      ],
      b: [
        "Have a prepared answer to e4. This move order is only useful if you play the French.",
        "Ten lista una respuesta a e4. Este orden solo sirve si juegas la Francesa.",
      ],
    },
    needs: ["opening-move-order"],
  },
  {
    family: "Kangaroo Defense",
    level: 2,
    idea: [
      "Black checks before developing the g8 knight, which keeps …f5 and …Qf6 ideas alive and avoids some Nimzo-Indian theory.",
      "Las negras dan jaque antes de sacar el caballo de g8, lo que conserva ideas con …f5 y …Qf6 y evita parte de la teoría de la Nimzo-India.",
    ],
    white: [
      "Answer calmly with Bd2 and keep a small space edge.",
      "Responde con calma con Bd2 y conserva una pequeña ventaja de espacio.",
    ],
    black: [
      "Trade the dark bishop only if your pawns then go to dark squares.",
      "Cambia el alfil de casillas oscuras solo si luego tus peones van a casillas oscuras.",
    ],
    squares: {
      a5: [
        "A bishop that retreats here can be trapped by b4 and c5.",
        "Un alfil que se retira aquí puede quedar atrapado por b4 y c5.",
      ],
      e4: [
        "Without a knight on f6, Black fights for it with …f5 and …b6.",
        "Sin caballo en f6, las negras luchan por ella con …f5 y …b6.",
      ],
    },
    breaks: [
      [
        "b",
        "f5",
        [
          "It gives a Dutch in which the dark-squared bishops are already exchanged.",
          "Da una Holandesa con los alfiles de casillas oscuras ya cambiados.",
        ],
      ],
      [
        "w",
        "e4",
        [
          "It is easier to achieve while the g8 knight stays home.",
          "Es más fácil de lograr mientras el caballo de g8 siga en casa.",
        ],
      ],
    ],
    lines: [
      [
        "d4 e6 c4 Bb4+ Bd2 Bxd2+ Qxd2 Nf6 Nc3 O-O",
        [
          "White has a bit more space after an even trade.",
          "Las blancas tienen algo más de espacio tras un cambio parejo.",
        ],
      ],
      [
        "d4 e6 c4 Bb4+ Nd2 Nf6 Nf3 b6",
        ["This transposes to a Bogo-Indian.", "Esto transpone a una Bogo-India."],
      ],
    ],
    mistakes: [
      [
        "d4 e6 c4 Bb4+ Nd2 Nf6 a3 Ba5",
        "b4 c5 bxa5",
        [
          "The bishop has no exit after b4, because c5 follows …Bb6. It had to take on d2 or go back to e7.",
          "El alfil no tiene salida tras b4, porque a …Bb6 le sigue c5. Debía capturar en d2 o volver a e7.",
        ],
      ],
    ],
    plans: {
      w: [
        "Follow with Nf3, g3 and Bg2, and aim for e4 with the long diagonal in support.",
        "Sigue con Nf3, g3 y Bg2, y busca e4 con el apoyo de la gran diagonal.",
      ],
      b: [
        "After the bishop trade play …d6 and …e5 to match your pawns with the remaining bishop.",
        "Tras cambiar alfiles juega …d6 y …e5 para que tus peones armonicen con el alfil que te queda.",
      ],
    },
    needs: ["trapped-piece"],
  },
  {
    family: "Mikenas Defense",
    level: 3,
    idea: [
      "Black blocks the c-pawn and lets White gain time with d5, hoping that the advanced center becomes a target.",
      "Las negras bloquean su peón c y permiten que las blancas ganen tiempo con d5, con la esperanza de que ese centro avanzado sea un objetivo.",
    ],
    white: [
      "Gain space with d5 at a moment when the c6 knight has no good square.",
      "Gana espacio con d5 cuando el caballo de c6 no tenga una buena casilla.",
    ],
    black: [
      "Send the attacked knight to the kingside through e7 and g6.",
      "Lleva el caballo atacado al flanco de rey por e7 y g6.",
    ],
    squares: {
      g6: ["The e7 knight goes here to watch f4 and e5.", "El caballo de e7 va aquí para vigilar f4 y e5."],
      d5: [
        "White's wedge on this square splits Black's camp.",
        "La cuña blanca en esta casilla divide el campo negro.",
      ],
    },
    breaks: [
      [
        "b",
        "e5",
        ["It is the reason for the early knight move.", "Es la razón de la temprana salida del caballo."],
      ],
      [
        "b",
        "f5",
        ["It attacks e4 once White's center is closed.", "Ataca e4 cuando el centro blanco está cerrado."],
      ],
    ],
    lines: [
      [
        "d4 Nc6 c4 e5 d5 Nce7 Nc3 Ng6",
        [
          "Play resembles a King's Indian with the knight already on the kingside.",
          "El juego recuerda a una India de Rey con el caballo ya en el flanco de rey.",
        ],
      ],
      [
        "d4 Nc6 Nf3 d5 c4 Bg4",
        ["The game transposes to a Chigorin Defense.", "La partida transpone a una Defensa Chigorin."],
      ],
    ],
    mistakes: [
      [
        "d4 Nc6 c4 e5 d5 Nb4",
        "Nf3",
        [
          "The knight attacks nothing on b4 and a3 will push it back to a6. White meanwhile threatens e5.",
          "En b4 el caballo no ataca nada y a3 lo devolverá a a6. Mientras tanto las blancas amenazan e5.",
        ],
      ],
    ],
    plans: {
      w: [
        "With pawns on d5 and e4 expand by c5 and keep the f8 bishop passive.",
        "Con peones en d5 y e4 avanza con c5 y mantén pasivo el alfil de f8.",
      ],
      b: [
        "Put the f8 bishop on b4 or c5 before closing it in with …d6.",
        "Saca el alfil de f8 a b4 o c5 antes de encerrarlo con …d6.",
      ],
    },
    structures: ["space-advantage"],
  },
  {
    family: "Montevideo Defense",
    level: 2,
    idea: [
      "Black pays two tempi to lure the pawn to d5 and then plays an ordinary defense against a slightly extended center.",
      "Las negras pagan dos tiempos para atraer el peón a d5 y luego juegan una defensa común contra un centro algo extendido.",
    ],
    white: [
      "Turn the time gained into quick development instead of more pawn moves.",
      "Convierte el tiempo ganado en desarrollo rápido, no en más jugadas de peón.",
    ],
    black: [
      "Attack d5 with …e6 or …c6 so that the retreat has a purpose.",
      "Ataca d5 con …e6 o …c6 para que la retirada tenga un propósito.",
    ],
    squares: {
      c5: [
        "The d5 pawn no longer covers it, so a black bishop can settle here.",
        "El peón de d5 ya no la controla, así que un alfil negro puede instalarse aquí.",
      ],
      a5: [
        "A knight that retreats here instead of b8 is badly placed.",
        "Un caballo que se retira aquí en vez de a b8 queda mal situado.",
      ],
    },
    breaks: [
      [
        "b",
        "e6",
        [
          "It exchanges the pawn that costs Black space.",
          "Cambia el peón que le quita espacio a las negras.",
        ],
      ],
      [
        "w",
        "e4",
        ["It supports d5 and opens the f1 bishop's path.", "Apoya d5 y abre el camino al alfil de f1."],
      ],
    ],
    lines: [
      [
        "d4 Nc6 d5 Nb8 e4 d6 Nf3 Nf6 Nc3",
        [
          "A Pirc in which White has already gained space on d5.",
          "Una Pirc en la que las blancas ya ganaron espacio con d5.",
        ],
      ],
      [
        "d4 Nc6 d5 Nb8 c4 e6 Nc3 Nf6",
        [
          "White has an extra tempo in a queen's pawn structure.",
          "Las blancas tienen un tiempo extra en una estructura de peón de dama.",
        ],
      ],
    ],
    mistakes: [
      [
        "d4 Nc6 d5 Na5",
        "e4",
        [
          "On a5 the knight controls no central square and a later b4 will harass it. White just takes the center.",
          "En a5 el caballo no controla ninguna casilla central y un b4 posterior lo molestará. Las blancas toman el centro.",
        ],
      ],
    ],
    plans: {
      w: [
        "Castle short and open the center soon, because Black is several moves behind.",
        "Enroca corto y abre pronto el centro, porque las negras van varias jugadas atrás.",
      ],
      b: [
        "Keep the center closed until you have castled, then challenge d5.",
        "Mantén cerrado el centro hasta enrocar y luego desafía d5.",
      ],
    },
    needs: ["development-tempo"],
  },
  {
    family: "Polish Defense",
    level: 3,
    idea: [
      "Black gains queenside space early and accepts a permanent duty, because the b5 pawn can be hit by a4 or the f1 bishop.",
      "Las negras ganan espacio pronto en el flanco de dama y aceptan una tarea permanente: el peón de b5 puede ser atacado con a4 o por el alfil de f1.",
    ],
    white: [
      "Play e4 and make Black choose between defending b5 and attacking e4.",
      "Juega e4 y obliga a las negras a elegir entre defender b5 y atacar e4.",
    ],
    black: [
      "Exchange b5 for e4 when possible, a trade of a wing pawn for a central one.",
      "Cambia b5 por e4 cuando se pueda: un peón de flanco por uno central.",
    ],
    squares: {
      b5: [
        "The f1 bishop sees this pawn as soon as the e-pawn moves.",
        "El alfil de f1 ve este peón en cuanto se mueve el peón e.",
      ],
      e4: ["The b7 bishop attacks this pawn in return.", "A cambio, el alfil de b7 ataca este peón."],
    },
    breaks: [
      ["w", "a4", ["It asks the b-pawn to declare itself.", "Obliga al peón b a definirse."]],
      ["b", "c5", ["The b-pawn supports this attack on d4.", "El peón b apoya este ataque a d4."]],
    ],
    lines: [
      [
        "d4 b5 e4 Bb7 Nd2 Nf6 Bd3 e6",
        [
          "White defends e4 and keeps the better center.",
          "Las blancas defienden e4 y conservan el mejor centro.",
        ],
      ],
      [
        "d4 b5 Nf3 Nf6 e3 a6",
        [
          "A slower approach lets Black consolidate.",
          "Un enfoque más lento permite que las negras se consoliden.",
        ],
      ],
    ],
    mistakes: [
      [
        "d4 b5 e4 d5",
        "Bxb5+",
        [
          "White takes with check, so Black never gets time to win e4 cleanly.",
          "Las blancas capturan con jaque, así que las negras no tienen tiempo de ganar e4 con comodidad.",
        ],
      ],
      [
        "d4 b5 e4 Nf6",
        "e5",
        [
          "The knight is chased and b5 still hangs. The pawn on e4 should be attacked from b7 instead.",
          "El caballo es expulsado y b5 sigue colgando. El peón de e4 debía atacarse desde b7.",
        ],
      ],
    ],
    plans: {
      w: [
        "Castle and play a4 to loosen the queenside before Black completes development.",
        "Enroca y juega a4 para aflojar el flanco de dama antes de que las negras completen su desarrollo.",
      ],
      b: [
        "Set up …a6, …e6 and …c5, so the wing space turns into pressure on d4.",
        "Coloca …a6, …e6 y …c5 para que el espacio del flanco se convierta en presión sobre d4.",
      ],
    },
  },
  {
    family: "Pterodactyl Defense",
    level: 4,
    idea: [
      "Black mixes a Modern with a Benoni and a queen sortie to a5, aiming to double White's c-pawns with …Bxc3+.",
      "Las negras mezclan la Moderna con la Benoni y una salida de dama a a5, con idea de doblar los peones c blancos mediante …Bxc3+.",
    ],
    white: [
      "Keep the pawn structure intact with e3 or welcome the bishop pair.",
      "Conserva la estructura con e3 o acepta con gusto la pareja de alfiles.",
    ],
    black: [
      "Give up the g7 bishop only when White's doubled pawns are fixed.",
      "Entrega el alfil de g7 solo cuando los peones doblados blancos queden fijos.",
    ],
    squares: {
      c3: [
        "The bishop on g7 and queen on a5 both attack this knight.",
        "El alfil de g7 y la dama de a5 atacan este caballo.",
      ],
      h8: [
        "Once the g7 bishop is gone, the long diagonal leads to the rook here.",
        "Cuando desaparece el alfil de g7, la gran diagonal conduce a la torre de esta casilla.",
      ],
    },
    breaks: [
      [
        "b",
        "f5",
        [
          "It stops e4 after White has doubled pawns on c3 and c4.",
          "Impide e4 cuando las blancas tienen peones doblados en c3 y c4.",
        ],
      ],
      [
        "w",
        "e4",
        ["It gives the bishop pair an open board.", "Le da a la pareja de alfiles un tablero abierto."],
      ],
    ],
    lines: [
      [
        "d4 g6 c4 Bg7 Nc3 c5 e3 Nf6 Nf3 O-O",
        [
          "White holds d4 firmly and Black has castled without problems.",
          "Las blancas sostienen d4 con firmeza y las negras enrocaron sin problemas.",
        ],
      ],
      [
        "d4 g6 c4 Bg7 Nc3 c5 d5 Bxc3+ bxc3 f5",
        [
          "This is the Beefeater idea, with knights against bishops in a blocked center.",
          "Es la idea Beefeater: caballos contra alfiles en un centro bloqueado.",
        ],
      ],
    ],
    mistakes: [
      [
        "d4 g6 c4 Bg7 Nc3 c5 dxc5 Qa5 Bd2 Bxc3",
        "Bxc3 Qxc5 Bxh8",
        [
          "The d2 bishop recaptures on c3 with a gain of time on the queen and then takes the h8 rook.",
          "El alfil de d2 recaptura en c3 atacando a la dama y luego toma la torre de h8.",
        ],
      ],
    ],
    plans: {
      w: [
        "With two bishops, open the position using f3, e4 and h4.",
        "Con los dos alfiles, abre la posición mediante f3, e4 y h4.",
      ],
      b: [
        "With doubled white pawns on the c-file, block the center, attack c4 with …b6 and …Ba6, and c3 with …Qa5.",
        "Si las blancas tienen peones doblados en la columna c, bloquea el centro y ataca c4 con …b6 y …Ba6, y c3 con …Qa5.",
      ],
    },
    structures: ["doubled-pawns"],
    needs: ["bishop-pair"],
  },
  {
    family: "Queen's Pawn Game",
    level: 1,
    idea: [
      "Without c4 White keeps the center quiet, and the main question is where the c1 bishop will live.",
      "Sin c4, las blancas mantienen tranquilo el centro, y la pregunta principal es dónde vivirá el alfil de c1.",
    ],
    white: [
      "Develop the c1 bishop before e3, or accept it on b2 later.",
      "Desarrolla el alfil de c1 antes de e3, o acepta llevarlo más tarde a b2.",
    ],
    black: [
      "Challenge d4 with …c5, the move White has not prevented.",
      "Desafía d4 con …c5, la jugada que las blancas no han impedido.",
    ],
    squares: {
      e5: [
        "Whoever posts a knight here usually gets the kingside play.",
        "Quien instala un caballo aquí suele tener el juego en el flanco de rey.",
      ],
      b7: [
        "This pawn is weak when the c8 bishop leaves early.",
        "Este peón es débil cuando el alfil de c8 sale pronto.",
      ],
    },
    breaks: [
      [
        "b",
        "c5",
        [
          "It frees Black's game when White plays without c4.",
          "Libera el juego negro cuando las blancas juegan sin c4.",
        ],
      ],
      [
        "w",
        "e4",
        [
          "It is the long-term goal of setups with e3 and Bd3.",
          "Es la meta a largo plazo de los esquemas con e3 y Bd3.",
        ],
      ],
    ],
    lines: [
      [
        "d4 d5 Nf3 Nf6 e3 e6 Bd3 c5",
        [
          "White has a Colle setup against Black's most natural plan.",
          "Las blancas tienen un esquema Colle contra el plan negro más natural.",
        ],
      ],
      [
        "d4 d5 Nf3 c5 c4 e6",
        [
          "The game enters Tarrasch or Semi-Tarrasch ground.",
          "La partida entra en terreno Tarrasch o Semi-Tarrasch.",
        ],
      ],
    ],
    mistakes: [
      [
        "d4 d5 Bf4 c5 dxc5 e5",
        "Bxe5",
        [
          "The f4 bishop just takes the pawn. The idea works only when a knight on c6 supports it.",
          "El alfil de f4 simplemente captura el peón. La idea solo sirve cuando un caballo en c6 la apoya.",
        ],
      ],
      [
        "d4 d5 Bg5 Nc6 e3 e5",
        "Bxd8",
        [
          "Opening the d8-g5 line loses the queen. First check what stands on it before moving the e-pawn.",
          "Abrir la línea entre d8 y g5 pierde la dama. Antes de mover el peón e, mira qué hay en esa diagonal.",
        ],
      ],
    ],
    plans: {
      w: [
        "Castle short, place a knight on e5 and support it with f4 or play for e4.",
        "Enroca corto, sitúa un caballo en e5 y apóyalo con f4, o juega por e4.",
      ],
      b: [
        "Exchange on d4 when White must recapture with the e-pawn, then use the c-file.",
        "Cambia en d4 cuando las blancas deban recapturar con el peón e, y usa la columna c.",
      ],
    },
    needs: ["piece-development"],
  },
  {
    family: "Slav Indian",
    level: 2,
    idea: [
      "Black delays …d5 for a move, keeping open a Slav, an Old Indian with …d6 or a quick …b5.",
      "Las negras retrasan …d5 una jugada y mantienen abiertas la Eslava, una India Antigua con …d6 o un rápido …b5.",
    ],
    white: [
      "Use the delay to consider e4 setups if Black does not play …d5.",
      "Aprovecha el retraso para considerar esquemas con e4 si las negras no juegan …d5.",
    ],
    black: [
      "Reach a Slav after White has committed the knights.",
      "Llega a una Eslava cuando las blancas ya hayan definido sus caballos.",
    ],
    squares: {
      d5: [
        "The c6 pawn prepares to hold this point with a pawn recapture.",
        "El peón de c6 prepara sostener este punto con una recaptura de peón.",
      ],
      b7: [
        "It hangs to Qb3 whenever the c8 bishop is developed too soon.",
        "Queda en peligro ante Qb3 si el alfil de c8 sale demasiado pronto.",
      ],
    },
    breaks: [
      ["b", "d5", ["It turns the opening into a Slav.", "Convierte la apertura en una Eslava."]],
      ["b", "b5", ["It attacks c4 with the c6 pawn as support.", "Ataca c4 con el apoyo del peón de c6."]],
    ],
    lines: [
      [
        "d4 Nf6 c4 c6 Nf3 d5 Nc3 dxc4",
        [
          "The main line Slav is reached, where White will play a4.",
          "Se llega a la línea principal de la Eslava, donde las blancas jugarán a4.",
        ],
      ],
      [
        "d4 Nf6 c4 c6 Nc3 d5 e3",
        [
          "White protects c4 and accepts a passive c1 bishop.",
          "Las blancas protegen c4 y aceptan un alfil de c1 pasivo.",
        ],
      ],
    ],
    mistakes: [
      [
        "d4 Nf6 c4 c6 Nc3 d5 Nf3 Bf5 cxd5 cxd5 Qb3 b6",
        "e4",
        [
          "The light squares around the king collapse, since the f5 bishop is far from c6 and b5. Defending b7 with …Qb6 was necessary.",
          "Se derrumban las casillas claras junto al rey, porque el alfil de f5 está lejos de c6 y b5. Había que defender b7 con …Qb6.",
        ],
      ],
    ],
    plans: {
      w: [
        "If Black plays …d6 instead, build with e4 and Nf3 and enjoy the extra space.",
        "Si las negras juegan …d6, construye con e4 y Nf3 y disfruta del espacio extra.",
      ],
      b: [
        "Take on c4 before moving the c8 bishop so that b7 and d5 are not both weak.",
        "Captura en c4 antes de mover el alfil de c8 para que b7 y d5 no sean débiles a la vez.",
      ],
    },
  },
  {
    family: "Zaire Defense",
    level: 2,
    idea: [
      "After four moves Black has every piece at home while White has a broad pawn center. It is a provocation, not a defense.",
      "Tras cuatro jugadas las negras tienen todas sus piezas en casa y las blancas un gran centro. Es una provocación, no una defensa.",
    ],
    white: [
      "Support the d5 and e5 pawns with pieces before pushing again.",
      "Apoya los peones de d5 y e5 con piezas antes de volver a avanzar.",
    ],
    black: [
      "Break the chain with …d6 and exchange as many center pawns as possible.",
      "Rompe el centro con …d6 y cambia tantos peones centrales como puedas.",
    ],
    squares: {
      e5: [
        "This pawn is the first target because only pieces or f4 can defend it.",
        "Este peón es el primer objetivo, porque solo pueden defenderlo las piezas o f4.",
      ],
      d5: [
        "No white pawn protects it after e4-e5 unless c4 is played.",
        "Tras e4-e5 ningún peón blanco la protege, salvo que se juegue c4.",
      ],
    },
    breaks: [
      ["b", "d6", ["It challenges e5 and frees the c8 bishop.", "Desafía e5 y libera el alfil de c8."]],
      ["b", "e6", ["It attacks d5 as a second step.", "Ataca d5 como segundo paso."]],
    ],
    lines: [
      [
        "d4 Nc6 d5 Nb8 e4 Nf6 e5 Ng8 f4 d6",
        [
          "White still leads clearly, but the center now needs care.",
          "Las blancas siguen claramente mejor, pero ahora deben cuidar el centro.",
        ],
      ],
    ],
    mistakes: [
      [
        "d4 Nc6 d5 Nb8 e4 Nf6",
        "e5",
        [
          "The second knight also gains a tempo for White. After one retreat Black should prefer …d6 or …e6.",
          "El segundo caballo también le regala un tiempo a las blancas. Después de una retirada, las negras deberían preferir …d6 o …e6.",
        ],
      ],
    ],
    plans: {
      w: [
        "Develop Nf3, Nc3 and Bc4 and recapture on d6 so that the lead in development counts in open lines.",
        "Desarrolla Nf3, Nc3 y Bc4 y cambia en d6 para que tu ventaja de desarrollo se note en líneas abiertas.",
      ],
      b: [
        "Aim for a closed position. If the lines open now, White's pieces arrive first.",
        "Busca una posición cerrada. Si las líneas se abren ahora, las piezas blancas llegan primero.",
      ],
    },
    needs: ["development-tempo"],
  },
  {
    family: "Old Indian Defense",
    level: 3,
    idea: [
      "Black builds the King's Indian center but puts the f8 bishop on e7, which is safer and more passive.",
      "Las negras forman el centro de la India de Rey, pero ponen el alfil de f8 en e7, un lugar más seguro y más pasivo.",
    ],
    white: [
      "Hold the d4 tension and gain queenside space with c5 or b4 later.",
      "Mantén la tensión en d4 y gana espacio en el flanco de dama con c5 o b4 más adelante.",
    ],
    black: [
      "Keep e5 supported and wait for a good moment to play …exd4 or …d5.",
      "Mantén apoyado e5 y espera el momento de jugar …exd4 o …d5.",
    ],
    squares: {
      c5: [
        "After …exd4 Black's d7 knight gets this square.",
        "Tras …exd4 el caballo de d7 obtiene esta casilla.",
      ],
      d5: [
        "White can close the center here or occupy it with a knight.",
        "Las blancas pueden cerrar el centro aquí u ocuparla con un caballo.",
      ],
    },
    breaks: [
      ["w", "c5", ["It attacks the base of Black's center on d6.", "Ataca en d6 la base del centro negro."]],
      [
        "b",
        "d5",
        ["Backed by …c6, it frees a cramped position.", "Con el apoyo de …c6, libera una posición estrecha."],
      ],
    ],
    lines: [
      [
        "d4 Nf6 c4 d6 Nc3 e5 Nf3 Nbd7 e4 Be7 Be2 O-O O-O c6",
        [
          "Black is solid and White has more room.",
          "Las negras están sólidas y las blancas tienen más espacio.",
        ],
      ],
      [
        "d4 Nf6 c4 d6 Nc3 Bf5 f3 e5",
        [
          "The Janowski move fights for e4 and provokes f3.",
          "La jugada de Janowski lucha por e4 y provoca f3.",
        ],
      ],
    ],
    mistakes: [
      [
        "d4 Nf6 c4 d6 g4",
        "Bxg4",
        [
          "The gambit gives up a pawn and the kingside shelter. Black develops a piece while capturing.",
          "El gambito entrega un peón y el refugio del rey. Las negras desarrollan una pieza al capturar.",
        ],
      ],
    ],
    plans: {
      w: [
        "Place rooks on d1 and e1, play Be3 and keep Black guessing about d5.",
        "Pon las torres en d1 y e1, juega Be3 y mantén la duda sobre d5.",
      ],
      b: [
        "Reposition with …Re8, …Bf8 and …a6 and …b5, making room for your pieces.",
        "Reorganiza con …Re8, …Bf8, …a6 y …b5 para dar espacio a tus piezas.",
      ],
    },
    structures: ["kings-indian-structures", "space-advantage"],
  },
  {
    family: "Rat Defense",
    level: 3,
    idea: [
      "Black starts with …d6 and picks an unusual second move, so White should ask what that move leaves undefended.",
      "Las negras empiezan con …d6 y eligen una segunda jugada poco común; las blancas deben preguntarse qué deja sin defensa.",
    ],
    white: [
      "Take space and aim the light bishop at f7 when Black plays slowly.",
      "Toma espacio y apunta el alfil de casillas claras a f7 cuando las negras juegan lento.",
    ],
    black: [
      "Strike d4 with …e5 before White is fully set.",
      "Golpea d4 con …e5 antes de que las blancas estén completamente listas.",
    ],
    squares: {
      f7: [
        "With a knight on d7 and no …e6, this pawn is easy to attack.",
        "Con un caballo en d7 y sin …e6, este peón es fácil de atacar.",
      ],
      e6: [
        "A white knight landing here can trap the queen on d8.",
        "Un caballo blanco que llegue aquí puede atrapar a la dama en d8.",
      ],
    },
    breaks: [
      [
        "b",
        "e5",
        [
          "It challenges d4 even at the cost of castling after a queen trade.",
          "Desafía d4 incluso a costa del enroque tras un cambio de damas.",
        ],
      ],
      ["b", "f5", ["The Balogh idea attacks e4 and weakens e6.", "La idea Balogh ataca e4 y debilita e6."]],
    ],
    lines: [
      [
        "d4 d6 c4 e5 Nc3 exd4 Qxd4 Nc6",
        [
          "Black gains a tempo on the queen and the game is balanced.",
          "Las negras ganan un tiempo sobre la dama y la partida está equilibrada.",
        ],
      ],
      [
        "d4 d6 c4 e5 Nf3 e4 Ng5 f5",
        [
          "Black takes space and White will attack the e4 chain.",
          "Las negras toman espacio y las blancas atacarán la cadena de e4.",
        ],
      ],
    ],
    mistakes: [
      [
        "e4 d6 d4 Nd7 Bc4 g6 Nf3 Bg7",
        "Bxf7+ Kxf7 Ng5+",
        [
          "The d7 knight blocks the c8 bishop's control of e6. After Ng5+ the knight can jump there and win the queen.",
          "El caballo de d7 tapa el control del alfil de c8 sobre e6. Tras Ng5+ el caballo puede saltar allí y ganar la dama.",
        ],
      ],
      [
        "e4 d6 d4 f5",
        "Nc3",
        [
          "White develops, keeps the tension and leaves e6 and the h5-e8 diagonal weak.",
          "Las blancas se desarrollan, mantienen la tensión y dejan débiles e6 y la diagonal h5-e8.",
        ],
      ],
    ],
    plans: {
      w: [
        "In the queenless lines, use your lead in development and place rooks on open central files.",
        "En las líneas sin damas, usa tu ventaja de desarrollo y coloca torres en las columnas centrales abiertas.",
      ],
      b: [
        "Play …e6 or …Ngf6 before any fianchetto when the bishop stands on c4.",
        "Juega …e6 o …Ngf6 antes de cualquier fianchetto si el alfil está en c4.",
      ],
    },
    needs: ["double-attack"],
  },
  {
    family: "Robatsch Defense",
    level: 3,
    idea: [
      "Black plans to give the g4 bishop for the f3 knight so that d4 loses its best protector.",
      "Las negras planean entregar el alfil de g4 por el caballo de f3 para que d4 pierda a su mejor protector.",
    ],
    white: [
      "Keep d4 safe with Be3 or advance it to d5 with tempo.",
      "Mantén seguro d4 con Be3 o avánzalo a d5 ganando tiempo.",
    ],
    black: [
      "Trade on f3 at the right time and take over the dark squares.",
      "Cambia en f3 en el momento justo y domina las casillas oscuras.",
    ],
    squares: {
      d4: [
        "Bishop, knight and later the e-pawn all converge on this point.",
        "El alfil, el caballo y luego el peón e convergen en este punto.",
      ],
      e5: [
        "After d5 a black knight can settle here if f4 is not ready.",
        "Tras d5, un caballo negro puede instalarse aquí si f4 no está listo.",
      ],
    },
    breaks: [
      ["w", "d5", ["It gains a tempo against a knight on c6.", "Gana un tiempo contra un caballo en c6."]],
      [
        "b",
        "e5",
        [
          "It fixes the center on dark squares after the bishop trade.",
          "Fija el centro en casillas oscuras tras el cambio de alfil.",
        ],
      ],
    ],
    lines: [
      [
        "d4 d6 Nf3 g6 c4 Bg7 e4 Bg4 Be2 Nc6 d5 Bxf3 Bxf3 Ne5",
        [
          "White has the bishop pair and more space, while Black owns e5 for now.",
          "Las blancas tienen la pareja de alfiles y más espacio; las negras dominan e5 por ahora.",
        ],
      ],
      [
        "d4 d6 Nf3 g6 c4 Bg7 e4 Bg4 Be2 Nf6 Nc3 O-O",
        [
          "The game becomes a King's Indian with an early …Bg4.",
          "La partida se vuelve una India de Rey con un …Bg4 temprano.",
        ],
      ],
    ],
    mistakes: [
      [
        "d4 d6 Nf3 g6 c4 Bg7 e4 Bg4 Be2 Nc6 d5 Nd4",
        "Nxd4",
        [
          "Black must exchange on f3 first. After Nxd4 the g4 bishop and the g7 bishop cannot both be satisfied, and White stays a piece up.",
          "Las negras debían cambiar antes en f3. Tras Nxd4, los alfiles de g4 y g7 no recuperan todo y las blancas quedan con una pieza de más.",
        ],
      ],
      [
        "d4 d6 Nf3 g6 c4 Bg7 e4 Bg4 Nc3 Nc6 d5 Nd4 Nxd4",
        "Bxd1",
        [
          "Here the f3 knight was pinned to the queen. Capturing with it loses her.",
          "Aquí el caballo de f3 estaba clavado a la dama. Capturar con él la pierde.",
        ],
      ],
    ],
    plans: {
      w: [
        "With two bishops, play g3 and f4 to remove a knight from e5.",
        "Con los dos alfiles, juega g3 y f4 para echar un caballo de e5.",
      ],
      b: [
        "Aim for …c6 or …f5 to open files before White's bishops become strong.",
        "Busca …c6 o …f5 para abrir columnas antes de que los alfiles blancos se activen.",
      ],
    },
    needs: ["pin"],
  },
  {
    family: "Wade Defense",
    level: 2,
    idea: [
      "Black commits the c8 bishop on move two and is ready to swap it for the f3 knight if White gives a reason.",
      "Las negras definen el alfil de c8 en la segunda jugada y están dispuestas a cambiarlo por el caballo de f3 si las blancas dan motivos.",
    ],
    white: [
      "Expand in the center and use the bishop's absence from c8 against b7.",
      "Expándete en el centro y aprovecha la ausencia del alfil de c8 contra b7.",
    ],
    black: [
      "Strike with …e5 when the pinned knight cannot help much.",
      "Golpea con …e5 cuando el caballo clavado no pueda ayudar mucho.",
    ],
    squares: {
      b7: [
        "Qb3 attacks this pawn once the bishop has left c8.",
        "Qb3 ataca este peón cuando el alfil ha salido de c8.",
      ],
      f3: [
        "An exchange here changes White's kingside pawns.",
        "Un cambio aquí altera los peones blancos del flanco de rey.",
      ],
    },
    breaks: [
      ["b", "e5", ["It attacks d4 with …Nd7 in support.", "Ataca d4 con el apoyo de …Nd7."]],
      ["w", "d5", ["It gains space after …e5 or …Nc6.", "Gana espacio después de …e5 o …Nc6."]],
    ],
    lines: [
      [
        "d4 d6 Nf3 Bg4 c4 Nd7 Nc3 e5",
        [
          "Black fights for the dark squares and White keeps an edge.",
          "Las negras luchan por las casillas oscuras y las blancas conservan ventaja.",
        ],
      ],
      [
        "d4 d6 Nf3 Bg4 e4 Nf6 Nc3 e6",
        [
          "A compact setup in which White has the freer game.",
          "Un esquema compacto en el que las blancas juegan con más libertad.",
        ],
      ],
    ],
    mistakes: [
      [
        "d4 d6 Nf3 Bg4 c4 Bxf3 gxf3",
        "g6",
        [
          "This isolates the h2 pawn and opens the king's cover. Recapturing with exf3 also doubles the f-pawns, but it opens the f1 bishop and keeps the king safer.",
          "Así queda aislado el peón de h2 y se abre el refugio del rey. Recapturar con exf3 también dobla los peones f, pero abre el alfil de f1 y cuida mejor al rey.",
        ],
      ],
    ],
    plans: {
      w: [
        "Play h3 to ask the bishop its intentions, then develop Be2 and castle.",
        "Juega h3 para preguntarle al alfil sus intenciones, luego desarrolla Be2 y enroca.",
      ],
      b: [
        "After trading on f3, put your pawns on c6, d6 and e5 to restrict White's light bishop.",
        "Tras cambiar en f3, pon tus peones en c6, d6 y e5 para limitar al alfil blanco de casillas claras.",
      ],
    },
  },
  {
    family: "Indian Defense",
    level: 2,
    idea: [
      "Black stops e4 with a piece and not a pawn, so the central pawns can later go to …d5, …d6, …e6 or …c5 as needed.",
      "Las negras frenan e4 con una pieza y no con un peón, de modo que sus peones centrales pueden ir luego a …d5, …d6, …e6 o …c5 según convenga.",
    ],
    white: [
      "Decide early whether you want c4 systems or a quiet bishop development.",
      "Decide pronto si quieres sistemas con c4 o un desarrollo tranquilo del alfil.",
    ],
    black: [
      "Choose a setup according to whether White has played c4 and Nc3.",
      "Elige tu esquema según si las blancas han jugado c4 y Nc3.",
    ],
    squares: {
      e4: [
        "The f6 knight controls this square, which is the core of every Indian defense.",
        "El caballo de f6 controla esta casilla, que es el corazón de todas las defensas Indias.",
      ],
    },
    breaks: [
      ["w", "c4", ["It takes d5 away from Black's pieces.", "Les quita d5 a las piezas negras."]],
      [
        "b",
        "c5",
        [
          "It hits d4 without blocking the f8 bishop's plans.",
          "Golpea d4 sin definir todavía el alfil de f8.",
        ],
      ],
    ],
    lines: [
      [
        "d4 Nf6 c4 e6 Nc3 Bb4",
        [
          "The Nimzo-Indian pins the knight to win control of e4.",
          "La Nimzo-India clava el caballo para ganar el control de e4.",
        ],
      ],
      [
        "d4 Nf6 Nf3 e6 c4 b6",
        ["The Queen's Indian controls e4 from b7.", "La India de Dama controla e4 desde b7."],
      ],
    ],
    mistakes: [
      [
        "d4 Nf6 g4",
        "Nxg4",
        [
          "The f6 knight already controls g4, so the pawn is simply lost. White gets the center with e4 but not enough.",
          "El caballo de f6 ya controla g4, así que el peón se pierde. Las blancas obtienen el centro con e4, pero no basta.",
        ],
      ],
    ],
    plans: {
      w: [
        "If you skip c4, develop the c1 bishop actively before closing it with e3.",
        "Si no juegas c4, desarrolla con actividad el alfil de c1 antes de encerrarlo con e3.",
      ],
      b: [
        "Pick one plan for e4: occupy it, trade pieces there or let White have it and attack the center later.",
        "Elige un plan para e4: ocuparla, cambiar piezas allí o cederla y atacar el centro después.",
      ],
    },
    needs: ["center-control"],
  },
  {
    family: "Amazon Attack",
    level: 2,
    idea: [
      "White supports e4 with the queen on d3, which works only while Black cannot attack her or the d4 pawn with tempo.",
      "Las blancas apoyan e4 con la dama en d3, y eso solo funciona mientras las negras no puedan atacarla a ella o al peón de d4 con tiempo.",
    ],
    white: [
      "Protect d4 first and only then prepare e4 or c4.",
      "Primero protege d4 y solo después prepara e4 o c4.",
    ],
    black: [
      "Develop with threats: …Nc6 attacks d4 and eyes b4.",
      "Desarrolla con amenazas: …Nc6 ataca d4 y mira a b4.",
    ],
    squares: {
      b4: [
        "A knight here attacks the queen and c2 together.",
        "Un caballo aquí ataca a la dama y a c2 a la vez.",
      ],
      d4: [
        "The queen on d3 guards it, but any capture on c4 or e4 pulls her away.",
        "La dama de d3 la protege, pero capturar en c4 o e4 la aleja.",
      ],
    },
    breaks: [
      ["w", "e4", ["It needs Nc3 and Nf3 first.", "Necesita antes Nc3 y Nf3."]],
      [
        "b",
        "c5",
        ["It questions d4 while the queen is exposed.", "Cuestiona d4 mientras la dama está expuesta."],
      ],
    ],
    lines: [
      [
        "d4 d5 Qd3 Nf6 Nf3 g6",
        ["Black prepares …Bf5 to attack the queen.", "Las negras preparan …Bf5 para atacar a la dama."],
      ],
      [
        "d4 d5 Qd3 Nf6 Bf4 c6 Nf3",
        [
          "White plays a London with the queen already placed.",
          "Las blancas juegan un Londres con la dama ya colocada.",
        ],
      ],
    ],
    mistakes: [
      [
        "d4 d5 Qd3 Nc6 e4",
        "dxe4 Qxe4 Nf6",
        [
          "The queen is pulled off d3, then attacked, and d4 falls.",
          "La dama es sacada de d3, luego atacada, y cae d4.",
        ],
      ],
      [
        "d4 d5 Qd3 Nc6 c4",
        "dxc4 Qxc4 Qxd4",
        [
          "The queen was the only guard of d4. After she recaptures on c4 the pawn is free.",
          "La dama era la única defensora de d4. Cuando recaptura en c4, el peón queda gratis.",
        ],
      ],
    ],
    plans: {
      w: [
        "Meet …Bf5 or …g6 calmly and be ready to move the queen to d2 or b3.",
        "Responde con calma a …Bf5 o …g6 y prepárate para llevar la dama a d2 o b3.",
      ],
      b: [
        "Offer a trade on f5 or a6. White's early queen loses its point once light bishops are exchanged.",
        "Ofrece cambios en f5 o a6. La dama temprana pierde su sentido cuando se cambian los alfiles claros.",
      ],
    },
    needs: ["piece-safety"],
  },
  {
    family: "Basque Opening",
    level: 2,
    idea: [
      "White aims for a queen's fianchetto behind the d4 pawn, a sound plan that puts little pressure on Black.",
      "Las blancas buscan un fianchetto de dama detrás del peón de d4, un plan sano que presiona poco a las negras.",
    ],
    white: [
      "Build Bb2, Nf3 and e3 and use e5 as a base for a knight.",
      "Coloca Bb2, Nf3 y e3 y usa e5 como base para un caballo.",
    ],
    black: [
      "Equalize with …d5 and …c5, making the b2 bishop look at d4.",
      "Iguala con …d5 y …c5, de modo que el alfil de b2 mire a su propio peón.",
    ],
    squares: {
      e5: [
        "A knight here is supported by both d4 and the b2 bishop.",
        "Un caballo aquí cuenta con el apoyo de d4 y, detrás, del alfil de b2.",
      ],
    },
    breaks: [
      [
        "w",
        "c4",
        ["It adds pressure on d5 after development.", "Añade presión sobre d5 tras el desarrollo."],
      ],
      ["b", "c5", ["It gives Black an easy game.", "Les da un juego fácil a las negras."]],
    ],
    lines: [
      [
        "d4 Nf6 b3 d5 Bb2 e6 Nf3 c5 e3 Nc6",
        [
          "The position is a Colle-Zukertort with level chances.",
          "La posición es una Colle-Zukertort con chances parejas.",
        ],
      ],
      [
        "d4 Nf6 b3 g6 Bb2 Bg7 Nf3 O-O g3",
        [
          "Two long-diagonal bishops face each other across d4.",
          "Dos alfiles de la gran diagonal se enfrentan a través de d4.",
        ],
      ],
    ],
    mistakes: [
      [
        "d4 Nf6 b3 e5",
        "dxe5",
        [
          "A Budapest without White's c4 gives Black less. The knight goes to e4, but Bb2 defends e5 naturally.",
          "Un Budapest sin c4 da menos a las negras. El caballo va a e4, pero Bb2 defiende e5 con naturalidad.",
        ],
      ],
      [
        "d4 Nf6 b3 g6 Bb2 Bg7 c4 O-O Nc3 c5 dxc5",
        "Ne4",
        [
          "Opening the diagonal favors the g7 bishop, because the c3 knight and b2 bishop are now on it without enough support.",
          "Abrir la diagonal favorece al alfil de g7, porque el caballo de c3 y el alfil de b2 quedan en ella con poco apoyo.",
        ],
      ],
    ],
    plans: {
      w: [
        "Place Bd3, castle, play Ne5 and f4, then swing a rook to f3 and h3.",
        "Coloca Bd3, enroca, juega Ne5 y f4, y luego lleva una torre por f3 a h3.",
      ],
      b: [
        "Exchange on d4 and use the c-file, or trade the e5 knight as soon as it arrives.",
        "Cambia en d4 y usa la columna c, o cambia el caballo de e5 en cuanto llegue.",
      ],
    },
  },
  {
    family: "Canard Opening",
    level: 2,
    idea: [
      "White rushes into a Stonewall with f4, but the e4 square is handed to Black for the rest of the game.",
      "Las blancas entran de prisa en un Stonewall con f4, pero le regalan la casilla e4 a las negras por el resto de la partida.",
    ],
    white: [
      "Use e5 as a counterweight and trade the bad c1 bishop if you can.",
      "Usa e5 como contrapeso y cambia el alfil malo de c1 si puedes.",
    ],
    black: [
      "Install a knight on e4 and place the c8 bishop outside the chain on f5.",
      "Instala un caballo en e4 y saca el alfil de c8 fuera de la cadena, a f5.",
    ],
    squares: {
      e4: [
        "White has no pawn that can chase a piece from here without g- or f-pawn trouble.",
        "Las blancas no tienen un peón que eche cómodamente a una pieza de aquí.",
      ],
      c5: [
        "A black bishop here points at the weakened g1 square.",
        "Un alfil negro aquí apunta a la debilitada casilla g1.",
      ],
    },
    breaks: [
      [
        "b",
        "c5",
        [
          "It attacks d4 before White has c3 and e3 in place.",
          "Ataca d4 antes de que las blancas tengan listos c3 y e3.",
        ],
      ],
      [
        "w",
        "g4",
        [
          "It chases a bishop on f5, at a real risk for the king.",
          "Persigue a un alfil en f5, con un riesgo real para el rey.",
        ],
      ],
    ],
    lines: [
      [
        "d4 Nf6 f4 d5 Nf3 Bf5 e3 e6",
        [
          "Black has the better bishops and an easy plan.",
          "Las negras tienen mejores alfiles y un plan sencillo.",
        ],
      ],
      [
        "d4 Nf6 f4 g6 Nf3 d5 e3",
        [
          "The fianchetto gives Black extra control of e5.",
          "El fianchetto les da a las negras más control de e5.",
        ],
      ],
    ],
    mistakes: [
      [
        "d4 Nf6 f4 e6 Nf3 c5 dxc5 Bxc5 b4",
        "Bxb4+",
        [
          "The f8 bishop came to c5 and simply takes the pawn with check. White may have hoped for a gain of time.",
          "El alfil de f8 llegó a c5 y captura el peón con jaque. Las blancas quizá esperaban ganar un tiempo.",
        ],
      ],
    ],
    plans: {
      w: [
        "Set up Bd3, c3 and Nbd2 to be able to exchange a knight on e4.",
        "Coloca Bd3, c3 y Nbd2 para poder cambiar un caballo en e4.",
      ],
      b: [
        "Trade light bishops on d3, then double on the c-file while the e4 knight dominates.",
        "Cambia los alfiles claros en d3 y luego dobla torres en la columna c mientras el caballo de e4 domina.",
      ],
    },
    needs: ["outposts", "bad-bishop"],
  },
  {
    family: "Paleface Attack",
    level: 3,
    idea: [
      "White wants the big center with e4 and accepts a clumsy g1 knight. A quick …d5 or …c5 makes that hard.",
      "Las blancas quieren el gran centro con e4 y aceptan un caballo de g1 incómodo. Un rápido …d5 o …c5 lo complica.",
    ],
    white: [
      "Achieve e4 under good conditions or switch to a Sämisch with d5 and c4.",
      "Logra e4 en buenas condiciones o pasa a un esquema Sämisch con d5 y c4.",
    ],
    black: [
      "Contest e4 immediately with …d5 and attack d4 with …c5.",
      "Disputa e4 de inmediato con …d5 y ataca d4 con …c5.",
    ],
    squares: {
      e4: [
        "The entire setup is built to put a pawn here.",
        "Todo el esquema está hecho para poner un peón aquí.",
      ],
      e3: [
        "The f3 pawn leaves this square weak for a later invasion.",
        "El peón de f3 deja débil esta casilla para una invasión posterior.",
      ],
    },
    breaks: [
      [
        "w",
        "e4",
        [
          "As a gambit it leads to Blackmar-Diemer positions.",
          "Como gambito lleva a posiciones Blackmar-Diemer.",
        ],
      ],
      [
        "b",
        "c5",
        ["It hits d4, which f3 does not help to protect.", "Golpea d4, que f3 no ayuda a proteger."],
      ],
    ],
    lines: [
      [
        "d4 Nf6 f3 d5 Nc3 e6 e4",
        [
          "A French structure appears with Black slightly better.",
          "Aparece una estructura Francesa con ligera ventaja negra.",
        ],
      ],
      [
        "d4 Nf6 f3 c5 d5 g6 e4 d6",
        [
          "White gets a Benoni where f3 is a normal move.",
          "Las blancas obtienen una Benoni en la que f3 es una jugada normal.",
        ],
      ],
    ],
    mistakes: [
      [
        "d4 Nf6 f3 e5",
        "dxe5",
        [
          "The knight must leave f6 and the pawn on f3 takes g4 and e4 away from it.",
          "El caballo debe salir de f6 y el peón de f3 le quita g4 y e4.",
        ],
      ],
      [
        "d4 Nf6 f3 d5 Nc3 c5 dxc5",
        "d4",
        [
          "The capture lets Black's d-pawn hit the c3 knight and cramp White. Playing e4 kept the balance.",
          "La captura permite que el peón d negro golpee al caballo de c3 y encierre a las blancas. Con e4 se mantenía el equilibrio.",
        ],
      ],
    ],
    plans: {
      w: [
        "Develop Be3 and Qd2, castle long and let the f3 pawn support g4.",
        "Desarrolla Be3 y Qd2, enroca largo y deja que el peón de f3 apoye g4.",
      ],
      b: [
        "Keep pieces on squares that attack d4 and e3, and castle on the side White is not storming.",
        "Mantén piezas que ataquen d4 y e3, y enroca en el lado que las blancas no asaltan.",
      ],
    },
  },
  {
    family: "Trompowsky Attack",
    level: 3,
    idea: [
      "White threatens to double Black's pawns on move three and skips most Indian theory.",
      "Las blancas amenazan con doblar los peones negros en la tercera jugada y evitan casi toda la teoría de las Indias.",
    ],
    white: [
      "Choose between Bxf6 for structure and retreating the bishop for space.",
      "Elige entre Bxf6 para dañar la estructura y retirar el alfil para ganar espacio.",
    ],
    black: [
      "Ask the bishop a question with …Ne4 or let the queen recapture after …e6.",
      "Interroga al alfil con …Ne4 o deja que la dama recapture tras …e6.",
    ],
    squares: {
      f6: [
        "Trading here with a pawn recapture gives Black two bishops and doubled pawns.",
        "Un cambio aquí con recaptura de peón da a las negras dos alfiles y peones doblados.",
      ],
      b2: [
        "The c1 bishop has left this pawn, so …Qb6 is always a theme.",
        "El alfil de c1 abandonó este peón, así que …Qb6 es siempre un tema.",
      ],
      a5: [
        "A check from here attacks the g5 bishop along the fifth rank.",
        "Un jaque desde aquí ataca al alfil de g5 a lo largo de la quinta fila.",
      ],
    },
    breaks: [
      ["w", "e4", ["It gains the full center after …e6.", "Gana todo el centro tras …e6."]],
      ["b", "c5", ["It attacks d4 and opens the way for …Qb6.", "Ataca d4 y abre paso a …Qb6."]],
    ],
    lines: [
      [
        "d4 Nf6 Bg5 Ne4 Bf4 d5 e3 c5 Bd3",
        [
          "White will remove the e4 knight and the game is even.",
          "Las blancas eliminarán el caballo de e4 y la partida está igualada.",
        ],
      ],
      [
        "d4 Nf6 Bg5 e6 e4 h6 Bxf6 Qxf6 Nf3 d6",
        [
          "White has the center and Black has the two bishops.",
          "Las blancas tienen el centro y las negras la pareja de alfiles.",
        ],
      ],
    ],
    mistakes: [
      [
        "d4 Nf6 Bg5 c6 e3",
        "Qa5+ Qd2 Qxg5",
        [
          "The check forks the king and the loose g5 bishop. White needed Nd2 or Bxf6 instead of the routine e3.",
          "El jaque ataca al rey y al alfil suelto de g5. Las blancas necesitaban Nd2 o Bxf6 en lugar de la rutinaria e3.",
        ],
      ],
    ],
    plans: {
      w: [
        "After Bxf6 with doubled pawns, close the center and play around f4 and d5 with knights.",
        "Tras Bxf6 con peones doblados, cierra el centro y juega con los caballos alrededor de f4 y d5.",
      ],
      b: [
        "With two bishops, open the game slowly by …c5 or …d5 once you have castled.",
        "Con los dos alfiles, abre el juego poco a poco con …c5 o …d5 después de enrocar.",
      ],
    },
    needs: ["double-attack", "bishop-pair"],
  },
  {
    family: "Döry Defense",
    level: 3,
    idea: [
      "Black occupies e4 with a knight before any pawn can support it, hoping to reach a Dutch or a Queen's Indian.",
      "Las negras ocupan e4 con un caballo antes de que un peón pueda apoyarlo, con la esperanza de llegar a una Holandesa o India de Dama.",
    ],
    white: [
      "Trade the e4 knight and use the time to develop.",
      "Cambia el caballo de e4 y usa ese tiempo para desarrollarte.",
    ],
    black: [
      "Support e4 with …d5 so that an exchange there gives you a space-gaining pawn.",
      "Apoya e4 con …d5 para que un cambio allí te deje un peón que gana espacio.",
    ],
    squares: {
      e4: [
        "If White takes here and Black recaptures with a pawn, the f3 knight must move.",
        "Si las blancas capturan aquí y las negras recapturan con peón, el caballo de f3 debe moverse.",
      ],
    },
    breaks: [
      ["w", "c4", ["It undermines the d5 pawn that supports e4.", "Socava el peón de d5 que apoya e4."]],
      [
        "w",
        "f3",
        [
          "It attacks an advanced pawn on e4 when the knight has left f3.",
          "Ataca un peón avanzado en e4 cuando el caballo ya salió de f3.",
        ],
      ],
    ],
    lines: [
      [
        "d4 Nf6 Nf3 Ne4 Nbd2 d5 e3",
        [
          "White challenges the knight with natural development.",
          "Las blancas desafían al caballo con desarrollo natural.",
        ],
      ],
      [
        "d4 Nf6 Nf3 Ne4 Nfd2 d5 Nxe4 dxe4",
        [
          "Black's e4 pawn gains space but will need protection.",
          "El peón negro de e4 gana espacio, pero necesitará protección.",
        ],
      ],
    ],
    mistakes: [
      [
        "d4 Nf6 Nf3 Ne4 Nfd2 f5",
        "Nxe4 fxe4",
        [
          "The recapture leaves a weak e4 pawn and an open diagonal to the black king. The support should come from …d5.",
          "La recaptura deja un peón débil en e4 y una diagonal abierta hacia el rey negro. El apoyo debía venir de …d5.",
        ],
      ],
    ],
    plans: {
      w: [
        "Attack a black pawn on e4 with Nc3, Qc2 or g3 and Bg2.",
        "Ataca un peón negro en e4 con Nc3, Qc2 o g3 y Bg2.",
      ],
      b: [
        "Develop …Bf5 and …e6 to protect e4 before White completes the attack on it.",
        "Desarrolla …Bf5 y …e6 para proteger e4 antes de que las blancas completen el ataque.",
      ],
    },
    needs: ["development-tempo"],
  },
  {
    family: "Torre Attack",
    level: 2,
    idea: [
      "White gets a simple, solid development with c3, e3, Nbd2 and Bd3, and a pin that can turn into a kingside attack.",
      "Las blancas logran un desarrollo simple y sólido con c3, e3, Nbd2 y Bd3, y una clavada que puede volverse un ataque al rey.",
    ],
    white: [
      "Finish the setup and jump to e5 with a knight.",
      "Completa el esquema y salta con un caballo a e5.",
    ],
    black: ["Challenge d4 with …c5 and test b2 with …Qb6.", "Desafía d4 con …c5 y pon a prueba b2 con …Qb6."],
    squares: {
      e5: [
        "A knight here combined with the g5 bishop pressures f7 and f6.",
        "Un caballo aquí, junto con el alfil de g5, presiona f7 y f6.",
      ],
      b2: [
        "This pawn lost its defender when the bishop left c1.",
        "Este peón perdió su defensor cuando el alfil salió de c1.",
      ],
    },
    breaks: [
      [
        "w",
        "e4",
        [
          "It is possible at once when Black has not played …d5.",
          "Es posible de inmediato si las negras no han jugado …d5.",
        ],
      ],
      [
        "b",
        "c5",
        [
          "It is Black's standard reply to the setup.",
          "Es la respuesta habitual de las negras a este esquema.",
        ],
      ],
    ],
    lines: [
      [
        "d4 Nf6 Nf3 e6 Bg5 c5 e3 Be7 Nbd2 b6",
        [
          "Black breaks the pin first and only then plays …b6.",
          "Las negras quitan primero la clavada y solo después juegan …b6.",
        ],
      ],
      [
        "d4 Nf6 Nf3 g6 Bg5 Bg7 Nbd2 d5 e3 O-O",
        [
          "Against a fianchetto the g5 bishop is less annoying.",
          "Contra un fianchetto, el alfil de g5 molesta menos.",
        ],
      ],
    ],
    mistakes: [
      [
        "d4 Nf6 Nf3 e6 Bg5 c5 e3 b6",
        "d5 exd5 Nc3",
        [
          "The pawn sacrifice works because the f6 knight is pinned and White recovers d5 with a strong knight.",
          "El sacrificio de peón funciona porque el caballo de f6 está clavado y las blancas recuperan d5 con un caballo fuerte.",
        ],
      ],
    ],
    plans: {
      w: [
        "After Ne5 and f4, bring the queen to f3 and h3 to use the d3 bishop.",
        "Tras Ne5 y f4, lleva la dama a f3 y h3 para aprovechar el alfil de d3.",
      ],
      b: [
        "Play …h6 early to learn whether the bishop stays, and exchange it if you can.",
        "Juega pronto …h6 para saber si el alfil se queda, y cámbialo si puedes.",
      ],
    },
    needs: ["pin"],
  },
  {
    family: "Yusupov-Rubinstein System",
    level: 2,
    idea: [
      "White shuts in the c1 bishop on purpose for a few moves and gets rapid castling and a firm hold on d4.",
      "Las blancas encierran a propósito el alfil de c1 por unas jugadas y obtienen un enroque rápido y un control firme de d4.",
    ],
    white: [
      "Castle by move five and choose between b3 and c4.",
      "Enroca ya en la quinta jugada y elige entre b3 y c4.",
    ],
    black: [
      "Develop the light bishop to b7 to control e4.",
      "Desarrolla el alfil claro en b7 para controlar e4.",
    ],
    squares: {
      e5: [
        "The f3 knight aims here, and the b2 bishop will back it up.",
        "El caballo de f3 apunta aquí y el alfil de b2 lo respaldará.",
      ],
      d6: [
        "A black bishop here can be hit by a fork from e5.",
        "Un alfil negro aquí puede sufrir un doble ataque desde e5.",
      ],
    },
    breaks: [
      [
        "w",
        "e4",
        [
          "It releases the c1 bishop and threatens to continue to e5.",
          "Libera al alfil de c1 y amenaza seguir a e5.",
        ],
      ],
      [
        "b",
        "c5",
        ["It gains queenside space and pressures d4.", "Gana espacio en el flanco de dama y presiona d4."],
      ],
    ],
    lines: [
      [
        "d4 Nf6 Nf3 e6 e3 c5 Bd3 d5 O-O Nc6 b3 Bd6 Bb2",
        [
          "Both bishops now point toward Black's kingside.",
          "Los dos alfiles apuntan ahora hacia el flanco de rey negro.",
        ],
      ],
      [
        "d4 Nf6 Nf3 e6 e3 b6 Bd3 Bb7 O-O Be7",
        [
          "Black holds back …d5 to keep the b7 diagonal open.",
          "Las negras se guardan …d5 para mantener abierta la diagonal de b7.",
        ],
      ],
    ],
    mistakes: [
      [
        "d4 Nf6 Nf3 e6 e3 d5 Bd3 Bd6 O-O O-O Nbd2 b6 e4 Bb7",
        "e5",
        [
          "The pawn forks d6 and f6. When White plays e4 against a bishop on d6, exchange on e4 or retreat at once.",
          "El peón ataca a la vez d6 y f6. Cuando las blancas juegan e4 contra un alfil en d6, cambia en e4 o retíralo de inmediato.",
        ],
      ],
    ],
    plans: {
      w: [
        "With b3 and Bb2 done, play Ne5 and f4. With c4 instead, prepare for an isolated or hanging pawn.",
        "Con b3 y Bb2 listos, juega Ne5 y f4. Si eliges c4, prepárate para un peón aislado o peones colgantes.",
      ],
      b: [
        "Exchange on d4 when it leaves White with a weak pawn, and place a rook on c8.",
        "Cambia en d4 cuando deje a las blancas con un peón débil y coloca una torre en c8.",
      ],
    },
    needs: ["fork"],
  },
  {
    family: "Marienbad System",
    level: 3,
    idea: [
      "Black opens the c-file before White can close the center with d5, and usually gets a Hedgehog with small pawn moves.",
      "Las negras abren la columna c antes de que las blancas cierren el centro con d5, y suelen llegar a un Erizo con pequeños avances de peón.",
    ],
    white: [
      "Use the space edge after Qxd4 without letting Black free the position.",
      "Usa la ventaja de espacio tras Qxd4 sin permitir que las negras se liberen.",
    ],
    black: [
      "Set up pawns on d6 and e6 and wait for …d5 or …b5.",
      "Coloca peones en d6 y e6 y espera el momento de …d5 o …b5.",
    ],
    squares: {
      d5: [
        "A black piece here becomes pinned along the diagonal between g2 and b7.",
        "Una pieza negra aquí queda clavada en la diagonal entre g2 y b7.",
      ],
      d6: [
        "In Hedgehog positions this is the pawn White attacks.",
        "En las posiciones de Erizo, este es el peón que atacan las blancas.",
      ],
    },
    breaks: [
      [
        "b",
        "d5",
        [
          "It dissolves White's grip if it can be played safely.",
          "Disuelve el control blanco si puede jugarse con seguridad.",
        ],
      ],
      [
        "w",
        "d5",
        [
          "As a gambit it tries to shut out the b7 bishop.",
          "Como gambito intenta dejar fuera al alfil de b7.",
        ],
      ],
    ],
    lines: [
      [
        "d4 Nf6 Nf3 b6 g3 Bb7 Bg2 c5 c4 cxd4 Qxd4 e6",
        [
          "White has space and Black has no weaknesses.",
          "Las blancas tienen espacio y las negras no tienen debilidades.",
        ],
      ],
      [
        "d4 Nf6 Nf3 b6 g3 Bb7 Bg2 c5 O-O cxd4 Nxd4 Bxg2 Kxg2",
        [
          "The bishops come off and the position is close to equal.",
          "Se cambian los alfiles y la posición está casi igualada.",
        ],
      ],
    ],
    mistakes: [
      [
        "d4 Nf6 Nf3 b6 g3 Bb7 Bg2 c5 d5 Nxd5",
        "Nh4",
        [
          "Moving the f3 knight opens the g2 bishop. The d5 knight is stuck in front of b7 and c4 will attack it.",
          "Al moverse el caballo de f3 se abre el alfil de g2. El caballo de d5 queda atascado delante de b7 y c4 lo atacará.",
        ],
      ],
    ],
    plans: {
      w: [
        "Put rooks on d1 and e1 and prevent …d5 with Nc3 and e4.",
        "Pon las torres en d1 y e1 e impide …d5 con Nc3 y e4.",
      ],
      b: [
        "Place a rook on c8, the queen on c7 and wait on the back ranks for a favorable break.",
        "Coloca una torre en c8 y la dama en c7, y espera en las últimas filas una ruptura favorable.",
      ],
    },
    structures: ["space-advantage"],
    needs: ["pin", "discovered-attack"],
  },
];
export const extendedA = briefs.map(extendedProfile);
