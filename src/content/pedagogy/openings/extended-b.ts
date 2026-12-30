import { type Brief, extendedProfile } from "./extended-a.ts";

const briefs: Brief[] = [
  {
    family: "Pseudo Queen's Indian Defense",
    level: 2,
    idea: [
      "Black plays …b6 although White has not played c4, so White can still aim for e4 with a pin on f6 or a knight on d2.",
      "Las negras juegan …b6 aunque las blancas no han jugado c4, así que estas aún pueden buscar e4 con una clavada en f6 o un caballo en d2.",
    ],
    white: [
      "Win the fight for e4 before Black completes …Bb7 and …e6.",
      "Gana la lucha por e4 antes de que las negras completen …Bb7 y …e6.",
    ],
    black: [
      "Use the missing c4 pawn to play …c5 with less fear of d5.",
      "Aprovecha que falta el peón de c4 para jugar …c5 con menos temor a d5.",
    ],
    squares: {
      e4: [
        "Bishop on b7 and knight on f6 defend it; White adds a knight on d2.",
        "El alfil de b7 y el caballo de f6 la controlan; las blancas suman un caballo en d2.",
      ],
    },
    breaks: [
      [
        "w",
        "e4",
        [
          "With the bishop on g5 it is tactically protected, since the f6 knight cannot leave freely.",
          "Con el alfil en g5 está protegida tácticamente, porque el caballo de f6 no puede irse con libertad.",
        ],
      ],
      ["b", "c5", ["It questions d4 and prepares the c-file.", "Cuestiona d4 y prepara la columna c."]],
    ],
    lines: [
      [
        "d4 Nf6 Nf3 b6 Bg5 Bb7 Nbd2 e6 e4 h6",
        [
          "Black must unpin before anything on e4 can be taken.",
          "Las negras deben quitar la clavada antes de capturar en e4.",
        ],
      ],
      [
        "d4 Nf6 Nf3 b6 e3 Bb7 Bd3 e6 O-O c5",
        ["White has a Colle against the b7 bishop.", "Las blancas tienen una Colle contra el alfil de b7."],
      ],
    ],
    mistakes: [
      [
        "d4 Nf6 Nf3 b6 Bg5 Bb7 Nbd2 e6 e4 Nxe4",
        "Bxd8",
        [
          "The move …e6 opened the line from g5 to d8. The knight takes a pawn and leaves the queen hanging.",
          "La jugada …e6 abrió la línea de g5 a d8. El caballo gana un peón y deja colgada a la dama.",
        ],
      ],
      [
        "d4 Nf6 Nf3 b6 e3 Bb7 Bd3 e6 O-O Bxf3",
        "Qxf3",
        [
          "Black gives up the bishop that was guarding e4. The queen arrives on f3 with a clear path for e4.",
          "Las negras entregan el alfil que controlaba e4. La dama llega a f3 con el camino libre para e4.",
        ],
      ],
    ],
    plans: {
      w: [
        "Choose between a quick e4 with Bg5 and a slower b3, Bb2 and Ne5.",
        "Elige entre un rápido e4 con Bg5 y un plan más lento con b3, Bb2 y Ne5.",
      ],
      b: [
        "Exchange on d4, place a rook on c8 and use …d5 or …d6 according to where White's e-pawn stands.",
        "Cambia en d4, pon una torre en c8 y usa …d5 o …d6 según dónde esté el peón e blanco.",
      ],
    },
    needs: ["pin"],
  },
  {
    family: "East Indian Defense",
    level: 2,
    idea: [
      "White delays c4, so Black does not know yet whether the game will be a King's Indian, a Grünfeld or a quiet fianchetto.",
      "Las blancas retrasan c4, y las negras aún no saben si habrá una India de Rey, una Grünfeld o un fianchetto tranquilo.",
    ],
    white: [
      "Decide between c4, g3 and a Pirc-style Nc3 with e4.",
      "Decide entre c4, g3 y un Nc3 con e4 al estilo Pirc.",
    ],
    black: [
      "Castle, then choose …d5 or …d6 according to White's setup.",
      "Enroca y luego elige …d5 o …d6 según el esquema blanco.",
    ],
    squares: {
      e5: [
        "A white pawn reaching this square hits the f6 knight unless …d6 is ready.",
        "Un peón blanco que llegue aquí golpea al caballo de f6 si no está listo …d6.",
      ],
    },
    breaks: [
      ["b", "d5", ["It stops Nc3 and e4 setups for good.", "Frena por completo los esquemas con Nc3 y e4."]],
      [
        "w",
        "c4",
        [
          "It turns the game into a main line Indian.",
          "Convierte la partida en una India de línea principal.",
        ],
      ],
    ],
    lines: [
      [
        "d4 Nf6 Nf3 g6 g3 Bg7 Bg2 O-O O-O d5",
        [
          "Both kings are safe behind matching bishops.",
          "Ambos reyes están seguros detrás de alfiles simétricos.",
        ],
      ],
      [
        "d4 Nf6 Nf3 g6 c4 Bg7 Nc3 O-O e4 d6",
        ["This is the Classical King's Indian.", "Esta es la India de Rey Clásica."],
      ],
    ],
    mistakes: [
      [
        "d4 Nf6 Nf3 g6 Nc3 Bg7 e4 O-O",
        "e5",
        [
          "White has not spent a move on c4, so this is a Pirc without …d6. The knight must retreat to e8 or land on a bad square.",
          "Las blancas no gastaron una jugada en c4: es una Pirc sin …d6. El caballo debe volver a e8 o caer en una mala casilla.",
        ],
      ],
    ],
    plans: {
      w: [
        "In the g3 line, prepare c4 or Nbd2 with e4 and keep the g2 bishop free of obstacles.",
        "En la línea con g3, prepara c4 o Nbd2 con e4 y mantén despejado al alfil de g2.",
      ],
      b: [
        "After …d5, aim for …c5. After …d6, aim for …e5.",
        "Después de …d5, busca …c5. Después de …d6, busca …e5.",
      ],
    },
    needs: ["opening-move-order"],
  },
  {
    family: "London System, with Bd3",
    level: 2,
    idea: [
      "The d3 bishop hits a pawn on g6, so its value lies in supporting e4 and not in a direct attack on h7.",
      "El alfil de d3 choca con el peón de g6, así que su valor está en apoyar e4 y no en atacar h7 directamente.",
    ],
    white: [
      "Prevent a favorable …e5 and get e4 in yourself.",
      "Evita un …e5 favorable y consigue tú mismo e4.",
    ],
    black: [
      "Prepare …e5 with …Nbd7 and …Re8 to threaten a fork on e4.",
      "Prepara …e5 con …Nbd7 y …Re8 para amenazar un doble ataque en e4.",
    ],
    squares: {
      e4: [
        "A black pawn arriving here attacks d3 and f3 together.",
        "Un peón negro que llega aquí ataca a la vez d3 y f3.",
      ],
      h2: ["After h3 the f4 bishop can drop back here.", "Tras h3, el alfil de f4 puede retirarse aquí."],
    },
    breaks: [
      [
        "b",
        "e5",
        [
          "With enough support it gains time on the f4 bishop.",
          "Con apoyo suficiente gana tiempo contra el alfil de f4.",
        ],
      ],
      [
        "w",
        "e4",
        [
          "It removes the fork motif and builds a broad center.",
          "Elimina el motivo del doble ataque y forma un centro amplio.",
        ],
      ],
    ],
    lines: [
      [
        "d4 Nf6 Nf3 g6 Bf4 Bg7 e3 d6 Bd3 O-O O-O Nbd7",
        [
          "Black is ready for …e5 and White should react to it.",
          "Las negras están listas para …e5 y las blancas deben tenerlo en cuenta.",
        ],
      ],
      [
        "d4 Nf6 Nf3 g6 Bf4 Bg7 e3 d6 Bd3 c5 c3 O-O",
        [
          "White supports d4 and the chances are level.",
          "Las blancas apoyan d4 y las chances están parejas.",
        ],
      ],
    ],
    mistakes: [
      [
        "d4 Nf6 Nf3 g6 Bf4 Bg7 e3 d6 Bd3 e5",
        "dxe5",
        [
          "Without …Nbd7 or …Re8 the push just loses a pawn, because three white units can take on e5.",
          "Sin …Nbd7 o …Re8 el avance solo pierde un peón, porque varias unidades blancas pueden capturar en e5.",
        ],
      ],
    ],
    plans: {
      w: [
        "Play Nbd2 and e4 before Black reinforces the …e5 push, then answer it by exchanging.",
        "Juega Nbd2 y e4 antes de que las negras refuercen su avance, y responde a …e5 con cambios.",
      ],
      b: [
        "After …e5 use the tempo on the f4 bishop to gain kingside space with …h6 and …g5 only if your king is safe.",
        "Tras …e5 usa el tiempo ganado contra el alfil de f4; expándete con …h6 y …g5 solo si tu rey está seguro.",
      ],
    },
    needs: ["fork"],
  },
  {
    family: "London System, with Be2",
    level: 2,
    idea: [
      "On e2 the bishop stays out of reach of a pawn fork on e4 and protects the f3 knight, so White gives up activity for safety.",
      "En e2 el alfil queda lejos de un doble ataque de peón en e4 y protege al caballo de f3: las blancas cambian actividad por seguridad.",
    ],
    white: [
      "Keep the London bishop alive with h3 and use c4 or c3 as needed.",
      "Conserva el alfil del Londres con h3 y usa c4 o c3 según haga falta.",
    ],
    black: [
      "Hunt the f4 bishop or play on the wing with …c5 and …b6.",
      "Persigue al alfil de f4 o juega en el flanco con …c5 y …b6.",
    ],
    squares: {
      h5: [
        "A black knight coming here attacks the f4 bishop, unless h3 already gives it a retreat.",
        "Un caballo negro que llega aquí ataca al alfil de f4, salvo que h3 ya le dé retirada.",
      ],
      h2: ["It is the safe home of the London bishop.", "Es el refugio seguro del alfil del Londres."],
    },
    breaks: [
      [
        "w",
        "c4",
        [
          "It gains queenside space and adds control of d5.",
          "Gana espacio en el flanco de dama y suma control sobre d5.",
        ],
      ],
      ["b", "c5", ["It attacks d4 and frees the queen.", "Ataca d4 y da salida a la dama."]],
    ],
    lines: [
      [
        "d4 Nf6 Nf3 g6 Bf4 Bg7 e3 d6 Be2 O-O h3 c5 c3",
        [
          "White has a complete London shell and equal chances.",
          "Las blancas tienen el esquema Londres completo y chances iguales.",
        ],
      ],
      [
        "d4 Nf6 Nf3 g6 Bf4 Bg7 e3 d6 Be2 O-O O-O Nbd7 h3 b6",
        [
          "Black chooses a double fianchetto and waits with …e5.",
          "Las negras eligen un doble fianchetto y dejan …e5 para después.",
        ],
      ],
    ],
    mistakes: [
      [
        "d4 Nf6 Nf3 g6 Bf4 Bg7 e3 d6 Be2 O-O O-O e5",
        "dxe5",
        [
          "White takes and stays a pawn up even after …Nh5, since the pawn on e5 can continue to d6.",
          "Las blancas capturan y quedan con un peón de más incluso tras …Nh5, porque el peón de e5 puede seguir capturando en d6.",
        ],
      ],
    ],
    plans: {
      w: [
        "Expand with a4 and c4, and place the b1 knight on c3 or d2 depending on the c-pawn.",
        "Expándete con a4 y c4, y sitúa el caballo de b1 en c3 o d2 según el peón c.",
      ],
      b: [
        "Prepare …e5 with …Qe8 or …Re8, or trade on d4 and use the c-file.",
        "Prepara …e5 con …Qe8 o …Re8, o cambia en d4 y usa la columna c.",
      ],
    },
  },
  {
    family: "Mexican Defense",
    level: 3,
    idea: [
      "Also called the Black Knights' Tango, it tempts White to push pawns at both knights until the center is hard to hold.",
      "También llamada Tango de los Caballos Negros, tienta a las blancas a perseguir ambos caballos con peones hasta que el centro cueste mantenerse.",
    ],
    white: [
      "Take the space offered but develop with each move.",
      "Acepta el espacio que te ofrecen, pero desarrolla en cada jugada.",
    ],
    black: [
      "Reroute the attacked knight to g6 and hit the center with …e6 or …e5.",
      "Lleva el caballo atacado a g6 y golpea el centro con …e6 o …e5.",
    ],
    squares: {
      e5: [
        "The knight stops here on its way to g6 and attacks c4.",
        "El caballo se detiene aquí camino a g6 y ataca c4.",
      ],
      d4: [
        "A white queen here can attack two loose knights at once.",
        "Una dama blanca aquí puede atacar dos caballos sueltos a la vez.",
      ],
    },
    breaks: [
      [
        "b",
        "e6",
        ["It challenges d5 and opens b4 for the f8 bishop.", "Desafía d5 y abre b4 para el alfil de f8."],
      ],
      ["w", "e4", ["It builds the big center after d5.", "Construye el gran centro después de d5."]],
    ],
    lines: [
      [
        "d4 Nf6 c4 Nc6 d5 Ne5 e4 e6",
        [
          "Black attacks the center before it settles.",
          "Las negras atacan el centro antes de que se asiente.",
        ],
      ],
      [
        "d4 Nf6 c4 Nc6 Nf3 e6 Nc3 Bb4",
        [
          "White declines the chase and gets a Nimzo-Indian with …Nc6.",
          "Las blancas no persiguen y obtienen una Nimzo-India con …Nc6.",
        ],
      ],
    ],
    mistakes: [
      [
        "d4 Nf6 c4 Nc6 d5 Ne5 e4 Nxe4",
        "Qd4",
        [
          "The queen attacks the knights on e4 and e5 together, and only one of them can be saved.",
          "La dama ataca a la vez los caballos de e4 y e5, y solo uno puede salvarse.",
        ],
      ],
    ],
    plans: {
      w: [
        "Support e4 and d5 with Nc3 and Be2, castle and then consider f4.",
        "Apoya e4 y d5 con Nc3 y Be2, enroca y luego considera f4.",
      ],
      b: [
        "Trade on d5, develop …Bc5 or …Bb4 and press the pawns with rooks on open files.",
        "Cambia en d5, desarrolla …Bc5 o …Bb4 y presiona los peones con torres en columnas abiertas.",
      ],
    },
    needs: ["fork"],
  },
  {
    family: "Queen's Indian Accelerated",
    level: 3,
    idea: [
      "Playing …b6 before …e6 allows White to build with Nc3 and f3 or Qc2, aiming at an e4 that normal Queen's Indians prevent.",
      "Jugar …b6 antes de …e6 permite a las blancas montar Nc3 con f3 o Qc2 y buscar el e4 que la India de Dama normal impide.",
    ],
    white: [
      "Prepare e4 before the f8 bishop can pin on b4.",
      "Prepara e4 antes de que el alfil de f8 pueda clavar desde b4.",
    ],
    black: [
      "Answer with …d5 to block e4 or return to a normal Queen's Indian.",
      "Responde con …d5 para bloquear e4 o vuelve a una India de Dama normal.",
    ],
    squares: {
      e4: [
        "Without a pin on c3, White can fight for it with a knight, a queen and a pawn.",
        "Sin clavada en c3, las blancas pueden luchar por ella con caballo, dama y peón.",
      ],
    },
    breaks: [
      [
        "b",
        "d5",
        [
          "It prevents a full white center at the last moment.",
          "Impide a último momento un centro blanco completo.",
        ],
      ],
      ["w", "e4", ["It reduces the b7 bishop to defending.", "Reduce al alfil de b7 a mirar un peón."]],
    ],
    lines: [
      [
        "d4 Nf6 c4 b6 Nc3 Bb7 Qc2 d5",
        [
          "Black stops e4 and accepts a slightly loose center.",
          "Las negras frenan e4 y aceptan un centro algo suelto.",
        ],
      ],
      [
        "d4 Nf6 c4 b6 Nf3 e6 g3 Bb7 Bg2",
        ["This is the standard Queen's Indian.", "Esta es la India de Dama habitual."],
      ],
    ],
    mistakes: [
      [
        "d4 Nf6 c4 b6 Nc3 Bb7 f3 d5 cxd5 Nxd5 e4 Nf6",
        "Be3",
        [
          "Retreating lets White keep both center pawns and develop. Exchanging on c3 first gives Black a target.",
          "Retirarse permite que las blancas mantengan los dos peones centrales y se desarrollen. Cambiar antes en c3 da un objetivo a las negras.",
        ],
      ],
    ],
    plans: {
      w: [
        "With e4 achieved, develop Be3 and Bd3 and use the d-file or push d5.",
        "Con e4 logrado, desarrolla Be3 y Bd3 y usa la columna d o avanza d5.",
      ],
      b: [
        "Attack the center with …c5 after castling, exchanging pieces to ease the lack of space.",
        "Ataca el centro con …c5 tras enrocar y cambia piezas para aliviar la falta de espacio.",
      ],
    },
    needs: ["opening-move-order"],
  },
  {
    family: "Vulture Defense",
    level: 3,
    idea: [
      "The knight leaves f6 to stop e4 physically, and later drops to d6 where it blocks its own d-pawn.",
      "El caballo sale de f6 para impedir e4 con su presencia y luego baja a d6, donde bloquea su propio peón d.",
    ],
    white: [
      "Expel the knight with f3 or Qc2 and then establish e4.",
      "Expulsa al caballo con f3 o Qc2 y después establece e4.",
    ],
    black: [
      "Use checks from a5 and pressure on c4 to disturb White's development.",
      "Usa jaques desde a5 y presión sobre c4 para estorbar el desarrollo blanco.",
    ],
    squares: {
      d6: [
        "From here the knight attacks c4 but stands in the way of Black's own d-pawn.",
        "El caballo retirado ataca c4 desde aquí, pero obstruye el peón d.",
      ],
      e4: [
        "White gets a strong pawn here once the knight has gone.",
        "Las blancas consiguen aquí un peón fuerte cuando el caballo se va.",
      ],
    },
    breaks: [
      ["w", "e4", ["It completes a dominant center.", "Completa un centro dominante."]],
      ["b", "b5", ["It attacks c4 and seeks Benko-style play.", "Ataca c4 y busca juego al estilo Benko."]],
    ],
    lines: [
      [
        "d4 Nf6 c4 c5 d5 Ne4 Nf3",
        [
          "Even simple development leaves White clearly better.",
          "Incluso un desarrollo simple deja a las blancas claramente mejor.",
        ],
      ],
    ],
    mistakes: [
      [
        "d4 Nf6 c4 c5 d5 Ne4 f3 Nd6",
        "e4",
        [
          "White takes the center with tempo to spare. Black should insert …Qa5+ to make White block awkwardly.",
          "Las blancas toman el centro sin oposición. Las negras debían intercalar …Qa5+ para obligar a una interposición incómoda.",
        ],
      ],
    ],
    plans: {
      w: [
        "Continue with Nc3, Be2 and Nf3, and prepare e5 against the d6 knight.",
        "Sigue con Nc3, Be2 y Nf3, y prepara e5 contra el caballo de d6.",
      ],
      b: [
        "Fianchetto on g7, castle and use …b5 or …f5 to break the pawn front.",
        "Haz fianchetto en g7, enroca y usa …b5 o …f5 para romper el frente de peones.",
      ],
    },
    needs: ["development-tempo"],
  },
  {
    family: "Benko Gambit",
    level: 4,
    idea: [
      "Black's compensation is lasting, not immediate. Two open files and the g7 bishop press a2 and b2 even after queens come off.",
      "La compensación negra es duradera, no inmediata. Dos columnas abiertas y el alfil de g7 presionan a2 y b2 incluso sin damas.",
    ],
    white: [
      "Neutralize the queenside pressure and use the extra pawn or the e5 break.",
      "Neutraliza la presión en el flanco de dama y usa el peón de más o la ruptura e5.",
    ],
    black: [
      "Put rooks on a8 and b8 and trade minor pieces that defend White's queenside.",
      "Coloca torres en a8 y b8 y cambia las piezas menores que defienden el flanco de dama blanco.",
    ],
    squares: {
      b2: [
        "The long diagonal and the b-file meet at this pawn.",
        "La gran diagonal y la columna b se cruzan en este peón.",
      ],
      b5: [
        "A white knight on this square blocks the b-file.",
        "Un caballo blanco en esta casilla bloquea la columna b.",
      ],
    },
    breaks: [
      ["b", "c4", ["It opens c5 and d3 for a black knight.", "Abre c5 y d3 para un caballo negro."]],
      [
        "w",
        "e5",
        ["It is White's active plan in the center.", "Es el plan activo de las blancas en el centro."],
      ],
    ],
    lines: [
      [
        "d4 Nf6 c4 c5 d5 b5 cxb5 a6 bxa6 Bxa6 Nc3 d6 e4 Bxf1 Kxf1 g6",
        [
          "White gives up castling and will walk the king to g2.",
          "Las blancas renuncian al enroque y llevarán el rey a g2.",
        ],
      ],
      [
        "d4 Nf6 c4 c5 d5 b5 cxb5 a6 bxa6 Bxa6 Nc3 d6 Nf3 g6 g3 Bg7 Bg2 O-O",
        [
          "White keeps castling and faces the long squeeze.",
          "Las blancas conservan el enroque y afrontan una presión larga.",
        ],
      ],
    ],
    mistakes: [
      [
        "d4 Nf6 c4 c5 d5 b5 cxb5 a6 Nc3 axb5 e4 b4 Nb5 Nxe4",
        "Qe2",
        [
          "The queen attacks e4 and prepares a mate on d6, because the e7 pawn would be pinned. Black needs …d6 first.",
          "La dama ataca e4 y prepara un mate en d6, porque el peón de e7 quedaría clavado. Las negras necesitan antes …d6.",
        ],
      ],
    ],
    plans: {
      w: [
        "Play a4 and Ra3 or put a knight on b5 to hold the queenside, then prepare e5.",
        "Juega a4 y Ra3 o pon un caballo en b5 para sostener el flanco de dama, y luego prepara e5.",
      ],
      b: [
        "Move a knight by d7 to b6 or e5 and aim at c4. Do not rush to regain the pawn.",
        "Lleva un caballo por d7 a b6 o e5 y apunta a c4. No te apures por recuperar el peón.",
      ],
    },
    structures: ["positional-compensation"],
    needs: ["semi-open-files", "pin"],
  },
  {
    family: "Benko Gambit Accepted",
    level: 4,
    idea: [
      "Once b5 is taken, White must decide how much to keep: take on a6 too, return the pawn with b6 or hold b5 with e3.",
      "Tras tomar en b5, las blancas deben decidir cuánto conservar: capturar también en a6, devolver el peón con b6 o sostener b5 con e3.",
    ],
    white: [
      "Pick the version that limits the a- and b-files.",
      "Elige la versión que limite las columnas a y b.",
    ],
    black: [
      "Recapture with pieces and gain time in development.",
      "Recaptura con piezas y gana tiempo en el desarrollo.",
    ],
    squares: {
      a6: [
        "A black bishop here stops White from castling after e4 without an exchange.",
        "Un alfil negro aquí impide enrocar tras e4 si no hay cambio.",
      ],
      d5: [
        "White's proud pawn needs care when the c-pawn is gone.",
        "El orgulloso peón blanco necesita cuidado cuando ya no está el peón c.",
      ],
    },
    breaks: [
      [
        "b",
        "e6",
        [
          "It attacks d5 when White has spent time on pawns.",
          "Ataca d5 cuando las blancas gastaron tiempo en peones.",
        ],
      ],
      ["w", "e4", ["It secures d5 but often allows …Bxf1.", "Asegura d5, pero suele permitir …Bxf1."]],
    ],
    lines: [
      [
        "d4 Nf6 c4 c5 d5 b5 cxb5 a6 b6 d6 Nc3 Nbd7",
        [
          "White gives the pawn back to keep the a-file closed.",
          "Las blancas devuelven el peón para mantener cerrada la columna a.",
        ],
      ],
      [
        "d4 Nf6 c4 c5 d5 b5 cxb5 a6 e3 g6 Nc3 Bg7",
        [
          "White supports b5 with a bishop and stays a pawn ahead for now.",
          "Las blancas apoyan b5 con el alfil y por ahora tienen un peón más.",
        ],
      ],
    ],
    mistakes: [
      [
        "d4 Nf6 c4 c5 d5 b5 cxb5 a6 e3 axb5 Bxb5 Qa5+ Nc3 Nxd5",
        "Qxd5",
        [
          "Black hoped to use the pin, but the queen takes on d5 and hits the a8 rook if Black captures on b5.",
          "Las negras esperaban aprovechar la clavada, pero la dama toma en d5 y ataca la torre de a8 si las negras capturan en b5.",
        ],
      ],
    ],
    plans: {
      w: [
        "In the b6 line, use a4 and a5 to fix Black's queenside and post a knight on c4.",
        "En la línea con b6, usa a4 y a5 para fijar el flanco de dama negro y sitúa un caballo en c4.",
      ],
      b: [
        "Against b6, recover the pawn on b6 with a knight or queen and then play …e6.",
        "Contra b6, recupera ese peón con un caballo o la dama y luego juega …e6.",
      ],
    },
    structures: ["positional-compensation"],
    needs: ["positional-compensation"],
  },
  {
    family: "Benko Gambit Declined",
    level: 4,
    idea: [
      "White keeps the queenside files closed so Black never gets the pressure that justifies the gambit.",
      "Las blancas mantienen cerradas las columnas del flanco de dama para que las negras no obtengan la presión que justifica el gambito.",
    ],
    white: ["Hold c4 or exchange it on your terms.", "Sostén c4 o cámbialo cuando te convenga."],
    black: [
      "Turn the b-pawn into a wedge on b4 or win control of c4.",
      "Convierte el peón b en una cuña en b4 o gana el control de c4.",
    ],
    squares: {
      c4: [
        "If Black plays …bxc4, a white knight or bishop can recapture and settle here.",
        "Si las negras juegan …bxc4, un caballo o alfil blanco puede recapturar e instalarse aquí.",
      ],
      b4: ["A pawn here takes c3 away from the b1 knight.", "Un peón aquí le quita c3 al caballo de b1."],
    },
    breaks: [
      [
        "w",
        "a4",
        ["It forces Black to resolve the queenside.", "Obliga a las negras a definir el flanco de dama."],
      ],
      [
        "b",
        "e6",
        [
          "It opens the center while White is busy on the wing.",
          "Abre el centro mientras las blancas están ocupadas en el flanco.",
        ],
      ],
    ],
    lines: [
      [
        "d4 Nf6 c4 c5 d5 b5 a4 b4 Nd2 d6",
        ["The wing is locked and White plans e4.", "El flanco queda bloqueado y las blancas planean e4."],
      ],
      [
        "d4 Nf6 c4 c5 d5 b5 Bg5 Ne4",
        [
          "Black attacks the g5 bishop and the game is unclear but level.",
          "Las negras atacan al alfil de g5 y la partida es compleja pero igualada.",
        ],
      ],
    ],
    mistakes: [
      [
        "d4 Nf6 c4 c5 d5 b5 e4",
        "Nxe4",
        [
          "White gives a central pawn for a wing pawn. The f6 knight can take because no piece defends e4 yet.",
          "Las blancas cambian un peón central por uno de flanco. El caballo de f6 puede capturar porque nada defiende e4 todavía.",
        ],
      ],
    ],
    plans: {
      w: [
        "After a4 and …b4, place knights on d2 and f3, play e4 and use the kingside space.",
        "Tras a4 y …b4, coloca caballos en d2 y f3, juega e4 y usa el espacio del flanco de rey.",
      ],
      b: [
        "Close the game with …d6 and …e5 or strike d5 with …e6 before White is castled.",
        "Cierra la partida con …d6 y …e5, o golpea d5 con …e6 antes de que las blancas enroquen.",
      ],
    },
  },
  {
    family: "Barnes Defense",
    level: 1,
    idea: [
      "The move …f6 weakens the h5-e8 diagonal and takes the g8 knight's best square, all without attacking anything.",
      "La jugada …f6 debilita la diagonal h5-e8 y le quita al caballo de g8 su mejor casilla, sin atacar nada.",
    ],
    white: [
      "Take the center and watch for a queen check on h5.",
      "Toma el centro y ten presente un jaque de dama en h5.",
    ],
    black: [
      "Get castled behind …e6 and …d5 as in a French.",
      "Enroca detrás de …e6 y …d5, como en una Francesa.",
    ],
    squares: {
      h5: [
        "A queen here gives check. If the g-pawn has moved two squares, nothing can block and it is mate.",
        "Una dama aquí da jaque. Si el peón g avanzó dos pasos, nada puede interponerse y es mate.",
      ],
      e6: ["The f-pawn no longer protects this square.", "El peón f ya no protege esta casilla."],
    },
    breaks: [
      ["b", "d5", ["It challenges e4, with f6 covering e5.", "Desafía e4 mientras f6 controla e5."]],
      [
        "w",
        "e5",
        ["It attacks f6 and tries to open the king's file.", "Ataca f6 e intenta abrir líneas hacia el rey."],
      ],
    ],
    lines: [
      [
        "e4 f6 d4 e6 Nf3 d5",
        ["A French in which …f6 came too early.", "Una Francesa en la que …f6 llegó demasiado pronto."],
      ],
    ],
    mistakes: [
      [
        "e4 f6 d4 g5",
        "Qh5#",
        [
          "The f- and g-pawns opened the diagonal and no black piece can stand between h5 and e8.",
          "Los peones f y g abrieron la diagonal y ninguna pieza negra puede interponerse entre h5 y e8.",
        ],
      ],
    ],
    plans: {
      w: [
        "Develop Bd3 and Nf3, castle and open the center while the black king has no shelter.",
        "Desarrolla Bd3 y Nf3, enroca y abre el centro mientras el rey negro no tiene refugio.",
      ],
      b: [
        "Send the g8 knight to f7 through h6, or to e7, and keep the g-pawn at home.",
        "Lleva el caballo de g8 por h6 a f7 o por e7, y deja quieto el peón g.",
      ],
    },
    needs: ["check-and-mate", "king-safety"],
  },
  {
    family: "Carr Defense",
    level: 1,
    idea: [
      "Black passes with …h6 and later transposes to a Pirc, a French or a Modern where the pawn move may prevent Bg5.",
      "Las negras pasan con …h6 y luego transponen a una Pirc, Francesa o Moderna en la que esa jugada puede evitar Bg5.",
    ],
    white: [
      "Set up d4, Nf3 and Nc3 and enjoy the extra tempo.",
      "Coloca d4, Nf3 y Nc3 y disfruta del tiempo extra.",
    ],
    black: [
      "Reach a closed setup where one lost move hurts less.",
      "Llega a un esquema cerrado, donde perder una jugada duele menos.",
    ],
    squares: {
      g5: [
        "White cannot place a piece here comfortably any more.",
        "Las blancas ya no pueden situar aquí una pieza con comodidad.",
      ],
      g6: [
        "If Black also moves the f-pawn, this square becomes a hole.",
        "Si las negras mueven además el peón f, esta casilla será un agujero.",
      ],
    },
    breaks: [
      ["b", "d5", ["Prepared by …e6 it leads to a French.", "Preparada con …e6, lleva a una Francesa."]],
      [
        "w",
        "d4",
        ["White gets the ideal center unopposed.", "Las blancas logran el centro ideal sin oposición."],
      ],
    ],
    lines: [
      [
        "e4 h6 d4 e6 Nf3 d5",
        [
          "In this French the h6 pawn has some use and White is a little better.",
          "En esta Francesa el peón de h6 sirve de algo y las blancas están algo mejor.",
        ],
      ],
      [
        "e4 h6 d4 d6 Nf3 Nf6 Nc3",
        ["A Pirc with a slow extra pawn move.", "Una Pirc con una lenta jugada de peón adicional."],
      ],
    ],
    mistakes: [
      [
        "e4 h6 d4 e5",
        "dxe5",
        [
          "The Zilbermints Gambit gives a pawn while Black has no piece developed.",
          "El Gambito Zilbermints entrega un peón cuando las negras no han desarrollado ninguna pieza.",
        ],
      ],
      [
        "e4 h6 d4 g5",
        "h4",
        [
          "White immediately breaks the g5 chain, and the kingside has nothing left to shelter a king.",
          "Las blancas rompen de inmediato la cadena de g5, y el flanco de rey ya no sirve de refugio.",
        ],
      ],
    ],
    plans: {
      w: [
        "Open the position with e5 or d5 while you are ahead by a move.",
        "Abre la posición con e5 o d5 mientras llevas una jugada de ventaja.",
      ],
      b: [
        "Consider …g6 and …Bg7, but do not follow with …f6, which would leave g6 without support.",
        "Considera …g6 y …Bg7, pero no agregues …f6, que dejaría g6 sin apoyo.",
      ],
    },
    needs: ["development-tempo"],
  },
  {
    family: "Duras Gambit",
    level: 2,
    idea: [
      "Black offers the f-pawn to deflect e4, a Latvian without any black piece ready to use the open file.",
      "Las negras ofrecen el peón f para desviar e4: es un Letón sin ninguna pieza negra lista para usar la columna.",
    ],
    white: [
      "Take the pawn and be willing to return it for development.",
      "Toma el peón y acepta devolverlo a cambio de desarrollo.",
    ],
    black: ["Play …Nf6 at once to cover h5.", "Juega …Nf6 de inmediato para cubrir h5."],
    squares: {
      h5: [
        "The check here is the first thing Black must prevent.",
        "El jaque aquí es lo primero que las negras deben evitar.",
      ],
      f5: [
        "White's extra pawn on this square blocks the c8 bishop.",
        "El peón blanco de más en esta casilla bloquea al alfil de c8.",
      ],
    },
    breaks: [
      ["w", "d4", ["It opens the c1 bishop and takes the center.", "Abre el alfil de c1 y toma el centro."]],
      ["b", "d5", ["It attacks f5 with the c8 bishop.", "Ataca f5 con el alfil de c8."]],
    ],
    lines: [
      [
        "e4 f5",
        [
          "White's simplest route to an edge is taking on f5.",
          "La vía más simple hacia la ventaja es tomar en f5.",
        ],
      ],
    ],
    tactics: [
      [
        "mating-patterns",
        "e4 f5 exf5 g5 Qh5#",
        4,
        [
          "With both the f- and g-pawns gone from their squares, the diagonal to e8 is open and nothing can block it.",
          "Los peones f y g ya no están en su lugar: la diagonal hacia e8 queda abierta y nada puede interponerse.",
        ],
      ],
    ],
    mistakes: [
      [
        "e4 f5",
        "exf5",
        [
          "The opening itself is the error. Black gives a pawn, weakens the king and gains no tempo.",
          "La propia apertura es el error. Las negras dan un peón, debilitan al rey y no ganan ningún tiempo.",
        ],
      ],
    ],
    plans: {
      w: [
        "Develop Bd3 or Be2 and Nf3, castle and open the e-file.",
        "Desarrolla Bd3 o Be2 y Nf3, enroca y abre la columna e.",
      ],
      b: [
        "Give a second pawn with …e6 or …d5 only when it brings out two pieces.",
        "Entrega un segundo peón con …e6 o …d5 solo si eso saca dos piezas.",
      ],
    },
    needs: ["check-and-mate"],
  },
  {
    family: "Fried Fox Defense",
    level: 1,
    idea: [
      "Black moves the king next to an already weakened diagonal. It works only as a joke against someone who hurries.",
      "Las negras ponen al rey junto a una diagonal ya debilitada. Solo funciona como broma contra alguien que se apura.",
    ],
    white: [
      "Develop normally. The exposed king will become a problem by itself.",
      "Desarrolla con normalidad. El rey expuesto será un problema por sí solo.",
    ],
    black: [
      "Close the c4-f7 diagonal with …e6 and …d5 as soon as you can.",
      "Cierra la diagonal c4-f7 con …e6 y …d5 en cuanto puedas.",
    ],
    squares: {
      g4: [
        "With the king on g6 a queen on this square gives mate.",
        "Con el rey en g6, una dama en esta casilla da mate.",
      ],
      c4: ["A bishop here checks a king on f7.", "Un alfil aquí da jaque a un rey en f7."],
    },
    breaks: [
      [
        "b",
        "d5",
        [
          "It blocks the bishop's diagonal and claims some center.",
          "Bloquea la diagonal del alfil y reclama parte del centro.",
        ],
      ],
    ],
    lines: [
      [
        "e4 f6 d4 e6",
        [
          "Black can still switch to a French-like setup instead of moving the king.",
          "Las negras aún pueden pasar a un esquema tipo Francesa en vez de mover el rey.",
        ],
      ],
    ],
    tactics: [
      [
        "mating-patterns",
        "e4 f6 d4 Kf7 Bc4+ Kg6 Qg4#",
        4,
        [
          "The king steps forward and the queen mates on g4. It has no escape square and nothing can be placed in between.",
          "El rey avanza y la dama da mate en g4. No tiene casilla de huida y nada puede interponerse.",
        ],
      ],
    ],
    mistakes: [
      [
        "e4 f6 d4 Kf7",
        "Nf3",
        [
          "Black loses castling for no reason. Quiet development keeps every threat for later.",
          "Las negras pierden el enroque sin motivo. El desarrollo tranquilo guarda todas las amenazas para después.",
        ],
      ],
    ],
    plans: {
      w: [
        "Castle, open the center with c4 and put rooks on d1 and e1.",
        "Enroca, abre el centro con c4 y pon torres en d1 y e1.",
      ],
      b: [
        "Continue with …e6, …d5 and …Ne7 and tuck the king on g8 after moving the rook.",
        "Sigue con …e6, …d5 y …Ne7 y guarda el rey en g8 más adelante.",
      ],
    },
    needs: ["king-safety"],
  },
  {
    family: "Goldsmith Defense",
    level: 2,
    idea: [
      "Black prevents g4 and Qh5 for no urgent reason and leaves g5 as a permanent post for White.",
      "Las negras impiden g4 y Qh5 sin necesidad y dejan g5 como puesto permanente para las blancas.",
    ],
    white: [
      "Take the center and later use g5 for a knight or bishop.",
      "Toma el centro y más tarde usa g5 para un caballo o un alfil.",
    ],
    black: [
      "Enter a French or Caro-Kann in which …h5 can support a piece on f5.",
      "Entra en una Francesa o Caro-Kann donde …h5 pueda apoyar una pieza en f5.",
    ],
    squares: {
      g5: [
        "No black h-pawn can chase a white piece from here.",
        "Ningún peón h negro puede echar de aquí a una pieza blanca.",
      ],
      f5: [
        "With g4 discouraged, a black bishop is comfortable here.",
        "Con g4 dificultado, un alfil negro está cómodo aquí.",
      ],
    },
    breaks: [
      [
        "b",
        "d5",
        [
          "It is Black's best chance to get a sound position.",
          "Es la mejor opción negra para lograr una posición sana.",
        ],
      ],
    ],
    lines: [
      [
        "e4 h5 d4 e6 Nf3 d5",
        [
          "White is better but the structure is a familiar French.",
          "Las blancas están mejor, pero la estructura es una Francesa conocida.",
        ],
      ],
      [
        "e4 h5 d4 d5 exd5 Qxd5",
        [
          "A Scandinavian in which White will gain time with Nc3.",
          "Una Escandinava en la que las blancas ganarán tiempo con Nc3.",
        ],
      ],
    ],
    mistakes: [
      [
        "e4 h5 d4 e5",
        "dxe5",
        [
          "Opening the center after a wasted move helps White, who is already a pawn up and ahead in development.",
          "Abrir el centro tras una jugada perdida ayuda a las blancas, que ya tienen un peón de más y mejor desarrollo.",
        ],
      ],
    ],
    plans: {
      w: [
        "Avoid castling short too early if Black keeps the rook on h8. Develop Bd3, Nf3 and Bg5 first.",
        "No enroques corto demasiado pronto si la torre negra sigue en h8. Desarrolla antes Bd3, Nf3 y Bg5.",
      ],
      b: [
        "Place a knight on e7 or f5 and castle long so that the h-pawn becomes useful.",
        "Sitúa un caballo en e7 o f5 y enroca largo para que el peón h sea útil.",
      ],
    },
  },
  {
    family: "Hippopotamus Defense",
    level: 2,
    idea: [
      "Black hides behind the sixth rank and hopes White overpushes, but an early …Nh6 lets the c1 bishop capture there.",
      "Las negras se esconden detrás de la sexta fila y esperan que las blancas se excedan, pero un …Nh6 temprano permite capturar allí con el alfil de c1.",
    ],
    white: [
      "Build a center of three pawns and support it before advancing.",
      "Construye un centro de tres peones y apóyalo antes de avanzar.",
    ],
    black: [
      "Complete …g6, …Bg7, …d6 and …Nf7 or …Ng8 before opening anything.",
      "Completa …g6, …Bg7, …d6 y …Nf7 o …Ng8 antes de abrir nada.",
    ],
    squares: {
      h6: [
        "When the g-pawn has not moved, Bxh6 ruins Black's kingside pawns.",
        "Si el peón g no se ha movido, Bxh6 arruina los peones del flanco de rey.",
      ],
      f7: ["The knight often comes here after …f6.", "El caballo suele venir aquí después de …f6."],
    },
    breaks: [
      ["b", "f5", ["It attacks e4 once g6 supports it.", "Ataca e4 cuando g6 la apoya."]],
      ["w", "e5", ["It restricts the g7 bishop.", "Restringe al alfil de g7."]],
    ],
    lines: [
      [
        "e4 Nh6 d4 g6 c4 Bg7",
        [
          "White gains space and Black keeps a closed position.",
          "Las blancas ganan espacio y las negras mantienen la posición cerrada.",
        ],
      ],
      [
        "e4 Nh6 d4 d6 Nf3 g6",
        [
          "White should simply develop and guard against …f5.",
          "Las blancas solo deben desarrollarse y vigilar …f5.",
        ],
      ],
    ],
    mistakes: [
      [
        "e4 Nh6 d4 f5",
        "Bxh6",
        [
          "White wins a piece, because …gxh6 allows mate with the queen on h5. The f-pawn no longer shields the king.",
          "Las blancas ganan una pieza, porque …gxh6 permite mate con la dama en h5. El peón f ya no protege al rey.",
        ],
      ],
    ],
    plans: {
      w: [
        "Place Nc3, Be3 and Qd2, trade the g7 bishop with Bh6 and open the h-file.",
        "Coloca Nc3, Be3 y Qd2, cambia el alfil de g7 con Bh6 y abre la columna h.",
      ],
      b: [
        "Wait for White to commit a pawn, then attack its base with …c5 or …f5.",
        "Espera a que las blancas comprometan un peón y ataca su base con …c5 o …f5.",
      ],
    },
    structures: ["space-advantage"],
  },
  {
    family: "King's Pawn Game",
    level: 1,
    idea: [
      "The first moves open the queen and king bishop, so the opening rewards quick development and punishes loose f7 or e5 squares.",
      "Las primeras jugadas abren la dama y el alfil de rey, así que se premia el desarrollo rápido y se castiga descuidar f7 o e5.",
    ],
    white: ["Attack e5 with a knight and castle quickly.", "Ataca e5 con un caballo y enroca rápido."],
    black: [
      "Defend e5 with …Nc6 and do not fear early queen raids.",
      "Defiende e5 con …Nc6 y no temas las salidas tempranas de la dama.",
    ],
    squares: {
      f7: [
        "Only the black king protects this pawn at the start.",
        "Al inicio solo el rey negro protege este peón.",
      ],
      e5: [
        "The most natural target for White's first attack.",
        "El objetivo más natural del primer ataque blanco.",
      ],
    },
    breaks: [
      ["w", "d4", ["It opens lines for both bishops.", "Abre líneas para ambos alfiles."]],
      [
        "b",
        "d5",
        ["When it works, it usually equalizes at once.", "Cuando funciona, suele igualar de inmediato."],
      ],
    ],
    lines: [
      [
        "e4 e5 Nf3 Nc6 Bb5 a6",
        [
          "The Ruy Lopez, the main road of the open games.",
          "La Española, el camino principal de las partidas abiertas.",
        ],
      ],
      [
        "e4 e5 Nc3 Nf6 Nf3 Nc6",
        ["The Four Knights, a very natural setup.", "Los Cuatro Caballos, un esquema muy natural."],
      ],
    ],
    mistakes: [
      [
        "e4 e5 Qh5 Nc6 Bc4 Nf6",
        "Qxf7#",
        [
          "Attacking the queen does not stop the mate. Black needs …g6 or …Qe7 to cover f7.",
          "Atacar a la dama no detiene el mate. Las negras necesitan …g6 o …Qe7 para cubrir f7.",
        ],
      ],
    ],
    plans: {
      w: [
        "Avoid moving the queen early. Castle, play Re1 and prepare c3 and d4.",
        "Evita sacar la dama pronto. Enroca, juega Re1 y prepara c3 y d4.",
      ],
      b: [
        "Gain tempi on an early queen with …Nf6 once f7 is safe.",
        "Gana tiempos contra una dama temprana con …Nf6 cuando f7 ya esté segura.",
      ],
    },
    needs: ["check-and-mate", "piece-development"],
  },
  {
    family: "Lemming Defense",
    level: 1,
    idea: [
      "Black's knight on a6 helps no central square against e4, so White gets the ideal center and easy moves.",
      "El caballo de a6 no ayuda en ninguna casilla central contra e4, así que las blancas logran el centro ideal y jugadas fáciles.",
    ],
    white: [
      "Play d4 and develop, keeping Bxa6 as an option and not as a duty.",
      "Juega d4 y desarrolla, con Bxa6 como opción y no como obligación.",
    ],
    black: [
      "Repair the knight's position with …c6 and …Nc7.",
      "Corrige la posición del caballo con …c6 y …Nc7.",
    ],
    squares: {
      c7: [
        "The knight's useful destination, from which it supports …d5.",
        "El destino útil del caballo, desde donde apoya …d5.",
      ],
    },
    breaks: [
      [
        "b",
        "d5",
        [
          "After …c6 it gives a Caro-Kann with a displaced knight.",
          "Tras …c6 da una Caro-Kann con un caballo desplazado.",
        ],
      ],
    ],
    lines: [
      [
        "e4 Na6 d4 c6 Nf3 d5",
        [
          "White is clearly better because Bxa6 is now a real option.",
          "Las blancas están claramente mejor, porque Bxa6 ya es una opción real.",
        ],
      ],
      [
        "e4 Na6 d4 d6 Nf3 g6",
        [
          "Black plays a Modern and hopes to bring the knight to c7.",
          "Las negras juegan una Moderna y esperan llevar el caballo a c7.",
        ],
      ],
    ],
    mistakes: [
      [
        "e4 Na6 d4 e5",
        "dxe5",
        [
          "From a6 the knight does not attack e5, so Black cannot win the pawn back.",
          "Desde a6 el caballo no ataca e5, así que las negras no pueden recuperar el peón.",
        ],
      ],
    ],
    plans: {
      w: [
        "Use c3 to keep the knight out of b4 and place your bishops on d3 and e3.",
        "Usa c3 para que el caballo no llegue a b4 y coloca los alfiles en d3 y e3.",
      ],
      b: [
        "Aim for …c5 so the knight can recapture on c5 with tempo.",
        "Busca …c5 para que el caballo recapture en c5 ganando tiempo.",
      ],
    },
    needs: ["piece-activity"],
  },
  {
    family: "Lion Defense",
    level: 4,
    idea: [
      "Black reaches a Philidor by way of the Pirc and may delay castling to attack with …h6 and …g5.",
      "Las negras llegan a una Philidor por la vía de la Pirc y pueden retrasar el enroque para atacar con …h6 y …g5.",
    ],
    white: ["Use the space edge and stop …b5 with a4.", "Usa la ventaja de espacio y frena …b5 con a4."],
    black: [
      "Hold e5, complete …c6 and …Qc7 and choose the wing for action.",
      "Sostén e5, completa …c6 y …Qc7 y elige en qué flanco actuar.",
    ],
    squares: {
      f7: [
        "The d7 knight blocks the c8 bishop, so sacrifices on f7 followed by a knight on e6 are in the air.",
        "El caballo de d7 tapa al alfil de c8; por eso flotan sacrificios en f7 seguidos de un caballo en e6.",
      ],
      e5: [
        "Black's whole setup exists to maintain this pawn.",
        "Todo el esquema negro existe para mantener este peón.",
      ],
    },
    breaks: [
      ["b", "b5", ["It gains space and chases the c4 bishop.", "Gana espacio y persigue al alfil de c4."]],
      [
        "w",
        "f4",
        ["The aggressive option before …e5 is played.", "La opción agresiva antes de que se juegue …e5."],
      ],
    ],
    lines: [
      [
        "e4 d6 d4 Nf6 Nc3 Nbd7 Nf3 e5 Bc4 Be7 O-O O-O",
        [
          "The main Philidor position, solid for Black and pleasant for White.",
          "La posición principal de la Philidor: sólida para las negras y agradable para las blancas.",
        ],
      ],
      [
        "e4 d6 d4 Nf6 f3 e5 d5 Be7",
        [
          "White closes the center and plays on the queenside with c4.",
          "Las blancas cierran el centro y jugarán en el flanco de dama con c4.",
        ],
      ],
    ],
    mistakes: [
      [
        "e4 d6 d4 Nf6 Nc3 Nbd7 Nf3 g6 Bc4 Bg7",
        "e5",
        [
          "The fianchetto and …Nbd7 do not mix here. The f6 knight is hit, and Bxf7+ with Ng5+ hangs over the king.",
          "El fianchetto y …Nbd7 no combinan aquí. El caballo de f6 es atacado y Bxf7+ con Ng5+ amenaza al rey.",
        ],
      ],
      [
        "e4 d6 d4 Nf6 Nc3 Nbd7 f4 c6",
        "e5",
        [
          "Black stays passive and White rolls forward. Against f4 Black must hit back with …e5 or …e6.",
          "Las negras quedan pasivas y las blancas avanzan. Contra f4 hay que reaccionar con …e5 o …e6.",
        ],
      ],
    ],
    plans: {
      w: [
        "Play a4, Re1 and h3, and wait for the right moment to exchange on e5 or push d5.",
        "Juega a4, Re1 y h3, y espera el momento de cambiar en e5 o avanzar d5.",
      ],
      b: [
        "If White castles short and plays slowly, consider …h6, …g5 and …Nf8-g6.",
        "Si las blancas enrocan corto y juegan lento, considera …h6, …g5 y …Nf8 con idea de …Ng6.",
      ],
    },
    needs: ["center-control"],
  },
  {
    family: "Nimzowitsch Defense",
    level: 3,
    idea: [
      "Black attacks d4 in advance and invites White to choose between a big center and a transposition to open games with Nf3.",
      "Las negras atacan d4 por adelantado e invitan a elegir entre un gran centro y una transposición a partidas abiertas con Nf3.",
    ],
    white: [
      "Take the center with d4 or offer 1...e5 positions with Nf3.",
      "Toma el centro con d4 u ofrece posiciones de partida abierta con Nf3.",
    ],
    black: [
      "Challenge with …d5 and develop the c8 bishop before …e6.",
      "Desafía con …d5 y desarrolla el alfil de c8 antes de …e6.",
    ],
    squares: {
      d4: [
        "The c6 knight and a queen on d5 can both attack this pawn.",
        "El caballo de c6 y una dama en d5 pueden atacar juntos este peón.",
      ],
      f5: [
        "The c8 bishop belongs here after White closes the center.",
        "El alfil de c8 pertenece aquí cuando las blancas cierran el centro.",
      ],
    },
    breaks: [
      ["b", "d5", ["It attacks e4 with the queen behind it.", "Ataca e4 con la dama detrás."]],
      ["b", "f6", ["It undermines e5 in the advance structure.", "Socava e5 en la estructura de avance."]],
    ],
    lines: [
      [
        "e4 Nc6 d4 d5 e5 Bf5 c3 e6",
        [
          "A Caro-Kann Advance in which …c5 must wait for the knight to move.",
          "Una Caro-Kann del Avance en la que …c5 debe esperar a que se mueva el caballo.",
        ],
      ],
      [
        "e4 Nc6 Nf3 d6 d4 Nf6 Nc3 Bg4",
        ["Black pins the defender of d4.", "Las negras clavan al defensor de d4."],
      ],
    ],
    mistakes: [
      [
        "e4 Nc6 d4 d5 exd5 Qxd5 Nc3",
        "Qxd4",
        [
          "The usual tempo move fails because d4 is loose. White should protect it first with Nf3.",
          "La habitual jugada de tiempo falla porque d4 está suelto. Las blancas deben protegerlo antes con Nf3.",
        ],
      ],
    ],
    plans: {
      w: [
        "In the closed center develop Bd3 to trade the f5 bishop and prepare c4.",
        "Con el centro cerrado, desarrolla Bd3 para cambiar el alfil de f5 y prepara c4.",
      ],
      b: [
        "Reroute the c6 knight by e7 so that …c5 becomes possible.",
        "Reubica el caballo de c6 por e7 para que …c5 sea posible.",
      ],
    },
    structures: ["pawn-chains"],
  },
  {
    family: "Owen Defense",
    level: 3,
    idea: [
      "Black attacks e4 from b7 and must resist the temptation of …f5, because the king has no cover yet.",
      "Las negras atacan e4 desde b7 y deben resistir la tentación de …f5, porque el rey aún no tiene protección.",
    ],
    white: [
      "Guard e4 with Bd3 and build a full center with c3.",
      "Protege e4 con Bd3 y forma un centro completo con c3.",
    ],
    black: [
      "Play …e6 and …c5 for a French-like fight against d4.",
      "Juega …e6 y …c5 para una lucha tipo Francesa contra d4.",
    ],
    squares: {
      g6: [
        "This square collapses if Black plays …f5 and White checks on h5.",
        "Esta casilla se derrumba si las negras juegan …f5 y las blancas dan jaque en h5.",
      ],
      d4: ["The real target of Black's counterplay.", "El verdadero objetivo del contrajuego negro."],
    },
    breaks: [
      ["b", "c5", ["It attacks d4 after …e6.", "Ataca d4 después de …e6."]],
      ["w", "d5", ["It can shut the b7 bishop out of play.", "Puede dejar fuera de juego al alfil de b7."]],
    ],
    lines: [
      [
        "e4 b6 d4 Bb7 Bd3 e6 Nf3 c5 c3",
        [
          "White has a strong center and a small but clear plus.",
          "Las blancas tienen un centro fuerte y una ventaja pequeña pero clara.",
        ],
      ],
      [
        "e4 b6 d4 e6 Nf3 Bb7 Nc3 Bb4",
        [
          "Black adds a pin to increase the pressure on e4.",
          "Las negras agregan una clavada para aumentar la presión sobre e4.",
        ],
      ],
    ],
    tactics: [
      [
        "mating-patterns",
        "e4 b6 d4 Bb7 Bd3 f5 exf5 Bxg2 Qh5+ g6 fxg6 Nf6 gxh7+ Nxh5 Bg6#",
        6,
        [
          "A classic mate, known since Greco. The knight takes the queen and the d3 bishop mates on g6.",
          "Un mate clásico, conocido desde Greco. El caballo captura la dama y el alfil de d3 da mate en g6.",
        ],
      ],
    ],
    mistakes: [
      [
        "e4 b6 d4 Bb7 Bd3 f5",
        "exf5",
        [
          "Black may win the h1 rook with …Bxg2, but Qh5+ arrives first and the attack is worth more.",
          "Las negras pueden ganar la torre de h1 con …Bxg2, pero Qh5+ llega antes y el ataque vale más.",
        ],
      ],
      [
        "e4 b6 d4 Ba6",
        "Bxa6",
        [
          "Trading this way pulls the b8 knight to the rim and leaves the light squares weak.",
          "Cambiar así lleva el caballo de b8 al borde y deja débiles las casillas claras.",
        ],
      ],
    ],
    plans: {
      w: [
        "Castle, support d4 and play Re1 and Nbd2 before any advance.",
        "Enroca, apoya d4 y juega Re1 y Nbd2 antes de cualquier avance.",
      ],
      b: [
        "Exchange light bishops through …Ba6 only once you have played …e6 and are developed.",
        "Cambia los alfiles claros con …Ba6 solo cuando ya hayas jugado …e6 y estés desarrollado.",
      ],
    },
    needs: ["king-safety", "check-and-mate"],
  },
  {
    family: "St. George Defense",
    level: 3,
    idea: [
      "Black takes queenside space with …a6 and …b5 and fianchettoes, giving White the center and a head start.",
      "Las negras toman espacio en el flanco de dama con …a6 y …b5 y hacen fianchetto, a cambio del centro y del desarrollo blanco.",
    ],
    white: [
      "Protect e4 with Bd3, castle and undermine b5 with a4.",
      "Protege e4 con Bd3, enroca y socava b5 con a4.",
    ],
    black: ["Attack d4 with …c5 supported by the b-pawn.", "Ataca d4 con …c5 apoyado por el peón b."],
    squares: {
      b5: [
        "White's a4 push asks this pawn a direct question.",
        "El avance a4 le hace una pregunta directa a este peón.",
      ],
      e4: [
        "The b7 bishop keeps White's pieces tied to this pawn.",
        "El alfil de b7 mantiene a las piezas blancas atadas a este peón.",
      ],
    },
    breaks: [
      ["w", "a4", ["It provokes …b4 and opens c4 for a knight.", "Provoca …b4 y abre c4 para un caballo."]],
      [
        "b",
        "c5",
        [
          "It is the freeing move that justifies the wing pawns.",
          "Es la jugada liberadora que justifica los peones del flanco.",
        ],
      ],
    ],
    lines: [
      [
        "e4 a6 d4 b5 Nf3 Bb7 Bd3 e6 O-O c5 c3",
        [
          "White keeps a strong center and is better, but Black has a plan.",
          "Las blancas mantienen un centro fuerte y están mejor, pero las negras tienen un plan.",
        ],
      ],
      [
        "e4 a6 d4 e6 Nf3 d5",
        [
          "Black can also return to a French with …a6.",
          "Las negras también pueden volver a una Francesa con …a6.",
        ],
      ],
    ],
    mistakes: [
      [
        "e4 a6 d4 b5 Nf3 Bb7 Bd3 e6 O-O d5",
        "exd5",
        [
          "The exchange opens the e-file toward an uncastled king, while …a6 and …b5 did nothing for development.",
          "El cambio abre la columna e hacia un rey sin enrocar, y …a6 y …b5 no ayudaron al desarrollo.",
        ],
      ],
      [
        "e4 a6 d4 e5",
        "dxe5",
        [
          "A gambit with …a6 thrown in gives White a full pawn and an easy setup.",
          "Un gambito con …a6 incluido da a las blancas un peón entero y un esquema fácil.",
        ],
      ],
    ],
    plans: {
      w: [
        "Play Re1, Nbd2 and a4, then push e5 when Black's knight lands on f6.",
        "Juega Re1, Nbd2 y a4, y avanza e5 cuando el caballo negro llegue a f6.",
      ],
      b: [
        "Trade on d4, develop …Nf6 and …Be7 and use the c-file.",
        "Cambia en d4, desarrolla …Nf6 y …Be7 y usa la columna c.",
      ],
    },
  },
  {
    family: "Ware Defense",
    level: 1,
    idea: [
      "Black moves the a-pawn and weakens b5, which White's pieces can use for the rest of the game.",
      "Las negras mueven el peón a y debilitan b5, casilla que las piezas blancas podrán usar toda la partida.",
    ],
    white: [
      "Occupy d4 and develop. Later a knight or bishop can settle on b5.",
      "Ocupa d4 y desarrolla. Más tarde un caballo o alfil podrá instalarse en b5.",
    ],
    black: [
      "Transpose to a French or Pirc and use a5 against b4.",
      "Pasa a una Francesa o Pirc y usa a5 contra b4.",
    ],
    squares: {
      b5: [
        "Without a pawn on a6, Black must spend …c6 to control this square.",
        "Sin un peón en a6, las negras deben gastar …c6 para controlar esta casilla.",
      ],
      b4: [
        "The a5 pawn makes this square available for a black piece.",
        "El peón de a5 vuelve disponible esta casilla para una pieza negra.",
      ],
    },
    breaks: [
      [
        "b",
        "d5",
        [
          "It gives a French where …a5 slows down White's queenside.",
          "Da una Francesa en la que …a5 frena el flanco de dama blanco.",
        ],
      ],
    ],
    lines: [
      [
        "e4 a5 d4 e6 Nf3 d5",
        [
          "White has a comfortable French with an extra useful tempo.",
          "Las blancas tienen una Francesa cómoda con un tiempo útil de más.",
        ],
      ],
      [
        "e4 a5 d4 d6 Nf3 Nf6 Nc3",
        ["In this Pirc Bb5+ becomes more annoying.", "En esta Pirc, Bb5+ resulta más molesto."],
      ],
    ],
    mistakes: [
      [
        "e4 a5 d4 Ra6",
        "Bxa6",
        [
          "The e4 push opened the f1 bishop's diagonal, so the rook is captured at once.",
          "El avance e4 abrió la diagonal del alfil de f1, y la torre es capturada de inmediato.",
        ],
      ],
    ],
    plans: {
      w: [
        "Use a4 to secure b5 before placing a piece there.",
        "Usa a4 para asegurar b5 antes de situar una pieza allí.",
      ],
      b: [
        "Exchange the light bishop through …b6 and …Ba6 in French structures.",
        "Cambia el alfil claro con …b6 y …Ba6 en estructuras de Francesa.",
      ],
    },
    needs: ["piece-safety"],
  },
  {
    family: "Alekhine Defense",
    level: 3,
    idea: [
      "Black lets the knight be chased so that White's pawns advance beyond their support and become targets.",
      "Las negras dejan que persigan a su caballo para que los peones blancos avancen más allá de su apoyo y se conviertan en objetivos.",
    ],
    white: [
      "Keep a modest space edge without advancing more pawns than you can defend.",
      "Mantén una ventaja modesta de espacio sin avanzar más peones de los que puedas defender.",
    ],
    black: ["Attack e5 and d4 with …d6, …Bg4 and …Nc6.", "Ataca e5 y d4 con …d6, …Bg4 y …Nc6."],
    squares: {
      e5: ["The advanced pawn is Black's first target.", "El peón avanzado es el primer objetivo negro."],
      d5: [
        "The knight stands well here until White spends c4 to chase it.",
        "El caballo está bien aquí hasta que las blancas gasten c4 para echarlo.",
      ],
    },
    breaks: [
      [
        "b",
        "d6",
        ["It attacks the head of White's pawn chain.", "Ataca la cabeza de la cadena de peones blanca."],
      ],
      [
        "b",
        "c5",
        [
          "It strikes d4 after White has overextended.",
          "Golpea d4 cuando las blancas se han extendido demasiado.",
        ],
      ],
    ],
    lines: [
      [
        "e4 Nf6 e5 Nd5 d4 d6 Nf3 Bg4 Be2 e6 O-O Be7",
        [
          "The Modern line. White has more space and Black has no weakness.",
          "La línea Moderna. Las blancas tienen más espacio y las negras no tienen debilidades.",
        ],
      ],
      [
        "e4 Nf6 e5 Nd5 d4 d6 c4 Nb6 exd6 cxd6 Nc3 g6",
        [
          "The Exchange line gives Black a compact center and a g7 bishop.",
          "La variante del Cambio da a las negras un centro compacto y un alfil en g7.",
        ],
      ],
    ],
    mistakes: [
      [
        "e4 Nf6 e5 Ne4",
        "d4",
        [
          "On e4 the knight has no support and few exits. White can harass it with f3 or Bd3.",
          "En e4 el caballo no tiene apoyo y casi no tiene salidas. Las blancas pueden acosarlo con f3 o Bd3.",
        ],
      ],
    ],
    plans: {
      w: [
        "Castle, play h3 to question the g4 bishop and exchange on d6 when e5 needs too much care.",
        "Enroca, juega h3 para interrogar al alfil de g4 y cambia en d6 cuando e5 exija demasiado cuidado.",
      ],
      b: [
        "Trade on f3 to remove a defender of d4 and e5, then pile up on those pawns.",
        "Cambia en f3 para eliminar un defensor de d4 y e5, y acumula piezas contra esos peones.",
      ],
    },
    structures: ["pawn-chains", "space-advantage"],
    needs: ["center-control"],
  },
  {
    family: "Czech Defense",
    level: 3,
    idea: [
      "Known as the Czech Pirc, it frees the queen to a5 and can answer f4 with a well-timed …e5.",
      "Conocida como Pirc Checa, libera la dama hacia a5 y puede responder a f4 con un …e5 oportuno.",
    ],
    white: ["Support e4 with Bd3 before pushing any further.", "Apoya e4 con Bd3 antes de seguir avanzando."],
    black: ["Pin the c3 knight from a5 to win e4.", "Clava el caballo de c3 desde a5 para ganar e4."],
    squares: {
      e4: [
        "Its main defender on c3 is pinned once the queen reaches a5.",
        "Su principal defensor, el caballo de c3, queda clavado cuando la dama llega a a5.",
      ],
      a5: [
        "From here the queen looks at the white king along the diagonal.",
        "Desde aquí la dama mira al rey blanco por la diagonal.",
      ],
    },
    breaks: [
      ["b", "e5", ["It challenges d4 and f4 together.", "Desafía a la vez d4 y f4."]],
      [
        "w",
        "e5",
        [
          "It is strong whenever the f6 knight lacks a good retreat.",
          "Es fuerte cuando el caballo de f6 no tiene buena retirada.",
        ],
      ],
    ],
    lines: [
      [
        "e4 d6 d4 Nf6 Nc3 c6 f4 Qa5 Bd3 e5 Nf3",
        [
          "A sharp main line in which White holds an edge.",
          "Una línea principal aguda en la que las blancas conservan ventaja.",
        ],
      ],
      [
        "e4 d6 d4 Nf6 Nc3 c6 Nf3 Bg4 h3 Bh5",
        [
          "The quiet approach gives White easy development.",
          "El enfoque tranquilo da a las blancas un desarrollo fácil.",
        ],
      ],
    ],
    mistakes: [
      [
        "e4 d6 d4 Nf6 Nc3 c6 f4 Qa5 Nf3",
        "Nxe4",
        [
          "The c3 knight is pinned by the queen on a5, so it cannot recapture on e4.",
          "El caballo de c3 está clavado por la dama de a5, así que no puede recapturar en e4.",
        ],
      ],
      [
        "e4 d6 d4 Nf6 Nc3 c6 f4 Nbd7",
        "e5",
        [
          "The knight on d7 takes away the best retreat of its partner on f6.",
          "El caballo de d7 le quita la mejor retirada a su compañero de f6.",
        ],
      ],
    ],
    plans: {
      w: [
        "Castle short, play Qe1 to break the pin and head for h4.",
        "Enroca corto, juega Qe1 para salir de la clavada y dirigirte a h4.",
      ],
      b: [
        "After …e5 trade on d4 and develop …Be7 or …g6, keeping the queen active.",
        "Tras …e5 cambia en d4 y desarrolla …Be7 o …g6 con la dama activa.",
      ],
    },
    needs: ["pin"],
  },
  {
    family: "Bongcloud Attack",
    level: 1,
    idea: [
      "White blocks the queen and king bishop and gives up castling. It is an internet joke, and calm development refutes it.",
      "Las blancas bloquean la dama y el alfil de rey y renuncian al enroque. Es una broma de internet, y el desarrollo tranquilo la refuta.",
    ],
    white: [
      "Reach safety by walking the king back or to a protected corner.",
      "Busca seguridad devolviendo el rey o llevándolo a una esquina protegida.",
    ],
    black: [
      "Develop and open the center. Do not chase a quick mate.",
      "Desarrolla y abre el centro. No persigas un mate rápido.",
    ],
    squares: {
      e2: [
        "The king here blocks both the f1 bishop and the queen.",
        "El rey aquí bloquea al alfil de f1 y a la dama.",
      ],
      c5: [
        "A black bishop on this square watches f2 and keeps lines open.",
        "Un alfil negro en esta casilla vigila f2 y mantiene líneas abiertas.",
      ],
    },
    breaks: [
      [
        "b",
        "d5",
        ["It opens the center against the exposed king.", "Abre el centro contra el rey expuesto."],
      ],
    ],
    lines: [
      [
        "e4 e5 Ke2 Nf6 Nc3",
        [
          "White defends e4 but still cannot develop the f1 bishop.",
          "Las blancas defienden e4, pero aún no pueden sacar el alfil de f1.",
        ],
      ],
      [
        "e4 e5 Ke2 Nc6 Nf3 Nf6 d3",
        [
          "White will need several moves to unravel.",
          "Las blancas necesitarán varias jugadas para desenredarse.",
        ],
      ],
    ],
    mistakes: [
      [
        "e4 e5 Ke2",
        "Nf6",
        [
          "White loses castling and blocks two pieces with one move. Black gets a clear edge just by developing.",
          "Las blancas pierden el enroque y bloquean dos piezas con una sola jugada. Las negras logran clara ventaja con solo desarrollarse.",
        ],
      ],
    ],
    plans: {
      w: [
        "Play d3, step back with Ke1 and develop normally, accepting that you cannot castle.",
        "Juega d3, vuelve con Ke1 y desarrolla con normalidad, aceptando que no podrás enrocar.",
      ],
      b: [
        "Castle, put a rook on e8 and push …d5 to open the e-file.",
        "Enroca, sitúa una torre en e8 y avanza …d5 para abrir la columna e.",
      ],
    },
    needs: ["king-safety", "castling"],
  },
  {
    family: "Center Game",
    level: 2,
    idea: [
      "White opens the center at once, loses a tempo with the queen and usually castles long for an attack.",
      "Las blancas abren el centro de inmediato, pierden un tiempo con la dama y suelen enrocar largo para atacar.",
    ],
    white: [
      "Castle long and start a kingside pawn storm.",
      "Enroca largo e inicia un avance de peones en el flanco de rey.",
    ],
    black: [
      "Use the extra tempo to castle and press e4 with …Bb4 and …Re8.",
      "Usa el tiempo extra para enrocar y presiona e4 con …Bb4 y …Re8.",
    ],
    squares: {
      e3: [
        "The usual retreat of the queen, although it blocks the c1 bishop.",
        "La retirada habitual de la dama, aunque tapa al alfil de c1.",
      ],
      e4: [
        "Black's rook, bishop and knight all aim at this pawn.",
        "La torre, el alfil y el caballo negros apuntan a este peón.",
      ],
    },
    breaks: [
      [
        "b",
        "d5",
        [
          "It opens the center while White's queen is exposed.",
          "Abre el centro con la dama blanca expuesta.",
        ],
      ],
      ["w", "f4", ["It supports e5 after long castling.", "Apoya e5 tras el enroque largo."]],
    ],
    lines: [
      [
        "e4 e5 d4 exd4 Qxd4 Nc6 Qe3 Nf6 Nc3 Bb4 Bd2 O-O O-O-O Re8",
        [
          "Opposite-side castling. Black's pieces are a little quicker.",
          "Enroques opuestos. Las piezas negras son un poco más rápidas.",
        ],
      ],
      [
        "e4 e5 d4 exd4 Nf3 Bb4+ c3 dxc3 bxc3 Ba5",
        [
          "White turns the opening into a gambit with fast development.",
          "Las blancas convierten la apertura en un gambito con desarrollo rápido.",
        ],
      ],
    ],
    mistakes: [
      [
        "e4 e5 d4 exd4 Qxd4 Nc6 Qe3 Nf6 e5",
        "Ng4",
        [
          "The knight jumps forward with an attack on the queen and on e5. White needed development, not another pawn move.",
          "El caballo salta con ataque a la dama y a e5. Las blancas necesitaban desarrollo, no otra jugada de peón.",
        ],
      ],
      [
        "e4 e5 d4 exd4 Qxd4 Nc6 Qc3",
        "Bb4",
        [
          "The queen is pinned to the king. If she takes the bishop, the c6 knight recaptures.",
          "La dama queda clavada al rey. Si captura el alfil, el caballo de c6 recaptura.",
        ],
      ],
    ],
    plans: {
      w: [
        "Follow with f3 or Bc4, then g4 and h4 against the castled king.",
        "Sigue con f3 o Bc4, y luego g4 y h4 contra el rey enrocado.",
      ],
      b: [
        "Break with …d5 even as a sacrifice if it opens files toward c1.",
        "Rompe con …d5, incluso como sacrificio, si abre columnas hacia c1.",
      ],
    },
    needs: ["pin", "development-tempo"],
  },
  {
    family: "King's Pawn Opening",
    level: 2,
    idea: [
      "White meets …e5 with a rare second move, a queen's fianchetto or an early queen, so basic principles guide both sides.",
      "Las blancas responden a …e5 con una segunda jugada rara, un fianchetto de dama o una dama temprana, y ambos bandos se guían por principios básicos.",
    ],
    white: ["Press e5 from b2 and keep the queen at home.", "Presiona e5 desde b2 y deja la dama en casa."],
    black: [
      "Defend e5 by developing and gain time on an early queen.",
      "Defiende e5 desarrollando y gana tiempo contra una dama temprana.",
    ],
    squares: {
      e5: [
        "A bishop on b2 attacks it from the first moves.",
        "Un alfil en b2 la ataca desde las primeras jugadas.",
      ],
      f5: [
        "A white queen here is far from help and can be trapped or chased.",
        "Una dama blanca aquí está lejos de ayuda y puede ser perseguida.",
      ],
    },
    breaks: [
      ["b", "d5", ["It opens the game before b3 is useful.", "Abre el juego antes de que b3 sirva."]],
      ["w", "f4", ["It attacks e5 together with the b2 bishop.", "Ataca e5 junto con el alfil de b2."]],
    ],
    lines: [
      [
        "e4 e5 b3 Nc6 Bb2 Nf6 Nc3 Bc5",
        [
          "Black develops freely and is slightly better.",
          "Las negras se desarrollan con libertad y están algo mejor.",
        ],
      ],
      [
        "e4 e5 b3 d5 exd5 Qxd5 Nc3",
        [
          "White gains a tempo on the queen and keeps the balance.",
          "Las blancas ganan un tiempo sobre la dama y mantienen el equilibrio.",
        ],
      ],
    ],
    mistakes: [
      [
        "e4 e5 Qg4 Nf6 Qf5",
        "Nc6",
        [
          "The queen has moved twice and will be hit again by …g6 or …d5. Black simply develops.",
          "La dama se ha movido dos veces y volverá a ser atacada por …g6 o …d5. Las negras simplemente se desarrollan.",
        ],
      ],
    ],
    plans: {
      w: [
        "With b3 in place, develop Bb5 or Be2 and castle on either side.",
        "Con b3 jugado, desarrolla Bb5 o Be2 y enroca en cualquiera de los lados.",
      ],
      b: [
        "Castle short and place a rook on e8 to make e5 immune.",
        "Enroca corto y coloca una torre en e8 para asegurar e5.",
      ],
    },
    needs: ["piece-development"],
  },
  {
    family: "Portuguese Opening",
    level: 2,
    idea: [
      "White plays the Lopez bishop move without a knight to pin, so …c6 gains a tempo that a Ruy Lopez would not allow.",
      "Las blancas sacan el alfil de la Española sin un caballo que clavar, y …c6 gana un tiempo que en la Española no existe.",
    ],
    white: [
      "Use the free f-pawn, since the knight has not blocked it.",
      "Aprovecha que el peón f está libre, porque el caballo no lo tapa.",
    ],
    black: ["Hit the bishop with …c6 and prepare …d5.", "Golpea al alfil con …c6 y prepara …d5."],
    squares: {
      c6: ["A pawn here chases the bishop and supports …d5.", "Un peón aquí persigue al alfil y apoya …d5."],
      a4: [
        "The bishop usually retreats here to keep watching the diagonal.",
        "El alfil suele retirarse aquí para seguir mirando la diagonal.",
      ],
    },
    breaks: [
      ["b", "d5", ["It equalizes comfortably after …c6.", "Iguala con comodidad tras …c6."]],
      [
        "w",
        "f4",
        ["It gives the opening some independent point.", "Le da a la apertura cierta personalidad propia."],
      ],
    ],
    lines: [
      [
        "e4 e5 Bb5 c6 Ba4 Nf6 Nc3 Bc5",
        ["Black has developed quickly and stands well.", "Las negras se desarrollaron rápido y están bien."],
      ],
      [
        "e4 e5 Bb5 Nf6 d3 c6 Ba4",
        [
          "White protects e4 and keeps a slow position.",
          "Las blancas protegen e4 y mantienen una posición lenta.",
        ],
      ],
    ],
    mistakes: [
      [
        "e4 e5 Bb5 Bc5 b4",
        "Bxb4",
        [
          "The Miguel Gambit gives a pawn like an Evans but without a knight on f3 or a bishop on c4.",
          "El Gambito Miguel da un peón como el Evans, pero sin caballo en f3 ni alfil en c4.",
        ],
      ],
      [
        "e4 e5 Bb5 c6 Bxc6",
        "Nxc6",
        [
          "The c6 pawn is guarded by a knight and two pawns. White gives a bishop for a single pawn.",
          "El peón de c6 está defendido por un caballo y dos peones. Las blancas dan un alfil por un solo peón.",
        ],
      ],
    ],
    plans: {
      w: ["Play Ne2, castle and prepare f4 or d4.", "Juega Ne2, enroca y prepara f4 o d4."],
      b: [
        "Castle and push …d5, gaining time against pieces on c3 and a4 with …b5 if needed.",
        "Enroca y avanza …d5, y gana tiempo con …b5 contra el alfil de a4 si hace falta.",
      ],
    },
  },
  {
    family: "Center Game Accepted",
    level: 2,
    idea: [
      "After …exd4 White can recapture with the queen, gambit with c3 or play Nf3 and reach a Scotch.",
      "Tras …exd4 las blancas pueden recapturar con la dama, ofrecer un gambito con c3 o jugar Nf3 y llegar a una Escocesa.",
    ],
    white: [
      "Recover d4 with a knight if you want a sound game.",
      "Recupera d4 con un caballo si quieres un juego sano.",
    ],
    black: [
      "Develop with tempo when the white queen appears on d4.",
      "Desarrolla con ganancia de tiempo cuando la dama blanca aparezca en d4.",
    ],
    squares: {
      d4: [
        "Any white piece landing here can be challenged by …Nc6 or …Bc5.",
        "Cualquier pieza blanca que llegue aquí puede ser desafiada por …Nc6 o …Bc5.",
      ],
    },
    breaks: [
      [
        "w",
        "c3",
        [
          "It offers a pawn to open the c-file and the b1 knight.",
          "Ofrece un peón para activar el caballo de b1.",
        ],
      ],
      ["b", "d5", ["It breaks White's remaining center pawn.", "Rompe el último peón central blanco."]],
    ],
    lines: [
      [
        "e4 e5 d4 exd4 Nf3 Nc6 Nxd4 Nf6",
        ["The game has become a Scotch.", "La partida se convirtió en una Escocesa."],
      ],
      [
        "e4 e5 d4 exd4 Qxd4 Nc6 Qa4 Nf6",
        ["The queen steps aside to a4, where she is safe.", "La dama se aparta a a4, donde está segura."],
      ],
    ],
    mistakes: [
      [
        "e4 e5 d4 exd4 Qxd4 Qf6",
        "Qe3",
        [
          "Black copies White's early queen and blocks the g8 knight. White keeps the queens on and develops with threats against f6.",
          "Las negras imitan la dama temprana y bloquean al caballo de g8. Las blancas mantienen las damas y se desarrollan con amenazas.",
        ],
      ],
    ],
    plans: {
      w: [
        "In the queen lines develop Nc3, Bd2 and castle long without delay.",
        "En las líneas con dama desarrolla Nc3, Bd2 y enroca largo sin demora.",
      ],
      b: [
        "Castle short and pressure e4, since it no longer has a pawn neighbor on d4.",
        "Enroca corto y presiona e4, que ya no tiene un peón compañero en d4.",
      ],
    },
  },
  {
    family: "Danish Gambit",
    level: 3,
    idea: [
      "White offers up to two pawns to open lines for both bishops, and Black can accept or strike back with …d5.",
      "Las blancas ofrecen hasta dos peones para abrir líneas a ambos alfiles, y las negras pueden aceptar o contragolpear con …d5.",
    ],
    white: [
      "Get a big lead in development and aim at f7.",
      "Logra una gran ventaja de desarrollo y apunta a f7.",
    ],
    black: [
      "Return material at the right time to finish development.",
      "Devuelve material en el momento justo para completar el desarrollo.",
    ],
    squares: {
      f7: ["The c4 bishop's natural target.", "El objetivo natural del alfil de c4."],
      d5: [
        "Black's equalizing pawn push arrives here.",
        "El avance de peón igualador de las negras llega aquí.",
      ],
    },
    breaks: [
      [
        "b",
        "d5",
        [
          "It closes the c4 bishop's diagonal and frees Black.",
          "Cierra la diagonal del alfil de c4 y libera a las negras.",
        ],
      ],
      [
        "w",
        "e5",
        [
          "It drives a knight from f6 before Black castles.",
          "Expulsa al caballo de f6 antes del enroque negro.",
        ],
      ],
    ],
    lines: [
      [
        "e4 e5 d4 exd4 c3 d5 exd5 Qxd5 cxd4",
        [
          "White gets an isolated pawn and active pieces.",
          "Las blancas obtienen un peón aislado y piezas activas.",
        ],
      ],
      [
        "e4 e5 d4 exd4 c3 dxc3 Nxc3 Nc6 Nf3",
        [
          "The Göring version gives one pawn for good development.",
          "La versión Göring entrega un peón por buen desarrollo.",
        ],
      ],
    ],
    mistakes: [
      [
        "e4 e5 d4 exd4 c3 Bc5",
        "cxd4",
        [
          "White takes the center for free and hits the bishop. Black had to capture on c3 or play …d5.",
          "Las blancas toman el centro gratis y atacan al alfil. Las negras debían capturar en c3 o jugar …d5.",
        ],
      ],
    ],
    plans: {
      w: [
        "Castle quickly and put rooks on d1 and e1 before Black's king escapes.",
        "Enroca rápido y coloca torres en d1 y e1 antes de que el rey negro escape.",
      ],
      b: [
        "Blockade a pawn on d4 with a knight on d5 if the center simplifies.",
        "Bloquea un peón en d4 con un caballo en d5 si el centro se simplifica.",
      ],
    },
    structures: ["isolated-pawns"],
    needs: ["initiative"],
  },
  {
    family: "Danish Gambit Accepted",
    level: 4,
    idea: [
      "White's bishops on b2 and c4 rake the kingside for two pawns, and the Schlechter reply …d5 steers to an equal ending.",
      "Los alfiles blancos en b2 y c4 barren el flanco de rey a cambio de dos peones, y la respuesta Schlechter …d5 conduce a un final igualado.",
    ],
    white: [
      "Keep the initiative and avoid early queen trades.",
      "Mantén la iniciativa y evita cambios tempranos de damas.",
    ],
    black: [
      "Give back both pawns with …d5 or develop carefully with one extra.",
      "Devuelve los dos peones con …d5 o desarrolla con cuidado con uno de más.",
    ],
    squares: {
      g7: [
        "The b2 bishop attacks this pawn when the c3 square is clear.",
        "El alfil de b2 ataca este peón cuando la gran diagonal está libre.",
      ],
      g2: [
        "A queen that captures here gets lost far from home.",
        "Una dama que captura aquí se pierde lejos de casa.",
      ],
    },
    breaks: [
      [
        "b",
        "d5",
        ["It ends the attack at the price of two pawns.", "Acaba con el ataque al precio de dos peones."],
      ],
    ],
    lines: [
      [
        "e4 e5 d4 exd4 c3 dxc3 Bc4 cxb2 Bxb2 d5 Bxd5 Nf6 Bxf7+ Kxf7 Qxd8 Bb4+ Qd2 Bxd2+ Nxd2",
        [
          "After the forced trades material is level and so is the ending.",
          "Tras los cambios forzados, el material y el final están igualados.",
        ],
      ],
      [
        "e4 e5 d4 exd4 c3 dxc3 Nxc3 Bb4 Bc4 d6",
        [
          "White gives only one pawn and castles soon.",
          "Las blancas entregan solo un peón y enrocan pronto.",
        ],
      ],
    ],
    mistakes: [
      [
        "e4 e5 d4 exd4 c3 dxc3 Bc4 cxb2 Bxb2 Qg5 Nf3 Qxg2",
        "Rg1",
        [
          "The queen went pawn hunting with no other piece developed. The rook gains time on her and White's pieces reach the king first.",
          "La dama salió a cazar peones sin ninguna otra pieza desarrollada. La torre gana tiempo contra ella y las piezas blancas llegan antes al rey.",
        ],
      ],
    ],
    plans: {
      w: [
        "Bring the queen to b3, attack f7 and castle long if the g-file opens.",
        "Lleva la dama a b3, ataca f7 y enroca largo si se abre la columna g.",
      ],
      b: [
        "In the equal ending use the queenside majority of three pawns against one.",
        "En el final igualado usa la mayoría de tres peones contra uno en el flanco de dama.",
      ],
    },
    structures: ["pawn-majorities"],
    needs: ["initiative", "tactical-sacrifice"],
  },
  {
    family: "Danish Gambit Declined",
    level: 3,
    idea: [
      "The Sörensen reply …d5 opens the c8 bishop, avoids the gambit's attack and saddles White with an isolated d-pawn.",
      "La respuesta Sörensen …d5 abre el alfil de c8, evita el ataque del gambito y deja a las blancas con un peón d aislado.",
    ],
    white: [
      "Use the open lines around the isolated pawn.",
      "Usa las líneas abiertas alrededor del peón aislado.",
    ],
    black: ["Pin pieces and blockade d4 and d5.", "Clava piezas y bloquea d4 y d5."],
    squares: {
      d4: [
        "White's isolated pawn stands here and needs piece protection.",
        "Aquí está el peón aislado blanco, que necesita protección de piezas.",
      ],
      c4: [
        "A black queen here offers a trade that favors the side against the isolated pawn.",
        "Una dama negra aquí ofrece un cambio favorable a quien juega contra el peón aislado.",
      ],
    },
    breaks: [
      [
        "w",
        "d5",
        [
          "The isolated pawn's advance frees White's game.",
          "El avance del peón aislado libera el juego blanco.",
        ],
      ],
    ],
    lines: [
      [
        "e4 e5 d4 exd4 c3 d5 exd5 Qxd5 cxd4 Nc6 Nf3 Bg4 Be2 Bb4+ Nc3",
        [
          "Black has easy development and equal chances.",
          "Las negras tienen desarrollo fácil y chances iguales.",
        ],
      ],
      [
        "e4 e5 d4 exd4 c3 d5 exd5 Nf6 Nf3",
        [
          "Black delays the recapture to avoid exposing the queen.",
          "Las negras demoran la recaptura para no exponer la dama.",
        ],
      ],
    ],
    mistakes: [
      [
        "e4 e5 d4 exd4 c3 d5 cxd4",
        "dxe4",
        [
          "White loses a central pawn for nothing. Taking on d5 first keeps the material even.",
          "Las blancas pierden un peón central a cambio de nada. Capturar antes en d5 mantiene el material.",
        ],
      ],
    ],
    plans: {
      w: [
        "Castle, play h3 and Be3, and look for d5 to open the position.",
        "Enroca, juega h3 y Be3, y busca d5 para abrir la posición.",
      ],
      b: [
        "Exchange minor pieces and place rooks on d8 and e8 against the d4 pawn.",
        "Cambia piezas menores y sitúa torres en d8 y e8 contra el peón de d4.",
      ],
    },
    structures: ["isolated-pawns"],
    needs: ["isolated-pawns"],
  },
  {
    family: "Bishop's Opening",
    level: 2,
    idea: [
      "White aims at f7 before developing the knight, which avoids the Petrov and keeps f4 possible.",
      "Las blancas apuntan a f7 antes de sacar el caballo, lo que evita la Petrov y mantiene posible f4.",
    ],
    white: [
      "Hold e4 with d3 and reach a calm Italian.",
      "Sostén e4 con d3 y llega a una Italiana tranquila.",
    ],
    black: ["Attack e4 with …Nf6 and prepare …c6 and …d5.", "Ataca e4 con …Nf6 y prepara …c6 y …d5."],
    squares: {
      f7: [
        "The bishop and a queen on h5 or f3 can threaten mate here.",
        "El alfil y una dama en h5 o f3 pueden amenazar mate aquí.",
      ],
      e5: [
        "A queen on h5 also attacks this pawn, so blocking with …g6 can fail.",
        "Una dama en h5 también ataca este peón, así que cubrirse con …g6 puede fallar.",
      ],
    },
    breaks: [
      ["b", "d5", ["It gains a tempo on the c4 bishop.", "Gana un tiempo contra el alfil de c4."]],
      [
        "w",
        "f4",
        [
          "It leads toward King's Gambit play once d3 is in.",
          "Lleva a un juego tipo Gambito de Rey una vez jugado d3.",
        ],
      ],
    ],
    lines: [
      [
        "e4 e5 Bc4 Nf6 d3 c6 Nf3 d5 Bb3 Bd6",
        [
          "Black takes the center and White will attack it.",
          "Las negras toman el centro y las blancas lo atacarán.",
        ],
      ],
      [
        "e4 e5 Bc4 Nf6 d3 Nc6 Nf3 Bc5",
        ["The game is now a quiet Italian.", "La partida es ahora una Italiana tranquila."],
      ],
    ],
    mistakes: [
      [
        "e4 e5 Bc4 Bc5 Qh5 g6",
        "Qxe5+",
        [
          "Black stops the mate but forgets e5. The queen checks and then takes the h8 rook. The right defense is …Qe7.",
          "Las negras evitan el mate pero olvidan e5. La dama da jaque y luego toma la torre de h8. La defensa correcta es …Qe7.",
        ],
      ],
      [
        "e4 e5 Bc4 Nc6 Qh5 g6 Qf3 Nd4",
        "Qxf7#",
        [
          "The second mate threat came from f3. Black attacked the queen instead of blocking with …Nf6.",
          "La segunda amenaza de mate venía desde f3. Las negras atacaron a la dama en vez de cubrirse con …Nf6.",
        ],
      ],
    ],
    plans: {
      w: [
        "Castle, play Re1 and Nbd2, and keep the bishop on b3 out of reach.",
        "Enroca, juega Re1 y Nbd2, y conserva el alfil en b3 a salvo.",
      ],
      b: [
        "Support the center with a rook on e8 and avoid exchanging on e4 too early.",
        "Apoya el centro con una torre en e8 y evita cambiar en e4 demasiado pronto.",
      ],
    },
    needs: ["check-and-mate", "double-attack"],
  },
  {
    family: "Vienna Gambit, with Max Lange Defense",
    level: 4,
    idea: [
      "With a knight on c6 Black can safely take on f4, unlike after 2...Nf6, and White gets King's Gambit play with Nc3 included.",
      "Con un caballo en c6 las negras pueden tomar en f4 con seguridad, algo que no ocurre tras 2...Nf6, y las blancas juegan un Gambito de Rey con Nc3 incluido.",
    ],
    white: [
      "Recover f4 or use the open f-file for an attack.",
      "Recupera f4 o usa la columna f abierta para atacar.",
    ],
    black: [
      "Hold the f4 pawn with …g5 and return it when needed.",
      "Sostén el peón de f4 con …g5 y devuélvelo cuando haga falta.",
    ],
    squares: {
      h4: [
        "A queen check here is the reason White plays Nf3 at once.",
        "Un jaque de dama aquí es la razón por la que las blancas juegan Nf3 enseguida.",
      ],
      f4: [
        "Whoever controls this pawn controls the opening.",
        "Quien controla este peón controla la apertura.",
      ],
    },
    breaks: [
      ["w", "d4", ["It opens the c1 bishop toward f4.", "Abre el alfil de c1 hacia f4."]],
      ["w", "h4", ["It attacks g5 before Black adds …h6.", "Ataca g5 antes de que las negras agreguen …h6."]],
    ],
    lines: [
      [
        "e4 e5 Nc3 Nc6 f4 exf4 Nf3 g5 d4 g4",
        [
          "White will sacrifice or retreat the knight, with sharp play.",
          "Las blancas sacrificarán o retirarán el caballo, con juego agudo.",
        ],
      ],
      [
        "e4 e5 Nc3 Nc6 f4 exf4 Nf3 d6 d4",
        [
          "Black plays safely and White regains the center.",
          "Las negras juegan seguro y las blancas recuperan el centro.",
        ],
      ],
    ],
    mistakes: [
      [
        "e4 e5 Nc3 Nc6 f4 exf4 Nf3 g5 h4 f6",
        "Nxg5",
        [
          "Protecting g5 with the f-pawn opens the h5-e8 diagonal. If Black takes the knight, Qh5+ is decisive.",
          "Defender g5 con el peón f abre la diagonal h5-e8. Si las negras capturan el caballo, Qh5+ es demoledor.",
        ],
      ],
      [
        "e4 e5 Nc3 Nc6 f4 exf4 Bc4",
        "Qh4+",
        [
          "White allows the check and must move the king to f1, losing the right to castle.",
          "Las blancas permiten el jaque y deben llevar el rey a f1, con lo que pierden el enroque.",
        ],
      ],
    ],
    plans: {
      w: [
        "Prefer quick development and castling to winning f4 back at any price.",
        "Prefiere el desarrollo rápido y el enroque a recuperar f4 a cualquier precio.",
      ],
      b: [
        "Play …d6 and …Bg7, keep the extra pawn chain and castle long if the kingside opens.",
        "Juega …d6 y …Bg7, mantén la cadena de peones y enroca largo si se abre el flanco de rey.",
      ],
    },
    needs: ["tactical-sacrifice", "king-safety"],
  },
  {
    family: "Elephant Gambit",
    level: 3,
    idea: [
      "Black copies the central strike too soon. White wins a pawn, while Black gets open lines and some traps.",
      "Las negras golpean en el centro demasiado pronto. Las blancas ganan un peón y las negras obtienen líneas abiertas y algunas trampas.",
    ],
    white: ["Take on d5 and develop, aware of …e4.", "Captura en d5 y desarrolla, atento a …e4."],
    black: [
      "Develop fast with …Bd6 and …Nf6 instead of recapturing with the queen.",
      "Desarrolla rápido con …Bd6 y …Nf6 en vez de recapturar con la dama.",
    ],
    squares: {
      e4: [
        "Black's pawn advance here hits the f3 knight.",
        "El avance del peón negro hasta aquí golpea al caballo de f3.",
      ],
      d5: [
        "White's extra pawn cramps Black but is hard to keep forever.",
        "El peón extra blanco molesta a las negras, pero cuesta conservarlo para siempre.",
      ],
    },
    breaks: [
      ["w", "d4", ["It meets …e5-e4 with a strong center.", "Responde al avance a e4 con un centro fuerte."]],
      ["b", "c6", ["It offers another pawn for development.", "Ofrece otro peón a cambio de desarrollo."]],
    ],
    lines: [
      [
        "e4 e5 Nf3 d5 exd5 Bd6 d4 e4 Ne5 Nf6",
        [
          "White is clearly better with an extra pawn and an active knight.",
          "Las blancas están claramente mejor, con un peón de más y un caballo activo.",
        ],
      ],
      [
        "e4 e5 Nf3 d5 exd5 Bd6 Nc3 Nf6",
        [
          "A simpler path that also keeps an advantage.",
          "Un camino más simple que también conserva ventaja.",
        ],
      ],
    ],
    mistakes: [
      [
        "e4 e5 Nf3 d5 exd5 e4 Nd4",
        "Qxd5",
        [
          "The queen regains the pawn with an attack on the d4 knight. White should pin the e4 pawn with Qe2.",
          "La dama recupera el peón y ataca al caballo de d4. Las blancas debían clavar el peón de e4 con Qe2.",
        ],
      ],
      [
        "e4 e5 Nf3 d5 exd5 Bg4",
        "Nc3",
        [
          "Black has pinned the knight but remains a pawn down with nothing threatened.",
          "Las negras clavaron el caballo, pero siguen con un peón menos y sin amenazas.",
        ],
      ],
    ],
    plans: {
      w: [
        "Castle, use the e-file and trade pieces so the extra pawn counts.",
        "Enroca, usa la columna e y cambia piezas para que pese el peón de más.",
      ],
      b: [
        "Castle early and place a rook on e8. The initiative is your only compensation.",
        "Enroca pronto y coloca una torre en e8. La iniciativa es tu única compensación.",
      ],
    },
    needs: ["development-tempo"],
  },
  {
    family: "Gunderam Defense",
    level: 1,
    idea: [
      "Black guards e5 with the queen and buries the f8 bishop, so White gains time with Nc3 and Nd5.",
      "Las negras defienden e5 con la dama y encierran al alfil de f8, y las blancas ganan tiempo con Nc3 y Nd5.",
    ],
    white: ["Develop with threats against the e7 queen.", "Desarrolla con amenazas contra la dama de e7."],
    black: ["Play …c6 to keep a knight out of d5.", "Juega …c6 para que ningún caballo llegue a d5."],
    squares: {
      d5: ["A knight here attacks both the queen and c7.", "Un caballo aquí ataca a la vez la dama y c7."],
      g7: [
        "With e7 occupied, the f8 bishop must look for this square.",
        "Con e7 ocupada, el alfil de f8 debe buscar esta casilla.",
      ],
    },
    breaks: [
      [
        "w",
        "d4",
        [
          "It opens the center while Black's king is stuck.",
          "Abre el centro mientras el rey negro está atascado.",
        ],
      ],
      ["b", "d5", ["After …c6 it is Black's freeing idea.", "Tras …c6 es la idea liberadora negra."]],
    ],
    lines: [
      [
        "e4 e5 Nf3 Qe7 Nc3 c6 d4 d6",
        [
          "White is well ahead in space and development.",
          "Las blancas llevan clara ventaja en espacio y desarrollo.",
        ],
      ],
      [
        "e4 e5 Nf3 Qe7 Bc4 Nf6 d3 h6",
        [
          "Black is slow but has no immediate weakness.",
          "Las negras van lentas, pero no tienen debilidades inmediatas.",
        ],
      ],
    ],
    mistakes: [
      [
        "e4 e5 Nf3 Qe7 Nc3 Nc6",
        "Nd5",
        [
          "The queen must go back to d8 to protect c7, which returns two tempi to White.",
          "La dama debe volver a d8 para proteger c7, lo que regala dos tiempos a las blancas.",
        ],
      ],
    ],
    plans: {
      w: [
        "Castle and play a4 or Be3, keeping Black from finding a home for the king.",
        "Enroca y juega a4 o Be3, impidiendo que el rey negro encuentre refugio.",
      ],
      b: [
        "Fianchetto with …g6 and …Bg7, castle and then move the queen off the e-file.",
        "Haz fianchetto con …g6 y …Bg7, enroca y luego saca la dama de la columna e.",
      ],
    },
    needs: ["development-tempo"],
  },
  {
    family: "King's Knight Opening",
    level: 1,
    idea: [
      "The knight attacks e5 on move two, so Black's reply decides the whole opening.",
      "El caballo ataca e5 en la segunda jugada, y la respuesta negra decide toda la apertura.",
    ],
    white: [
      "Keep asking questions: bishop to b5 or c4, or d4.",
      "Sigue haciendo preguntas: alfil a b5 o c4, o el avance d4.",
    ],
    black: ["Defend e5 with a piece or counterattack e4.", "Defiende e5 con una pieza o contraataca en e4."],
    squares: {
      e5: ["The c6 knight is its healthiest defender.", "El caballo de c6 es su defensor más sano."],
      h5: [
        "If Black weakens f7 and g6, the queen lands here with check.",
        "Si las negras debilitan f7 y g6, la dama llega aquí con jaque.",
      ],
    },
    breaks: [
      ["w", "d4", ["It opens the center and leads to the Scotch.", "Abre el centro y lleva a la Escocesa."]],
    ],
    lines: [
      [
        "e4 e5 Nf3 Nc6 Bc4 Bc5",
        ["The Italian Game, natural for both sides.", "La Italiana, natural para ambos bandos."],
      ],
      [
        "e4 e5 Nf3 Nc6 g3 Nf6 Nc3 Bc5",
        [
          "The Konstantinopolsky avoids theory with a calm fianchetto.",
          "La Konstantinopolsky evita la teoría con un fianchetto tranquilo.",
        ],
      ],
    ],
    mistakes: [
      [
        "e4 e5 Nf3 f6",
        "Nxe5",
        [
          "This is the Damiano. If Black takes the knight, Qh5+ starts a winning attack, and …Qe7 only recovers part of the damage.",
          "Es la Damiano. Si las negras capturan el caballo, Qh5+ inicia un ataque muy fuerte, y …Qe7 solo repara parte del daño.",
        ],
      ],
    ],
    plans: {
      w: [
        "Open the center with d4, or play Bc4 or Bb5 first. In every case, castle early and use the pressure on e5.",
        "Abre el centro con d4, o juega antes Bc4 o Bb5. En todos los casos, enroca pronto y aprovecha la presión sobre e5.",
      ],
      b: [
        "Defend e5 with …Nc6 or …d6, or attack e4 with …Nf6. Then develop the bishops and castle.",
        "Defiende e5 con …Nc6 o …d6, o ataca e4 con …Nf6. Después saca los alfiles y enroca.",
      ],
    },
    needs: ["piece-development"],
  },
  {
    family: "Latvian Gambit",
    level: 4,
    idea: [
      "Black plays a King's Gambit a move down. White is objectively much better but must know where the knight goes.",
      "Las negras juegan un Gambito de Rey con un tiempo menos. Las blancas están objetivamente mucho mejor, pero deben saber adónde va el caballo.",
    ],
    white: [
      "Take on e5 and return the knight to c4 when attacked.",
      "Captura en e5 y lleva el caballo a c4 cuando lo ataquen.",
    ],
    black: [
      "Create quick play along the f-file and against g2.",
      "Crea juego rápido por la columna f y contra g2.",
    ],
    squares: {
      h5: [
        "The queen check here is the critical test of …f5.",
        "El jaque de dama aquí es la prueba crítica de …f5.",
      ],
      c4: [
        "The best square for the knight that captured on e5.",
        "La mejor casilla para el caballo que capturó en e5.",
      ],
    },
    breaks: [
      ["w", "d3", ["It dissolves Black's e4 pawn.", "Disuelve el peón negro de e4."]],
      [
        "w",
        "d4",
        ["It gives the knight on e5 support and opens c1.", "Apoya al caballo de e5 y abre el alfil de c1."],
      ],
    ],
    lines: [
      [
        "e4 e5 Nf3 f5 Bc4",
        [
          "White develops and allows complications instead of taking on e5.",
          "Las blancas se desarrollan y permiten complicaciones en vez de tomar en e5.",
        ],
      ],
      [
        "e4 e5 Nf3 f5 d4 fxe4 Nxe5 Nf6",
        [
          "This path is calmer and gives Black decent chances.",
          "Este camino es más tranquilo y da chances razonables a las negras.",
        ],
      ],
    ],
    tactics: [
      [
        "double-attack",
        "e4 e5 Nf3 f5 Nxe5 fxe4 Qh5+ g6 Nxg6",
        6,
        [
          "The knight takes on g6 because the h-pawn is pinned to the h8 rook by the queen on h5.",
          "El caballo captura en g6 porque, si el peón h recaptura, la dama de h5 toma la torre de h8.",
        ],
      ],
    ],
    mistakes: [
      [
        "e4 e5 Nf3 f5",
        "Nxe5",
        [
          "Black weakens the king and gives e5. The usual …Qf6 regains activity but not equality.",
          "Las negras debilitan al rey y entregan e5. La habitual …Qf6 da actividad, pero no igualdad.",
        ],
      ],
    ],
    plans: {
      w: [
        "With the knight on c4 play Nc3 and d3, open the center and use your lead in development.",
        "Con el caballo en c4 juega Nc3 y d3, abre el centro y usa tu ventaja de desarrollo.",
      ],
      b: [
        "Castle long if possible and keep queens on, since endings favor White's structure.",
        "Enroca largo si puedes y conserva las damas, porque los finales favorecen a las blancas.",
      ],
    },
    needs: ["king-safety", "double-attack"],
  },
  {
    family: "Latvian Gambit Accepted",
    level: 4,
    idea: [
      "White can accept with exf5, which lets Black gain time with …e4, or with Nxe5, which is stronger.",
      "Las blancas pueden aceptar con exf5, que permite ganar tiempo con …e4, o con Nxe5, que es más fuerte.",
    ],
    white: [
      "Prefer Nxe5 and play against the exposed e4 pawn and queen.",
      "Prefiere Nxe5 y juega contra el peón de e4 y la dama expuesta.",
    ],
    black: [
      "Use the queen on f6 to recover the pawn and develop quickly.",
      "Usa la dama en f6 para recuperar el peón y desarrolla rápido.",
    ],
    squares: {
      e4: [
        "Black's pawn here is strong only while White has not played d3.",
        "El peón negro aquí es fuerte solo mientras las blancas no jueguen d3.",
      ],
      d4: [
        "If the e5 knight retreats to f3, this pawn falls to the f6 queen.",
        "Si el caballo de e5 se retira a f3, este peón cae ante la dama de f6.",
      ],
    },
    breaks: [
      [
        "w",
        "d3",
        ["It attacks e4 and opens the e-file toward the king.", "Ataca e4 y abre la columna e hacia el rey."],
      ],
      [
        "b",
        "d5",
        ["It builds a center against the slow exf5 line.", "Forma un centro contra la lenta línea con exf5."],
      ],
    ],
    lines: [
      [
        "e4 e5 Nf3 f5 exf5 e4 Ne5 Nf6 d4",
        [
          "White supports the e5 knight and stays slightly better.",
          "Las blancas apoyan el caballo de e5 y siguen algo mejor.",
        ],
      ],
      [
        "e4 e5 Nf3 f5 exf5 e4 Qe2 Qe7 Nd4 Nc6",
        [
          "Black challenges the knight and reaches equality.",
          "Las negras desafían al caballo y alcanzan la igualdad.",
        ],
      ],
    ],
    mistakes: [
      [
        "e4 e5 Nf3 f5 Nxe5 Qf6 d4 d6 Nf3",
        "fxe4",
        [
          "The knight is hit again and d4 becomes weak. On c4 it would be safe and control e5 and d6.",
          "El caballo vuelve a ser atacado y d4 queda débil. En c4 estaría a salvo y controlaría e5 y d6.",
        ],
      ],
    ],
    plans: {
      w: [
        "In the main line play Nc3, Be3 and Qd2, castle long and attack the queen on g6.",
        "En la línea principal juega Nc3, Be3 y Qd2, enroca largo y ataca a la dama negra.",
      ],
      b: [
        "Protect e4 with …Qg6 and …Nf6 and castle as fast as possible.",
        "Protege e4 con …Qg6 y …Nf6 y enroca lo antes posible.",
      ],
    },
    needs: ["development-tempo"],
  },
  {
    family: "Philidor Defense",
    level: 2,
    idea: [
      "Black protects e5 with a pawn at the cost of the f8 bishop's activity, so patience is part of the opening.",
      "Las negras protegen e5 con un peón a costa de la actividad del alfil de f8; la paciencia es parte de la apertura.",
    ],
    white: [
      "Take space with d4 and keep the center flexible.",
      "Toma espacio con d4 y mantén flexible el centro.",
    ],
    black: [
      "Hold e5 with …Nd7 or release the tension and press e4.",
      "Sostén e5 con …Nd7 o libera la tensión y presiona e4.",
    ],
    squares: {
      f7: [
        "The c4 bishop and a queen on b3 attack it together with b7.",
        "El alfil de c4 y una dama en b3 la atacan, y la dama mira también b7.",
      ],
      e5: ["Black's stronghold and also White's target.", "La fortaleza negra y también el objetivo blanco."],
    },
    breaks: [
      [
        "b",
        "d5",
        [
          "In the exchange line it frees Black after …Re8.",
          "En la línea del cambio libera a las negras tras …Re8.",
        ],
      ],
      ["w", "f4", ["It gains space against a passive setup.", "Gana espacio contra un esquema pasivo."]],
    ],
    lines: [
      [
        "e4 e5 Nf3 d6 d4 Nf6 Nc3 Nbd7 Bc4 Be7 O-O O-O",
        ["The Hanham setup keeps e5 and waits.", "El esquema Hanham mantiene e5 y espera."],
      ],
      [
        "e4 e5 Nf3 d6 d4 exd4 Nxd4 Nf6 Nc3 Be7",
        ["Black gives up the center to play against e4.", "Las negras ceden el centro para jugar contra e4."],
      ],
    ],
    tactics: [
      [
        "double-attack",
        "e4 e5 Nf3 d6 d4 Bg4 dxe5 Bxf3 Qxf3 dxe5 Bc4 Nf6 Qb3",
        12,
        [
          "The queen attacks f7 and b7 at the same time, as in Morphy's famous Opera game.",
          "La dama ataca f7 y b7 a la vez, como en la famosa partida de la Ópera de Morphy.",
        ],
      ],
    ],
    mistakes: [
      [
        "e4 e5 Nf3 d6 d4 Bg4",
        "dxe5",
        [
          "The pin does not protect e5. Black must give up the g4 bishop to win the pawn back and loses time.",
          "La clavada no protege e5. Las negras deben entregar el alfil de g4 para recuperar el peón y pierden tiempo.",
        ],
      ],
    ],
    plans: {
      w: [
        "Play a4 to restrain …b5, then Re1 and h3 before choosing a break.",
        "Juega a4 para frenar …b5, y luego Re1 y h3 antes de elegir una ruptura.",
      ],
      b: [
        "Reorganize with …c6, …Qc7 and …Re8, and expand when White gives you time.",
        "Reorganiza con …c6, …Qc7 y …Re8, y expándete cuando las blancas te den tiempo.",
      ],
    },
    needs: ["double-attack", "center-control"],
  },
  {
    family: "Petrov's Defense",
    level: 3,
    idea: [
      "Black counterattacks e4 instead of defending e5. The symmetry is safe only if Black plays …d6 before taking.",
      "Las negras contraatacan e4 en vez de defender e5. La simetría solo es segura si juegan …d6 antes de capturar.",
    ],
    white: [
      "Use the extra tempo in a symmetrical position to pressure the e4 knight.",
      "Usa el tiempo extra en una posición simétrica para presionar al caballo de e4.",
    ],
    black: [
      "Support the e4 knight with …d5 and develop soundly.",
      "Apoya el caballo de e4 con …d5 y desarrolla con solidez.",
    ],
    squares: {
      e4: [
        "Black's knight can hold this post with a pawn on d5.",
        "El caballo negro puede mantener este puesto con un peón en d5.",
      ],
      c6: [
        "A discovered check from e5 can land a knight here and win the queen.",
        "Un jaque a la descubierta puede llevar aquí un caballo y ganar la dama.",
      ],
    },
    breaks: [
      ["w", "c4", ["It attacks d5, the support of the e4 knight.", "Ataca d5, el apoyo del caballo de e4."]],
      ["b", "c5", ["It strikes d4 in the open lines.", "Golpea d4 en las líneas abiertas."]],
    ],
    lines: [
      [
        "e4 e5 Nf3 Nf6 Nxe5 d6 Nf3 Nxe4 d4 d5 Bd3 Nc6 O-O Be7",
        [
          "The main line, solid for Black with a small white initiative.",
          "La línea principal, sólida para las negras y con leve iniciativa blanca.",
        ],
      ],
      [
        "e4 e5 Nf3 Nf6 d4 Nxe4 Bd3 d5 Nxe5 Nd7",
        [
          "The Steinitz line. Black challenges the strong e5 knight.",
          "La línea Steinitz. Las negras desafían al fuerte caballo de e5.",
        ],
      ],
    ],
    mistakes: [
      [
        "e4 e5 Nf3 Nf6 Nxe5 Nxe4 Qe2 Nf6",
        "Nc6+",
        [
          "The knight moves off the e-file with a discovered check from the queen and attacks d8. Black loses the queen.",
          "El caballo sale de la columna e con jaque a la descubierta de la dama y ataca d8. Las negras pierden la dama.",
        ],
      ],
    ],
    plans: {
      w: [
        "Play Re1 and c4 to attack the e4 knight and its base.",
        "Juega Re1 y c4 para atacar al caballo de e4 y su base.",
      ],
      b: [
        "Exchange pieces on the e-file and keep d5 firm. The ending is usually comfortable.",
        "Cambia piezas en la columna e y mantén firme d5. El final suele ser cómodo.",
      ],
    },
    needs: ["discovered-attack"],
  },
  {
    family: "Dresden Opening",
    level: 2,
    idea: [
      "White plays c4 against 1...e5 with the knight on f3 and gives Black the d4 square for good.",
      "Las blancas juegan c4 contra 1...e5 con el caballo en f3 y entregan para siempre la casilla d4 a las negras.",
    ],
    white: [
      "Control d5 and avoid the knight sacrifice on e5.",
      "Controla d5 y evita el sacrificio de caballo en e5.",
    ],
    black: [
      "Occupy d4 with a piece and place the bishop on c5.",
      "Ocupa d4 con una pieza y pon el alfil en c5.",
    ],
    squares: {
      d4: [
        "No white pawn can ever control this square after c4 and e4.",
        "Tras c4 y e4, ningún peón blanco podrá volver a controlar esta casilla.",
      ],
      d5: [
        "White's compensation is a firm hold on this square.",
        "La compensación blanca es el firme control de esta casilla.",
      ],
    },
    breaks: [
      ["w", "f4", ["It challenges e5 after g3 or d3.", "Desafía e5 tras d3."]],
      ["b", "f5", ["It attacks e4 when White has castled.", "Ataca e4 cuando las blancas han enrocado."]],
    ],
    lines: [
      [
        "e4 e5 Nf3 Nc6 c4 Bc5 Nc3 d6",
        ["The c5 bishop and c6 knight both look at d4.", "El alfil de c5 y el caballo de c6 miran a d4."],
      ],
      [
        "e4 e5 Nf3 Nc6 c4 Nf6 Nc3 Bb4 d3",
        ["White holds e4 and the game stays equal.", "Las blancas sostienen e4 y la partida sigue igualada."],
      ],
    ],
    mistakes: [
      [
        "e4 e5 Nf3 Nc6 c4 Nf6 Nxe5",
        "Nxe5",
        [
          "The Goblin gives a knight for a pawn and hopes that pawns will chase Black's knights. With …Bb4+ Black gains time.",
          "El Goblin da un caballo por un peón y espera perseguir a los caballos negros con peones. Con …Bb4+ las negras ganan tiempo.",
        ],
      ],
    ],
    plans: {
      w: [
        "Put a knight on d5 and trade the piece that lands on d4.",
        "Coloca un caballo en d5 y cambia la pieza que llegue a d4.",
      ],
      b: ["Play …Nd4 and …c6, then prepare …f5 or …b5.", "Juega …Nd4 y …c6, y luego prepara …f5 o …b5."],
    },
    structures: ["weak-squares"],
    needs: ["outposts"],
  },
  {
    family: "Irish Gambit",
    level: 1,
    idea: [
      "White sacrifices a knight for one pawn and a center that Black can break. It is unsound at any level.",
      "Las blancas sacrifican un caballo por un peón y un centro que las negras pueden romper. Es incorrecto a cualquier nivel.",
    ],
    white: [
      "Better choices on move three are Bb5, Bc4, d4 or Nc3.",
      "En la tercera jugada hay mejores opciones: Bb5, Bc4, d4 o Nc3.",
    ],
    black: [
      "Take the knight, step back calmly and develop.",
      "Captura el caballo, retrocede con calma y desarrolla.",
    ],
    squares: {
      e5: [
        "The c6 knight defends this pawn, which is why the capture fails.",
        "El caballo de c6 defiende este peón, y por eso falla la captura.",
      ],
      g6: [
        "The black knight is safe here after White plays d4.",
        "El caballo negro está a salvo aquí después de d4.",
      ],
    },
    breaks: [
      [
        "b",
        "d5",
        [
          "It breaks White's pawn center once Black has developed.",
          "Rompe el centro blanco cuando las negras ya se desarrollaron.",
        ],
      ],
      [
        "w",
        "d4",
        [
          "With the knight still on the board it leads to a healthy Scotch.",
          "Con el caballo todavía en el tablero lleva a una sana Escocesa.",
        ],
      ],
    ],
    lines: [
      [
        "e4 e5 Nf3 Nc6 d4 exd4 Nxd4",
        [
          "The Scotch opens the center without giving a piece.",
          "La Escocesa abre el centro sin entregar una pieza.",
        ],
      ],
      [
        "e4 e5 Nf3 Nc6 Nc3 Nf6",
        [
          "Developing the other knight keeps everything protected.",
          "Desarrollar el otro caballo mantiene todo protegido.",
        ],
      ],
    ],
    mistakes: [
      [
        "e4 e5 Nf3 Nc6 Nxe5",
        "Nxe5",
        [
          "White counted the attack on e5 but not its defender on c6.",
          "Las blancas contaron el ataque a e5 pero no a su defensor de c6.",
        ],
      ],
    ],
    plans: {
      w: [
        "If you did sacrifice, push d4 and f4 and keep queens on to complicate.",
        "Si ya sacrificaste, avanza d4 y f4 y conserva las damas para complicar.",
      ],
      b: [
        "Trade pieces with every chance. An extra knight decides simplified positions.",
        "Cambia piezas en cada ocasión. Un caballo de más decide las posiciones simplificadas.",
      ],
    },
    needs: ["piece-values", "piece-safety"],
  },
  {
    family: "Ponziani Opening",
    level: 3,
    idea: [
      "White supports d4 with c3 but blocks the b1 knight, which gives Black time for …Nf6 or …d5.",
      "Las blancas apoyan d4 con c3 pero le quitan c3 al caballo de b1, lo que da tiempo a las negras para …Nf6 o …d5.",
    ],
    white: ["Get the d4 and d5 pushes in with gain of time.", "Logra los avances d4 y d5 ganando tiempo."],
    black: [
      "Strike at e4 at once, because Nc3 is not available.",
      "Golpea e4 de inmediato, porque Nc3 no está disponible.",
    ],
    squares: {
      e4: [
        "Without a knight on c3 this pawn lacks its natural guard.",
        "Sin un caballo en c3, este peón no tiene su defensor natural.",
      ],
      a4: [
        "The queen goes here to pin the c6 knight and look at e4.",
        "La dama va aquí para clavar al caballo de c6 y mirar e4.",
      ],
    },
    breaks: [
      ["w", "d4", ["It is what c3 prepares.", "Es lo que prepara c3."]],
      [
        "b",
        "d5",
        [
          "It opens the center while White is behind in development.",
          "Abre el centro cuando las blancas van atrasadas en desarrollo.",
        ],
      ],
    ],
    lines: [
      [
        "e4 e5 Nf3 Nc6 c3 Nf6 d4 Nxe4 d5 Ne7 Nxe5 Ng6",
        [
          "Black exchanges or challenges the e5 knight and stays close to equal.",
          "Las negras desafían al caballo de e5 y quedan cerca de la igualdad.",
        ],
      ],
      [
        "e4 e5 Nf3 Nc6 c3 d5 Qa4 f6 Bb5 Ne7",
        [
          "Black protects c6 and e5 and is slightly better.",
          "Las negras protegen c6 y e5 y están ligeramente mejor.",
        ],
      ],
    ],
    mistakes: [
      [
        "e4 e5 Nf3 Nc6 c3 Nf6 d4 Nxe4 d5 Ne7 Nxe5 d6",
        "Bb5+",
        [
          "After …c6 and dxc6 the lines open toward a king stuck behind the e7 knight. The e5 knight should be challenged with …Ng6.",
          "Tras …c6 y dxc6 se abren líneas hacia un rey atascado detrás del caballo de e7. Había que desafiar al caballo de e5 con …Ng6.",
        ],
      ],
    ],
    plans: {
      w: [
        "Trade on g6 or play Qd4 to gain time on the e4 knight.",
        "Cambia en g6 o juega Qd4 para ganar tiempo contra el caballo de e4.",
      ],
      b: [
        "Castle quickly after …Ng6 and …Be7 and attack d5 with …c6.",
        "Enroca rápido tras …Ng6 y …Be7 y ataca d5 con …c6.",
      ],
    },
    needs: ["pin"],
  },
  {
    family: "Three Knights Opening",
    level: 2,
    idea: [
      "Black avoids the symmetrical Four Knights by choosing …Bb4, …g6 or another setup on move three.",
      "Las negras evitan los simétricos Cuatro Caballos eligiendo …Bb4, …g6 u otro esquema en la tercera jugada.",
    ],
    white: ["Open the center with d4 or jump to d5.", "Abre el centro con d4 o salta a d5."],
    black: [
      "Keep e5 protected while you choose your bishop's route.",
      "Mantén protegido e5 mientras eliges la ruta de tu alfil.",
    ],
    squares: {
      d5: [
        "The c3 knight jumps here to hit a bishop on b4 or a knight on f6.",
        "El caballo de c3 salta aquí para atacar un alfil en b4 o un caballo en f6.",
      ],
      d4: [
        "White opens the game at this square against the fianchetto.",
        "Las blancas abren el juego en esta casilla contra el fianchetto.",
      ],
    },
    breaks: [
      [
        "w",
        "d4",
        [
          "It is most effective when Black's f6 knight is missing.",
          "Es más eficaz cuando falta el caballo negro de f6.",
        ],
      ],
    ],
    lines: [
      [
        "e4 e5 Nf3 Nc6 Nc3 g6 d4 exd4 Nxd4 Bg7 Be3 Nf6",
        [
          "White has more space and may castle long.",
          "Las blancas tienen más espacio y pueden enrocar largo.",
        ],
      ],
      [
        "e4 e5 Nf3 Nc6 Nc3 Bb4 Nd5 Nf6 Nxb4 Nxb4",
        ["White has gained the bishop pair.", "Las blancas han ganado la pareja de alfiles."],
      ],
    ],
    mistakes: [
      [
        "e4 e5 Nf3 Nc6 Nc3 Bc5",
        "Nxe5",
        [
          "After …Nxe5 the pawn fork d4 attacks the c5 bishop and the e5 knight, so White regains the piece with a better center.",
          "Tras …Nxe5, el doble ataque d4 golpea al alfil de c5 y al caballo de e5; las blancas recuperan la pieza con mejor centro.",
        ],
      ],
    ],
    plans: {
      w: [
        "Against …g6 play Qd2, castle long and push h4.",
        "Contra …g6 juega Qd2, enroca largo y avanza h4.",
      ],
      b: [
        "After …Bb4 be ready to trade on c3 and keep the center closed for your knights.",
        "Tras …Bb4 prepárate para cambiar en c3 y mantener cerrado el centro para tus caballos.",
      ],
    },
    needs: ["fork"],
  },
  {
    family: "Blackmar-Diemer Gambit",
    level: 3,
    idea: [
      "White gives up a pawn on e4 to open the f-file and develop fast. Black is a bit better with correct play.",
      "Las blancas entregan un peón en e4 para abrir la columna f y desarrollarse rápido. Con juego correcto, las negras están algo mejor.",
    ],
    white: [
      "Recover activity, not the pawn, and attack the kingside.",
      "Recupera actividad, no el peón, y ataca el flanco de rey.",
    ],
    black: [
      "Accept, develop soundly and give the pawn back if necessary.",
      "Acepta, desarrolla con solidez y devuelve el peón si hace falta.",
    ],
    squares: {
      e4: [
        "The pawn that lands here is attacked by Nc3 and f3.",
        "El peón que llega aquí es atacado por Nc3 y f3.",
      ],
      f7: [
        "White's f-file and c4 bishop meet on this square.",
        "La columna f y el alfil de c4 se encuentran en esta casilla.",
      ],
    },
    breaks: [
      [
        "w",
        "f3",
        ["After Nc3 this is the key move of the gambit.", "Es la jugada clave del gambito tras Nc3."],
      ],
      [
        "b",
        "e5",
        [
          "The Lemberger counter returns the pawn for quick equality.",
          "El contragolpe Lemberger devuelve el peón a cambio de igualdad rápida.",
        ],
      ],
    ],
    lines: [
      [
        "d4 d5 e4 dxe4 Nc3 Nf6 f3 exf3 Nxf3 g6",
        [
          "Black has a solid defensive setup and an extra pawn.",
          "Las negras tienen un esquema defensivo sólido y un peón de más.",
        ],
      ],
      [
        "d4 d5 e4 dxe4 Nc3 e5 Nxe4 exd4",
        ["The Lemberger simplifies to a level game.", "La Lemberger simplifica hasta una partida igualada."],
      ],
    ],
    mistakes: [
      [
        "d4 d5 e4 dxe4 Nc3 Bf5 f3 exf3 Qxf3 Bxc2",
        "Qxb7",
        [
          "Greed with the bishop leaves b7 and the a8 rook without cover. Saving f5 and b7 with …Qc8 was the point.",
          "La codicia del alfil deja b7 y la torre de a8 sin protección. Había que cuidar f5 y b7 con …Qc8.",
        ],
      ],
    ],
    plans: {
      w: [
        "Place Bc4 or Bd3, castle, bring the queen by e1 to h4 and use the f1 rook.",
        "Coloca Bc4 o Bd3, enroca, lleva la dama por e1 a h4 y usa la torre de f1.",
      ],
      b: [
        "Trade the f3 knight or the attacking bishop. Each exchange makes the extra pawn matter more.",
        "Cambia el caballo de f3 o el alfil atacante. Cada cambio da más valor al peón de más.",
      ],
    },
    needs: ["initiative", "development-tempo"],
  },
  {
    family: "Blackmar-Diemer Gambit Accepted",
    level: 4,
    idea: [
      "Black takes the pawn on f3 and must meet a fast setup of Bc4, castling and Qe1-h4 with accurate development.",
      "Las negras toman el peón en f3 y deben responder con desarrollo preciso a un rápido Bc4, enroque y Qe1 con idea de Qh4.",
    ],
    white: [
      "Launch pieces at f7 and h7 before Black consolidates.",
      "Lanza piezas contra f7 y h7 antes de que las negras se consoliden.",
    ],
    black: [
      "Choose a compact shell such as …c6 and …Bf5 or …e6 and …Be7.",
      "Elige un esquema compacto, como …c6 y …Bf5 o …e6 y …Be7.",
    ],
    squares: {
      e5: [
        "White's f3 knight leaps here to increase the pressure on f7.",
        "El caballo de f3 salta aquí para aumentar la presión sobre f7.",
      ],
      b5: [
        "In the Ryder line a knight on this square attacks c7.",
        "En la línea Ryder, un caballo en esta casilla ataca c7.",
      ],
    },
    breaks: [
      [
        "b",
        "c5",
        [
          "It attacks d4, the pawn that holds White's center.",
          "Ataca d4, el peón que sostiene el centro blanco.",
        ],
      ],
      [
        "w",
        "d5",
        [
          "It opens the center while Black's king is there.",
          "Abre el centro mientras el rey negro sigue allí.",
        ],
      ],
    ],
    lines: [
      [
        "d4 d5 e4 dxe4 Nc3 Nf6 f3 exf3 Nxf3 c6 Bc4 Bf5",
        [
          "The Ziegler setup is one of Black's most reliable replies.",
          "El esquema Ziegler es una de las respuestas más fiables.",
        ],
      ],
      [
        "d4 d5 e4 dxe4 Nc3 Nf6 f3 exf3 Nxf3 e6 Bg5 Be7",
        [
          "The Euwe line resembles a French and keeps f7 covered.",
          "La línea Euwe se parece a una Francesa y mantiene cubierto f7.",
        ],
      ],
    ],
    mistakes: [
      [
        "d4 d5 e4 dxe4 Nc3 Nf6 f3 exf3 Qxf3 Qxd4 Be3 Qb4 O-O-O Bg4",
        "Nb5",
        [
          "The Halosar Trap. If the g4 bishop takes the queen, Nxc7 is mate, because the d1 rook covers the d-file.",
          "La Trampa Halosar. Si el alfil de g4 captura la dama, Nxc7 es mate, porque la torre de d1 domina la columna d.",
        ],
      ],
    ],
    plans: {
      w: [
        "If the attack stalls, use the half-open f-file and the e5 outpost to keep pressure.",
        "Si el ataque se frena, usa la columna f semiabierta y el puesto de e5 para mantener la presión.",
      ],
      b: [
        "Castle on the safer side and exchange queens when White gives you the chance.",
        "Enroca en el lado más seguro y cambia damas cuando las blancas te lo permitan.",
      ],
    },
    needs: ["initiative", "calculation-trees"],
  },
  {
    family: "Blackmar-Diemer Gambit Declined",
    level: 3,
    idea: [
      "Black refuses to open the f-file and either returns the pawn with …e3 or defends e4 with …Bf5.",
      "Las negras no abren la columna f: devuelven el peón con …e3 o defienden e4 con …Bf5.",
    ],
    white: ["Regain e4 and get a strong pawn center.", "Recupera e4 y consigue un fuerte centro de peones."],
    black: [
      "Leave White with an awkward f3 pawn and develop.",
      "Deja a las blancas con un incómodo peón en f3 y desarrolla.",
    ],
    squares: {
      e3: [
        "A pawn pushed here blocks the c1 bishop for a moment and keeps f3 clumsy.",
        "Un peón empujado aquí molesta al alfil de c1 y mantiene torpe el peón de f3.",
      ],
      f5: [
        "The c8 bishop defends e4 from this square but can be hit by a queen on f3.",
        "El alfil de c8 defiende e4 desde aquí, pero una dama en f3 puede atacarlo.",
      ],
    },
    breaks: [
      [
        "b",
        "c5",
        [
          "It attacks d4 before White recaptures on e4.",
          "Ataca d4 antes de que las blancas recapturen en e4.",
        ],
      ],
      [
        "w",
        "g4",
        [
          "It chases the f5 bishop with the f3 pawn behind it.",
          "Persigue al alfil de f5 con el apoyo del peón de f3.",
        ],
      ],
    ],
    lines: [
      [
        "d4 d5 e4 dxe4 Nc3 Nf6 f3 e3 Bxe3",
        [
          "White is slightly better but has no attack.",
          "Las blancas están algo mejor, pero no tienen ataque.",
        ],
      ],
      [
        "d4 d5 e4 dxe4 Nc3 Nf6 f3 Bf5 fxe4 Nxe4 Qf3",
        [
          "The Vienna line leads to a double attack on e4 and f5 that Black can handle.",
          "La línea Vienesa lleva a un ataque doble a e4 y f5 que las negras pueden resolver.",
        ],
      ],
    ],
    mistakes: [
      [
        "d4 d5 e4 dxe4 Nc3 Nf6 f3 e5",
        "dxe5",
        [
          "In this move order the f6 knight is hit. The same idea works a move earlier, before …Nf6 and f3.",
          "En este orden de jugadas el caballo de f6 queda atacado. La misma idea funciona una jugada antes, sin …Nf6 y f3.",
        ],
      ],
    ],
    plans: {
      w: [
        "After …e3 play Qd2, castle long and use the f3 pawn to support g4.",
        "Tras …e3 juega Qd2, enroca largo y usa el peón de f3 para apoyar g4.",
      ],
      b: [
        "After giving the pawn back, target d4 with …g6, …Bg7 and …c5.",
        "Tras devolver el peón, apunta a d4 con …g6, …Bg7 y …c5.",
      ],
    },
  },
  {
    family: "Rapport-Jobava System",
    level: 3,
    idea: [
      "White combines the London bishop with Nc3 to threaten Nb5 and c7, keeping long castling and a fast h4 available.",
      "Las blancas combinan el alfil del Londres con Nc3 para amenazar Nb5 y c7, sin renunciar al enroque largo ni a un rápido h4.",
    ],
    white: [
      "Create early threats on c7 and castle long when the center allows it.",
      "Crea amenazas tempranas sobre c7 y enroca largo cuando el centro lo permita.",
    ],
    black: ["Cover b5 or c7 in time and strike with …c5.", "Cubre a tiempo b5 o c7 y golpea con …c5."],
    squares: {
      c7: [
        "The f4 bishop and a knight on b5 attack it together.",
        "El alfil de f4 y un caballo en b5 la atacan juntos.",
      ],
      b5: [
        "Black often spends …a6 to deny this square.",
        "Las negras suelen gastar …a6 para negar esta casilla.",
      ],
    },
    breaks: [
      [
        "b",
        "c5",
        ["It attacks d4, which cannot be supported by c3.", "Ataca d4, que no puede apoyarse con c3."],
      ],
      [
        "w",
        "e4",
        [
          "It can open the center before Black castles.",
          "Puede abrir el centro antes de que las negras enroquen.",
        ],
      ],
    ],
    lines: [
      [
        "d4 d5 Nc3 Nf6 Bf4 c5 e3 cxd4 exd4 a6",
        [
          "A Caro-Kann Exchange structure where …a6 stops Nb5.",
          "Una estructura de Caro-Kann del Cambio en la que …a6 frena Nb5.",
        ],
      ],
      [
        "d4 d5 Nc3 Nf6 Bf4 e6 e3 Bd6",
        [
          "Black opposes the f4 bishop and the game is equal.",
          "Las negras se oponen al alfil de f4 y la partida está igualada.",
        ],
      ],
    ],
    mistakes: [
      [
        "d4 d5 Nc3 Nf6 Bf4 c5 e3 Qb6 Nb5 c4",
        "Nc7+",
        [
          "The check forks the king and the a8 rook. Black had to protect c7 with …Na6.",
          "El jaque ataca a la vez al rey y a la torre de a8. Las negras debían proteger c7 con …Na6.",
        ],
      ],
      [
        "d4 d5 Nc3 Nf6 Bf4 Nbd7",
        "Nb5",
        [
          "With this knight on d7, …Na6 is no longer available to guard c7, so Black must react with a loosening …e5.",
          "Con este caballo en d7 ya no existe …Na6 para proteger c7, y las negras deben reaccionar con un …e5 que afloja su posición.",
        ],
      ],
    ],
    plans: {
      w: [
        "Play Nf3, Be2 or Bd3, Ne5 and a kingside pawn advance.",
        "Juega Nf3, Be2 o Bd3, Ne5 y un avance de peones en el flanco de rey.",
      ],
      b: [
        "After exchanging on d4, use the c-file and play …Bf5 or …Bg4 before …e6.",
        "Tras cambiar en d4, usa la columna c y juega …Bf5 o …Bg4 antes de …e6.",
      ],
    },
    needs: ["fork"],
  },
  {
    family: "Rapport-Jobava System, with e6",
    level: 3,
    idea: [
      "With …e6 played before …Nf6, Black can answer Bf4 with …Bd6 at once and White may consider e4 as in a French.",
      "Con …e6 antes de …Nf6, las negras pueden responder enseguida a Bf4 con …Bd6, y las blancas pueden pensar en e4 como en una Francesa.",
    ],
    white: [
      "Use Nb5 only when no check on a5 or b4 punishes it.",
      "Usa Nb5 solo cuando ningún jaque en a5 o b4 lo castigue.",
    ],
    black: [
      "Trade the f4 bishop and then free the c8 bishop.",
      "Cambia el alfil de f4 y luego libera el de c8.",
    ],
    squares: {
      d6: ["Black's bishop challenges its opposite number here.", "El alfil negro desafía aquí a su rival."],
      a5: [
        "A queen check from this square is awkward when the c3 knight has moved.",
        "Un jaque de dama desde aquí es molesto cuando el caballo salió de c3.",
      ],
    },
    breaks: [
      [
        "w",
        "e4",
        [
          "It exploits the slow …e6 and leads to French-type play.",
          "Aprovecha el lento …e6 y lleva a un juego tipo Francesa.",
        ],
      ],
      ["b", "c5", ["It gains space and opens the d8-a5 diagonal.", "Gana espacio y abre la diagonal d8-a5."]],
    ],
    lines: [
      [
        "d4 d5 Nc3 e6 Bf4 Bd6 e3 Nf6",
        ["Black has a simple, equal game.", "Las negras tienen un juego simple e igualado."],
      ],
      [
        "d4 d5 Nc3 e6 Bf4 Nf6 Nb5 Na6 e3",
        [
          "The a6 knight guards c7 and White must decide where to put the b5 knight.",
          "El caballo de a6 protege c7 y las blancas deben decidir qué hacer con el caballo de b5.",
        ],
      ],
    ],
    mistakes: [
      [
        "d4 d5 Nc3 e6 Bf4 c5 Nb5",
        "Qa5+",
        [
          "The knight must return to c3 to block the check, and d4 then falls apart.",
          "El caballo debe volver a c3 para cubrir el jaque, y entonces d4 se debilita.",
        ],
      ],
      [
        "d4 d5 Nc3 e6 Bf4 Bd6 Bg3 Nf6 e3 Bxg3 fxg3",
        "O-O",
        [
          "Recapturing away from the h-file leaves e3 weak. With hxg3 the h1 rook would become active.",
          "Recapturar con el peón f deja débil e3. Con hxg3 la torre de h1 quedaría activa.",
        ],
      ],
    ],
    plans: {
      w: [
        "After hxg3, castle long and use the h-file against h7.",
        "Tras hxg3, enroca largo y usa la columna h contra h7.",
      ],
      b: [
        "Play …b6 and …Ba6 or …Bb7 to solve the light bishop.",
        "Juega …b6 y …Ba6 o …Bb7 para resolver el alfil claro.",
      ],
    },
  },
  {
    family: "Richter-Veresov Attack",
    level: 3,
    idea: [
      "White mirrors the Ruy Lopez on the other wing: Bg5 attacks the f6 knight, a defender of e4, so that e4 can follow.",
      "Las blancas juegan una Española en espejo: Bg5 ataca al caballo de f6, defensor de e4, para poder jugar e4.",
    ],
    white: ["Prepare e4 with f3 or Qd3 and castle long.", "Prepara e4 con f3 o Qd3 y enroca largo."],
    black: [
      "Hold e4 and attack d4 with …c5, since the c-pawn is blocked by a knight.",
      "Controla e4 y ataca d4 con …c5, porque el caballo de c3 bloquea al peón c.",
    ],
    squares: {
      e4: [
        "Every white move in this system is aimed at this square.",
        "Cada jugada blanca de este sistema apunta a esta casilla.",
      ],
      f6: [
        "The knight here is the piece White wants to remove.",
        "El caballo de aquí es la pieza que las blancas quieren eliminar.",
      ],
    },
    breaks: [
      [
        "w",
        "e4",
        ["It frees the game but may cost the d4 pawn.", "Libera el juego, pero puede costar el peón de d4."],
      ],
      ["b", "c5", ["It is Black's most annoying reply for White.", "Es la respuesta negra más incómoda."]],
    ],
    lines: [
      [
        "d4 Nf6 Nc3 d5 Bg5 Nbd7 Nf3 h6 Bh4 e6",
        ["Black is solid and will play …c5 soon.", "Las negras están sólidas y pronto jugarán …c5."],
      ],
      [
        "d4 Nf6 Nc3 d5 Bg5 Bf5 Bxf6 exf6 e3 c6 Bd3",
        [
          "Doubled pawns against the bishop pair, with equal chances.",
          "Peones doblados contra la pareja de alfiles, con chances iguales.",
        ],
      ],
    ],
    mistakes: [
      [
        "d4 Nf6 Nc3 d5 Bg5 e6 e4 dxe4 Nxe4 Nxe4",
        "Bxd8",
        [
          "The f6 knight was pinned to the queen. Black must break the pin with …Be7 before exchanging.",
          "El caballo de f6 estaba clavado a la dama. Las negras deben quitar la clavada con …Be7 antes de cambiar.",
        ],
      ],
    ],
    plans: {
      w: [
        "With e4 achieved, castle long and play for a kingside attack using Qd2 and h4.",
        "Con e4 logrado, enroca largo y busca un ataque en el flanco de rey con Qd2 y h4.",
      ],
      b: [
        "Exchange on e4 or d4 to leave White with an isolated or weak pawn.",
        "Cambia en e4 o d4 para dejar a las blancas con un peón aislado o débil.",
      ],
    },
    needs: ["pin"],
  },
  {
    family: "Rubinstein Opening",
    level: 3,
    idea: [
      "Also known as the Colle-Zukertort, it places both bishops toward the kingside and a knight on e5 before attacking.",
      "También conocida como Colle-Zukertort, dirige los dos alfiles al flanco de rey y pone un caballo en e5 antes de atacar.",
    ],
    white: [
      "Set up Bb2, Ne5 and f4 and bring heavy pieces over.",
      "Coloca Bb2, Ne5 y f4 y lleva las piezas pesadas.",
    ],
    black: [
      "Trade the d3 bishop or keep a knight from settling on e5.",
      "Cambia el alfil de d3 o evita que un caballo se instale en e5.",
    ],
    squares: {
      e5: [
        "White's knight here is supported by d4 and later f4.",
        "El caballo blanco aquí cuenta con el apoyo de d4 y más tarde f4.",
      ],
      b4: [
        "A black knight aims here to remove the d3 bishop.",
        "Un caballo negro apunta aquí para eliminar al alfil de d3.",
      ],
    },
    breaks: [
      [
        "w",
        "f4",
        [
          "It secures e5 and opens the third rank for a rook.",
          "Asegura e5 y prepara el paso de una torre por la tercera fila.",
        ],
      ],
      [
        "w",
        "c4",
        [
          "It is the quieter plan leading to hanging pawns.",
          "Es el plan más tranquilo, que lleva a peones colgantes.",
        ],
      ],
    ],
    lines: [
      [
        "d4 Nf6 Nf3 e6 e3 c5 Bd3 d5 b3 Nc6 O-O Bd6 Bb2 O-O Nbd2 Qe7",
        ["Black watches e5 and prepares …e5 or …cxd4.", "Las negras vigilan e5 y preparan …e5 o …cxd4."],
      ],
      [
        "d4 Nf6 Nf3 e6 e3 c5 Bd3 d5 b3 Nc6 O-O Be7 Bb2 O-O Nbd2 b6",
        ["The bishop on e7 avoids the fork from e5.", "El alfil en e7 evita el doble ataque desde e5."],
      ],
    ],
    mistakes: [
      [
        "d4 Nf6 Nf3 e6 e3 c5 Bd3 d5 b3 Nc6 O-O Bd6 Bb2 O-O Ne5 Nxe5",
        "dxe5",
        [
          "The recapturing pawn attacks d6 and f6 together. Black should meet Ne5 with …Qc7.",
          "El peón que recaptura ataca a la vez d6 y f6. Las negras deben responder a Ne5 con …Qc7.",
        ],
      ],
    ],
    plans: {
      w: [
        "Transfer a rook by f3 to h3 and look for the bishop sacrifice on h7 when the f6 knight is gone.",
        "Lleva una torre por f3 a h3 y busca el sacrificio en h7 cuando falte el caballo de f6.",
      ],
      b: [
        "Exchange on d4 and use …Nb4 or …Ba6 to trade White's attacking bishop.",
        "Cambia en d4 y usa …Nb4 o …Ba6 para cambiar el alfil atacante.",
      ],
    },
    structures: ["hanging-pawns"],
    needs: ["fork", "outposts"],
  },
  {
    family: "Tarrasch Defense",
    level: 4,
    idea: [
      "Black accepts an isolated d-pawn in return for free bishops and control of e4 and c4.",
      "Las negras aceptan un peón d aislado a cambio de alfiles libres y del control de e4 y c4.",
    ],
    white: ["Blockade d4 and attack d5 with the g2 bishop.", "Bloquea d4 y ataca d5 con el alfil de g2."],
    black: ["Keep pieces on the board and look for …d4.", "Mantén piezas en el tablero y busca …d4."],
    squares: {
      d4: [
        "White wants a blockading knight here in front of the isolated pawn.",
        "Las blancas quieren aquí un caballo que bloquee al peón aislado.",
      ],
      e4: [
        "The d5 pawn supports a black knight on this square.",
        "El peón de d5 apoya a un caballo negro en esta casilla.",
      ],
    },
    breaks: [
      [
        "b",
        "d4",
        [
          "It frees all of Black's pieces if it can be supported.",
          "Libera todas las piezas negras si puede apoyarse.",
        ],
      ],
      [
        "w",
        "e4",
        [
          "It challenges d5 when Black's pieces are passive.",
          "Desafía d5 cuando las piezas negras están pasivas.",
        ],
      ],
    ],
    lines: [
      [
        "d4 d5 c4 e6 Nc3 c5 cxd5 exd5 Nf3 Nc6 g3 Nf6 Bg2 Be7 O-O O-O",
        [
          "The main position, where White will soon take on c5 or play Bg5.",
          "La posición principal, en la que pronto habrá dxc5 o Bg5.",
        ],
      ],
      [
        "d4 d5 c4 e6 Nc3 c5 e3 Nf6 Nf3 Nc6",
        [
          "The symmetrical line often leads to an isolated pawn for one side.",
          "La línea simétrica suele llevar a un peón aislado para uno de los bandos.",
        ],
      ],
    ],
    mistakes: [
      [
        "d4 d5 c4 e6 Nc3 c5 cxd5 exd5 dxc5 d4 Na4 b5 Nc3",
        "dxc3",
        [
          "White moves the attacked knight to a square covered by the d4 pawn. Taking en passant with cxb6 was needed.",
          "Las blancas mueven el caballo atacado a una casilla que controla el peón de d4. Hacía falta capturar al paso con cxb6.",
        ],
      ],
      [
        "d4 d5 c4 e6 Nc3 c5 cxd5 exd5 Nf3 Nc6 g3 c4 Bg2 Bb4 O-O Bxc3",
        "bxc3",
        [
          "Black gives the dark bishop and strengthens White's center, which is ready for Ba3 and e4.",
          "Las negras entregan el alfil oscuro y refuerzan el centro blanco, listo para Ba3 y e4.",
        ],
      ],
    ],
    plans: {
      w: [
        "Exchange minor pieces, fix the pawn on d5 and attack it with rooks on the d-file.",
        "Cambia piezas menores, fija el peón en d5 y atácalo con torres en la columna d.",
      ],
      b: [
        "Place rooks on e8 and c8 or d8, a knight on e4 and play for activity.",
        "Coloca torres en e8 y c8 o d8, un caballo en e4 y juega con actividad.",
      ],
    },
    structures: ["isolated-pawns"],
    needs: ["isolated-pawns"],
  },
  {
    family: "Semi-Slav Defense Accepted",
    level: 5,
    idea: [
      "This is the Botvinnik complex. Black takes c4 and defends it with …b5 while White breaks through with e4 and e5.",
      "Es el complejo Botvinnik. Las negras toman c4 y lo defienden con …b5 mientras las blancas atacan con e4 y e5.",
    ],
    white: [
      "Use the pinned f6 knight and the exposed kingside.",
      "Usa el caballo clavado de f6 y el flanco de rey expuesto.",
    ],
    black: [
      "Create a queenside pawn mass and castle long.",
      "Forma una masa de peones en el flanco de dama y enroca largo.",
    ],
    squares: {
      f6: [
        "The knight, and later a white pawn, on this square defines the middlegame.",
        "El caballo, y más tarde un peón blanco, en esta casilla definen el medio juego.",
      ],
      c5: [
        "Black's break here opens the b7 bishop toward g2.",
        "La ruptura negra aquí abre el alfil de b7 hacia g2.",
      ],
    },
    breaks: [
      ["b", "c5", ["It activates the b7 bishop and attacks d4.", "Activa el alfil de b7 y ataca d4."]],
      ["w", "e5", ["It attacks the pinned knight.", "Ataca al caballo clavado."]],
    ],
    lines: [
      [
        "d4 d5 c4 c6 Nf3 Nf6 Nc3 e6 Bg5 dxc4 e4 b5 e5 h6 Bh4 g5 Nxg5 hxg5 Bxg5 Nbd7",
        [
          "White regains the f6 piece and a very sharp game follows.",
          "Las blancas recuperarán la pieza de f6 y sigue una partida muy aguda.",
        ],
      ],
      [
        "d4 d5 c4 c6 Nf3 Nf6 Nc3 e6 Bg5 dxc4 a4 Bb4 e4",
        [
          "White prevents …b5 and avoids the main theory.",
          "Las blancas impiden …b5 y evitan la teoría principal.",
        ],
      ],
    ],
    mistakes: [
      [
        "d4 d5 c4 c6 Nf3 Nf6 Nc3 e6 Bg5 dxc4 e4 b5 e5 Be7",
        "exf6",
        [
          "Unpinning with the bishop is too late because the knight is already attacked by the pawn. The way to save the piece is …h6 and …g5.",
          "Quitar la clavada con el alfil llega tarde, porque el peón ya ataca al caballo. La forma de salvar la pieza es …h6 y …g5.",
        ],
      ],
    ],
    plans: {
      w: [
        "Put a bishop on g2, castle short and undermine the queenside with a4 and b3.",
        "Sitúa un alfil en g2, enroca corto y socava el flanco de dama con a4 y b3.",
      ],
      b: [
        "Play …Bb7, …Qb6, castle long and push …c5 with all pieces active.",
        "Juega …Bb7, …Qb6, enroca largo y avanza …c5 con todas las piezas activas.",
      ],
    },
    needs: ["pin", "calculation-trees"],
  },
  {
    family: "Neo-Grünfeld Defense",
    level: 4,
    idea: [
      "Black plays …d5 against a kingside fianchetto or f3, so there is no knight on c3 to exchange and White's center is easier to hold.",
      "Las negras juegan …d5 contra el fianchetto de rey o f3; no hay caballo en c3 que cambiar y el centro blanco es más fácil de sostener.",
    ],
    white: [
      "Gain time on the d5 knight with e4 or Nc3.",
      "Gana tiempo contra el caballo de d5 con e4 o Nc3.",
    ],
    black: ["Press d4 with …Nc6, …c5 or …e5.", "Presiona d4 con …Nc6, …c5 o …e5."],
    squares: {
      d4: [
        "The g7 bishop and a black knight on c6 aim here.",
        "El alfil de g7 y un caballo en c6 apuntan aquí.",
      ],
      b6: [
        "The usual retreat for the knight attacked by e4.",
        "La retirada habitual del caballo atacado por e4.",
      ],
    },
    breaks: [
      [
        "b",
        "c5",
        ["It challenges d4 before White has castled.", "Desafía d4 antes de que las blancas enroquen."],
      ],
      ["w", "d5", ["It gains space against a knight on c6.", "Gana espacio contra un caballo en c6."]],
    ],
    lines: [
      [
        "d4 Nf6 c4 g6 g3 d5 Bg2 Bg7 cxd5 Nxd5 e4 Nb6 Ne2 O-O O-O",
        [
          "White has the center and Black will attack it with …e5 or …c6.",
          "Las blancas tienen el centro y las negras lo atacarán con …e5 o …c6.",
        ],
      ],
      [
        "d4 Nf6 c4 g6 g3 Bg7 Bg2 d5 Nf3 O-O O-O dxc4",
        [
          "Black takes on c4 and makes White spend time regaining it.",
          "Las negras toman en c4 y obligan a las blancas a gastar tiempo en recuperarlo.",
        ],
      ],
    ],
    mistakes: [
      [
        "d4 Nf6 c4 g6 f3 d5 cxd5 Nxd5 e4 Nb4",
        "Qa4+",
        [
          "The check attacks the b4 knight as well, and d5 will hit the piece that blocks. The knight belongs on b6.",
          "El jaque ataca también al caballo de b4, y d5 golpeará a la pieza que se interponga. El caballo debía ir a b6.",
        ],
      ],
    ],
    plans: {
      w: [
        "With e4 and d4 standing, develop Nbc3 and Be3 and advance d5 at the right time.",
        "Con e4 y d4 firmes, desarrolla Nbc3 y Be3 y avanza d5 en el momento justo.",
      ],
      b: [
        "Use …a5 and …Na6 or …Nc6 to fight for c4 and d4.",
        "Usa …a5 y …Na6 o …Nc6 para luchar por c4 y d4.",
      ],
    },
    needs: ["center-control"],
  },
  {
    family: "Blumenfeld Countergambit",
    level: 4,
    idea: [
      "Black offers the b-pawn to break d5's support and build a center with …d5 after an exchange on e6.",
      "Las negras ofrecen el peón b para romper el apoyo de d5 y formar un centro con …d5 tras un cambio en e6.",
    ],
    white: ["Decline with Bg5 or a4 and keep d5 strong.", "Rehúsa con Bg5 o a4 y mantén fuerte d5."],
    black: [
      "Remove the c4 pawn so that d5 loses its base.",
      "Elimina el peón de c4 para que d5 pierda su base.",
    ],
    squares: {
      d5: [
        "White's wedge here is the object of the whole opening.",
        "La cuña blanca aquí es el objeto de toda la apertura.",
      ],
      e4: [
        "With the f6 knight pinned or not, taking on this square needs calculation.",
        "Capturar en esta casilla exige calcular si el caballo de f6 está clavado o no.",
      ],
    },
    breaks: [
      ["w", "a4", ["It attacks b5 and gains the c4 square.", "Ataca b5 y gana la casilla c4."]],
      [
        "w",
        "e4",
        [
          "It must wait until the pin on f6 really works.",
          "Debe esperar a que la clavada de f6 funcione de verdad.",
        ],
      ],
    ],
    lines: [
      [
        "d4 Nf6 c4 e6 Nf3 c5 d5 b5 Bg5 exd5 cxd5 d6 e4 a6 a4",
        [
          "White has a favorable Benoni with the queenside under attack.",
          "Las blancas tienen una Benoni favorable con el flanco de dama bajo ataque.",
        ],
      ],
      [
        "d4 Nf6 c4 e6 Nf3 c5 d5 b5 a4 bxc4 Nc3",
        [
          "White develops first and plans e4 to regain c4.",
          "Las blancas se desarrollan primero y planean e4 para recuperar c4.",
        ],
      ],
    ],
    mistakes: [
      [
        "d4 Nf6 c4 e6 Nf3 c5 d5 b5 Bg5 Be7 e4",
        "Nxe4",
        [
          "The bishop on e7 has ended the pin, so the knight takes e4 and uncovers an attack on g5.",
          "El alfil en e7 terminó con la clavada, así que el caballo toma e4 y descubre un ataque a g5.",
        ],
      ],
      [
        "d4 Nf6 c4 e6 Nf3 c5 d5 b5 Bg5 bxc4",
        "Nc3",
        [
          "Black wins a pawn that White will recover with e4 and Bxc4, and the center becomes White's.",
          "Las negras ganan un peón que las blancas recuperarán con e4 y Bxc4, quedándose además con el centro.",
        ],
      ],
    ],
    plans: {
      w: [
        "In the Benoni structure place a knight on c4 and a bishop on e2, then castle.",
        "En la estructura Benoni sitúa un caballo en c4 y un alfil en e2, y luego enroca.",
      ],
      b: [
        "Break the pin with …h6, accept Bxf6 and use the bishop pair.",
        "Rompe la clavada con …h6, acepta Bxf6 y usa la pareja de alfiles.",
      ],
    },
    needs: ["pin", "discovered-attack"],
  },
  {
    family: "Blumenfeld Countergambit Accepted",
    level: 4,
    idea: [
      "Black has a full pawn center and an open f-file for one pawn. White must develop before those pawns roll.",
      "Las negras tienen un centro completo y la columna f abierta por un peón. Las blancas deben desarrollarse antes de que avancen esos peones.",
    ],
    white: ["Restrain …e5 and finish development.", "Frena …e5 y completa el desarrollo."],
    black: [
      "Castle and advance …e5 with the f-file behind the attack.",
      "Enroca y avanza …e5 con la columna f detrás del ataque.",
    ],
    squares: {
      e5: [
        "If Black's pawn gets here with support, the f3 knight will be driven away.",
        "Si el peón negro llega aquí con apoyo, el caballo de f3 será expulsado.",
      ],
      d6: [
        "The f8 bishop goes here to support …e5 and look at h2.",
        "El alfil de f8 va aquí para apoyar …e5 y mirar h2.",
      ],
    },
    breaks: [
      ["b", "e5", ["It starts the central roller.", "Inicia el avance central."]],
      ["w", "e4", ["It tries to break the center first.", "Intenta romper el centro primero."]],
    ],
    lines: [
      [
        "d4 Nf6 c4 e6 Nf3 c5 d5 b5 dxe6 fxe6 cxb5 d5 g3 Bd6 Bg2 O-O O-O",
        [
          "White's fianchetto holds the kingside and keeps the pawn.",
          "El fianchetto blanco sostiene el flanco de rey y conserva el peón.",
        ],
      ],
      [
        "d4 Nf6 c4 e6 Nf3 c5 d5 b5 dxe6 fxe6 cxb5 d5 Nc3 Bb7 e3 Nbd7",
        [
          "Black completes development before pushing.",
          "Las negras completan el desarrollo antes de avanzar.",
        ],
      ],
    ],
    mistakes: [
      [
        "d4 Nf6 c4 e6 Nf3 c5 d5 b5 dxe6 fxe6 cxb5 d5 Ne5",
        "Bd6",
        [
          "The knight jumps out before White is developed and gives Black a tempo for the bishop.",
          "El caballo salta antes de que las blancas se desarrollen y le regala un tiempo al alfil negro.",
        ],
      ],
    ],
    plans: {
      w: [
        "Use b3 and Bb2 against the center and return the pawn if it stops the attack.",
        "Usa b3 y Bb2 contra el centro y devuelve el peón si eso frena el ataque.",
      ],
      b: [
        "Play …Bb7, …Nbd7, …Qe7 and only then …e5 and …e4.",
        "Juega …Bb7, …Nbd7, …Qe7 y solo entonces …e5 y …e4.",
      ],
    },
    structures: ["positional-compensation"],
  },
  {
    family: "Bogo-Indian Defense",
    level: 3,
    idea: [
      "White avoided the Nimzo with Nf3, so Black checks anyway and usually trades the dark bishop to ease development.",
      "Las blancas evitaron la Nimzo con Nf3; las negras dan jaque de todos modos y suelen cambiar el alfil oscuro para aliviar su desarrollo.",
    ],
    white: ["Get a slight space edge with g3 and Bg2.", "Consigue una leve ventaja de espacio con g3 y Bg2."],
    black: ["Exchange the bishop and put pawns on d6 and e5.", "Cambia el alfil y coloca peones en d6 y e5."],
    squares: {
      d2: [
        "White must decide which piece blocks here, a bishop or a knight.",
        "Las blancas deben decidir qué pieza se interpone aquí, alfil o caballo.",
      ],
      e5: [
        "Black's thematic pawn advance after the bishop trade.",
        "El avance de peón típico de las negras tras cambiar alfiles.",
      ],
    },
    breaks: [
      [
        "b",
        "e5",
        [
          "It matches the pawns to the remaining light bishop.",
          "Armoniza los peones con el alfil claro que queda.",
        ],
      ],
      [
        "w",
        "e4",
        [
          "It gains a broad center when Black delays …d5.",
          "Gana un centro amplio si las negras retrasan …d5.",
        ],
      ],
    ],
    lines: [
      [
        "d4 Nf6 c4 e6 Nf3 Bb4+ Bd2 Qe7 g3 Nc6 Bg2 Bxd2+ Nbxd2 d6",
        ["Black prepares …e5 and is close to equality.", "Las negras preparan …e5 y están cerca de igualar."],
      ],
      [
        "d4 Nf6 c4 e6 Nf3 Bb4+ Nbd2 b6 a3 Bxd2+ Bxd2 Bb7",
        [
          "White has the bishop pair and Black controls e4.",
          "Las blancas tienen la pareja de alfiles y las negras controlan e4.",
        ],
      ],
    ],
    mistakes: [
      [
        "d4 Nf6 c4 e6 Nf3 Bb4+ Bd2 Ne4",
        "Bxb4",
        [
          "The knight wanted to win the d2 bishop but left b4 without a defender.",
          "El caballo quería ganar el alfil de d2, pero el alfil de b4 estaba sin defensa.",
        ],
      ],
    ],
    plans: {
      w: [
        "Castle, bring rooks to c1 and d1 and expand with e4 or b4.",
        "Enroca, lleva torres a c1 y d1 y expándete con e4 o b4.",
      ],
      b: [
        "Close the center after d5, play …a5 to stop b4 and put a knight on c5.",
        "Cierra el centro tras d5, juega …a5 para frenar b4 y sitúa un caballo en c5.",
      ],
    },
    needs: ["piece-safety", "exchange-decisions"],
  },
  {
    family: "Queen's Indian Defense, with e3",
    level: 3,
    idea: [
      "White chooses natural development over a fianchetto battle, and Black must decide when to play …d5 or …c5.",
      "Las blancas prefieren el desarrollo natural a una batalla de fianchettos, y las negras deben decidir cuándo jugar …d5 o …c5.",
    ],
    white: [
      "Castle, support the center and open lines for the d3 bishop.",
      "Enroca, apoya el centro y abre líneas para el alfil de d3.",
    ],
    black: ["Prevent e4 and keep the long diagonal clear.", "Impide e4 y mantén despejada la gran diagonal."],
    squares: {
      h7: [
        "The d3 bishop attacks this square, which gives tactics against a bishop on d5.",
        "El alfil de d3 ataca esta casilla, lo que da tácticas contra un alfil en d5.",
      ],
      e4: [
        "If Black loses control here, the b7 bishop becomes passive.",
        "Si las negras pierden el control de esta casilla, el alfil de b7 queda pasivo.",
      ],
    },
    breaks: [
      ["b", "d5", ["It stops e4 and fixes the center.", "Impide e4 y fija el centro."]],
      [
        "w",
        "d5",
        ["It sacrifices or gains space against …c5.", "Gana espacio, a veces como sacrificio, contra …c5."],
      ],
    ],
    lines: [
      [
        "d4 Nf6 Nf3 e6 e3 b6 Bd3 Bb7 O-O Be7 c4 O-O Nc3 d5",
        [
          "Black stops e4 in time and White plays b3 next.",
          "Las negras frenan e4 a tiempo y las blancas seguirán con b3.",
        ],
      ],
      [
        "d4 Nf6 Nf3 e6 e3 b6 Bd3 Bb7 O-O c5 c4 Be7 Nc3 cxd4 exd4 d5",
        [
          "White will get an isolated or hanging pawn with activity.",
          "Las blancas tendrán un peón aislado o peones colgantes con actividad.",
        ],
      ],
    ],
    tactics: [
      [
        "discovered-attack",
        "d4 Nf6 Nf3 e6 e3 b6 Bd3 Bb7 O-O Be7 c4 O-O Nc3 c5 d5 exd5 cxd5 Nxd5 Nxd5 Bxd5 Bxh7+ Kxh7 Qxd5",
        20,
        [
          "The bishop leaves the d-file with check, so the queen can take the unprotected d5 bishop.",
          "El alfil deja la columna d con jaque, y la dama captura al alfil de d5, que no tiene defensa.",
        ],
      ],
    ],
    mistakes: [
      [
        "d4 Nf6 Nf3 e6 e3 b6 Bd3 Bb7 O-O Be7 c4 O-O Nc3 d6",
        "e4",
        [
          "Black gives up the fight for e4 and White gets a full center without effort.",
          "Las negras abandonan la lucha por e4 y las blancas consiguen un centro completo sin esfuerzo.",
        ],
      ],
    ],
    plans: {
      w: [
        "Play b3 and Bb2 with rooks on c1 and d1, and consider Ne5.",
        "Juega b3 y Bb2 con torres en c1 y d1, y considera Ne5.",
      ],
      b: [
        "Exchange on c4 or d4 at a moment that gives White static weaknesses, then blockade d5.",
        "Cambia en c4 o d4 cuando deje debilidades fijas a las blancas y bloquea d5.",
      ],
    },
    structures: ["hanging-pawns", "isolated-pawns"],
    needs: ["discovered-attack"],
  },
  {
    family: "Queen's Indian Defense, with e3, Bb4+ Line",
    level: 3,
    idea: [
      "Black mixes Bogo and Queen's Indian ideas. The d2 knight supports e4 but blocks the c1 bishop.",
      "Las negras mezclan ideas de la Bogo y la India de Dama. El caballo de d2 apoya e4 pero tapa al alfil de c1.",
    ],
    white: [
      "Win the bishop pair with a3 and then prepare e4.",
      "Gana la pareja de alfiles con a3 y luego prepara e4.",
    ],
    black: [
      "Give the bishop for the d2 knight and control e4.",
      "Entrega el alfil por el caballo de d2 y controla e4.",
    ],
    squares: {
      b4: [
        "The bishop here has two good exits, d2 and e7. The a5 square is dangerous.",
        "El alfil aquí tiene dos buenas salidas, d2 y e7. La casilla a5 es peligrosa.",
      ],
      e4: [
        "Black's remaining light bishop and knight fight for this square.",
        "El alfil claro y el caballo negros luchan por esta casilla.",
      ],
    },
    breaks: [
      [
        "w",
        "b4",
        [
          "It gains space after a3 and can trap a bishop on a5.",
          "Gana espacio tras a3 y puede atrapar un alfil en a5.",
        ],
      ],
      [
        "b",
        "c5",
        [
          "It attacks d4 before the c1 bishop is developed.",
          "Ataca d4 antes de que se desarrolle el alfil de c1.",
        ],
      ],
    ],
    lines: [
      [
        "d4 Nf6 c4 e6 Nf3 Bb4+ Nbd2 b6 e3 Bb7 Bd3 O-O O-O d5",
        [
          "Black takes a share of the center and keeps the b4 bishop for now.",
          "Las negras toman parte del centro y conservan por ahora el alfil de b4.",
        ],
      ],
      [
        "d4 Nf6 c4 e6 Nf3 Bb4+ Nbd2 b6 e3 Bb7 a3 Bxd2+ Bxd2 O-O",
        [
          "White has two bishops and Black has quick development.",
          "Las blancas tienen los dos alfiles y las negras un desarrollo rápido.",
        ],
      ],
    ],
    mistakes: [
      [
        "d4 Nf6 c4 e6 Nf3 Bb4+ Nbd2 b6 e3 Bb7 a3 Ba5",
        "b4",
        [
          "The pawn on b6 blocks the bishop's way back, so b4 wins it outright.",
          "El peón de b6 le cierra la retirada al alfil, así que b4 lo gana sin más.",
        ],
      ],
    ],
    plans: {
      w: [
        "With two bishops, play b4 and Bb2, then open the center slowly.",
        "Con los dos alfiles, juega b4 y Bb2 y luego abre el centro poco a poco.",
      ],
      b: [
        "Use …d6, …Nbd7 and …e5 or a knight on e4 to keep the bishops closed in.",
        "Usa …d6, …Nbd7 y …e5, o un caballo en e4, para mantener encerrados a los alfiles.",
      ],
    },
    needs: ["trapped-piece", "bishop-pair"],
  },
  {
    family: "Queen's Pawn, Mengarini Attack",
    level: 3,
    idea: [
      "White uses the queen instead of Nc3 to support e4, which discourages a Grünfeld but leaves d4 with less protection.",
      "Las blancas usan la dama en vez de Nc3 para apoyar e4, lo que desanima la Grünfeld pero deja d4 con menos protección.",
    ],
    white: [
      "Play e4 in one go and reach a King's Indian with an early Qc2.",
      "Juega e4 de una vez y llega a una India de Rey con Qc2 temprano.",
    ],
    black: [
      "Attack d4, the pawn the queen has just stopped guarding.",
      "Ataca d4, el peón que la dama acaba de dejar de proteger.",
    ],
    squares: {
      d4: [
        "Once the queen leaves d1, only pieces and a pawn on e3 can guard it.",
        "Cuando la dama sale de d1, solo las piezas o un peón en e3 pueden protegerlo.",
      ],
      e4: [
        "The queen on c2 looks at this square through the diagonal.",
        "La dama en c2 mira esta casilla por la diagonal.",
      ],
    },
    breaks: [
      ["w", "e4", ["It arrives without needing a knight on c3.", "Llega sin necesidad de un caballo en c3."]],
      ["b", "c5", ["It challenges d4 at its weakest moment.", "Desafía d4 en su momento más débil."]],
    ],
    lines: [
      [
        "d4 Nf6 c4 g6 Qc2 Bg7 e4 d6 Nc3 O-O Nf3",
        [
          "Black has a comfortable King's Indian because the queen move is not essential.",
          "Las negras tienen una India de Rey cómoda, porque la jugada de dama no es esencial.",
        ],
      ],
      [
        "d4 Nf6 c4 g6 Qc2 d5 cxd5 Nxd5 e4 Nb6",
        [
          "White gets the center but has not yet proved it is stable.",
          "Las blancas obtienen el centro, pero aún no han demostrado que sea estable.",
        ],
      ],
    ],
    mistakes: [
      [
        "d4 Nf6 c4 g6 Qc2 c5 dxc5 Qa5+ Nc3 Qxc5 e4 Bg7 Be3 Qb4",
        "a3",
        [
          "The queen moves for the third time and White chases her again while gaining space. Returning to a5 was better.",
          "La dama se mueve por tercera vez y las blancas la persiguen de nuevo ganando espacio. Volver a a5 era mejor.",
        ],
      ],
    ],
    plans: {
      w: [
        "Protect d4 with Nf3 and Be3, castle and advance d5 when Black attacks it.",
        "Protege d4 con Nf3 y Be3, enroca y avanza d5 cuando las negras lo ataquen.",
      ],
      b: [
        "Play …Nc6 or …Bg4 to increase the pressure on d4, or strike with …e5.",
        "Juega …Nc6 o …Bg4 para aumentar la presión sobre d4, o golpea con …e5.",
      ],
    },
  },
];
export const extendedB = briefs.map(extendedProfile);
