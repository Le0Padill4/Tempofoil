import { extendedSeries } from "./dossier-extended";
import type { EditorialSeries } from "./dossier";

// Tempofoil editorial notes. The verifier independently reconstructs every
// predecessor and validates the SAN and source prefix against the pinned atlas.
export const series: EditorialSeries[] = [
  {
    family: "Italian Game",
    prefix: "e4 e5",
    moves: [
      [
        "Nf3",
        "El caballo ataca e5 y deja g1 libre para el enroque. Si las negras defienden el peón con Nc6, Bc4 apunta a f7 y abre la partida italiana.",
        "The knight attacks e5 and clears g1 for castling. If Black defends the pawn with Nc6, Bc4 targets f7 and starts the Italian Game.",
      ],
      [
        "Nc6",
        "El caballo defiende e5 y vigila d4. El alfil de f8 aún necesita una casilla para que las negras puedan enrocar corto.",
        "The knight protects e5 and watches d4. Black still needs to move the f8 bishop before castling short.",
      ],
      [
        "Bc4",
        "El alfil apunta a f7, que solo protege el rey. Antes de capturar allí, cuenta cuántas piezas blancas podrían sumarse al ataque.",
        "The bishop aims at f7, defended only by the king. Count how many white pieces could join before taking there.",
      ],
      [
        "Bc5",
        "El alfil negro devuelve la presión sobre f2. Abrir el centro mientras el rey está en e1 exige calcular los jaques en esa diagonal.",
        "Black returns the pressure against f2. Opening the center with the king on e1 calls for checking tactics on that diagonal.",
      ],
      [
        "c3",
        "El peón apoya d4 para ganar espacio atacando al alfil de c5. Mientras esté en c3, el caballo de b1 pierde su salida habitual.",
        "The pawn supports d4 to gain space and attack the c5 bishop. While it stays on c3, the b1 knight loses its usual square.",
      ],
      [
        "Nf6",
        "El caballo ataca e4 antes de que las blancas formen el centro con d4. Ahora hay que calcular qué peón se cambia primero.",
        "The knight attacks e4 before White builds a pawn center with d4. The order of exchanges now matters.",
      ],
      [
        "d4",
        "El avance toca a la vez el alfil de c5 y el peón de e5. El peón de c3 está listo para recuperar en d4.",
        "This push hits both the bishop on c5 and the pawn on e5. The c3 pawn is ready to recapture on d4.",
      ],
      [
        "exd4",
        "Al tomar en d4 se abre la columna e para las negras. El alfil de c5 sigue expuesto a una recaptura de peón.",
        "Taking on d4 opens the e-file for Black. A pawn recapture can still attack the bishop on c5.",
      ],
      [
        "cxd4",
        "Las blancas reúnen peones en e4 y d4 y atacan al alfil. Antes de avanzar otra vez, calcula el jaque de alfil en b4.",
        "White joins the e4 and d4 pawns and attacks the bishop. Before pushing again, calculate the bishop check on b4.",
      ],
    ],
    transition: [
      "Con c3 y d4 preparados, comprueba si el rey ya está a salvo antes de abrir columnas. Si prefieres d3, busca una ruta para el caballo de b1 sin estorbar al peón c.",
      "With c3 and d4 prepared, check king safety before opening files. If you prefer d3, find a route for the b1 knight that leaves the c-pawn free.",
    ],
  },
  {
    family: "Ruy Lopez",
    prefix: "e4 e5 Nf3 Nc6",
    moves: [
      [
        "Bb5",
        "El alfil presiona al caballo que defiende e5. Cambiarlo y tomar en e5 sin calcular puede permitir un ataque doble de dama.",
        "The bishop puts pressure on the defender of e5. Trading it and taking e5 too soon can allow a queen fork.",
      ],
      [
        "a6",
        "El peón obliga al alfil a decidir entre retirarse, cambiar o quedar atacado. También respalda un posible avance a b5.",
        "The pawn asks the bishop to retreat, trade or stay under attack. It also supports a future b5 push.",
      ],
      [
        "Ba4",
        "El alfil sigue mirando al caballo de c6 desde más lejos. El peón negro de b7 puede avanzar para cortar la diagonal.",
        "The bishop keeps its eye on the c6 knight from farther away. Black can push the b-pawn to block the diagonal.",
      ],
      [
        "Nf6",
        "El caballo ataca e4. Las blancas deben valorar si defender el peón de inmediato o preparar presión en la columna e.",
        "The knight hits e4. White must weigh an immediate defense against preparing pressure on the e-file.",
      ],
      [
        "O-O",
        "El rey queda en g1 y la torre en f1, a un paso de e1. El peón de e4 sigue bajo ataque.",
        "The king reaches g1 and the rook lands on f1, one step away from e1. The e4 pawn is still attacked.",
      ],
      [
        "Be7",
        "El alfil libera f8 sin abrir la posición. Las negras preparan un refugio para el rey antes de tocar e4.",
        "The bishop clears f8 without opening the position. Black prepares shelter for the king before touching e4.",
      ],
      [
        "Re1",
        "La torre defiende e4 desde atrás. Si se vacía el centro, ya estará colocada frente al rey de e8.",
        "The rook supports e4 from behind. If the center clears, it already faces the king on e8.",
      ],
      [
        "b5",
        "El avance ataca el alfil y corta su presión sobre c6. A cambio, las negras adelantan otro peón en el flanco de dama.",
        "The push attacks the bishop and shields c6. Black commits another pawn on the queenside in return.",
      ],
      [
        "Bb3",
        "El alfil vuelve a apuntar a f7 y deja libre a4 para que el peón a cuestione la cadena negra.",
        "The bishop now points at f7 and leaves a4 available for a pawn challenge to Black’s queenside chain.",
      ],
    ],
    transition: [
      "Si la presión sobre e5 se estabiliza, la maniobra del caballo por d2 y f1 puede reforzar el ataque al rey. Vigila las rupturas negras en d5.",
      "Once e5 is stable, a knight route through d2 and f1 can support a kingside attack. Watch for a black break on d5.",
    ],
  },
  {
    family: "Scotch Game",
    prefix: "e4 e5 Nf3 Nc6",
    moves: [
      [
        "d4",
        "Las blancas retan a e5 antes de sacar los alfiles. Si el peón captura, el caballo de f3 puede recuperar en d4.",
        "White challenges e5 before moving a bishop. If the pawn takes, the f3 knight can recapture on d4.",
      ],
      [
        "exd4",
        "El peón abandona e5 y deja a las blancas con el único peón de la columna e. El caballo de c6 ya controla d4.",
        "The pawn leaves e5, giving White the only pawn on the e-file. The c6 knight already controls d4.",
      ],
      [
        "Nxd4",
        "El caballo de d4 ataca c6 y libera f3. Ahora las negras pueden desarrollar una pieza con ataque sobre d4.",
        "The d4 knight attacks c6 and frees f3. Black can now develop a piece with an attack on d4.",
      ],
      [
        "Bc5",
        "El alfil añade un segundo ataque a d4. Si el caballo se aparta, mira la diagonal hasta f2.",
        "The bishop adds a second attack on d4. If the knight moves away, trace the diagonal to f2.",
      ],
      [
        "Be3",
        "El alfil defiende el caballo y hace posible recapturar en d4 sin adelantar a la dama.",
        "The bishop defends the knight, making a recapture on d4 possible without bringing out the queen.",
      ],
      [
        "Qf6",
        "La dama negra aumenta la presión sobre d4 por la diagonal f6–e5–d4. Cuenta defensores antes de cambiar.",
        "Black’s queen increases pressure on d4 along f6–e5–d4. Count defenders before trading.",
      ],
      [
        "c3",
        "El peón sostiene d4, pero ahora el caballo de b1 necesita otra ruta de desarrollo.",
        "The pawn reinforces d4, but the b1 knight now needs a different route into play.",
      ],
    ],
    transition: [
      "Antes de cambiar caballos en el centro, compara las columnas que se abren para las torres con el apoyo que pierde el peón de e4.",
      "Before trading central knights, compare the files opening for the rooks with the support lost by the e4 pawn.",
    ],
  },
  {
    family: "Vienna Game",
    prefix: "e4 e5",
    moves: [
      [
        "Nc3",
        "El caballo defiende e4 y deja al peón f el camino libre hasta f4. La casilla c3 ya no está disponible para un peón.",
        "The knight protects e4 and leaves a path to f4 for the f-pawn. The c-pawn can no longer advance to c3.",
      ],
      [
        "Nf6",
        "El caballo negro ataca e4 y controla d5. Esa casilla puede servir para responder a un avance del peón f.",
        "Black’s knight hits e4 and controls d5, a square that can be used to answer an f-pawn push.",
      ],
      [
        "f4",
        "El peón reta a e5 y deja descubierta la diagonal hacia e1. Antes de capturar, calcula la réplica central d5.",
        "The pawn challenges e5 and exposes the diagonal to e1. Calculate the central reply d5 before capturing.",
      ],
      [
        "d5",
        "Las negras atacan e4 a la vez que las blancas atacan e5. El peón de d5 también controla e4 para una recaptura.",
        "Black hits e4 while White attacks e5. The d5 pawn also covers e4 for a recapture.",
      ],
      [
        "fxe5",
        "La captura ataca al caballo de f6, pero el peón de e4 también está atacado. Calcula qué pieza quedará en el centro.",
        "The capture hits the f6 knight, but e4 is also attacked. Calculate which piece will remain in the center.",
      ],
      [
        "Nxe4",
        "El caballo escapa del ataque capturando en e4, donde lo sostiene el peón de d5. Desde allí presiona c3.",
        "The knight escapes by taking on e4, protected by the d5 pawn. From there it attacks c3.",
      ],
    ],
    transition: [
      "Con el peón f avanzado, desarrolla el caballo de g1 antes de abrir más diagonales hacia el rey y calcula el contrajuego central.",
      "With the f-pawn advanced, develop the g1 knight before opening more diagonals towards the king and calculate central counterplay.",
    ],
  },
  {
    family: "London System",
    prefix: "d4 d5 Nf3 Nf6",
    moves: [
      [
        "Bf4",
        "El alfil sale antes de que e3 le cierre la diagonal. Desde f4 mira e5, d6 y c7, pero deja b2 sin su defensa.",
        "The bishop comes out before e3 closes the diagonal. From f4 it eyes e5, d6 and c7, but no longer protects b2.",
      ],
      [
        "c5",
        "Las negras atacan d4 y liberan c7 para que la dama pueda salir a b6. Observa a la vez d4 y b2.",
        "Black attacks d4 and clears c7 so the queen can come to b6. Watch d4 and b2 together.",
      ],
      [
        "e3",
        "El peón apoya d4 y al alfil de f4. Al despejar e2 también deja salir al otro alfil.",
        "The pawn supports d4 and the bishop on f4. Clearing e2 also frees the other bishop.",
      ],
      [
        "Nc6",
        "El caballo suma presión a d4 y controla e5, una posible casilla para el caballo blanco de f3.",
        "The knight increases pressure on d4 and controls e5, a potential square for the white f3 knight.",
      ],
      [
        "Nbd2",
        "Este caballo deja libre c3 para el peón y aporta control sobre e4. El alfil que podría quedar encerrado ya está fuera.",
        "This knight leaves c3 clear for the pawn and adds control over e4. The bishop it could have blocked is already out.",
      ],
      [
        "e6",
        "Las negras refuerzan d5 y abren el camino del alfil de f8. El alfil de c8 queda detrás de la cadena.",
        "Black reinforces d5 and opens a path for the f8 bishop. The c8 bishop stays behind the pawn chain.",
      ],
      [
        "c3",
        "Si las negras cambian en d4, puedes recapturar con el peón c. Así mantienes el apoyo de e3 sobre el alfil de f4.",
        "If Black trades on d4, the c-pawn can recapture. That keeps the e3 pawn supporting the bishop on f4.",
      ],
    ],
    transition: [
      "Cuando el triángulo de peones esté firme, compara instalar un caballo en e5 con preparar el avance e4. Revisa b2 si aparece la dama en b6.",
      "Once the pawn triangle is secure, compare placing a knight on e5 with preparing e4. Check b2 if the queen appears on b6.",
    ],
  },
  {
    family: "Queen's Gambit",
    prefix: "d4 d5",
    moves: [
      [
        "c4",
        "Las blancas ofrecen el peón c para apartar de d5 al peón negro. Si las negras lo aceptan, e4 gana atractivo.",
        "White offers the c-pawn to draw Black’s pawn away from d5. If Black accepts, e4 becomes more attractive.",
      ],
      [
        "e6",
        "El peón sostiene d5, pero reduce la movilidad del alfil de c8. Resolver ese problema será parte del plan negro.",
        "The pawn holds d5 but restricts the c8 bishop. Freeing it becomes part of Black’s plan.",
      ],
      [
        "Nc3",
        "El caballo aumenta la presión en d5 y apoya un futuro e4. Ya ha pasado el peón c, así que no le corta el paso.",
        "The knight adds pressure on d5 and backs a future e4. The c-pawn has already advanced, so it is not blocked.",
      ],
      [
        "Nf6",
        "El caballo defiende d5 y controla e4 sin comprometer el peón c. Las negras aún pueden elegir c5 o c6.",
        "The knight defends d5 and controls e4 without committing the c-pawn. Black can still choose c5 or c6.",
      ],
      [
        "Bg5",
        "Si el caballo se aparta, la dama de d8 queda atacada. Esa clavada relativa puede afectar la defensa de d5.",
        "Moving the knight would expose the queen on d8. This relative pin can affect the defense of d5.",
      ],
      [
        "Be7",
        "El alfil se interpone entre el caballo y la dama. Las negras preparan el enroque y liberan al caballo de la clavada.",
        "The bishop steps between the knight and the queen. Black prepares castling and frees the knight from the pin.",
      ],
    ],
    transition: [
      "Tras un cambio en d5, identifica qué columna queda semiabierta. Si las negras recuperan con el peón e, compara presión en c6 con preparar e4.",
      "After a trade on d5, identify the half-open file. If Black recaptures with the e-pawn, compare pressure on c6 with preparing e4.",
    ],
  },
  {
    family: "King's Indian Defense",
    prefix: "d4 Nf6 c4 g6 Nc3 Bg7 e4 d6",
    moves: [
      [
        "Nf3",
        "El caballo sostiene d4 y e5. Si el centro se cierra, habrá que moverlo para avanzar el peón f.",
        "The knight covers d4 and e5. If the center closes, it will have to move for the f-pawn to advance.",
      ],
      [
        "O-O",
        "Con el rey fuera del centro, las negras pueden estudiar rupturas en e5 o c5 contra d4.",
        "With the king away from the center, Black can consider e5 or c5 against d4.",
      ],
      [
        "Be2",
        "El alfil despeja f1 y deja libre d3. Desde e2 ayuda a que el caballo de f3 no quede clavado contra la dama.",
        "The bishop clears f1 and keeps d3 free. From e2 it helps prevent a pin of the f3 knight against the queen.",
      ],
      [
        "e5",
        "El peón ataca d4 y deja que las blancas decidan entre avanzar, cambiar o mantener la tensión.",
        "The pawn attacks d4, asking White to choose between pushing, exchanging or keeping the tension.",
      ],
      [
        "O-O",
        "Las blancas ponen a salvo el rey sin resolver la tensión de peones. Conviene volver a contar los ataques sobre d4.",
        "White shelters the king without resolving the pawn tension. Recount the attacks on d4.",
      ],
      [
        "Nc6",
        "La presión sobre d4 aumenta, pero un avance blanco a d5 atacaría al caballo.",
        "Pressure on d4 increases, but a white pawn push to d5 would attack the knight.",
      ],
      [
        "d5",
        "El peón gana espacio a costa de cerrar el centro. El caballo de c6 debe encontrar una ruta útil.",
        "The pawn gains space at the cost of closing the center. The c6 knight needs a useful route.",
      ],
    ],
    transition: [
      "Cuando d5 cierra el centro, compara los tiempos del avance blanco en el flanco de dama y la ruptura negra en f5. Antes de atacar, localiza la entrada rival.",
      "When d5 locks the center, compare the pace of White’s queenside advance with Black’s f5 break. Locate the opponent’s entry point before attacking.",
    ],
  },
  {
    family: "Sicilian Defense",
    prefix: "e4 c5 Nf3",
    moves: [
      [
        "d6",
        "El peón controla e5 y abre la diagonal del alfil de c8. Si el peón c se cambia, d6 seguirá siendo una pieza clave del centro.",
        "The pawn covers e5 and opens the c8 bishop’s diagonal. If the c-pawn trades, d6 will still anchor the center.",
      ],
      [
        "d4",
        "Las blancas ofrecen cambiar un peón central por el peón lateral de c5. A cambio buscan actividad rápida para sus piezas.",
        "White offers to trade a central pawn for the flank pawn on c5, seeking rapid piece activity.",
      ],
      [
        "cxd4",
        "Las negras apartan el peón d blanco y despejan la columna c para sus torres. El caballo de f3 puede recuperar.",
        "Black removes White’s d-pawn and clears the c-file for the rooks. The f3 knight can recapture.",
      ],
      [
        "Nxd4",
        "El caballo se instala en el centro y vigila b5 y e6. El peón de e4 ha perdido al compañero de la columna d.",
        "The knight occupies the center and watches b5 and e6. White’s e4 pawn has lost its d-file neighbor.",
      ],
      [
        "Nf6",
        "El caballo ataca el peón de e4 y controla d5. Las blancas pueden defenderlo desarrollando otra pieza.",
        "The knight attacks e4 and controls d5. White can defend the pawn by developing another piece.",
      ],
      [
        "Nc3",
        "El caballo protege e4 y mira d5. Al ocupar c3, deja más difícil respaldar d4 con el peón c.",
        "The knight protects e4 and eyes d5. By occupying c3, it makes a c-pawn reinforcement of d4 harder.",
      ],
      [
        "a6",
        "El peón impide que una pieza se instale en b5 sin ser atacada. También apoya el avance b5 de la Najdorf.",
        "The pawn keeps a piece from settling on b5 unchallenged. It also supports the Najdorf queenside push b5.",
      ],
      [
        "Be3",
        "El alfil defiende d4 y despeja c1 para un posible enroque largo. Antes hay que sacar a la dama.",
        "The bishop supports d4 and clears c1 for possible long castling. The queen still has to move.",
      ],
    ],
    transition: [
      "En la Siciliana abierta, localiza la columna c para las negras y la d para las blancas. Si los reyes se enrocan en flancos opuestos, cuenta tiempos antes de empujar peones.",
      "In the Open Sicilian, locate the c-file for Black and the d-file for White. If the kings castle on opposite wings, count tempi before pushing pawns.",
    ],
  },
  {
    family: "Caro-Kann Defense",
    prefix: "e4",
    moves: [
      [
        "c6",
        "El peón prepara d5 sin cerrar la diagonal del alfil de c8. El caballo de b8 tendrá que esperar para usar c6.",
        "The pawn prepares d5 without closing the c8 bishop’s diagonal. The b8 knight will have to wait to use c6.",
      ],
      [
        "d4",
        "Las blancas ocupan el centro con dos peones. La próxima pregunta es cómo responder cuando las negras reten e4 con d5.",
        "White occupies the center with two pawns. The next question is how to respond when Black challenges e4 with d5.",
      ],
      [
        "d5",
        "El peón ataca e4 con apoyo de c6. Avanzar, cambiar y defender e4 crean estructuras distintas.",
        "The pawn attacks e4 with support from c6. Advancing, trading and defending e4 lead to different pawn structures.",
      ],
      [
        "Nd2",
        "El caballo protege e4 sin ocupar c3, así el peón c sigue libre. De momento obstruye al alfil de c1.",
        "The knight protects e4 without occupying c3, leaving the c-pawn free. For now it obstructs the c1 bishop.",
      ],
      [
        "dxe4",
        "El cambio despeja d5. Si el caballo blanco recupera en e4, el alfil negro puede salir a f5 atacándolo.",
        "The exchange clears d5. If the white knight recaptures on e4, Black’s bishop can develop to f5 with an attack.",
      ],
      [
        "Nxe4",
        "El caballo abandona d2 y devuelve la diagonal al alfil de c1. Desde e4 controla f6 y d6.",
        "The knight leaves d2 and reopens the c1 bishop’s diagonal. From e4 it controls f6 and d6.",
      ],
      [
        "Bf5",
        "El alfil sale antes de que e6 cierre la diagonal y gana tiempo atacando al caballo de e4.",
        "The bishop develops before e6 closes its diagonal, gaining time by attacking the e4 knight.",
      ],
    ],
    transition: [
      "En la variante del avance, las blancas ganan espacio en e5 y las negras suelen atacar d4 con c5. Si se cambió en e4, busca actividad para el alfil negro de casillas blancas.",
      "In the Advance, White gains space on e5 and Black often challenges d4 with c5. After a trade on e4, look for activity for Black’s light-squared bishop.",
    ],
  },
  {
    family: "French Defense",
    prefix: "e4 e6 d4 d5",
    moves: [
      [
        "e5",
        "Las blancas ganan espacio e impiden que el caballo se desarrolle cómodamente en f6. La cadena depende ahora de d4.",
        "White gains space and denies the knight a comfortable f6 square. The chain now depends on d4.",
      ],
      [
        "c5",
        "El peón ataca la base de la cadena blanca. Si d4 desaparece, el peón avanzado de e5 pierde apoyo.",
        "This pawn hits the base of White’s chain. If d4 disappears, the advanced e5 pawn loses support.",
      ],
      [
        "c3",
        "El peón refuerza d4 y prepara una recaptura de peón. A cambio el caballo de b1 tiene una salida menos.",
        "The pawn reinforces d4 and prepares a pawn recapture. In exchange the b1 knight loses a developing square.",
      ],
      [
        "Nc6",
        "El caballo presiona d4 y e5. Ambas casillas forman parte de la misma cadena de peones.",
        "The knight pressures d4 and e5, two squares in the same pawn chain.",
      ],
      [
        "Nf3",
        "El caballo refuerza a la vez d4 y e5, justo las dos casillas que ataca el caballo negro de c6.",
        "The knight reinforces d4 and e5, the very squares attacked by Black’s knight on c6.",
      ],
      [
        "Qb6",
        "La dama mira b2 y se coloca detrás del peón de c5. Si se cambia en d4, esa diagonal puede abrirse.",
        "The queen eyes b2 and lines up behind the c5 pawn. A trade on d4 could open that diagonal.",
      ],
    ],
    transition: [
      "Con la cadena e5–d4 en pie, las negras pueden atacar ambos extremos con c5 y f6. Antes de cambiar, decide qué pieza va a ocupar la casilla liberada.",
      "With the e5–d4 chain intact, Black can challenge both ends with c5 and f6. Decide which piece will use the vacated square before trading.",
    ],
  },
  {
    family: "Scandinavian Defense",
    prefix: "e4",
    moves: [
      [
        "d5",
        "Las negras disputan e4 inmediatamente. Si el peón blanco captura, compara recuperar con la dama y desarrollar primero el caballo.",
        "Black challenges e4 immediately. If White takes, compare a queen recapture with developing the knight first.",
      ],
      [
        "exd5",
        "Las blancas apartan el peón d negro y dejan la columna e semiabierta. La recaptura de dama ofrecería un ataque con desarrollo.",
        "White removes Black’s d-pawn and gains a half-open e-file. A queen recapture would offer a tempo for development.",
      ],
      [
        "Qxd5",
        "La dama recupera el peón, pero se expone a Nc3. Antes de moverla de nuevo conviene prever dónde quedará protegida.",
        "The queen recovers the pawn but invites Nc3. Plan a sheltered square before moving her again.",
      ],
      [
        "Nc3",
        "El caballo ataca la dama mientras sale de b1. Con ese tiempo, las blancas pueden preparar d4.",
        "The knight attacks the queen while leaving b1. White can use the time to prepare d4.",
      ],
      [
        "Qa5",
        "Desde a5 la dama mira al caballo de c3. Si el peón de d2 avanza, esa diagonal llegará hasta el rey blanco.",
        "From a5 the queen eyes the c3 knight. If the d2 pawn advances, the diagonal reaches the white king.",
      ],
      [
        "d4",
        "El avance abre el camino del alfil de c1, pero deja al caballo de c3 clavado contra el rey.",
        "The push frees the c1 bishop but leaves the knight on c3 pinned against its king.",
      ],
    ],
    transition: [
      "Si la dama negra salió temprano, busca jugadas de desarrollo que además la ataquen. Las negras necesitan una retirada útil que no bloquee sus piezas.",
      "When the black queen comes out early, seek developing moves that also attack it. Black needs a useful retreat that leaves the other pieces free.",
    ],
  },
  {
    family: "Pirc Defense",
    prefix: "e4 d6 d4 Nf6 Nc3 g6",
    moves: [
      [
        "Nf3",
        "El caballo defiende d4 y facilita el enroque. Ocupa f3, por lo que el peón f ya no puede avanzar de inmediato.",
        "The knight protects d4 and helps prepare castling. It occupies f3, preventing an immediate f-pawn push.",
      ],
      [
        "Bg7",
        "El alfil está detrás del caballo de f6. Cuando este se mueva, la presión podrá llegar a d4 si e5 sigue libre.",
        "The bishop sits behind the f6 knight. When it moves, pressure can reach d4 if e5 stays clear.",
      ],
      [
        "Be2",
        "El alfil despeja f1 y deja libre la columna d para que la dama siga protegiendo d4.",
        "The bishop clears f1 and leaves the d-file clear for the queen to keep protecting d4.",
      ],
      [
        "O-O",
        "El rey negro abandona el centro antes de atacar los peones blancos con e5 o c5.",
        "Black’s king leaves the center before a possible challenge to White’s pawns with e5 or c5.",
      ],
      [
        "O-O",
        "La torre blanca llega a f1. Si la columna e se abre, puede pasar a e1 para sostener e4.",
        "White’s rook reaches f1. If the e-file opens, it can shift to e1 to support e4.",
      ],
      [
        "Nc6",
        "El caballo ataca d4 y respalda e5. Si las blancas avanzan a d5, necesitará una retirada.",
        "The knight targets d4 and supports e5. A white push to d5 would require a retreat.",
      ],
    ],
    transition: [
      "Con peones blancos en d4 y e4, elige cuál defender antes de que las negras rompan en c5 o e5. Mira qué diagonal se abre al cambiar.",
      "With white pawns on d4 and e4, decide which to reinforce before Black strikes with c5 or e5. Check which diagonal opens after an exchange.",
    ],
  },
  {
    family: "Modern Defense",
    prefix: "e4",
    moves: [
      [
        "g6",
        "Las negras preparan la salida del alfil a g7 y mantienen libre f6. Las blancas pueden ocupar el centro con d4.",
        "Black prepares to develop the bishop on g7 and keeps f6 free. White can occupy the center with d4.",
      ],
      [
        "d4",
        "El segundo peón central gana espacio. En d4 también quedará en la diagonal del alfil cuando llegue a g7.",
        "A second central pawn gains space. On d4 it will also lie on the bishop’s diagonal from g7.",
      ],
      [
        "Bg7",
        "Como f6 y e5 están libres, el alfil ya ataca d4. La dama blanca lo defiende desde d1.",
        "With f6 and e5 clear, the bishop already attacks d4. White’s queen defends it from d1.",
      ],
      [
        "Nc3",
        "El caballo respalda e4 y controla d5. No defiende d4, así que sigue contando la protección de la dama.",
        "The knight backs e4 and controls d5. It does not protect d4, so the queen’s defense still matters.",
      ],
      [
        "d6",
        "El peón de d6 controla e5 y permite sacar el alfil de c8. Las negras siguen sin bloquear g7 con un caballo.",
        "The d6 pawn controls e5 and frees the c8 bishop. Black still leaves the g7 bishop’s diagonal clear of a knight.",
      ],
    ],
    transition: [
      "Sin un caballo negro en f6, comprueba si el alfil de g7 alcanza d4. Una ruptura a tiempo puede convertir la diagonal en presión sobre b2.",
      "Without a black knight on f6, check whether the g7 bishop reaches d4. A timely break can turn that diagonal into pressure on b2.",
    ],
  },
  {
    family: "English Opening",
    prefix: "c4 e5 Nc3 Nf6",
    moves: [
      [
        "Nf3",
        "El caballo ataca e5 y prepara el enroque, pero el peón negro puede ganar tiempo avanzando a e4.",
        "The knight attacks e5 and prepares castling, but Black’s pawn could gain a tempo by advancing to e4.",
      ],
      [
        "Nc6",
        "El caballo de c6 protege e5 y refuerza d4, una casilla que las blancas podrían ocupar con su peón.",
        "The c6 knight protects e5 and reinforces d4, a square White could try to occupy with a pawn.",
      ],
      [
        "g3",
        "El peón despeja g2 para el alfil. A largo plazo, el caballo de f3 tendrá que dejarle libre la diagonal.",
        "The pawn clears g2 for the bishop. In the long run the f3 knight will need to clear that diagonal.",
      ],
      [
        "Bc5",
        "El alfil mira a f2 y aumenta el control de d4. También deja libre f8 para el enroque.",
        "The bishop eyes f2 and adds control of d4. It also clears f8 for castling.",
      ],
      [
        "d3",
        "El peón abre la diagonal del alfil de c1 y protege c4. Deja libre d4 para que las piezas la disputen.",
        "The pawn opens the c1 bishop’s diagonal and supports c4. It leaves d4 free for the pieces to contest.",
      ],
    ],
    transition: [
      "El peón c4 controla d5. Antes de instalar allí un caballo, revisa si un peón negro puede desalojarlo y qué pieza recuperaría.",
      "The c4 pawn controls d5. Before posting a knight there, check whether a black pawn could chase it away and what would recapture.",
    ],
  },
  {
    family: "Catalan Opening",
    prefix: "d4 Nf6 c4 e6",
    moves: [
      [
        "g3",
        "Las blancas reservan g2 al alfil. Si algún día se despeja d5, la diagonal puede llegar hasta b7.",
        "White reserves g2 for the bishop. If d5 clears, its diagonal could reach b7.",
      ],
      [
        "d5",
        "Las negras ocupan el centro con apoyo de e6 y f6. El peón de d5 será el primer obstáculo del alfil en g2.",
        "Black occupies the center with support from e6 and f6. The d5 pawn will be the first barrier to a bishop on g2.",
      ],
      [
        "Bg2",
        "El alfil presiona d5. Si las negras toman en c4, el camino hasta b7 queda despejado.",
        "The bishop puts pressure on d5. If Black takes on c4, the path to b7 will be clear.",
      ],
      [
        "dxc4",
        "Las negras ganan un peón por ahora y abren la diagonal del alfil blanco hasta b7. Hay que calcular si pueden conservarlo.",
        "Black takes a pawn for now and opens the white bishop’s diagonal to b7. Calculate whether the pawn can be kept.",
      ],
      [
        "Nf3",
        "El caballo sostiene d4 y deja libre g1, aunque de momento bloquea al alfil de g2.",
        "The knight supports d4 and clears g1, temporarily blocking the bishop on g2.",
      ],
    ],
    transition: [
      "En la Catalana abierta, compara recuperar pronto en c4 con mantener la presión sobre la diagonal g2–a8. Antes de sacrificar un peón, busca una continuación concreta.",
      "In the Open Catalan, compare recovering c4 quickly with maintaining pressure along g2–a8. Find a concrete continuation before sacrificing a pawn.",
    ],
  },
  {
    family: "Slav Defense",
    prefix: "d4 d5 c4",
    moves: [
      [
        "c6",
        "Las negras sostienen d5 sin encerrar al alfil de c8 con e6. El peón también respalda un futuro avance a b5.",
        "Black supports d5 without shutting the c8 bishop behind e6. The pawn also supports a future push to b5.",
      ],
      [
        "Nf3",
        "El caballo refuerza d4 y controla e5. Las blancas retrasan decidir qué hacer con el peón de c4.",
        "The knight reinforces d4 and controls e5. White delays deciding what to do with the c4 pawn.",
      ],
      [
        "Nf6",
        "El caballo sostiene d5 y cubre e4. El alfil de c8 aún puede desarrollarse antes de que avance el peón e.",
        "The knight supports d5 and covers e4. The c8 bishop can still develop before the e-pawn moves.",
      ],
      [
        "Nc3",
        "El caballo aumenta la presión sobre d5. Si las negras toman en c4, también será útil para apoyar e4.",
        "The knight adds pressure on d5. If Black takes on c4, it can also support e4.",
      ],
      [
        "dxc4",
        "Las negras se llevan el peón c y pueden intentar conservarlo con b5. Las blancas tienen tiempo para disputar esa casilla.",
        "Black takes the c-pawn and may try to hold it with b5. White has time to contest that square.",
      ],
      [
        "a4",
        "El peón ataca b5 y dificulta sostener el peón extra de c4. A cambio, b4 pierde la protección del peón a.",
        "The pawn attacks b5 and makes the extra c4 pawn harder to support. In return b4 loses the a-pawn’s protection.",
      ],
    ],
    transition: [
      "Cuando el alfil negro ya salió de c8, busca el momento de disputar el centro con c5 o e5. Si sigue dentro, identifica primero una diagonal para él.",
      "Once Black’s c8 bishop is out, look for the right time to challenge the center with c5 or e5. If it is still inside, find its diagonal first.",
    ],
  },
  {
    family: "Nimzo-Indian Defense",
    prefix: "d4 Nf6 c4 e6 Nc3",
    moves: [
      [
        "Bb4",
        "El alfil clava al caballo contra el rey. Eso limita el apoyo del caballo a e4 y plantea un posible cambio en c3.",
        "The bishop pins the knight to the king. This limits the knight’s support for e4 and sets up a possible trade on c3.",
      ],
      [
        "Qc2",
        "La dama prepara la recaptura en c3 sin doblar peones y vigila e4 por la diagonal c2–d3–e4.",
        "The queen prepares to recapture on c3 without doubling pawns and watches e4 along c2–d3–e4.",
      ],
      [
        "d5",
        "El peón negro controla e4 y reta al peón de c4 mientras el caballo de c3 sigue clavado.",
        "Black’s pawn controls e4 and challenges the c4 pawn while the c3 knight remains pinned.",
      ],
      [
        "a3",
        "El peón pregunta al alfil si quiere cambiarse en c3 o retirarse. La dama ya está lista para recuperar.",
        "The pawn asks the bishop to trade on c3 or retreat. The queen is already ready to recapture.",
      ],
      [
        "Bxc3+",
        "Las negras entregan uno de sus alfiles para eliminar al caballo con jaque. Observa qué pieza blanca tendrá que moverse otra vez.",
        "Black gives up a bishop to eliminate the knight with check. Notice which white piece will need to move again.",
      ],
      [
        "Qxc3",
        "La dama evita doblar los peones y conserva la pareja de alfiles. Desde c3 puede sufrir el ataque de un caballo en e4.",
        "The queen avoids doubled pawns and White keeps the bishop pair. On c3 it could face a knight attack from e4.",
      ],
    ],
    transition: [
      "Tras el cambio en c3, compara la pareja de alfiles con el tiempo que cuesta activar las piezas. Una posición abierta suele dar más alcance a los alfiles.",
      "After a trade on c3, weigh the bishop pair against the time needed to activate the pieces. An open position tends to give the bishops more scope.",
    ],
  },
  {
    family: "King's Gambit",
    prefix: "e4 e5",
    moves: [
      [
        "f4",
        "Las blancas ofrecen el peón f para desviar al peón de e5 y preparar d4. Al mismo tiempo abren la diagonal h4–e1 hacia su rey.",
        "White offers the f-pawn to deflect e5 and prepare d4, opening the h4–e1 diagonal towards its own king.",
      ],
      [
        "exf4",
        "Las negras aceptan el peón. Ahora f2 está libre y la dama negra tiene una ruta a h4 con jaque.",
        "Black accepts the pawn. The f2 square is now clear, and Black’s queen has a route to h4 with check.",
      ],
      [
        "Nf3",
        "El caballo controla h4 y evita que la dama llegue allí sin ser atacada. Las blancas aceleran el desarrollo del flanco de rey.",
        "The knight controls h4, preventing the queen from landing there unchallenged. White speeds up kingside development.",
      ],
      [
        "g5",
        "El peón sostiene f4 y amenaza avanzar sobre el caballo. El precio es adelantar otra parte del refugio del rey.",
        "The pawn protects f4 and threatens to advance against the knight. The cost is moving another part of the king’s shelter.",
      ],
      [
        "h4",
        "El peón reta a g5. Antes de abrir la columna h, calcula qué pasaría si el peón negro avanzara atacando al caballo.",
        "The pawn challenges g5. Before opening the h-file, calculate what happens if Black pushes past and attacks the knight.",
      ],
    ],
    transition: [
      "No des por hecho que recuperarás el peón f. Compara la seguridad de ambos reyes y cuenta cuántas piezas intervienen en cada ataque.",
      "Do not assume you will recover the f-pawn. Compare king safety and count how many pieces can join each attack.",
    ],
  },
  {
    family: "Four Knights Game",
    prefix: "e4 e5 Nf3 Nc6",
    moves: [
      [
        "Nc3",
        "El segundo caballo protege e4 y refuerza d5. El peón c queda detrás de él, así que d4 requerirá apoyo de piezas.",
        "The second knight protects e4 and reinforces d5. The c-pawn sits behind it, so d4 will need piece support.",
      ],
      [
        "Nf6",
        "Los cuatro caballos están fuera. Cada peón e recibe un ataque y tiene un defensor de caballo.",
        "All four knights are out. Each e-pawn is attacked by one knight and defended by another.",
      ],
      [
        "Bb5",
        "El alfil añade presión sobre el defensor de e5. Antes de cambiar en c6, comprueba la respuesta simétrica contra tu caballo.",
        "The bishop pressures the defender of e5. Before trading on c6, check the symmetrical reply against your knight.",
      ],
      [
        "Bb4",
        "Las negras imitan la presión sobre el caballo de c3. La simetría puede romperse en cuanto uno de los reyes enroque.",
        "Black mirrors the pressure on the c3 knight. Symmetry can break as soon as either king castles.",
      ],
      [
        "O-O",
        "El rey sale de e1 antes de mover el peón d. Así, cuando el peón avance, el alfil de b4 no clavará al caballo contra el rey.",
        "The king leaves e1 before the d-pawn moves. Once the pawn advances, the b4 bishop will no longer pin the knight to the king.",
      ],
    ],
    transition: [
      "Con desarrollo simétrico, el primer cambio en c6 o c3 altera las columnas y la estructura. Antes de copiar al rival, comprueba si hay un jaque intermedio.",
      "With symmetrical development, the first exchange on c6 or c3 changes the files and pawn structure. Check for an intermediate check before copying the opponent.",
    ],
  },
  ...extendedSeries,
];
