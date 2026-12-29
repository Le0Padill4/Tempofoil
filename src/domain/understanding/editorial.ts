import { Chess, type Move } from "chess.js";
import { noteFor } from "../dossier-annotation";
import { positionKey } from "../eco";
import { notationText } from "../notation";
import { play } from "./facts";

type Note = { es: string; en: string; source: string; example?: string[] };
const index = new Map<string, Note>();
const key = (m: Move) => positionKey(m.before) + " " + m.san;
function add(path: string, es: string, en: string, example?: string) {
  const b = new Chess();
  let m: Move | undefined;
  for (const san of path.split(" ")) m = play(b, san);
  const branch = example?.split(" ");
  for (const san of branch ?? []) play(b, san);
  if (!m) throw Error("Missing editorial anchor");
  index.set(key(m), { es, en, source: "personal-1", example: branch });
}
function load() {
  const open = "e4 e5 Nf3 Nc6";
  const piano = open + " Bc4 Bc5";
  const central = piano + " c3 Nf6 d4 exd4 cxd4";
  const block = central + " Bb4+ Bd2 Bxd2+ Nbxd2";
  add(
    open + " Bb5",
    "Es la apertura española. El alfil presiona al caballo de c6, que defiende e5. Es otra forma legítima de jugar por el centro.",
    "This is the Spanish Opening. The bishop presses the c6 knight that guards e5. It is a legitimate way to challenge the center.",
  );
  add(
    piano + " c3",
    "El peón de c3 prepara d4. Si las negras toman allí con el peón de e5, cxd4 reúne los peones blancos en d4 y e4 y ataca al alfil de c5.",
    "The pawn on c3 prepares d4. If Black takes there with the e5 pawn, cxd4 brings the white pawns together on d4 and e4 and attacks the c5 bishop.",
    "Nf6 d4 exd4 cxd4",
  );
  add(
    piano + " c3 Nf6",
    "El caballo ataca el peón de e4. Antes de lanzar el centro, las blancas tienen que calcular qué pasa si ese peón queda sin protección.",
    "The knight puts pressure on e4. Before advancing in the center White needs to calculate what happens if this pawn is left loose.",
  );
  add(
    piano + " c3 Nf6 d4",
    "El peón de d4 ataca al alfil de c5 y al peón de e5 a la vez. El apoyo de c3 permite reconstruir el centro si las negras cambian en d4.",
    "The d4 pawn hits the c5 bishop and e5 pawn at once. Support from c3 lets White rebuild the center if Black trades on d4.",
    "exd4 cxd4 Bb4+",
  );
  add(
    piano + " c3 Nf6 d4 exd4",
    "El peón de e5 elimina al peón que atacaba al alfil. Si las blancas recapturan con el de c3, el alfil necesitará otra salida.",
    "The e5 pawn removes the pawn attacking the bishop. If White recaptures with the c3 pawn, the bishop will need a new escape.",
  );
  add(
    central,
    "El peón de c3 recupera en d4 y ataca en diagonal al alfil de c5. Al despejar c3 también le deja una vía de jaque por b4.",
    "The c3 pawn recaptures on d4 and attacks the bishop diagonally on c5. Clearing c3 also gives that bishop a checking route via b4.",
    "Bb4+ Bd2 Bxd2+ Nbxd2 d5",
  );
  add(
    central + " Bb4+",
    "El alfil escapa del peón de d4 con jaque por b4–c3–d2–e1. Las blancas deben atender al rey antes de defender e4.",
    "The bishop escapes the d4 pawn with check along b4–c3–d2–e1. White must address the check before defending e4.",
    "Bd2 Bxd2+ Nbxd2 d5",
  );
  add(
    central + " Bb4+ Bd2",
    "El alfil de c1 se interpone en d2 y ataca al de b4. Tras el cambio, el caballo de b1 puede recapturar y defender e4.",
    "The c1 bishop blocks on d2 and attacks the b4 bishop. After a trade the b1 knight can recapture and protect e4.",
    "Bxd2+ Nbxd2 d5",
  );
  add(
    central + " Bb4+ Nc3",
    "El caballo bloquea el jaque en c3, pero queda clavado contra el rey de e1. Aunque apunta a e4, no puede recapturar allí tras Cxe4.",
    "The knight blocks on c3 but is pinned against the e1 king. It eyes e4 yet cannot recapture there after Nxe4.",
    "Nxe4 O-O Bxc3 d5",
  );
  add(
    central + " Bb4+ Bd2 Bxd2+",
    "El alfil elimina al que bloqueaba en d2 con un segundo jaque. Las blancas pueden recapturar con cualquiera de sus caballos, pero cambia la defensa de los peones.",
    "The bishop removes the blocker on d2 with another check. White’s choice of recapturing knight determines which pawns stay protected.",
  );
  add(
    block,
    "Recapturar con el caballo de b1 lo desarrolla y protege e4. El de f3 sigue apoyando d4 y las blancas conservan el enroque corto.",
    "Recapturing with the b1 knight brings it into play and protects e4. The f3 knight still guards d4 and White keeps the right to castle short.",
    "d5 exd5 Nxd5",
  );
  add(
    block + " d5",
    "El peón de d5 ataca al alfil de c4 y al peón de e4. Tras exd5 y la recaptura del caballo, d4 queda aislado y las blancas necesitan actividad antes de los cambios.",
    "The d5 pawn attacks the c4 bishop and e4 pawn. After exd5 and the knight recapture, d4 is isolated and White needs activity before pieces come off.",
    "exd5 Nxd5 O-O",
  );
  add(
    "e4 e5 Bc4 Nc6 Qh5 Nf6 Qxf7#",
    "El alfil de c4 protege la dama de f7 por la diagonal c4–d5–e6–f7. El rey de e8 no puede capturarla porque entraría en jaque. Es mate.",
    "The bishop on c4 protects the queen on f7 along c4–d5–e6–f7. The king on e8 cannot capture the queen because it would walk into check. This is mate.",
  );
  add(
    "e4 e5 Bc4 Nc6 Qh5 Nf6 Qd1",
    "La dama se aparta del ataque del caballo, pero abandona la vía h5–g6–f7. Había mate en f7 porque el alfil de c4 protege esa casilla e impide al rey capturar la dama.",
    "The queen moves out of the knight’s attack but gives up the h5–g6–f7 route. There was mate on f7 because the bishop on c4 covers that square and prevents the king from taking the queen.",
  );
  add(
    "f3 e5 g4",
    "El peón de f2 ya había dejado libre la diagonal del rey. Al avanzar a g4, el peón de g2 pierde la posibilidad de bloquear en g3 y permite Dh4 mate.",
    "The f2 pawn already left the king’s diagonal open. Advancing to g4 gives up the option of blocking on g3 and allows Qh4 mate.",
    "Qh4#",
  );
  const caro = "e4 c6 d4 d5";
  add(
    caro,
    "El peón de c6 sostiene d5 contra e4. Si las blancas cambian en d5, las negras pueden recuperar con ese peón sin exponer la dama.",
    "The pawn on c6 supports d5 against e4. If White trades on d5 Black can recapture with that pawn without exposing the queen.",
    "exd5 cxd5",
  );
  add(
    caro + " e5",
    "El peón de e5 gana espacio y dificulta el desarrollo del caballo por f6. Para atacar la cadena d4–e5, las negras pueden preparar c5 contra su base.",
    "The e5 pawn takes space and discourages a knight on f6. Black can prepare c5 to strike the base of the d4–e5 chain.",
    "Bf5 Nf3 e6",
  );
  add(
    caro + " exd5",
    "La captura cambia la tensión central por una elección de estructura. Tras cxd5, los peones de d4 y d5 se bloquean y las dos columnas vecinas importan para las torres.",
    "The capture trades central tension for a structural choice. After cxd5, the d4 and d5 pawns block one another and the adjacent files matter for rooks.",
    "cxd5",
  );
  add(
    caro + " exd5 cxd5 c4",
    "El peón de c4 ataca d5. Si ambos peones c y e desaparecen, d4 puede quedar aislado y su avance pasa a ser un recurso de ataque.",
    "The c4 pawn attacks d5. If White loses both neighboring pawns, d4 can become isolated and advancing it becomes an attacking resource.",
    "Nf6 Nc3 e6",
  );
  add(
    caro + " Nc3 dxe4 Nxe4 Bf5",
    "El alfil sale antes de que e6 cierre su diagonal. Ataca al caballo de e4 y le pide que se defina antes de completar el desarrollo.",
    "The bishop comes out before e6 closes its diagonal. It attacks the e4 knight and asks it to commit before development is complete.",
    "Ng3 Bg6",
  );
  const openSic = "e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3";
  add(
    openSic + " a6",
    "El peón de a6 quita b5 al caballo de d4 y respalda b5 para ganar espacio en el flanco de dama. Todavía queda por elegir entre e5 y e6.",
    "The a6 pawn takes b5 away from the d4 knight and supports a queenside expansion with b5. Black can still choose between e5 and e6.",
  );
  add(
    openSic + " g6",
    "El peón deja g7 al alfil de f8. Cuando el caballo de f6 se aparte, la diagonal apuntará al caballo de d4.",
    "The pawn frees g7 for the f8 bishop. Once the f6 knight moves, that diagonal will point at the d4 knight.",
    "Be3 Bg7",
  );
  add(
    openSic + " e6",
    "La pareja de peones d6 y e6 controla c5, d5, e5 y f5. Para abrir el centro con d5, las negras necesitan vigilar el peón de e6.",
    "The d6 and e6 pawns cover c5, d5, e5 and f5. Black should watch the e6 pawn before opening the center with d5.",
  );
  add(
    openSic + " Nc6",
    "El caballo de c6 cuestiona al de d4 y vigila e5. Si las blancas lo cambian, la recaptura con el peón de b7 alteraría la columna b.",
    "The c6 knight challenges the d4 knight and covers e5. If White trades, recapturing with the b7 pawn changes the b-file.",
    "Nxc6 bxc6",
  );
  add(
    "e4 c5 Nf3 Nc6 d4 cxd4 Nxd4 g6",
    "Las negras preparan el alfil en g7 sin gastar un tiempo en d6. Mantener el peón en d7 permite intentar d5 en un solo paso.",
    "Black prepares the bishop on g7 without spending a tempo on d6. Keeping the pawn on d7 leaves the option of playing d5 in one move.",
    "c4 Bg7",
  );
  add(
    "e4 c5 Nf3 Nc6 d4 cxd4 Nxd4 Nf6 Nc3 e5",
    "El peón de e5 expulsa al caballo de d4. Como ya no queda peón negro en la columna c, ningún peón negro puede desalojar de d5 a una pieza blanca.",
    "The e5 pawn attacks the knight on d4. With no black c-pawn left, no black pawn can dislodge a white piece from d5.",
    "Ndb5 d6",
  );
  add(
    "e4 c5 c3",
    "El peón sostiene d4. Tras un cambio en d4 las blancas podrían recuperar con otro peón, pero dejan c3 ocupado y el caballo de b1 necesita otra ruta.",
    "The pawn supports d4. White may recapture there with a pawn, but c3 is occupied so the b1 knight needs another route.",
    "d5 exd5 Qxd5",
  );
  add(
    "e4 c5 d4 cxd4 c3",
    "Las blancas ofrecen otro peón para activar al caballo de b1 con la recaptura. Si las negras aceptan, se abre la columna c y el tiempo de desarrollo importa.",
    "White offers a second pawn to activate the b1 knight with the recapture. If Black accepts, the c-file opens and development time matters.",
    "dxc3 Nxc3",
  );
  add(
    "e4 c5 Nc3",
    "El caballo protege e4 y vigila d5 sin jugar d4 todavía. Las blancas pueden elegir entre preparar un ataque en el flanco de rey o abrir el centro.",
    "The knight protects e4 and covers d5 without committing to d4. White can prepare a kingside attack or still open the center.",
    "Nc6 g3 g6",
  );
}
export function editorial(m: Move) {
  if (!index.size) load();
  const own = index.get(key(m));
  if (own) return own;
  const es = noteFor(m, "es"),
    en = noteFor(m, "en");
  if (es && en) return { es: notationText(es.text, "es"), en: en.text, source: es.source } as Note;
}
