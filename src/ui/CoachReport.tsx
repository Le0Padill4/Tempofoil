import { useMemo, useState } from "react";
import { ArrowRight, ScanEye } from "lucide-react";
import type { Profile } from "../application/profile";
import { personalCoach, type Advice } from "../application/personalCoach";
import type { Interval } from "../domain/personalCoach";
import type { Report } from "../domain/learning";
import type { Color, Exercise, Lang } from "../domain/courses";
import type { Game } from "../domain/game";
import { notation } from "../domain/notation";
import { lookup, continuations } from "../infrastructure/eco";
import { tr } from "./Practice";
import "./coach-report.css";

const catalog = { lookup, continuations };
export function adviceTitle(pick: Advice, lang: Lang, san: Lang = "en") {
  const t = tr(lang);
  const names = {
    mate: t("Find the mate in one", "Encuentra el mate en una"),
    check: t("Look for a stronger check", "Busca un jaque más fuerte"),
    capture: t("Compare captures", "Compara las capturas"),
    promotion: t("Choose a promotion", "Elige la promoción"),
    improve: t("Revisit a missed decision", "Revisa una decisión difícil"),
    review: t("Recall without a hint", "Recuerda sin pistas"),
    opening: pick.label?.[lang],
    response: t("Respond to ", "Responde a ") + notation(pick.move ?? "", san),
  };
  return names[pick.kind];
}
export function CoachReport({
  p,
  rows,
  start,
  open,
  side = "both",
  compact = false,
}: {
  p: Profile;
  rows: Report[];
  start: (items: Exercise[]) => void;
  open?: (g: Game, ply: number) => void;
  side?: Color | "both";
  compact?: boolean;
}) {
  const t = tr(p.lang);
  const [days, set] = useState<Interval>(7);
  const [now] = useState(Date.now);
  const report = useMemo(() => personalCoach(p, rows, catalog, now, days, side), [p, rows, now, days, side]);
  const {
    picks,
    periods: { current: c, previous, delta },
  } = report;
  if (days === 7 && !p.study.history.length && !report.sample && !c.attempts && !picks.length) return null;
  const ratio = (n: number, of: number) => (of ? n + "/" + of : "—");
  const stats = [
    [t("Unassisted first try", "Primer intento sin ayuda"), ratio(c.first, c.attempts)],
    [t("Solved including retries", "Resueltos con reintentos"), ratio(c.completed, c.attempts)],
    [t("With help", "Con ayuda"), ratio(c.assists, c.attempts)],
    [t("Retained on review", "Recordados al repasar"), ratio(c.retained, c.recalls)],
    [
      t("Active time per decision", "Tiempo activo por decisión"),
      c.measured ? Math.round(c.activeSeconds / c.measured) + " s" : "—",
    ],
    [t("Repertoire followed", "Repertorio seguido"), ratio(c.adherent, c.prepared)],
    [t("Played after practice", "Aplicados después de practicar"), ratio(c.applied, c.encounters)],
    [t("Games with verified errors", "Partidas con errores verificados"), ratio(c.errors, c.analyzed)],
  ];
  return (
    <section className="coach-report" aria-label={t("Personal coach", "Entrenador personal")}>
      <header className="row spread">
        <h2>{t("Personal coach", "Entrenador personal")}</h2>
        {!compact && (
          <fieldset className="row" aria-label={t("Report period", "Período del informe")}>
            {([1, 7] as const).map((span) => (
              <button key={span} aria-pressed={days === span} onClick={() => set(span)}>
                {span === 1 ? "24 h" : t("7 days", "7 días")}
              </button>
            ))}
          </fieldset>
        )}
      </header>
      {!compact && (
        <>
          <p>
            {delta === undefined ? (
              t(
                "For a comparison, complete at least five attempts in each period.",
                "Para comparar, haz al menos cinco intentos en cada período.",
              )
            ) : (
              <>
                {" "}
                {delta === 0
                  ? t("First-try accuracy held steady", "Aciertos al primer intento sin cambios")
                  : delta > 0
                    ? t("First-try accuracy rose", "Mejoraste al primer intento")
                    : t("First-try accuracy fell", "Bajaron los aciertos al primer intento")}{" "}
                · {delta > 0 ? "+" : ""}
                {delta} {t("percentage points", "puntos porcentuales")} ·{" "}
                {ratio(previous.first, previous.attempts)} → {ratio(c.first, c.attempts)}
              </>
            )}
          </p>
          {report.challenging || report.needsRecall ? (
            <p>
              {t(
                "Try a short review without hints. The next set has at most two positions.",
                "Prueba un repaso breve sin pistas. La próxima serie tendrá como máximo dos posiciones.",
              )}
            </p>
          ) : report.needsApplication ? (
            <p>
              {t(
                "Rehearse replies to your opponents. Check when another move fits your plan.",
                "Ensaya las respuestas a tus rivales. Comprueba cuándo otra jugada encaja en tu plan.",
              )}
            </p>
          ) : null}
          <details>
            <summary>
              {t("See the evidence", "Ver los datos")} · {c.attempts} {t("attempts", "intentos")} · {c.games}{" "}
              {t("games", "partidas")}
            </summary>
            <dl>
              {stats.map(([label, value]) => (
                <div key={label}>
                  <dt>{label}</dt>
                  <dd>{value}</dd>
                </div>
              ))}
            </dl>
            <small>
              {t(
                "Compared with the previous period of equal length. Only dated, completed games enter these totals. Reviews count due returns to a known decision.",
                "Se compara con el período anterior de igual duración. Solo cuentan partidas con fin conocido. Los repasos miden decisiones ya practicadas que tocaba recordar.",
              )}{" "}
              {t("Decisions with timing", "Decisiones cronometradas")} · {c.measured}.
            </small>
          </details>
        </>
      )}
      {picks.length > 0 ? (
        <>
          <small>
            {t("Based on your practice and selected games", "Según tu práctica y las partidas seleccionadas")}{" "}
            · {t("Latest selection", "Selección reciente")} · {report.sample} {t("games", "partidas")} ·{" "}
            {report.analyzed} {t("analyzed", "analizadas")}
          </small>
          <ol>
            {picks.map((pick) => {
              const source = pick.sources[0];
              const observed = pick.kind === "opening" || pick.kind === "response";
              const label =
                pick.kind === "review"
                  ? t("due or difficult decisions", "decisiones pendientes o difíciles")
                  : observed
                    ? t("selected games", "partidas seleccionadas")
                    : t("analyzed games", "partidas analizadas");
              return (
                <li key={pick.id}>
                  <div>
                    <strong>{adviceTitle(pick, p.lang, p.notationLang ?? "en")}</strong>
                    <small>
                      {pick.color === "w" ? t("White", "Blancas") : t("Black", "Negras")}
                      {pick.kind === "response" && pick.label ? " · " + pick.label[p.lang] : ""} ·{" "}
                      {ratio(pick.count, pick.sample)} {label}
                      {pick.count < 3 ? " · " + t("small sample", "muestra pequeña") : ""}
                    </small>
                    {open && source && (
                      <button
                        className="plain coach-source"
                        onClick={() => open(source.row.game, source.ply)}
                      >
                        <ScanEye size={16} aria-hidden />
                        {t("View decision", "Ver decisión")} · {Math.floor(source.ply / 2) + 1} · vs{" "}
                        {pick.color === "w" ? source.row.game.black : source.row.game.white}
                      </button>
                    )}
                  </div>
                  <button className="coach-launch" onClick={() => start(pick.items)}>
                    {t("Train", "Entrenar")} · {pick.items.length}{" "}
                    {pick.items.length === 1 ? t("position", "posición") : t("positions", "posiciones")} · ≈{" "}
                    {pick.minutes} min <ArrowRight size={16} aria-hidden />
                  </button>
                </li>
              );
            })}
          </ol>
          {!compact && (
            <small>
              {report.estimated
                ? t("Initial estimate per decision", "Estimación inicial por decisión")
                : t("Recent median per decision", "Mediana reciente por decisión")}{" "}
              · {report.seconds} s.{" "}
              {t(
                "We prioritize repeated replies, verified errors and due reviews. Other continuations can be valid.",
                "Priorizamos respuestas frecuentes, errores verificados y repasos pendientes. Otras continuaciones pueden ser válidas.",
              )}
            </small>
          )}
        </>
      ) : (
        <p>
          {t(
            "Analyze a completed game to get targeted practice.",
            "Analiza una partida terminada para obtener ejercicios personalizados.",
          )}
        </p>
      )}
    </section>
  );
}
