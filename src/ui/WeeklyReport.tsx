import { useMemo, useState } from "react";
import type { trends, windows } from "../application/trends";
import type { Lang } from "../domain/courses";
import { localName } from "../domain/catalog-names";
import { useLearning } from "./learning/contract";
import { tr } from "./Practice";

type Snapshot = ReturnType<typeof trends>;
type Period = Snapshot["current"];
type Props = { sample: Snapshot; lang: Lang; days: (typeof windows)[number] };

function Interpretation({ sample, lang, days }: Props) {
  const t = tr(lang);
  const [requested, request] = useState(false);
  const input = useMemo(
    () => (requested ? { lang, days, facts: sample.reportFacts() } : undefined),
    [requested, sample, lang, days],
  );
  const report = useLearning("generateWeeklyReport", input);
  if (!report.available) return null;
  if (report.data)
    return (
      <section className="roll-interpretation">
        <p>{report.data.summary}</p>
        {report.data.detail && (
          <details>
            <summary>{t("Details", "Detalles")}</summary>
            {report.data.detail}
          </details>
        )}
      </section>
    );
  if (report.status === "loading")
    return (
      <button onClick={report.cancel}>
        {t("Preparing report · Cancel", "Preparando informe · Cancelar")}
      </button>
    );
  return (
    <div>
      {requested && report.status !== "cancelled" && (
        <small role="status">{t("The coach is unavailable.", "El entrenador no está disponible.")}</small>
      )}
      <button onClick={() => request(!requested)}>
        {requested
          ? t("Close", "Cerrar")
          : t("Ask the coach about these results", "Consultar estos resultados con el entrenador")}
      </button>
    </div>
  );
}

const fraction = (a: number, b: number) => (b ? a + "/" + b : "—");
export function WeeklyReport({ sample, lang, days }: Props) {
  const t = tr(lang);
  const { current, previousPeriod } = sample;
  const frequent = sample.byFamily.filter(
    (x) => x.current.length && x.current.length === sample.byFamily[0].current.length,
  );
  const line = (label: string, value: (p: Period) => string | number) => (
    <tr>
      <th scope="row">{label}</th>
      <td>{value(previousPeriod)}</td>
      <td>{value(current)}</td>
    </tr>
  );
  if (![current, previousPeriod].some((p) => p.rows.length || p.history.length))
    return (
      <section className="roll-summary">
        <p>
          {t(
            "There are no dated games or attempts in either period.",
            "Sin partidas fechadas ni intentos en ambos períodos.",
          )}
        </p>
        <a href="#home">{t("Start training", "Empezar entrenamiento")}</a>
      </section>
    );
  return (
    <section className="roll-summary" aria-label={t("Progress snapshot", "Resumen de progreso")}>
      <table>
        <thead>
          <tr>
            <th scope="col">{t("Last " + days + " days", "Últimos " + days + " días")}</th>
            <th scope="col">{t("Previous", "Anterior")}</th>
            <th scope="col">{t("Current", "Actual")}</th>
          </tr>
        </thead>
        <tbody>
          {line(t("Games analyzed", "Partidas analizadas"), (p) =>
            fraction(p.analyzed.length, p.rows.length),
          )}
          {line(t("Opening accuracy", "Precisión al abrir"), (p) =>
            p.counts.accuracy === null ? "—" : p.counts.accuracy + "% · " + p.counts.opening,
          )}
          {line(t("Errors per decision", "Errores por decisión"), (p) =>
            fraction(p.errors.length, p.moves.length),
          )}
          {line(t("Days trained", "Días de práctica"), (p) => p.activeDays + "/" + days)}
          {line(t("Unaided successes", "Aciertos sin ayuda"), (p) =>
            fraction(p.independent, p.history.length),
          )}
          {line(t("Recall after 24 h", "Recuerdo tras 24 h"), (p) => fraction(p.recalled, p.reviews.length))}
          {line(t("Applied in games", "Aplicadas en partida"), (p) =>
            fraction(p.matches.filter((e) => e.applied).length, p.matches.length),
          )}
        </tbody>
      </table>
      {frequent.length > 0 && (
        <p>
          {frequent.length === 1
            ? t("Most common opening", "Apertura más frecuente")
            : t("Tied for most common", "Empate en frecuencia")}{" "}
          ·{" "}
          {frequent.slice(0, 2).map((group, i) => (
            <strong key={group.name}>
              {i > 0 ? " · " : ""}
              {lang === "es" ? localName(group.name) : group.name}
            </strong>
          ))}
          {frequent.length > 2 &&
            t("and " + (frequent.length - 2) + " more", "y " + (frequent.length - 2) + " más")}{" "}
          ({frequent[0].current.length}/{current.rows.length}
          {frequent.length > 1 ? t(" each", " cada una") : ""})
        </p>
      )}
      <small>
        {t(
          "Compared with the previous " +
            days +
            " days. Accuracy shows the number of decisions. A dash means no sample.",
          "Comparación con los " +
            days +
            " días anteriores. La precisión incluye el número de decisiones. El guion indica que faltan datos.",
        )}
      </small>
      <Interpretation lang={lang} days={days} sample={sample} />
    </section>
  );
}
