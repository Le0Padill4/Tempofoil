import { Chess } from "chess.js";
import type { LearningInput } from "../../application/integrations/learning-engine";
import { candidates } from "../../application/game-review";
import { moveFacts } from "../../domain/review-facts";
import { notation, notationText } from "../../domain/notation";
import type { Lang } from "../../domain/courses";

export const questions = {
  why: ["Why is this move better?", "¿Por qué esta jugada es mejor?"],
  try: ["What if I play another move?", "¿Qué pasa si juego esta otra?"],
  threat: ["What is my opponent threatening?", "¿Qué amenaza mi rival?"],
  plan: ["What is my plan?", "¿Cuál es mi plan?"],
  piece: ["Which piece should I improve?", "¿Qué pieza debería mejorar?"],
  easy: ["Explain more simply", "Explícamelo más fácil."],
};
export type Question = keyof typeof questions;
export type Position = Pick<
  LearningInput,
  | "lang"
  | "color"
  | "openingId"
  | "objective"
  | "move"
  | "startFen"
  | "history"
  | "elo"
  | "evaluation"
  | "classification"
> & { fen: string; notationLang?: Lang };

// No inference about intent. These are existing review facts or literal board measurements.
export function positionFacts(position: Position, topic: Question, alternative?: string) {
  const { fen, lang, notationLang = lang, evaluation, objective, move } = position;
  const board = new Chess(fen);
  const t = (en: string, es: string) => (lang === "es" ? es : en);
  const side = position.color ?? board.turn();
  const variants = candidates(fen, evaluation);
  const best = variants[0]?.line;
  const target = alternative ?? best?.san ?? move;
  const played =
    target && board.moves().includes(target) ? new Chess(fen).move(target, { strict: true }) : undefined;
  const path = variants.find((v) => v.line.san === target);
  const fact = path?.reason ?? (played ? moveFacts(fen, [played.san])[0] : undefined);
  const targets = board
    .board()
    .flatMap((rank) =>
      rank.flatMap((p) =>
        p?.color === side && board.isAttacked(p.square, side === "w" ? "b" : "w") ? [p.square] : [],
      ),
    );
  const label = played && notation(played.san, notationLang);
  const summary =
    topic === "threat"
      ? targets.length
        ? t("Under attack", "Bajo ataque") +
          " · " +
          targets.join(", ") +
          ". " +
          t("These squares can also be defended.", "Estas casillas también pueden estar defendidas.")
        : t(
            "None of your pieces are under direct attack here.",
            "Ninguna de tus piezas está bajo ataque directo en esta posición.",
          )
      : topic === "plan" && objective
        ? objective
        : topic === "piece" && played
          ? t("Piece moved in the line", "Pieza que se mueve en la línea") +
            " · " +
            played.from +
            " → " +
            played.to
          : topic === "easy" && played
            ? label + " · " + played.from + " → " + played.to
            : fact
              ? notationText(fact[lang], notationLang)
              : played
                ? label + " · " + played.from + " → " + played.to
                : objective;
  return {
    summary,
    variants,
    best,
    played,
    marks: topic === "threat" ? targets : played ? [played.from, played.to] : [],
    arrows: topic !== "threat" && played ? [played.lan] : [],
  };
}
