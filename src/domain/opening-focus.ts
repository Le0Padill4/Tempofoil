import type { Lang } from "./courses";
import { planFor } from "./understanding";

// Original prompts for comparing the defining decision of a *family* with the
// position on the board. They describe study themes, not the legal moves here.
const focus: Record<string, [string, string]> = {
  "Amar Opening": [
    "Al salir por h3 el caballo deja paso al peón f. ¿Cuánto tarda en volver al centro si el alfil de c8 se activa?",
    "On h3 the knight frees the f-pawn. How long does it take to rejoin the center if the c8 bishop comes out?",
  ],
  "Amsterdam Attack": [
    "Si el caballo de c3 tapa al alfil de b2, busca cuándo puede saltar con una amenaza y abrir la diagonal hacia e5.",
    "If the c3 knight blocks the bishop on b2, look for a jump with a threat that also opens the diagonal to e5.",
  ],
  "Anderssen's Opening": [
    "El avance a3 reserva b4. Si las negras ocupan el centro, compara el efecto de atacar c5 con el de disputar d5 enseguida.",
    "The a3 push reserves b4. If Black takes the center, compare challenging c5 with contesting d5 straight away.",
  ],
  "Barnes Opening": [
    "Al mover el peón f se abre la diagonal h4–e1. Antes de buscar más espacio, cuenta las piezas que pueden cortar un jaque por ahí.",
    "Moving the f-pawn opens the h4–e1 diagonal. Before taking more space, count the pieces that could block a check there.",
  ],
  "Clemenz Opening": [
    "Quitar g4 a un alfil cuesta un tiempo. ¿Hay una pieza blanca que necesite esa protección mientras las negras ocupan el centro?",
    "Denying g4 to a bishop costs a tempo. Does a white piece need that protection while Black takes the center?",
  ],
  "Creepy Crawly Formation": [
    "Los peones de los extremos no frenan la pareja negra de d5 y e5. Elige cuál atacar primero y calcula qué alfil se activa al cambiar.",
    "Edge pawns cannot slow Black’s d5 and e5 pair. Decide which to attack first and which bishop a trade frees.",
  ],
  Formation: [
    "Cada peón en tercera fila limita una salida de las piezas blancas. Busca una ruptura que abra dos caminos a la vez.",
    "Each third-rank pawn limits a route for White’s pieces. Find a break that frees two paths at once.",
  ],
  "Global Opening": [
    "Con los dos peones laterales avanzados, compara cuánto tardan ambos bandos en enrocar si se abre la columna e.",
    "After both rook pawns advance, compare how quickly each side could castle if the e-file opens.",
  ],
  "Grob Opening": [
    "El avance g4 puede ceder un peón y dejar al rey sin abrigo. Si el alfil sale por g2, comprueba si la presión sobre b7 llega a tiempo.",
    "The g4 push risks a pawn and weakens the king’s cover. If the bishop goes to g2, check whether pressure on b7 arrives in time.",
  ],
  "Hungarian Opening": [
    "Tras preparar el alfil de g2, observa qué peón de las negras corta la diagonal. Un cambio central puede convertirlo en blanco de ataque.",
    "When preparing the bishop for g2, identify the black pawn blocking its diagonal. A central trade can make that pawn a target.",
  ],
  "Kádas Opening": [
    "El peón h puede abrir paso a la torre. Antes de insistir por el flanco, calcula si un golpe central dejaría al rey blanco en peligro.",
    "The h-pawn can clear a route for the rook. Before pushing again, check if a central strike would expose White’s king.",
  ],
  "Lasker Simul Special": [
    "Si el peón negro llega a h4, compara capturarlo con dejar que tome en g3. ¿Qué torre se activaría en cada caso?",
    "If Black’s pawn reaches h4, compare taking it with allowing a capture on g3. Which rook would be activated in each case?",
  ],
  "Mieses Opening": [
    "El peón d3 puede sostener e4, pero frena al alfil de f1. Decide por dónde desarrollar ese alfil antes de cerrar el centro.",
    "A pawn on d3 can support e4 but limits the f1 bishop. Decide where to develop that bishop before locking the center.",
  ],
  "Polish Opening": [
    "El peón b amenaza ganar espacio en c5. Si queda en el aire, pregunta qué puede conseguir el alfil de b2 a cambio.",
    "The b-pawn challenges c5. If that pawn hangs, what could the bishop on b2 get in return?",
  ],
  "Polish Opening, with d5": [
    "El avance negro a d5 abre la diagonal c8–h3. Compara la presión del alfil blanco de b2 con un ataque negro al peón b4.",
    "Black’s d5 push opens the c8–h3 diagonal. Compare pressure from White’s b2 bishop with an attack on b4.",
  ],
  "Saragossa Opening": [
    "Si el peón de c3 recupera en d4, el caballo de b1 recupera su salida natural. ¿Puede el rival retrasar ese cambio?",
    "If the pawn from c3 recaptures on d4, the b1 knight gets its natural square back. Can the opponent delay that trade?",
  ],
  "Sodium Attack": [
    "Compara el camino del caballo de a3 hacia c4 con el avance del propio peón c. ¿Cuál conviene usar primero para disputar d5?",
    "Compare the a3 knight’s path to c4 with pushing the c-pawn. Which should go first in the fight for d5?",
  ],
  "Valencia Opening": [
    "Desde d2 el caballo apoya e4, pero tapa al alfil de c1. Busca una segunda casilla para el caballo que también libere al alfil.",
    "From d2 the knight supports e4 but blocks the c1 bishop. Find a second post for the knight that frees the bishop.",
  ],
  "Van Geet Opening": [
    "El caballo en c3 disputa d5 y bloquea el peón c. Si las negras avanzan a d4, calcula si gana algo al saltar de nuevo.",
    "The knight on c3 contests d5 and blocks the c-pawn. If Black advances to d4, check what a second knight move achieves.",
  ],
  "Van't Kruijs Opening": [
    "El peón e3 deja salir al alfil de f1 y limita al de c1. Decide si la ruptura central o el desarrollo por b2 lo liberará antes.",
    "A pawn on e3 frees the f1 bishop and limits its partner on c1. Compare a central break with developing via b2.",
  ],
  "Ware Opening": [
    "El peón a4 disputa b5, lejos de la lucha por e4. Antes de subir la torre, cuenta cuántas veces podrían atacarla mientras se desarrollan.",
    "The pawn on a4 contests b5, far from e4. Before lifting the rook, count how often developing pieces could attack it.",
  ],
  "Nimzo-Larsen Attack": [
    "Desde b2 el alfil apunta a e5. Si las negras lo cierran con un peón defendido, busca cómo atacar el soporte de esa cadena.",
    "The b2 bishop aims at e5. If Black closes the diagonal with a defended pawn, look for a way to attack its support.",
  ],
  "Bird Opening": [
    "El peón f4 disputa e5 y deja libre f2. Antes de instalar un caballo en e5, revisa las diagonales que llegan al rey blanco.",
    "The f4 pawn contests e5 and vacates f2. Check the diagonals towards White’s king before posting a knight on e5.",
  ],
  "Colle System": [
    "Compara el ataque directo del alfil de d3 con preparar e4 para liberar también al de c1. ¿Qué ocurre si las negras cambian en d4?",
    "Compare a direct attack by the d3 bishop with preparing e4 to free the c1 bishop too. What if Black trades on d4?",
  ],
  "Modern Defense": [
    "Las negras dejan crecer el centro blanco. Si el alfil de g7 encuentra un muro, busca qué ruptura atacaría la base, no la punta.",
    "Black lets White build a center. If the g7 bishop hits a wall, look for a break against the base of the pawn chain.",
  ],
  "Zukertort Defense": [
    "El caballo en h6 deja libre la diagonal del alfil de g7. ¿A qué casilla central podría volver antes de que lo ataque el alfil de c1?",
    "The h6 knight leaves the g7 bishop’s diagonal free. How can it return to the center before the c1 bishop attacks it?",
  ],
  "Zukertort Opening": [
    "El caballo de f3 permite retrasar la elección de peones. Espera a ver si conviene atacar d5 con c4 o sostenerlo con un peón en e4.",
    "The knight on f3 lets White delay the pawn choice. Compare challenging d5 with c4 and controlling it with a pawn on e4.",
  ],
  "King's Indian Attack": [
    "Si las blancas cierran el centro con e5, comprueba qué refuerzos pueden llegar al rey negro antes de que se abra el flanco de dama.",
    "If White closes the center with e5, compare the time to reinforce a kingside attack with Black’s queenside counterplay.",
  ],
  "King's Indian Attack, with Bf5": [
    "Al salir a f5 el alfil negro sale de la cadena. Observa si el avance blanco a e4 puede atacarlo y ganar espacio a la vez.",
    "On f5 Black’s bishop is outside the pawn chain. Can White’s e4 push attack it and claim space at the same time?",
  ],
  "King's Indian Attack, with e6": [
    "El peón e6 sostiene d5 y limita al alfil de c8. Antes de empujar e5 con blancas, identifica qué peón negro podría minar ese centro.",
    "The e6 pawn supports d5 and limits the c8 bishop. Before White pushes e5, find Black’s pawn lever against that center.",
  ],
  "Réti Opening": [
    "Si el peón d5 avanza para evitar el cambio en c4, compara atacarlo desde el flanco con ocupar el espacio que deja detrás.",
    "If the d5 pawn advances to avoid a trade on c4, compare a flank attack on it with taking the space left behind.",
  ],
  "English Opening": [
    "El peón c4 quita d5 a las negras. Si estas forman un centro con e5, busca qué pieza blanca puede instalarse en d5 y quién la expulsaría.",
    "White’s c4 pawn controls d5. If Black builds a center with e5, which white piece could settle on d5 and what could drive it away?",
  ],
  "English Orangutan": [
    "Los peones b4 y c4 ganan espacio juntos. Antes de empujarlos de nuevo, comprueba quién puede defender b4 si se abre la diagonal de f8.",
    "The b4 and c4 pawns take space together. Who can guard b4 if the f8 diagonal opens?",
  ],
  "Australian Defense": [
    "Desde a6 el caballo puede mirar hacia b4 o c5. Si las blancas levantan un centro amplio, calcula el tiempo que tarda en cuestionarlo.",
    "From a6 the knight eyes b4 or c5. If White builds a broad center, count how long it takes to challenge it.",
  ],
  "Benoni Defense": [
    "Cuando el peón blanco llega a d5, compara su ventaja de espacio con la mayoría negra que puede surgir en el flanco de dama tras los cambios.",
    "When White’s pawn reaches d5, weigh the space it claims against a possible black queenside majority after exchanges.",
  ],
  "Borg Defense": [
    "El peón g5 puede costar material y seguridad. Si las blancas lo capturan, comprueba si la presión sobre d4 alcanza para compensar.",
    "The g5 pawn risks material and king safety. If White takes it, check whether pressure against d4 can compensate.",
  ],
  "English Defense": [
    "Al preparar el alfil de b7, las negras invitan a ocupar e4. ¿Puede un avance del peón f atacar ese centro sin dejar al rey expuesto?",
    "Preparing the bishop for b7 invites White to occupy e4. Could Black’s f-pawn undermine that center without exposing the king?",
  ],
  "Englund Gambit": [
    "Tras ofrecer e5, las negras dependen de amenazas rápidas. Frente a cada jaque de dama busca una defensa que también desarrolle una pieza.",
    "After offering e5, Black depends on quick threats. Against each queen check, seek a defense that develops a piece.",
  ],
  "Englund Gambit Declined": [
    "Si las blancas evitan la captura y avanzan d5, compara el espacio ganado con el tiempo que tienen las negras para atacar la cadena.",
    "If White avoids the capture and advances to d5, compare space gained with the time Black has to undermine the chain.",
  ],
  "Horwitz Defense": [
    "Con e6 las negras conservan la elección entre disputar d4 con el peón c y ocupar d5. La colocación de los peones blancos cambia esa decisión.",
    "With e6 Black keeps the choice between challenging d4 with the c-pawn and occupying d5. How does White’s pawn setup change it?",
  ],
  "Kangaroo Defense": [
    "Al responder al jaque desde b4, compara bloquear con una pieza y ofrecer el cambio de alfiles. ¿Cómo cambia el control de e4?",
    "Against the check from b4 compare blocking with a knight and offering a bishop trade. How does control of e4 change?",
  ],
  "Mikenas Defense": [
    "El caballo de c6 presiona d4. Si las blancas lo atacan con el avance de ese peón, busca una retirada que siga influyendo en el centro.",
    "The c6 knight pressures d4. If that pawn advances to attack it, look for a retreat that still influences the center.",
  ],
  "Montevideo Defense": [
    "Si el caballo vuelve a b8, las blancas tienen tiempo para reforzar d5. ¿Qué ruptura negra puede aprovechar el espacio que queda a sus espaldas?",
    "If the knight returns to b8, White has time to reinforce d5. Which black break could exploit the space behind that pawn?",
  ],
  "Polish Defense": [
    "El peón b5 dificulta c4 y prepara el alfil de b7. Si el centro se abre primero, comprueba quién puede sostener el peón del flanco.",
    "The b5 pawn discourages c4 and prepares the bishop for b7. If the center opens first, check who can guard the flank pawn.",
  ],
  "Pterodactyl Defense": [
    "Combina la presión del alfil de g7 con la del peón c5 sobre d4. ¿Qué cambia si las blancas avanzan antes del intercambio?",
    "Combine pressure from the g7 bishop and the c5 pawn against d4. What changes if White advances before the exchange?",
  ],
  "Queen's Pawn Game": [
    "El peón d4 sostiene e5 y libera al alfil de c1. Antes de encerrarlo con e3, decide si merece la pena sacarlo fuera de la cadena.",
    "The d4 pawn controls e5 and frees the c1 bishop. Before locking it in with e3, decide if it belongs outside the chain.",
  ],
  "Slav Indian": [
    "El peón c6 respalda d5 y ocupa la salida del caballo de b8. Compara el orden de desarrollo del alfil de c8 y de ese caballo.",
    "The c6 pawn supports d5 and occupies the b8 knight’s natural square. Compare developing that knight first with freeing the c8 bishop.",
  ],
  "Zaire Defense": [
    "Si ambos caballos negros vuelven a casa, las blancas ganan espacio. Mira si los peones avanzados se sostienen entre sí cuando llegue la ruptura.",
    "If both black knights retreat home, White gains space. Check whether the advanced pawns can support each other when the break arrives.",
  ],
  "Old Indian Defense": [
    "Cuando el alfil negro sale por e7, cuenta qué piezas pueden apoyar una ruptura en el flanco de rey sin dejar débil d6.",
    "When Black’s bishop develops to e7, count which pieces can support a kingside break without weakening d6.",
  ],
  "Rat Defense": [
    "Si las blancas empujan f4 y e4, estudia qué cambio central deja más accesible al rey que perdió el peón de f2 como escudo.",
    "If White pushes f4 and e4, which central trade would expose the king missing its shield on f2?",
  ],
  "Robatsch Defense": [
    "Si el alfil negro de g4 cambia al caballo de f3, comprueba si el alfil de g7 gana presión real sobre d4 o si la dama puede defenderlo.",
    "If Black trades the g4 bishop for the f3 knight, does the g7 bishop gain pressure on d4 or can the queen defend it?",
  ],
  "Wade Defense": [
    "El alfil de g4 incomoda al caballo de f3. Si las negras lo cambian, cuenta quién domina e5 y qué bando conserva ambos alfiles.",
    "The g4 bishop bothers the f3 knight. If Black trades it, count who controls e5 and who keeps the bishop pair.",
  ],
  "Indian Defense": [
    "Desde f6 el caballo negro dificulta e4. Compara respaldar ese avance con otro peón y hacerlo con una pieza que pueda quedar clavada.",
    "Black’s f6 knight contests e4. Compare supporting that push with a pawn and with a piece that could be pinned.",
  ],
  "Amazon Attack": [
    "La dama de d3 apoya e4, pero puede ser un blanco. Cuenta si un ataque a la dama permitiría al rival desarrollar una pieza gratis.",
    "The queen on d3 supports e4 but can become a target. Could an attack on her give Black a free developing move?",
  ],
  "Basque Opening": [
    "El alfil de b2 puede reforzar d4 y apuntar a e5 cuando se despeje la diagonal. ¿Qué cambio central le daría más alcance?",
    "A bishop on b2 can support d4 and aim at e5 when the diagonal clears. Which central trade gives it more reach?",
  ],
  "Canard Opening": [
    "Los peones d4 y f4 se reparten e5, pero dejan e4 sin ese apoyo. Compara los puestos avanzados disponibles para ambos caballos.",
    "The d4 and f4 pawns share e5 but leave e4 without their support. Compare possible knight outposts for both sides.",
  ],
  "London System": [
    "Sacar el alfil por f4 antes de e3 deja b2 sin su protección. Si la dama negra se acerca por b6, compara defender b2 con atacar el centro.",
    "Developing the bishop to f4 before e3 leaves b2 without its protection. If Black’s queen comes to b6, compare defending b2 with striking in the center.",
  ],
  "Paleface Attack": [
    "El peón f3 respalda e4 y ocupa la salida del caballo de g1. Antes de avanzar en el centro, elige otro camino para ese caballo.",
    "The f3 pawn supports e4 but blocks the g1 knight. Choose another path for the knight before pushing in the center.",
  ],
  "Trompowsky Attack": [
    "Al atacar el caballo de f6, las blancas ofrecen un alfil a cambio de dañar los peones. Comprueba quién se beneficia al abrir una columna.",
    "Attacking the f6 knight offers a bishop to damage Black’s pawns. Who benefits when a file opens?",
  ],
  "Döry Defense": [
    "Si el caballo negro se instala en e4 tan pronto, compara atacarlo con un peón y cambiarlo después de desarrollar una pieza.",
    "If Black posts a knight on e4 this early, compare chasing it with a pawn and trading it after developing a piece.",
  ],
  "Torre Attack": [
    "La presión desde g5 puede limitar al caballo de f6. Antes de cambiarlo, averigua si aún sostiene una casilla importante para el centro.",
    "Pressure from g5 can restrict the f6 knight. Before trading it, ask whether it still supports a key central square.",
  ],
  "Yusupov-Rubinstein System": [
    "Con el peón en e3, el alfil de c1 necesita un plan. Compara darle salida por b2 y preparar la ruptura e4.",
    "With a pawn on e3 the c1 bishop needs a plan. Compare freeing it via b2 and preparing the e4 break.",
  ],
  "Marienbad System": [
    "Si los dos alfiles apuntan por la misma diagonal, antes de mover el caballo de f3 comprueba quién puede capturar primero.",
    "If the two bishops face each other on a long diagonal, check who could capture first before moving the f3 knight.",
  ],
  "Pseudo Queen's Indian Defense": [
    "El alfil de b7 y el caballo de f6 pueden combinarse contra e4. Si las blancas lo evitan, identifica qué otro objetivo gana el alfil.",
    "The b7 bishop and f6 knight can combine against e4. If White avoids the push, find the bishop’s next target.",
  ],
  "East Indian Defense": [
    "El desarrollo negro por g7 invita a las blancas a elegir entre ganar espacio con peones y completar el enroque. Compara la presión sobre d4.",
    "Black’s setup with a bishop on g7 invites White to choose between taking space with pawns and castling. Compare pressure against d4.",
  ],
  "Mexican Defense": [
    "Si los dos caballos negros salen antes que los peones, calcula las retiradas disponibles cuando uno sea atacado por un peón central.",
    "If both black knights develop before the pawns, calculate their retreats when a central pawn attacks one.",
  ],
  "Queen's Indian Accelerated": [
    "Antes de que las blancas desarrollen el caballo de g1, el plan negro con b6 deja margen para ocupar e4. ¿Cómo entraría el alfil de b7?",
    "Before White develops the g1 knight, Black’s b6 setup allows a fight for e4. How would the b7 bishop join it?",
  ],
  "Grünfeld Defense": [
    "Tras el cambio en d5, cuenta los ataques sobre d4 si las blancas forman un centro de peones. ¿Qué pasa con el alfil de g7 al avanzar ese peón?",
    "After the trade on d5, count attacks on d4 if White builds a pawn center. What happens to the g7 bishop when the d-pawn advances?",
  ],
  "Vulture Defense": [
    "Desde e4 el caballo negro mira c3 y f2. Antes de perseguirlo con un peón, calcula si puede saltar con una amenaza.",
    "Black’s e4 knight eyes c3 and f2. Before driving it away with a pawn, check whether it can jump with a threat.",
  ],
  "Benko Gambit": [
    "Si se abre el flanco de dama, compara el valor del peón extra con el tiempo que necesitan las torres negras para llegar a las columnas a y b.",
    "If the queenside opens, weigh an extra pawn against the time Black’s rooks need to reach the a- and b-files.",
  ],
  "Benko Gambit Accepted": [
    "Al aceptar el segundo cambio en a6, busca cómo defender b2 sin atar una torre. El alfil de g7 puede sumarse a la presión.",
    "When accepting the second exchange on a6, look for a way to guard b2 without tying down a rook. Black’s g7 bishop can join the pressure.",
  ],
  "Benko Gambit Declined": [
    "Si las blancas rehúsan el segundo peón, vuelve a contar las columnas abiertas. ¿Qué torre negra tendría que buscar otro plan?",
    "If White declines a pawn, count the open files again. Which black rook would need a different plan?",
  ],
  "Dutch Defense": [
    "Tras avanzar el peón f, las negras disputan e4. Comprueba si el control de esa casilla compensa la diagonal que se abre hacia su rey.",
    "After advancing the f-pawn Black contests e4. Does control of that square compensate for the diagonal opening towards the king?",
  ],
  "Barnes Defense": [
    "El peón f6 restringe al caballo de g8. Antes de apoyar e5, revisa los jaques blancos por la diagonal h5–e8.",
    "The f6 pawn restricts the g8 knight. Before supporting e5, check White’s threats along the h5–e8 diagonal.",
  ],
  "Carr Defense": [
    "Quitar g5 a las piezas blancas no impide formar el centro con d4. ¿Cómo podrían atacarlo las negras sin debilitar más el flanco de rey?",
    "Denying g5 to White’s pieces still allows a center with d4. How could Black challenge it without further weakening the kingside?",
  ],
  "Duras Gambit": [
    "Si las blancas aceptan en f5, comprueba primero los jaques sobre e8. El peón entregado también protegía al rey negro.",
    "If White accepts on f5, check threats against e8 first. The pawn offered also sheltered Black’s king.",
  ],
  "Fried Fox Defense": [
    "Al ir a f7 el rey pierde el enroque y queda cerca del centro. Antes de buscar material, calcula qué columna se abriría con un cambio de peones.",
    "On f7 the king loses castling rights and stands near the center. Before hunting material, calculate which file a pawn trade would open.",
  ],
  "Goldsmith Defense": [
    "El avance h5 puede ganar espacio en un flanco. Si el centro se abre, compara la utilidad de ese peón con la del caballo aún sin desarrollar.",
    "The h5 push can take flank space. If the center opens, compare that pawn with the undeveloped knight.",
  ],
  "Hippopotamus Defense": [
    "Si las negras esperan detrás de sus peones, identifica la ruptura que activaría dos piezas a la vez antes de que las blancas ganen más terreno.",
    "If Black waits behind the pawns, find the break that would activate two pieces before White takes more space.",
  ],
  "King's Pawn Game": [
    "El avance e4 libera dos diagonales y deja un peón que puede ser atacado. Busca una defensa que además desarrolle una pieza.",
    "The e4 push frees two diagonals and leaves a pawn open to attack. Find a defense that also develops a piece.",
  ],
  "Lemming Defense": [
    "Una vez en a6, el caballo negro necesita entrar en juego. Compara cuánto tarda en llegar a c5 con el tiempo que tienen las blancas para cubrirla.",
    "From a6 the knight needs a path into play. Compare the time to reach c5 with White’s time to guard it.",
  ],
  "Lion Defense": [
    "Al sostener e4 con f3, las blancas pueden desplegar el caballo por e2. Comprueba si la presión negra sobre d4 exige defender antes el centro.",
    "Supporting e4 with f3 allows a knight route via e2. Does Black’s pressure against d4 require a central defense first?",
  ],
  "Nimzowitsch Defense": [
    "El caballo negro llega pronto a c6. Si las blancas ocupan d4, compara atacarlo con un peón y reforzar el control de d4.",
    "Black’s knight comes to c6 early. If White occupies d4, compare chasing the knight with a pawn and reinforcing d4.",
  ],
  "Owen Defense": [
    "El alfil de b7 apunta a e4. Antes de dar por seguro el peón blanco, comprueba si un segundo atacante puede aparecer con ganancia de tiempo.",
    "The b7 bishop aims at e4. Before trusting the white pawn’s safety, check for a second attacker arriving with tempo.",
  ],
  "Pirc Defense": [
    "Si las blancas construyen un gran centro, decide cuál de sus peones será más vulnerable cuando las negras golpeen con el peón c o e.",
    "If White builds a broad center, decide which pawn will be more vulnerable to a black c- or e-pawn break.",
  ],
  "St. George Defense": [
    "El plan de a6 y b5 reserva b7 para el alfil. Mientras las negras lo preparan, comprueba si las blancas pueden abrir el centro con ventaja de desarrollo.",
    "The a6 and b5 setup makes room on b7 for the bishop. Can White open the center with a lead in development while Black prepares it?",
  ],
  "Ware Defense": [
    "El peón negro de a5 controla b4. ¿Qué presión podrían crear las blancas en el centro antes de que las negras aprovechen ese control?",
    "Black’s a5 pawn controls b4. What central pressure can White create before Black uses that control?",
  ],
  "Scandinavian Defense": [
    "Al recuperar en d5 con la dama, calcula qué pieza blanca podría salir atacándola. Compara ese coste con recuperar primero mediante un caballo.",
    "If the queen recaptures on d5, which white piece can develop by attacking her? Compare that cost with a knight recapture.",
  ],
  "Alekhine Defense": [
    "Perseguir al caballo gana espacio. Al terminar la persecución, mira cuál de los peones avanzados sería más difícil de sostener ante una ruptura.",
    "Chasing the knight gains space. At the end of the chase, which advanced pawn would be hardest to support against a break?",
  ],
  "Czech Defense": [
    "El peón de c6 apoya d5 y deja libre el camino de la dama hacia a5. ¿Qué cambia si el rey blanco sigue en e1?",
    "The c6 pawn supports d5 and clears the queen’s path to a5. What changes if White’s king is still on e1?",
  ],
  "Caro-Kann Defense": [
    "El peón c6 sostiene d5. Compara sacar el alfil de c8 antes de e6 con conservarlo dentro de la cadena para defender el centro.",
    "The c6 pawn supports d5. Compare bringing the c8 bishop out before e6 with keeping it in the chain to guard the center.",
  ],
  "Sicilian Defense": [
    "Si el peón c se cambia por el peón d blanco, mira qué torre aprovechará la columna c y cuánto tardan las blancas en atacar por el centro.",
    "If the c-pawn trades for White’s d-pawn, consider which rook will use the c-file and how soon White can strike centrally.",
  ],
  "French Defense": [
    "Si las blancas cierran con e5, compara atacar la base en d4 y la punta en e5. ¿Qué ruptura ayuda más al alfil de c8?",
    "If White closes with e5, compare attacking the base on d4 and the tip on e5. Which break helps the c8 bishop most?",
  ],
  "Bongcloud Attack": [
    "Con el rey en e2 las blancas pierden el enroque y tapan el alfil de f1. Estudia el coste de volver a ponerlo a salvo mientras se abre el centro.",
    "A king on e2 costs White castling rights and blocks the f1 bishop. Study the cost of getting it safe as the center opens.",
  ],
  "Center Game": [
    "Un cambio temprano en d4 puede abrir la columna d. Comprueba qué pieza recupera el peón y si el rival puede desarrollarse atacándola.",
    "An early trade on d4 can open the d-file. Which piece recaptures the pawn and can the opponent develop by attacking it?",
  ],
  "King's Pawn Opening": [
    "Si el centro queda fijado en e4 y e5, compara la presión sobre e5 con la posibilidad de romper en d4 antes de que el rival se enroque.",
    "If e4 and e5 lock the center, compare pressure on e5 with breaking at d4 before the opponent castles.",
  ],
  "Portuguese Opening": [
    "El alfil blanco en b5 puede incomodar la salida del caballo. Comprueba si las negras pueden atacarlo sin descuidar e5.",
    "The white bishop on b5 can hinder the knight’s development. Can Black attack it without neglecting e5?",
  ],
  "Center Game Accepted": [
    "Después del cambio en d4, compara recuperar el peón de inmediato y sacar una pieza. ¿Cuánto tiempo costaría ganarlo después?",
    "After the d4 trade, compare an immediate recapture with developing a piece. How much time would it take to regain the pawn later?",
  ],
  "Danish Gambit": [
    "Si las blancas entregan un segundo peón, identifica qué diagonal ganan con cada entrega y si las negras tienen un golpe central para cerrarla.",
    "If White offers a second pawn, trace the diagonal opened by each offer. Can Black close it with a central strike?",
  ],
  "Danish Gambit Accepted": [
    "Si se abren las diagonales de ambos alfiles, busca dónde podrían devolver material las negras para cambiar damas o completar el desarrollo.",
    "If both bishops get open diagonals, look for a way for Black to return material to trade queens or finish developing.",
  ],
  "Danish Gambit Declined": [
    "Un contragolpe en d5 puede frenar a los alfiles blancos. Al calcular los cambios, comprueba cuál de los dos sale con más actividad.",
    "A counterstrike on d5 can slow White’s bishops. When calculating the exchanges, see which bishop gets more activity.",
  ],
  "Bishop's Opening": [
    "El alfil de c4 apunta pronto a f7. Cuenta cuántos atacantes pueden ayudarlo antes de que las negras rompan en d5 y lo obliguen a moverse.",
    "The bishop on c4 aims early at f7. Count how many attackers can join it before Black strikes on d5 and attacks the bishop.",
  ],
  "Vienna Gambit, with Max Lange Defense": [
    "Si el peón f4 se cambia, cuenta quién domina d4. La salida del caballo negro por c6 afecta al momento de abrir el centro.",
    "If the f4 pawn is exchanged, count who controls d4. Black’s knight on c6 affects the timing of a central break.",
  ],
  "Vienna Game": [
    "Desarrollar el caballo de b1 primero deja libre el peón f. Si se empuja, calcula qué pieza podrá cubrir h4 antes de un jaque.",
    "Developing the b1 knight first leaves the f-pawn free. If it advances, which piece can cover h4 before a check?",
  ],
  "King's Gambit": [
    "Ofrecer el peón f puede abrir una columna para la torre, pero también despeja una diagonal hacia e1. Busca primero los jaques del rival.",
    "Offering the f-pawn may open a rook file but clears a diagonal to e1 too. Look for the opponent’s checks first.",
  ],
  "King's Gambit Declined": [
    "Si las negras dejan el peón en f4, pregúntate cómo pueden aprovechar la ausencia de un peón en f2 sin gastar tiempo capturando.",
    "If Black leaves the pawn on f4, how could the missing f2 pawn be exploited without spending a tempo to capture?",
  ],
  "King's Gambit Accepted": [
    "Si las negras se aferran al peón de f4, compara el espacio que ganan sus peones con las casillas que abandonan cerca de su propio rey.",
    "If Black holds on to the f4 pawn, compare the space gained by the advancing pawns with the squares they give up near their king.",
  ],
  "Elephant Gambit": [
    "El contragolpe en d5 ofrece abrir el centro. Tras cada captura calcula los ataques a los dos peones de la columna e antes de contar el material.",
    "The d5 counterstrike offers to open the center. After each capture, check attacks on both e-pawns before counting material.",
  ],
  "Gunderam Defense": [
    "La dama en e7 protege e5 y tapa al alfil de f8. Comprueba si puede sostener el centro y dejar paso al alfil a tiempo para el enroque.",
    "On e7 the queen guards e5 but blocks the f8 bishop. Can she support the center and make room for the bishop in time to castle?",
  ],
  "King's Knight Opening": [
    "El caballo de f3 ataca e5. Compara defender ese peón con otra pieza, defenderlo con un peón y contraatacar sobre e4.",
    "The knight on f3 attacks e5. Compare defending it with a piece, defending it with a pawn and counterattacking e4.",
  ],
  "Latvian Gambit": [
    "Al responder al ataque sobre e5 con el peón f, las negras debilitan la diagonal hacia e8. Calcula los jaques antes de intentar conservar ambos peones.",
    "Answering the attack on e5 with the f-pawn weakens the diagonal towards e8. Calculate checks before trying to keep both pawns.",
  ],
  "Latvian Gambit Accepted": [
    "Después de aceptar el peón, comprueba si las blancas pueden conservar el material sin retrasar la seguridad del rey frente a la dama negra.",
    "After accepting the pawn, can White keep the material without delaying king safety against Black’s queen?",
  ],
  "Philidor Defense": [
    "El peón d6 sostiene e5 pero limita al alfil de f8. Si se cambia en d4, compara la libertad de ese alfil con la presión sobre d6.",
    "The d6 pawn supports e5 but restricts the f8 bishop. After a trade on d4 compare that bishop’s freedom with pressure on d6.",
  ],
  "Petrov's Defense": [
    "En una posición simétrica, calcula primero los jaques por la columna e. Copiar la última captura puede dejar al rey sin defensa.",
    "In a symmetrical position, calculate checks on the e-file first. Copying the last capture can leave the king defenseless.",
  ],
  "Dresden Opening": [
    "Si el caballo toma en e5, mira si una respuesta sobre e4 abre una diagonal para la dama. Compara el resultado con la casilla d5 bajo control blanco.",
    "If the knight takes e5, check whether a reply on e4 opens a queen diagonal. Keep White’s control of d5 in the calculation.",
  ],
  "Irish Gambit": [
    "Tras la entrega del caballo en e5, cuenta cuántos peones y tiempos reales consiguen las blancas antes de valorar el ataque.",
    "After offering the knight on e5, count how many pawns and useful tempi White actually gets before judging the attack.",
  ],
  "Ponziani Opening": [
    "El avance c3 respalda d4 y ocupa la salida del caballo. Si el rival golpea primero en d5, ¿qué pieza puede ayudar al peón de e4?",
    "The c3 push supports d4 but blocks the knight’s path. If Black strikes on d5 first, which piece can help the e4 pawn?",
  ],
  "Scotch Game": [
    "Al cambiar en d4 tan pronto, el caballo puede quedar en el centro bajo ataque. ¿Cuándo merece la pena cambiarlo para abrir una columna?",
    "An early trade on d4 can leave a centralized knight under attack. When is trading that knight worth an open file?",
  ],
  "Three Knights Opening": [
    "Con tres caballos desarrollados, identifica qué peón central puede avanzar sin perderse y si el último caballo tendría una salida mejor después.",
    "With three knights developed, find the central pawn that can advance safely. Would the fourth knight get a better square afterwards?",
  ],
  "Four Knights Game": [
    "Antes de romper la simetría con d4 o d5, comprueba qué caballo podría quedar clavado y deja de contar como defensor efectivo.",
    "Before breaking the symmetry with d4 or d5, check which knight could be pinned and stop counting as an effective defender.",
  ],
  "Italian Game": [
    "El alfil blanco de c4 mira a f7. Si el centro se abre, vuelve a contar sus apoyos y revisa los jaques contra el rey blanco antes de atacar.",
    "White’s bishop on c4 eyes f7. If the center opens, count its support and check threats against White’s king before attacking.",
  ],
  "Ruy Lopez": [
    "En b5 el alfil presiona al caballo que defiende e5. Si lo cambia, calcula la respuesta de la dama negra antes de capturar el peón.",
    "On b5 the bishop pressures the knight defending e5. If it trades, calculate Black’s queen reply before taking the pawn.",
  ],
  "Blackmar-Diemer Gambit": [
    "Al ofrecer e4, mide la compensación en piezas que entran con una amenaza. Si las negras pueden cambiar damas, vuelve a contar los peones.",
    "After offering e4, measure compensation in pieces entering play with a threat. Count pawns again if Black can trade queens.",
  ],
  "Blackmar-Diemer Gambit Accepted": [
    "Si las blancas abren la columna f al recuperar en f3, comprueba cómo llevar la torre a esa columna sin dejar al rey en el centro.",
    "If White opens the f-file by recapturing on f3, how can the rook get there without leaving the king in the center?",
  ],
  "Blackmar-Diemer Gambit Declined": [
    "Si las negras ignoran el peón f3, calcula primero qué pasa con d4. Recuperar en e4 puede esperar si hay una amenaza más urgente.",
    "If Black ignores the f3 pawn, check what happens to d4 first. Regaining e4 may have to wait for a more urgent threat.",
  ],
  "Rapport-Jobava System": [
    "El caballo de c3 y el alfil de f4 pueden coordinarse contra c7 mediante un salto a b5. ¿Qué defensa también ganaría espacio?",
    "The c3 knight and f4 bishop can combine against c7 via a jump to b5. Which defense would also gain space?",
  ],
  "Rapport-Jobava System, with e6": [
    "Si el peón e6 cierra al alfil de c8, comprueba si hay tiempo para presionar c7 antes de que las negras ataquen d4 con el peón c.",
    "If e6 shuts in the c8 bishop, is there time to pressure c7 before the c-pawn strikes at d4?",
  ],
  "Richter-Veresov Attack": [
    "Si el alfil blanco neutraliza al caballo de f6, vuelve a contar atacantes y defensores de e4 antes de empujar el peón.",
    "If White’s bishop neutralizes the f6 knight, recount attackers and defenders of e4 before pushing the pawn.",
  ],
  "Queen's Gambit Declined": [
    "Al sostener d5, las negras suelen limitar a su alfil de c8. ¿Qué cambio o ruptura le daría una diagonal útil sin ceder el centro?",
    "Supporting d5 often limits Black’s c8 bishop. Which trade or break would free it without giving up the center?",
  ],
  "Rubinstein Opening": [
    "El desarrollo del alfil por b2 permite observar e5 desde lejos. Averigua si el peón d4 corta su diagonal y qué cambio convendría.",
    "Developing the bishop via b2 aims at e5 from afar. Is the d4 pawn blocking its path, and which trade would help?",
  ],
  "Queen's Gambit": [
    "Al ofrecer el peón c4, las blancas buscan apartar de d5 un peón central. ¿Qué movimiento prepara e4 si las negras aceptan?",
    "By offering the c4 pawn, White tries to draw a central pawn off d5. What move prepares e4 if Black accepts?",
  ],
  "Slav Defense": [
    "Antes de sacar el alfil de c8 fuera de la cadena, comprueba qué ocurre con b7 si la dama blanca aparece en b3.",
    "Before developing the c8 bishop outside the chain, check b7 if White’s queen comes to b3.",
  ],
  "Queen's Gambit Accepted": [
    "Si las negras sostienen el peón de c4 con el de b5, comprueba si el peón a blanco puede atacar la base antes de que llegue ayuda.",
    "If Black holds the c4 pawn with a pawn on b5, can White’s a-pawn hit the base before help arrives?",
  ],
  "Semi-Slav Defense": [
    "El triángulo de peones c6, d5 y e6 es sólido. Busca qué intercambio permitiría desarrollar el alfil de c8 y disputar e4.",
    "The c6, d5 and e6 pawn triangle is solid. Which exchange would develop the c8 bishop and challenge e4?",
  ],
  "Tarrasch Defense": [
    "Si los cambios aíslan el peón de d5, compara bloquearlo con una pieza y aprovechar su avance para abrir líneas antes del final.",
    "If exchanges isolate the d5 pawn, compare blockading it with a piece and using its advance to open lines before the endgame.",
  ],
  "Semi-Slav Defense Accepted": [
    "Si las negras toman en c4, calcula si el empuje blanco a e4 crea una amenaza antes de que el rival pueda sostener su peón extra.",
    "If Black takes on c4, can White’s e4 push create a threat before Black secures the extra pawn?",
  ],
  "Neo-Grünfeld Defense": [
    "Si el peón f3 respalda e4, identifica cómo entrará en juego el caballo de g1 cuando las negras presionen d4.",
    "If f3 supports e4, how will the g1 knight enter play when Black puts pressure on d4?",
  ],
  "Catalan Opening": [
    "Si las blancas entregan c4, compara recuperar el peón pronto con prolongar la presión del alfil de g2 sobre el flanco de dama.",
    "If White gives up c4, compare winning the pawn back quickly with maintaining pressure from g2 on the queenside.",
  ],
  "Blumenfeld Countergambit": [
    "Al ofrecer b5 las negras quieren desviar el peón c y formar un centro. ¿Qué peón blanco impediría que ese centro avance unido?",
    "By offering b5 Black wants to divert the c-pawn and build a center. Which white pawn could stop it advancing together?",
  ],
  "Blumenfeld Countergambit Accepted": [
    "Tras aceptar el peón de b5, compara frenar el centro negro de inmediato y terminar el desarrollo. Calcula qué alfil se activa al cambiar en d5.",
    "After accepting the b5 pawn, compare slowing Black’s center immediately with completing development. Which bishop does a trade on d5 activate?",
  ],
  "Bogo-Indian Defense": [
    "Frente al jaque en b4 compara las piezas que pueden interponerse. ¿Qué bloqueo deja libre al otro caballo para disputar e4?",
    "Against the check from b4 compare possible blocking pieces. Which block leaves a knight free to contest e4?",
  ],
  "Queen's Indian Defense": [
    "El alfil de b7 y el caballo de f6 disputan e4. ¿Puede un cambio en d5 abrirle la diagonal al alfil sin debilitar c6?",
    "The b7 bishop and f6 knight contest e4. Could a trade on d5 open the bishop’s diagonal without weakening c6?",
  ],
  "Queen's Indian Defense, with e3": [
    "Al sostener d4 con e3, el alfil blanco de c1 pierde alcance. Compara liberarlo mediante b3 con abrir el centro para disputar e4.",
    "Supporting d4 with e3 restricts White’s c1 bishop. Compare freeing it via b3 with opening the center to contest e4.",
  ],
  "Queen's Indian Defense, with e3, Bb4+ Line": [
    "Si el caballo de d2 bloquea el jaque, cuenta qué piezas blancas pueden sostener e4 y cuánto tardará en salir el alfil de c1.",
    "If the d2 knight blocks the check, count White’s support for e4 and how long the c1 bishop needs to develop.",
  ],
  "Nimzo-Indian Defense": [
    "Cambiar el alfil por el caballo de c3 puede doblar los peones blancos. ¿Se pueden atacar antes de que la pareja de alfiles tenga diagonales abiertas?",
    "Trading the bishop for the c3 knight can double White’s pawns. Can they be targeted before the bishop pair gets open diagonals?",
  ],
  "King's Indian Defense": [
    "Si las blancas cierran con d5, compara la carrera de peones en ambos flancos. Antes de abrir una columna, identifica al rey más expuesto.",
    "If White closes with d5, compare the pawn races on opposite wings. Before opening a file, identify the more exposed king.",
  ],
  "Queen's Pawn, Mengarini Attack": [
    "Desde c2 la dama apoya e4. Antes de ocuparlo, calcula si las negras pueden ganar tiempo atacando la dama a lo largo de la columna c.",
    "From c2 the queen supports e4. Before occupying it, check if Black can gain time by attacking the queen along the c-file.",
  ],
};

export function familyFocus(opening: string, lang: Lang) {
  const family = opening.includes("London System") ? "London System" : opening.split(":")[0].trim();
  // Prefer the existing more specific plans for named branches.
  const plan = planFor(opening);
  if (
    plan &&
    (family === "Sicilian Defense" || family === "Caro-Kann Defense") &&
    !["sicilian", "caro"].includes(plan.id)
  )
    return plan[lang];
  return focus[family]?.[lang === "es" ? 0 : 1] ?? plan?.[lang];
}
