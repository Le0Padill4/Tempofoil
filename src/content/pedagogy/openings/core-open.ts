import type { Color, Square } from "chess.js";
import type { ConceptId } from "../../../domain/pedagogy/concept.ts";
import type { Text } from "../../../domain/pedagogy/contracts.ts";
import type { OpeningProfile } from "../../../domain/pedagogy/opening.ts";

type Placement = OpeningProfile["placement"][number];
export const t = (es: string, en: string): Text => ({ es, en });
export const at = (
  side: Color,
  piece: Placement["piece"],
  to: Square,
  es: string,
  en: string,
): Placement => ({
  side,
  piece,
  to,
  why: t(es, en),
});
export const sq = (square: Square, es: string, en: string) => ({ square, why: t(es, en) });
export const push = (side: Color, to: Square, es: string, en: string) => ({ side, push: to, why: t(es, en) });
export const line = (moves: string, es: string, en: string) => ({ moves, note: t(es, en) });
/** `from` is the zero-based ply where the tactic starts. */
export const trick = (concept: ConceptId, moves: string, from: number, es: string, en: string) => ({
  concept,
  moves,
  from,
  note: t(es, en),
});
export const slip = (moves: string, refutation: string, es: string, en: string) => ({
  moves,
  refutation: refutation.split(" "),
  why: t(es, en),
});
export const plan = (side: Color, es: string, en: string) => ({ side, text: t(es, en) });

