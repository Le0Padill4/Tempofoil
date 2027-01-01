import { classificationReason } from "../domain/classification";
import { mateClosure } from "../domain/retry-teacher";
import { useMemo } from "react";
import type { Assessment, Evaluation } from "../domain/analysis";
import type { Lang } from "../domain/courses";
import { issueAt, issueLabels, observedResponse, qualityOf, retreat } from "../domain/review-learning";
import type { immediateContrast, reviewAdvice } from "../domain/review-facts";
import { explainMove, formatLesson } from "../domain/understanding";
import { notation, notationText } from "../domain/notation";
import { tr } from "./Practice";

interface Props {
  facts: ReturnType<typeof reviewAdvice>;
  contrast: ReturnType<typeof immediateContrast>;
  move: Assessment;
  root: Evaluation;
  history: string[];
  next?: Assessment;
  recorded: string[];
  elo?: number;
  opening?: string;
  lang: Lang;
  notationLang: Lang;
}

export function ReviewInsight({
  facts,
  contrast,
  move,
  root,
  next,
  recorded,
  history,
  elo,
  opening,
  lang,
  notationLang,
}: Props) {
  const t = tr(lang),
    san = (s: string) => notation(s, notationLang),
    lesson = (s: string) => formatLesson(s, lang, notationLang),
    render = (s: string) => notationText(s, notationLang);
  const immediate = useMemo(() => retreat(move), [move]);
  const issue = useMemo(() => issueAt(move, root, { facts, contrast }), [move, root, facts, contrast]);
  const original = useMemo(
    () =>
      explainMove({
        fen: move.fen,
        san: move.san,
        history,
        elo,
        opening,
        continuation: facts?.played.slice(1).map((v) => v.san),
      }),
    [move, history, elo, opening, facts],
  );
  const choice = useMemo(
    () =>
      facts?.best.length
        ? explainMove({
            fen: move.fen,
            san: move.best,
            history,
            elo,
            opening,
            continuation: facts.best.slice(1).map((v) => v.san),
          })
        : undefined,
    [move, history, elo, opening, facts],
  );
  const reply = observedResponse(move, recorded, next);
  const actual = recorded[1] && san(recorded[1]);
  const explanation = {
    end: t(
      "The score ends here. There is no recorded reply.",
      "La partida termina aquí. No hay respuesta registrada.",
    ),
    unknown: t("The recorded reply was ", "La respuesta registrada fue ") + actual + ".",
    same:
      actual +
      t(" was played, just as the engine suggested.", " coincide con la respuesta que propone el motor."),
    other:
      t("The actual reply was ", "En la partida se jugó ") +
      actual +
      t(
        ". We cannot tell whether it was equally effective.",
        ". No hay evidencia suficiente para saber si fue igual de efectiva.",
      ),
    supported:
      actual +
      t(
        " differs, but is also supported by the next search.",
        " fue distinta. El análisis del siguiente turno también la respalda.",
      ),
    weaker:
      actual +
      t(
        " returned some of the advantage in the next evaluation.",
        " devolvió parte de la ventaja según la siguiente evaluación.",
      ),
  }[reply];
  const equivalent = qualityOf(move, root) === "equivalent";
  const result =
    move.best === move.san
      ? t("Principal move", "Jugada principal")
      : equivalent
        ? t("An equivalent plan", "Un plan equivalente")
        : t("Why this alternative?", "¿Qué cambia con la alternativa?");
  const event = contrast?.effect[lang] ?? move.tactical?.[lang] ?? facts?.consequences[0]?.[lang];
  const pv = facts?.played[1];
  const best = contrast?.solution[lang] ?? facts?.better[0]?.[lang];
  const closure = facts?.best[0] && mateClosure(facts.best[0], lang);
  const originalReason = original[lang];
  const reason = classificationReason(move, root)[lang];
  return (
    <div className="rv-insight stack">
      {issue && <strong>{t(...issueLabels[issue])}</strong>}
      <div>
        <b>
          {san(move.san)} · {t("What changed", "Qué cambió")}
        </b>
        <p>{immediate?.[lang] ?? lesson(originalReason.brief)}</p>
        {issue && event && <p>{render(event)}</p>}
        {(!issue || reason !== event) && <small>{render(reason)}</small>}
      </div>
      {choice && facts && (
        <div>
          <b>
            {san(move.best)} · {result}
          </b>
          <p>{best ? render(best) : lesson(choice[lang].brief)}</p>
          {closure && <p>{closure}</p>}
          {move.best !== move.san && !move.best.endsWith("#") && <p>{lesson(choice[lang].strategy)}</p>}
          {facts.best.length > 1 && (
            <p className="rv-calculation">{facts.best.map((v) => san(v.san)).join(" ")}</p>
          )}
        </div>
      )}
      <div>
        <b>{t("Reply after the game move", "Respuesta tras la jugada real")}</b>
        {pv && (
          <p>
            {t("Stockfish suggests ", "Stockfish propone ")}
            {san(pv.san)}.
          </p>
        )}
        <p>{explanation}</p>
      </div>
      <div>
        <b>{t("Keep in mind", "Para recordar")}</b>
        <p>{lesson((choice ?? original)[lang].remember)}</p>
      </div>
      <details>
        <summary>{t("Deep analysis", "Análisis profundo")}</summary>
        <p>{lesson(originalReason.strategy)}</p>
        <p>{lesson(originalReason.deep)}</p>
        {choice && move.san !== move.best && (
          <p>
            {san(move.best)} · {lesson(choice[lang].deep)}
          </p>
        )}
      </details>
    </div>
  );
}
