import type { PlanCheck } from "./whitePlan";

export const blackChecksA: Record<string, PlanCheck> = {
  // Amar Opening
  "53f56f9677d3cb57": [
    [
      "¿Cuál de tus peones queda atacado tras el avance blanco f4?",
      "e5",
      "d5",
      "f7",
      "Desde f4 el peón ataca e5 y g5 en diagonal.",
    ],
    [
      "Which of your pawns does f4 attack?",
      "e5",
      "d5",
      "f7",
      "From f4 the pawn attacks e5 and g5 diagonally.",
    ],
  ],
  // Amsterdam Attack
  "845f76970deed137": [
    [
      "¿Qué peón defiende e5 incluso antes de sacar tus caballos?",
      "d6",
      "f7",
      "c7",
      "Tu peón de d6 controla c5 y e5. El caballo de c6 añade otro defensor.",
    ],
    [
      "Which pawn guards e5 even before your knights develop?",
      "d6",
      "f7",
      "c7",
      "Your d6 pawn covers c5 and e5. The knight on c6 adds another defender.",
    ],
  ],
  // Anderssen's Opening
  b6e7781d8437f8b0: [
    [
      "¿Dónde chocan los peones de a3 y a5?",
      "b4",
      "b5",
      "a4",
      "Ambos podrían capturar en b4. Ninguno captura de frente en a4.",
    ],
    [
      "Which square do the a3 and a5 pawns contest?",
      "b4",
      "b5",
      "a4",
      "Both could capture on b4. Neither can capture straight ahead on a4.",
    ],
  ],
  // Barnes Opening
  "6cd412f467d9cb87": [
    [
      "¿Desde dónde ataca el caballo blanco a tu peón de e4?",
      "c3",
      "b1",
      "g1",
      "El salto de b1 a c3 desarrolla el caballo y pone en juego la recuperación del peón.",
    ],
    [
      "Where does White’s knight attack your pawn on e4 from?",
      "c3",
      "b1",
      "g1",
      "The jump from b1 to c3 develops the knight and sets up a possible pawn recovery.",
    ],
  ],
  // Clemenz Opening
  "73cef1abfa373b2b": [
    [
      "Si las blancas juegan 2.g4 y capturas en g4, ¿qué peón podría recapturar?",
      "h3",
      "f2",
      "g2",
      "El peón de h3 defiende g4 en diagonal. El de f2 solo llega a g3 al capturar.",
    ],
    [
      "If White plays 2.g4 and you take on g4, which white pawn can recapture?",
      "h3",
      "f2",
      "g2",
      "The h3 pawn guards g4 diagonally. A pawn on f2 can only capture as far as g3 on that side.",
    ],
  ],
  // Creepy Crawly Formation
  "098e8e3344eb565b": [
    [
      "¿Qué casillas centrales controlas con tus peones de d5 y e5?",
      "d4 + e4",
      "d3 + e3",
      "c4 + f5",
      "El peón de d5 controla e4 y el de e5 controla d4.",
    ],
    [
      "Which central squares do your d5 and e5 pawns control?",
      "d4 + e4",
      "d3 + e3",
      "c4 + f5",
      "The d5 pawn covers e4 and the e5 pawn covers d4.",
    ],
  ],
  // Formation
  eb7756750cd67cc1: [
    [
      "¿Qué peón central protege el alfil desde d6?",
      "e5",
      "d5",
      "e6",
      "La diagonal de d6 pasa por e5. Esa defensa se suma a la del caballo de c6.",
    ],
    [
      "Which central pawn does the bishop guard from d6?",
      "e5",
      "d5",
      "e6",
      "The diagonal from d6 runs through e5, adding to the defense from your c6 knight.",
    ],
  ],
  // Global Opening
  "34ae934086ccce8a": [
    [
      "¿Qué avance central blanco puede contestar tu peón de e5 con una captura?",
      "d4",
      "e4",
      "d3",
      "Atacas d4 en diagonal. Frente a e4 los peones quedarían bloqueados.",
    ],
    [
      "Which white central push can your e5 pawn meet with a capture?",
      "d4",
      "e4",
      "d3",
      "You attack d4 diagonally. Against e4 the two pawns would block each other.",
    ],
  ],
  // Grob Opening
  "99ac2195ef655aa9": [
    [
      "¿Desde dónde sale el alfil que toma en g4?",
      "c8",
      "f8",
      "b7",
      "Al mover el peón de d7 despejas la diagonal c8–d7–e6–f5–g4.",
    ],
    [
      "Where does the bishop capturing on g4 start?",
      "c8",
      "f8",
      "b7",
      "Moving the d7 pawn clears the c8–d7–e6–f5–g4 diagonal.",
    ],
  ],
  // Hungarian Opening
  "545309a93eecd16a": [
    [
      "¿Qué peón tuyo queda en la diagonal del alfil de g2?",
      "d5",
      "e6",
      "c7",
      "Desde g2 el alfil apunta por f3 y e4 a d5. Allí puede recapturar tu peón de e6.",
    ],
    [
      "Which of your pawns is on the g2 bishop’s diagonal?",
      "d5",
      "e6",
      "c7",
      "From g2 the bishop looks through f3 and e4 at d5. Your e6 pawn can recapture there.",
    ],
  ],
  // Kádas Opening
  d4f0f2246b1a5af2: [
    [
      "¿Qué peón usas para capturar en d4?",
      "c5",
      "d5",
      "e7",
      "El peón de d5 está bloqueado. El de c5 puede tomar en diagonal y dejarte una columna c semiabierta.",
    ],
    [
      "Which pawn do you use to capture on d4?",
      "c5",
      "d5",
      "e7",
      "The d5 pawn is blocked. The c5 pawn can capture diagonally and give you a half-open c-file.",
    ],
  ],
  // Lasker Simul Special
  "3a78003d83832ae1": [
    [
      "¿A qué casilla debe llegar tu peón para atacar g3?",
      "h4",
      "h5",
      "h3",
      "En h5 solo controla g4. Desde h4 podría capturar en g3.",
    ],
    [
      "Where must your pawn land to attack g3?",
      "h4",
      "h5",
      "h3",
      "On h5 it only covers g4. From h4 it could capture on g3.",
    ],
  ],
  // Mieses Opening
  "2482c3b3e52d413e": [
    [
      "¿Qué casilla central atacan tanto el peón de c5 como el caballo de c6?",
      "d4",
      "e4",
      "d5",
      "El peón llega en diagonal a d4 y el caballo lo hace desde c6 en un salto.",
    ],
    [
      "Which central square do the c5 pawn and c6 knight both attack?",
      "d4",
      "e4",
      "d5",
      "The pawn reaches d4 diagonally and the knight reaches it in one jump from c6.",
    ],
  ],
  // Polish Opening
  "98173fe71c1549ea": [
    [
      "¿Qué pieza tuya corta la diagonal del alfil de g7 hacia el centro?",
      "Cf6",
      "d6",
      "Tf8",
      "Tu caballo se interpone entre g7 y d4. Al moverse podría destapar un ataque sobre el centro.",
    ],
    [
      "Which of your pieces blocks the g7 bishop’s diagonal toward the center?",
      "Nf6",
      "d6",
      "Rf8",
      "Your knight stands between g7 and d4. Moving it could uncover an attack on the center.",
    ],
  ],
  // Polish Opening, with d5
  "906281d23b5835a4": [
    [
      "¿Qué peón protege directamente tu caballo desde f6?",
      "d5",
      "g7",
      "b7",
      "El caballo defiende d5 con un salto. En la diagonal hacia g7 actúa como barrera.",
    ],
    [
      "Which pawn does your knight directly protect from f6?",
      "d5",
      "g7",
      "b7",
      "The knight guards d5 with a jump. On the diagonal toward g7 it acts as a shield.",
    ],
  ],
  // Sodium Attack
  "7d0d5f543e8d474d": [
    [
      "¿A qué casilla apunta el caballo blanco desde c4 y refuerza el tuyo desde c6?",
      "e5",
      "e4",
      "d5",
      "Los dos caballos alcanzan e5. Tu desarrollo evita que el peón quede sin defensa.",
    ],
    [
      "Which square does the c4 knight attack and your c6 knight defend?",
      "e5",
      "e4",
      "d5",
      "Both knights reach e5. Developing yours keeps the pawn defended.",
    ],
  ],
  // Valencia Opening
  "2f89635472b8fc8b": [
    [
      "¿Qué avance blanco respaldan el caballo de d2 y el peón de d3?",
      "e4",
      "d4",
      "e3",
      "En e4 el peón blanco podría bloquear al tuyo con dos defensores.",
    ],
    [
      "Which white push do the d2 knight and d3 pawn support together?",
      "e4",
      "d4",
      "e3",
      "On e4 White’s pawn could block yours with two defenders.",
    ],
  ],
  // Van Geet Opening
  eb501879455d7a5e: [
    [
      "Tras d4, ¿desde dónde atacan dos piezas blancas a tu peón de e5?",
      "d4 + f3",
      "c3 + d4",
      "c3 + f3",
      "El peón de d4 y el caballo de f3 atacan e5. El caballo de c3 apunta a d5.",
    ],
    [
      "After d4, which two squares hold white attackers of e5?",
      "d4 + f3",
      "c3 + d4",
      "c3 + f3",
      "The d4 pawn and f3 knight attack e5. The c3 knight eyes d5.",
    ],
  ],
  // Van't Kruijs Opening
  d89d26a02b548768: [
    [
      "¿Qué peón blanco amenaza al tuyo tras exf4?",
      "e3",
      "g2",
      "d2",
      "Desde e3 el peón ya puede capturar en f4, aunque en esta línea las blancas prefieren desarrollar el caballo.",
    ],
    [
      "Which white pawn attacks yours after exf4?",
      "e3",
      "g2",
      "d2",
      "The e3 pawn can already take on f4, although White chooses to develop a knight in this line.",
    ],
  ],
  // Ware Opening
  "2fa687eaec88e4da": [
    [
      "¿Qué avance central tuyo puede apoyar el caballo desde d7?",
      "e5",
      "d4",
      "e6",
      "El caballo controla e5. Al elegir d7 también dejas libre la casilla c6 para el peón c.",
    ],
    [
      "Which central push can your knight support from d7?",
      "e5",
      "d4",
      "e6",
      "The knight controls e5. Choosing d7 also keeps c6 available for the c-pawn.",
    ],
  ],
  // Nimzo-Larsen Attack
  "314019262cbec7db": [
    [
      "¿Qué pieza blanca obliga a vigilar e5 tras b3?",
      "Ab2",
      "Cg1",
      "Dd1",
      "El alfil apunta a e5 por c3 y d4. Tu caballo de c6 puede recapturar allí.",
    ],
    [
      "Which white piece puts pressure on e5 after b3?",
      "Bb2",
      "Ng1",
      "Qd1",
      "The bishop eyes e5 via c3 and d4. Your c6 knight can recapture there.",
    ],
  ],
  // Bird Opening
  "5db169561d0ca6ca": [
    [
      "¿Qué dos casillas centrales disputan tus peones de d5 y c5 a las blancas?",
      "e4 + d4",
      "e5 + d4",
      "e4 + e5",
      "El peón de d5 apunta a e4. El de c5 dificulta que las blancas afiancen d4.",
    ],
    [
      "Which two central squares do your pawns on d5 and c5 contest?",
      "e4 + d4",
      "e5 + d4",
      "e4 + e5",
      "The d5 pawn covers e4. The c5 pawn makes it harder for White to establish a pawn on d4.",
    ],
  ],
  // Colle System
  dbf1a35bcf823277: [
    [
      "¿Qué casilla debe quedar libre para que tu dama llegue de d8 a a5?",
      "c7",
      "c6",
      "b7",
      "La dama pasa por c7 y b6. Desde a5 da jaque por b4, c3 y d2.",
    ],
    [
      "Which square must be clear for your queen to travel from d8 to a5?",
      "c7",
      "c6",
      "b7",
      "The queen crosses c7 and b6. From a5 it checks along b4, c3 and d2.",
    ],
  ],
  // Modern Defense
  bbda5c57951ab37e: [
    [
      "¿Qué peón central blanco queda en la diagonal de tu alfil?",
      "d4",
      "e4",
      "c2",
      "El alfil mira por f6 y e5 hacia d4. En d6 tu peón queda fuera de esa diagonal.",
    ],
    [
      "Which white central pawn lies on your bishop’s diagonal?",
      "d4",
      "e4",
      "c2",
      "The bishop looks through f6 and e5 toward d4. On d6 your pawn stays off that diagonal.",
    ],
  ],
  // Zukertort Defense
  "0e90518c4b09b8bf": [
    [
      "¿Qué casilla de desarrollo habitual queda libre al sacar el caballo por h6?",
      "f6",
      "e5",
      "g6",
      "Desde g7 el alfil podrá mirar por f6 hasta el peón blanco de d4.",
    ],
    [
      "Which usual development square stays free when you bring the knight to h6?",
      "f6",
      "e5",
      "g6",
      "From g7 the bishop will be able to look through f6 to White’s d4 pawn.",
    ],
  ],
  // Zukertort Opening
  ef0da384729b1387: [
    [
      "¿Desde dónde atacas d4 dos veces?",
      "c5 + c6",
      "d5 + f6",
      "c5 + d5",
      "Tu peón de d5 bloquea d4 sin atacarla. El caballo de c6 sí llega a d4.",
    ],
    [
      "Which two squares do you attack d4 from?",
      "c5 + c6",
      "d5 + f6",
      "c5 + d5",
      "Your d5 pawn blocks d4 without attacking it. The c6 knight can reach d4.",
    ],
  ],
  // King's Indian Attack
  "2fa2ffba44709929": [
    [
      "¿Qué peón central protegen tanto el caballo de f6 como el peón de e6?",
      "d5",
      "e5",
      "d4",
      "Ambos podrían recapturar en d5 si se abre la diagonal del alfil de g2.",
    ],
    [
      "Which central pawn do the f6 knight and the e6 pawn both guard?",
      "d5",
      "e5",
      "d4",
      "Both could recapture on d5 if the g2 bishop’s diagonal opens.",
    ],
  ],
  // King's Indian Attack, with Bf5
  "3d816cfdf9058fbb": [
    [
      "¿Qué casilla del recorrido c8–f5 ocupará después un peón tuyo?",
      "e6",
      "c6",
      "f6",
      "El alfil cruza d7 y e6. Invertir el orden lo dejaría detrás de tus peones.",
    ],
    [
      "Which square on the c8–f5 path will your pawn occupy later?",
      "e6",
      "c6",
      "f6",
      "The bishop crosses d7 and e6. Reversing the order would leave it behind your pawns.",
    ],
  ],
  // King's Indian Attack, with e6
  "42ade1e3d7ce3970": [
    [
      "¿Qué alfil gana una salida inmediata con e6?",
      "Af8",
      "Ac8",
      "Ag2",
      "El peón deja libre e7 para el alfil de f8, pero ocupa una salida del alfil de c8.",
    ],
    [
      "Which bishop gains an immediate way out after e6?",
      "Bf8",
      "Bc8",
      "Bg2",
      "The pawn frees e7 for the f8 bishop but blocks a route for the c8 bishop.",
    ],
  ],
  // Réti Opening
  "4beb1b03fdf05f4d": [
    [
      "¿Qué dos peones tuyos pueden recapturar en d5?",
      "c6 + e6",
      "b7 + c6",
      "e6 + f7",
      "Si las blancas cambian en d5, puedes elegir qué columna abrir con la recaptura.",
    ],
    [
      "Which two of your pawns can recapture on d5?",
      "c6 + e6",
      "b7 + c6",
      "e6 + f7",
      "If White trades on d5, you can choose which file to open by recapturing.",
    ],
  ],
  // English Opening
  f9704c8e099248dc: [
    [
      "¿Por qué conviene llevar el alfil de f8 a c5 antes de avanzar el peón d?",
      "Para cruzar d6",
      "Para cubrir e5",
      "Para atacar c4",
      "El alfil pasa por e7 y d6. Un peón instalado antes en d6 cerraría la ruta.",
    ],
    [
      "Why bring the f8 bishop to c5 before pushing the d-pawn?",
      "To cross d6",
      "To guard e5",
      "To attack c4",
      "The bishop crosses e7 and d6. An earlier pawn on d6 would block that route.",
    ],
  ],
  // English Orangutan
  "766b321653c7378d": [
    [
      "¿Qué casilla central controla tu caballo que el peón de b4 no disputa?",
      "e4",
      "d4",
      "e5",
      "El caballo de f6 ataca e4 y d5. El peón de b4 solo apunta a a5 y c5.",
    ],
    [
      "Which central square does your knight control that the b4 pawn does not contest?",
      "e4",
      "d4",
      "e5",
      "The f6 knight attacks e4 and d5. The b4 pawn only covers a5 and c5.",
    ],
  ],
  // Australian Defense
  "06e728a3a9f101cd": [
    [
      "¿Qué casilla vigila tu caballo desde a6 para un posible avance del peón c?",
      "c5",
      "c6",
      "c4",
      "El caballo puede saltar a c5 o c7. No alcanza d4 desde el borde.",
    ],
    [
      "Which c-pawn push does your knight on a6 support?",
      "c5",
      "c6",
      "c4",
      "The knight can jump to c5 or c7. It cannot reach d4 from the rim.",
    ],
  ],
  // Benoni Defense
  dafd7e58a9e9dbd4: [
    [
      "¿En qué columna central te quedas sin peón después de exd5 y cxd5?",
      "e",
      "d",
      "c",
      "Tu peón e desaparece y el blanco sigue en e4. La columna e queda semiabierta para ti.",
    ],
    [
      "Which central file loses your pawn after exd5 and cxd5?",
      "e",
      "d",
      "c",
      "Your e-pawn is gone while White’s remains on e4. The e-file is half-open for you.",
    ],
  ],
  // Borg Defense
  "38ef4494648eb4b1": [
    [
      "¿Qué peón blanco ataca el alfil al llegar a g7?",
      "d4",
      "e4",
      "c2",
      "La diagonal hacia d4 está despejada. El peón de g5 queda en la misma columna que el alfil, fuera de su alcance.",
    ],
    [
      "Which white pawn does your bishop attack on reaching g7?",
      "d4",
      "e4",
      "c2",
      "The diagonal to d4 is clear. The g5 pawn is on the same file as the bishop, beyond its reach.",
    ],
  ],
  // English Defense
  fa72f3deb7e6e580: [
    [
      "¿A qué peón deja de apuntar tu alfil de b7 al sacar el caballo a c6?",
      "e4",
      "d4",
      "c4",
      "El caballo de c6 ataca d4, pero al llegar también interrumpe la diagonal de tu alfil hacia e4.",
    ],
    [
      "Which pawn does your b7 bishop stop attacking when you develop your knight to c6?",
      "e4",
      "d4",
      "c4",
      "The c6 knight attacks d4, but its arrival also interrupts your bishop’s diagonal toward e4.",
    ],
  ],
  // Englund Gambit
  "58215571b07efd7f": [
    [
      "¿A qué casilla apuntan tanto tu dama de e7 como tu caballo de c6?",
      "e5",
      "d4",
      "f3",
      "En e5 está el peón que llegó desde d4. La dama lo ataca por la columna y el caballo en un salto.",
    ],
    [
      "Which square do both your e7 queen and c6 knight attack?",
      "e5",
      "d4",
      "f3",
      "The pawn from d4 is now on e5. The queen attacks it down the file and the knight by a jump.",
    ],
  ],
  // Englund Gambit Declined
  ca5a3db10f421a67: [
    [
      "¿Dónde convergen las diagonales de tu alfil de c5 y tu dama de h4?",
      "f2",
      "e4",
      "g2",
      "El alfil apunta por d4 y e3 a f2. La dama apunta a la misma casilla por g3.",
    ],
    [
      "Where do the diagonals of your c5 bishop and h4 queen meet?",
      "f2",
      "e4",
      "g2",
      "The bishop reaches f2 via d4 and e3. The queen eyes the same square through g3.",
    ],
  ],
  // Horwitz Defense
  "089aadfb62933091": [
    [
      "¿Qué peón blanco atacas al pasar de e6 a e5?",
      "d4",
      "c4",
      "f2",
      "Desde e6 controlabas d5. Ahora tu peón presiona d4, pero aún no has desarrollado piezas.",
    ],
    [
      "Which white pawn do you attack by moving from e6 to e5?",
      "d4",
      "c4",
      "f2",
      "From e6 you covered d5. Now your pawn pressures d4 but you still have no pieces developed.",
    ],
  ],
  // Kangaroo Defense
  c5263379bb0ab402: [
    [
      "¿Dónde queda clavado el caballo blanco que tapa el jaque?",
      "c3",
      "d2",
      "b1",
      "El peón de d2 ya avanzó. Si el caballo deja c3, el alfil vuelve a dar jaque en e1.",
    ],
    [
      "Where is the white knight pinned after blocking the check?",
      "c3",
      "d2",
      "b1",
      "The d2 pawn has already moved. If the knight leaves c3, the bishop checks the king on e1 again.",
    ],
  ],
  // Mikenas Defense
  "01b7f40a87fe1bde": [
    [
      "¿Qué peón blanco ataca tu caballo desde e7?",
      "d5",
      "c4",
      "e2",
      "Desde e7 el caballo vuelve a mirar al peón que lo expulsó de c6. El peón blanco de c4 lo defiende.",
    ],
    [
      "Which white pawn does your knight attack from e7?",
      "d5",
      "c4",
      "e2",
      "From e7 the knight again targets the pawn that drove it from c6. White’s c4 pawn guards it.",
    ],
  ],
  // Montevideo Defense
  "4d3d2cf4c534b3e4": [
    [
      "¿Qué avance blanco obliga a reconsiderar la posición del caballo de c6?",
      "d5",
      "c4",
      "e4",
      "El peón que llega a d5 ataca c6 y e6. Al volver a b8 pierdes el desarrollo conseguido.",
    ],
    [
      "Which white push forces you to reconsider the knight’s post on c6?",
      "d5",
      "c4",
      "e4",
      "A pawn on d5 attacks c6 and e6. Returning to b8 gives up the development you gained.",
    ],
  ],
  // Polish Defense
  "6a693efa5e3c7287": [
    [
      "¿Qué avance blanco deja libre el camino del alfil que toma en b5?",
      "e4",
      "d4",
      "c4",
      "Al avanzar el peón de e2, el alfil de f1 puede cruzar e2, d3 y c4 para llegar a b5.",
    ],
    [
      "Which white push clears the way for the bishop that takes on b5?",
      "e4",
      "d4",
      "c4",
      "Once the e2 pawn advances, the f1 bishop can cross e2, d3 and c4 to reach b5.",
    ],
  ],
  // Pterodactyl Defense
  "99defb3ed9a672d5": [
    [
      "¿Qué pieza blanca queda clavada cuando tu dama llega a a5?",
      "Cc3",
      "Cf3",
      "Ae2",
      "La línea a5–b4–c3–d2–e1 termina en el rey. El caballo no puede apartarse de ella.",
    ],
    [
      "Which white piece is pinned when your queen reaches a5?",
      "Nc3",
      "Nf3",
      "Be2",
      "The a5–b4–c3–d2–e1 line ends at the king. The knight cannot step off it.",
    ],
  ],
  // Queen's Pawn Game
  "0c901d0b1db858d0": [
    [
      "¿Qué posible avance central blanco frenan tu caballo de f6 y tu peón de d5?",
      "e4",
      "c4",
      "e5",
      "Ambos atacan e4, la casilla a la que apunta el alfil blanco desde d3.",
    ],
    [
      "Which potential white pawn push do your f6 knight and d5 pawn discourage?",
      "e4",
      "c4",
      "e5",
      "Both attack e4, the square White’s bishop eyes from d3.",
    ],
  ],
  // Slav Indian
  "672a1a3d7f6aa4a7": [
    [
      "Si las blancas juegan cxb5, ¿qué peón tuyo puede recuperar en b5?",
      "c6",
      "a7",
      "d7",
      "El peón de c6 ya protege b5. El peón de a7 todavía solo alcanza b6 al capturar.",
    ],
    [
      "If White plays cxb5, which of your pawns can recapture on b5?",
      "c6",
      "a7",
      "d7",
      "The c6 pawn already guards b5. Your a7 pawn can still only capture on b6.",
    ],
  ],
  // Zaire Defense
  a47e9c95fae9c973: [
    [
      "¿Qué pareja de avances expulsa a tus caballos de c6 y f6?",
      "d5 + e5",
      "d4 + e4",
      "c4 + f4",
      "El peón de d5 ataca c6 y el de e5 ataca f6. Volver a las casillas iniciales cede todo ese espacio.",
    ],
    [
      "Which pair of pushes drives your knights from c6 and f6?",
      "d5 + e5",
      "d4 + e4",
      "c4 + f4",
      "The d5 pawn attacks c6 and the e5 pawn attacks f6. Returning to the starting squares concedes all that space.",
    ],
  ],
  // Old Indian Defense
  b23364d4d8d2eaf1: [
    [
      "¿Desde dónde sostienes e5 con un peón y un caballo?",
      "d6 + d7",
      "d6 + f6",
      "c7 + f6",
      "El peón de d6 protege e5 en diagonal y el caballo de d7 puede recapturar allí.",
    ],
    [
      "Where do a pawn and knight support e5 from?",
      "d6 + d7",
      "d6 + f6",
      "c7 + f6",
      "The d6 pawn guards e5 diagonally and the d7 knight can recapture there.",
    ],
  ],
  // Rat Defense
  b689b2b4ef999e1c: [
    [
      "¿Qué peón blanco presionan juntos tu caballo de c6 y tu peón de d6?",
      "e5",
      "c4",
      "e2",
      "El peón de d4 acaba de llegar a e5. Al desarrollar tu caballo añades otro atacante.",
    ],
    [
      "Which white pawn do your c6 knight and d6 pawn both attack?",
      "e5",
      "c4",
      "e2",
      "White’s d4 pawn has just reached e5. Developing your knight adds a second attacker.",
    ],
  ],
  // Robatsch Defense
  "2f1019e10dbb49d9": [
    [
      "¿Qué pieza queda detrás del caballo de f3 en la diagonal de tu alfil de g4?",
      "Dd1",
      "Re1",
      "Af1",
      "El peón de e2 ya avanzó a e4. Mover el caballo puede exponer la dama en d1.",
    ],
    [
      "Which piece lies behind the f3 knight on your g4 bishop’s diagonal?",
      "Qd1",
      "Ke1",
      "Bf1",
      "The e2 pawn has moved to e4. Moving the knight may expose the queen on d1.",
    ],
  ],
  // Wade Defense
  ab10ac641e56d1f2: [
    [
      "¿Qué peón blanco impide que el caballo de f3 esté clavado contra la dama?",
      "e2",
      "d4",
      "g2",
      "Incluso si el caballo se aparta, tu alfil de g4 encuentra el peón de e2 antes de llegar a d1.",
    ],
    [
      "Which white pawn keeps the f3 knight from being pinned to the queen?",
      "e2",
      "d4",
      "g2",
      "Even if the knight moves, your g4 bishop meets the e2 pawn before reaching d1.",
    ],
  ],
  // Indian Defense
  "4f75149f9d45fc68": [
    [
      "¿Qué avance puede sostener tu peón de e6 junto con el caballo de f6?",
      "d5",
      "c5",
      "e5",
      "Ambos cubren d5, la casilla que el peón blanco de c4 ya ataca.",
    ],
    [
      "Which push can your e6 pawn and f6 knight both support?",
      "d5",
      "c5",
      "e5",
      "Both cover d5, a square already attacked by White’s c4 pawn.",
    ],
  ],
  // Amazon Attack
  "84f68f675b46e0eb": [
    [
      "¿Qué casilla disputan tu caballo de f6 y tu peón de d5 frente a la dama de d3 y el caballo de c3?",
      "e4",
      "c4",
      "e5",
      "La dama blanca llega a e4 en diagonal desde d3. El caballo de c3 la apoya frente a tus dos defensores.",
    ],
    [
      "Which square do your f6 knight and d5 pawn contest against the d3 queen and c3 knight?",
      "e4",
      "c4",
      "e5",
      "White’s queen reaches e4 diagonally from d3. The c3 knight joins it against your two defenders.",
    ],
  ],
  // Basque Opening
  df0e21f50402dc18: [
    [
      "Si el alfil blanco sale por b2, ¿qué peón blanco tapa su diagonal hacia f6?",
      "d4",
      "b3",
      "e2",
      "La diagonal pasa por c3, d4 y e5 antes de llegar a tu caballo. Vigila los cambios en d4.",
    ],
    [
      "If White’s bishop develops on b2, which white pawn blocks its diagonal toward f6?",
      "d4",
      "b3",
      "e2",
      "The diagonal passes through c3, d4 and e5 before reaching your knight. Watch for exchanges on d4.",
    ],
  ],
  // Canard Opening
  "933d44da7c78734a": [
    [
      "¿Qué casilla protegen a la vez los peones blancos de d4 y f4?",
      "e5",
      "e4",
      "d5",
      "Los dos peones apuntan a e5. Tu caballo de f6 controla e4, pero no e5.",
    ],
    [
      "Which square do White’s d4 and f4 pawns both guard?",
      "e5",
      "e4",
      "d5",
      "Both pawns point to e5. Your f6 knight covers e4 but not e5.",
    ],
  ],
  // Paleface Attack
  "33cfc71e8d5003d0": [
    [
      "¿Qué avance central prepara el peón blanco de f3 frente a tu caballo?",
      "e4",
      "d5",
      "e5",
      "Si capturas en e4 con el caballo, el peón de f3 podrá recapturar allí.",
    ],
    [
      "Which central push does White’s f3 pawn prepare against your knight?",
      "e4",
      "d5",
      "e5",
      "If your knight captures on e4, the f3 pawn will be able to recapture.",
    ],
  ],
  // Trompowsky Attack
  "4f03230379b115c8": [
    [
      "¿Qué pieza tuya puede recuperar en f6 gracias a e6?",
      "Dd8",
      "Af8",
      "Cb8",
      "Queda libre e7, la casilla que une d8 con f6 en diagonal.",
    ],
    [
      "Which of your pieces gains the option of recapturing on f6 after e6?",
      "Qd8",
      "Bf8",
      "Nb8",
      "The move clears e7, the square linking d8 and f6 diagonally.",
    ],
  ],
  // Döry Defense
  "2e5ffa6677d27846": [
    [
      "¿Qué peón blanco ataca tu caballo desde e4?",
      "f2",
      "d4",
      "e2",
      "Desde e4 el caballo alcanza f2, pero todavía no cuenta con apoyo allí.",
    ],
    [
      "Which white pawn does your knight attack from e4?",
      "f2",
      "d4",
      "e2",
      "From e4 the knight reaches f2 but still has no support there.",
    ],
  ],
  // Torre Attack
  "5ab7eb4faa3268a0": [
    [
      "¿Qué pieza tuya puede quedar expuesta si el caballo se aparta de f6?",
      "Dd8",
      "Re8",
      "Af8",
      "El alfil de g5 mira a d8 por f6 y e7. Es una clavada contra la dama, no contra el rey.",
    ],
    [
      "Which piece of yours could be exposed if your knight leaves f6?",
      "Qd8",
      "Ke8",
      "Bf8",
      "The g5 bishop eyes d8 via f6 and e7. The knight is pinned to the queen rather than the king.",
    ],
  ],
  // Yusupov-Rubinstein System
  a2a445e7408b64fa: [
    [
      "¿Qué diagonal del alfil blanco bloquea el avance e3?",
      "c1–f4",
      "f1–b5",
      "c1–a3",
      "Desde c1 la diagonal pasa por d2 y e3. Tu peón de e6 también limita al alfil de c8.",
    ],
    [
      "Which white bishop diagonal does e3 block?",
      "c1–f4",
      "f1–b5",
      "c1–a3",
      "From c1 the diagonal runs through d2 and e3. Your e6 pawn similarly restricts the c8 bishop.",
    ],
  ],
  // Marienbad System
  "0fefb8d236883a93": [
    [
      "¿Por qué abandonar f3 con el caballo podría permitir un cambio de alfiles?",
      "Destapa la diagonal b7–g2",
      "Bloquea la columna d",
      "Ataca c5",
      "La dama recupera en d4 y el caballo sigue en f3, entre los dos alfiles.",
    ],
    [
      "Why might moving the knight from f3 allow a bishop trade?",
      "It opens the b7–g2 diagonal",
      "It blocks the d-file",
      "It attacks c5",
      "The queen recaptures on d4 and the knight remains on f3, between the two bishops.",
    ],
  ],
  // Pseudo Queen's Indian Defense
  c2e18b10aaddd6c4: [
    [
      "¿Qué casilla central controlan tu alfil de b7 y tu caballo de f6?",
      "e4",
      "d4",
      "e5",
      "El alfil apunta a e4 por c6 y d5. El caballo la alcanza desde f6.",
    ],
    [
      "Which central square do your b7 bishop and f6 knight both cover?",
      "e4",
      "d4",
      "e5",
      "The bishop reaches e4 through c6 and d5. The knight covers it from f6.",
    ],
  ],
  // East Indian Defense
  "2b7d5d45a5e365fa": [
    [
      "¿Qué casilla despeja g6 para el desarrollo de tu alfil?",
      "g7",
      "f6",
      "h6",
      "El peón deja g7 libre para el alfil de f8. Tu caballo en f6 aún corta la diagonal hacia d4.",
    ],
    [
      "Which square does g6 clear for your bishop to develop?",
      "g7",
      "f6",
      "h6",
      "The pawn clears g7 for the f8 bishop. Your f6 knight still blocks the diagonal toward d4.",
    ],
  ],
  // London System
  c10facbb8c987e48: [
    [
      "¿Qué consigues al jugar c5 frente al Londres?",
      "Atacar el peón blanco de d4",
      "Expulsar al alfil de f4",
      "Proteger tu peón de d5",
      "El peón de c5 y el caballo de c6 presionan d4. Las blancas responden sosteniendo ese peón con e3 y c3.",
    ],
    [
      "What does c5 achieve against the London?",
      "Attack White’s pawn on d4",
      "Drive the bishop from f4",
      "Guard your d5 pawn",
      "The c5 pawn and c6 knight pressure d4. White responds by supporting that pawn with e3 and c3.",
    ],
  ],
  // Mexican Defense
  "672ef417bf21967a": [
    [
      "¿Qué avance blanco ataca al caballo que acaba de llegar a e5?",
      "f4",
      "e4",
      "b4",
      "El peón de f4 apunta a e5. Las blancas ganan otro tiempo al atacar al caballo.",
    ],
    [
      "Which white push attacks the knight that has just landed on e5?",
      "f4",
      "e4",
      "b4",
      "The f4 pawn eyes e5. White gains another tempo by attacking the knight.",
    ],
  ],
  // Queen's Indian Accelerated
  bf3a97b36ab2d484: [
    [
      "Si desarrollas el alfil por b7, ¿qué casilla central podrá controlar junto a tu caballo?",
      "e4",
      "d4",
      "e5",
      "Con c6 y d5 libres, el alfil llegará a e4 por la diagonal y el caballo desde f6.",
    ],
    [
      "Once your bishop develops to b7, which central square can it cover alongside your knight?",
      "e4",
      "d4",
      "e5",
      "With c6 and d5 clear, the bishop can reach e4 diagonally and the knight from f6.",
    ],
  ],
  // Grünfeld Defense
  "476c337de7dcf0bb": [
    [
      "¿Por qué jugar c5 cuando tu alfil ya está en g7?",
      "Sumar presión sobre d4",
      "Defender el peón de b7",
      "Atacar el caballo de f3",
      "El caballo que bloqueaba f6 ya se cambió. El alfil puede atacar d4 por f6 y e5 mientras el peón lo hace desde c5.",
    ],
    [
      "Why play c5 with your bishop already on g7?",
      "Add pressure on d4",
      "Defend the b7 pawn",
      "Attack the f3 knight",
      "The knight that blocked f6 has been traded. Your bishop attacks d4 through f6 and e5 while the pawn attacks it from c5.",
    ],
  ],
  // Vulture Defense
  e6c66f22a9b25a8e: [
    [
      "¿Qué dos salidas del caballo blanco de b1 ataca tu caballo de e4?",
      "c3 + d2",
      "c3 + a3",
      "a3 + d2",
      "El caballo de e4 llega tanto a c3 como a d2. Si el rival lo desafía allí, valora si te interesa el cambio.",
    ],
    [
      "Which two development squares for White’s b1 knight does your knight on e4 attack?",
      "c3 + d2",
      "c3 + a3",
      "a3 + d2",
      "The e4 knight reaches both c3 and d2. If White challenges it there, consider whether the exchange suits you.",
    ],
  ],
  // Benko Gambit
  e0e2a4fa8e9c2dcb: [
    [
      "¿Qué peón blanco pierde un defensor cuando las blancas aceptan en b5?",
      "d5",
      "b2",
      "e2",
      "En c4 el peón blanco apoyaba d5. Desde b5 ahora apunta a a6 y c6.",
    ],
    [
      "Which white pawn loses a defender when White accepts on b5?",
      "d5",
      "b2",
      "e2",
      "On c4 the white pawn guarded d5. From b5 it now eyes a6 and c6.",
    ],
  ],
  // Benko Gambit Accepted
  "91094b22fd1d66ab": [
    [
      "¿En qué columnas te quedas sin peones tras recuperar en a6?",
      "a + b",
      "b + c",
      "a + c",
      "Tus peones a y b han desaparecido, pero los blancos siguen en a2 y b2. Las dos columnas semiabiertas pueden servir a tus torres.",
    ],
    [
      "Which files lose your pawns after you recapture on a6?",
      "a + b",
      "b + c",
      "a + c",
      "Your a- and b-pawns are gone, but White still has a2 and b2. The two half-open files can serve your rooks.",
    ],
  ],
  // Benko Gambit Declined
  "59a6303c17e4c128": [
    [
      "Tras la salida del caballo blanco a f3, ¿qué peón rival permanece bajo ataque desde b5?",
      "c4",
      "d5",
      "b2",
      "Ningún peón se ha cambiado. Los de c4 y b5 todavía se atacan mutuamente.",
    ],
    [
      "Which white pawn still attacks your b5 pawn after the knight develops to f3?",
      "c4",
      "d5",
      "b2",
      "No pawns have been traded. The c4 and b5 pawns still attack each other.",
    ],
  ],
  // Dutch Defense
  "2c053f39327fe754": [
    [
      "¿Qué casilla central no puede defender un peón negro en este muro?",
      "e5",
      "e4",
      "d5",
      "Los peones de d5 y f5 ya han pasado de largo y controlan e4. Ninguno puede retroceder para vigilar e5.",
    ],
    [
      "Which central square can no black pawn defend in this wall?",
      "e5",
      "e4",
      "d5",
      "The d5 and f5 pawns have advanced beyond that point and cover e4. Neither can move back to guard e5.",
    ],
  ],
};
