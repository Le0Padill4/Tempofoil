import { useMemo, type ReactNode } from "react";
import { GraduationCap } from "lucide-react";
import type { Analysis } from "../domain/analysis";
import type { Exercise, Lang } from "../domain/courses";
import type { Game } from "../domain/game";
import type { Report, Study } from "../domain/learning";
import { directDrill, personalStats, type Signal, type PersonalStats } from "../domain/personal-stats";
import { lookup, continuations } from "../infrastructure/eco";
import { MoveClassificationBadge } from "./MoveClassificationBadge";
import { ErrorPatterns } from "./ErrorPatterns";
import { openingFindings, strongestRepertoire } from "../domain/opening-report";
import { OpeningDecisions, openingLabels } from "./OpeningDecisions";
import type { PersonalLine } from "../domain/repertoire";
import "./opening-stats.css";

interface Props {
  rows: Report[];
  analyses: Record<string, Analysis>;
  lang: Lang;
  memory: Study["memory"];
  history: Study["history"];
  lines: PersonalLine[];
  san: Lang;
  children: ReactNode;
  onReview: (game: Game, ply?: number, stage?: "solution") => void;
  onPractice: (exercise: Exercise) => void;
  onLine?: (id: string) => void;
  onPlan?: () => void;
}
const index = { lookup, continuations };
type Sample = PersonalStats["overall"];

