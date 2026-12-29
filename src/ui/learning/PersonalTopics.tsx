import { useState } from "react";
import { tr } from "../Practice";
import { useLearning } from "./contract";
import { emptyAcademy, newLesson, storeLesson } from "../../application/academy";
import { learningFacts } from "../../application/integrations/learning-engine/facts";
import type { Report } from "../../domain/learning";
import type { Base } from "../Setup";
import { link } from "./catalog";

export default function PersonalTopics({ p, go, change, rows }: Base & { rows: Report[] }) {
  const t = tr(p.lang);
  const academy = p.academy ?? emptyAcademy;
  const [open, toggle] = useState(false);
  const [conceptId, select] = useState<string>();
  const [prepare, request] = useState(false);
  const authorized = useLearning("evaluateStudentMove").available;
  const evidence = rows.length || p.study.history.length || academy.sessions.length;
  const base = open && evidence ? { lang: p.lang, elo: p.elo, facts: learningFacts(p, rows) } : undefined;
  const patterns = useLearning("detectMistakePatterns", base);
  const concepts = patterns.data?.concepts ?? [];
  const target =
    base && conceptId && concepts.some((c) => c.id === conceptId) ? { ...base, conceptId } : undefined;
  const progress = useLearning("calculateConceptMastery", target);
  const mastery = progress.data;
  const generated = useLearning("generatePersonalExercise", prepare && authorized ? target : undefined);
  function begin() {
    const personal = generated.data;
    if (!personal || !target || !conceptId) return;
    const now = Date.now();
    const id = "personal-" + crypto.randomUUID();
    const title = concepts.find((c) => c.id === conceptId)?.summary;
    if (!title) return;
    const state = newLesson(
      { id, title, version: personal.version ?? "contract-1", concepts: [conceptId] },
      now,
    );
    change({
      lastWorkout: "academy",
      academy: storeLesson(
        academy,
        { ...state, personal, mastery: mastery?.mastery, dueAt: mastery?.dueAt },
        now,
      ),
    });
    go(link(id));
  }
  const personal = academy.sessions.filter((s) => s.personal);
  if (!personal.length && (!patterns.available || !evidence)) return null;
  return (
    <details onToggle={(e) => toggle(e.currentTarget.open)}>
      <summary>{t("Your practice topics", "Tus temas de práctica")}</summary>
      {open && (
        <div className="stack">
          {personal.map((s) => (
            <a key={s.id} className="jump14" href={"#" + link(s.id)}>
              {s.title} · {s.done ? t("Completed", "Completado") : t("Continue", "Continuar")}
            </a>
          ))}
          {patterns.status === "loading" && (
            <progress aria-label={t("Finding patterns", "Buscando patrones")} />
          )}
          {patterns.data && !concepts.length && (
            <p>{t("No patterns identified.", "Sin patrones identificados.")}</p>
          )}
          {concepts.map((c) => (
            <button
              key={c.id}
              aria-pressed={conceptId === c.id}
              onClick={() => {
                select(c.id);
                request(false);
              }}
            >
              {c.summary}
            </button>
          ))}
          {mastery && (
            <p>
              {t("Mastery", "Dominio")} · {mastery.mastery}%
              {mastery.dueAt !== undefined &&
                " · " + t("Review", "Repaso") + " " + new Date(mastery.dueAt).toLocaleDateString(p.lang)}
            </p>
          )}
          {authorized &&
            target &&
            generated.available &&
            (!prepare ? (
              <button onClick={() => request(true)}>{t("Prepare an exercise", "Preparar ejercicio")}</button>
            ) : generated.status === "loading" ? (
              <button
                onClick={() => {
                  generated.cancel();
                  request(false);
                }}
              >
                {t("Cancel", "Cancelar")}
              </button>
            ) : generated.data ? (
              <button className="primary" onClick={begin}>
                {t("Practice this topic", "Practicar este tema")}
              </button>
            ) : (
              <p role="status">{t("Exercise unavailable.", "Ejercicio no disponible.")}</p>
            ))}
        </div>
      )}
    </details>
  );
}
