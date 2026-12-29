import { Chess, type Move } from "chess.js";
import { coach, pieceHint } from "./coach";
import type { Lang } from "./courses";
import { moveFacts } from "./review-facts";

/** Mate is established by legal replay, not the suffix on an imported move. */
export function mateClosure(move: Move, lang: Lang) {
  const board = new Chess(move.after);
  if (!board.isCheckmate()) return;
  const king = board.findPiece({ type: "k", color: board.turn() })[0];
  const checks = board.attackers(king, move.color);
  const contact = checks.some(
    (sq) =>
      Math.abs(sq.charCodeAt(0) - king.charCodeAt(0)) <= 1 && Math.abs(Number(sq[1]) - Number(king[1])) <= 1,
  );
  const knight = checks.some((sq) => board.get(sq)?.type === "n");
  const why =
    lang === "es"
      ? contact
        ? "El jaque es a una casilla, así que no se puede bloquear."
        : knight
          ? "No se puede bloquear el salto del caballo."
          : "Ninguna pieza puede bloquear el jaque."
      : contact
        ? "A check from an adjacent square cannot be blocked."
        : knight
          ? "A knight check cannot be blocked."
          : "No legal block stops the check.";
  return (
    why + (lang === "es" ? " El rey no tiene ninguna casilla de escape." : " The king has no escape square.")
  );
}

/** Never use free-form PGN, saved exercise labels or search output in a blind prompt. */
export function retryLesson(fen: string, san: string, lang: Lang) {
  const before = new Chess(fen);
  const after = new Chess(fen);
  const move = after.move(san, { strict: true });
  const t = (en: string, es: string) => (lang === "es" ? es : en);
  const check = before.inCheck();
  const mate = mateClosure(move, lang);
  const attackers = before.attackers(move.from, after.turn());
  const knight = move.piece === "q" && attackers.find((sq) => before.get(sq)?.type === "n");
  const capture = move.isCapture() || move.isEnPassant();
  const castle = move.isKingsideCastle() || move.isQueensideCastle();
  const develops =
    (move.piece === "b" || move.piece === "n") &&
    move.from[1] === (move.color === "w" ? "1" : "8") &&
    move.from[1] !== move.to[1];
  const fact = moveFacts(fen, [san])[0];
  const king = before.findPiece({ type: "k", color: after.turn() })[0];
  const attacked = before
    .board()
    .flat()
    .find((p) => p && p.color === move.color && p.type !== "p" && before.isAttacked(p.square, after.turn()));
  const question = check
    ? t(
        "Your king is in check. Which legal reply leaves your pieces best placed?",
        "Tu rey está en jaque. ¿Qué respuesta legal deja mejor colocadas tus piezas?",
      )
    : knight && mate
      ? t(
          "The knight attacks your queen. Is there a stronger move than retreating?",
          "El caballo está atacando tu dama. ¿Existe una jugada más fuerte que retirarla?",
        )
      : mate || after.inCheck()
        ? t("The enemy king is on ", "El rey rival está en ") +
          king +
          t(". Can you force a response?", ". ¿Cómo puedes tomar la iniciativa con una amenaza directa?")
        : attacked
          ? t(
              "A piece is under attack. Should you defend it, move it or counterattack?",
              "Tienes una pieza atacada. ¿Conviene defenderla, moverla o contraatacar?",
            )
          : capture || fact?.motif === "fork"
            ? t(
                "Can you change the balance by taking a piece or attacking two targets? Count the defenders.",
                "¿Puedes ganar material con una captura o un ataque doble? Cuenta los defensores.",
              )
            : castle || develops
              ? t(
                  "How can you improve coordination while keeping the king safe?",
                  "¿Cómo coordinas mejor tus piezas sin descuidar al rey?",
                )
              : t("The opposing king is on ", "El rey contrario está en ") +
                king +
                t(
                  ". Which move improves your position against the strongest reply?",
                  ". ¿Qué jugada mejora tu posición ante la mejor respuesta rival?",
                );
  const strategy = mate
    ? t(
        "Look for a check that leaves no escape. Check how your pieces support each other.",
        "Busca un jaque que no deje escapatoria. Fíjate en cómo se apoyan tus piezas.",
      )
    : after.inCheck()
      ? t(
          "Compare checks. Calculate the strongest reply to each one.",
          "Compara los jaques y calcula la mejor respuesta a cada uno.",
        )
      : fact?.motif === "fork"
        ? t("Look for two targets you can attack at once.", "Busca dos objetivos que puedas atacar a la vez.")
        : capture
          ? t(
              "Compare captures. Who can recapture, and what is left unprotected?",
              "Compara las capturas. ¿Quién puede recapturar y qué queda desprotegido?",
            )
          : castle
            ? t(
                "Look for a way to activate two pieces in one turn.",
                "Busca cómo activar dos piezas en un solo turno.",
              )
            : develops
              ? t(
                  "Give a piece on your back rank a more active role.",
                  "Busca una función más activa para una pieza de tu primera fila.",
                )
              : check
                ? t(
                    "Compare the legal replies. Which ones still guard the squares around your king?",
                    "Compara las respuestas legales. ¿Cuáles mantienen la defensa de las casillas alrededor del rey?",
                  )
                : move.piece === "p"
                  ? t(
                      "Compare advances. Which squares would you control or give up?",
                      "Compara los avances. ¿Qué casillas pasarías a controlar y cuáles dejarías libres?",
                    )
                  : t(
                      "Look for a new square that changes what your pieces attack or defend.",
                      "Busca una casilla que cambie lo que atacan o defienden tus piezas.",
                    );
  const origin = t("Start on ", "Empieza en ") + move.from + ".";
  const effect = fact?.[lang] ?? coach({ fen, solutions: [san] }, lang).why;
  const attack =
    knight && mate
      ? t("The knight on ", "El caballo de ") +
        knight +
        t(
          " attacks your queen, but you can mate immediately.",
          " ataca tu dama, pero puedes dar mate de inmediato.",
        )
      : undefined;
  const why = [attack, effect, mate].filter(Boolean).join(" ");
  // Show the supporting pieces only after a legal mating move. A discovered
  // check can come from elsewhere, so use the actual checking squares.
  const support = mate
    ? after.attackers(king, move.color).flatMap((sq) => after.attackers(sq, move.color))
    : [];
  return { question, from: move.from, hints: [strategy, pieceHint(move.piece, lang), origin], why, support };
}
