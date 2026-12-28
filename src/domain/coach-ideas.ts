import { strategicNote } from "./position-comparisons";
import { Chess, DEFAULT_POSITION, type Move, type Square } from "chess.js";
import { positionKey } from "./eco";

// The first square anchors the default follow-up question. By default we ask about
// control. A custom question can instead test a plan or a tactical consequence.
type Bilingual = [es: string, en: string];
type Question = [prompt: Bilingual, answer: Square, distractor: Square, other: Square, reason: Bilingual];
type Idea = {
  marks: [Square, ...Square[]];
  goal: Bilingual;
  why: Bilingual;
  question?: Question;
};

const ideas = new Map<string, Idea>();
const key = (m: Move) => positionKey(m.before) + " " + m.lan;

// Index lazily by position and actual move, never by opening title, ply or
// historical continuation. Share prefixes when replaying the teaching lines.
function indexIdeas() {
  const prefixes = new Map([["", DEFAULT_POSITION]]);
  function play(line: string): Move {
    const space = line.lastIndexOf(" ");
    const prefix = line.slice(0, Math.max(space, 0));
    const board = new Chess(prefixes.get(prefix) ?? play(prefix).after);
    const move = board.move(line.slice(space + 1), { strict: true });
    prefixes.set(line, move.after);
    return move;
  }
  function idea(line: string, marks: Idea["marks"], goal: Bilingual, why: Bilingual, question?: Question) {
    ideas.set(key(play(line)), { marks, goal, why, question });
  }

  // Two routes from the same position. The Italian targets the king's
  // shelter directly, while the Spanish pressures a defender of the center.
  idea(
    "e4",
    ["f1", "d5"],
    [
      "Ocupa el centro y abre una diagonal para tu alfil de rey.",
      "Claim the center and open a diagonal for your king’s bishop.",
    ],
    [
      "El peón controla d5 y abre paso al alfil de f1. También deja salir a la dama por la diagonal hacia h5.",
      "The pawn controls d5 and frees the bishop on f1. The queen also gets a diagonal towards h5.",
    ],
    [
      ["¿A qué alfil le abrió paso este avance?", "Which bishop did this pawn free?"],
      "f1",
      "c1",
      "c8",
      [
        "Al quedar libre e2, el alfil de f1 puede ir hasta a6.",
        "With e2 clear, the f1 bishop can travel all the way to a6.",
      ],
    ],
  );
  idea(
    "e4 e5",
    ["d4", "f8"],
    [
      "Iguala el espacio en el centro y da salida al alfil de rey.",
      "Match White’s central space and make room for your king’s bishop.",
    ],
    [
      "Tu peón disputa d4. Si las blancas avanzan allí, puedes cambiar peones y abrir el centro.",
      "Your pawn contests d4. If White advances there, you can trade pawns to open the center.",
    ],
  );
  idea(
    "e4 e5 Nf3",
    ["e5", "d4"],
    [
      "Desarrolla una pieza que ataque el peón central negro.",
      "Develop a piece with an attack on Black’s central pawn.",
    ],
    [
      "El caballo ataca e5 y apoya el avance a d4. Las negras deben decidir si defienden el peón o contraatacan.",
      "The knight attacks e5 and supports a push to d4. Black must decide whether to defend the pawn or counterattack.",
    ],
  );
  const open = "e4 e5 Nf3 Nc6";
  idea(
    open,
    ["e5", "d4"],
    [
      "Defiende el peón amenazado mientras sacas una pieza.",
      "Defend the threatened pawn while developing a piece.",
    ],
    [
      "El caballo sostiene e5 y vigila d4. Si el caballo blanco captura el peón ahora, puedes recapturar.",
      "The knight guards e5 and covers d4. You can recapture if White’s knight takes the pawn now.",
    ],
  );
  const italian = open + " Bc4";
  idea(
    italian,
    ["f7", "d5"],
    [
      "Busca una diagonal hacia el peón que solo defiende el rey negro.",
      "Find a diagonal towards the pawn defended only by Black’s king.",
    ],
    [
      "El alfil ataca f7 a través de d5 y e6. Solo el rey defiende ese peón, pero aún necesitas otro atacante.",
      "The bishop attacks f7 through d5 and e6. Only the king defends that pawn, but you still need another attacker.",
    ],
    [
      ["¿Qué peón queda bajo la mirada del alfil?", "Which pawn is in the bishop’s sights?"],
      "f7",
      "e5",
      "g7",
      [
        "Sigue la diagonal c4–d5–e6–f7. Un peón negro en d5 podría cortarla.",
        "Trace c4–d5–e6–f7. A black pawn on d5 could cut that diagonal.",
      ],
    ],
  );
  idea(
    italian + " Bc5",
    ["f2", "d4"],
    [
      "Devuelve la presión sobre el punto débil junto al rey blanco.",
      "Put similar pressure on the weak point next to White’s king.",
    ],
    [
      "El alfil apunta a f2 y cruza d4. Si las blancas avanzan su peón de dama dos pasos, atacarán al alfil.",
      "The bishop eyes f2 across d4. A two-square advance of White’s queen’s pawn would attack the bishop.",
    ],
  );
  idea(
    italian + " Nf6",
    ["e4", "d5"],
    [
      "Contraataca el centro blanco mientras preparas el enroque.",
      "Counterattack White’s center as you prepare to castle.",
    ],
    [
      "El caballo ataca e4 y respalda una ruptura con el peón de d hasta d5, que cortaría la diagonal del alfil blanco.",
      "The knight attacks e4 and backs a pawn break on d5 that would cut off the white bishop’s diagonal.",
    ],
  );
  const piano = italian + " Bc5 c3";
  const twoKnights = italian + " Nf6 d3";
  for (const line of [piano, twoKnights + " Bc5 O-O d6 c3"])
    idea(
      line,
      ["d4", "b1"],
      [
        "Prepara un avance central con el apoyo de un peón lateral.",
        "Prepare a central advance with support from a flank pawn.",
      ],
      [
        "El peón de c apoya el avance a d4. A cambio, ocupa la salida natural del caballo de b1.",
        "The c-pawn supports a push to d4 but takes away the b1 knight’s natural square.",
      ],
    );
  for (const line of [piano + " Nf6 d3", twoKnights])
    idea(
      line,
      ["e4", "c1"],
      [
        "Refuerza el peón atacado y abre paso al alfil de dama.",
        "Reinforce the attacked pawn and free your queen’s bishop.",
      ],
      [
        "El peón protege e4 frente al caballo de f6 y libera al alfil de c1. Puedes preparar el enroque con el centro cerrado.",
        "The pawn protects e4 from the f6 knight and frees the c1 bishop. You can prepare to castle with the center closed.",
      ],
    );
  idea(
    piano + " Nf6 d3 d6 O-O O-O Re1",
    ["e4", "d4"],
    [
      "Refuerza tu peón central antes de abrir la posición.",
      "Reinforce your central pawn before opening the position.",
    ],
    [
      "La torre protege el peón de e4. Así, cuando avances a d4, el peón de d3 podrá dejar de defenderlo.",
      "The rook defends the e4 pawn. When you push to d4, the pawn on d3 can stop defending it.",
    ],
  );
  const spanish = open + " Bb5";
  idea(
    spanish,
    ["c6", "e5"],
    ["Presiona al defensor del peón central negro.", "Pressure the defender of Black’s central pawn."],
    [
      "El alfil amenaza al caballo de c6, que defiende e5. Antes de cambiarlo, calcula cómo pueden recuperar material las negras.",
      "The bishop targets the c6 knight, a defender of e5. Before trading, calculate how Black might recover material.",
    ],
    [
      [
        "¿Qué peón podría perder un defensor tras el cambio en c6?",
        "Which pawn could lose a defender after a trade on c6?",
      ],
      "e5",
      "f7",
      "c7",
      [
        "El caballo de c6 protege e5. Tras el cambio, comprueba también los ataques de la dama negra.",
        "The c6 knight guards e5. After the trade, also look for threats by Black’s queen.",
      ],
    ],
  );
  idea(
    spanish + " a6",
    ["b5"],
    [
      "Obliga al alfil atacante a decidir si cambia o se retira.",
      "Ask the attacking bishop to trade or retreat.",
    ],
    [
      "El peón ataca al alfil de b5. Si se retira a a4, otro avance con el peón de b puede cortar su diagonal.",
      "The pawn attacks the b5 bishop. If it retreats to a4, a later b-pawn push can block its diagonal.",
    ],
  );
  idea(
    spanish + " a6 Ba4",
    ["c6", "b5"],
    [
      "Conserva tu alfil y mantén la presión sobre el caballo.",
      "Keep your bishop and maintain pressure on the knight.",
    ],
    [
      "Desde a4 el alfil sigue apuntando al caballo de c6. Vigila el avance del peón negro a b5, que interrumpiría la diagonal.",
      "From a4 the bishop still targets the c6 knight. Watch for a black pawn on b5 cutting off the diagonal.",
    ],
  );

  // The timing of pawn breaks distinguishes these responses to 1.e4.
  idea(
    "e4 c5",
    ["d4"],
    [
      "Disputa el centro desde el flanco de dama sin mover tus peones centrales.",
      "Challenge the center from the queenside without moving either central pawn.",
    ],
    [
      "El peón lateral disputa d4. Si cambias allí, la columna c quedará semiabierta para tus torres y conservarás ambos peones centrales.",
      "The flank pawn contests d4. Trading there gives your rooks a half-open c-file while keeping both central pawns.",
    ],
  );
  idea(
    "e4 c5 c3",
    ["d4", "b1"],
    [
      "Prepara una recaptura de peón para mantener dos peones en el centro.",
      "Prepare a pawn recapture to keep two pawns in the center.",
    ],
    [
      "Tras el avance a d4 y el cambio de peones, podrás recapturar con el de c3. El caballo de b1 pierde su salida habitual.",
      "After a push to d4 and a pawn trade, the c3 pawn can recapture. The b1 knight loses its usual route.",
    ],
  );
  idea(
    "e4 c5 Nf3",
    ["d4", "e5"],
    [
      "Desarrolla una pieza capaz de recapturar en el centro.",
      "Develop a piece that can recapture in the center.",
    ],
    [
      "El caballo prepara el avance a d4. Si el peón negro de c5 captura allí, el caballo podrá recapturar sin exponer a la dama.",
      "The knight prepares d4. If Black’s c5 pawn captures there, the knight can recapture without exposing the queen.",
    ],
  );
  const sicilian = "e4 c5 Nf3 d6";
  idea(
    sicilian,
    ["e5", "c8"],
    [
      "Frena el avance del peón blanco y libera al alfil de dama.",
      "Discourage the white pawn’s advance and free your queen’s bishop.",
    ],
    [
      "Controlas e5 antes de sacar el caballo a f6. Así podrás responder a un avance del peón blanco con una captura.",
      "You cover e5 before developing the knight to f6. If White’s pawn advances, you can meet it with a capture.",
    ],
  );
  idea(
    sicilian + " d4",
    ["c5", "f3"],
    [
      "Abre el centro aprovechando que tu caballo ya puede recapturar.",
      "Open the center while your knight is ready to recapture.",
    ],
    [
      "Tu peón ofrece un cambio al de c5. Si las negras aceptan, tu caballo de f3 puede recuperar el material en el centro.",
      "Your pawn offers a trade with the c5 pawn. If Black accepts, the knight on f3 can recover the material in the center.",
    ],
  );
  idea(
    sicilian + " d4 cxd4",
    ["f3", "c5"],
    ["Cambia tu peón lateral por uno central.", "Trade your flank pawn for a central one."],
    [
      "El peón blanco de d desaparece. Aunque el caballo de f3 recapture, mantienes los peones de d y e y una columna c semiabierta.",
      "White’s d-pawn is gone. Even if the f3 knight recaptures, you keep both central pawns and a half-open c-file.",
    ],
    [
      ["¿Desde dónde puede recapturar un caballo blanco?", "From which square can a white knight recapture?"],
      "f3",
      "b1",
      "d1",
      [
        "El caballo de f3 recupera el peón sin exponer la dama de d1.",
        "The f3 knight wins the pawn back without exposing the queen on d1.",
      ],
    ],
  );
  const openSicilian = sicilian + " d4 cxd4 Nxd4";
  idea(
    openSicilian,
    ["e6", "b5"],
    ["Recupera el peón sin sacar la dama.", "Win back the pawn without bringing out the queen."],
    [
      "El caballo se centraliza, vigila e6 y puede saltar a b5. Las negras suelen disputar esas casillas con peones.",
      "The knight takes a central post, covers e6 and can jump to b5. Black often contests these squares with pawns.",
    ],
  );
  idea(
    openSicilian + " Nf6",
    ["e4", "d5"],
    [
      "Desarrolla con una amenaza sobre el peón central blanco.",
      "Develop with a threat against White’s central pawn.",
    ],
    [
      "El caballo presiona e4, que sigue sin defensa. Las blancas deben decidir cómo protegerlo o si quieren avanzar.",
      "The knight attacks e4, which is still undefended. White must decide whether to defend it or advance.",
    ],
  );
  const najdorf = openSicilian + " Nf6 Nc3";
  idea(
    najdorf,
    ["e4", "d5"],
    [
      "Desarrolla una pieza para sostener el peón atacado.",
      "Develop a piece to protect the pawn under attack.",
    ],
    [
      "El caballo defiende e4 frente al de f6 y controla d5. Esa última casilla puede convertirse en un puesto avanzado.",
      "The knight defends e4 against the f6 knight and covers d5, a potential outpost.",
    ],
  );
  idea(
    najdorf + " a6",
    ["b5"],
    [
      "Limita los saltos de los caballos blancos en el flanco de dama.",
      "Restrict White’s knight jumps on the queenside.",
    ],
    [
      "El peón controla b5, donde podían saltar los dos caballos blancos. También respalda un futuro avance del peón de b.",
      "The pawn controls b5, a possible landing square for both white knights. It also backs a future b-pawn advance.",
    ],
  );
  idea(
    "e4 c6",
    ["d5", "b8"],
    [
      "Prepara un golpe central sin cerrar la futura diagonal del alfil de dama.",
      "Prepare a central break without cutting off your queen’s bishop later.",
    ],
    [
      "Tu peón apoya d5. Tras el avance, el alfil de c8 tendrá salida, aunque el caballo de b8 pierde su casilla natural.",
      "Your pawn supports d5. After the push, the c8 bishop will have a way out, though the b8 knight loses its natural square.",
    ],
  );
  idea(
    "e4 e6",
    ["d5", "c8"],
    [
      "Prepara un golpe central y deja salir al alfil de rey.",
      "Prepare a central break and free your king’s bishop.",
    ],
    [
      "El peón apoya d5 y abre la diagonal del alfil de f8. A cambio, limita al alfil de c8 cuando avance el peón de dama.",
      "The pawn supports d5 and frees the bishop on f8. It limits the c8 bishop once the queen’s pawn advances.",
    ],
  );
  for (const start of ["e4 c6", "e4 e6", "e4 d6", "e4 g6"]) {
    idea(
      start + " d4",
      ["e5", "c1"],
      [
        "Forma un centro de dos peones y abre otra diagonal.",
        "Build a two-pawn center and open another diagonal.",
      ],
      [
        "Con tus peones juntos en d4 y e4 controlas e5 y d5. Ambos alfiles tienen salida y puedes desarrollar detrás del centro.",
        "With pawns on d4 and e4, you cover e5 and d5. Both bishops have paths out behind the center.",
      ],
    );
    if (start === "e4 d6" || start === "e4 g6") continue;
    idea(
      start + " d4 d5",
      ["e4"],
      [
        "Pon a prueba el centro blanco con el avance que preparaste.",
        "Challenge White’s center with the pawn push you prepared.",
      ],
      [
        "Tu peón ataca e4. Si las blancas cambian en d5, puedes recapturar con un peón sin sacar la dama.",
        "Your pawn attacks e4. If White trades on d5, you can recapture with a pawn without bringing out the queen.",
      ],
    );
    idea(
      start + " d4 d5 e5",
      ["f6", "d4"],
      [
        "Gana espacio y quita al caballo de rey negro su salida habitual.",
        "Gain space and take away the usual square of Black’s kingside knight.",
      ],
      [
        "El peón controla f6 y se apoya en d4. Vigila la ruptura negra con el peón de c contra la base de esa cadena.",
        "The pawn controls f6 and relies on d4 for support. Watch for Black’s c-pawn strike against the base of this chain.",
      ],
      [
        [
          "¿Dónde está la base de la cadena que conviene defender?",
          "Where is the base of the pawn chain you need to defend?",
        ],
        "d4",
        "f6",
        "d5",
        [
          "El peón de d4 sostiene e5. Si las negras lo eliminan, el peón avanzado pierde su apoyo.",
          "The d4 pawn supports e5. Removing it takes away the advanced pawn’s support.",
        ],
      ],
    );
  }
  idea(
    "e4 c6 d4 d5 e5 Bf5",
    ["e4", "e6"],
    [
      "Saca tu alfil de casillas blancas antes de cerrar la cadena.",
      "Develop your light-squared bishop before closing the pawn chain.",
    ],
    [
      "El alfil controla e4 desde fuera de la cadena. Si hubieras avanzado primero el peón a e6, habrías bloqueado su salida.",
      "The bishop covers e4 from outside the chain. Pushing the pawn to e6 first would have blocked the bishop’s path.",
    ],
  );
  for (const line of ["e4 e6 d4 d5 e5 c5", "e4 c6 d4 d5 e5 c5", "e4 c6 d4 d5 e5 Bf5 Nf3 e6 Be2 c5"])
    idea(
      line,
      ["d4", "e5"],
      ["Ataca la base de la cadena de peones blancos.", "Attack the base of White’s pawn chain."],
      [
        "El peón de d4 sostiene e5. Al presionar la base, obligas a las blancas a pensar cómo mantener su peón avanzado.",
        "The d4 pawn supports e5. Pressuring the base makes White consider how to maintain the advanced pawn.",
      ],
    );

  // Closed openings and flank play.
  idea(
    "d4",
    ["e5", "c1"],
    [
      "Ocupa el centro con un peón defendido por tu dama.",
      "Occupy the center with a pawn protected by your queen.",
    ],
    [
      "El peón controla e5 y libera al alfil de c1. La dama lo protege desde d1 por la columna que acaba de despejar.",
      "The pawn controls e5 and frees the c1 bishop. The queen on d1 guards the pawn along the newly cleared file.",
    ],
  );
  for (const start of ["d4", "Nf3"])
    idea(
      start + " d5",
      ["e4", "c8"],
      [
        "Ocupa el centro y dificulta que las blancas coloquen allí su peón de rey.",
        "Claim the center and make it harder for White to advance the king’s pawn.",
      ],
      [
        "El peón controla e4 con el respaldo de la dama de d8. El alfil de c8 ya puede salir por la diagonal.",
        "The pawn covers e4 with support from the queen on d8. The c8 bishop now has an open diagonal.",
      ],
    );
  const gambit = "d4 d5 c4";
  idea(
    gambit,
    ["d5", "e4"],
    [
      "Desvía al peón central negro ofreciéndole un peón de flanco.",
      "Offer a flank pawn to draw Black’s pawn away from the center.",
    ],
    [
      "El peón de c4 ataca d5. Si las negras capturan, su peón deja de controlar e4 y puedes ocupar más centro.",
      "The c4 pawn attacks d5. If Black captures, the pawn stops covering e4, letting you claim more of the center.",
    ],
    [
      [
        "¿Qué casilla deja de vigilar el peón negro si acepta el gambito?",
        "If Black accepts the gambit, which square loses the pawn’s protection?",
      ],
      "e4",
      "e5",
      "d3",
      [
        "Desde d5 el peón negro vigila e4. Desde c4 atacaría b3 y d3.",
        "From d5 the black pawn covers e4. From c4 it would attack b3 and d3.",
      ],
    ],
  );
  idea(
    gambit + " e6",
    ["d5", "c8"],
    [
      "Rehúsa el gambito y refuerza el centro con el peón de rey.",
      "Decline the gambit and reinforce the center with your king’s pawn.",
    ],
    [
      "El peón de e6 sostiene d5 y puede recapturar si hay cambio. Tendrás que buscar otra salida para el alfil de c8.",
      "The e6 pawn supports d5 and can recapture after a trade. You’ll need another route for the c8 bishop.",
    ],
  );
  idea(
    gambit + " c6",
    ["d5", "c8"],
    [
      "Refuerza el centro sin cerrar la diagonal del alfil de dama.",
      "Reinforce the center while keeping the queen’s bishop diagonal open.",
    ],
    [
      "Tu peón sostiene d5 mientras el alfil de c8 conserva su diagonal. Ahora el caballo de b8 tendrá que buscar otra ruta.",
      "Your pawn supports d5 while the c8 bishop keeps its diagonal. The b8 knight will need another route.",
    ],
  );
  idea(
    gambit + " e6 Nc3",
    ["d5", "e4"],
    [
      "Añade presión al peón central negro y prepara un segundo avance.",
      "Add pressure to Black’s central pawn and prepare another push.",
    ],
    [
      "El caballo ataca d5 junto al peón de c4. También sostiene e4, por si decides ampliar tu centro.",
      "The knight and the c4 pawn both attack d5. The knight also supports e4 if you decide to expand your center.",
    ],
  );
  idea(
    gambit + " e6 Nc3 Nf6",
    ["d5", "e4"],
    [
      "Refuerza el peón atacado y disputa el próximo avance blanco.",
      "Reinforce the attacked pawn and contest White’s next central advance.",
    ],
    [
      "El caballo se suma a la defensa de d5 y controla e4. El caballo blanco de c3 también disputa esas dos casillas.",
      "The knight joins the defense of d5 and covers e4. White’s knight on c3 contests those same squares.",
    ],
  );
  for (const line of ["d4 d5 Bf4", "d4 d5 Nf3 Nf6 Bf4", "d4 Nf6 Bf4", "d4 d5 Nc3 Nf6 Bf4"])
    idea(
      line,
      ["e5", "e3"],
      [
        "Saca tu alfil de dama antes de cerrar su diagonal con un peón.",
        "Develop your queen’s bishop before closing its diagonal with a pawn.",
      ],
      [
        "El alfil refuerza el control de e5 junto al peón de d4. Ahora puedes jugar e3 sin encerrarlo.",
        "The bishop joins the d4 pawn in controlling e5. You can now play e3 without trapping the bishop.",
      ],
    );
  for (const line of ["d4 d5 Nf3 Nf6 Bf4 c5", "d4 d5 Bf4 Nf6 e3 c5"])
    idea(
      line,
      ["d4", "b2"],
      [
        "Cuestiona el centro del Londres antes de que se complete el triángulo de peones.",
        "Challenge the London center before White finishes the pawn triangle.",
      ],
      [
        "Atacas d4 y despejas c7 para la dama. Desde b6 podría presionar el peón de b2 que dejó atrás el alfil.",
        "You attack d4 and clear c7 for the queen. From b6 she could target the b2 pawn left behind by the bishop.",
      ],
    );
  idea(
    "d4 d5 Bf4 Nf6 e3 c5 c3 Nc6 Nf3 Qb6",
    ["b2", "f4"],
    [
      "Ataca el peón que el alfil blanco dejó de defender al salir.",
      "Target the pawn the white bishop left behind when it developed.",
    ],
    [
      "La dama presiona b2 por la columna abierta entre ambas casillas. Antes de capturar, calcula cómo volver a sacar la dama.",
      "The queen targets b2 down the clear stretch of the b-file. Before taking the pawn, calculate a way back out.",
    ],
  );
  idea(
    "Nf3",
    ["d4", "e5"],
    [
      "Controla dos casillas centrales sin definir todavía tu estructura de peones.",
      "Cover two central squares without committing your pawns yet.",
    ],
    [
      "El caballo sostiene d4 y vigila e5. Aún puedes elegir entre ocupar el centro con peones o presionarlo desde un flanco.",
      "The knight supports d4 and covers e5. You can still claim the center with pawns or pressure it from the flank.",
    ],
  );
  idea(
    "c4",
    ["d5"],
    ["Controla el centro desde el flanco de dama.", "Control the center from the queenside."],
    [
      "El peón lateral controla d5. Si las negras avanzan allí, puedes cambiarlo por un peón central y conservar los tuyos.",
      "The flank pawn covers d5. If Black pushes there, you can trade it for a central pawn while keeping both of yours.",
    ],
  );
}

export function teachingIdea(move: Move): Idea | undefined {
  if (!ideas.size) indexIdeas();
  const current = ideas.get(key(move));
  if (current) return current;
  const note = strategicNote(move.before, move.san);
  if (note)
    return {
      marks: [note.target],
      goal: [note.goal.es, note.goal.en],
      why: [note.breakIdea.es, note.breakIdea.en],
    };
}
