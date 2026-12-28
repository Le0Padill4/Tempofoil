import { Chess, type Square, type Color, type Move } from "chess.js";
import type { Lang } from "./courses";
import { coach } from "./coach";

const squares: Square[] = ["e4", "d4", "d5", "e5", "c4", "c5", "f4", "f5"];
function contact(m: Move) {
  if (m.piece !== "p" || m.captured) return false;
  const after = new Chess(m.after);
  return after
    .findPiece({ type: "p", color: after.turn() })
    .some((s) => after.attackers(s, m.color).includes(m.to));
}
// Describe only facts of the current position. A candidate isn't a claim of advantage.
export function plans(fen: string, lang: Lang) {
  const b = new Chess(fen);
  if (b.isGameOver()) return [];
  const t = (en: string, es: string) => (lang === "es" ? es : en);
  const us = b.turn(),
    them = us === "w" ? "b" : "w";
  const king = b.findPiece({ color: us, type: "k" })[0];
  const moves = b.moves({ verbose: true });
  const captures = moves.filter((m) => m.captured);
  if (b.inCheck())
    return [
      t("Answer the check on ", "Responde al jaque en ") +
        king +
        t(". Compare evasions, blocks and captures.", ". Compara las salidas, los bloqueos y las capturas."),
    ];
  const ideas: string[] = [];
  const castle = moves.find((m) => m.isKingsideCastle() || m.isQueensideCastle());
  if (castle)
    ideas.push(
      t(
        "Compare castling now with one more move in the center. After ",
        "Compara enrocar ahora con jugar una vez más en el centro. Tras ",
      ) +
        castle.san +
        t(" your king reaches ", " tu rey llega a ") +
        castle.to +
        ".",
    );
  const targets = b
    .board()
    .flat()
    .filter(
      (p) =>
        p && p.color === us && p.type !== "k" && b.isAttacked(p.square, them) && !b.isAttacked(p.square, us),
    );
  if (targets[0])
    ideas.unshift(
      t("Attacked and undefended", "Pieza atacada sin defensa") +
        " · " +
        targets[0].square +
        t(". Check for a counterattack before retreating.", ". Antes de retirarla, calcula el contraataque."),
    );
  const breakMove = moves
    .filter(contact)
    .sort((a, c) => Number(squares.includes(c.to)) - Number(squares.includes(a.to)))[0];
  if (breakMove)
    ideas.push(
      t("Calculate the pawn break ", "Calcula la ruptura ") +
        breakMove.san +
        t(
          ". If the pawns trade, which file can your rook use?",
          ". Si se cambian los peones, ¿qué columna podrá ocupar tu torre?",
        ),
    );
  const open = [..."decfabgh"].find(
    (f) =>
      !b
        .board()
        .flat()
        .some((p) => p?.type === "p" && p.square[0] === f),
  );
  if (open)
    ideas.push(
      t("No pawns remain on the ", "Ya no quedan peones en la columna ") +
        open +
        t("-file. Can you claim it with a rook?", " ¿Puedes ocuparla con una torre?"),
    );
  const outpost = squares.find(
    (s) => !b.get(s) && b.isAttacked(s, us) && !b.attackers(s, them).some((o) => b.get(o)?.type === "p"),
  );
  if (outpost)
    ideas.push(
      t("You control ", "Controlas ") +
        outpost +
        t(
          " and no enemy pawn attacks it now. Can a knight stay there?",
          " y ningún peón rival la ataca ahora. ¿Puede quedarse ahí un caballo?",
        ),
    );
  const swap = captures.find((m) => m.piece === m.captured);
  if (swap)
    ideas.push(
      t("Compare the exchange ", "Compara el cambio ") +
        swap.san +
        t(
          " with keeping the tension. Which remaining piece gains activity?",
          " con mantener la tensión. ¿Qué pieza ganaría actividad?",
        ),
    );
  const minor = (["b", "n"] as const)
    .flatMap((type) => b.findPiece({ type, color: us }))
    .map((s) => ({ s, n: moves.filter((m) => m.from === s).length }))
    .sort((a, c) => a.n - c.n);
  if (minor.length > 1 && minor[0].n < minor[minor.length - 1].n)
    ideas.push(
      t("Your less mobile minor piece on ", "Tu pieza menor menos móvil en ") +
        minor[0].s +
        t(" has ", " tiene ") +
        minor[0].n +
        t(" legal moves. Compare it with the piece on ", " jugadas legales. Compárala con la de ") +
        minor[minor.length - 1].s +
        ".",
    );
  const check = moves.find((m) => m.san.endsWith("+") || m.san.endsWith("#"));
  if (check)
    ideas.push(
      t("Check the forcing line ", "Calcula la línea forzada tras el jaque ") +
        check.san +
        t(". Does it improve your position?", ". ¿Mejora tu posición?"),
    );
  if (!ideas.length)
    ideas.push(
      t(
        "Check king safety before changing the pawn structure. Your king is on ",
        "Antes de cambiar la estructura, comprueba la seguridad de tu rey en ",
      ) +
        king +
        ".",
    );
  return ideas;
}
export function practicalFeedback(fen: string, moves: string[], color: Color, lang: Lang) {
  const board = new Chess(fen);
  const played = moves.map((m) => board.move(m)).filter((m) => m.color === color);
  const last = played.at(-1);
  if (!last) return;
  const b = new Chess(last.after);
  const reply =
    b.moves({ verbose: true }).find((m) => m.san.endsWith("#")) ??
    b.moves({ verbose: true }).find((m) => m.to === last.to && m.captured);
  return {
    count: played.length,
    san: last.san,
    reason: coach({ fen: last.before, solutions: [last.san] }, lang).why,
    reply: reply?.san,
  };
}
