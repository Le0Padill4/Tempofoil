import type { EditorialSeries } from "./dossier";

// Only the exact pre-move position and move activate a note. Transitions
// describe choices for the family, conditional on the structure on the board.
export const extendedSeries: EditorialSeries[] = [
  {
    edition: "1.4",
    family: "Dutch Defense",
    prefix: "d4",
    moves: [
      [
        "f5",
        "El peón controla e4 desde el flanco. Ha dejado de vigilar e6 y g6, dos posibles entradas cerca del rey negro.",
        "The flank pawn controls e4. It no longer guards e6 and g6, two possible entry squares near the black king.",
      ],
      [
        "e4",
        "El gambito Staunton intenta abrir el centro antes del enroque. Si el peón de f5 captura, el caballo de b1 podrá atacarlo desde c3.",
        "The Staunton Gambit aims to open the center before castling. If the f5 pawn takes, the b1 knight can attack it from c3.",
      ],
      [
        "fxe4",
        "Las negras aceptan el peón. Desde e4 incomoda el desarrollo blanco por f3, pero ya no hay peón negro en la columna f.",
        "Black accepts the pawn. From e4 it disrupts White’s development via f3, but Black no longer has a pawn on the f-file.",
      ],
      [
        "Nc3",
        "El caballo ataca e4 al desarrollarse. Si las negras lo defienden con Nf6, el alfil de c1 puede incomodar a ese defensor.",
        "The knight develops with a hit on e4. If Black defends it with Nf6, the c1 bishop can challenge that defender.",
      ],
      [
        "Nf6",
        "La defensa de e4 activa el caballo sin mover otro peón del enroque. El peón blanco de d4 también necesita atención.",
        "The knight guards e4 without another weakening pawn move near the king. Keep an eye on White’s central d4 pawn too.",
      ],
      [
        "Bg5",
        "El alfil apunta al defensor de e4. El peón de e7 sigue en la diagonal hacia d8, así que aún no hay clavada a la dama.",
        "The bishop targets the defender of e4. The e7 pawn still blocks the line to d8, so this is not yet a pin against the queen.",
      ],
      [
        "c6",
        "El peón prepara d5 para apuntalar e4. A cambio, c6 ya no queda libre para el caballo de b8.",
        "The pawn prepares d5 to support e4. In return the b8 knight loses access to c6.",
      ],
    ],
    transition: [
      "Si las negras han adelantado el peón f, compara un golpe en e4 con la presión en la diagonal de g2. Comprueba primero la seguridad de ambos reyes.",
      "When Black advances the f-pawn, compare a strike on e4 with pressure along the g2 diagonal. Check both kings first.",
    ],
  },
  {
    edition: "1.4",
    family: "Benoni Defense",
    prefix: "d4 Nf6 c4",
    moves: [
      [
        "c5",
        "Las negras desafían d4 desde c5. Si el peón blanco avanza, quedará más espacio a cambio de dejar casillas a su espalda.",
        "Black challenges d4 from c5. If White advances, the pawn gains space but leaves squares behind it.",
      ],
      [
        "d5",
        "El peón deja de estar atacado por c5 y quita c6 y e6 a las piezas negras. El peón de c4 protege su avance.",
        "The pawn escapes the attack from c5 and takes c6 and e6 away from Black’s pieces. The c4 pawn supports it.",
      ],
      [
        "e5",
        "Las negras cierran la cadena por e5. El peón blanco de d5 puede capturar al paso en e6 solo en este turno.",
        "Black closes the chain with e5. The white d5 pawn may capture en passant on e6 on this turn only.",
      ],
      [
        "Nc3",
        "El caballo refuerza d5 y apoya e4. Al elegir este desarrollo las blancas dejan pasar la captura al paso.",
        "The knight reinforces d5 and supports e4. By developing now White lets the en passant option expire.",
      ],
      [
        "d6",
        "El peón fija la base que sostiene c5 y e5. El alfil de c8 tiene salida, pero el de f8 encontrará d6 ocupado.",
        "The pawn anchors c5 and e5. The bishop on c8 can emerge, while the f8 bishop finds its path blocked on d6.",
      ],
      [
        "e4",
        "Este peón también cubre d5 y toma f5, una casilla por la que las negras podrían intentar romper la cadena.",
        "This pawn also covers d5 and controls f5, a possible lever for Black against the chain.",
      ],
      [
        "g6",
        "El alfil podrá ir a g7. El caballo de f6 y el peón de e5 limitan por ahora su radio en la diagonal larga.",
        "The bishop can reach g7. The knight on f6 and pawn on e5 limit its reach along the long diagonal for now.",
      ],
    ],
    transition: [
      "Con el centro cerrado, localiza la base de cada cadena. Calcula si las negras pueden jugar b5 y qué cambiaría una ruptura blanca en el flanco de rey.",
      "With a closed center, find each pawn chain’s base. Calculate whether Black can play b5 and what a white kingside break would change.",
    ],
  },
  {
    edition: "1.4",
    family: "Grünfeld Defense",
    prefix: "d4 Nf6 c4 g6 Nc3",
    moves: [
      [
        "d5",
        "El peón ataca c4 y niega e4. A diferencia de la India de Rey, las negras golpean el centro antes de sacar el alfil de f8.",
        "The pawn hits c4 and denies e4. Unlike the King’s Indian, Black strikes the center before developing the f8 bishop.",
      ],
      [
        "cxd5",
        "El cambio desvía el caballo de f6 si recaptura. Entonces e4 lo atacaría ganando tiempo para ocupar el centro.",
        "The exchange draws the f6 knight away if it recaptures. Then e4 would attack it while taking the center.",
      ],
      [
        "Nxd5",
        "El caballo recupera el peón y ataca c3. Si las blancas avanzan e4, existe el recurso de cambiar caballos en c3.",
        "The knight regains the pawn and attacks c3. White’s e4 can now be met by exchanging knights on c3.",
      ],
    ],
    transition: [
      "Si las blancas forman un centro amplio, cuenta los ataques sobre d4 antes de avanzar. Las negras suelen combinar la diagonal de g7 con c5.",
      "If White builds a broad center, count attacks on d4 before pushing. Black often combines the g7 diagonal with c5.",
    ],
  },
  {
    edition: "1.4",
    family: "Queen's Indian Defense",
    prefix: "d4 Nf6 c4 e6",
    moves: [
      [
        "Nf3",
        "Desde f3 el caballo sostiene d4. Al posponer Nc3 las blancas evitan de momento la clavada típica de la Nimzoindia.",
        "From f3 the knight supports d4. By delaying Nc3 White avoids the usual Nimzo-Indian pin for now.",
      ],
      [
        "b6",
        "Se abre la salida a b7 para que el alfil de c8 luche por e4. También puede ir a a6 para atacar c4.",
        "The c8 bishop gets access to b7 to contest e4. It can also go to a6 to attack c4.",
      ],
      [
        "g3",
        "Las blancas quieren oponer su alfil en g2 al posible alfil de b7. De momento el caballo de f3 ocupa esa misma diagonal.",
        "White intends to contest a future bishop on b7 with one on g2. For now White’s own knight sits on that diagonal at f3.",
      ],
      [
        "Ba6",
        "El alfil ataca el peón suelto de c4. Piensa cómo defenderlo sin retrasar el enroque.",
        "The bishop attacks the loose c4 pawn. Work out how to protect it without slowing down castling.",
      ],
    ],
    transition: [
      "Vigila e4 y las diagonales largas. Si el alfil negro ataca c4 desde a6, compara defender con un peón o con una pieza.",
      "Watch e4 and the long diagonals. If the black bishop attacks c4 from a6, compare defending with a pawn or a piece.",
    ],
  },
  {
    edition: "1.4",
    family: "Alekhine Defense",
    prefix: "e4",
    moves: [
      [
        "Nf6",
        "El caballo ataca el peón de e4 sin ocupar el centro con peones. Invita a e5, que ganaría espacio pero también sería un blanco.",
        "The knight hits e4 without occupying the center with pawns. It invites e5, which would gain space but become a target.",
      ],
      [
        "e5",
        "El avance obliga al caballo a tomar una decisión. Antes de seguir persiguiéndolo, busca cómo sostener el peón de e5.",
        "The push forces a decision from the knight. Before chasing it again, find a way to hold the e5 pawn.",
      ],
      [
        "Nd5",
        "El caballo se centraliza en d5 y puede retroceder a b6 si c4 lo persigue. Los peones rivales aún necesitan protección.",
        "The knight centralizes on d5 and can retreat to b6 if chased by c4. White’s advancing pawns still need protection.",
      ],
      [
        "d4",
        "El peón defiende e5 y deja salir al alfil de c1. Ambos peones ocupan espacio, pero d4 queda como base de la cadena.",
        "The pawn guards e5 and releases the c1 bishop. Both pawns claim space, with d4 as the base of the chain.",
      ],
      [
        "d6",
        "El ataque a e5 obliga a decidir si mantener el centro o cambiar peones. Ahora el alfil de c8 dispone de una diagonal.",
        "The attack on e5 asks White to maintain the center or exchange pawns. The c8 bishop now has a free diagonal.",
      ],
      [
        "Nf3",
        "El caballo apoya tanto e5 como d4. Si las negras toman en e5, las blancas podrán elegir con qué pieza recuperar.",
        "The knight supports both e5 and d4. If Black takes on e5, White has a choice of recaptures.",
      ],
      [
        "dxe5",
        "La captura abre la columna d por el lado negro. Recuperar con el caballo mantendría el peón blanco en d4.",
        "The capture opens Black’s side of the d-file. Recapturing with the knight would keep White’s pawn on d4.",
      ],
    ],
    transition: [
      "Cuenta tiempos de desarrollo y peones adelantados. Cuando las negras ataquen la cadena, comprueba si cambiar facilita la salida de tus piezas.",
      "Count development tempi and advanced pawns. When Black hits the chain, check whether exchanging frees your pieces.",
    ],
  },
  {
    edition: "1.4",
    family: "Petrov's Defense",
    prefix: "e4 e5 Nf3",
    moves: [
      [
        "Nf6",
        "En vez de defender e5, el caballo ataca e4. La simetría engaña si se copian capturas con el rey en la columna e.",
        "Instead of defending e5, the knight attacks e4. Mirroring captures can be deceptive with the king still on the e-file.",
      ],
      [
        "Nxe5",
        "El caballo toma e5 y se acerca a f7. Si las negras recuperan de inmediato en e4, calcula Qe2 antes de retirar el caballo.",
        "The knight takes e5 and approaches f7. If Black immediately takes on e4, calculate Qe2 before retreating.",
      ],
      [
        "d6",
        "Primero se ataca al caballo de e5. Ese orden impide que las blancas lo retiren con una amenaza descubierta tras Qe2 y la captura en e4.",
        "Black first drives off the knight on e5. This order avoids a discovered threat from its retreat after an immediate capture on e4 and Qe2.",
      ],
      [
        "Nf3",
        "El caballo vuelve a f3 y protege d4. El peón de e4 queda a tiro, pero el rey blanco aún puede enrocar tras desarrollar el alfil.",
        "The knight returns to f3 and covers d4. The e4 pawn is exposed, but White can still castle after developing the bishop.",
      ],
      [
        "Nxe4",
        "Las negras recuperan el peón con el caballo blanco ya en f3. Compara expulsar el caballo de e4 o construir el centro con d4.",
        "Black regains the pawn with White’s knight already back on f3. Compare chasing the e4 knight with building the center by d4.",
      ],
    ],
    transition: [
      "En las posiciones simétricas, mira primero los jaques y las clavadas en la columna e. La primera pieza que rompa la simetría puede ganar un tiempo.",
      "In symmetrical positions check for checks and pins along the e-file first. Breaking symmetry with a developing move can gain a tempo.",
    ],
  },
  {
    edition: "1.4",
    family: "Philidor Defense",
    prefix: "e4 e5 Nf3",
    moves: [
      [
        "d6",
        "Un peón defiende e5 y abre la diagonal del alfil de c8. El coste es bloquear la diagonal del alfil de f8 hacia c5.",
        "A pawn defends e5 and opens the c8 bishop’s diagonal. The price is blocking the f8 bishop’s path to c5.",
      ],
      [
        "d4",
        "Las blancas añaden un ataque a e5 y despejan c1. Si el centro se abre, el caballo de f3 ya está listo para recuperar en d4.",
        "White adds pressure to e5 and frees the c1 bishop. If the center opens, the f3 knight can already recapture on d4.",
      ],
      [
        "exd4",
        "Las negras ceden la tensión central. La columna e queda semiabierta para ellas y el peón de e4 pierde a su vecino de d4.",
        "Black releases the central tension. The e-file becomes half-open for Black and White’s e4 pawn loses its neighbor on d4.",
      ],
      [
        "Nxd4",
        "Recuperar con el caballo deja la dama en casa. Desde d4 el caballo vigila e6 y puede ser atacado por un futuro c5.",
        "Recapturing with the knight keeps the queen at home. From d4 the knight watches e6 but a future c5 can attack it.",
      ],
      [
        "g6",
        "La salida por g7 evita el obstáculo de d6. Desde g7 el alfil podría apuntar al caballo de d4 si f6 queda libre.",
        "Developing via g7 avoids the obstacle on d6. From g7 the bishop could target the d4 knight if f6 stays clear.",
      ],
    ],
    transition: [
      "Observa si el peón de d6 necesita defensa tras los cambios. La actividad en las columnas abiertas puede compensar la falta de espacio.",
      "See whether the d6 pawn needs protection after exchanges. Activity along open files may compensate for less space.",
    ],
  },
  {
    edition: "1.4",
    family: "Réti Opening",
    prefix: "Nf3 d5",
    moves: [
      [
        "c4",
        "El peón ataca d5 sin ocupar d4. Si las negras avanzan, las blancas pueden minar la cadena desde el flanco de dama.",
        "The pawn attacks d5 without occupying d4. If Black advances, White can undermine the chain from the queenside.",
      ],
      [
        "d4",
        "El peón gana espacio y controla c3 y e3. Mira si puede mantenerse tan avanzado antes de sumar más peones.",
        "The pawn gains space and controls c3 and e3. Check whether it can stay that far forward before adding more pawns.",
      ],
      [
        "b4",
        "El peón blanco quita c5 como apoyo fácil de d4. Mira cómo un peón negro en c5 atacaría b4.",
        "White contests c5, a natural support point for d4. Check how a black pawn on c5 would threaten b4.",
      ],
      [
        "c5",
        "Las negras sostienen d4 y atacan b4 a la vez. Si las blancas toman en c5, el peón avanzado pierde ese apoyo.",
        "Black supports d4 while attacking b4. If White takes on c5 the advanced d-pawn loses that support.",
      ],
    ],
    transition: [
      "Decide cuándo transformar la presión lateral en ocupación del centro. Elige entre e3 y d4 según dónde esté el peón d negro.",
      "Decide when to turn flank pressure into central occupation. Choose between e3 and d4 according to the black d-pawn’s location.",
    ],
  },
  {
    edition: "1.4",
    family: "Queen's Gambit Declined",
    prefix: "d4 d5 c4 e6 Nc3",
    moves: [
      [
        "c5",
        "En la Tarrasch el peón c contraataca d4 de inmediato. Calcula qué peón quedaría aislado si se cambian las dos parejas centrales.",
        "In the Tarrasch the c-pawn immediately hits d4. Work out which pawn could become isolated after two central exchanges.",
      ],
      [
        "cxd5",
        "Las blancas eliminan el peón que atacaba c4. Si el peón de e6 recupera, el alfil de c8 recuperará movilidad.",
        "White removes the pawn that attacked c4. Recapturing with the e6 pawn would free the c8 bishop.",
      ],
      [
        "exd5",
        "El peón de e6 reconstruye el centro negro. Aún hay un peón negro en c5, así que todavía no es un peón de dama aislado.",
        "The e6 pawn restores Black’s center. There is still a black pawn on c5, so the queen’s pawn is not isolated yet.",
      ],
    ],
    transition: [
      "Si aparece un peón de dama aislado, compara bloquearlo con un caballo y activar piezas antes de que avance. Los cambios reducen el potencial de ataque.",
      "If an isolated queen’s pawn arises, compare a knight blockade with activating pieces before the pawn advances. Exchanges reduce attacking potential.",
    ],
  },
  {
    edition: "1.4",
    family: "Queen's Gambit Accepted",
    prefix: "d4 d5 c4",
    moves: [
      [
        "dxc4",
        "El peón negro se aleja del centro. Las blancas pueden recuperar en c4 con el alfil si abren la diagonal desde f1.",
        "The black pawn leaves the center. White can regain it with the bishop by opening the diagonal from f1.",
      ],
      [
        "Nf3",
        "El caballo sostiene d4 y controla e5. Así se dificulta una reacción central negra antes de recuperar en c4.",
        "The knight holds d4 and controls e5. This discourages a central counterstrike before White recovers on c4.",
      ],
      [
        "Nf6",
        "El caballo vigila e4. Las negras desarrollan una pieza en vez de gastar otro tiempo intentando retener el peón de c4.",
        "The knight watches e4. Black develops a piece instead of spending another move trying to keep the c4 pawn.",
      ],
      [
        "e3",
        "Ahora el alfil de f1 llega hasta c4 por e2 y d3. A cambio, el peón en e3 limita la diagonal del alfil de c1.",
        "The f1 bishop now reaches c4 via e2 and d3. The downside is that e3 restricts the c1 bishop’s diagonal.",
      ],
      [
        "Bg4",
        "El alfil presiona el caballo de f3 frente a la dama de d1. Si el caballo se mueve hay que calcular la captura de la dama.",
        "The bishop pins the f3 knight against the queen on d1. Calculate the capture of the queen if the knight moves.",
      ],
    ],
    transition: [
      "Tras recuperar en c4, comprueba si las negras pueden atacar d4 con c5. El peón central puede dar espacio o convertirse en objetivo.",
      "After recovering on c4, check whether Black can hit d4 with c5. The central pawn can grant space or become a target.",
    ],
  },
  {
    edition: "1.4",
    family: "King's Indian Attack",
    prefix: "Nf3 d5",
    moves: [
      [
        "g3",
        "El peón se aparta para el alfil de f1. Las blancas reservan la opción de atacar el centro con e4 o c4.",
        "The pawn makes room for the f1 bishop. White keeps the option to challenge the center with e4 or c4.",
      ],
      [
        "c6",
        "El peón de c6 defiende d5 y abre una ruta para la dama por a5. El caballo de b8 tendrá que buscar otra salida.",
        "The c6 pawn supports d5 and opens a route for the queen via a5. The b8 knight needs another way out.",
      ],
      [
        "Bg2",
        "El alfil deja f1 libre y prepara el enroque. El caballo de f3 todavía se interpone entre él y el peón de d5.",
        "The bishop clears f1 and prepares castling. The f3 knight still stands between it and the d5 pawn.",
      ],
      [
        "Bg4",
        "El alfil sale antes de que e6 le cierre el paso. Ataca f3, pero el peón de e2 evita por ahora una clavada sobre la dama.",
        "The bishop gets out before e6 shuts the door. It attacks f3, but the e2 pawn still prevents a pin against the queen.",
      ],
      [
        "O-O",
        "El rey se coloca detrás del alfil de g2 y la torre llega a f1. El centro sigue flexible para preparar d3 y e4.",
        "The king tucks behind the g2 bishop and the rook reaches f1. The flexible center allows White to prepare d3 and e4.",
      ],
      [
        "Nd7",
        "El caballo de b8 sostiene e5. El alfil ya salió de c8, así que no queda encerrado detrás del caballo.",
        "The b8 knight supports e5. The bishop has already left c8 and is not boxed in behind the knight.",
      ],
    ],
    transition: [
      "Antes de avanzar en el flanco de rey comprueba si el centro está cerrado. Si se abre, una torre en e1 puede ser más útil que un avance de peón.",
      "Check whether the center is closed before advancing on the kingside. If it opens, a rook on e1 may help more than a pawn push.",
    ],
  },
  {
    edition: "1.4",
    family: "Bishop's Opening",
    prefix: "e4 e5",
    moves: [
      [
        "Bc4",
        "El alfil busca f7 antes de mover el caballo de g1. Como ese caballo sigue en casa, el peón f conserva la posibilidad de avanzar.",
        "The bishop targets f7 before the g1 knight moves. While that knight stays home the f-pawn retains the option to advance.",
      ],
      [
        "Nf6",
        "Las negras desarrollan atacando e4. Si las blancas se centran solo en f7 pueden olvidar defender su propio peón.",
        "Black develops while attacking e4. Focusing only on f7 could leave White’s own pawn undefended.",
      ],
      [
        "d3",
        "El peón protege e4 y libera el alfil de c1. El alfil blanco ya está en c4, por lo que d3 no retrasa su salida.",
        "The pawn guards e4 and frees the c1 bishop. White’s other bishop has already reached c4, so d3 does not delay it.",
      ],
      [
        "Be7",
        "El alfil despeja f8 para enrocar y cubre el caballo de f6. Si ese caballo se mueve, el alfil vigilará g5.",
        "The bishop clears f8 for castling and supports the knight on f6. If that knight moves, the bishop will watch g5.",
      ],
      [
        "Nf3",
        "El caballo ataca e5 desde f3 y deja libre g1. Comprueba cuántas piezas negras defienden ahora el peón de e5.",
        "The knight attacks e5 from f3 and clears g1. Count how many black pieces currently defend the e5 pawn.",
      ],
      [
        "O-O",
        "El enroque añade la torre de f8 a la defensa de f7. El alfil de c4 ya no apunta a un peón protegido solo por el rey.",
        "Castling adds the f8 rook to the defense of f7. The bishop on c4 no longer faces a pawn guarded only by the king.",
      ],
    ],
    transition: [
      "Antes de sacrificar en f7, cuenta defensores y jaques disponibles. Si el ataque no alcanza, desarrolla el caballo de dama y prepara el centro.",
      "Before sacrificing on f7 count defenders and available checks. If the attack falls short, develop the queenside knight and prepare the center.",
    ],
  },
];
