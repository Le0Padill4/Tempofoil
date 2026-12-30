import type { OpeningProfile } from "../../../domain/pedagogy/opening.ts";
import { at, line, plan, push, slip, sq, t, trick } from "./core-open.ts";

/** Core openings that start with 1.d4 or 1.c4. */
export const coreClosed: OpeningProfile[] = [
  {
    family: "London System",
    tier: "core",
    idea: t(
      "El alfil sale a f4 antes de jugar e3, así no queda encerrado. Con e3, c3 y Nbd2 las blancas forman una pirámide que sostiene d4 y apunta a e5.",
      "The bishop goes to f4 before e3, so it is not shut in. With e3, c3 and Nbd2 White builds a pyramid that holds d4 and points at e5.",
    ),
    white: t(
      "Busca Ne5 apoyado por d4 y f4 o por el alfil. Presta atención a b2: al salir el alfil de c1, ese peón pierde su defensor.",
      "Aim for Ne5 supported by d4 and the f4 bishop. Watch b2: once the c1 bishop leaves, that pawn loses its defender.",
    ),
    black: t(
      "Ataca pronto con …c5 y …Qb6, porque d4 y b2 son los puntos sensibles. También puedes ofrecer el cambio de alfiles con …Bd6 o fianchettar con …g6.",
      "Strike early with …c5 and …Qb6, because d4 and b2 are the sensitive points. You can also offer a bishop trade with …Bd6 or fianchetto with …g6.",
    ),
    placement: [
      at(
        "w",
        "B",
        "f4",
        "Controla e5 y queda fuera de la cadena e3-d4.",
        "It controls e5 and stands outside the e3-d4 chain.",
      ),
      at(
        "w",
        "B",
        "d3",
        "Apunta a h7 y acompaña al caballo de e5.",
        "It aims at h7 and works with a knight on e5.",
      ),
      at(
        "w",
        "N",
        "e5",
        "Avanzada que se apoya en d4 y prepara f4 o Qf3.",
        "An outpost backed by d4 that prepares f4 or Qf3.",
      ),
      at("b", "Q", "b6", "Ataca b2 y suma presión sobre d4.", "It attacks b2 and adds pressure on d4."),
      at(
        "b",
        "B",
        "d6",
        "Propone cambiar el alfil de f4, la mejor pieza menor blanca.",
        "It offers to trade the f4 bishop, White's best minor piece.",
      ),
    ],
    squares: [
      sq(
        "e5",
        "Casi todo el sistema trabaja para colocar un caballo aquí.",
        "Almost the whole system works to place a knight here.",
      ),
      sq(
        "b2",
        "Queda sin defensa tras Bf4; Qb3 o Rb1 suelen resolverlo.",
        "It is undefended after Bf4; Qb3 or Rb1 usually solves it.",
      ),
      sq(
        "h7",
        "Bd3 y un caballo en e5 crean amenazas aquí tras el enroque negro.",
        "Bd3 and a knight on e5 create threats here after Black castles.",
      ),
    ],
    breaks: [
      push(
        "b",
        "c5",
        "Ataca d4 y abre la diagonal a la dama de b6.",
        "It attacks d4 and opens the way for the queen to b6.",
      ),
      push(
        "w",
        "e4",
        "Tras Nbd2 y Bd3 convierte la pirámide en un centro móvil.",
        "After Nbd2 and Bd3 it turns the pyramid into a mobile center.",
      ),
      push(
        "b",
        "e5",
        "Contra …g6 y …d6, desafía el control blanco de esa casilla.",
        "From a …g6 and …d6 setup, it challenges White's grip on that square.",
      ),
    ],
    structures: ["carlsbad-structure", "outposts", "minority-attack"],
    continuations: [
      line(
        "d4 d5 Bf4 Nf6 e3 c5 c3 Nc6 Nd2 e6 Ngf3 Bd6 Bg3 O-O Bd3",
        "Esquema principal contra …d5. Bg3 deja que las negras cambien y abran la columna h para la torre blanca.",
        "The main setup against …d5. Bg3 invites Black to trade and open the h-file for White's rook.",
      ),
      line(
        "d4 Nf6 Nf3 g6 Bf4 Bg7 e3 d6 Be2 O-O h3",
        "Contra el fianchetto, h3 guarda una casa en h2 para el alfil. Las negras preparan …c5 o …e5.",
        "Against the fianchetto, h3 keeps h2 as a home for the bishop. Black prepares …c5 or …e5.",
      ),
      line(
        "d4 d5 Bf4 c5 e3 Nc6 Nf3 Nf6 c3 Qb6 Qb3 c4",
        "La prueba más directa: las damas se enfrentan en b3 y b6. Tras Qxb6 axb6 las negras obtienen la columna a semiabierta.",
        "The most direct test: queens face off on b3 and b6. After Qxb6 axb6 Black gets the half-open a-file.",
      ),
    ],
    tactics: [
      trick(
        "fork",
        "d4 d5 Bf4 c5 e3 Qb6 Nc3 Qxb2 Nxd5",
        8,
        "El caballo cae en d5 y amenaza Nc7+, con ataque a rey y torre. La dama que comió en b2 está lejos de la defensa.",
        "The knight lands on d5 and threatens Nc7+, hitting king and rook. The queen that ate on b2 is far from the defense.",
      ),
    ],
    mistakes: [
      slip(
        "d4 d5 Bf4 c5 e3 Qb6 Nc3 Qxb2",
        "Nxd5",
        "Tomar en b2 abandona d5 y c7. Nxd5 aprovecha el alfil de f4, que también mira a c7. …e6 mantiene todo protegido.",
        "Taking on b2 abandons d5 and c7. Nxd5 uses the f4 bishop, which also looks at c7. …e6 keeps everything protected.",
      ),
      slip(
        "d4 d5 Bf4 c5 e3 cxd4 Qxd4",
        "Nc6",
        "Recuperar con la dama regala un tiempo: …Nc6 la ataca y …e5 puede ganar otro contra el alfil. exd4 mantiene un peón en el centro.",
        "Recapturing with the queen gives away a tempo: …Nc6 hits it and …e5 may gain another on the bishop. exd4 keeps a pawn in the center.",
      ),
    ],
    plans: [
      plan(
        "w",
        "Con Ne5 instalado, juega f4 y Qf3 o cambia en d6 y busca e4. Si la columna h se abre tras …Bxg3, retrasa el enroque.",
        "With Ne5 in place, play f4 and Qf3, or trade on d6 and look for e4. If the h-file opens after …Bxg3, delay castling.",
      ),
      plan(
        "b",
        "Cambia los alfiles de casillas negras, presiona b2 y d4 y avanza en el flanco de dama con …b5 si c4 cerró la tensión.",
        "Trade dark-squared bishops, press b2 and d4, and advance on the queenside with …b5 if …c4 closed the tension.",
      ),
    ],
    difficulty: 1,
    prerequisites: ["piece-development", "center-control"],
  },
  {
    family: "Queen's Gambit",
    tier: "core",
    idea: t(
      "c4 ataca d5 desde el lado para que las blancas dominen el centro con e4. No es un gambito duradero: si las negras toman en c4, sostener ese peón suele costar caro.",
      "c4 attacks d5 from the side so White can dominate the center with e4. It is not a lasting gambit: if Black takes on c4, holding the pawn usually costs too much.",
    ),
    white: t(
      "Mantén la tensión en d5 mientras te desarrollas con Nc3 y Nf3. Si las negras toman en c4, recupera con e3 o gana centro con e4.",
      "Keep the tension on d5 while developing with Nc3 and Nf3. If Black takes on c4, regain the pawn with e3 or gain the center with e4.",
    ),
    black: t(
      "Sostén d5 con un peón: …e6 es firme y …c6 deja libre al alfil de c8. Si tomas en c4, hazlo para desarrollar, no para defender el peón con …b5.",
      "Support d5 with a pawn: …e6 is firm and …c6 leaves the c8 bishop free. If you take on c4, do it to develop, not to hold the pawn with …b5.",
    ),
    placement: [
      at(
        "w",
        "N",
        "c3",
        "Suma un atacante contra d5 y apoya e4.",
        "It adds an attacker on d5 and supports e4.",
      ),
      at(
        "w",
        "B",
        "g5",
        "Presiona al caballo de f6, defensor de d5.",
        "It pressures the f6 knight, a defender of d5.",
      ),
      at(
        "b",
        "N",
        "f6",
        "Defiende d5 y controla e4, pero solo después de apoyar con un peón.",
        "It defends d5 and controls e4, but only after a pawn supports d5.",
      ),
    ],
    squares: [
      sq(
        "d5",
        "Centro de la disputa: c4 y Nc3 la atacan; …e6 o …c6 la sostienen.",
        "The heart of the dispute: c4 and Nc3 attack it; …e6 or …c6 hold it.",
      ),
      sq(
        "e4",
        "Si d5 desaparece, las blancas ocupan esta casilla con un peón.",
        "If d5 disappears, White puts a pawn on this square.",
      ),
      sq(
        "c4",
        "El peón aquí parece ofrecido, pero e3 y Bxc4 lo recuperan.",
        "The pawn here looks offered, but e3 and Bxc4 win it back.",
      ),
    ],
    breaks: [
      push(
        "w",
        "e4",
        "El objetivo ideal cuando las negras ceden d5.",
        "The ideal goal when Black gives up d5.",
      ),
      push(
        "b",
        "c5",
        "Contraataca d4 una vez que d5 está segura.",
        "It counterattacks d4 once d5 is secure.",
      ),
      push(
        "b",
        "e5",
        "En líneas del gambito aceptado disputa el centro y da juego a las piezas.",
        "In accepted lines it challenges the center and gives the pieces play.",
      ),
    ],
    structures: ["carlsbad-structure", "isolated-pawns", "minority-attack"],
    continuations: [
      line(
        "d4 d5 c4 e6 Nc3 Nf6 cxd5 exd5 Bg5",
        "Rehusado con el cambio en d5: aparece la estructura Carlsbad, donde las blancas avanzan b4-b5.",
        "Declined with the d5 exchange: the Carlsbad structure appears, where White advances b4-b5.",
      ),
      line(
        "d4 d5 c4 c6 Nf3 Nf6 Nc3 dxc4 a4 Bf5",
        "Eslava: a4 impide …b5 y las negras sacan el alfil antes de …e6.",
        "Slav: a4 prevents …b5 and Black brings the bishop out before …e6.",
      ),
      line(
        "d4 d5 c4 dxc4 Nf3 Nf6 e3 e6 Bxc4 c5",
        "Aceptado: las blancas recuperan c4 y las negras atacan d4 enseguida.",
        "Accepted: White regains c4 and Black attacks d4 at once.",
      ),
    ],
    tactics: [
      trick(
        "trapped-piece",
        "d4 d5 c4 dxc4 e3 b5 a4 c6 axb5 cxb5 Qf3",
        10,
        "Al avanzar b y c, las negras abren la diagonal f3-a8. La torre está encerrada en a8 y pierden al menos una pieza.",
        "By moving the b- and c-pawns, Black opens the f3-a8 diagonal. The rook is shut in on a8 and Black loses at least a piece.",
      ),
    ],
    mistakes: [
      slip(
        "d4 d5 c4 dxc4 e3 b5 a4 c6",
        "axb5",
        "Defender el peón a toda costa abre líneas para las blancas. Tras axb5 cxb5, Qf3 ataca la torre de a8. Mejor devolver el peón.",
        "Defending the pawn at any cost opens lines for White. After axb5 cxb5, Qf3 attacks the a8 rook. It is better to return the pawn.",
      ),
      slip(
        "d4 d5 c4 Bf5",
        "cxd5 Bxb1 Rxb1 Qxd5",
        "El alfil sale sin sostener d5. Tras cxd5 las negras deben cambiarlo en b1 para recuperar el peón, y las blancas quedan con centro y pareja de alfiles.",
        "The bishop comes out without supporting d5. After cxd5 Black must trade it on b1 to regain the pawn, leaving White the center and the bishop pair.",
      ),
      slip(
        "d4 d5 c4 e5 cxd5",
        "Qxd5",
        "Contra el contragambito Albin conviene dxe5. Tomar en d5 deja a la dama negra centralizada con presión sobre d4.",
        "Against the Albin Countergambit dxe5 is right. Taking on d5 leaves Black's queen centralized with pressure on d4.",
      ),
    ],
    plans: [
      plan(
        "w",
        "Según la estructura: con cxd5 exd5, ataque de minorías en b; con d5 cedida, avanza e4 y usa el espacio central.",
        "Follow the structure: after cxd5 exd5, use the minority attack on the b-file; if d5 is given up, push e4 and use the central space.",
      ),
      plan(
        "b",
        "Resuelve el alfil de c8 y encuentra el momento de …c5. En la Carlsbad busca …Ne4 y juego en el flanco de rey.",
        "Solve the c8 bishop and find the moment for …c5. In the Carlsbad look for …Ne4 and kingside play.",
      ),
    ],
    difficulty: 2,
    prerequisites: ["center-control", "pawn-breaks"],
  },
  {
    family: "Queen's Gambit Declined",
    tier: "core",
    idea: t(
      "…e6 sostiene d5 con firmeza y abre el camino al alfil de f8. El precio es el alfil de c8, encerrado detrás de esa misma cadena.",
      "…e6 supports d5 firmly and opens the way for the f8 bishop. The price is the c8 bishop, shut in behind the same chain.",
    ),
    white: t(
      "Presiona d5 con Nc3, Bg5 y Qb3 o Qc2. El cambio cxd5 fija la estructura Carlsbad y prepara el avance b4-b5 contra c6.",
      "Press d5 with Nc3, Bg5 and Qb3 or Qc2. The exchange cxd5 fixes the Carlsbad structure and prepares b4-b5 against c6.",
    ),
    black: t(
      "Desarrolla con …Nf6, …Be7 y enroque. Luego libera el juego con …dxc4 y …c5, con …Ne4, o con …b6 y …Bb7.",
      "Develop with …Nf6, …Be7 and castling. Then free the game with …dxc4 and …c5, with …Ne4, or with …b6 and …Bb7.",
    ),
    placement: [
      at(
        "w",
        "B",
        "g5",
        "Clava o presiona al caballo de f6, que defiende d5 y e4.",
        "It pins or presses the f6 knight, which guards d5 and e4.",
      ),
      at("w", "R", "c1", "Se opone a la liberación …c5.", "It works against the freeing …c5."),
      at(
        "b",
        "B",
        "e7",
        "Rompe la clavada y prepara el enroque.",
        "It breaks the pin and prepares castling.",
      ),
      at(
        "b",
        "B",
        "b7",
        "En el sistema Tartakower resuelve el problema del alfil de c8.",
        "In the Tartakower system it solves the c8 bishop's problem.",
      ),
      at(
        "b",
        "N",
        "e4",
        "Cambia piezas y alivia la falta de espacio.",
        "It trades pieces and eases the lack of space.",
      ),
    ],
    squares: [
      sq(
        "e4",
        "Avanzada para un caballo negro y meta del avance blanco e4.",
        "An outpost for a black knight and the goal of White's e4 push.",
      ),
      sq(
        "c6",
        "En la Carlsbad se vuelve débil si las blancas logran b4-b5.",
        "In the Carlsbad it becomes weak if White achieves b4-b5.",
      ),
      sq("e5", "Un caballo blanco aquí presiona f7 y c6.", "A white knight here presses f7 and c6."),
    ],
    breaks: [
      push(
        "b",
        "c5",
        "La liberación principal: ataca d4 y abre la columna c.",
        "The main freeing break: it attacks d4 and opens the c-file.",
      ),
      push(
        "w",
        "b5",
        "En la Carlsbad ataca c6 con menos peones contra más.",
        "In the Carlsbad it attacks c6 with fewer pawns against more.",
      ),
      push(
        "w",
        "e4",
        "Con f3 y Nge2 abre el centro cuando las piezas están listas.",
        "With f3 and Nge2 it opens the center once the pieces are ready.",
      ),
    ],
    structures: ["carlsbad-structure", "minority-attack", "hanging-pawns"],
    continuations: [
      line(
        "d4 d5 c4 e6 Nc3 Nf6 Bg5 Be7 e3 O-O Nf3 h6 Bh4 b6",
        "Sistema Tartakower: …b6 activa el alfil de c8. Si aparecen peones colgantes en c5 y d5, serán fuerza y objetivo a la vez.",
        "Tartakower system: …b6 activates the c8 bishop. If hanging pawns appear on c5 and d5, they are both strength and target.",
      ),
      line(
        "d4 d5 c4 e6 Nc3 Nf6 cxd5 exd5 Bg5 Be7 e3 c6 Bd3 O-O Qc2",
        "Variante del Cambio: el alfil de c8 se libera, pero las blancas tienen el plan b4-b5 y vigilan h7.",
        "Exchange Variation: the c8 bishop is freed, but White has the b4-b5 plan and watches h7.",
      ),
      line(
        "d4 d5 c4 e6 Nf3 Nf6 Nc3 c5 cxd5 Nxd5 e4 Nxc3 bxc3",
        "Semi-Tarrasch: las negras dan el centro y lo atacan con …cxd4 y …Bb4+.",
        "Semi-Tarrasch: Black gives up the center and attacks it with …cxd4 and …Bb4+.",
      ),
      line(
        "d4 d5 c4 e6 Nc3 c5 cxd5 exd5 Nf3 Nc6 g3",
        "Tarrasch: las negras aceptan un peón aislado en d5 por actividad. Bg2 apunta directo a él.",
        "Tarrasch: Black accepts an isolated d5 pawn for activity. Bg2 aims straight at it.",
      ),
    ],
    tactics: [
      trick(
        "zwischenzug",
        "d4 d5 c4 e6 Nc3 Nf6 Bg5 Nbd7 cxd5 exd5 Nxd5 Nxd5 Bxd8 Bb4+ Qd2 Bxd2+ Kxd2 Kxd8",
        11,
        "Trampa del Elefante: el caballo clavado toma igual. Tras Bxd8, …Bb4+ solo puede taparse con la dama y las negras quedan con pieza extra.",
        "The Elephant Trap: the pinned knight captures anyway. After Bxd8, …Bb4+ can only be blocked by the queen and Black ends a piece up.",
      ),
      trick(
        "special-moves",
        "d4 d5 c4 e5 dxe5 d4 e3 Bb4+ Bd2 dxe3 Bxb4 exf2+ Ke2 fxg1=N+",
        7,
        "Trampa de Lasker en el Albin. La promoción a caballo da jaque; coronar dama permitiría a las blancas cambiar en d8.",
        "Lasker's Trap in the Albin. Promoting to a knight gives check; making a queen would let White trade on d8.",
      ),
    ],
    mistakes: [
      slip(
        "d4 d5 c4 e6 Nc3 Nf6 Bg5 Nbd7 cxd5 exd5 Nxd5",
        "Nxd5",
        "La clavada de g5 no es contra el rey. Tras …Nxd5 y Bxd8, el jaque en b4 recupera la dama con ganancia. e3 era lo correcto.",
        "The pin from g5 is not against the king. After …Nxd5 and Bxd8, the check on b4 regains the queen with profit. e3 was right.",
      ),
      slip(
        "d4 d5 c4 e5 dxe5 d4 e3",
        "Bb4+",
        "Contra el Albin, atacar d4 con e3 cae en …Bb4+ y …dxe3. Nf3 desarrolla y presiona d4 sin abrir la diagonal.",
        "Against the Albin, hitting d4 with e3 runs into …Bb4+ and …dxe3. Nf3 develops and presses d4 without opening lines at the king.",
      ),
    ],
    plans: [
      plan(
        "w",
        "En la Carlsbad prepara Rab1, b4 y b5 para crear un peón débil en c6 o d5. Con peones colgantes, bloquéalos y atácalos.",
        "In the Carlsbad prepare Rab1, b4 and b5 to create a weak pawn on c6 or d5. Against hanging pawns, blockade and attack them.",
      ),
      plan(
        "b",
        "Cambia dos o más piezas menores con …Ne4, y juega …c5 cuando d5 esté firme. En la Carlsbad ataca al rey con …Bd6 y …Re8.",
        "Trade two or more minor pieces with …Ne4, and play …c5 when d5 is firm. In the Carlsbad go for the king with …Bd6 and …Re8.",
      ),
    ],
    difficulty: 3,
    prerequisites: ["center-control", "pawn-breaks", "pin"],
  },
  {
    family: "Queen's Gambit Accepted",
    tier: "core",
    idea: t(
      "Las negras toman en c4 y ceden el centro por un momento. Mientras las blancas gastan jugadas en recuperar el peón, preparan …c5 o …e5 contra d4.",
      "Black takes on c4 and gives up the center for a moment. While White spends moves regaining the pawn, Black prepares …c5 or …e5 against d4.",
    ),
    white: t(
      "Recupera c4 con el alfil, que queda activo. Puedes hacerlo con calma por Nf3 y e3, o tomar todo el centro con e4.",
      "Regain c4 with the bishop, which becomes active there. You can do it calmly with Nf3 and e3, or take the whole center with e4.",
    ),
    black: t(
      "No te aferres al peón. Usa el tiempo para …Nf6, …e6 y …c5; luego …a6 y …b5 ganan espacio contra el alfil de c4.",
      "Do not cling to the pawn. Use the time for …Nf6, …e6 and …c5; then …a6 and …b5 gain space against the c4 bishop.",
    ),
    placement: [
      at("w", "B", "c4", "Recupera el peón y mira a e6 y f7.", "It regains the pawn and looks at e6 and f7."),
      at(
        "w",
        "R",
        "d1",
        "Apoya el avance d5 si aparece un peón aislado.",
        "It supports the d5 push if an isolated pawn arises.",
      ),
      at("b", "B", "b7", "Tras …a6 y …b5 controla e4 y d5.", "After …a6 and …b5 it controls e4 and d5."),
      at("b", "N", "c6", "Suma presión contra d4.", "It adds pressure on d4."),
    ],
    squares: [
      sq(
        "d4",
        "Con …c5 o …e5 las negras atacan este peón, el pilar blanco.",
        "With …c5 or …e5 Black attacks this pawn, White's pillar.",
      ),
      sq(
        "d5",
        "Casilla de ruptura blanca y de bloqueo negro en el peón aislado.",
        "White's break square and Black's blockade square in isolated-pawn positions.",
      ),
      sq(
        "f7",
        "El alfil de c4 la presiona, así que abrir la columna d puede ser peligroso.",
        "The c4 bishop presses it, so opening the d-file can be dangerous.",
      ),
    ],
    breaks: [
      push(
        "b",
        "c5",
        "Ataca d4 y desarrolla el flanco de dama.",
        "It attacks d4 and develops the queenside.",
      ),
      push(
        "b",
        "e5",
        "Contra e3 o e4 abre el centro de inmediato.",
        "Against e3 or e4 it opens the center immediately.",
      ),
      push(
        "w",
        "d5",
        "Con piezas activas transforma el peón aislado en un ataque.",
        "With active pieces it turns the isolated pawn into an attack.",
      ),
      push("w", "e4", "Ocupa el centro que las negras dejaron.", "It takes the center Black has left."),
    ],
    structures: ["isolated-pawns", "pawn-majorities"],
    continuations: [
      line(
        "d4 d5 c4 dxc4 Nf3 Nf6 e3 e6 Bxc4 c5 O-O a6",
        "Línea Clásica. …a6 prepara …b5; las blancas eligen entre a4, Qe2 o cambiar en c5.",
        "Classical line. …a6 prepares …b5; White chooses between a4, Qe2 or exchanging on c5.",
      ),
      line(
        "d4 d5 c4 dxc4 e4 e5 Nf3 exd4 Bxc4 Nc6",
        "Contra e4, …e5 golpea antes de que el centro se consolide. Las blancas buscan actividad por el peón de d4.",
        "Against e4, …e5 strikes before the center settles. White seeks activity for the d4 pawn.",
      ),
      line(
        "d4 d5 c4 dxc4 e3 e5 Bxc4 exd4 exd4 Nf6",
        "Peón aislado muy temprano: d4 es débil, pero todas las piezas blancas salen con facilidad.",
        "A very early isolated pawn: d4 is weak, but all of White's pieces come out easily.",
      ),
    ],
    tactics: [
      trick(
        "deflection",
        "d4 d5 c4 dxc4 Nf3 c5 e3 cxd4 Bxc4 dxe3 Bxf7+ Kxf7 Qxd8",
        10,
        "Tomar en e3 abre la columna d. Bxf7+ aparta al rey de la defensa de d8 y las blancas ganan la dama.",
        "Taking on e3 opens the d-file. Bxf7+ drags the king away from guarding d8 and White wins the queen.",
      ),
    ],
    mistakes: [
      slip(
        "d4 d5 c4 dxc4 e3 b5",
        "a4",
        "Defender c4 debilita toda la cadena. a4 la ataca de inmediato, y …c6 permite axb5 y Qf3. Mejor …Nf6 y dejar ir el peón.",
        "Defending c4 weakens the whole chain. a4 hits it at once, and …c6 allows axb5 and Qf3. Better …Nf6, letting the pawn go.",
      ),
      slip(
        "d4 d5 c4 dxc4 Nf3 c5 e3 cxd4 Bxc4 dxe3",
        "Bxf7+",
        "El segundo peón es veneno: con la columna d abierta, Bxf7+ gana la dama. …e6 cierra la diagonal a tiempo.",
        "The second pawn is poison: with the d-file open, Bxf7+ wins the queen. …e6 closes the diagonal in time.",
      ),
      slip(
        "d4 d5 c4 dxc4 Qa4+ Nc6 Qxc4",
        "Qxd4",
        "La dama se distrae y deja d4 sin defensa. Tras Qa4+ Nc6 había que cuidar ese peón con Nf3 antes de recuperar c4.",
        "The queen gets distracted and leaves d4 undefended. After Qa4+ Nc6, that pawn needed Nf3 before regaining c4.",
      ),
    ],
    plans: [
      plan(
        "w",
        "Con peón aislado, coloca Qe2, Rd1 y Nc3 y busca d5. Sin él, aprovecha la mayoría central con e4.",
        "With an isolated pawn, set up Qe2, Rd1 and Nc3 and look for d5. Without one, use the central majority with e4.",
      ),
      plan(
        "b",
        "Bloquea d5 con un caballo, completa …b5 y …Bb7, y cambia damas si las blancas toman en c5.",
        "Blockade d5 with a knight, complete …b5 and …Bb7, and accept a queen trade if White takes on c5.",
      ),
    ],
    difficulty: 2,
    prerequisites: ["center-control", "development-tempo", "isolated-pawns"],
  },
  {
    family: "English Opening",
    tier: "core",
    idea: t(
      "c4 controla d5 sin comprometer los peones d y e. Con …e5 se obtiene una Siciliana con colores invertidos y un tiempo extra para las blancas.",
      "c4 controls d5 without committing the d- and e-pawns. After …e5 the game is a Sicilian with colors reversed and an extra tempo for White.",
    ),
    white: t(
      "Refuerza d5 con Nc3, g3 y Bg2. Según la respuesta, expande con b4 en el flanco de dama o transpone a aperturas de d4.",
      "Reinforce d5 with Nc3, g3 and Bg2. Depending on the reply, expand with b4 on the queenside or transpose to d4 openings.",
    ),
    black: t(
      "Elige tu estructura: …e5 para ocupar el centro, …c5 para la simetría, o …Nf6 y …e6 para preparar …d5. Calcula bien …d5, porque c4 ya lo ataca.",
      "Choose your structure: …e5 to take the center, …c5 for symmetry, or …Nf6 and …e6 to prepare …d5. Check …d5 carefully, because c4 already attacks it.",
    ),
    placement: [
      at(
        "w",
        "B",
        "g2",
        "Presiona d5 y b7 por la gran diagonal.",
        "It presses d5 and b7 along the long diagonal.",
      ),
      at("w", "R", "b1", "Prepara la expansión b4-b5.", "It prepares the b4-b5 expansion."),
      at(
        "b",
        "N",
        "b6",
        "Tras …d5 y cxd5 Nxd5, se retira aquí y sigue mirando c4 y d5.",
        "After …d5 and cxd5 Nxd5, it retreats here and still watches c4 and d5.",
      ),
      at("b", "B", "g7", "En esquemas con …g6 disputa d4 y e5.", "In …g6 setups it contests d4 and e5."),
    ],
    squares: [
      sq(
        "d5",
        "Toda la configuración con c4, Nc3 y Bg2 apunta a esta casilla.",
        "The whole setup with c4, Nc3 and Bg2 aims at this square.",
      ),
      sq(
        "d4",
        "Si las blancas juegan e4, esta casilla se vuelve accesible para un caballo negro.",
        "If White plays e4, this square becomes available to a black knight.",
      ),
      sq("b5", "Meta del avance b4-b5 contra el caballo de c6.", "The goal of b4-b5 against the c6 knight."),
    ],
    breaks: [
      push(
        "w",
        "b4",
        "Gana espacio donde el alfil de g2 ya presiona.",
        "It gains space where the g2 bishop already presses.",
      ),
      push(
        "w",
        "d4",
        "Abre el centro cuando el desarrollo está completo.",
        "It opens the center once development is complete.",
      ),
      push(
        "b",
        "d5",
        "Con …Nf6 previo libera las piezas y crea la Siciliana invertida abierta.",
        "Prepared by …Nf6 it frees the pieces and creates a reversed Open Sicilian.",
      ),
      push(
        "b",
        "f5",
        "En el sistema cerrado con …e5 inicia el ataque en el flanco de rey.",
        "In the closed system with …e5 it starts a kingside attack.",
      ),
    ],
    structures: ["sicilian-structures", "space-advantage"],
    continuations: [
      line(
        "c4 e5 Nc3 Nf6 Nf3 Nc6 g3 d5 cxd5 Nxd5 Bg2 Nb6 O-O Be7",
        "Dragón invertido con un tiempo más. …Nb6 evita trucos en d5 y e5.",
        "A reversed Dragon with an extra tempo. …Nb6 avoids tricks on d5 and e5.",
      ),
      line(
        "c4 c5 Nc3 Nc6 g3 g6 Bg2 Bg7 Nf3 Nf6 O-O O-O",
        "Simétrica: el primer avance d4 o …d5 rompe el equilibrio.",
        "Symmetrical: the first d4 or …d5 push breaks the balance.",
      ),
      line(
        "c4 Nf6 Nc3 e6 e4 d5 e5",
        "Sistema Mikenas: las blancas ocupan el centro de golpe y las negras responden …d4 atacando a c3.",
        "Mikenas system: White takes the center at once and Black replies …d4, attacking c3.",
      ),
      line(
        "c4 e5 Nc3 Nc6 g3 g6 Bg2 Bg7 d3 d6 e4",
        "Sistema Botvinnik: peones en c4 y e4 cierran d5 a cambio de la casilla d4.",
        "Botvinnik system: pawns on c4 and e4 clamp d5 at the cost of the d4 square.",
      ),
    ],
    tactics: [
      trick(
        "trapped-piece",
        "c4 e5 Nc3 Nf6 Nf3 e4 Ne5 d6 Ng4 Bxg4",
        7,
        "El caballo de e5 está rodeado: …d6 lo ataca y g4 está cubierta por el alfil de c8 y el caballo de f6.",
        "The e5 knight is surrounded: …d6 attacks it, and g4 is covered by the c8 bishop and the f6 knight.",
      ),
    ],
    mistakes: [
      slip(
        "c4 e5 Nc3 d5",
        "cxd5",
        "Jugar …d5 antes de …Nf6 cuesta un peón, porque el caballo de c3 protege d5 tras la captura. Prepara el avance primero.",
        "Playing …d5 before …Nf6 costs a pawn, because the c3 knight protects d5 after the capture. Prepare the push first.",
      ),
      slip(
        "c4 e5 Nc3 Nf6 Nf3 e4 Ne5",
        "d6",
        "Avanzar parece activo, pero el caballo no tiene retorno tras …d6. Desde f3 debe ir a g5 o d4.",
        "Going forward looks active, but the knight has no way back after …d6. From f3 it should go to g5 or d4.",
      ),
      slip(
        "c4 e5 g3 d5 cxd5 Qxd5 Nc3",
        "Qxh1",
        "g3 abrió la diagonal h1-a8. Antes de atacar a la dama con Nc3 hay que cubrir la torre con Nf3.",
        "g3 opened the h1-a8 diagonal. Before hitting the queen with Nc3, the rook must be covered with Nf3.",
      ),
    ],
    plans: [
      plan(
        "w",
        "Con …e5, avanza Rb1 y b4-b5 para expulsar al caballo de c6 y dominar d5. Contra …c5, prepara d4 o b4.",
        "Against …e5, play Rb1 and b4-b5 to evict the c6 knight and dominate d5. Against …c5, prepare d4 or b4.",
      ),
      plan(
        "b",
        "Usa el espacio que da e5: desarrolla …Be6, prepara …f5 y lleva un caballo a d4 si las blancas juegan e4.",
        "Use the e5 space: develop …Be6, prepare …f5, and put a knight on d4 if White plays e4.",
      ),
    ],
    difficulty: 3,
    prerequisites: ["center-control", "opening-move-order"],
  },
  {
    family: "Catalan Opening",
    tier: "core",
    idea: t(
      "Las blancas unen d4 y c4 con el alfil en g2. Ese alfil presiona d5 y b7, y sigue siendo molesto incluso si las negras toman en c4.",
      "White joins d4 and c4 with a bishop on g2. That bishop presses d5 and b7 and stays annoying even if Black takes on c4.",
    ),
    white: t(
      "Enroca y recupera c4 con Qc2 o Qa4 sin prisa. Tu ventaja está en la gran diagonal y en impedir que el alfil de c8 salga bien.",
      "Castle and regain c4 with Qc2 or Qa4 without hurry. Your edge lies in the long diagonal and in making the c8 bishop hard to develop.",
    ),
    black: t(
      "Decide entre abrir con …dxc4, seguido de …a6 y …b5 o …c5, y cerrar con …c6 y …Nbd7. Antes de …b5 mira la torre de a8.",
      "Choose between opening with …dxc4, followed by …a6 and …b5 or …c5, and staying closed with …c6 and …Nbd7. Before …b5, look at the a8 rook.",
    ),
    placement: [
      at(
        "w",
        "B",
        "g2",
        "La pieza que define la apertura: mira a d5, c6, b7 y a8.",
        "The piece that defines the opening: it looks at d5, c6, b7 and a8.",
      ),
      at("w", "Q", "c2", "Recupera c4 y apoya e4.", "It regains c4 and supports e4."),
      at("b", "B", "c6", "Tras …Bd7-c6 se opone al alfil de g2.", "After …Bd7-c6 it opposes the g2 bishop."),
      at(
        "b",
        "B",
        "e7",
        "Lugar sólido que permite enrocar pronto.",
        "A solid spot that allows early castling.",
      ),
    ],
    squares: [
      sq("b7", "Punto final de la presión del alfil de g2.", "The end point of the g2 bishop's pressure."),
      sq(
        "c4",
        "Las blancas no siempre recuperan enseguida; a4 y Qc2 lo hacen con orden.",
        "White does not always regain it at once; a4 and Qc2 do so in good order.",
      ),
      sq(
        "e5",
        "Un caballo blanco aquí descubre además al alfil de g2.",
        "A white knight here also uncovers the g2 bishop.",
      ),
    ],
    breaks: [
      push(
        "w",
        "e4",
        "En la línea cerrada abre la diagonal del alfil de g2.",
        "In the closed line it opens the g2 bishop's diagonal.",
      ),
      push(
        "b",
        "c5",
        "Ataca d4 y evita que las blancas dominen el flanco de dama.",
        "It attacks d4 and stops White from dominating the queenside.",
      ),
      push(
        "b",
        "b5",
        "Tras …dxc4 y …a6 gana espacio, si la gran diagonal está controlada.",
        "After …dxc4 and …a6 it gains space, if the long diagonal is under control.",
      ),
    ],
    structures: ["space-advantage", "pawn-majorities", "semi-open-files"],
    continuations: [
      line(
        "d4 Nf6 c4 e6 g3 d5 Nf3 Be7 Bg2 O-O O-O dxc4 Qc2 a6",
        "Catalana Abierta: …a6 amenaza …b5. a4 lo impide y Qxc4 recupera el peón.",
        "Open Catalan: …a6 threatens …b5. a4 stops it and Qxc4 regains the pawn.",
      ),
      line(
        "d4 Nf6 c4 e6 g3 d5 Bg2 dxc4 Nf3 c5 O-O Nc6",
        "Las negras devuelven presión al centro con …c5. La partida suele pasar a un final con el alfil de g2 activo.",
        "Black returns pressure to the center with …c5. The game often reaches an ending with an active g2 bishop.",
      ),
      line(
        "d4 Nf6 c4 e6 g3 Bb4+ Bd2 Be7 Bg2 d5 Nf3 O-O O-O c6",
        "Catalana Cerrada: el jaque lleva el alfil blanco a d2. Las negras son sólidas pero tienen poco espacio.",
        "Closed Catalan: the check draws White's bishop to d2. Black is solid but short of space.",
      ),
    ],
    tactics: [
      trick(
        "double-attack",
        "d4 Nf6 c4 e6 g3 d5 Nf3 Be7 Bg2 O-O O-O dxc4 Qc2 b5 a4 c6 axb5 cxb5 Ng5",
        18,
        "Un salto, dos ideas: presión sobre h7 por la diagonal c2-h7 y Bxa8 por la gran diagonal.",
        "One jump, two ideas: pressure on h7 along the c2-h7 diagonal, and Bxa8 along the long diagonal.",
      ),
    ],
    mistakes: [
      slip(
        "d4 Nf6 c4 e6 g3 d5 Nf3 Be7 Bg2 O-O O-O dxc4 Qc2 b5 a4 c6",
        "axb5",
        "Apoyar b5 con …c6 abre la gran diagonal cuando las blancas toman. Tras …cxb5, Ng5 ataca a8 y h7. …Bb7 cubría la torre.",
        "Supporting b5 with …c6 opens the long diagonal when White takes. After …cxb5, Ng5 hits a8 and h7. …Bb7 covered the rook.",
      ),
      slip(
        "d4 Nf6 c4 e6 g3 d5 Bg2 dxc4 Nf3 b5",
        "a4",
        "Defender c4 tan pronto expone la cadena: a4 la rompe y Ne5 suma el ataque del alfil de g2. …c5 o …Nc6 son más fiables.",
        "Defending c4 so early exposes the chain: a4 breaks it and Ne5 adds the g2 bishop's attack. …c5 or …Nc6 is more reliable.",
      ),
    ],
    plans: [
      plan(
        "w",
        "Mantén la presión sobre b7 y c6, coloca torres en c1 y d1 y cambia damas si el alfil de g2 domina el final.",
        "Keep the pressure on b7 and c6, put rooks on c1 and d1 and trade queens if the g2 bishop rules the ending.",
      ),
      plan(
        "b",
        "Neutraliza la gran diagonal con …Bd7-c6 o …Bb7 y logra …c5. Si está cerrado, usa …b6 y …Rc8 antes de romper.",
        "Neutralize the long diagonal with …Bd7-c6 or …Bb7 and achieve …c5. If it is closed, use …b6 and …Rc8 before breaking.",
      ),
    ],
    difficulty: 4,
    prerequisites: ["center-control", "piece-activity", "strategic-planning"],
  },
  {
    family: "King's Indian Defense",
    tier: "core",
    idea: t(
      "Las negras permiten c4, d4 y e4 y luego golpean con …e5 o …c5. Cuando d5 cierra el centro, cada bando ataca por donde apuntan sus peones.",
      "Black allows c4, d4 and e4 and then strikes with …e5 or …c5. When d5 closes the center, each side attacks where its pawns point.",
    ),
    white: t(
      "Con el centro cerrado, tu avance es c5 en el flanco de dama. Prepáralo con b4 o Ne1-d3 y vigila que el ataque negro no llegue antes.",
      "With the center closed, your break is c5 on the queenside. Prepare it with b4 or Ne1-d3 and make sure Black's attack does not arrive first.",
    ),
    black: t(
      "Tras …e5 y d5, retira el caballo a e7, mueve el de f6 y juega …f5. Si las blancas cambian en e5, busca d4 para tus piezas.",
      "After …e5 and d5, retreat the knight to e7, move the f6 knight and play …f5. If White trades on e5, aim your pieces at d4.",
    ),
    placement: [
      at(
        "b",
        "B",
        "g7",
        "Presiona d4 y e5; queda pasivo si el centro se cierra, pero defiende al rey.",
        "It presses d4 and e5; it turns passive if the center closes, but it guards the king.",
      ),
      at(
        "b",
        "N",
        "e7",
        "Desde aquí apoya …f5 y puede ir a g6.",
        "From here it supports …f5 and can go to g6.",
      ),
      at("b", "N", "h5", "Libera el peón f y mira a f4.", "It frees the f-pawn and eyes f4."),
      at("w", "N", "d3", "Apoya c5 y vigila f4 y e5.", "It supports c5 and watches f4 and e5."),
      at(
        "w",
        "B",
        "e2",
        "Controla g4 y h5 en la línea Clásica.",
        "It controls g4 and h5 in the Classical line.",
      ),
    ],
    squares: [
      sq(
        "f4",
        "Con peones en e5 y f5, es la entrada soñada de un caballo negro.",
        "With pawns on e5 and f5, it is the dream entry for a black knight.",
      ),
      sq(
        "d5",
        "Al avanzar aquí las blancas cierran el centro y definen el plan de ambos.",
        "By pushing here White closes the center and sets both sides' plans.",
      ),
      sq(
        "c7",
        "La ruptura c5 abre la columna c hacia este punto.",
        "The c5 break opens the c-file toward this point.",
      ),
    ],
    breaks: [
      push(
        "b",
        "e5",
        "Ataca d4 y pregunta si las blancas cierran, cambian o mantienen la tensión.",
        "It hits d4 and asks White to close, trade or keep the tension.",
      ),
      push(
        "b",
        "f5",
        "Con el centro cerrado inicia el asalto al rey.",
        "With the center closed it starts the assault on the king.",
      ),
      push("w", "c5", "Ataca d6, el apoyo de e5.", "It attacks d6, the support of e5."),
    ],
    structures: ["kings-indian-structures", "pawn-chains"],
    continuations: [
      line(
        "d4 Nf6 c4 g6 Nc3 Bg7 e4 d6 Nf3 O-O Be2 e5 O-O Nc6 d5 Ne7",
        "Variante Clásica: la carrera más conocida. Las blancas van por c5; las negras, por …f5.",
        "Classical Variation: the best-known race. White goes for c5; Black goes for …f5.",
      ),
      line(
        "d4 Nf6 c4 g6 Nc3 Bg7 e4 d6 f3 O-O Be3 e5 d5 Nh5 Qd2",
        "Sämisch: f3 refuerza e4 y prepara enroque largo. Las negras juegan …f5 enseguida.",
        "Sämisch: f3 reinforces e4 and prepares long castling. Black plays …f5 soon.",
      ),
      line(
        "d4 Nf6 c4 g6 Nf3 Bg7 g3 O-O Bg2 d6 O-O Nbd7 Nc3 e5",
        "Fianchetto: el alfil de g2 protege al rey y frena el ataque. El juego negro se centra en e5 y c5.",
        "Fianchetto: the g2 bishop protects the king and dampens the attack. Black's play centers on e5 and c5.",
      ),
    ],
    tactics: [
      trick(
        "discovered-attack",
        "d4 Nf6 c4 g6 Nc3 Bg7 e4 d6 Nf3 O-O Be2 e5 dxe5 dxe5 Qxd8 Rxd8 Nxe5 Nxe4 Nxe4 Bxe5",
        17,
        "El peón de e5 no se gana: …Nxe4 descubre al alfil de g7 contra e5 y las negras recuperan el material.",
        "The e5 pawn is not really won: …Nxe4 uncovers the g7 bishop against e5 and Black regains the material.",
      ),
      trick(
        "pin",
        "d4 Nf6 c4 g6 Nc3 Bg7 e4 d6 Be2 O-O Bg5 e5 dxe5 dxe5 Qxd8 Rxd8 Nd5",
        16,
        "Con el alfil en g5, el caballo de f6 está clavado a la torre de d8. Nd5 lo ataca otra vez y también mira a c7.",
        "With the bishop on g5, the f6 knight is pinned to the d8 rook. Nd5 attacks it again and also eyes c7.",
      ),
    ],
    mistakes: [
      slip(
        "d4 Nf6 c4 g6 Nc3 Bg7 e4 d6 e5",
        "dxe5",
        "El centro es grande, no invulnerable. Tras dxe5 dxe5 y el cambio de damas, el rey blanco pierde el enroque y e5 queda débil.",
        "The center is big, not invulnerable. After dxe5 dxe5 and the queen trade, White's king can no longer castle and e5 is weak.",
      ),
      slip(
        "d4 Nf6 c4 g6 Nc3 Bg7 e4 d6 Nf3 O-O Be2 e5 O-O Nxe4",
        "Nxe4 f5 Nc3",
        "El truco …Nxe4 no funciona aquí: tras Nxe4 f5, el caballo vuelve con calma a c3 y las negras no recuperan la pieza.",
        "The …Nxe4 trick does not work here: after Nxe4 f5, the knight calmly returns to c3 and Black does not regain the piece.",
      ),
      slip(
        "d4 Nf6 c4 g6 Nc3 Bg7 e4 d6 Nf3 O-O Be2 e5 O-O Nc6 d5 Nd4",
        "Nxd4 exd4 Qxd4",
        "El salto a d4 entrega un peón sin compensación suficiente. …Ne7 mantiene la estructura y prepara …f5.",
        "The jump to d4 gives up a pawn without enough in return. …Ne7 keeps the structure and prepares …f5.",
      ),
    ],
    plans: [
      plan(
        "w",
        "Abre la columna c con c5 y cxd6, entra por c7 y cambia el alfil de c8, pieza clave del ataque negro.",
        "Open the c-file with c5 and cxd6, enter on c7 and trade the c8 bishop, a key piece in Black's attack.",
      ),
      plan(
        "b",
        "Juega …f5-f4, …g5 y …Ng6, y conserva el alfil de c8 para sacrificarlo en h3 si hace falta.",
        "Play …f5-f4, …g5 and …Ng6, and keep the c8 bishop for a possible sacrifice on h3.",
      ),
    ],
    difficulty: 4,
    prerequisites: ["pawn-chains", "pawn-breaks", "space-advantage"],
  },
  {
    family: "Queen's Indian Defense",
    tier: "core",
    idea: t(
      "…b6 lleva el alfil a b7 o a6 para controlar e4 con piezas en vez de ocupar el centro con peones. Toda la apertura gira en torno a esa casilla.",
      "…b6 brings the bishop to b7 or a6 to control e4 with pieces instead of occupying the center with pawns. The whole opening turns on that square.",
    ),
    white: t(
      "Opón tu alfil en g2 y prepara e4 o d5. Con a3 evitas …Bb4 y preparas Nc3 sin clavada.",
      "Oppose with your own bishop on g2 and prepare e4 or d5. With a3 you avoid …Bb4 and prepare Nc3 without a pin.",
    ),
    black: t(
      "Mantén e4 bajo control con …Bb7, …Nf6 y …Ne4. Más tarde ataca con …c5 o …d5 según cómo esté el centro.",
      "Keep e4 under control with …Bb7, …Nf6 and …Ne4. Later strike with …c5 or …d5 depending on the center.",
    ),
    placement: [
      at(
        "b",
        "B",
        "b7",
        "Controla e4 y d5 desde la gran diagonal.",
        "It controls e4 and d5 from the long diagonal.",
      ),
      at(
        "b",
        "B",
        "a6",
        "Ataca c4 y obliga a b3, que quita esa casilla a la dama.",
        "It hits c4 and provokes b3, which takes that square from the queen.",
      ),
      at(
        "b",
        "N",
        "e4",
        "Ocupa la casilla clave y cambia al caballo de c3.",
        "It occupies the key square and trades the c3 knight.",
      ),
      at("w", "B", "g2", "Se opone al alfil de b7.", "It opposes the b7 bishop."),
    ],
    squares: [
      sq(
        "e4",
        "Si las blancas logran un peón aquí con apoyo, las negras han perdido la primera batalla.",
        "If White gets a supported pawn here, Black has lost the first battle.",
      ),
      sq(
        "d5",
        "Un avance blanco cierra la diagonal del alfil de b7.",
        "A white push here shuts the b7 bishop's diagonal.",
      ),
      sq("c4", "Blanco de …Ba6.", "The target of …Ba6."),
    ],
    breaks: [
      push(
        "w",
        "d5",
        "Gana espacio y encierra al alfil de b7.",
        "It gains space and shuts in the b7 bishop.",
      ),
      push(
        "w",
        "e4",
        "Completa el centro si las negras pierden el control.",
        "It completes the center if Black loses control.",
      ),
      push(
        "b",
        "c5",
        "Ataca d4 cuando el alfil de b7 ya apoya e4.",
        "It attacks d4 once the b7 bishop supports e4.",
      ),
      push(
        "b",
        "d5",
        "Ocupa el centro y estabiliza e4.",
        "It takes a share of the center and stabilizes e4.",
      ),
    ],
    structures: ["hanging-pawns", "space-advantage"],
    continuations: [
      line(
        "d4 Nf6 c4 e6 Nf3 b6 g3 Bb7 Bg2 Be7 O-O O-O Nc3 Ne4 Qc2 Nxc3 Qxc3",
        "Línea clásica: las negras cambian el caballo que apoyaba e4 y luego luchan con …f5 o …Be4.",
        "Classical line: Black trades the knight that supported e4 and then fights with …f5 or …Be4.",
      ),
      line(
        "d4 Nf6 c4 e6 Nf3 b6 g3 Ba6 b3 Bb4+ Bd2 Be7 Bg2 c6",
        "Línea moderna: …Ba6 y …Bb4+ descolocan las piezas blancas antes de jugar …d5.",
        "Modern line: …Ba6 and …Bb4+ disturb White's pieces before …d5.",
      ),
      line(
        "d4 Nf6 c4 e6 Nf3 b6 a3 Bb7 Nc3 d5 cxd5 Nxd5",
        "Sistema Petrosian: a3 evita la clavada y prepara d5 y e4. Las negras responden …d5 a tiempo.",
        "Petrosian system: a3 avoids the pin and prepares d5 and e4. Black answers …d5 in time.",
      ),
      line(
        "d4 Nf6 c4 e6 Nf3 b6 e3 Bb7 Bd3 d5 O-O Bd6",
        "Con e3 las blancas se desarrollan sin fianchetto. Pueden surgir peones colgantes tras …c5 y cambios.",
        "With e3 White develops without a fianchetto. Hanging pawns may arise after …c5 and exchanges.",
      ),
    ],
    tactics: [
      trick(
        "zwischenzug",
        "d4 Nf6 c4 e6 Nf3 b6 g3 Bb7 Bg2 Be7 O-O O-O Nc3 Ne4 Qc2 Nxc3 Ng5 Nxe2+ Qxe2 Bxg2 Kxg2 Bxg5",
        17,
        "Ng5 amenaza Qxh7# y Bxb7, pero …Nxe2+ llega con jaque. La dama abandona c2, desaparece el mate y cae el caballo de g5.",
        "Ng5 threatens Qxh7# and Bxb7, but …Nxe2+ comes with check. The queen leaves c2, the mate disappears and the g5 knight falls.",
      ),
    ],
    mistakes: [
      slip(
        "d4 Nf6 c4 e6 Nf3 b6 g3 Bb7 Bg2 Be7 O-O O-O Nc3 Ne4 Qc2 Nxc3 Ng5",
        "Nxe2+",
        "La doble amenaza es ingeniosa y falla por un jaque intermedio. Qxc3 recupera la pieza sin riesgos.",
        "The double threat is clever and fails to an in-between check. Qxc3 regains the piece without risk.",
      ),
      slip(
        "d4 Nf6 c4 e6 Nf3 b6 g3 Bb7 Bg2 b5",
        "cxb5",
        "Las negras gastan dos jugadas con el mismo peón y lo pierden. El alfil de b7 debía ayudar a e4 con …Be7, enroque y …Ne4.",
        "Black spends two moves on the same pawn and loses it. The b7 bishop should help on e4 with …Be7, castling and …Ne4.",
      ),
      slip(
        "d4 Nf6 c4 e6 Nf3 b6 g3 Bb7 Bg2 Be7 O-O O-O Nc3 Ne4 Qc2 f5",
        "Ne5",
        "Sostener e4 con …f5 olvida la diagonal: Ne5 descubre al alfil de g2 y presiona e4. Cambiar antes en c3 lo evita.",
        "Supporting e4 with …f5 forgets the diagonal: Ne5 uncovers the g2 bishop and presses e4. Trading on c3 first avoids it.",
      ),
    ],
    plans: [
      plan(
        "w",
        "Usa el espacio con Rd1, b3 y Bb2, y juega d5 cuando el alfil de b7 quede encerrado.",
        "Use the space with Rd1, b3 and Bb2, and play d5 when it shuts in the b7 bishop.",
      ),
      plan(
        "b",
        "Cambia una o dos piezas por e4, controla la columna c y golpea d4 con …c5.",
        "Trade a piece or two through e4, use the c-file and hit d4 with …c5.",
      ),
    ],
    difficulty: 3,
    prerequisites: ["center-control", "piece-coordination"],
  },
  {
    family: "Nimzo-Indian Defense",
    tier: "core",
    idea: t(
      "…Bb4 clava al caballo de c3 y así impide e4. Las negras están dispuestas a cambiar ese alfil por el caballo si a cambio doblan los peones de c.",
      "…Bb4 pins the c3 knight and so stops e4. Black is willing to trade that bishop for the knight if it doubles White's c-pawns.",
    ),
    white: t(
      "Decide si aceptas peones doblados por la pareja de alfiles, con a3 o e3, o si los evitas con Qc2. Tu meta de largo plazo es abrir el centro para los alfiles.",
      "Decide whether to accept doubled pawns for the bishop pair, with a3 or e3, or avoid them with Qc2. Your long-term goal is to open the center for the bishops.",
    ),
    black: t(
      "Si doblas los peones, bloquea con …c5, …d6 y …e5 y ataca c4. Si las blancas juegan Qc2, abre rápido el centro, porque les falta desarrollo.",
      "If you double the pawns, blockade with …c5, …d6 and …e5 and attack c4. If White plays Qc2, open the center fast, because White lags in development.",
    ),
    placement: [
      at(
        "b",
        "B",
        "b4",
        "Clava a c3 y controla e4 de forma indirecta.",
        "It pins c3 and controls e4 indirectly.",
      ),
      at("b", "B", "b7", "Tras …b6 añade otro control sobre e4.", "After …b6 it adds another guard on e4."),
      at(
        "b",
        "N",
        "a5",
        "Ataca el peón de c4 cuando está doblado.",
        "It attacks the c4 pawn when it is doubled.",
      ),
      at("w", "Q", "c2", "Evita los peones doblados y apoya e4.", "It avoids doubled pawns and supports e4."),
      at("w", "B", "d3", "Se desarrolla y ayuda a preparar e4.", "It develops and helps prepare e4."),
    ],
    squares: [
      sq(
        "e4",
        "La clavada en c3 existe para que las blancas no ocupen esta casilla.",
        "The pin on c3 exists to stop White from occupying this square.",
      ),
      sq(
        "c4",
        "Con peones doblados, el de c4 no puede ser defendido por otro peón.",
        "With doubled pawns, the one on c4 cannot be defended by another pawn.",
      ),
      sq(
        "c3",
        "Aquí se produce el cambio que define la partida.",
        "The exchange that defines the game happens here.",
      ),
    ],
    breaks: [
      push("b", "c5", "Ataca d4 y fija el peón de c4.", "It attacks d4 and fixes the c4 pawn."),
      push(
        "b",
        "d5",
        "Contra e3 y Qc2 ocupa directamente parte del centro.",
        "Against e3 and Qc2 it takes a direct share of the center.",
      ),
      push(
        "w",
        "e4",
        "Con f3 o Bd3 abre líneas para la pareja de alfiles.",
        "With f3 or Bd3 it opens lines for the bishop pair.",
      ),
    ],
    structures: ["doubled-pawns", "bishop-pair", "isolated-pawns"],
    continuations: [
      line(
        "d4 Nf6 c4 e6 Nc3 Bb4 e3 O-O Bd3 d5 Nf3 c5 O-O",
        "Sistema Rubinstein: desarrollo natural y tensión máxima en c4, c5, d4 y d5.",
        "Rubinstein system: natural development and maximum tension on c4, c5, d4 and d5.",
      ),
      line(
        "d4 Nf6 c4 e6 Nc3 Bb4 Qc2 O-O a3 Bxc3+ Qxc3 b6",
        "Las blancas consiguen los alfiles sin doblar peones; las negras ganan tiempo para controlar e4.",
        "White gets the bishops without doubled pawns; Black gains time to control e4.",
      ),
      line(
        "d4 Nf6 c4 e6 Nc3 Bb4 a3 Bxc3+ bxc3 c5 e3 Nc6",
        "Sämisch: los peones doblados sostienen d4, pero c4 será un objetivo constante para …Ba6 y …Na5.",
        "Sämisch: the doubled pawns support d4, but c4 will be a constant target for …Ba6 and …Na5.",
      ),
    ],
    tactics: [
      trick(
        "trapped-piece",
        "d4 Nf6 c4 e6 Nc3 Bb4 Qc2 O-O a3 Ba5 b4 Bb6 c5",
        10,
        "Los peones a, b y c atrapan al alfil: tras …Ba5 no hay retorno. b4 y c5 lo encierran en b6.",
        "The a-, b- and c-pawns trap the bishop: after …Ba5 there is no way back. b4 and c5 shut it in on b6.",
      ),
    ],
    mistakes: [
      slip(
        "d4 Nf6 c4 e6 Nc3 Bb4 Qc2 O-O a3 Ba5",
        "b4",
        "A diferencia de la Española, aquí el alfil no tiene una diagonal segura de retirada. Hay que tomar en c3 o volver a e7.",
        "Unlike in the Ruy Lopez, the bishop has no safe diagonal to retreat along. Take on c3 or go back to e7.",
      ),
      slip(
        "d4 Nf6 c4 e6 Nc3 Bb4 e4",
        "Nxe4",
        "El caballo de c3 está clavado y no protege e4. Las negras toman el peón y además atacan c3 por segunda vez.",
        "The c3 knight is pinned and does not protect e4. Black takes the pawn and also attacks c3 a second time.",
      ),
    ],
    plans: [
      plan(
        "w",
        "Con la pareja de alfiles, abre la posición mediante f3 y e4 o cxd5. Evita que el centro quede cerrado.",
        "With the bishop pair, open the position through f3 and e4 or cxd5. Avoid a locked center.",
      ),
      plan(
        "b",
        "Contra peones doblados, cierra con …d6 y …e5 y ataca c4 con …b6, …Ba6 y …Na5. Tus caballos prefieren un centro fijo.",
        "Against doubled pawns, close with …d6 and …e5 and attack c4 with …b6, …Ba6 and …Na5. Your knights like a fixed center.",
      ),
    ],
    difficulty: 3,
    prerequisites: ["pin", "doubled-pawns", "bishop-pair"],
  },
  {
    family: "Slav Defense",
    tier: "core",
    idea: t(
      "…c6 sostiene d5 sin encerrar al alfil de c8. Además, si las negras toman en c4, el peón de c6 permite defenderlo con …b5 en algunas líneas.",
      "…c6 supports d5 without shutting in the c8 bishop. Also, if Black takes on c4, the c6 pawn lets …b5 defend it in some lines.",
    ),
    white: t(
      "Presiona b7 y d5 con Qb3 cuando el alfil de c8 salga. Tras …dxc4, a4 impide …b5 y prepara e3 con Bxc4 o e4.",
      "Press b7 and d5 with Qb3 once the c8 bishop leaves. After …dxc4, a4 stops …b5 and prepares e3 with Bxc4, or e4.",
    ),
    black: t(
      "El orden importa: con Nf3 y Nc3 ya jugados, toma en c4 antes de sacar el alfil a f5. Luego usa b4, casilla que a4 debilitó.",
      "Move order matters: with Nf3 and Nc3 played, take on c4 before bringing the bishop to f5. Then use b4, the square a4 has weakened.",
    ),
    placement: [
      at(
        "b",
        "B",
        "f5",
        "Desarrollo que justifica …c6; controla e4.",
        "The development that justifies …c6; it controls e4.",
      ),
      at(
        "b",
        "B",
        "b4",
        "Tras a4 se instala aquí y presiona c3.",
        "After a4 it settles here and presses c3.",
      ),
      at(
        "w",
        "Q",
        "b3",
        "Ataca b7 y d5 si el alfil de c8 se fue.",
        "It attacks b7 and d5 if the c8 bishop has left.",
      ),
      at(
        "w",
        "N",
        "e5",
        "Presiona c4 y f7 y puede expulsar al alfil con g4.",
        "It presses c4 and f7 and may support g4 against the bishop.",
      ),
    ],
    squares: [
      sq(
        "b7",
        "Pierde su defensor natural cuando el alfil sale a f5.",
        "It loses its natural defender when the bishop goes to f5.",
      ),
      sq(
        "b4",
        "a4 le quita a las blancas el control de peón sobre esta casilla.",
        "a4 removes White's pawn control over this square.",
      ),
      sq(
        "e4",
        "Las blancas quieren avanzar aquí; el alfil de f5 lo dificulta.",
        "White wants to push here; the f5 bishop makes it hard.",
      ),
    ],
    breaks: [
      push(
        "w",
        "e4",
        "Aprovecha que las negras cedieron d5 al tomar en c4.",
        "It uses the fact that Black gave up d5 by taking on c4.",
      ),
      push(
        "b",
        "c5",
        "Aunque el peón ya movió una vez, esta ruptura libera el juego.",
        "Although the pawn has already moved once, this break frees the game.",
      ),
      push(
        "b",
        "e5",
        "Contra un centro con e3, cuestiona d4 tras …Nbd7.",
        "Against a center with e3, it challenges d4 after …Nbd7.",
      ),
    ],
    structures: ["caro-kann-structures", "carlsbad-structure"],
    continuations: [
      line(
        "d4 d5 c4 c6 Nf3 Nf6 Nc3 dxc4 a4 Bf5 e3 e6 Bxc4 Bb4",
        "Variante Holandesa: las blancas recuperan c4 y las negras tienen b4 y e4 bajo control.",
        "Dutch Variation: White regains c4 and Black controls b4 and e4.",
      ),
      line(
        "d4 d5 c4 c6 Nf3 Nf6 e3 Bf5 Nc3 e6 Nh4 Bg6",
        "Eslava Lenta: con e3 temprano el alfil sale sin problemas. Nh4 busca cambiarlo y obtener la pareja de alfiles.",
        "Quiet Slav: after an early e3 the bishop comes out safely. Nh4 aims to trade it and win the bishop pair.",
      ),
      line(
        "d4 d5 c4 c6 cxd5 cxd5 Nc3 Nf6 Bf4 Nc6 e3",
        "Variante del Cambio: posición simétrica en la que el primer turno y la columna c dan iniciativa a las blancas.",
        "Exchange Variation: a symmetrical position where the extra move and the c-file give White some initiative.",
      ),
    ],
    tactics: [
      trick(
        "zwischenzug",
        "d4 d5 c4 c6 Nf3 Nf6 Nc3 Bf5 cxd5 cxd5 Qb3 Qb6 Nxd5 Qxb3 Nxf6+ exf6 axb3",
        12,
        "Nxd5 ataca la dama de b6 y el caballo de f6. Si …Qxb3, las blancas toman primero en f6 con jaque y después recuperan la dama.",
        "Nxd5 attacks the b6 queen and the f6 knight. If …Qxb3, White first takes on f6 with check and then regains the queen.",
      ),
    ],
    mistakes: [
      slip(
        "d4 d5 c4 c6 Nf3 Nf6 Nc3 dxc4 a4 b5",
        "axb5 cxb5 Nxb5",
        "a4 se jugó justo para esto. Tras axb5 cxb5 Nxb5 las negras pierden un peón y su flanco de dama queda abierto. …Bf5 es la continuación.",
        "a4 was played for exactly this. After axb5 cxb5 Nxb5 Black loses a pawn and the queenside is open. …Bf5 is the continuation.",
      ),
      slip(
        "d4 d5 c4 c6 Nf3 Nf6 Nc3 Bf5 cxd5 cxd5 Qb3 Qb6 Nxd5 Qxb3",
        "Nxf6+",
        "Cambiar damas sin mirar los jaques pierde un peón y daña la estructura. …Nxd5 resistía mejor.",
        "Trading queens without checking for checks costs a pawn and damages the structure. …Nxd5 held out better.",
      ),
    ],
    plans: [
      plan(
        "w",
        "Prepara e4 con Qe2 y Rd1, o cambia el alfil de f5 con Nh4. El espacio central es tu recurso principal.",
        "Prepare e4 with Qe2 and Rd1, or trade the f5 bishop with Nh4. Central space is your main asset.",
      ),
      plan(
        "b",
        "Controla e4, usa la avanzada de b4 y libera con …c5 o …e5 cuando estés enrocado.",
        "Control e4, use the b4 outpost and free yourself with …c5 or …e5 once castled.",
      ),
    ],
    difficulty: 3,
    prerequisites: ["center-control", "opening-move-order"],
  },
  {
    family: "Semi-Slav Defense",
    tier: "core",
    idea: t(
      "Las negras apoyan d5 con …c6 y …e6 a la vez. El alfil de c8 queda encerrado, pero …dxc4 y …b5 pueden activarlo desde b7 con mucha fuerza.",
      "Black supports d5 with both …c6 and …e6. The c8 bishop is shut in, but …dxc4 and …b5 can bring it to life on b7.",
    ),
    white: t(
      "Con e3 y Bd3 preparas e4 de forma sólida. Con Bg5 entras en líneas agudas, así que debes conocer …dxc4 y …h6 antes de jugarlo.",
      "With e3 and Bd3 you prepare e4 solidly. With Bg5 you enter sharp lines, so know …dxc4 and …h6 before playing it.",
    ),
    black: t(
      "Espera a que el alfil de f1 se mueva para tomar en c4; así ganas un tiempo. Después usa …b5, …Bb7 y la ruptura …c5.",
      "Wait until the f1 bishop moves before taking on c4; that gains a tempo. Then use …b5, …Bb7 and the …c5 break.",
    ),
    placement: [
      at("b", "B", "b7", "Tras …b5 su diagonal se abre con …c5.", "After …b5 its diagonal opens with …c5."),
      at("b", "N", "d7", "Apoya …c5 y …e5 y cubre f6.", "It supports …c5 and …e5 and covers f6."),
      at(
        "b",
        "B",
        "d6",
        "Ayuda a …e5, pero en d6 puede sufrir la horquilla e5.",
        "It helps …e5, but on d6 it can suffer the e5 fork.",
      ),
      at("w", "B", "d3", "Apoya e4 y mira a h7.", "It supports e4 and looks at h7."),
      at(
        "w",
        "Q",
        "c2",
        "Refuerza e4 y evita perder un tiempo con Bd3.",
        "It backs e4 and avoids losing a tempo with Bd3.",
      ),
    ],
    squares: [
      sq(
        "e4",
        "El avance blanco aquí abre la partida y puede preparar e5.",
        "White's push here opens the game and can prepare e5.",
      ),
      sq(
        "c5",
        "Casilla de la ruptura que despierta al alfil de b7.",
        "The square of the break that wakes up the b7 bishop.",
      ),
      sq(
        "e5",
        "Un peón blanco aquí ataca f6 y d6 al mismo tiempo.",
        "A white pawn here attacks f6 and d6 at the same time.",
      ),
    ],
    breaks: [
      push(
        "w",
        "e4",
        "Aprovecha el desarrollo para abrir el centro antes de …c5.",
        "It uses development to open the center before …c5.",
      ),
      push(
        "b",
        "c5",
        "En la Merano abre la gran diagonal y ataca d4.",
        "In the Meran it opens the long diagonal and attacks d4.",
      ),
      push(
        "b",
        "b5",
        "Tras …dxc4 gana espacio atacando al alfil de c4.",
        "After …dxc4 it gains space by hitting the c4 bishop.",
      ),
      push(
        "b",
        "e5",
        "Con …Bd6 y …Nbd7 cuestiona d4 y libera piezas.",
        "With …Bd6 and …Nbd7 it challenges d4 and frees the pieces.",
      ),
    ],
    structures: ["caro-kann-structures", "pawn-majorities", "bad-bishop"],
    continuations: [
      line(
        "d4 d5 c4 c6 Nf3 Nf6 Nc3 e6 e3 Nbd7 Bd3 dxc4 Bxc4 b5 Bd3 Bb7",
        "Merano: las negras ganan espacio con tiempo y preparan …c5. Las blancas responden con e4.",
        "Meran: Black gains space with tempo and prepares …c5. White answers with e4.",
      ),
      line(
        "d4 d5 c4 c6 Nf3 Nf6 Nc3 e6 Bg5 h6 Bxf6 Qxf6 e3 Nd7",
        "Variante Moscú: la pareja de alfiles negra contra el espacio y el desarrollo blancos.",
        "Moscow Variation: Black's bishop pair against White's space and development.",
      ),
      line(
        "d4 d5 c4 c6 Nf3 Nf6 Nc3 e6 Bg5 dxc4 e4 b5 e5 h6 Bh4 g5 Nxg5 hxg5 Bxg5 Nbd7",
        "Variante Botvinnik: las blancas dan un caballo y lo recuperan en f6 por la clavada. Requiere estudio previo.",
        "Botvinnik Variation: White gives a knight and regains it on f6 thanks to the pin. It needs preparation.",
      ),
    ],
    tactics: [
      trick(
        "fork",
        "d4 d5 c4 c6 Nf3 Nf6 Nc3 e6 e3 Nbd7 Bd3 Bd6 e4 O-O e5",
        14,
        "Horquilla de peón: e5 ataca al alfil de d6 y al caballo de f6. Las negras no pueden salvar ambos.",
        "A pawn fork: e5 attacks the d6 bishop and the f6 knight. Black cannot save both.",
      ),
    ],
    mistakes: [
      slip(
        "d4 d5 c4 c6 Nf3 Nf6 Nc3 e6 e3 Nbd7 Bd3 Bd6 e4 O-O",
        "e5",
        "Con el alfil en d6, e4 amenaza e5. Enrocar ignora esa amenaza y pierde una pieza; primero hay que cambiar en e4.",
        "With the bishop on d6, e4 threatens e5. Castling ignores it and loses a piece; exchange on e4 first.",
      ),
      slip(
        "d4 d5 c4 c6 Nf3 Nf6 Nc3 e6 Bg5 dxc4 e4 b5 e5 h6 Bh4 g5 Bg3",
        "Nd5",
        "Retirar el alfil deja que el caballo escape a d5 con el peón de c4 todavía extra. Nxg5 mantiene la clavada y la iniciativa.",
        "Retreating the bishop lets the knight escape to d5 with the c4 pawn still extra. Nxg5 keeps the pin and the initiative.",
      ),
    ],
    plans: [
      plan(
        "w",
        "Avanza e4-e5 para expulsar al caballo de f6 y ataca al rey, o usa a4 contra la cadena b5-c6.",
        "Push e4-e5 to drive off the f6 knight and attack the king, or use a4 against the b5-c6 chain.",
      ),
      plan(
        "b",
        "Logra …c5 pronto. Tu mayoría en el flanco de dama y el alfil de b7 son tus triunfos en el medio juego.",
        "Get …c5 in soon. Your queenside majority and the b7 bishop are your trumps in the middlegame.",
      ),
    ],
    difficulty: 4,
    prerequisites: ["pawn-breaks", "development-tempo", "fork"],
  },
  {
    family: "Dutch Defense",
    tier: "core",
    idea: t(
      "…f5 toma control de e4 y prepara juego en el flanco de rey. El costo es una diagonal h5-e8 más débil y un peón f que ya no protege al rey.",
      "…f5 takes control of e4 and prepares kingside play. The cost is a weaker h5-e8 diagonal and an f-pawn that no longer shields the king.",
    ),
    white: t(
      "Con g3 y Bg2 neutralizas e4 y proteges tu rey. También puedes probar la debilidad pronto con Nc3 y Bg5, o con el gambito e4.",
      "With g3 and Bg2 you neutralize e4 and protect your king. You can also test the weakness early with Nc3 and Bg5, or the e4 gambit.",
    ),
    black: t(
      "Elige una estructura: Leningrado con …g6 y …d6, Muro de Piedra con …d5 y …c6, o Clásica con …Be7 y …d6. Tu rey debe enrocar pronto.",
      "Choose a structure: Leningrad with …g6 and …d6, Stonewall with …d5 and …c6, or Classical with …Be7 and …d6. Your king should castle early.",
    ),
    placement: [
      at(
        "b",
        "N",
        "e4",
        "En el Muro de Piedra, d5 y f5 sostienen esta avanzada.",
        "In the Stonewall, d5 and f5 support this outpost.",
      ),
      at("b", "B", "g7", "En la Leningrado apoya …e5.", "In the Leningrad it supports …e5."),
      at(
        "b",
        "Q",
        "e8",
        "Deja d8, apoya …e5 y puede ir a h5.",
        "It leaves d8, supports …e5 and can go to h5.",
      ),
      at(
        "w",
        "B",
        "g2",
        "Controla e4 y cubre al rey del ataque negro.",
        "It controls e4 and covers the king from Black's attack.",
      ),
      at(
        "w",
        "N",
        "e5",
        "Contra el Muro de Piedra ocupa el hueco que dejan …d5 y …f5.",
        "Against the Stonewall it occupies the hole left by …d5 and …f5.",
      ),
    ],
    squares: [
      sq("e4", "Razón de …f5: negar el avance blanco e4.", "The reason for …f5: to deny White's e4 push."),
      sq("e5", "Debilidad fija del Muro de Piedra.", "The permanent weakness of the Stonewall."),
      sq(
        "h5",
        "Una dama blanca aquí puede dar jaque porque falta el peón de f7.",
        "A white queen here can give check because the f7 pawn has moved.",
      ),
    ],
    breaks: [
      push(
        "b",
        "e5",
        "Objetivo de la Leningrado y la Clásica: abrir líneas hacia el rey.",
        "The goal of the Leningrad and Classical: opening lines toward the king.",
      ),
      push("w", "e4", "Abre la columna e contra el rey y ataca f5.", "It opens the e-file and attacks f5."),
      push(
        "w",
        "c5",
        "Contra el Muro de Piedra gana espacio en el flanco de dama.",
        "Against the Stonewall it gains queenside space.",
      ),
    ],
    structures: ["pawn-chains", "backward-pawns", "outposts"],
    continuations: [
      line(
        "d4 f5 g3 Nf6 Bg2 g6 Nf3 Bg7 O-O O-O c4 d6",
        "Leningrado: el alfil de g7 y …e5 dan un juego parecido a la India de Rey con …f5 ya jugado.",
        "Leningrad: the g7 bishop and …e5 give play like a King's Indian with …f5 already in.",
      ),
      line(
        "d4 f5 c4 Nf6 g3 e6 Bg2 d5 Nf3 c6 O-O Bd6",
        "Muro de Piedra: e4 es de las negras y e5 de las blancas. El alfil de c8 es la pieza difícil.",
        "Stonewall: e4 belongs to Black and e5 to White. The c8 bishop is the problem piece.",
      ),
      line(
        "d4 f5 c4 Nf6 g3 e6 Bg2 Be7 Nf3 O-O O-O d6",
        "Clásica: las negras preparan …Qe8 y …e5 sin crear un hueco en e5.",
        "Classical: Black prepares …Qe8 and …e5 without creating a hole on e5.",
      ),
      line(
        "d4 f5 Nc3 d5 Bg5 g6 e3 Bg7",
        "Contra Nc3, …d5 frena e4. Las blancas pueden atacar la cadena con h4-h5.",
        "Against Nc3, …d5 stops e4. White can attack the pawn chain with h4-h5.",
      ),
    ],
    tactics: [
      trick(
        "mating-patterns",
        "d4 f5 Bg5 h6 Bh4 g5 Bg3 f4 e3 h5 Bd3 Rh6 Qxh5+ Rxh5 Bg6#",
        12,
        "Los avances …f5, …g5 y …h5 vacían la diagonal del rey. La dama desvía la torre de h6 y el alfil da mate en g6.",
        "The pushes …f5, …g5 and …h5 strip the king's diagonal. The queen lures the h6 rook away and the bishop mates on g6.",
      ),
    ],
    mistakes: [
      slip(
        "d4 f5 Bg5 h6 Bh4 g5 Bg3 f4",
        "e3",
        "Querer atrapar al alfil abre h5-e8: e3 amenaza Qh5# y además ataca f4. …Bg7 o …Nf6 desarrollan primero.",
        "Trying to trap the bishop opens h5-e8: e3 threatens Qh5# and also hits f4. …Bg7 or …Nf6 develops first.",
      ),
      slip(
        "d4 f5 e4 fxe4 Nc3 d5",
        "Qh5+",
        "En el gambito Staunton, defender e4 con …d5 falla por Qh5+: tras …g6 la dama toma en d5. …Nf6 cubre h5.",
        "In the Staunton Gambit, defending e4 with …d5 fails to Qh5+: after …g6 the queen takes on d5. …Nf6 covers h5.",
      ),
    ],
    plans: [
      plan(
        "w",
        "Cambia los alfiles de casillas negras contra el Muro de Piedra y domina e5. Contra la Leningrado, prepara d5 y e4.",
        "Trade dark-squared bishops against the Stonewall and dominate e5. Against the Leningrad, prepare d5 and e4.",
      ),
      plan(
        "b",
        "Lleva la dama a h5 por e8, avanza …g5 y usa e4. Si juegas …e5, asegúrate de que e6 no quede débil.",
        "Bring the queen to h5 via e8, push …g5 and use e4. If you play …e5, make sure e6 does not become weak.",
      ),
    ],
    difficulty: 3,
    prerequisites: ["king-safety", "weak-squares", "pawn-chains"],
  },
  {
    family: "Grünfeld Defense",
    tier: "core",
    idea: t(
      "Las negras invitan a las blancas a formar un gran centro con cxd5 y e4, y luego lo atacan con …Bg7, …c5 y …Nc6. d4 es el objetivo de todas las piezas.",
      "Black invites White to build a big center with cxd5 and e4, then attacks it with …Bg7, …c5 and …Nc6. Every piece aims at d4.",
    ),
    white: t(
      "Si tomas el centro, protégelo con Be3, Rb1 o Rc1 y Ne2 o Nf3. Si prefieres menos riesgo, usa Bf4 o Qb3 para presionar d5.",
      "If you take the center, protect it with Be3, Rb1 or Rc1 and Ne2 or Nf3. For less risk, use Bf4 or Qb3 to press d5.",
    ),
    black: t(
      "Cambia en c3 después de e4; si retiras el caballo, pierdes tiempo y el centro queda intacto. Luego …c5 es casi obligatorio.",
      "Trade on c3 after e4; if you retreat the knight, you lose time and the center stays intact. Then …c5 is almost mandatory.",
    ),
    placement: [
      at(
        "b",
        "B",
        "g7",
        "Presiona d4 y c3 por la gran diagonal.",
        "It presses d4 and c3 along the long diagonal.",
      ),
      at(
        "b",
        "Q",
        "a5",
        "Ataca c3 y puede forzar un cambio de damas.",
        "It attacks c3 and may force a queen trade.",
      ),
      at(
        "b",
        "B",
        "g4",
        "Presiona al caballo de f3 o e2, defensor de d4.",
        "It pressures the f3 or e2 knight, a defender of d4.",
      ),
      at(
        "w",
        "B",
        "c4",
        "Con Ne2 mira a f7 y evita que …Bg4 clave un caballo en f3.",
        "With Ne2 it eyes f7 and avoids a …Bg4 pin on an f3 knight.",
      ),
      at(
        "w",
        "R",
        "b1",
        "Sale de la gran diagonal y presiona b7.",
        "It leaves the long diagonal and presses b7.",
      ),
    ],
    squares: [
      sq(
        "d4",
        "El centro de gravedad: tres o cuatro piezas negras la atacan.",
        "The center of gravity: three or four black pieces attack it.",
      ),
      sq(
        "c3",
        "Tras …Nxc3 bxc3, el peón queda expuesto a …Qa5 y al alfil de g7.",
        "After …Nxc3 bxc3, the pawn is exposed to …Qa5 and the g7 bishop.",
      ),
      sq(
        "c4",
        "Casilla para un caballo negro que llega por a5.",
        "A square for a black knight arriving via a5.",
      ),
    ],
    breaks: [
      push(
        "b",
        "c5",
        "Ataca d4 y abre la diagonal para la dama.",
        "It attacks d4 and opens the queen's path to a5.",
      ),
      push(
        "w",
        "d5",
        "Crea un peón pasado potencial, pero abre la diagonal de g7.",
        "It creates a potential passed pawn but opens the g7 diagonal.",
      ),
      push(
        "w",
        "e5",
        "Tapa al alfil de g7 y prepara el ataque.",
        "It blocks the g7 bishop and prepares an attack.",
      ),
    ],
    structures: ["passed-pawns", "center-control", "pawn-majorities"],
    continuations: [
      line(
        "d4 Nf6 c4 g6 Nc3 d5 cxd5 Nxd5 e4 Nxc3 bxc3 Bg7 Nf3 c5 Be3 Qa5 Qd2",
        "Variante del Cambio moderna: Qd2 cubre c3 y muchas líneas llevan a un final con centro contra columna c.",
        "Modern Exchange Variation: Qd2 covers c3 and many lines lead to an ending of center against c-file.",
      ),
      line(
        "d4 Nf6 c4 g6 Nc3 d5 cxd5 Nxd5 e4 Nxc3 bxc3 Bg7 Bc4 c5 Ne2 Nc6 Be3 O-O",
        "Variante del Cambio clásica: el caballo en e2 defiende d4 y evita la clavada.",
        "Classical Exchange Variation: the e2 knight defends d4 and avoids the pin.",
      ),
      line(
        "d4 Nf6 c4 g6 Nc3 d5 Nf3 Bg7 Qb3 dxc4 Qxc4 O-O e4",
        "Sistema Ruso: las blancas tienen el centro, pero la dama en c4 será atacada con …a6 y …b5 o …Be6.",
        "Russian System: White has the center, but the c4 queen will be chased with …a6 and …b5 or …Be6.",
      ),
      line(
        "d4 Nf6 c4 g6 Nc3 d5 Bf4 Bg7 e3 c5 dxc5 Qa5",
        "Contra Bf4, …c5 y …Qa5 recuperan actividad y presionan c3.",
        "Against Bf4, …c5 and …Qa5 regain activity and press c3.",
      ),
    ],
    tactics: [
      trick(
        "double-attack",
        "d4 Nf6 c4 g6 Nc3 d5 cxd5 Nxd5 e4 Nxc3 bxc3 Bg7 Nf3 c5 Be3 Qa5 d5 Qxc3+",
        17,
        "d5 abre la diagonal de g7. La dama toma en c3 con jaque, respaldada por el alfil, y además amenaza la torre de a1.",
        "d5 opens the g7 diagonal. The queen takes on c3 with check, backed by the bishop, and also threatens the a1 rook.",
      ),
    ],
    mistakes: [
      slip(
        "d4 Nf6 c4 g6 Nc3 d5 cxd5 Nxd5 e4 Nf6",
        "Bc4",
        "Volver con el caballo deja un centro perfecto y sin objetivos. Bc4 desarrolla hacia f7. …Nxc3 crea el punto débil que las negras necesitan.",
        "Going back with the knight leaves a perfect center with no targets. Bc4 develops toward f7. …Nxc3 creates the weak point Black needs.",
      ),
      slip(
        "d4 Nf6 c4 g6 Nc3 d5 cxd5 Nxd5 e4 Nxc3 bxc3 Bg7 Nf3 c5 Be3 Qa5 d5",
        "Qxc3+",
        "Avanzar d5 antes de cubrir c3 pierde un peón con jaque y luego material mayor. Qd2 protege c3.",
        "Pushing d5 before covering c3 loses a pawn with check and then heavier material. Qd2 protects c3.",
      ),
      slip(
        "d4 Nf6 c4 g6 Nc3 d5 Nb5",
        "dxc4",
        "El caballo gasta un tiempo y deja de presionar d5. Las negras toman en c4 y luego lo expulsan con …a6.",
        "The knight wastes a tempo and stops pressing d5. Black takes on c4 and then kicks it with …a6.",
      ),
    ],
    plans: [
      plan(
        "w",
        "Apoya d4, avanza d5 en el momento correcto y usa el peón pasado de d. Con h4-h5 puedes atacar al rey.",
        "Support d4, push d5 at the right moment and use the passed d-pawn. With h4-h5 you can attack the king.",
      ),
      plan(
        "b",
        "Cambia peones en d4, ocupa la columna c y lleva un caballo a c4. En finales, tu mayoría en el flanco de dama pesa mucho.",
        "Trade pawns on d4, take the c-file and bring a knight to c4. In endings your queenside majority counts for a lot.",
      ),
    ],
    difficulty: 4,
    prerequisites: ["center-control", "pawn-breaks", "piece-activity"],
  },
];
