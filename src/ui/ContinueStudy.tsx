import { useMemo } from "react";
import { plans, practicalFeedback } from "../domain/middlegame";
import type { Color, Lang } from "../domain/courses";
import { Stages } from "./LessonPath";

export function ContinueStudy({
  fen,
  moves,
  human,
  lang,
  current,
  ready,
}: {
  fen: string;
  moves: string[];
  human: Color;
  lang: Lang;
  current: string;
  ready: boolean;
}) {
  const t = (en: string, es: string) => (lang === "es" ? es : en);
  const facts = useMemo(() => (ready ? plans(current, lang) : []), [current, lang, ready]);
  const last = useMemo(() => practicalFeedback(fen, moves, human, lang), [fen, moves, human, lang]);
  return (
    <section className="continue-study">
      <Stages stage="continue" lang={lang} />
      <strong>
        {t("Carry the plan forward", "Continúa el plan")} · {Math.min(3, last?.count ?? 0)} / 3
      </strong>
      {last && (
        <p>
          <b>{last.san}</b> · {last.reason}{" "}
          {last.reply && t("A possible reply was ", "Una respuesta posible era ")}
          {last.reply}
        </p>
      )}
      {facts.length > 0 && (
        <>
          <p>{facts[0]}</p>
          {facts.length > 1 && (
            <details>
              <summary>{t("Compare plans", "Comparar planes")}</summary>
              {facts.slice(1).map((f) => (
                <p key={f}>{f}</p>
              ))}
            </details>
          )}
        </>
      )}
      {last && last.count >= 3 && (
        <small>
          {t(
            "Three decisions played. Compare the resulting king safety and piece activity or keep playing.",
            "Completaste tres decisiones. Compara la seguridad del rey y la actividad de tus piezas o sigue jugando.",
          )}
        </small>
      )}
      <small>
        {t(
          "Local Stockfish levels are uncalibrated. These ideas describe the board, not engine scores.",
          "Los niveles locales de Stockfish no equivalen a Elo. Las ideas describen el tablero y no son evaluaciones del motor.",
        )}
      </small>
    </section>
  );
}