/** Core openings that start with 1.e4. */
export const coreOpen: OpeningProfile[] = [
  {
    family: "Italian Game",
    tier: "core",
    idea: t(
      "El alfil de c4 apunta a f7, el punto que al inicio solo defiende el rey. La lucha real gira en torno a d4: las blancas quieren abrir ahí el centro y las negras quieren sostener e5.",
      "The bishop on c4 aims at f7, a point only the king guards at the start. The real fight is about d4: White wants to open the center there and Black wants to hold e5.",
    ),
    white: t(
      "Enroca pronto y elige entre c3 con d4 enseguida, o d3 y una maniobra lenta. Con b4 (gambito Evans) entregas un peón para ganar tiempos contra el alfil de c5.",
      "Castle early and choose between c3 with a quick d4, or d3 and slow maneuvers. With b4 (the Evans Gambit) you give a pawn to gain time against the c5 bishop.",
    ),
    black: t(
      "Desarrolla el caballo a f6 para presionar e4 y prepara …d5. Un alfil en c5 vigila d4 y f2; uno en e7 es más modesto, pero tapa la columna e.",
      "Develop the knight to f6 to press e4 and prepare …d5. A bishop on c5 watches d4 and f2; one on e7 is humbler but shields the e-file.",
    ),
    placement: [
      at(
        "w",
        "B",
        "c4",
        "Presiona f7 y controla d5, la casilla del avance liberador negro.",
        "It presses f7 and controls d5, the square of Black's freeing push.",
      ),
      at(
        "w",
        "R",
        "e1",
        "Tras el enroque defiende e4 y deja f1 libre para la ruta Nbd2-f1-g3.",
        "After castling it guards e4 and frees f1 for the route Nbd2-f1-g3.",
      ),
      at(
        "b",
        "B",
        "a7",
        "Tras …a6 el alfil se retira aquí: conserva la diagonal hacia f2 sin temer d4.",
        "After …a6 the bishop retreats here: it keeps the diagonal to f2 without fearing d4.",
      ),
      at("b", "N", "f6", "Ataca e4 y apoya …d5.", "It attacks e4 and supports …d5."),
    ],
    squares: [
      sq(
        "f7",
        "Solo el rey la protege antes del enroque; de ahí nacen casi todas las combinaciones de Bc4 y Ng5.",
        "Only the king protects it before castling; most Bc4 and Ng5 combinations start there.",
      ),
      sq(
        "d4",
        "Las negras la cubren con el caballo de c6 y a menudo con el alfil de c5; c3 la disputa.",
        "Black covers it with the c6 knight and often the c5 bishop; c3 contests it.",
      ),
      sq(
        "d5",
        "Si las negras logran …d5 sin perder material, el alfil de c4 pierde su mejor diagonal.",
        "If Black gets …d5 in without losing material, the c4 bishop loses its best diagonal.",
      ),
    ],
    breaks: [
      push(
        "w",
        "d4",
        "Con c3 previo, el avance ataca e5 y puede ganar un tiempo contra el alfil de c5.",
        "Prepared by c3, it attacks e5 and may gain time on the c5 bishop.",
      ),
      push(
        "b",
        "d5",
        "Desafía a la vez al alfil de c4 y al peón de e4.",
        "It challenges the c4 bishop and the e4 pawn at once.",
      ),
      push(
        "w",
        "b4",
        "En las líneas lentas gana espacio en el flanco de dama; en el Evans desvía al alfil de c5.",
        "In slow lines it gains queenside space; in the Evans it lures the c5 bishop away.",
      ),
    ],
    structures: ["center-control", "isolated-pawns"],
    continuations: [
      line(
        "e4 e5 Nf3 Nc6 Bc4 Bc5 c3 Nf6 d3 d6 O-O a6 a4 Ba7",
        "La línea tranquila. Las blancas aplazan d4 y las negras guardan su alfil en a7 antes de que el centro se abra.",
        "The quiet line. White delays d4 and Black tucks the bishop away on a7 before the center opens.",
      ),
      line(
        "e4 e5 Nf3 Nc6 Bc4 Nf6 d3 Be7 O-O O-O Re1 d6",
        "Contra …Nf6, d3 sostiene e4 y evita las complicaciones de Ng5. Las negras quedan sólidas con el alfil en e7.",
        "Against …Nf6, d3 holds e4 and sidesteps the Ng5 complications. Black stays solid with the bishop on e7.",
      ),
      line(
        "e4 e5 Nf3 Nc6 Bc4 Bc5 b4 Bxb4 c3 Ba5 d4 exd4 O-O Nge7",
        "Gambito Evans: por un peón, las blancas ganan tiempos con b4 y c3 y abren el centro. …Nge7 prepara …d5 y el enroque.",
        "Evans Gambit: for a pawn, White gains time with b4 and c3 and opens the center. …Nge7 prepares …d5 and castling.",
      ),
    ],
    tactics: [
      trick(
        "mating-patterns",
        "e4 e5 Nf3 Nc6 Bc4 d6 Nc3 Bg4 h3 Bh5 Nxe5 Bxd1 Bxf7+ Ke7 Nd5#",
        10,
        "Mate de Legal. La clavada de h5 no es absoluta: si las negras toman la dama, alfil y dos caballos dan mate. Si responden …Nxe5, sigue Qxh5.",
        "Legal's mate. The pin from h5 is not absolute: if Black takes the queen, a bishop and two knights give mate. If Black answers …Nxe5, Qxh5 follows.",
      ),
    ],
    mistakes: [
      slip(
        "e4 e5 Nf3 Nc6 Bc4 Bc5 Bxf7+",
        "Kxf7 Nxe5+ Nxe5",
        "Entregar el alfil saca al rey negro, pero ninguna otra pieza blanca está lista. Incluso tras Nxe5+ Nxe5 y d4, las negras conservan ventaja material.",
        "Giving up the bishop drags the king out, but no other white piece is ready. Even after Nxe5+ Nxe5 and d4, Black keeps extra material.",
      ),
      slip(
        "e4 e5 Nf3 Nc6 Bc4 Nd4 Nxe5",
        "Qg5",
        "El peón de e5 es una carnada. La dama en g5 ataca al caballo de e5 y al peón de g2 al mismo tiempo. Nxd4 o c3 evitan el problema.",
        "The e5 pawn is bait. The queen on g5 attacks the e5 knight and the g2 pawn together. Nxd4 or c3 avoids the problem.",
      ),
      slip(
        "e4 e5 Nf3 Nc6 Bc4 d6 Nc3 Bg4 h3 Bh5",
        "Nxe5",
        "Mantener la clavada deja sin defensa al alfil de h5. El caballo salta a e5 y las negras pierden al menos un peón. Lo correcto era …Bxf3.",
        "Keeping the pin leaves the h5 bishop undefended. The knight jumps to e5 and Black loses at least a pawn. …Bxf3 was right.",
      ),
    ],
    plans: [
      plan(
        "w",
        "En la estructura con d3, lleva el caballo de b1 por d2 y f1 a g3, mira hacia f5 y juega d4 solo cuando Re1 y h3 estén hechos.",
        "In the d3 structure, bring the b1 knight through d2 and f1 to g3, look at f5, and play d4 only once Re1 and h3 are in place.",
      ),
      plan(
        "b",
        "Cambia el alfil de c4 con …Be6 o quítale el sitio con …Na5. Luego decide si …d5 ya se sostiene.",
        "Trade the c4 bishop with …Be6 or chase it with …Na5. Then decide whether …d5 holds.",
      ),
    ],
    difficulty: 1,
    prerequisites: ["center-control", "piece-development", "castling"],
  },
  {
    family: "Italian Game",
    variation: "Giuoco Piano",
    tier: "core",
    idea: t(
      "Los dos alfiles se miran desde c4 y c5. Las blancas usan c3 para levantar un centro con d4, y las negras deben golpear e4 antes de que ese centro avance.",
      "The bishops face each other from c4 and c5. White uses c3 to build a center with d4, and Black must hit e4 before that center rolls.",
    ),
    white: t(
      "c3 prepara d4 con ganancia de tiempo sobre el alfil de c5. Si juegas d4 de inmediato, debes estar listo para el jaque en b4; con d3 mantienes la tensión.",
      "c3 prepares d4 with tempo on the c5 bishop. If you play d4 at once, be ready for the check on b4; with d3 you keep the tension.",
    ),
    black: t(
      "…Nf6 ataca e4 justo cuando c3 le quitó esa casilla al caballo blanco. Tras cxd4, recuerda la secuencia …Bb4+ y …d5.",
      "…Nf6 hits e4 just when c3 has taken that square from White's knight. After cxd4, remember the sequence …Bb4+ and …d5.",
    ),
    placement: [
      at(
        "w",
        "N",
        "d2",
        "Con el peón en c3, el caballo de b1 sale por aquí y defiende e4.",
        "With a pawn on c3, the b1 knight comes out here and guards e4.",
      ),
      at(
        "w",
        "B",
        "b3",
        "Se aparta de …d5 y de …Na5 sin dejar la diagonal hacia f7.",
        "It steps away from …d5 and …Na5 without leaving the diagonal to f7.",
      ),
      at(
        "b",
        "B",
        "c5",
        "Vigila d4 y mira hacia f2; su punto débil es que d4 lo ataca.",
        "It watches d4 and eyes f2; its drawback is that d4 attacks it.",
      ),
      at(
        "b",
        "N",
        "d5",
        "En la línea principal recaptura aquí y bloquea el peón aislado de d4.",
        "In the main line it recaptures here and blocks the isolated d4 pawn.",
      ),
    ],
    squares: [
      sq(
        "d4",
        "c3 y d4 deciden el carácter de la partida: centro abierto ahora o maniobra lenta.",
        "c3 and d4 decide the game's character: open center now or slow maneuvers.",
      ),
      sq(
        "b4",
        "El jaque del alfil desde aquí evita que las negras pierdan un tiempo tras cxd4.",
        "The bishop check from here stops Black from losing time after cxd4.",
      ),
      sq(
        "e4",
        "Al jugar c3, las blancas pierden Nc3 como defensa natural de este peón.",
        "By playing c3, White gives up Nc3 as the natural defense of this pawn.",
      ),
    ],
    breaks: [
      push(
        "w",
        "d4",
        "Ocupa el centro y ataca al alfil de c5 cuando c3 ya lo respalda.",
        "It takes the center and hits the c5 bishop once c3 backs it.",
      ),
      push(
        "b",
        "d5",
        "Tras el cambio en d4, rompe la pareja e4-d4 antes de que avance.",
        "After the d4 exchange, it breaks the e4-d4 pair before it advances.",
      ),
    ],
    structures: ["isolated-pawns", "center-control"],
    continuations: [
      line(
        "e4 e5 Nf3 Nc6 Bc4 Bc5 c3 Nf6 d4 exd4 cxd4 Bb4+ Bd2 Bxd2+ Nbxd2 d5 exd5 Nxd5",
        "La línea clásica. Las blancas quedan con un peón aislado en d4 y piezas activas; las negras tienen d5 para su caballo.",
        "The classical line. White gets an isolated d4 pawn and active pieces; Black gets d5 for a knight.",
      ),
      line(
        "e4 e5 Nf3 Nc6 Bc4 Bc5 c3 Nf6 d3 d6 O-O O-O Re1 a6",
        "Con d3 las blancas guardan d4 para más tarde. …a6 abre a7 como refugio para el alfil de c5.",
        "With d3 White saves d4 for later. …a6 opens a7 as shelter for the c5 bishop.",
      ),
      line(
        "e4 e5 Nf3 Nc6 Bc4 Bc5 c3 Nf6 d4 exd4 cxd4 Bb4+ Nc3 Nxe4 O-O Bxc3 d5 Bf6 Re1 Ne7 Rxe4 d6",
        "Ataque Møller: las blancas entregan un peón por desarrollo. Con …Bf6, …Ne7 y …d6 las negras lo resisten bien.",
        "Møller Attack: White gives a pawn for development. With …Bf6, …Ne7 and …d6 Black stands up to it well.",
      ),
    ],
    tactics: [
      trick(
        "double-attack",
        "e4 e5 Nf3 Nc6 Bc4 Bc5 c3 Nf6 d4 exd4 cxd4 Bb4+ Nc3 Nxe4 O-O Nxc3 bxc3 Bxc3 Qb3 Bxa1 Bxf7+ Kf8 Bg5",
        18,
        "Qb3 ataca al alfil de c3 y refuerza la presión sobre f7. Si las negras toman la torre de a1, Bxf7+ y Bg5 atrapan al rey en f8 y atacan la dama.",
        "Qb3 hits the c3 bishop and adds pressure on f7. If Black grabs the a1 rook, Bxf7+ and Bg5 leave the king stuck on f8 and attack the queen.",
      ),
    ],
    mistakes: [
      slip(
        "e4 e5 Nf3 Nc6 Bc4 Bc5 c3 Nf6 d4 Bb6",
        "Nxe5",
        "Retirar el alfil no resuelve el ataque a e5. Tras Nxe5 Nxe5 y dxe5, las blancas tienen un peón de más y atacan al caballo de f6. Había que jugar …exd4.",
        "Retreating the bishop does not answer the attack on e5. After Nxe5 Nxe5 and dxe5, White is a pawn up and hits the f6 knight. …exd4 was needed.",
      ),
      slip(
        "e4 e5 Nf3 Nc6 Bc4 Bc5 c3 Nf6 d4 exd4 cxd4 Bb6",
        "e5",
        "Sin el jaque en b4, el centro avanza con ganancia de tiempo: e5 ataca al caballo de f6 y las piezas negras retroceden.",
        "Without the check on b4, the center advances with tempo: e5 attacks the f6 knight and Black's pieces are pushed around.",
      ),
    ],
    plans: [
      plan(
        "w",
        "Con el peón aislado de d4, usa e5 para un caballo y las columnas c y e para las torres. Evita cambiar muchas piezas menores.",
        "With the isolated d4 pawn, use e5 for a knight and the c- and e-files for rooks. Avoid trading many minor pieces.",
      ),
      plan(
        "b",
        "Mantén un caballo firme en d5, cambia piezas y convierte d4 en un objetivo. En las líneas con d3, prepara …Be6 y …d5.",
        "Keep a knight firm on d5, trade pieces and turn d4 into a target. In the d3 lines, prepare …Be6 and …d5.",
      ),
    ],
    difficulty: 2,
    prerequisites: ["center-control", "development-tempo"],
  },
  {
    family: "Italian Game",
    variation: "Two Knights Defense",
    tier: "core",
    idea: t(
      "…Nf6 ataca e4 y deja sin vigilancia g5. Si las blancas saltan a g5 contra f7, las negras suelen dar un peón a cambio de desarrollo y tiempos.",
      "…Nf6 attacks e4 but leaves g5 unguarded. If White jumps to g5 against f7, Black usually gives a pawn for development and tempi.",
    ),
    white: t(
      "Decide pronto: Ng5 busca material, d4 abre el centro y d3 mantiene la calma. Si ganas el peón con Ng5, prepárate para retroceder varias veces.",
      "Decide early: Ng5 goes for material, d4 opens the center and d3 keeps things calm. If you win the pawn with Ng5, be ready to retreat several times.",
    ),
    black: t(
      "Contra Ng5, corta la diagonal con …d5. Después de exd5, la respuesta fiable es …Na5, que expulsa al alfil en vez de recuperar en d5.",
      "Against Ng5, cut the diagonal with …d5. After exd5, the reliable reply is …Na5, which chases the bishop instead of recapturing on d5.",
    ),
    placement: [
      at(
        "w",
        "N",
        "g5",
        "Se suma al alfil de c4 contra f7 antes de que las negras enroquen.",
        "It joins the c4 bishop against f7 before Black castles.",
      ),
      at(
        "w",
        "R",
        "e1",
        "Tras d4 y el enroque clava al caballo que tomó en e4.",
        "After d4 and castling it pins the knight that took on e4.",
      ),
      at(
        "b",
        "N",
        "a5",
        "Ataca al alfil de c4 y gana tiempo para …c6; en el borde solo está de paso.",
        "It attacks the c4 bishop and gains time for …c6; it is only passing through the rim.",
      ),
      at(
        "b",
        "B",
        "d6",
        "Apoya al peón e y apunta al enroque blanco.",
        "It supports the e-pawn and points at White's castled king.",
      ),
    ],
    squares: [
      sq(
        "f7",
        "Alfil y caballo la atacan dos veces tras Ng5; el rey solo la defiende una.",
        "Bishop and knight hit it twice after Ng5; the king defends it only once.",
      ),
      sq(
        "d5",
        "El bloqueo …d5 interrumpe la diagonal del alfil, y tomar mal en esta casilla permite el sacrificio en f7.",
        "The block …d5 cuts the bishop's diagonal, and recapturing carelessly here allows the sacrifice on f7.",
      ),
      sq(
        "e4",
        "Es el objetivo de …Nf6 y, más tarde, la casilla que gana un peón negro para expulsar al caballo de f3.",
        "It is the target of …Nf6 and later the square a black pawn takes to kick the f3 knight.",
      ),
    ],
    breaks: [
      push(
        "b",
        "d5",
        "Cierra la diagonal c4-f7 y abre líneas para las piezas negras.",
        "It shuts the c4-f7 diagonal and opens lines for Black's pieces.",
      ),
      push(
        "w",
        "d4",
        "Abre el centro mientras el rey negro sigue en e8.",
        "It opens the center while Black's king is still on e8.",
      ),
      push(
        "b",
        "c6",
        "Tras Bb5+ entrega otro peón para ganar tiempo contra el alfil.",
        "After Bb5+ it offers another pawn to gain time on the bishop.",
      ),
    ],
    structures: ["pawn-islands", "center-control"],
    continuations: [
      line(
        "e4 e5 Nf3 Nc6 Bc4 Nf6 Ng5 d5 exd5 Na5 Bb5+ c6 dxc6 bxc6 Be2 h6 Nf3 e4 Ne5",
        "La línea principal de Ng5. Las blancas tienen un peón extra; las negras, espacio y piezas que salen con tiempo.",
        "The main line of Ng5. White has an extra pawn; Black has space and pieces that come out with tempo.",
      ),
      line(
        "e4 e5 Nf3 Nc6 Bc4 Nf6 d4 exd4 O-O Nxe4 Re1 d5 Bxd5 Qxd5 Nc3 Qa5",
        "Las blancas recuperan la pieza gracias a la clavada en la columna e: el caballo de c3 ataca a la dama y a e4.",
        "White regains the piece thanks to the pin on the e-file: the c3 knight attacks the queen and e4.",
      ),
      line(
        "e4 e5 Nf3 Nc6 Bc4 Nf6 d4 exd4 e5 d5 Bb5 Ne4 Nxd4 Bd7",
        "Contra e5, las negras no mueven el caballo atacado: responden …d5 atacando al alfil. Después se instalan en e4.",
        "Against e5, Black does not move the attacked knight: …d5 hits the bishop instead. Then Black settles on e4.",
      ),
    ],
    tactics: [
      trick(
        "decoy",
        "e4 e5 Nf3 Nc6 Bc4 Nf6 Ng5 d5 exd5 Nxd5 Nxf7 Kxf7 Qf3+ Ke6 Nc3",
        10,
        "Ataque Fegatello. El caballo atrae al rey a f7 y Qf3+ ataca a la vez al rey y al caballo de d5. Para no perderlo, el rey debe salir a e6.",
        "The Fried Liver Attack. The knight draws the king to f7 and Qf3+ hits both king and d5 knight. To keep the knight, the king must walk to e6.",
      ),
    ],
    mistakes: [
      slip(
        "e4 e5 Nf3 Nc6 Bc4 Nf6 Ng5 h6",
        "Nxf7",
        "Atacar al caballo no detiene su captura en f7, donde golpea a la dama de d8 y a la torre de h8. La defensa era …d5.",
        "Attacking the knight does not stop it from taking on f7, where it hits the d8 queen and the h8 rook. …d5 was the defense.",
      ),
      slip(
        "e4 e5 Nf3 Nc6 Bc4 Nf6 Ng5 d5 exd5 Nxd5",
        "Nxf7 Kxf7 Qf3+",
        "Recuperar el peón parece natural, pero el caballo de d5 queda expuesto a Nxf7 y Qf3+. Con …Na5 las negras evitan ese ataque.",
        "Regaining the pawn looks natural, but the d5 knight is exposed to Nxf7 and Qf3+. With …Na5 Black avoids that attack.",
      ),
    ],
    plans: [
      plan(
        "w",
        "Si tienes el peón extra, enroca, juega d3 o d4 contra el peón de e4 y devuelve material si así frenas la iniciativa.",
        "If you hold the extra pawn, castle, play d3 or d4 against the e4 pawn, and give material back if it stops the initiative.",
      ),
      plan(
        "b",
        "Aprovecha la ventaja de desarrollo: …Bd6 o …Bc5, enroque y torres centrales antes de que las blancas terminen de salir.",
        "Use the lead in development: …Bd6 or …Bc5, castle, and centralize the rooks before White finishes developing.",
      ),
    ],
    difficulty: 2,
    prerequisites: ["piece-safety", "development-tempo", "initiative"],
  },
  {
    family: "Ruy Lopez",
    tier: "core",
    idea: t(
      "El alfil de b5 presiona al caballo de c6, que sostiene e5. La amenaza no es inmediata: es una presión que ayuda a preparar c3 y d4.",
      "The b5 bishop pressures the c6 knight, which holds e5. The threat is not immediate: it is pressure that helps prepare c3 and d4.",
    ),
    white: t(
      "Enroca, defiende e4 con Re1 y construye con c3 y d4. El alfil suele terminar en b3 o c2, donde vuelve a mirar al flanco de rey.",
      "Castle, guard e4 with Re1 and build with c3 and d4. The bishop often ends on b3 or c2, where it looks at the kingside again.",
    ),
    black: t(
      "…a6 y …b5 ganan espacio y liberan a c6. Alternativas: la Berlinesa …Nf6, que busca cambiar damas, o la Abierta con …Nxe4.",
      "…a6 and …b5 gain space and relieve c6. Alternatives are the Berlin …Nf6, which heads for a queen trade, or the Open with …Nxe4.",
    ),
    placement: [
      at(
        "w",
        "B",
        "b3",
        "Tras …a6 y …b5 queda en la diagonal hacia f7 y vigila d5.",
        "After …a6 and …b5 it sits on the diagonal to f7 and watches d5.",
      ),
      at(
        "w",
        "R",
        "e1",
        "Sostiene e4 para que c3 y d4 sean posibles.",
        "It holds e4 so that c3 and d4 become possible.",
      ),
      at(
        "w",
        "N",
        "g3",
        "Ruta clásica Nbd2-f1-g3: apunta a f5 y refuerza e4.",
        "The classic Nbd2-f1-g3 route: it eyes f5 and backs e4.",
      ),
      at(
        "b",
        "B",
        "e7",
        "Permite el enroque y quita fuerza a la columna e.",
        "It allows castling and blunts the e-file.",
      ),
      at(
        "b",
        "B",
        "b7",
        "Con …b5 jugado, presiona e4 desde la gran diagonal.",
        "Once …b5 is played, it presses e4 along the long diagonal.",
      ),
    ],
    squares: [
      sq(
        "e5",
        "El caballo de c6 lo defiende; toda la apertura pregunta si esa defensa resistirá d4.",
        "The c6 knight defends it; the whole opening asks whether that defense survives d4.",
      ),
      sq(
        "d4",
        "c3 la prepara. Si las negras cierran con …c5 y las blancas con d5, el juego pasa a los flancos.",
        "c3 prepares it. If Black meets it with …c5 and White closes with d5, play moves to the wings.",
      ),
      sq(
        "f5",
        "Destino soñado del caballo que viaja por f1 y g3.",
        "The dream square for the knight traveling through f1 and g3.",
      ),
    ],
    breaks: [
      push("w", "d4", "Presiona e5 cuando e4 ya está protegido.", "It pressures e5 once e4 is protected."),
      push(
        "b",
        "d5",
        "En la Abierta y en el gambito Marshall abre el juego antes de que las blancas se consoliden.",
        "In the Open and the Marshall Gambit it opens the game before White consolidates.",
      ),
      push(
        "w",
        "a4",
        "Ataca la cadena a6-b5 y puede abrir la columna a.",
        "It hits the a6-b5 chain and may open the a-file.",
      ),
    ],
    structures: ["pawn-chains", "doubled-pawns", "pawn-majorities"],
    continuations: [
      line(
        "e4 e5 Nf3 Nc6 Bb5 a6 Ba4 Nf6 O-O Be7 Re1 b5 Bb3 d6 c3 O-O h3",
        "Española Cerrada. h3 impide …Bg4 antes de jugar d4, y las negras eligen cómo recolocar el caballo de c6.",
        "The Closed Ruy Lopez. h3 stops …Bg4 before d4, and Black chooses how to regroup the c6 knight.",
      ),
      line(
        "e4 e5 Nf3 Nc6 Bb5 Nf6 O-O Nxe4 d4 Nd6 Bxc6 dxc6 dxe5 Nf5 Qxd8+ Kxd8",
        "Defensa Berlinesa. Las negras pierden el enroque y doblan peones, pero tienen la pareja de alfiles sin damas en el tablero.",
        "Berlin Defense. Black loses castling and has doubled pawns, but keeps the bishop pair with queens off.",
      ),
      line(
        "e4 e5 Nf3 Nc6 Bb5 a6 Bxc6 dxc6 O-O f6 d4 exd4 Nxd4 c5",
        "Variante del Cambio. Las blancas tienen mayoría sana en el flanco de rey; las negras, la pareja de alfiles.",
        "Exchange Variation. White has a healthy kingside majority; Black has the bishop pair.",
      ),
      line(
        "e4 e5 Nf3 Nc6 Bb5 a6 Ba4 Nf6 O-O Nxe4 d4 b5 Bb3 d5 dxe5 Be6",
        "Española Abierta. El caballo negro es activo en e4, pero d5 y las casillas c5 y d4 quedan bajo presión.",
        "The Open Ruy Lopez. Black's knight is active on e4, but d5 and the squares c5 and d4 come under pressure.",
      ),
    ],
    tactics: [
      trick(
        "trapped-piece",
        "e4 e5 Nf3 Nc6 Bb5 a6 Ba4 d6 d4 b5 Bb3 Nxd4 Nxd4 exd4 Qxd4 c5 Qd5 Be6 Qc6+ Bd7 Qd5 c4",
        15,
        "Trampa del Arca de Noé. Los peones ganan tiempos contra la dama y cierran la red: el alfil de b3 no tiene salida.",
        "The Noah's Ark Trap. The pawns gain time on the queen and close the net: the b3 bishop has no way out.",
      ),
      trick(
        "discovered-attack",
        "e4 e5 Nf3 Nc6 Bb5 Nf6 O-O Nxe4 Re1 Nd6 Nxe5 Nxb5 Nxc6+ Be7 Nxd8",
        12,
        "El caballo sale de e5 y descubre el jaque de la torre de e1. Como además ataca d8, gana la dama.",
        "The knight leaves e5 and uncovers a check from the e1 rook. Since it also attacks d8, it wins the queen.",
      ),
    ],
    mistakes: [
      slip(
        "e4 e5 Nf3 Nc6 Bb5 a6 Ba4 d6 d4 b5 Bb3 Nxd4 Nxd4 exd4 Qxd4",
        "c5",
        "La recaptura natural pierde el alfil: …c5 gana un tiempo contra la dama y …c4 encierra la pieza de b3. Antes convenía c3.",
        "The natural recapture loses the bishop: …c5 gains time on the queen and …c4 shuts in the b3 piece. c3 was the move first.",
      ),
      slip(
        "e4 e5 Nf3 Nc6 Bb5 Nf6 O-O Nxe4 Re1 Nd6 Nxe5 Nxb5",
        "Nxc6+",
        "Tomar el alfil olvida que el rey negro está en la columna de la torre. El jaque descubierto cuesta la dama; …Be7 o …Nxe5 eran correctas.",
        "Taking the bishop forgets that Black's king shares a file with the rook. The discovered check costs the queen; …Be7 or …Nxe5 was right.",
      ),
    ],
    plans: [
      plan(
        "w",
        "Con el centro cerrado por d5, combina a4 en el flanco de dama con la ruta de caballo hacia g3 y f5.",
        "With the center closed by d5, combine a4 on the queenside with the knight route to g3 and f5.",
      ),
      plan(
        "b",
        "Reagrupa el caballo con …Na5 y …c5, o con …Nb8-d7, y presiona e4 con …Bb7 y …Re8.",
        "Regroup the knight with …Na5 and …c5, or …Nb8-d7, and press e4 with …Bb7 and …Re8.",
      ),
    ],
    difficulty: 3,
    prerequisites: ["center-control", "pin", "strategic-planning"],
  },
  {
    family: "Scotch Game",
    tier: "core",
    idea: t(
      "Con d4 en la tercera jugada las blancas abren el centro sin preparación. A cambio de esa libertad, el caballo de d4 se vuelve un objetivo inmediato.",
      "With d4 on move three White opens the center without preparation. In return for that freedom, the d4 knight becomes an immediate target.",
    ),
    white: t(
      "Conserva la ventaja de espacio de e4 contra un peón en d6 o d7. Debes saber qué hacer cuando ataquen d4: Be3 y c3, Nb3, o el cambio en c6.",
      "Keep the space edge of e4 against a pawn on d6 or d7. Know what to do when d4 is hit: Be3 and c3, Nb3, or the exchange on c6.",
    ),
    black: t(
      "Toma en d4 y desarrolla con amenazas: …Bc5 ataca al caballo, …Nf6 ataca e4. No cambies en d4 solo para simplificar, porque la dama blanca queda bien allí.",
      "Take on d4 and develop with threats: …Bc5 hits the knight, …Nf6 hits e4. Do not trade on d4 just to simplify, because White's queen sits well there.",
    ),
    placement: [
      at(
        "w",
        "N",
        "d4",
        "Pieza central que presiona c6 y f5, pero necesita apoyo.",
        "A central piece that presses c6 and f5 but needs support.",
      ),
      at(
        "w",
        "B",
        "e3",
        "Defiende d4 y se opone al alfil de c5.",
        "It defends d4 and opposes the c5 bishop.",
      ),
      at("b", "B", "c5", "Ataca d4 y suma presión sobre f2.", "It attacks d4 and adds pressure on f2."),
      at(
        "b",
        "Q",
        "f6",
        "Se une al alfil contra d4 y amenaza f2.",
        "It joins the bishop against d4 and threatens f2.",
      ),
    ],
    squares: [
      sq(
        "d4",
        "El caballo blanco ocupa esta casilla y las negras apuntan a ella con c6, c5 y f6.",
        "White's knight stands here and Black aims at it from c6, c5 and f6.",
      ),
      sq(
        "e4",
        "Sin peón negro en e5, …Nf6 y …Bb4 lo atacan rápido.",
        "With no black pawn on e5, …Nf6 and …Bb4 attack it fast.",
      ),
      sq(
        "d5",
        "Tras Nxc6 bxc6, el peón c apoya aquí la ruptura negra.",
        "After Nxc6 bxc6, the c-pawn supports Black's break here.",
      ),
    ],
    breaks: [
      push(
        "b",
        "d5",
        "Tras el cambio en c6 disuelve el peón de e4 e iguala el centro.",
        "After the c6 exchange it dissolves the e4 pawn and equalizes the center.",
      ),
      push(
        "w",
        "e5",
        "En la variante Mieses gana espacio y expulsa al caballo de f6.",
        "In the Mieses Variation it gains space and kicks the f6 knight.",
      ),
      push(
        "w",
        "c4",
        "Con el caballo negro en d5, lo obliga a decidir de inmediato.",
        "With Black's knight on d5, it forces an immediate decision.",
      ),
    ],
    structures: ["doubled-pawns", "pawn-islands", "space-advantage"],
    continuations: [
      line(
        "e4 e5 Nf3 Nc6 d4 exd4 Nxd4 Bc5 Be3 Qf6 c3 Nge7 Bc4",
        "Variante Clásica: las negras acumulan piezas contra d4 y las blancas lo sostienen con Be3 y c3.",
        "Classical Variation: Black piles up on d4 and White holds it with Be3 and c3.",
      ),
      line(
        "e4 e5 Nf3 Nc6 d4 exd4 Nxd4 Nf6 Nxc6 bxc6 e5 Qe7 Qe2 Nd5 c4",
        "Variante Mieses: …Qe7 ataca e5 y Qe2 lo defiende, aunque ambas damas bloquean a sus alfiles.",
        "Mieses Variation: …Qe7 hits e5 and Qe2 guards it, though both queens block their bishops.",
      ),
      line(
        "e4 e5 Nf3 Nc6 d4 exd4 Nxd4 Nf6 Nc3 Bb4 Nxc6 bxc6 Bd3 d5",
        "Escocesa de los Cuatro Caballos. Las blancas defienden e4 con Bd3 y las negras igualan con …d5.",
        "Scotch Four Knights. White defends e4 with Bd3 and Black equalizes with …d5.",
      ),
      line(
        "e4 e5 Nf3 Nc6 d4 exd4 Bc4 Nf6 e5 d5 Bb5 Ne4 Nxd4",
        "Gambito Escocés: en vez de recuperar en d4, las blancas desarrollan. …d5 es la réplica clave a e5.",
        "Scotch Gambit: instead of regaining d4 at once, White develops. …d5 is the key answer to e5.",
      ),
    ],
    tactics: [
      trick(
        "discovered-attack",
        "e4 e5 Nf3 Nc6 d4 exd4 Nxd4 Bc5 Be3 Nf6 Nxc6 bxc6 Bxc5",
        10,
        "Al capturar en c6, el caballo abre la línea del alfil de e3 hacia c5. Las negras recuperan el caballo y pierden el alfil.",
        "By taking on c6 the knight opens the e3 bishop's line to c5. Black regains the knight and loses the bishop.",
      ),
      trick(
        "zwischenzug",
        "e4 e5 Nf3 Nc6 d4 exd4 Nxd4 Bc5 Nxc6 Qf6 Qd2 dxc6",
        9,
        "En vez de recapturar enseguida, …Qf6 amenaza mate en f2. Las blancas deben defenderse y las negras toman en c6 después.",
        "Instead of recapturing at once, …Qf6 threatens mate on f2. White must defend and Black takes on c6 next.",
      ),
    ],
    mistakes: [
      slip(
        "e4 e5 Nf3 Nc6 d4 exd4 Nxd4 Bc5 Be3 Nf6",
        "Nxc6 bxc6 Bxc5",
        "Desarrollar el caballo ignora que el de d4 tapa un ataque al alfil de c5. Nxc6 lo descubre y gana una pieza. …Qf6 mantiene todo defendido.",
        "Developing the knight ignores that the d4 knight hides an attack on the c5 bishop. Nxc6 uncovers it and wins a piece. …Qf6 keeps things defended.",
      ),
      slip(
        "e4 e5 Nf3 Nc6 d4 d6",
        "d5",
        "Sostener e5 con …d6 permite que el peón avance y expulse al caballo de c6. Las blancas ganan espacio gratis; …exd4 era la respuesta.",
        "Holding e5 with …d6 lets the pawn advance and evict the c6 knight. White gains space for free; …exd4 was the reply.",
      ),
    ],
    plans: [
      plan(
        "w",
        "Si las negras tienen peones doblados en c, fija los de c7 y c6 y juega contra c5. Usa tu peón extra del flanco de rey para avanzar f4.",
        "If Black has doubled c-pawns, restrain c7 and c6 and play against c5. Use your extra kingside pawn to advance f4.",
      ),
      plan(
        "b",
        "Usa la columna b abierta y la pareja de alfiles. Golpea e4 antes de que las blancas completen f4 y el enroque.",
        "Use the open b-file and your active bishops. Hit e4 before White completes f4 and castling.",
      ),
    ],
    difficulty: 2,
    prerequisites: ["center-control", "piece-safety"],
  },
  {
    family: "Vienna Game",
    tier: "core",
    idea: t(
      "Nc3 defiende e4 y, a diferencia de Nf3, deja libre el peón f. Por eso f4 es la idea que da carácter a la Vienesa.",
      "Nc3 defends e4 and, unlike Nf3, leaves the f-pawn free. That is why f4 is the idea that gives the Vienna its character.",
    ),
    white: t(
      "Elige entre el agresivo f4, el desarrollo con Bc4 y d3, o el fianchetto con g3. En las tres rutas vigila …d5, la mejor reacción negra.",
      "Choose between aggressive f4, development with Bc4 and d3, or the g3 fianchetto. In all three, watch for …d5, Black's best reaction.",
    ),
    black: t(
      "Juega …Nf6 y responde a f4 con …d5, no capturando en f4. Contra Bc4 tienes el recurso …Nxe4 seguido de …d5.",
      "Play …Nf6 and answer f4 with …d5 rather than taking on f4. Against Bc4 you have the resource …Nxe4 followed by …d5.",
    ),
    placement: [
      at(
        "w",
        "N",
        "c3",
        "Protege e4 y controla d5, donde las negras quieren romper.",
        "It protects e4 and controls d5, where Black wants to break.",
      ),
      at("w", "B", "c4", "Apunta a f7 y también frena …d5.", "It aims at f7 and also restrains …d5."),
      at(
        "w",
        "N",
        "f3",
        "Sale después de f4, atacando e5 y cubriendo h4 contra jaques de dama.",
        "It comes out after f4, covering h4 against queen checks.",
      ),
      at(
        "b",
        "N",
        "e4",
        "En la línea con f4 y …d5 ocupa esta casilla y presiona c3.",
        "In the f4 and …d5 line it occupies this square and presses c3.",
      ),
    ],
    squares: [
      sq(
        "e5",
        "f4 lo ataca. Si las negras toman en f4, un peón blanco llega aquí con tiempo.",
        "f4 attacks it. If Black takes on f4, a white pawn arrives here with tempo.",
      ),
      sq(
        "d5",
        "Es la casilla de la reacción central negra; Nc3 y Bc4 la discuten.",
        "It is the square of Black's central reaction; Nc3 and Bc4 contest it.",
      ),
      sq(
        "h4",
        "Tras f4, un jaque de dama desde aquí es posible hasta que juegues Nf3.",
        "After f4, a queen check from here is possible until you play Nf3.",
      ),
    ],
    breaks: [
      push(
        "w",
        "f4",
        "Ataca e5 y prepara la columna f para la torre tras el enroque.",
        "It attacks e5 and prepares the f-file for the rook after castling.",
      ),
      push(
        "b",
        "d5",
        "Responde en el centro a f4 y abre la diagonal del alfil de c8.",
        "It answers f4 in the center and opens the c8 bishop's diagonal.",
      ),
      push(
        "b",
        "f5",
        "Con un caballo en e4 y el centro fijo, lo sostiene.",
        "With a knight on e4 and a fixed center, it props the knight up.",
      ),
    ],
    structures: ["semi-open-files", "doubled-pawns", "center-control"],
    continuations: [
      line(
        "e4 e5 Nc3 Nf6 f4 d5 fxe5 Nxe4 Nf3 Be7 d4 O-O",
        "Línea principal con f4. El caballo de e4 es fuerte, pero el peón de e5 da espacio a las blancas.",
        "The main line with f4. The e4 knight is strong, but the e5 pawn gives White space.",
      ),
      line(
        "e4 e5 Nc3 Nf6 Bc4 Nc6 d3 Bb4",
        "Sin f4 se llega a una partida parecida a la Italiana, donde …Bb4 clava al caballo de c3.",
        "Without f4 the game resembles the Italian, with …Bb4 pinning the c3 knight.",
      ),
      line(
        "e4 e5 Nc3 Nf6 g3 d5 exd5 Nxd5 Bg2 Nxc3 bxc3",
        "Con g3 el alfil presiona d5 y b7. Los peones doblados de c abren la columna b para una torre.",
        "With g3 the bishop presses d5 and b7. The doubled c-pawns open the b-file for a rook.",
      ),
    ],
    tactics: [
      trick(
        "fork",
        "e4 e5 Nc3 Nf6 Bc4 Nxe4 Nxe4 d5 Bd3 dxe4 Bxe4",
        7,
        "Horquilla de peón: …d5 ataca al alfil de c4 y al caballo de e4. Las negras recuperan la pieza y eliminan el centro blanco.",
        "A pawn fork: …d5 attacks the c4 bishop and the e4 knight. Black regains the piece and removes White's center.",
      ),
      trick(
        "mating-patterns",
        "e4 e5 Nc3 Nc6 Bc4 Bc5 Qg4 Nf6 Qxg7 Rg8 Qxf7#",
        8,
        "La dama toma en g7 y ataca la torre. Si esta huye a g8, el alfil de c4 respalda el mate en f7.",
        "The queen takes on g7 and hits the rook. If it runs to g8, the c4 bishop supports mate on f7.",
      ),
    ],
    mistakes: [
      slip(
        "e4 e5 Nc3 Nf6 f4 exf4",
        "e5",
        "Aceptar el peón deja que e5 ataque al caballo de f6, que normalmente vuelve a g8. Las negras pierden varios tiempos; lo indicado es …d5.",
        "Taking the pawn lets e5 attack the f6 knight, which usually goes back to g8. Black loses several tempi; …d5 is the way.",
      ),
      slip(
        "e4 e5 Nc3 Nc6 Bc4 Bc5 Qg4 Nf6",
        "Qxg7",
        "Atacar a la dama con el caballo abandona g7. Tras Qxg7 la torre de h8 está atacada y f7 es débil. …g6 protege la casilla.",
        "Attacking the queen with the knight abandons g7. After Qxg7 the h8 rook is hit and f7 is weak. …g6 protects the square.",
      ),
      slip(
        "e4 e5 Nc3 Nf6 f4 d5 fxe5 Nxe4 d3 Nxc3 bxc3 d4 cxd4",
        "Qh4+ g3 Qxd4",
        "Tomar en d4 permite un jaque en h4. La dama vuelve a d4 atacando la torre de a1 y el peón de e5. Nf3 era más seguro.",
        "Taking on d4 allows a check on h4. The queen returns to d4 hitting the a1 rook and the e5 pawn. Nf3 was safer.",
      ),
    ],
    plans: [
      plan(
        "w",
        "Con el peón en e5, cambia o expulsa al caballo de e4 con Bd3 y usa la columna f contra el enroque negro.",
        "With a pawn on e5, trade or chase the e4 knight with Bd3 and use the f-file against Black's castled king.",
      ),
      plan(
        "b",
        "Sostén el caballo de e4 con …f5 o cámbialo en c3. Después ataca la base d4 con …c5.",
        "Support the e4 knight with …f5 or trade it on c3. Then attack the d4 base with …c5.",
      ),
    ],
    difficulty: 2,
    prerequisites: ["center-control", "king-safety", "initiative"],
  },
  {
    family: "King's Gambit",
    tier: "core",
    idea: t(
      "f4 ofrece un peón para apartar a e5 del centro y abrir la columna f. El costo es visible: la diagonal h4-e1 queda abierta hacia el rey blanco.",
      "f4 offers a pawn to pull e5 out of the center and open the f-file. The cost is visible: the h4-e1 diagonal opens toward White's king.",
    ),
    white: t(
      "Tras …exf4, juega Nf3 para impedir el jaque en h4 y después d4, Bc4 y enroque. Buscas desarrollo rápido y presión sobre f7.",
      "After …exf4, play Nf3 to stop the check on h4, then d4, Bc4 and castling. You want fast development and pressure on f7.",
    ),
    black: t(
      "Tienes tres respuestas sanas: tomar en f4, rehusar con …Bc5, o contraatacar con …d5. En todas conviene recordar el jaque …Qh4+.",
      "You have three sound replies: take on f4, decline with …Bc5, or counter with …d5. In all of them remember the check …Qh4+.",
    ),
    placement: [
      at(
        "w",
        "N",
        "f3",
        "Cubre h4 y apoya d4; es la pieza más urgente.",
        "It covers h4 and supports d4; it is the most urgent piece.",
      ),
      at("w", "B", "c4", "Se alinea con la columna f contra f7.", "It works with the f-file against f7."),
      at(
        "w",
        "R",
        "f1",
        "Tras el enroque aprovecha la columna que abrió el gambito.",
        "After castling it uses the file the gambit opened.",
      ),
      at(
        "b",
        "B",
        "c5",
        "Impide el enroque corto blanco, porque f4 dejó abierta la diagonal hacia g1.",
        "It prevents White's short castling, because f4 opened the diagonal to g1.",
      ),
    ],
    squares: [
      sq(
        "h4",
        "Desde aquí la dama negra da jaque si las blancas descuidan Nf3.",
        "From here Black's queen gives check if White neglects Nf3.",
      ),
      sq(
        "f7",
        "La columna f y el alfil de c4 convergen en este punto.",
        "The f-file and the c4 bishop converge on this point.",
      ),
      sq(
        "e5",
        "Si el peón negro desaparece de aquí, d4 da a las blancas el centro completo.",
        "If Black's pawn disappears from here, d4 gives White the whole center.",
      ),
    ],
    breaks: [
      push(
        "w",
        "d4",
        "Ocupa el centro y ataca el peón de f4 con el alfil de c1.",
        "It takes the center and opens the c1 bishop toward f4.",
      ),
      push(
        "b",
        "d5",
        "Devuelve un peón para desarrollar rápido y anular la iniciativa.",
        "It returns a pawn to develop fast and defuse the initiative.",
      ),
      push(
        "b",
        "g5",
        "Tras aceptar, defiende f4 y prepara …g4 contra el caballo.",
        "After accepting, it defends f4 and prepares …g4 against the knight.",
      ),
    ],
    structures: ["semi-open-files", "center-control"],
    continuations: [
      line(
        "e4 e5 f4 exf4 Nf3 g5 h4 g4 Ne5",
        "Las negras sostienen el peón extra. h4 rompe la cadena antes de que …Bg7 y …h6 la aseguren.",
        "Black holds the extra pawn. h4 breaks the chain before …Bg7 and …h6 secure it.",
      ),
      line(
        "e4 e5 f4 Bc5 Nf3 d6 c3 Nf6 d4 exd4 cxd4 Bb6",
        "Gambito rehusado: c3 y d4 construyen un gran centro, y las negras lo presionarán con piezas.",
        "Gambit declined: c3 and d4 build a big center, and Black will press it with pieces.",
      ),
      line(
        "e4 e5 f4 d5 exd5 exf4 Nf3 Nf6",
        "Las negras devuelven d5 a cambio de desarrollo. El peón de f4 aún dificulta la salida del alfil de c1.",
        "Black returns d5 for development. The f4 pawn still hinders the c1 bishop.",
      ),
    ],
    tactics: [
      trick(
        "fork",
        "e4 e5 f4 Bc5 fxe5 Qh4+ g3 Qxe4+ Qe2 Qxh1",
        5,
        "El jaque en h4 obliga a g3. La segunda captura con jaque en e4 ataca también la torre de h1, que cae.",
        "The check on h4 forces g3. The second check, on e4, also attacks the h1 rook, which falls.",
      ),
    ],
    mistakes: [
      slip(
        "e4 e5 f4 Bc5 fxe5",
        "Qh4+ g3 Qxe4+",
        "Ganar e5 cuesta una torre: …Qh4+ y …Qxe4+ explotan la diagonal que abrió f4. Nf3 desarrolla y cubre h4.",
        "Winning e5 costs a rook: …Qh4+ and …Qxe4+ exploit the diagonal f4 opened. Nf3 develops and covers h4.",
      ),
      slip(
        "e4 e5 f4 f6",
        "Bc4",
        "Defender e5 con el peón f abre la diagonal c4-g8. El alfil impide el enroque corto y f6 le quita al caballo su mejor casilla.",
        "Defending e5 with the f-pawn opens the c4-g8 diagonal. The bishop prevents short castling and f6 takes the knight's best square.",
      ),
      slip(
        "e4 e5 f4 exf4 d4",
        "Qh4+ Ke2",
        "El centro puede esperar un turno. Sin Nf3, …Qh4+ obliga al rey a e2, porque g3 perdería material.",
        "The center can wait one move. Without Nf3, …Qh4+ sends the king to e2, because g3 would lose material.",
      ),
    ],
    plans: [
      plan(
        "w",
        "Recupera el peón de f4 con el alfil de c1 si puedes, enroca y dobla la presión en la columna f. Evita cambiar damas mientras tengas un peón menos.",
        "Regain the f4 pawn with the c1 bishop if you can, castle and build pressure on the f-file. Avoid a queen trade while a pawn down.",
      ),
      plan(
        "b",
        "Devuelve el peón en el momento justo para terminar el desarrollo. El rey blanco algo expuesto sigue siendo tu ventaja en el medio juego.",
        "Return the pawn at the right time to finish development. White's slightly exposed king remains your asset in the middlegame.",
      ),
    ],
    difficulty: 3,
    prerequisites: ["king-safety", "initiative", "piece-development"],
  },
  {
    family: "King's Gambit Accepted",
    tier: "core",
    idea: t(
      "Las negras tienen un peón extra en f4 que estorba al alfil de c1. Las blancas tienen el centro libre para d4 y una columna f que aún no está abierta del todo.",
      "Black has an extra pawn on f4 that gets in the way of the c1 bishop. White has a free hand for d4 and an f-file that is not fully open yet.",
    ),
    white: t(
      "Nf3 es la entrada principal; contra …g5, socava la cadena con h4. No te apresures a recuperar f4: primero centro y rey.",
      "Nf3 is the main entry; against …g5, undermine the chain with h4. Do not rush to regain f4: center and king come first.",
    ),
    black: t(
      "Decide si defiendes f4 con …g5 o lo devuelves con …d5. Si eliges …g5, nunca lo sostengas con …f6, porque abre la diagonal h5-e8.",
      "Decide whether to defend f4 with …g5 or return it with …d5. If you choose …g5, never prop it up with …f6, because that opens the h5-e8 diagonal.",
    ),
    placement: [
      at(
        "w",
        "N",
        "e5",
        "En la variante Kieseritzky salta aquí tras …g4 y ataca f7 y g4.",
        "In the Kieseritzky it jumps here after …g4 and hits f7 and g4.",
      ),
      at(
        "w",
        "B",
        "c4",
        "Suma fuerza contra f7 y sale antes del enroque.",
        "It adds force against f7 and clears the way to castle.",
      ),
      at("b", "B", "d6", "Defiende f4 y ataca al caballo de e5.", "It defends f4 and attacks the e5 knight."),
      at(
        "b",
        "N",
        "f6",
        "Ataca e4 y apoya …d5 cuando hace falta devolver material.",
        "It attacks e4 and supports …d5 when returning material is wise.",
      ),
    ],
    squares: [
      sq(
        "f4",
        "El peón extra vive aquí; toda la partida mide si puede mantenerse.",
        "The extra pawn lives here; the whole game tests whether it can stay.",
      ),
      sq(
        "g5",
        "Punto de apoyo de la cadena negra. h4 lo ataca antes de que …h6 lo consolide.",
        "The base of Black's chain. h4 attacks it before …h6 consolidates.",
      ),
      sq("e5", "Avanzada blanca que mira a f7 y g4.", "A white outpost that eyes f7 and g4."),
    ],
    breaks: [
      push(
        "w",
        "h4",
        "Rompe la cadena g5-f4 mientras …Bg7 no está jugado.",
        "It breaks the g5-f4 chain before …Bg7 is in.",
      ),
      push(
        "w",
        "d4",
        "Toma el centro y descubre el alfil de c1 hacia f4.",
        "It takes the center and uncovers the c1 bishop toward f4.",
      ),
      push(
        "b",
        "d5",
        "Abre la diagonal del alfil de c8 y devuelve el peón con desarrollo.",
        "It opens the c8 bishop's diagonal and returns the pawn with development.",
      ),
    ],
    structures: ["pawn-chains", "semi-open-files"],
    continuations: [
      line(
        "e4 e5 f4 exf4 Nf3 g5 h4 g4 Ne5 Nf6 Bc4 d5 exd5 Bd6 d4",
        "Gambito Kieseritzky. Las negras devuelven un peón con …d5 y desarrollan rápido; su posición es algo más cómoda.",
        "Kieseritzky Gambit. Black returns a pawn with …d5 and develops fast; the black side is a bit more comfortable.",
      ),
      line(
        "e4 e5 f4 exf4 Nf3 d6 d4 g5 h4 g4 Ng1",
        "Defensa Fischer: …d6 quita e5 al caballo, que debe volver a g1. Las blancas confían en su centro.",
        "Fischer Defense: …d6 takes e5 from the knight, which must return to g1. White relies on the center.",
      ),
      line(
        "e4 e5 f4 exf4 Nf3 d5 exd5 Nf6 Bc4 Nxd5 O-O",
        "Defensa Moderna: las negras no se aferran al material y completan su desarrollo sin debilidades.",
        "Modern Defense: Black does not cling to material and develops without weaknesses.",
      ),
      line(
        "e4 e5 f4 exf4 Bc4 Nf6 Nc3 c6",
        "Gambito de Alfil: las blancas permiten el jaque en h4. …c6 prepara …d5 contra el alfil de c4.",
        "Bishop's Gambit: White allows the check on h4. …c6 prepares …d5 against the c4 bishop.",
      ),
    ],
    tactics: [
      trick(
        "tactical-sacrifice",
        "e4 e5 f4 exf4 Nf3 g5 h4 f6 Nxg5 fxg5 Qh5+ Ke7 Qxg5+ Ke8 Qh5+ Ke7 Qe5+ Kf7 Bc4+",
        8,
        "Con la diagonal h5-e8 abierta, el caballo se entrega en g5. La dama persigue al rey, ataca la torre de h8 desde e5 y el alfil se une con jaque.",
        "With the h5-e8 diagonal open, the knight gives itself up on g5. The queen hunts the king, hits the h8 rook from e5, and the bishop joins with check.",
      ),
    ],
    mistakes: [
      slip(
        "e4 e5 f4 exf4 Nf3 g5 h4 f6",
        "Nxg5",
        "Este peón no defiende de verdad a g5, porque capturar el caballo abre el jaque en h5. Las negras debían avanzar …g4.",
        "This pawn does not really defend g5, because taking the knight opens the check on h5. Black had to push …g4.",
      ),
      slip(
        "e4 e5 f4 exf4 Nf3 Bc5",
        "d4 Bb6 Bxf4",
        "El alfil no cumple función en c5 una vez que e5 desapareció. d4 lo expulsa y abre el ataque sobre f4.",
        "The bishop has no job on c5 once e5 is gone. d4 kicks it and opens the attack on f4.",
      ),
    ],
    plans: [
      plan(
        "w",
        "Presiona f4 y f7 al mismo tiempo. Si las negras avanzaron …g4, el flanco de rey negro tiene huecos en f5, h5 y f6 para tus piezas.",
        "Press f4 and f7 at the same time. If Black has played …g4, the kingside has holes on f5, h5 and f6 for your pieces.",
      ),
      plan(
        "b",
        "Completa …Bd6, enroque y …Re8 contra e4 o e5. En el final, tu mayoría del flanco de rey vale mucho.",
        "Complete …Bd6, castling and …Re8 down the e-file. In an endgame your kingside majority is worth a lot.",
      ),
    ],
    difficulty: 4,
    prerequisites: ["king-safety", "initiative", "pawn-chains"],
  },
  {
    family: "King's Gambit Declined",
    tier: "core",
    idea: t(
      "Las negras no toman en f4 y hacen que ese avance parezca una debilidad. Con …Bc5 ocupan la diagonal hacia g1; con …d5 abren el centro.",
      "Black does not take on f4 and tries to make that push look like a weakness. With …Bc5 Black takes the diagonal to g1; with …d5 Black opens the center.",
    ),
    white: t(
      "No captures en e5 sin revisar …Qh4+. Juega Nf3, elige entre Nc3 y c3 con d4, y busca cambiar el alfil de c5 para poder enrocar.",
      "Do not capture on e5 without checking …Qh4+. Play Nf3, choose between Nc3 and c3 with d4, and look to trade the c5 bishop so you can castle.",
    ),
    black: t(
      "En la Clásica apoya e5 con …d6 y conserva el alfil de c5. En el contragambito Falkbeer entregas un peón para clavar una cuña en e4.",
      "In the Classical, back e5 with …d6 and keep the c5 bishop. In the Falkbeer Countergambit you give a pawn to plant a wedge on e4.",
    ),
    placement: [
      at(
        "b",
        "B",
        "c5",
        "Controla g1 e impide el enroque corto mientras siga ahí.",
        "It controls g1 and prevents short castling while it stays there.",
      ),
      at(
        "b",
        "B",
        "g4",
        "Clava al caballo de f3, que vigila d4 y h4.",
        "It pins the f3 knight, which watches d4 and h4.",
      ),
      at(
        "w",
        "N",
        "a4",
        "Desde c3 viaja aquí para cambiar el alfil de c5.",
        "From c3 it goes here to trade the c5 bishop.",
      ),
      at("w", "N", "f3", "Cubre h4 y ataca e5.", "It covers h4 and attacks e5."),
    ],
    squares: [
      sq(
        "g1",
        "El alfil de c5 la domina y retiene al rey blanco en el centro.",
        "The c5 bishop controls it and keeps White's king in the center.",
      ),
      sq(
        "e4",
        "En el Falkbeer, un peón negro aquí quita f3 al caballo blanco.",
        "In the Falkbeer, a black pawn here takes f3 from White's knight.",
      ),
      sq(
        "d4",
        "Con c3 y d4 las blancas cierran la diagonal del alfil de c5.",
        "With c3 and d4 White shuts the c5 bishop's diagonal.",
      ),
    ],
    breaks: [
      push(
        "w",
        "d4",
        "Apoyado por c3, corta la diagonal c5-g1.",
        "Backed by c3, it cuts the c5-g1 diagonal.",
      ),
      push(
        "w",
        "d3",
        "Contra el Falkbeer ataca la cuña de e4 antes de que se afirme.",
        "Against the Falkbeer it hits the e4 wedge before it settles.",
      ),
      push(
        "b",
        "d5",
        "Convierte la oferta de f4 en un contragambito central.",
        "It turns the f4 offer into a central countergambit.",
      ),
    ],
    structures: ["center-control", "semi-open-files"],
    continuations: [
      line(
        "e4 e5 f4 Bc5 Nf3 d6 Nc3 Nf6 Bc4 Nc6 d3",
        "Desarrollo natural de ambos. La amenaza Na4 obliga a las negras a decidir qué hacer con su alfil de c5.",
        "Natural development for both. The idea Na4 makes Black decide what to do with the c5 bishop.",
      ),
      line(
        "e4 e5 f4 d5 exd5 e4 d3 Nf6 dxe4 Nxe4 Nf3",
        "Contragambito Falkbeer. d3 elimina la cuña y las negras juegan por actividad con un peón menos.",
        "Falkbeer Countergambit. d3 removes the wedge and Black plays for activity a pawn down.",
      ),
      line(
        "e4 e5 f4 d6 Nf3 exf4 d4",
        "Un rechazo provisional: tras …d6 las negras toman después y pasan a una defensa del gambito aceptado.",
        "A provisional refusal: after …d6 Black takes a move later and transposes to a defense of the accepted gambit.",
      ),
    ],
    tactics: [
      trick(
        "fork",
        "e4 e5 f4 d5 fxe5 Qh4+ g3 Qxe4+ Qe2 Qxh1",
        5,
        "El jaque en h4 fuerza g3, que abre la diagonal de e4 a h1. Por eso …Qxe4+ ataca al rey y a la torre.",
        "The check on h4 forces g3, which opens the diagonal from e4 to h1. That is why …Qxe4+ hits king and rook.",
      ),
    ],
    mistakes: [
      slip(
        "e4 e5 f4 d5 fxe5",
        "Qh4+ g3 Qxe4+",
        "Capturar el peón equivocado pierde una torre. exd5 abre el centro sin permitir …Qxe4+.",
        "Capturing the wrong pawn loses a rook. exd5 opens the center without allowing …Qxe4+.",
      ),
      slip(
        "e4 e5 f4 Bc5 Nf3 d6 fxe5 dxe5 Nxe5",
        "Qh4+",
        "El caballo de f3 era el guardián de h4. Al irse a e5, la dama entra con jaque y otra vez caen e4 y h1. Bc4 o c3 siguen el plan.",
        "The f3 knight was guarding h4. Once it goes to e5, the queen enters with check and e4 and h1 fall again. Bc4 or c3 keep to the plan.",
      ),
    ],
    plans: [
      plan(
        "w",
        "Neutraliza el alfil de c5 con Na4 o con c3 y d4. Solo después enroca y usa la columna f.",
        "Neutralize the c5 bishop with Na4 or with c3 and d4. Only then castle and use the f-file.",
      ),
      plan(
        "b",
        "Clava en g4 y salta a d4 con el caballo antes de que c3 lo impida. Si el rey blanco sigue en e1, abre el centro.",
        "Pin from g4 and jump to d4 with the knight before c3 stops it. If White's king is still on e1, open the center.",
      ),
    ],
    difficulty: 3,
    prerequisites: ["king-safety", "checks-captures-threats"],
  },
  {
    family: "Four Knights Game",
    tier: "core",
    idea: t(
      "Los cuatro caballos se enfrentan en torno a e4 y e5, con ambos peones defendidos una vez. La simetría solo se rompe cuando alguien elige Bb5, d4 o …Nd4.",
      "All four knights face each other around e4 and e5, with each pawn defended once. The symmetry only breaks when someone chooses Bb5, d4 or …Nd4.",
    ),
    white: t(
      "Bb5 presiona c6 como en la Española; d4 pasa a la Escocesa; g3 es más lento. Evita Bc4, porque permite …Nxe4 y …d5.",
      "Bb5 presses c6 as in the Ruy Lopez; d4 heads into the Scotch; g3 is slower. Avoid Bc4, because it allows …Nxe4 and …d5.",
    ),
    black: t(
      "Puedes copiar con …Bb4 durante unas jugadas o romper la simetría con …Nd4 contra Bb5. Busca …d5 en cuanto e4 esté poco protegido.",
      "You can copy with …Bb4 for a few moves or break the symmetry with …Nd4 against Bb5. Look for …d5 as soon as e4 is thinly guarded.",
    ),
    placement: [
      at(
        "w",
        "B",
        "b5",
        "Presiona al caballo de c6, defensor de e5.",
        "It pressures the c6 knight, the defender of e5.",
      ),
      at(
        "w",
        "B",
        "g5",
        "Tras d3 clava al caballo de f6 y prepara Nd5.",
        "After d3 it pins the f6 knight and prepares Nd5.",
      ),
      at(
        "b",
        "B",
        "b4",
        "Refleja la presión: ataca al caballo de c3, defensor de e4.",
        "It mirrors the pressure: it attacks the c3 knight, the defender of e4.",
      ),
      at(
        "b",
        "N",
        "d4",
        "Contra Bb5 ataca al alfil y evita la presión sobre c6.",
        "Against Bb5 it attacks the bishop and avoids the pressure on c6.",
      ),
    ],
    squares: [
      sq(
        "d5",
        "Un caballo blanco aquí aprovecha la clavada desde g5; un peón negro aquí libera la partida.",
        "A white knight here exploits the pin from g5; a black pawn here frees the game.",
      ),
      sq(
        "d4",
        "Casilla del salto negro y de la ruptura blanca.",
        "The square of Black's jump and White's break.",
      ),
      sq(
        "e4",
        "El caballo de c3 lo defiende, así que …Bb4 crea una amenaza real.",
        "The c3 knight defends it, so …Bb4 creates a real threat.",
      ),
    ],
    breaks: [
      push(
        "w",
        "d4",
        "Abre el centro antes de que las negras enroquen.",
        "It opens the center before Black castles.",
      ),
      push(
        "b",
        "d5",
        "Cambia el peón de e4 y abre los dos alfiles negros.",
        "It trades off the e4 pawn and opens both black bishops.",
      ),
    ],
    structures: ["doubled-pawns", "center-control"],
    continuations: [
      line(
        "e4 e5 Nf3 Nc6 Nc3 Nf6 Bb5 Bb4 O-O O-O d3 d6 Bg5",
        "Española de los Cuatro Caballos. La copia termina con Bg5: si las negras repiten …Bg4, Nd5 llega primero.",
        "Spanish Four Knights. The copying ends with Bg5: if Black repeats with …Bg4, Nd5 comes first.",
      ),
      line(
        "e4 e5 Nf3 Nc6 Nc3 Nf6 Bb5 Nd4 Ba4 Bc5 Nxe5 O-O",
        "Contraataque Rubinstein: las negras dan e5 y obtienen piezas activas contra d4 y f2.",
        "Rubinstein Countergambit: Black gives e5 and gets active pieces aimed at f2.",
      ),
      line(
        "e4 e5 Nf3 Nc6 Nc3 Nf6 d4 exd4 Nxd4 Bb4 Nxc6 bxc6 Bd3 d5",
        "Transposición a la Escocesa. …Bb4 presiona e4 y …d5 lo liquida.",
        "A transposition to the Scotch. …Bb4 presses e4 and …d5 liquidates it.",
      ),
      line(
        "e4 e5 Nf3 Nc6 Nc3 Nf6 g3 d5 exd5 Nxd5 Bg2 Nxc3 bxc3",
        "Con g3 el alfil actúa sobre d5 y c6. Las negras ganan espacio central con …d5 enseguida.",
        "With g3 the bishop works on d5 and c6. Black takes central space with …d5 right away.",
      ),
    ],
    tactics: [
      trick(
        "fork",
        "e4 e5 Nf3 Nc6 Nc3 Nf6 Bc4 Nxe4 Nxe4 d5 Bd3 dxe4 Bxe4 Bd6",
        7,
        "…Nxe4 entrega un caballo por un momento. La horquilla …d5 lo recupera y deja a las negras con juego fácil.",
        "…Nxe4 gives a knight for a moment. The fork …d5 wins it back and leaves Black with easy play.",
      ),
    ],
    mistakes: [
      slip(
        "e4 e5 Nf3 Nc6 Nc3 Nf6 Nxe5",
        "Nxe5 d4",
        "Gambito Halloween: un caballo por un peón y avances centrales. El centro impresiona, pero el material no vuelve si las negras retroceden con calma.",
        "The Halloween Gambit: a knight for one pawn and central pushes. The center looks big, but the material does not return if Black retreats calmly.",
      ),
      slip(
        "e4 e5 Nf3 Nc6 Nc3 Nf6 d4 exd4 Nxd4 Nxe4",
        "Nxe4 Qe7 f3 d5 Bb5",
        "Las negras recuperan la pieza con la clavada en la columna e, pero gastan jugadas de dama. Bb5 explota el retraso; …Bb4 era mejor.",
        "Black regains the piece through the e-file pin but spends queen moves. Bb5 exploits the delay; …Bb4 was better.",
      ),
    ],
    plans: [
      plan(
        "w",
        "En la línea con Bb5 y Bg5, busca Nd5 o cambia en f6 para doblar peones frente al rey negro.",
        "In the Bb5 and Bg5 line, look for Nd5 or trade on f6 to double pawns in front of Black's king.",
      ),
      plan(
        "b",
        "Cambia en c3 antes de que llegue Nd5. Después rompe la clavada con …Qe7 y …Nd8-e6.",
        "Trade on c3 before Nd5 arrives. Then break the pin with …Qe7 and …Nd8-e6.",
      ),
    ],
    difficulty: 1,
    prerequisites: ["piece-development", "piece-safety"],
  },
  {
    family: "Sicilian Defense",
    tier: "core",
    idea: t(
      "…c5 disputa d4 con un peón lateral. Si las blancas juegan d4 y se cambian peones, las negras conservan dos peones centrales y la columna c; las blancas, espacio y desarrollo.",
      "…c5 contests d4 with a wing pawn. If White plays d4 and pawns are traded, Black keeps two center pawns and the c-file; White gets space and faster development.",
    ),
    white: t(
      "En la Siciliana Abierta usa tu ventaja de desarrollo pronto: ataque en el flanco de rey o presión sobre d6. Si prefieres menos teoría, están Bb5, c3 y Nc3.",
      "In the Open Sicilian use your lead in development soon: a kingside attack or pressure on d6. For less theory there are Bb5, c3 and Nc3.",
    ),
    black: t(
      "Presiona por la columna c hacia c3 y c4, expande con …a6 y …b5, y calcula siempre si …d5 funciona. Ese avance suele liberar todas tus piezas.",
      "Press down the c-file toward c3 and c4, expand with …a6 and …b5, and always check whether …d5 works. That push often frees all your pieces.",
    ),
    placement: [
      at(
        "w",
        "N",
        "d4",
        "Centraliza y mira a b5, c6, e6 y f5, casillas de muchos sacrificios sicilianos.",
        "It centralizes and eyes b5, c6, e6 and f5, squares of many Sicilian sacrifices.",
      ),
      at(
        "b",
        "N",
        "f6",
        "Ataca e4 y obliga a Nc3, lo que impide a las blancas jugar c4.",
        "It hits e4 and invites Nc3, which stops White from playing c4.",
      ),
      at(
        "b",
        "R",
        "c8",
        "Usa la columna semiabierta contra c3 y c2.",
        "It uses the half-open file against c3 and c2.",
      ),
      at("b", "Q", "c7", "Vigila e5 y refuerza la columna c.", "It watches e5 and supports the c-file."),
    ],
    squares: [
      sq(
        "d5",
        "Si las negras la ocupan con un peón, igualan. Si la controla un caballo blanco, sufren.",
        "If Black gets a pawn there, the game is level. If a white knight controls it, Black suffers.",
      ),
      sq(
        "c4",
        "Punto de entrada para un caballo o una torre negra tras el cambio en d4.",
        "An entry point for a black knight or rook after the d4 exchange.",
      ),
      sq(
        "e6",
        "Con un peón aquí, las blancas lo atacan con Bc4, f5 o un sacrificio.",
        "With a pawn here, White attacks it with Bc4, f5 or a sacrifice.",
      ),
    ],
    breaks: [
      push(
        "b",
        "d5",
        "La ruptura liberadora: elimina e4 y activa los alfiles.",
        "The freeing break: it removes e4 and activates the bishops.",
      ),
      push(
        "b",
        "b5",
        "Gana espacio y prepara …b4 contra el caballo de c3.",
        "It gains space and prepares …b4 against the c3 knight.",
      ),
      push(
        "w",
        "e5",
        "Expulsa al caballo de f6 cuando las negras aún no han enrocado.",
        "It evicts the f6 knight while Black is still uncastled.",
      ),
    ],
    structures: ["sicilian-structures", "semi-open-files", "backward-pawns"],
    continuations: [
      line(
        "e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 a6",
        "Siciliana Abierta con …d6. Desde aquí las negras eligen entre …e5 y …e6 según el plan blanco.",
        "The Open Sicilian with …d6. From here Black chooses between …e5 and …e6 depending on White's setup.",
      ),
      line(
        "e4 c5 Nf3 e6 d4 cxd4 Nxd4 Nc6 Nc3 Qc7",
        "Sistema Taimanov: las negras retrasan …Nf6 y …d6 para mantener abierta la salida del alfil de f8.",
        "Taimanov system: Black delays …Nf6 and …d6 to keep the f8 bishop's options open.",
      ),
      line(
        "e4 c5 Nf3 Nc6 d4 cxd4 Nxd4 Nf6 Nc3 e5 Ndb5 d6",
        "Sveshnikov: las negras aceptan un hueco en d5 a cambio de tiempo y actividad.",
        "Sveshnikov: Black accepts a hole on d5 in return for time and activity.",
      ),
      line(
        "e4 c5 Nf3 Nc6 Bb5 g6 O-O Bg7 Re1",
        "Rossolimo: las blancas evitan la Abierta y consideran Bxc6 para doblar peones.",
        "Rossolimo: White avoids the Open Sicilian and considers Bxc6 to double pawns.",
      ),
    ],
    tactics: [
      trick(
        "removing-defender",
        "e4 c5 d4 cxd4 c3 dxc3 Nxc3 Nc6 Nf3 e6 Bc4 Qc7 O-O Nf6 Qe2 Ng4 h3 Nd4",
        17,
        "Trampa Siberiana contra el gambito Morra. …Nd4 ataca a la dama de e2 y al caballo de f3, que ayuda a guardar h2.",
        "The Siberian Trap against the Morra Gambit. …Nd4 attacks the e2 queen and the f3 knight, which helps guard h2.",
      ),
      trick(
        "deflection",
        "e4 c5 Nf3 Nc6 d4 cxd4 Nxd4 Nf6 Nc3 d6 Bc4 g6 Nxc6 bxc6 e5 dxe5 Bxf7+ Kxf7 Qxd8",
        16,
        "Al capturar en e5 se abre la columna d. Bxf7+ aparta al rey de d8 y la dama negra queda sin defensa.",
        "Taking on e5 opens the d-file. Bxf7+ pulls the king away from d8 and Black's queen is left undefended.",
      ),
    ],
    mistakes: [
      slip(
        "e4 c5 Bc4 Nc6 Qf3",
        "e6",
        "La amenaza en f7 se detiene con …e6, que además encierra al alfil de c4. La dama de f3 estorba al caballo y recibirá …Ne5 o …Nd4.",
        "The threat on f7 is stopped by …e6, which also blunts the c4 bishop. The f3 queen blocks the knight and will face …Ne5 or …Nd4.",
      ),
      slip(
        "e4 c5 Nf3 Nc6 d4 cxd4 Nxd4 Nf6 Nc3 d6 Bc4 g6 Nxc6 bxc6 e5 dxe5",
        "Bxf7+",
        "Tomar en e5 pierde la dama por la desviación del rey. …Ng4 mantiene el equilibrio porque también ataca e5.",
        "Taking on e5 loses the queen to a deflection of the king. …Ng4 keeps the game going because it also attacks e5.",
      ),
    ],
    plans: [
      plan(
        "w",
        "Con enroques opuestos, avanza g4 y h4 contra el rey negro. Con enroque corto, usa f4-f5 o instala una pieza en d5.",
        "With opposite-side castling, push g4 and h4 at Black's king. With short castling, use f4-f5 or plant a piece on d5.",
      ),
      plan(
        "b",
        "Coloca torres en c8 y d8, ataca c3 y busca el final: la mayoría central y la columna c te favorecen cuando se cambian damas.",
        "Put rooks on c8 and d8, attack c3 and aim for endgames: the central majority and the c-file help you once queens are gone.",
      ),
    ],
    difficulty: 3,
    prerequisites: ["center-control", "semi-open-files", "piece-development"],
  },
  {
    family: "Sicilian Defense",
    variation: "Najdorf Variation",
    tier: "core",
    idea: t(
      "…a6 parece lenta, pero quita b5 a los caballos y al alfil blanco. Así las negras pueden jugar …e5 sin temer un jaque o un salto a b5, y luego expandir con …b5.",
      "…a6 looks slow, but it takes b5 from White's knights and bishop. Black can then play …e5 without fearing a check or a jump to b5, and later expand with …b5.",
    ),
    white: t(
      "Elige tu sistema: Be2 posicional, Bg5 y Be3 con enroque largo, o Bc4 contra e6. En todos importa quién controla d5.",
      "Choose your system: positional Be2, Bg5 or Be3 with long castling, or Bc4 against e6. In all of them the question is who controls d5.",
    ),
    black: t(
      "Contra Be2 y Be3, …e5 gana tiempo atacando d4. Contra Bg5 y Bc4 usa …e6, porque un hueco en d5 sería demasiado serio.",
      "Against Be2 and Be3, …e5 gains time on d4. Against Bg5 and Bc4 use …e6, because a hole on d5 would be too serious.",
    ),
    placement: [
      at(
        "w",
        "N",
        "b3",
        "Se retira aquí tras …e5 y vigila a5 y c5.",
        "It retreats here after …e5 and keeps an eye on a5 and c5.",
      ),
      at("w", "B", "e3", "Apoya Qd2, f3 y el avance g4.", "It supports Qd2, f3 and the g4 push."),
      at(
        "b",
        "B",
        "e6",
        "Con …e5 jugado, disputa d5 y mira a c4.",
        "Once …e5 is played, it contests d5 and looks at c4.",
      ),
      at(
        "b",
        "N",
        "d7",
        "Desde aquí apoya …Nb6, …Nc5 y no tapa la columna c.",
        "From here it supports …Nb6 and …Nc5 without blocking the c-file.",
      ),
    ],
    squares: [
      sq(
        "d5",
        "Tras …e5 no hay peón negro que la controle, así que las piezas deben hacerlo.",
        "After …e5 no black pawn controls it, so pieces must do the job.",
      ),
      sq(
        "b5",
        "…a6 la niega a las blancas y la prepara para el peón negro.",
        "…a6 denies it to White and prepares it for Black's pawn.",
      ),
      sq(
        "e6",
        "En las líneas con …e6 es el objetivo de Bc4, f4-f5 y sacrificios.",
        "In the …e6 lines it is the target of Bc4, f4-f5 and sacrifices.",
      ),
    ],
    breaks: [
      push(
        "b",
        "e5",
        "Expulsa al caballo de d4 y ocupa el centro a cambio de d5.",
        "It evicts the d4 knight and takes the center in exchange for d5.",
      ),
      push("b", "b5", "Abre el flanco de dama y amenaza …b4.", "It opens the queenside and threatens …b4."),
      push(
        "w",
        "g4",
        "Expulsa al caballo de f6, defensor de d5 y del enroque.",
        "It drives off the f6 knight, defender of d5 and of the castled king.",
      ),
      push(
        "w",
        "f4",
        "Presiona e5 o prepara e5 si las negras jugaron …e6.",
        "It presses e5, or prepares e5 if Black chose …e6.",
      ),
    ],
    structures: ["sicilian-structures", "backward-pawns"],
    continuations: [
      line(
        "e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 a6 Be2 e5 Nb3 Be7 O-O O-O",
        "Línea posicional: d6 queda retrasado y las negras lo compensan con control de d5 y juego en la columna c.",
        "The positional line: d6 is backward and Black makes up for it by controlling d5 and playing on the c-file.",
      ),
      line(
        "e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 a6 Bg5 e6 f4 Be7 Qf3 Qc7 O-O-O Nbd7",
        "La línea principal de Bg5. Las blancas preparan g4 y e5; las negras responden con …b5 y …Bb7.",
        "The main Bg5 line. White prepares g4 and e5; Black answers with …b5 and …Bb7.",
      ),
      line(
        "e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 a6 Be3 e5 Nb3 Be6 f3 Be7 Qd2 O-O O-O-O",
        "Ataque Inglés: enroques opuestos. g4 y h4 compiten contra …b5, …a5 y …a4.",
        "English Attack: opposite-side castling. g4 and h4 race against …b5, …a5 and …a4.",
      ),
      line(
        "e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 a6 Bc4 e6 Bb3 b5 O-O Be7",
        "Contra Bc4, las negras cierran la diagonal con …e6 y ganan espacio. Las blancas buscarán f4-f5.",
        "Against Bc4, Black shuts the diagonal with …e6 and gains space. White will look for f4-f5.",
      ),
    ],
    tactics: [
      trick(
        "double-attack",
        "e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 a6 Bc4 Nxe4 Qh5 d5 Bxd5",
        12,
        "La dama en h5 amenaza mate en f7. …d5 cierra la diagonal un instante, pero el alfil captura y renueva la amenaza mientras ataca e4.",
        "The queen on h5 threatens mate on f7. …d5 shuts the diagonal briefly, but the bishop takes and renews the threat while hitting e4.",
      ),
    ],
    mistakes: [
      slip(
        "e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 a6 Bg5 e5",
        "Nf5",
        "Con el alfil en g5, el caballo de f6 ya no puede cuidar d5 con libertad. Nf5 aprovecha el hueco y presiona d6; aquí corresponde …e6.",
        "With the bishop on g5, the f6 knight can no longer guard d5 freely. Nf5 uses the new weaknesses and presses d6; …e6 belongs here.",
      ),
      slip(
        "e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 a6 Bc4 Nxe4",
        "Qh5",
        "El peón está envenenado porque f7 queda atacado por alfil y dama. En vez de recuperar en e4, Qh5 amenaza mate y gana material.",
        "The pawn is poisoned because bishop and queen converge on f7. Instead of retaking on e4, Qh5 threatens mate and wins material.",
      ),
    ],
    plans: [
      plan(
        "w",
        "Cambia los defensores de d5, por ejemplo con Bg5xf6, y coloca allí un caballo. Con enroque largo, prioriza g4-g5.",
        "Trade the defenders of d5, for example with Bg5xf6, and put a knight there. With long castling, make g4-g5 the priority.",
      ),
      plan(
        "b",
        "Juega …b5-b4 o …Rc8 con …Nb6-c4. Si …d5 es posible, casi siempre resuelve el peón retrasado de d6.",
        "Play …b5-b4 or …Rc8 with …Nb6-c4. If …d5 is possible, it nearly always solves the backward d6 pawn.",
      ),
    ],
    difficulty: 4,
    prerequisites: ["sicilian-structures", "weak-squares", "calculation-trees"],
  },
  {
    family: "Sicilian Defense",
    variation: "Dragon Variation",
    tier: "core",
    idea: t(
      "El alfil de g7 recorre la gran diagonal hasta c3 y b2. Es la mejor pieza negra en ataque y defensa, y por eso las blancas quieren cambiarla con Bh6.",
      "The g7 bishop sweeps the long diagonal down to c3 and b2. It is Black's best piece in attack and defense, which is why White wants to trade it with Bh6.",
    ),
    white: t(
      "El Ataque Yugoslavo combina Be3, f3, Qd2 y enroque largo con h4-h5. Si no quieres esa carrera, Be2 y enroque corto llevan a un juego más tranquilo.",
      "The Yugoslav Attack combines Be3, f3, Qd2 and long castling with h4-h5. If you do not want that race, Be2 and short castling lead to calmer play.",
    ),
    black: t(
      "Usa la columna c: …Rc8, …Ne5 y …Nc4. El sacrificio de torre en c3 es un recurso habitual, y …d5 castiga a las blancas si no controlan esa casilla.",
      "Use the c-file: …Rc8, …Ne5 and …Nc4. The rook sacrifice on c3 is a common resource, and …d5 punishes White if that square is not controlled.",
    ),
    placement: [
      at(
        "b",
        "B",
        "g7",
        "Controla e5 y d4 y presiona b2 cuando se abre la diagonal.",
        "It controls e5 and d4 and presses b2 when the diagonal opens.",
      ),
      at(
        "b",
        "R",
        "c8",
        "Apunta a c3; desde aquí nace el sacrificio de calidad.",
        "It aims at c3; the exchange sacrifice starts here.",
      ),
      at(
        "w",
        "Q",
        "d2",
        "Forma batería con el alfil de e3 para jugar Bh6.",
        "It forms a battery with the e3 bishop to play Bh6.",
      ),
      at(
        "w",
        "B",
        "b3",
        "Frena …d5 y mira a f7 desde un lugar protegido.",
        "It restrains …d5 and eyes f7 from a protected spot.",
      ),
    ],
    squares: [
      sq(
        "h6",
        "Entrada blanca para cambiar al alfil de g7.",
        "White's entry point for trading the g7 bishop.",
      ),
      sq(
        "c4",
        "Un caballo negro aquí ataca a la dama de d2, al alfil de e3 y a b2.",
        "A black knight here hits the d2 queen, the e3 bishop and b2.",
      ),
      sq(
        "d5",
        "Bc4 existe sobre todo para impedir el avance negro en esta casilla.",
        "Bc4 exists mostly to stop Black's push on this square.",
      ),
    ],
    breaks: [
      push(
        "w",
        "h4",
        "Prepara h5 para abrir la columna h contra el rey.",
        "It prepares h5 to open the h-file against the king.",
      ),
      push(
        "b",
        "d5",
        "Si las blancas omiten Bc4, abre el centro y revela el alfil de g7.",
        "If White omits Bc4, it opens the center and unleashes the g7 bishop.",
      ),
      push(
        "w",
        "g4",
        "Impide que …h5 bloquee el ataque y expulsa al caballo de f6.",
        "It works against a …h5 blockade and chases the f6 knight.",
      ),
    ],
    structures: ["sicilian-structures", "semi-open-files"],
    continuations: [
      line(
        "e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 g6 Be3 Bg7 f3 O-O Qd2 Nc6 Bc4 Bd7 O-O-O Rc8 Bb3 Ne5",
        "Ataque Yugoslavo. Las negras preparan …Nc4 y las blancas h4-h5: cada tiempo cuenta.",
        "Yugoslav Attack. Black prepares …Nc4 and White h4-h5: every tempo counts.",
      ),
      line(
        "e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 g6 Be3 Bg7 f3 O-O Qd2 Nc6 O-O-O d5",
        "Sin Bc4, las negras pueden romper con …d5 y ofrecer un peón por líneas abiertas hacia b2.",
        "Without Bc4, Black can break with …d5, offering a pawn for open lines toward b2.",
      ),
      line(
        "e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 g6 Be2 Bg7 O-O O-O Be3 Nc6 Nb3",
        "Sistema Clásico: Nb3 impide …d5 y prepara f4. Ambos reyes están en el mismo flanco.",
        "Classical system: Nb3 discourages …d5 and prepares f4. Both kings sit on the same side.",
      ),
    ],
    tactics: [
      trick(
        "pin",
        "e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 g6 Be3 Ng4 Bb5+ Bd7 Qxg4",
        12,
        "Bb5+ aprovecha que el rey sigue en e8. Si …Bd7 bloquea, ese alfil queda clavado y ya no puede recuperar en g4.",
        "Bb5+ uses the king still being on e8. If …Bd7 blocks, that bishop is pinned and can no longer retake on g4.",
      ),
    ],
    mistakes: [
      slip(
        "e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 g6 Be3 Ng4",
        "Bb5+",
        "Atacar al alfil de e3 antes de enrocar pierde material. Contra …Nc6 sigue Nxc6 y Bxc6+, que llega hasta la torre de a8. Primero …Bg7.",
        "Chasing the e3 bishop before castling loses material. Against …Nc6 comes Nxc6 and Bxc6+, reaching the a8 rook. Play …Bg7 first.",
      ),
      slip(
        "e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 g6 f4 Bg7 e5 dxe5 fxe5 Ng4",
        "Bb5+",
        "Ataque Levenfish: el caballo huye a g4, pero Bb5+ sorprende al rey. Si …Kf8, Ne6+ descubre la columna d y gana la dama. Era mejor …Nfd7.",
        "Levenfish Attack: the knight flees to g4, but Bb5+ catches the king. If …Kf8, Ne6+ opens the d-file and wins the queen. …Nfd7 was better.",
      ),
    ],
    plans: [
      plan(
        "w",
        "Abre la columna h con h5, cambia en h6 y usa Nd5 para eliminar al caballo de f6. Solo entonces busca el mate en h7.",
        "Open the h-file with h5, trade on h6 and use Nd5 to remove the f6 knight. Only then look for mate on h7.",
      ),
      plan(
        "b",
        "Coloca un caballo en c4 y valora …Rxc3 cuando dañe los peones del rey blanco. En finales, tu estructura sana compensa la calidad.",
        "Put a knight on c4 and consider …Rxc3 when it wrecks the pawns around White's king. In endings, your healthy structure helps make up for the exchange.",
      ),
    ],
    difficulty: 4,
    prerequisites: ["sicilian-structures", "king-safety", "exchange-sacrifice"],
  },
  {
    family: "Sicilian Defense",
    variation: "Alapin Variation",
    tier: "core",
    idea: t(
      "c3 prepara d4 para recapturar con peón y mantener una pareja central. El precio es que el caballo de b1 no puede salir a c3 a defender e4.",
      "c3 prepares d4 so that a pawn recaptures and the central pair survives. The price is that the b1 knight cannot use c3 to defend e4.",
    ),
    white: t(
      "Contra …d5, toma y desarrolla con d4 y Nf3; la dama negra no puede ser atacada desde c3 por ahora. Contra …Nf6, avanza e5 y ocupa el centro.",
      "Against …d5, take and develop with d4 and Nf3; for now the queen cannot be hit from c3. Against …Nf6, push e5 and take the center.",
    ),
    black: t(
      "Golpea e4 de inmediato con …d5 o …Nf6. Son las dos respuestas que aprovechan la ausencia de Nc3.",
      "Hit e4 at once with …d5 or …Nf6. These are the two replies that exploit the missing Nc3.",
    ),
    placement: [
      at(
        "b",
        "Q",
        "d5",
        "Tras …d5 y exd5 se centraliza con comodidad porque c3 está ocupada por un peón.",
        "After …d5 and exd5 it centralizes comfortably because a pawn occupies c3.",
      ),
      at(
        "b",
        "N",
        "d5",
        "Tras …Nf6 y e5 se instala aquí, donde el avance c4 puede expulsarlo.",
        "After …Nf6 and e5 it settles here, where the c4 push can evict it.",
      ),
      at("w", "B", "c4", "Ataca al caballo o a la dama de d5.", "It attacks the knight or queen on d5."),
      at(
        "w",
        "N",
        "f3",
        "Sostiene d4 y e5, los dos pilares del centro.",
        "It holds d4 and e5, the two pillars of the center.",
      ),
    ],
    squares: [
      sq(
        "d5",
        "Casilla de bloqueo contra un peón aislado blanco en d4.",
        "The blockading square against an isolated white pawn on d4.",
      ),
      sq(
        "d4",
        "c3 trabaja para esta casilla; las negras la atacan con …cxd4, …Nc6 y …Bg4.",
        "c3 works for this square; Black attacks it with …cxd4, …Nc6 and …Bg4.",
      ),
    ],
    breaks: [
      push(
        "w",
        "d4",
        "La razón de c3: ocupar el centro con recaptura de peón.",
        "The reason for c3: taking the center with a pawn recapture.",
      ),
      push(
        "b",
        "d5",
        "Obliga a cambiar e4 antes de que las blancas jueguen d4.",
        "It forces the exchange of e4 before White gets d4 in.",
      ),
      push(
        "b",
        "d6",
        "En la línea con e5 mina la avanzada blanca.",
        "In the e5 line it undermines White's advanced pawn.",
      ),
    ],
    structures: ["isolated-pawns", "space-advantage"],
    continuations: [
      line(
        "e4 c5 c3 d5 exd5 Qxd5 d4 Nf6 Nf3 e6 Be2 Nc6 O-O",
        "Línea principal. Un cambio en d4 suele dejar a las blancas con peón aislado y piezas activas.",
        "The main line. An exchange on d4 often leaves White with an isolated pawn and active pieces.",
      ),
      line(
        "e4 c5 c3 Nf6 e5 Nd5 d4 cxd4 Nf3 Nc6 cxd4 d6 Bc4",
        "Las blancas ganan espacio con e5 y las negras lo atacan con …d6. Bc4 cuestiona al caballo de d5.",
        "White gains space with e5 and Black attacks it with …d6. Bc4 questions the d5 knight.",
      ),
      line(
        "e4 c5 c3 e6 d4 d5 e5 Nc6 Nf3",
        "Transposición a la Francesa del Avance: ahora la batalla es por la cadena d4-e5.",
        "A transposition to the Advance French: the battle is now about the d4-e5 chain.",
      ),
    ],
    tactics: [
      trick(
        "fork",
        "e4 c5 c3 d6 d4 Nf6 dxc5 Nxe4 Qa4+ Nc6 Qxe4",
        8,
        "La dama da jaque desde a4 y ataca por la cuarta fila al caballo de e4. Las negras tapan el jaque y pierden la pieza.",
        "The queen checks from a4 and attacks the e4 knight along the fourth rank. Black blocks the check and loses the piece.",
      ),
      trick(
        "trapped-piece",
        "e4 c5 c3 Nf6 e5 Ne4 d3 Ng5 Bxg5",
        6,
        "En e4 el caballo no tiene retirada segura: d3 lo ataca y g5 está cubierta por el alfil de c1.",
        "On e4 the knight has no safe retreat: d3 attacks it and the c1 bishop covers g5.",
      ),
    ],
    mistakes: [
      slip(
        "e4 c5 c3 Nf6 e5 Ne4",
        "d3",
        "El caballo avanza hacia una trampa. d3 lo gana, porque todas sus salidas están controladas. La casilla correcta es d5.",
        "The knight walks into a trap. d3 wins it, because every exit is covered. The right square is d5.",
      ),
      slip(
        "e4 c5 c3 d6 d4 Nf6 dxc5 Nxe4",
        "Qa4+",
        "El peón de e4 parece gratis, pero Qa4+ ataca rey y caballo. Jugar antes …Nc6 cierra la diagonal a4-e8.",
        "The e4 pawn looks free, but Qa4+ hits king and knight. …Nc6 first would block the a4-e8 diagonal.",
      ),
    ],
    plans: [
      plan(
        "w",
        "Con peón aislado en d4, usa Bd3, Qe2 y Rd1 y prepara d4-d5 o un salto a e5.",
        "With an isolated d4 pawn, use Bd3, Qe2 and Rd1 and prepare d4-d5 or a jump to e5.",
      ),
      plan(
        "b",
        "Bloquea d5, cambia piezas menores y presiona d4. En la línea con e5, golpea con …d6 y …Nb6.",
        "Blockade d5, trade minor pieces and press d4. In the e5 line, strike with …d6 and …Nb6.",
      ),
    ],
    difficulty: 2,
    prerequisites: ["center-control", "isolated-pawns"],
  },
  {
    family: "Sicilian Defense",
    variation: "Closed",
    tier: "core",
    idea: t(
      "Las blancas no abren con d4. Con Nc3, g3, Bg2 y d3 mantienen el centro cerrado y preparan una expansión con f4 en el flanco de rey, mientras las negras avanzan por el otro lado.",
      "White does not open with d4. With Nc3, g3, Bg2 and d3 the center stays closed and White prepares an f4 expansion on the kingside while Black advances on the other wing.",
    ),
    white: t(
      "Construye con f4, Nf3, enroque y Be3 con Qd2 o Qe1. No tengas prisa con d4: el alfil de g7 y el caballo de c6 controlan esa casilla.",
      "Build with f4, Nf3, castling and Be3 with Qd2 or Qe1. Do not rush d4: the g7 bishop and c6 knight control that square.",
    ),
    black: t(
      "Domina d4 con …Bg7 y …Nc6, desarrolla el otro caballo por e7 y avanza …Rb8 y …b5. Un peón en e6 o e5 frena f5.",
      "Control d4 with …Bg7 and …Nc6, develop the other knight via e7 and push …Rb8 and …b5. A pawn on e6 or e5 slows f5.",
    ),
    placement: [
      at(
        "w",
        "B",
        "g2",
        "Refuerza e4 y protege al rey enrocado.",
        "It supports e4 and shelters the castled king.",
      ),
      at(
        "w",
        "B",
        "e3",
        "Ataca c5 y forma batería con Qd2 hacia h6.",
        "It hits c5 and forms a battery with Qd2 toward h6.",
      ),
      at(
        "b",
        "B",
        "g7",
        "Presiona d4 y c3 a lo largo de la diagonal.",
        "It presses d4 and c3 along the diagonal.",
      ),
      at(
        "b",
        "N",
        "e7",
        "Deja libre al alfil de g7 y al peón f, que puede jugar …f5.",
        "It leaves the g7 bishop and the f-pawn free, so …f5 is possible.",
      ),
    ],
    squares: [
      sq(
        "d4",
        "Las negras quieren un caballo aquí; las blancas lo discuten con Be3, Nce2 y c3.",
        "Black wants a knight here; White contests it with Be3, Nce2 and c3.",
      ),
      sq(
        "d5",
        "Casilla para el caballo de c3 si las negras juegan …e5.",
        "A square for the c3 knight if Black plays …e5.",
      ),
      sq(
        "f5",
        "Punto de choque: f4-f5 de las blancas contra …f5 de las negras.",
        "The clash point: White's f4-f5 against Black's …f5.",
      ),
    ],
    breaks: [
      push("w", "f4", "Gana espacio y prepara f5 o g4.", "It gains space and prepares f5 or g4."),
      push(
        "b",
        "b5",
        "Avanza hacia …b4 para expulsar al caballo de c3 y abrir la diagonal de g7.",
        "It heads for …b4 to evict the c3 knight and open the g7 diagonal.",
      ),
      push(
        "b",
        "d5",
        "Con …e6 temprano, iguala el centro antes de que las blancas se organicen.",
        "With an early …e6, it levels the center before White is organized.",
      ),
    ],
    structures: ["pawn-chains", "space-advantage"],
    continuations: [
      line(
        "e4 c5 Nc3 Nc6 g3 g6 Bg2 Bg7 d3 d6 f4 e6 Nf3 Nge7 O-O O-O",
        "Esquema principal. …e6 y …Nge7 vigilan f5 y d5; las blancas buscan Be3, d4 o g4.",
        "The main setup. …e6 and …Nge7 guard f5 and d5; White looks at Be3, d4 or g4.",
      ),
      line(
        "e4 c5 Nc3 Nc6 g3 g6 Bg2 Bg7 d3 d6 Be3 Rb8 Qd2 b5",
        "Las blancas apuntan a h6 y las negras no pierden tiempo en el flanco de dama. …b4 ya es una amenaza.",
        "White points at h6 and Black wastes no time on the queenside. …b4 is already an idea.",
      ),
      line(
        "e4 c5 Nc3 e6 g3 d5 exd5 exd5 Bg2 Nf6",
        "Las negras evitan el juego lento y rompen con …d5. El peón de d5 da espacio y es objetivo desde g2 y c3.",
        "Black avoids slow play and breaks with …d5. The d5 pawn gives space and is a target for g2 and c3.",
      ),
    ],
    tactics: [
      trick(
        "piece-safety",
        "e4 c5 Nc3 Nc6 g3 g6 Bg2 Bg7 Nge2 d6 d4 cxd4 Nxd4 Nxd4 Qxd4 Bxd4",
        13,
        "Cuenta atacantes en d4: caballo de c6 y alfil de g7 contra una sola defensora, la dama. El segundo cambio gana la dama.",
        "Count attackers on d4: the c6 knight and g7 bishop against one defender, the queen. The second exchange wins the queen.",
      ),
    ],
    mistakes: [
      slip(
        "e4 c5 Nc3 Nc6 g3 g6 Bg2 Bg7 Nge2 d6 d4 cxd4 Nxd4",
        "Bxd4",
        "Abrir con d4 en este esquema deja un caballo colgando, porque las negras lo atacan dos veces. d3 o O-O respetan la idea cerrada.",
        "Opening with d4 in this setup leaves a knight hanging, because Black hits it twice. d3 or O-O respects the closed idea.",
      ),
      slip(
        "e4 c5 Nc3 Nc6 g3 d5",
        "Nxd5",
        "Sin …e6, este avance entrega un peón: d5 está atacada por e4 y c3. Las negras deben preparar la ruptura.",
        "Without …e6, this push gives away a pawn: d5 is attacked from e4 and c3. Black must prepare the break.",
      ),
    ],
    plans: [
      plan(
        "w",
        "Avanza f5 o g4-f5, lleva la dama a h4 por e1 y cambia el alfil de g7 con Bh6. Si las negras se duermen, juega d4 con apoyo.",
        "Push f5 or g4-f5, bring the queen to h4 via e1 and trade the g7 bishop with Bh6. If Black drifts, play d4 with support.",
      ),
      plan(
        "b",
        "Lanza …b5-b4 y …a5, abre la columna b o c y mantén un caballo en d4. Responde a g4 con …f5.",
        "Roll …b5-b4 and …a5, open the b- or c-file and keep a knight on d4. Answer g4 with …f5.",
      ),
    ],
    difficulty: 2,
    prerequisites: ["space-advantage", "piece-safety"],
  },
  {
    family: "Caro-Kann Defense",
    tier: "core",
    idea: t(
      "…c6 prepara …d5 sin encerrar al alfil de c8. Las negras aceptan algo menos de espacio a cambio de una estructura muy firme.",
      "…c6 prepares …d5 without shutting in the c8 bishop. Black accepts slightly less space in exchange for a very firm structure.",
    ),
    white: t(
      "Usa el espacio: contra …Bf5 gana tiempos con Ng3 y h4, o avanza e5 y limita al alfil. El ataque Panov, con c4, lleva a posiciones de peón aislado.",
      "Use your space: against …Bf5 gain time with Ng3 and h4, or push e5 and restrict the bishop. The Panov Attack, with c4, leads to isolated-pawn positions.",
    ),
    black: t(
      "Saca el alfil a f5 o g4 antes de jugar …e6. Después ataca d4 con …c5, aunque el peón ya haya gastado una jugada en c6.",
      "Get the bishop to f5 or g4 before playing …e6. Then attack d4 with …c5, even though the pawn has already spent a move on c6.",
    ),
    placement: [
      at(
        "b",
        "B",
        "f5",
        "Sale fuera de la cadena …e6-d5, la gran diferencia con la Francesa.",
        "It gets outside the …e6-d5 chain, the big difference from the French.",
      ),
      at(
        "b",
        "N",
        "d7",
        "Prepara …Ngf6 y permite recapturar allí con otro caballo.",
        "It prepares …Ngf6 so that a knight can recapture there.",
      ),
      at(
        "w",
        "N",
        "g3",
        "Se aleja de e4 atacando al alfil de f5.",
        "It leaves e4 while attacking the f5 bishop.",
      ),
      at(
        "w",
        "N",
        "e5",
        "Tras Nf3 y h4 aprovecha que el alfil de g6 tiene poco espacio.",
        "After Nf3 and h4 it exploits the g6 bishop's lack of room.",
      ),
    ],
    squares: [
      sq(
        "f5",
        "Casilla ideal del alfil de c8; las blancas la disputan con Ng3 y g4.",
        "The ideal square for the c8 bishop; White contests it with Ng3 and g4.",
      ),
      sq(
        "d5",
        "El peón de c6 la sostiene y permite recapturar con peón.",
        "The c6 pawn supports it and allows a pawn recapture.",
      ),
      sq(
        "e5",
        "Avanzada natural de un caballo blanco, sobre todo tras el cambio en e4.",
        "A natural white knight outpost, above all after the e4 exchange.",
      ),
    ],
    breaks: [
      push("b", "c5", "Ataca d4 y libera el flanco de dama.", "It attacks d4 and frees the queenside."),
      push(
        "w",
        "c4",
        "En el Panov presiona d5 y abre líneas.",
        "In the Panov it presses d5 and opens lines.",
      ),
      push(
        "b",
        "e5",
        "En líneas con …Nbd7 cambia el centro cuando las piezas están listas.",
        "In lines with …Nbd7 it trades the center once the pieces are ready.",
      ),
    ],
    structures: ["caro-kann-structures", "isolated-pawns", "carlsbad-structure"],
    continuations: [
      line(
        "e4 c6 d4 d5 Nc3 dxe4 Nxe4 Bf5 Ng3 Bg6 h4 h6",
        "Variante Clásica. …h6 da una casa al alfil en h7; las blancas ganan espacio con h5.",
        "Classical Variation. …h6 gives the bishop a home on h7; White gains space with h5.",
      ),
      line(
        "e4 c6 d4 d5 e5 Bf5 Nf3 e6 Be2 c5",
        "Variante del Avance: el alfil ya está fuera y …c5 ataca la base d4.",
        "Advance Variation: the bishop is already out and …c5 attacks the d4 base.",
      ),
      line(
        "e4 c6 d4 d5 exd5 cxd5 c4 Nf6 Nc3 Nc6",
        "Ataque Panov: presión sobre d5 y posible peón aislado blanco en d4.",
        "Panov Attack: pressure on d5 and a possible isolated white pawn on d4.",
      ),
      line(
        "e4 c6 d4 d5 exd5 cxd5 Bd3 Nc6 c3 Nf6",
        "Variante del Cambio. Bd3 impide …Bf5, y las negras preparan …Bg4 o el ataque de minorías.",
        "Exchange Variation. Bd3 stops …Bf5, and Black prepares …Bg4 or a minority attack.",
      ),
    ],
    tactics: [
      trick(
        "mating-patterns",
        "e4 c6 d4 d5 Nc3 dxe4 Nxe4 Nd7 Qe2 Ngf6 Nd6#",
        10,
        "Mate de la coz temprano: la dama de e2 clava al peón de e7, así que nadie puede capturar al caballo de d6.",
        "An early smothered mate: the e2 queen pins the e7 pawn, so nothing can capture the d6 knight.",
      ),
      trick(
        "trapped-piece",
        "e4 c6 d4 d5 e5 Bf5 h4 e6 g4 Be4 f3 Bg6 h5 Bxh5 gxh5",
        8,
        "Los peones persiguen al alfil: g4, f3 y h5 le quitan todas las casillas del flanco de rey.",
        "The pawns chase the bishop: g4, f3 and h5 take away every kingside square.",
      ),
    ],
    mistakes: [
      slip(
        "e4 c6 d4 d5 Nc3 dxe4 Nxe4 Nd7 Qe2 Ngf6",
        "Nd6#",
        "Jugar de memoria falla cuando la dama está en e2: el peón de e7 queda clavado. …Ndf6 evita el mate.",
        "Playing by habit fails once the queen is on e2: the e7 pawn is pinned. …Ndf6 avoids the mate.",
      ),
      slip(
        "e4 c6 d4 d5 e5 Bf5 h4 e6",
        "g4",
        "h4 anuncia la caza del alfil. …e6 le cierra la retirada a d7 y g4 lo atrapa. Con …h5 las negras frenan los peones.",
        "h4 announces the bishop hunt. …e6 closes the retreat to d7 and g4 traps it. With …h5 Black stops the pawns.",
      ),
    ],
    plans: [
      plan(
        "w",
        "En la Clásica, cambia el alfil con Bd3, coloca un caballo en e5 y usa el espacio de h5. En el Avance, juega contra …c5 con c3 o c4.",
        "In the Classical, trade bishops with Bd3, put a knight on e5 and use the h5 space. In the Advance, meet …c5 with c3 or c4.",
      ),
      plan(
        "b",
        "Completa …e6, …Nd7 y …Ngf6 y luego …c5. Tu estructura sin debilidades suele agradecer los cambios de piezas.",
        "Complete …e6, …Nd7 and …Ngf6, then …c5. Your structure without weaknesses usually welcomes piece trades.",
      ),
    ],
    difficulty: 2,
    prerequisites: ["center-control", "piece-development", "pawn-breaks"],
  },
  {
    family: "French Defense",
    tier: "core",
    idea: t(
      "…e6 y …d5 atacan e4 con una cadena sólida, pero encierran al alfil de c8. Si las blancas cierran con e5, las negras atacan la base d4 con …c5.",
      "…e6 and …d5 attack e4 with a solid chain but shut in the c8 bishop. If White closes with e5, Black attacks the d4 base with …c5.",
    ),
    white: t(
      "Con el peón en e5 tienes espacio en el flanco de rey: apunta Bd3, Qg4 y Nf3 hacia h7 y g7. Defiende d4, porque sostiene toda la cadena.",
      "With a pawn on e5 you have kingside space: aim Bd3, Qg4 and Nf3 at h7 and g7. Defend d4, because it holds the whole chain.",
    ),
    black: t(
      "Acumula presión sobre d4 con …c5, …Nc6 y …Qb6. Después usa …f6 contra la cabeza de la cadena y busca cambiar tu alfil malo.",
      "Pile up on d4 with …c5, …Nc6 and …Qb6. Then use …f6 against the head of the chain and look to trade your bad bishop.",
    ),
    placement: [
      at("b", "Q", "b6", "Ataca b2 y d4 a la vez.", "It attacks b2 and d4 at once."),
      at(
        "b",
        "N",
        "f5",
        "Llega por e7 o h6 y suma un atacante contra d4.",
        "It arrives via e7 or h6 and adds an attacker on d4.",
      ),
      at(
        "b",
        "B",
        "b4",
        "En la Winawer clava al caballo de c3 y daña los peones blancos.",
        "In the Winawer it pins the c3 knight and damages White's pawns.",
      ),
      at(
        "w",
        "B",
        "d3",
        "Mira a h7, pero al salir puede dejar d4 sin la dama como defensora.",
        "It eyes h7, but it can block the queen's defense of d4.",
      ),
      at(
        "w",
        "Q",
        "g4",
        "Explota la falta de defensa en g7 cuando el alfil de f8 se marcha.",
        "It exploits the lack of defense on g7 once the f8 bishop leaves.",
      ),
    ],
    squares: [
      sq(
        "d4",
        "Base de la cadena blanca y objetivo principal negro.",
        "The base of White's chain and Black's main target.",
      ),
      sq(
        "h7",
        "Con e5 no hay caballo negro en f6 que la defienda.",
        "With a pawn on e5 there is no black knight on f6 to defend it.",
      ),
      sq(
        "e5",
        "Cabeza de la cadena; …f6 la cuestiona y abre la columna f.",
        "The head of the chain; …f6 challenges it and opens the f-file.",
      ),
    ],
    breaks: [
      push(
        "b",
        "c5",
        "Ataca la base de la cadena y da vida al caballo de c6 y a la dama.",
        "It attacks the base of the chain and gives the c6 knight and queen work to do.",
      ),
      push(
        "b",
        "f6",
        "Ataca e5 y abre líneas para la torre, aunque debilita e6.",
        "It hits e5 and opens lines for the rook, though it weakens e6.",
      ),
      push("w", "f4", "Refuerza e5 y prepara f5.", "It backs up e5 and prepares f5."),
    ],
    structures: ["french-structures", "pawn-chains", "bad-bishop"],
    continuations: [
      line(
        "e4 e6 d4 d5 Nc3 Bb4 e5 c5 a3 Bxc3+ bxc3 Ne7",
        "Winawer: peones doblados a cambio del alfil de casillas negras. Qg4 y h4 aprovechan esa ausencia.",
        "Winawer: doubled pawns in return for the dark-squared bishop. Qg4 and h4 exploit its absence.",
      ),
      line(
        "e4 e6 d4 d5 e5 c5 c3 Nc6 Nf3 Qb6 a3",
        "Avance: a3 prepara b4 para cerrar el flanco de dama y aliviar d4.",
        "Advance: a3 prepares b4 to gain queenside space and relieve d4.",
      ),
      line(
        "e4 e6 d4 d5 Nd2 c5 exd5 exd5 Ngf3 Nc6",
        "Tarrasch: el caballo en d2 evita …Bb4 con clavada. Las negras aceptan un peón aislado por piezas libres.",
        "Tarrasch: the d2 knight avoids the …Bb4 pin. Black accepts an isolated pawn for free piece play.",
      ),
      line(
        "e4 e6 d4 d5 exd5 exd5 Nf3 Nf6 Bd3 Bd6",
        "Cambio: la estructura es simétrica y el alfil de c8 queda libre. El desequilibrio debe venir de las piezas.",
        "Exchange: the structure is symmetrical and the c8 bishop is free. Any imbalance must come from the pieces.",
      ),
    ],
    tactics: [
      trick(
        "discovered-attack",
        "e4 e6 d4 d5 e5 c5 c3 Nc6 Nf3 Qb6 Bd3 cxd4 cxd4 Nxd4 Nxd4 Qxd4 Bb5+ Bd7 Qxd4",
        16,
        "El alfil deja d3 con jaque y abre la columna d. La dama negra de d4 cae antes de que las negras puedan reaccionar.",
        "The bishop leaves d3 with check and opens the d-file. Black's queen on d4 falls before Black can react.",
      ),
      trick(
        "tactical-sacrifice",
        "e4 e6 d4 d5 Nc3 Nf6 e5 Nfd7 Nf3 Bb4 Bd3 O-O Bxh7+ Kxh7 Ng5+ Kg8 Qh5",
        12,
        "Regalo griego: el alfil de b4 no ayuda en g5 y el peón de e5 quita f6 al caballo. Tras Ng5+ y Qh5, evitar el mate cuesta la dama.",
        "The Greek gift: the b4 bishop does not help on g5 and the e5 pawn takes f6 from the knight. After Ng5+ and Qh5, avoiding mate costs the queen.",
      ),
    ],
    mistakes: [
      slip(
        "e4 e6 d4 d5 e5 c5 c3 Nc6 Nf3 Qb6 Bd3 cxd4 cxd4 Nxd4",
        "Nxd4",
        "El peón de d4 parece perdido, pero Nxd4 Qxd4 permite Bb5+ con descubierta contra la dama. Primero …Bd7 y entonces la amenaza es real.",
        "The d4 pawn looks lost, but Nxd4 Qxd4 allows Bb5+ with a discovered attack on the queen. Play …Bd7 first and then the threat is real.",
      ),
      slip(
        "e4 e6 d4 d5 Nc3 Nf6 e5 Nfd7 Nf3 Bb4 Bd3 O-O",
        "Bxh7+",
        "Enrocar aquí mete al rey en el ataque: Bxh7+ funciona porque solo la dama negra vigila g5. …c5 debía venir antes.",
        "Castling here walks into the attack: Bxh7+ works because only Black's queen watches g5. …c5 should come first.",
      ),
    ],
    plans: [
      plan(
        "w",
        "Mantén d4 y e5, cambia los alfiles de casillas negras si puedes y ataca por h4, Ng5 y f4-f5.",
        "Keep d4 and e5, trade dark-squared bishops if you can, and attack with h4, Ng5 and f4-f5.",
      ),
      plan(
        "b",
        "Abre la columna c, presiona d4 y activa el alfil de c8 por d7 y b5 o por e8 y h5 después de …f6.",
        "Open the c-file, press d4 and activate the c8 bishop via d7 and b5, or via e8 and h5 after …f6.",
      ),
    ],
    difficulty: 3,
    prerequisites: ["pawn-chains", "pawn-breaks", "bad-bishop"],
  },
  {
    family: "Scandinavian Defense",
    tier: "core",
    idea: t(
      "…d5 obliga a resolver el centro en la segunda jugada. Las negras pierden un tiempo cuando Nc3 ataca a la dama, pero eliminan e4 y obtienen una estructura clara.",
      "…d5 forces a decision in the center on move two. Black loses a tempo when Nc3 hits the queen but removes e4 and gets a clear structure.",
    ),
    white: t(
      "Toma en d5, gana el tiempo con Nc3 y usa el espacio de d4. Luego Nf3, Bc4 y a veces Ne5 con g4 contra el alfil de f5.",
      "Take on d5, gain the tempo with Nc3 and use the d4 space. Then Nf3, Bc4 and sometimes Ne5 with g4 against the f5 bishop.",
    ),
    black: t(
      "Coloca la dama en a5 o d6 y prepara …c6 como refugio. Desarrolla el alfil de c8 antes de …e6. La alternativa es …Nf6, sin sacar la dama.",
      "Put the queen on a5 or d6 and prepare …c6 as a shelter. Develop the c8 bishop before …e6. The alternative is …Nf6, keeping the queen home.",
    ),
    placement: [
      at(
        "b",
        "Q",
        "a5",
        "Clava indirectamente al caballo de c3 y sale del alcance de los peones centrales.",
        "It lines up on the c3 knight and stays away from the center pawns.",
      ),
      at(
        "b",
        "B",
        "f5",
        "Se activa antes de cerrar la diagonal con …e6.",
        "It becomes active before …e6 closes the diagonal.",
      ),
      at(
        "w",
        "N",
        "e5",
        "Presiona f7 y apoya la expansión con g4.",
        "It presses f7 and supports the g4 expansion.",
      ),
      at(
        "w",
        "B",
        "d2",
        "Prepara un salto del caballo de c3 con descubierta sobre la dama de a5.",
        "It prepares a c3 knight jump that uncovers an attack on the a5 queen.",
      ),
    ],
    squares: [
      sq(
        "d5",
        "Un avance d4-d5 o un salto a esta casilla castiga a la dama y al desarrollo atrasado.",
        "A d4-d5 push or a jump to this square punishes the queen and slow development.",
      ),
      sq(
        "c6",
        "Con un peón aquí la dama de a5 tiene retirada y b5 queda cubierta.",
        "With a pawn here the a5 queen has a retreat and b5 is covered.",
      ),
      sq(
        "e5",
        "Avanzada blanca que las negras disputan con …Nbd7.",
        "A white outpost that Black contests with …Nbd7.",
      ),
    ],
    breaks: [
      push(
        "w",
        "d5",
        "Abre líneas si el rey negro sigue en el centro.",
        "It opens lines if Black's king is still in the center.",
      ),
      push(
        "b",
        "c5",
        "Tras completar el desarrollo ataca d4.",
        "Once development is complete it attacks d4.",
      ),
      push(
        "b",
        "e5",
        "En la línea con …Nxd5 y …g6 disputa el centro con apoyo del alfil de g7.",
        "In the …Nxd5 and …g6 line it fights for the center with the g7 bishop's help.",
      ),
    ],
    structures: ["caro-kann-structures", "semi-open-files", "space-advantage"],
    continuations: [
      line(
        "e4 d5 exd5 Qxd5 Nc3 Qa5 d4 Nf6 Nf3 c6 Bc4 Bf5",
        "Línea principal. La estructura c6-e6 recuerda a la Caro-Kann, con la dama ya desarrollada.",
        "The main line. The c6-e6 structure recalls the Caro-Kann, with the queen already out.",
      ),
      line(
        "e4 d5 exd5 Qxd5 Nc3 Qd6 d4 Nf6 Nf3 a6",
        "Desde d6 la dama controla el centro. …a6 impide Nb5 y prepara …Bg4 o …b5.",
        "From d6 the queen controls the center. …a6 stops Nb5 and prepares …Bg4 or …b5.",
      ),
      line(
        "e4 d5 exd5 Nf6 d4 Nxd5 Nf3 g6",
        "Variante Moderna: el caballo recupera d5. Las blancas pueden ganar espacio con c4.",
        "Modern Variation: the knight regains d5. White can gain space with c4.",
      ),
    ],
    tactics: [
      trick(
        "pin",
        "e4 d5 exd5 Qxd5 Nc3 Qc6 Bb5 Qxb5 Nxb5",
        6,
        "Bb5 clava la dama contra el rey de e8. Al capturar el alfil, las negras entregan la dama y el caballo de b5 además mira a c7.",
        "Bb5 pins the queen to the e8 king. Taking the bishop costs the queen, and the b5 knight also eyes c7.",
      ),
    ],
    mistakes: [
      slip(
        "e4 d5 exd5 Qxd5 Nc3 Qc6",
        "Bb5",
        "En c6 la dama comparte diagonal con su rey. Bb5 la clava y la gana. …Qa5, …Qd6 o …Qd8 son retiradas seguras.",
        "On c6 the queen shares a diagonal with its king. Bb5 pins and wins it. …Qa5, …Qd6 or …Qd8 are safe retreats.",
      ),
      slip(
        "e4 d5 exd5 Qxd5 Nc3 Qa5 d4 Nc6",
        "d5",
        "El caballo en c6 recibe d5 de inmediato y no puede ir a e5 sin perder más tiempo. …Nf6 y …c6 preparan mejor el centro.",
        "The knight on c6 meets d5 at once and Black loses even more time. …Nf6 and …c6 prepare the center better.",
      ),
      slip(
        "e4 d5 exd5 Qxd5 Nc3 Qe5+",
        "Be2",
        "El jaque ayuda a las blancas a desarrollarse. Luego Nf3 o d4 vuelve a atacar a la dama y ganan otro tiempo.",
        "The check helps White develop. Then Nf3 or d4 hits the queen again and gains another tempo.",
      ),
    ],
    plans: [
      plan(
        "w",
        "Conserva piezas y espacio. Usa Bd2 con un salto del caballo de c3, o Ne5 y g4 para ganar el alfil de f5.",
        "Keep pieces and space. Use Bd2 with a c3 knight jump, or Ne5 and g4 to harass the f5 bishop.",
      ),
      plan(
        "b",
        "Asegura …c6, …e6 y el enroque, cambia un par de piezas menores y libera el juego con …c5.",
        "Secure …c6, …e6 and castling, trade a pair of minor pieces and free your game with …c5.",
      ),
    ],
    difficulty: 2,
    prerequisites: ["development-tempo", "piece-development", "pin"],
  },
  {
    family: "Pirc Defense",
    tier: "core",
    idea: t(
      "Las negras dejan que las blancas ocupen e4 y d4, pero …Nf6 obliga a Nc3 y así bloquea el peón de c2. Luego …g6 y …Bg7 atacan ese centro a distancia.",
      "Black lets White take e4 and d4, but …Nf6 provokes Nc3 and so blocks the c2 pawn. Then …g6 and …Bg7 attack that center from a distance.",
    ),
    white: t(
      "Elige cuánto espacio quieres: f4 busca un ataque directo con e5, Nf3 y Be2 es sólido, y Be3 con Qd2 prepara Bh6. No avances e5 sin apoyo.",
      "Choose how much space you want: f4 goes for a direct e5 attack, Nf3 and Be2 is solid, and Be3 with Qd2 prepares Bh6. Do not push e5 without support.",
    ),
    black: t(
      "Enroca y golpea el centro con …e5 o …c5. Si las blancas enrocan largo, …c6 y …b5 abren juego contra ese rey.",
      "Castle and hit the center with …e5 or …c5. If White castles long, …c6 and …b5 open play against that king.",
    ),
    placement: [
      at(
        "b",
        "B",
        "g7",
        "Presiona d4 y será decisivo si el centro se abre.",
        "It presses d4 and becomes very strong if the center opens.",
      ),
      at(
        "b",
        "N",
        "f6",
        "Ataca e4 desde el inicio e impide el cómodo c4.",
        "It attacks e4 from the start and prevents a comfortable c4.",
      ),
      at(
        "w",
        "B",
        "d3",
        "En el Ataque Austríaco defiende e4 y mira a g6 y h7.",
        "In the Austrian Attack it guards e4 and looks at g6 and h7.",
      ),
      at(
        "w",
        "Q",
        "d2",
        "Con Be3 prepara Bh6 para cambiar el alfil de g7.",
        "With Be3 it prepares Bh6 to trade the g7 bishop.",
      ),
    ],
    squares: [
      sq(
        "e5",
        "El avance blanco aquí es la gran decisión; …d6 la controla.",
        "White's advance here is the big decision; …d6 controls it.",
      ),
      sq("d4", "Objetivo de …Bg7, …c5 y …e5.", "The target of …Bg7, …c5 and …e5."),
      sq("h6", "Entrada de la batería Be3 y Qd2.", "The entry square of the Be3 and Qd2 battery."),
    ],
    breaks: [
      push(
        "b",
        "e5",
        "Cuestiona el centro blanco y reclama casillas negras.",
        "It challenges White's center and claims dark squares.",
      ),
      push(
        "b",
        "c5",
        "Contra f4 ataca d4 cuando e5 aún no es fuerte.",
        "Against f4 it attacks d4 before e5 becomes strong.",
      ),
      push(
        "w",
        "e5",
        "Con f4 jugado, expulsa al caballo de f6 y cierra la diagonal de g7.",
        "With f4 played, it evicts the f6 knight and shuts the g7 diagonal.",
      ),
    ],
    structures: ["kings-indian-structures", "space-advantage"],
    continuations: [
      line(
        "e4 d6 d4 Nf6 Nc3 g6 f4 Bg7 Nf3 O-O Bd3 Na6",
        "Ataque Austríaco. El caballo sale por a6 para apoyar …c5 sin estorbar al alfil de c8.",
        "Austrian Attack. The knight comes out via a6 to support …c5 without blocking the c8 bishop.",
      ),
      line(
        "e4 d6 d4 Nf6 Nc3 g6 Nf3 Bg7 Be2 O-O O-O c6",
        "Variante Clásica: …c6 cubre d5 y b5 y prepara …b5 o …Qc7 con …e5.",
        "Classical Variation: …c6 covers d5 and b5 and prepares …b5 or …Qc7 with …e5.",
      ),
      line(
        "e4 d6 d4 Nf6 Nc3 g6 Be3 c6 Qd2 b5",
        "Las negras retrasan …Bg7 para que Bh6 no gane un tiempo, y avanzan antes en el flanco de dama.",
        "Black delays …Bg7 so that Bh6 does not gain a tempo, and moves first on the queenside.",
      ),
    ],
    tactics: [
      trick(
        "fork",
        "e4 d6 d4 Nf6 Nc3 g6 Nf3 Bg7 Bc4 O-O O-O Nxe4 Nxe4 d5",
        11,
        "Con el alfil en c4, …Nxe4 es posible: …d5 ataca alfil y caballo a la vez, y el centro blanco desaparece.",
        "With the bishop on c4, …Nxe4 is possible: …d5 hits bishop and knight together, and White's center disappears.",
      ),
      trick(
        "double-attack",
        "e4 d6 d4 Nf6 e5 dxe5 dxe5 Qxd1+ Kxd1 Ng4",
        9,
        "Sin damas, el caballo ataca f2 y e5. Como f2 también amenaza una horquilla a rey y torre, cae el peón de e5.",
        "With queens off, the knight attacks f2 and e5. Since a capture on f2 would also fork king and rook, the e5 pawn falls.",
      ),
    ],
    mistakes: [
      slip(
        "e4 d6 d4 Nf6 e5",
        "dxe5 dxe5 Qxd1+ Kxd1 Ng4",
        "El avance prematuro pierde el derecho a enrocar y luego el peón de e5. Nc3 defiende e4 y conserva el centro.",
        "The early push loses the right to castle and then the e5 pawn. Nc3 defends e4 and keeps the center.",
      ),
      slip(
        "e4 d6 d4 Nf6 Nc3 g6 f4 Bg7 Nf3 O-O e5 Ng4",
        "h3",
        "Desde g4 el caballo solo puede volver a h6, donde está mal. h3 lo obliga y las blancas avanzan con tiempo. …dxe5 o …Nfd7 eran las opciones.",
        "From g4 the knight can only go back to h6, where it is badly placed. h3 forces it and White gains time. …dxe5 or …Nfd7 were the options.",
      ),
    ],
    plans: [
      plan(
        "w",
        "Cambia el alfil de g7 con Bh6 y avanza h4-h5, o mantén el centro y juega Re1 con e5 en el momento preciso.",
        "Trade the g7 bishop with Bh6 and push h4-h5, or keep the center and play Re1 with e5 at the right moment.",
      ),
      plan(
        "b",
        "Decide entre …e5 y …c5 según dónde esté el peón f blanco. Después presiona las casillas negras d4 y e5.",
        "Choose between …e5 and …c5 depending on White's f-pawn. Then press the dark squares d4 and e5.",
      ),
    ],
    difficulty: 3,
    prerequisites: ["center-control", "space-advantage", "pawn-breaks"],
  },
  {
    family: "Modern Defense",
    tier: "core",
    idea: t(
      "…g6 y …Bg7 llegan antes que …Nf6. Sin el caballo en f6 e5 no ataca nada, pero las blancas tienen manos libres, incluso para jugar c4.",
      "…g6 and …Bg7 come before …Nf6. With no knight on f6 there is no target for e5, but White has a free hand, even for c4.",
    ),
    white: t(
      "Ocupa el centro con e4 y d4 y añade c4, f4 o Be3 con Qd2. Vigila d4, el punto que miran …Bg7, …c5 y …Nc6.",
      "Take the center with e4 and d4 and add c4, f4 or Be3 with Qd2. Watch d4, the point …Bg7, …c5 and …Nc6 aim at.",
    ),
    black: t(
      "Aprovecha la flexibilidad: …a6 y …b5 contra Be3, …c6 y …Bg4 contra f4, o …e5 contra c4. No te quedes sin romper el centro.",
      "Use the flexibility: …a6 and …b5 against Be3, …c6 and …Bg4 against f4, or …e5 against c4. Do not forget to challenge the center.",
    ),
    placement: [
      at(
        "b",
        "B",
        "g7",
        "Mira a d4 y b2 sin un caballo propio que tape la diagonal.",
        "It looks at d4 and b2 with no knight of its own blocking the diagonal.",
      ),
      at(
        "b",
        "B",
        "g4",
        "Cambia al caballo de f3, un defensor de d4.",
        "It trades the f3 knight, a defender of d4.",
      ),
      at("w", "B", "e3", "Refuerza d4 y prepara Qd2 y Bh6.", "It backs d4 and prepares Qd2 and Bh6."),
      at("w", "N", "c3", "Apoya e4 y d5.", "It supports e4 and d5."),
    ],
    squares: [
      sq(
        "d4",
        "Objetivo negro constante, atacado por el alfil de g7.",
        "Black's constant target, attacked by the g7 bishop.",
      ),
      sq(
        "e6",
        "Si las negras descuidan f7, un caballo blanco puede entrar aquí.",
        "If Black neglects f7, a white knight can enter here.",
      ),
      sq(
        "f7",
        "Con el caballo aún en g8, Bc4 y Ng5 crean amenazas rápidas.",
        "With the knight still on g8, Bc4 and Ng5 create fast threats.",
      ),
    ],
    breaks: [
      push(
        "b",
        "e5",
        "Contra c4 abre la diagonal de g7 y busca casillas negras.",
        "Against c4 it opens the g7 diagonal and seeks dark squares.",
      ),
      push(
        "b",
        "c5",
        "Ataca d4 desde el flanco cuando las blancas ya comprometieron piezas.",
        "It attacks d4 from the side once White has committed pieces.",
      ),
      push(
        "b",
        "b5",
        "Tras …a6 gana espacio y prepara …Bb7 contra e4.",
        "After …a6 it gains space and prepares …Bb7 against e4.",
      ),
      push("w", "f4", "Aumenta la cuña central y sostiene e5.", "It enlarges the center and supports e5."),
    ],
    structures: ["kings-indian-structures", "space-advantage"],
    continuations: [
      line(
        "e4 g6 d4 Bg7 Nc3 d6 Be3 a6 Qd2 b5",
        "Tiger Modern: las negras avanzan por el flanco de dama antes de decidir dónde irá el caballo de g8.",
        "The Tiger Modern: Black advances on the queenside before deciding where the g8 knight goes.",
      ),
      line(
        "e4 g6 d4 Bg7 Nc3 d6 f4 c6 Nf3 Bg4",
        "Contra f4, las negras clavan al caballo de f3 y presionan d4, a menudo con …Qb6.",
        "Against f4, Black pins the f3 knight and presses d4, often adding …Qb6.",
      ),
      line(
        "e4 g6 d4 Bg7 c4 d6 Nc3 e5 Nf3 exd4 Nxd4",
        "Sistema Averbaj: las blancas ganan espacio con c4. Al cambiar en d4, el alfil de g7 obtiene la diagonal abierta.",
        "Averbakh System: White gains space with c4. After the exchange on d4, the g7 bishop gets an open diagonal.",
      ),
    ],
    tactics: [
      trick(
        "trapped-piece",
        "e4 g6 d4 Bg7 Nf3 d6 Bc4 Nd7 Bxf7+ Kxf7 Ng5+ Ke8 Ne6",
        8,
        "El alfil se entrega para traer al caballo a e6, donde encierra a la dama de d8. Si el rey va a f6, Qf3 es mate.",
        "The bishop gives itself up to bring the knight to e6, where it traps the d8 queen. If the king goes to f6, Qf3 is mate.",
      ),
    ],
    mistakes: [
      slip(
        "e4 g6 d4 Bg7 Nf3 d6 Bc4 Nd7",
        "Bxf7+",
        "El caballo de d7 le quita a la dama su salida y deja de cubrir e6. Bxf7+ gana al menos un peón y la dama corre peligro. …Nf6 o …e6 son seguras.",
        "The d7 knight takes away the queen's exit and blocks the c8 bishop from e6. Bxf7+ wins at least a pawn and endangers the queen. …Nf6 or …e6 is safe.",
      ),
      slip(
        "e4 g6 Bc4 Bg7 Qf3 Nc6",
        "Qxf7#",
        "El fianchetto no protege f7. Dama y alfil la atacan dos veces, y con el caballo aún en g8 basta …e6 o …Nf6.",
        "The fianchetto does not protect f7. Queen and bishop hit it twice, and with the knight still on g8, …e6 or …Nf6 is enough.",
      ),
    ],
    plans: [
      plan(
        "w",
        "Juega Bh6 para cambiar el alfil de g7, avanza h4 si las negras enrocan y usa d5 cuando …c5 o …Nc6 lo provoquen.",
        "Play Bh6 to trade the g7 bishop, push h4 if Black castles, and use d5 when …c5 or …Nc6 invites it.",
      ),
      plan(
        "b",
        "Retrasa el enroque hasta conocer el plan blanco. Presiona d4 con …Bg4 y …c5, y usa …b5-b4 contra el caballo de c3.",
        "Delay castling until you know White's plan. Press d4 with …Bg4 and …c5, and use …b5-b4 against the c3 knight.",
      ),
    ],
    difficulty: 3,
    prerequisites: ["center-control", "space-advantage", "king-safety"],
  },
];
