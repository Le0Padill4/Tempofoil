import type { Chess, Color, PieceSymbol, Square } from "chess.js";
import type { Lang } from "./courses";

// Each pattern is an observation about this board, not an endorsement of the historical move.
export function motif(board: Chess, uci: string, lang: Lang) {
  const t = (en: string, es: string) => (lang === "es" ? es : en);
  const is = (sq: Square, c: Color, p: PieceSymbol) =>
    board.get(sq)?.color === c && board.get(sq)?.type === p;
  const pawn = (sq: Square, c: Color) => is(sq, c, "p");
  const empty = (...squares: Square[]) => squares.every((s) => !board.get(s));
  const to = uci.slice(2, 4) as Square;
  const on = board.get(to);
  if (!on || board.inCheck()) return "";
  if (
    uci === "e1e2" &&
    on.type === "k" &&
    is("e2", "w", "k") &&
    board.moveNumber() === 2 &&
    pawn("e4", "w") &&
    pawn("e5", "b")
  )
    return t(
      "The king steps into the center and loses castling rights permanently. Compare developing a knight with Nf3.",
      "El rey se expone en el centro y pierde para siempre el derecho al enroque. Compara con el desarrollo del caballo mediante Nf3.",
    );
  if (on.type === "p") {
    if (uci === "a7a6" && pawn("b7", "b") && empty("b6", "b5"))
      return t(
        "The a-pawn now controls b5, making a knight jump there costlier and supporting a future …b5.",
        "El peón de a6 controla b5. Así dificulta la entrada de un caballo y respalda un futuro …b5.",
      );
    if (uci === "e4e5" && pawn("d4", "w") && pawn("d5", "b") && empty("f6"))
      return t(
        "With d4 supporting e5, White gains space and makes f6 uncomfortable for a knight. Watch for a break against d4.",
        "Con el apoyo de d4, las blancas ganan espacio en e5 y dificultan el desarrollo del caballo por f6. Vigila las rupturas contra d4.",
      );
    if (uci === "c7c6" && pawn("d7", "b") && !board.get("d5") && is("c8", "b", "b"))
      return t(
        "The c-pawn prepares …d5 without blocking the bishop on c8. The knight loses its natural c6 square.",
        "El peón prepara …d5 sin encerrar al alfil de c8. A cambio, el caballo no dispone de c6.",
      );
    if (uci === "e7e6" && pawn("d7", "b") && is("c8", "b", "b") && empty("d5"))
      return t(
        "Black supports a future …d5. Once that pawn advances, e6 will limit the c8 bishop's diagonal.",
        "Las negras preparan …d5. Cuando avance el peón de d, el de e6 limitará la diagonal del alfil de c8.",
      );
    if (uci === "c7c5" && pawn("d4", "w") && pawn("e5", "w"))
      return t(
        "Challenge the base on d4 instead of attacking the head of White's pawn chain on e5.",
        "La ruptura ataca la base de la cadena en d4 en vez de atacar su punta en e5.",
      );
    if (uci === "c7c5" && pawn("e4", "w") && empty("d4") && pawn("d2", "w"))
      return t(
        "Black contests d4 from the flank. If White plays d4, exchanging on that square can open the c-file for Black.",
        "Las negras controlan d4 desde un flanco. Si las blancas avanzan d4, el cambio allí puede abrir la columna c para las negras.",
      );
    if (uci === "c2c4" && pawn("d5", "b") && pawn("d4", "w"))
      return t(
        "White offers a flank pawn to draw the d5 pawn away from the center and gain space for e4.",
        "Las blancas ofrecen un peón lateral para desviar al de d5 y ganar espacio para e4.",
      );
    if (uci === "f2f3" && is("e1", "w", "k") && is("g1", "w", "n"))
      return t(
        "The pawn covers e4 but takes the knight's f3 square and uncovers the diagonal toward the king on e1.",
        "El peón cubre e4, pero ocupa f3 para el caballo y abre la diagonal hacia el rey de e1.",
      );
    if (uci === "g2g3" && is("f1", "w", "b") && empty("g2"))
      return t(
        "White makes g2 available for the bishop. Trace the long diagonal toward d5 and a8.",
        "Las blancas dejan g2 para el alfil. Sigue la gran diagonal hacia d5 y a8.",
      );
    if (uci === "g7g6" && is("f8", "b", "b") && empty("g7"))
      return t(
        "After …Bg7 the bishop will point along the diagonal toward d4. Identify any blockers on f6 or e5.",
        "Tras …Bg7, el alfil apuntará por la diagonal hacia d4. Comprueba si algo bloquea f6 o e5.",
      );
    if (
      uci === "g2g4" &&
      empty("f2", "g3", "h4", "g5", "f6", "e7") &&
      is("d8", "b", "q") &&
      is("e1", "w", "k")
    )
      return t(
        "With f2 and g3 empty, the queen on d8 can threaten the king from h4.",
        "Con f2 y g3 vacías, la dama de d8 puede amenazar al rey desde h4.",
      );
  }
  if (on.type === "b") {
    if (to === "b5" && is("c6", "b", "n") && pawn("e5", "b") && on.color === "w")
      return t(
        "From b5 the bishop puts pressure on the c6 knight, a defender of e5. Check the reply before trading.",
        "Desde b5 el alfil presiona al caballo de c6, que defiende e5. Calcula la respuesta antes de cambiarlo.",
      );
    if (to === "c4" && pawn("f7", "b") && on.color === "w" && empty("d5", "e6"))
      return t(
        "The bishop points at f7 through d5 and e6. Count defenders before considering a sacrifice.",
        "El alfil apunta a f7 a través de d5 y e6. Cuenta las defensas antes de sacrificar.",
      );
    if (to === "f5" && pawn("e7", "b") && pawn("d5", "b") && on.color === "b")
      return t(
        "The bishop comes outside the pawn chain before …e6 can close its diagonal.",
        "El alfil sale por delante de la cadena de peones antes de que …e6 cierre su diagonal.",
      );
  }
  if (on.type === "n") {
    if (to === "f3" && on.color === "w" && pawn("e5", "b") && empty("d4"))
      return t(
        "The knight attacks e5 while supporting a future d4 break.",
        "El caballo ataca e5 y apoya una futura ruptura con d4.",
      );
    if (to === "f6" && on.color === "b" && pawn("d4", "w") && pawn("e2", "w"))
      return t(
        "The knight covers e4, making it harder for White to build a wide pawn center beside d4.",
        "El caballo controla e4 y dificulta que las blancas formen un centro amplio junto a d4.",
      );
  }
  return "";
}
