import { ArrowLeft, ArrowLeftRight, ArrowRight, CheckCircle2, RotateCcw } from "lucide-react";
import { useLayoutEffect, useRef, useState } from "react";
import type { ConceptQuestion } from "../application/explorer";
import { bookEstimate } from "../application/lessonPath";
import type { Color, Lang } from "../domain/courses";
import { Board } from "./Board";
import { RatedBoard } from "./PositionMeter";

type Props = {
  questions: ConceptQuestion[];
  lang: Lang;
  color: Color;
  close: () => void;
};

export function ConceptQuiz({ questions, lang, color, close }: Props) {
  const t = (en: string, es: string) => (lang === "en" ? en : es);
  const [side, setSide] = useState(color);
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<string[]>([]);
  const heading = useRef<HTMLHeadingElement>(null);
  const feedback = useRef<HTMLDivElement>(null);
  const current = questions[step];
  const { line, choices, answer, arrow } = current;
  const common = choices[0].split(": ")[0] + ": ";
  const sharedFamily = !arrow && choices.every((choice) => choice.startsWith(common));
  const picked = answers[step];
  const done = step === questions.length - 1;
  const score = answers.filter((a, i) => questions[i].answer === a).length;
  useLayoutEffect(() => {
    if (picked) {
      feedback.current?.focus({ preventScroll: true });
      feedback.current?.scrollIntoView({ block: "nearest" });
    } else {
      heading.current?.focus({ preventScroll: true });
      window.scrollTo(0, 0);
    }
  }, [picked]);
  return (
    <article className="atl-detail atl-concepts">
      <div className="atl-return">
        <button className="plain" onClick={close}>
          <ArrowLeft aria-hidden="true" />
          {t("Back to the line", "Volver a la variante")}
        </button>
        <button
          className="plain"
          aria-label={t("Flip board", "Girar tablero")}
          onClick={() => setSide(side === "w" ? "b" : "w")}
        >
          <ArrowLeftRight aria-hidden="true" />
        </button>
      </div>
      <div className="atl-study">
        <div className="atl-board">
          <RatedBoard fen={line.fen} color={side} lang={lang} estimate={bookEstimate(line.fen, line)}>
            <Board
              fen={line.fen}
              color={side}
              lang={lang}
              last={line.uci.at(-1)}
              arrows={picked && arrow ? [arrow] : []}
            />
          </RatedBoard>
          <p className="atl-quiz-pgn">{line.pgn}</p>
        </div>
        <section className="atl-notes">
          <p className="atl-meta">
            <b>
              {step + 1} / {questions.length}
            </b>{" "}
            {sharedFamily
              ? common.slice(0, -2)
              : arrow
                ? t("Square control", "Control de casillas")
                : t("Recognition", "Reconocimiento")}
          </p>
          <h1 tabIndex={-1} ref={heading}>
            {current.prompt}
          </h1>
          {!picked ? (
            <div className={arrow ? "atl-choices squares" : "atl-choices"}>
              {choices.map((option, i) => (
                <button key={option} aria-label={option} onClick={() => setAnswers([...answers, option])}>
                  {!arrow && <span aria-hidden="true">{String.fromCharCode(65 + i)}</span>}
                  {sharedFamily ? option.slice(common.length) : option}
                </button>
              ))}
            </div>
          ) : (
            <div className="atl-verdict" tabIndex={-1} ref={feedback}>
              <strong className={picked === answer ? "atl-current" : "atl-warning"}>
                {picked === answer ? (
                  <>
                    <CheckCircle2 aria-hidden="true" /> {t("Correct", "Correcto")}
                  </>
                ) : (
                  t("You chose ", "Elegiste ") + picked
                )}
              </strong>
              <p>{current.explanation}</p>
              {done && (
                <b>
                  {t("Correct answers", "Aciertos")} · {score} / {questions.length}
                </b>
              )}
              <button className="primary" onClick={() => (done ? close() : setStep(step + 1))}>
                {done ? t("Finish", "Terminar") : t("Next question", "Siguiente pregunta")}
                <ArrowRight aria-hidden="true" />
              </button>
              {done && score < questions.length && (
                <button
                  className="plain"
                  onClick={() => {
                    setStep(0);
                    setAnswers([]);
                  }}
                >
                  <RotateCcw aria-hidden="true" />
                  {t("Try again", "Reintentar")}
                </button>
              )}
            </div>
          )}
          <small>
            {t(
              "Self-check only. Your XP and review dates stay the same.",
              "Autoevaluación sin cambios en tus XP ni en las fechas de repaso.",
            )}
          </small>
        </section>
      </div>
    </article>
  );
}
