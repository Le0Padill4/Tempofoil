import { exerciseKey, type Lang } from "../domain/courses";
import type { Study } from "../domain/learning";
import { coach } from "../domain/coach";
import type { summarizeSession } from "../domain/sessionOutcomes";

type Props = { summary: ReturnType<typeof summarizeSession>; study: Study; lang: Lang };

export function SessionTakeaways({ summary, study, lang }: Props) {
  const t = (en: string, es: string) => (lang === "es" ? es : en);
  const { outcomes, assisted, skipped, unverified, corrected, unsolved } = summary;
  const learned = outcomes.findLast((r) => r.solved);
  const improved = outcomes.filter((r) => r.improved);
  const retry = outcomes.filter((r) => !r.clean);
  const next = (retry.length ? retry : outcomes)
    .map(({ q }) => study.memory[exerciseKey(q)]?.card.dueAt)
    .filter((at) => at !== undefined)
    .sort((a, b) => +a - +b)[0];

  return (
    <section className="session-takeaways" aria-label={t("Session notes", "Resumen de la sesión")}>
      {skipped > 0 && (
        <p>
          <strong>
            {t("Not attempted", "Sin intentar")} · {skipped}
          </strong>{" "}
          {!outcomes.length &&
            !unverified &&
            t(
              "Replay to make your first move. No XP or reviews were added.",
              "Repite para hacer tu primera jugada. No se sumaron XP ni repasos.",
            )}
        </p>
      )}
      {unverified > 0 && (
        <p>
          {t("Missing result", "Sin resultado verificable")} · {unverified}
        </p>
      )}
      {unsolved > 0 && (
        <p>
          {t("Attempted but not solved", "Intentadas sin resolver")} · {unsolved}
        </p>
      )}
      {assisted > 0 && (
        <p>
          {t("Solved with help", "Resueltas con ayuda")} · {assisted}
        </p>
      )}
      {corrected > 0 && (
        <p>
          {t("Solved on retry", "Resueltas al reintentar")} · {corrected}
        </p>
      )}
      {learned && (
        <p>
          <strong>{t("Key idea", "Idea clave")}</strong>{" "}
          {learned.q.solutions.length === 1
            ? coach(learned.q, lang).goal
            : t(
                "Compare the plans behind different valid continuations.",
                "Compara los planes de varias continuaciones válidas.",
              )}
        </p>
      )}
      {improved.length > 0 && (
        <p>
          <strong>{t("Now independent", "Ahora sin ayuda")}</strong> {improved.length} ·{" "}
          {t("Previously missed or helped.", "Antes necesitaste ayuda o un reintento.")}
        </p>
      )}
      {retry.length > 0 && (
        <p>
          <strong>{t("Reinforce", "Para reforzar")}</strong> {retry.length} · {retry[0].q.title[lang]}
        </p>
      )}
      {next && (
        <p>
          <strong>{t("Next review", "Próximo repaso")}</strong>{" "}
          {next.toLocaleString(lang, { dateStyle: "medium", timeStyle: "short" })}
        </p>
      )}
    </section>
  );
}
