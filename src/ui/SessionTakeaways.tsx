import type { Workout } from "../application/training";
import { exerciseKey, type Lang } from "../domain/courses";
import type { Study } from "../domain/learning";
import { coach } from "../domain/coach";
import { sessionOutcomes } from "../domain/sessionOutcomes";

type Props = { session: Workout; study: Study; lang: Lang };

export function SessionTakeaways({ session, study, lang }: Props) {
  const t = (en: string, es: string) => (lang === "es" ? es : en);
  const outcomes = sessionOutcomes(session.items, session.evidence, study.history);
  if (!outcomes.length) return null;
  const learned = outcomes.findLast((r) => r.solved);
  const improved = outcomes.filter((r) => r.improved);
  const retry = outcomes.filter((r) => !r.clean);
  const next = (retry.length ? retry : outcomes)
    .map(({ q }) => study.memory[exerciseKey(q)]?.card.dueAt)
    .filter((at) => at !== undefined)
    .sort((a, b) => +a - +b)[0];
  const assisted = outcomes.filter((r) => r.assisted).length;
  return (
    <section className="session-takeaways" aria-label={t("Session notes", "Resumen de la sesión")}>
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
          {assisted > 0 && " · " + assisted + t(" with help", " con ayuda")}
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