export function OpeningStats({
  rows,
  analyses,
  lang,
  memory,
  history,
  lines,
  san,
  children,
  onReview,
  onPractice,
  onLine,
  onPlan,
}: Props) {
  const labels = openingLabels(lang, san);
  const { t, gamesLabel, name, moveName, hunch, side, label } = labels;
  const stats = useMemo(() => personalStats(rows, analyses, index), [rows, analyses]);
  const summary = stats.overall;
  const repertoire = useMemo(() => strongestRepertoire(rows, lines, analyses), [rows, lines, analyses]);
  const findings = useMemo(
    () => openingFindings(stats, analyses, memory, history),
    [stats, analyses, memory, history],
  );
  const split = (m: Sample) =>
    t(
      `${m.winRate}% W · ${m.drawRate}% D · ${m.lossRate}% L`,
      `${m.winRate}% V · ${m.drawRate}% T · ${m.lossRate}% D`,
    );
  const evaluation = (m: Sample) =>
    m.meanCp === null
      ? "—"
      : (m.meanCp > 0 ? "+" : "") +
        (m.meanCp / 100).toLocaleString(lang, { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const play = (game: Game, ply: number) => {
    const drill = directDrill(game, ply, analyses, index);
    if (drill) onPractice(drill);
    else onReview(game, ply);
  };
  const evidence = (s: Sample) => (
    <small>
      {split(s)}
      {s.accuracy !== null && " · " + t("Accuracy ", "Precisión ") + s.accuracy + "% (" + s.graded + ")"}
    </small>
  );

  function performance(title: string, items: PersonalStats["ratings"], color = false) {
    return (
      <section className="os-results">
        <h3>{title}</h3>
        {items.map((m) => (
          <div key={m.label}>
            <span>
              {color ? side(m.label) : m.label === "?" ? t("Unknown", "Sin Elo") : m.label}{" "}
              <small>· {m.size}</small>
            </span>
            {evidence(m)}
          </div>
        ))}
      </section>
    );
  }

  function signal(entry: Signal) {
    const { game, index: i, assessment: a } = entry;
    const labelMove = `${a?.fen.split(" ")[5] ?? Math.floor(i / 2) + 1}${game.color === "w" ? "." : "…"} ${moveName(entry.san)}`;
    return (
      <div key={game.id + "-" + i} className="os-signal">
        <span>
          {a?.classification && <MoveClassificationBadge kind={a.classification} lang={lang} size={21} />}
          <b>{labelMove}</b> · {entry.count} {gamesLabel(entry.count)}
        </span>
        <small>
          {side(game.color)} vs {label(game)}
        </small>
        <div className="row">
          {(!a || a.solutions.length > 0) && (
            <button onClick={() => play(game, i)}>{t("Try again", "Reintentar")}</button>
          )}
          <button className="plain" onClick={() => onReview(game, i)}>
            {t("View move", "Ver jugada")}
          </button>
        </div>
      </div>
    );
  }
  function trend(title: string, items: Signal[], empty: string) {
    return (
      <section>
        <h3>{title}</h3>
        {items.length ? items.slice(0, 2).map(signal) : <small>{empty}</small>}
        {items.length > 2 && (
          <details className="os-more">
            <summary>
              {t("Show more", "Mostrar más")} · {items.length - 2}
            </summary>
            {items.slice(2).map(signal)}
          </details>
        )}
      </section>
    );
  }
  const compare = stats.comparison;
  return (
    <div className="os-wrap">
      <div className="os-top">
        <div className="os-brief">
          <div className="os-sample">
            <strong>
              {summary.size} {gamesLabel(summary.size)}
            </strong>{" "}
            · {summary.analyzed}/{summary.size} {t("analyzed", "con análisis")}
            {summary.size < 5 ? " · " + hunch : ""}
          </div>
          <OpeningDecisions
            labels={labels}
            play={play}
            stats={stats}
            analyses={analyses}
            lines={lines}
            onPractice={onPractice}
            onReview={onReview}
            onLine={onLine}
          />
          <ErrorPatterns
            rows={rows}
            analyses={analyses}
            lang={lang}
            san={san}
            review={onReview}
            play={play}
          />
        </div>
        {children}
      </div>
      <details className="os-extra">
        <summary>{t("Strengths, weaknesses and results", "Fortalezas, dificultades y resultados")}</summary>
        <div className="os-highlights">
          <small>
            {t(
              "Results describe games, not causes. Rankings need at least five games per group.",
              "Los resultados describen partidas, sin atribuir causas. Comparamos grupos de cinco o más partidas.",
            )}
          </small>
          {repertoire && (
            <p>
              {t("Strongest saved line", "Mejor línea guardada")} · {repertoire.line.name} ·{" "}
              {repertoire.score}% ({repertoire.size}) · {repertoire.clean}/{repertoire.analyzed}{" "}
              {t("without a graded error in that line", "sin errores evaluados en esa línea")}
            </p>
          )}
          {findings.weakResponse && (
            <p>
              {t("Low score against", "Puntuación baja ante")} {name(findings.weakResponse)} ·{" "}
              {findings.weakResponse.stats.score}% ({findings.weakResponse.stats.size})
            </p>
          )}
          {findings.weak && findings.weak.target.line.id !== findings.weakResponse?.target.line.id && (
            <p>
              {t("Low score", "Puntuación baja")} · {name(findings.weak)} · {findings.weak.stats.score}% (
              {findings.weak.stats.size})
            </p>
          )}
          {findings.high && (
            <p>
              {t(
                "At least ten expected points lost early",
                "Al menos diez puntos esperados perdidos en apertura",
              )}{" "}
              · {name(findings.high.group)} · {findings.high.high}/{findings.high.assessed}
            </p>
          )}
          {findings.strong && (
            <p>
              {t("Strong line", "Línea sólida")} · {name(findings.strong.group)} ·{" "}
              {findings.strong.group.stats.score}% ({findings.strong.group.stats.size})
            </p>
          )}
          {findings.dependable && (
            <p>
              {t("Reliable decisions", "Decisiones fiables")} · {name(findings.dependable.group)} ·{" "}
              {findings.dependable.reliable}/{findings.dependable.assessed}{" "}
              {t("sound moves", "buenas jugadas")}
            </p>
          )}
          {findings.improving && (
            <p>
              {t("Improving score", "Mejora en puntuación")} · {name(findings.improving.group, true)} ·{" "}
              {findings.improving.before}% ({findings.improving.earlier}) → {findings.improving.now}% (
              {findings.improving.recent})
            </p>
          )}
          {findings.color && (
            <p>
              {t("Highest score by color", "Mejor puntuación por color")} · {side(findings.color.label)} ·{" "}
              {findings.color.score}% ({findings.color.size})
            </p>
          )}
          {findings.retainedChoice && (
            <p>
              {t("Decision retained for 14+ days", "Decisión retenida a 14 días")} ·{" "}
              {name(findings.retainedChoice)}
            </p>
          )}
        </div>
        <div className="os-caption">
          {onPlan && (
            <button onClick={onPlan}>
              <GraduationCap size={19} aria-hidden />
              {t("Build my plan", "Crear mi plan")}
            </button>
          )}
        </div>
        <section className="os-analysis">
          <h2>{t("Your opening results", "Tus resultados de apertura")}</h2>
          <small>
            {summary.analyzed}/{summary.size}{" "}
            {summary.size === 1
              ? t("game analyzed", "partida analizada")
              : t("games analyzed", "partidas analizadas")}{" "}
            · {split(summary)}
          </small>
          {summary.analyzed > 0 && (
            <>
              <div className="os-summary">
                <div>
                  <span>{t("Accuracy", "Precisión")}</span>
                  <strong>{summary.accuracy === null ? "—" : summary.accuracy + "%"}</strong>
                  <small>
                    {summary.graded}{" "}
                    {summary.graded === 1
                      ? t("graded move", "jugada evaluada")
                      : t("graded moves", "jugadas evaluadas")}
                  </small>
                </div>
                <div>
                  <span>{t("After move 10", "Media tras 10")}</span>
                  <strong>{evaluation(summary)}</strong>
                  <small>
                    {summary.sampled} {gamesLabel(summary.sampled)}
                  </small>
                </div>
                <div>
                  <span>{t("Misses", "Omisiones")}</span>
                  <strong>{stats.classified ? stats.missCount : "—"}</strong>
                  <small>
                    {stats.classified} {gamesLabel(stats.classified)}
                  </small>
                </div>
              </div>
              <small>
                {t(
                  "Accuracy covers evaluated opening decisions. Mean score in pawns after Black’s tenth move, from your side. Mate and missing evaluations are excluded.",
                  "Precisión de tus decisiones evaluadas en la apertura. La media en peones tras la décima jugada negra se expresa desde tu lado. Se excluyen mates y evaluaciones ausentes.",
                )}
              </small>
            </>
          )}
          <div className="os-pair">
            {performance(t("By color", "Por color"), stats.colors, true)}
            {performance(t("By opponent rating", "Por Elo rival"), stats.ratings)}
          </div>
          {compare ? (
            <div className="os-pair">
              {[compare.best, compare.weak].map((f, i) => (
                <div className="os-family" key={f.name}>
                  <small>
                    {i ? t("Lowest score", "Menor puntuación") : t("Highest score", "Mayor puntuación")} ·{" "}
                    {f.score}% · {f.size} {t("games", "partidas")}
                  </small>
                  <strong>{lang === "es" ? (f.target?.familyEs ?? f.name) : f.name}</strong>
                  {f.target && onLine && (
                    <button onClick={() => onLine(f.target?.id ?? "")}>
                      {t("Explore family", "Explorar familia")}
                    </button>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <small>
              {t(
                "Compare families after five games each in at least two families with different scores.",
                "La comparación requiere al menos dos familias con cinco partidas cada una y puntuaciones distintas.",
              )}
            </small>
          )}
        </section>
        <div className="os-signals">
          {trend(
            t("First exits from theory", "Primeros desvíos teóricos"),
            stats.departures,
            t(
              "No first departures of your own with known alternatives.",
              "No saliste primero de una línea con alternativas conocidas.",
            ),
          )}
          {stats.classified > 0 &&
            trend(
              t("Missed opportunities", "Oportunidades perdidas"),
              stats.misses,
              t(
                "No verified missed wins in this sample.",
                "No se detectaron oportunidades decisivas perdidas.",
              ),
            )}
        </div>
      </details>
    </div>
  );
}
