import PositionComparisons from "./PositionComparisons";
import { ArrowRight, CheckCircle2, CircleDot, RefreshCw, Target } from "lucide-react";
import { useRef, useState } from "react";
import type { Exercise, Lang } from "../domain/courses";
import type { Recommendation } from "../domain/learning";
import { planDeck, type Option } from "../domain/plans";
import { Board } from "./Board";

type Props = { lang: Lang; ranked: Recommendation[]; start: (items: Exercise[], mode: "recall") => void };
export default function PlanQuiz({ lang, ranked, start }: Props) {
  const [compare, toggle] = useState(false);
  const [deck, reset] = useState(() => planDeck(ranked));
  const [index, step] = useState(0);
  const [picked, select] = useState<Option>();
  const [score, record] = useState(0);
  const title = useRef<HTMLHeadingElement>(null);
  const feedback = useRef<HTMLDivElement>(null);
  const t = (en: string, es: string) => (lang === "en" ? en : es);
  const current = deck[index];
  const next = () => {
    select(undefined);
    if (!current) {
      reset(planDeck(ranked));
      step(0);
      record(0);
    } else step(index + 1);
    requestAnimationFrame(() => title.current?.focus());
  };
  if (compare)
    return (
      <div className="stack">
        <button className="plain" onClick={() => toggle(false)}>
          {t("Back to plans", "Volver a los planes")}
        </button>
        <PositionComparisons lang={lang} />
      </div>
    );
  if (!current)
    return (
      <div className="panel stack">
        <h1 tabIndex={-1} ref={title}>
          {t("Plans reviewed", "Planes repasados")}
        </h1>
        <p>
          {score} / {deck.length} · {t("Correct on the first try", "Aciertos al primer intento")}
        </p>
        <button type="button" className="primary" onClick={next}>
          <RefreshCw />
          {t("Play again", "Repetir")}
        </button>
      </div>
    );
  const { q, line, answer, choices } = current;
  const white = q.fen.split(" ")[1] === "w";
  return (
    <div className="stack plan-quiz">
      <button className="plain" onClick={() => toggle(true)}>
        {t("Compare opening positions", "Comparar posiciones de apertura")}
        <ArrowRight />
      </button>
      <div className="row spread">
        <h1 tabIndex={-1} ref={title}>
          {t("Choose the plan", "Elige el plan")}
        </h1>
        <span>
          {index + 1} / {deck.length}
        </span>
      </div>
      <div className="split">
        <div className="stack">
          <Board fen={q.fen} last={q.last} lang={lang} color={white ? "w" : "b"} />
          <div className="row spread">
            <strong>
              {white ? t("White to move", "Juegan blancas") : t("Black to move", "Juegan negras")}
            </strong>
            {q.source ? (
              <a href={`#analysis/${q.source}/${q.ply}`}>{t("Source game", "Partida de origen")}</a>
            ) : (
              <small>{t("Opening library", "Biblioteca de aperturas")}</small>
            )}
          </div>
        </div>
        <section className="panel stack">
          <div>
            <small>
              {line.title[lang]} · {line.detail[lang]}
            </small>
            <h2>{t("Which plan does this line follow next?", "¿Qué plan sigue ahora esta variante?")}</h2>
          </div>
          {choices.map((choice, i) => (
            <button
              type="button"
              key={choice.san}
              className={picked && choice === answer ? "primary" : picked === choice ? "danger" : ""}
              aria-disabled={!!picked}
              onClick={() => {
                if (picked) return;
                select(choice);
                requestAnimationFrame(() => feedback.current?.scrollIntoView({ block: "center" }));
                if (choice === answer) record(score + 1);
              }}
            >
              {picked && choice === answer ? (
                <CheckCircle2 />
              ) : choice === picked ? (
                <CircleDot />
              ) : (
                <b>{String.fromCharCode(65 + i)}</b>
              )}
              {choice.text[lang]}
            </button>
          ))}
          <div ref={feedback} role="status">
            {picked && (
              <div className="stack">
                <strong>
                  {picked === answer
                    ? t("Correct plan", "Plan correcto")
                    : t(
                        "That move is legal. The course follows a different plan here.",
                        "La jugada es legal. En esta variante seguimos otro plan.",
                      )}
                </strong>
                {picked !== answer && <p>{answer.text[lang]}</p>}
                <p>
                  <small>{t("Opening strategy", "Estrategia de la apertura")}</small>
                  <br />
                  {line.hint[lang]}
                </p>
              </div>
            )}
          </div>
          {picked && (
            <div className="row">
              <button type="button" className="primary" onClick={() => start([q], "recall")}>
                <Target />
                {t("Play the move", "Practicar la jugada")}
              </button>
              <button type="button" onClick={next}>
                {index === deck.length - 1
                  ? t("See results", "Ver resultados")
                  : t("Next plan", "Siguiente plan")}
                <ArrowRight />
              </button>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
