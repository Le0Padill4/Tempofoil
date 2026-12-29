import { CoachReport } from "./CoachReport";
import type { Profile } from "../application/profile";
import { useMemo } from "react";
import { observedCoverage } from "../domain/evidence";
import type { PersonalLine } from "../domain/repertoire";
import { PersonalEvidence } from "./PersonalEvidence";
import { OpeningStats } from "./OpeningStats";
import { Diagram } from "./Board";
import { type Visit, useVisit } from "./listVisit";
import { ArrowRight, ChartNoAxesCombined, BookOpen, ScanSearch } from "lucide-react";
import type { Analysis } from "../domain/analysis";
import type { Game } from "../domain/game";
import type { Exercise, Lang } from "../domain/courses";
import { aggregate, controlGroup, groups, monthly, repeatedFirst } from "../domain/insights";
import { type Report, type Study, rank } from "../domain/learning";
import { Filter, filter } from "./Games";

type Props = {
  p: Profile;
  onSession: (items: Exercise[]) => void;
  visit: Visit;
  rows: Report[];
  analyses?: Record<string, Analysis>;
  onLine?: (id: string) => void;
  onPlan?: () => void;
  lang: Lang;
  onReview: (g: Game, ply?: number, stage?: "solution") => void;
  onPractice: (q: Exercise) => void;
  memory: Study["memory"];
  lines?: PersonalLine[];
  onImport: () => void;
};

function Meter({ percent }: { percent: number }) {
  return (
    <span className="tf-meter" aria-hidden>
      <span style={{ width: `${percent}%` }} />
    </span>
  );
}

export default function Insights({
  p,
  onSession,
  visit,
  rows,
  analyses = {},
  onLine,
  onPlan,
  lang,
  onReview: open,
  onPractice: practice,
  memory,
  lines = [],
  onImport,
}: Props) {
  const t = (en: string, es: string) => (lang === "es" ? es : en);
  const { filters, setFilters, root, remember } = useVisit(visit);
  const onReview = (game: Game, ply?: number, stage?: "solution") => {
    remember();
    open(game, ply, stage);
  };
  const onPractice = (q: Exercise) => {
    remember();
    practice(q);
  };
  const selected = useMemo(() => {
    const ids = new Set(
      filter(
        rows.map((r) => r.game),
        filters,
      ).map((g) => g.id),
    );
    return rows.filter((r) => ids.has(r.game.id));
  }, [rows, filters]);
  const candidate = rank(selected, memory, Date.now())[0];
  const topSource = candidate && selected.find((r) => r.game.id === candidate.exercise.source)?.game;
  const prep = observedCoverage(selected, lines, memory, Date.now());
  const percentage = prep.total ? Math.round((100 * prep.prepared) / prep.total) : null;
  const fraction = (n: number, d: number) => (d ? n + "/" + d : "—");
  const series = monthly(selected);
  const dates = selected
    .map((r) => r.game.date)
    .filter((d) => d > 0)
    .sort((a, b) => a - b);
  const when = (date: number) =>
    new Date(date).toLocaleDateString(lang, {
      month: "short",
      day: "numeric",
      year: "numeric",
      timeZone: "UTC",
    });
  const controls: Record<string, string> = {
    rapid: t("Rapid", "Rápidas"),
    blitz: t("Blitz", "Relámpago"),
    bullet: t("Bullet", "Bala"),
    classical: t("Classical", "Clásicas"),
    daily: t("Daily", "Por días"),
    "?": t("Unknown", "Sin ritmo"),
  };
  const small = t(
    "Small sample. Treat results as clues.",
    "Muestra pequeña. Toma estos resultados como pistas.",
  );
  const unknown = t("No reliable match", "Sin identificación fiable");
  const side = (g: Game) => (g.color === "w" ? t("White", "Blancas") : t("Black", "Negras"));
  const opponent = (g: Game) => (g.color === "w" ? g.black : g.white);
  const wdl = (subset: Report[]) => {
    const { wins, draws, losses } = aggregate(subset);
    return t(`${wins} W · ${draws} D · ${losses} L`, `${wins} V · ${draws} T · ${losses} D`);
  };
  const branch = (r: Report) => (r.opening ? `${r.opening.eco} · ${r.opening.name}` : unknown);
  const next = t("Practice position", "Practicar posición");
  const source = t("Review game", "Analizar partida");
  return (
    <div ref={root} className="stack tf-insights">
      <h1>{t("Opening insights", "Informe de aperturas")}</h1>
      {selected.length > 0 && (
        <>
          <OpeningStats
            rows={selected}
            analyses={analyses}
            memory={memory}
            history={p.study.history}
            lines={lines}
            san={p.notationLang ?? "en"}
            lang={lang}
            onPractice={onPractice}
            onReview={onReview}
            onLine={
              onLine &&
              ((id) => {
                remember();
                onLine(id);
              })
            }
            onPlan={
              onPlan &&
              (() => {
                remember();
                onPlan();
              })
            }
          >
            {candidate && topSource ? (
              <section className="stack tf-next">
                <div className="row">
                  <BookOpen size={20} aria-hidden />
                  <h2>{t("Recommended practice", "Práctica recomendada")}</h2>
                </div>
                <div className="tf-focus">
                  <Diagram fen={candidate.exercise.fen} color={topSource.color} />
                  <div>
                    <small>
                      {side(topSource)} · {candidate.count}/{selected.length} {t("games", "partidas")}
                    </small>
                    <strong>{candidate.exercise.title[lang]}</strong>
                    {candidate.exercise.detail[lang]}
                  </div>
                </div>
                <details className="tf-why">
                  <summary>{t("Why this position?", "¿Por qué esta posición?")}</summary>
                  <p>
                    {selected.length === 1
                      ? t(
                          "This position came up in your selected game.",
                          "Este ejercicio se detectó en la partida seleccionada.",
                        )
                      : t(
                          `This drill was suggested in ${candidate.count} of ${selected.length} games.`,
                          `Este ejercicio se detectó en ${candidate.count} de ${selected.length} partidas.`,
                        )}{" "}
                    {candidate.depth
                      ? t(
                          `Estimated loss of ${candidate.loss.toFixed(1)} points at depth ${candidate.depth}.`,
                          `Pérdida estimada de ${candidate.loss.toFixed(1)} puntos a profundidad ${candidate.depth}.`,
                        )
                      : t(
                          "A repertoire suggestion. Other moves can be just as sound.",
                          "Una sugerencia de repertorio. Otras jugadas pueden ser igual de válidas.",
                        )}
                  </p>

                  <small>
                    {t(
                      "We weigh frequency, recency, engine evidence and due reviews. Loss measures expected points dropped out of 100.",
                      "Pesan la frecuencia, la fecha, el análisis y los repasos pendientes. La pérdida mide los puntos esperados perdidos sobre 100.",
                    )}
                  </small>
                </details>
                <div className="row tf-try">
                  <button className="primary" onClick={() => onPractice(candidate.exercise)}>
                    {next}
                    <ArrowRight size={17} aria-hidden />
                  </button>
                  <button onClick={() => onReview(topSource, candidate.exercise.ply)}>
                    {source} · vs {opponent(topSource)}
                  </button>
                </div>
              </section>
            ) : (
              <section className="tf-next stack">
                <h2>{t("Recommended practice", "Práctica recomendada")}</h2>
                <p>
                  {selected.every((r) => analyses[r.game.id])
                    ? t(
                        "No verified mistake here. Train a line you play often.",
                        "No hay un error confirmado aquí. Practica una línea habitual.",
                      )
                    : t(
                        "Analyze a game to uncover practice positions.",
                        "Analiza una partida para encontrar posiciones de práctica.",
                      )}
                </p>
                <div>
                  {selected.every((r) => analyses[r.game.id]) ? (
                    <a className="train-report" href="#training">
                      {t("Train from my games", "Entrenar con mis partidas")}
                    </a>
                  ) : (
                    <button onClick={() => onReview(selected[0].game)}>{source}</button>
                  )}
                </div>
              </section>
            )}
          </OpeningStats>
          <PersonalEvidence
            p={p}
            rows={selected}
            analyses={analyses}
            open={onReview}
            start={(items) => {
              remember();
              onSession(items);
            }}
          />
        </>
      )}
      {rows.length === 0 ? (
        <section className="panel stack">
          <h2>{t("Discover your opening patterns", "Descubre tus patrones de apertura")}</h2>
          <p>
            {t(
              "Import completed games to see how often you face each line and where to start practicing.",
              "Importa partidas terminadas para ver con qué frecuencia encuentras cada variante y qué practicar primero.",
            )}
          </p>
          <div>
            <button className="primary" onClick={onImport}>
              {t("Import games", "Importar partidas")}
              <ArrowRight size={17} aria-hidden />
            </button>
          </div>
        </section>
      ) : (
        <section className="stack tf-sample">
          <div className="row">
            <strong>
              {selected.length}/{rows.length}{" "}
              {rows.length === 1 ? t("game", "partida") : t("games", "partidas")}
            </strong>
            {rows.every((r) => r.game.provider === "demo") && (
              <small>{t("Demo history", "Historial demo")}</small>
            )}
            <span className="muted">{wdl(selected)}</span>
          </div>
          <Filter filters={filters} onChange={setFilters} lang={lang} />
          {selected.length === 0 ? (
            <p>{t("No games match these filters.", "Ninguna partida coincide con estos filtros.")}</p>
          ) : (
            <>
              <div className="sample-range">
                <strong>
                  {dates.length
                    ? [when(dates[0]), ...(dates.at(-1) !== dates[0] ? [when(dates.at(-1) ?? 0)] : [])].join(
                        " – ",
                      ) + " UTC"
                    : t("No dates", "Sin fechas")}
                </strong>
                {dates.length > 0 && dates.length < selected.length && (
                  <small>
                    {" "}
                    + {selected.length - dates.length} {t("undated", "sin fecha")}
                  </small>
                )}
                <p>
                  {groups(selected, (r) => controlGroup(r.game.timeControl))
                    .map(([name, items]) => controls[name] + " · " + items.length)
                    .join("   /   ")}
                </p>
              </div>
              <div className="tf-coverage">
                <div>
                  <small>{t("Repertoire coverage", "Cobertura del repertorio")}</small>
                  <strong>{percentage === null ? "—" : percentage + "%"}</strong>
                </div>
                <div>
                  <Meter percent={percentage || 0} />
                  <small className="muted">
                    {fraction(prep.prepared, prep.total)}{" "}
                    {t(
                      "decisions prepared, counting the first ten moves and later repertoire positions.",
                      "decisiones preparadas entre tus diez primeras jugadas y las posiciones posteriores de tu repertorio.",
                    )}
                  </small>
                </div>
              </div>
              <details>
                <summary>{t("Preparation and recall", "Preparación y memoria")}</summary>
                <p>
                  {t("Following your repertoire", "Seguimiento del repertorio")} ·{" "}
                  {fraction(prep.adherent, prep.prepared)}
                </p>
                <p>
                  {t("Starter course coverage", "Cobertura del curso inicial")} ·{" "}
                  {fraction(prep.course, prep.total)}
                </p>
                <p>
                  {t("Recognized games", "Partidas reconocidas")} · {fraction(prep.recognized, prep.games)}
                </p>
                <p>
                  {t(
                    "Unprepared positions after an opponent response",
                    "Posiciones sin preparar tras una respuesta rival",
                  )}{" "}
                  · {fraction(prep.unprepared, prep.observed)}
                </p>
                <p>
                  {t(
                    "Opening cards with a 14+ day review interval",
                    "Tarjetas con intervalo de repaso de 14 días o más",
                  )}{" "}
                  · {fraction(prep.mastered, prep.cards)} · {t("Due", "Pendientes")} ·{" "}
                  {fraction(prep.due, prep.cards)}
                </p>
                <small>
                  {t(
                    "Preparation is measured in filtered games. Recall includes all your opening cards.",
                    "La preparación se mide en las partidas filtradas. La memoria incluye todas tus tarjetas de apertura.",
                  )}
                </small>
              </details>
              {selected.length < 10 && <small className="muted">{small}</small>}
            </>
          )}
        </section>
      )}
      <CoachReport
        p={p}
        rows={selected}
        open={onReview}
        side={filters.color === "b" || filters.color === "w" ? filters.color : "both"}
        start={(items) => {
          remember();
          onSession(items);
        }}
      />
      {selected.length > 0 && (
        <>
          <div className="tf-sides">
            {(["w", "b"] as const).map((color) => {
              const subset = selected.filter((r) => r.game.color === color);
              if (!subset.length) return null;
              const families = groups(subset, (r) => r.opening?.family || unknown);
              return (
                <section className="stack" key={color}>
                  <h2>
                    <span aria-hidden="true" className={"tf-dot " + color} />
                    {color === "w" ? t("As White", "Con blancas") : t("As Black", "Con negras")} ·{" "}
                    {subset.length}
                  </h2>
                  <small className="muted">
                    {t(
                      "Wins · Draws · Losses. Expand a family to see variations.",
                      "Victorias · Tablas · Derrotas. Abre una familia para ver variantes.",
                    )}
                  </small>
                  <div>
                    {families.map(([family, items]) => {
                      const percent = Math.round((items.length / subset.length) * 100);
                      return (
                        <details key={family} className="tf-family">
                          <summary>
                            <strong>{family}</strong>
                            <span className="tf-details">
                              <span>
                                {items.length}/{subset.length} · {percent}%
                              </span>
                              <span>{wdl(items)}</span>
                            </span>
                            <Meter percent={percent} />
                          </summary>
                          {groups(items, branch).map(([title, matches]) => (
                            <div key={title} className="tf-branch">
                              <strong>{title}</strong>
                              <small>
                                {matches.length} · {wdl(matches)}
                              </small>
                              <div className="row">
                                {matches.map(({ game: g, errors }) => (
                                  <button
                                    key={g.id}
                                    onClick={() => onReview(g, errors[0] ? errors[0].ply - 1 : undefined)}
                                  >
                                    {source} · vs {opponent(g)} · {g.timeControl} {g.date ? when(g.date) : ""}
                                  </button>
                                ))}
                              </div>
                            </div>
                          ))}
                        </details>
                      );
                    })}
                  </div>
                </section>
              );
            })}
          </div>
          <section className="panel stack">
            <div className="row">
              <ScanSearch size={20} aria-hidden />
              <h2>{t("Recurring decisions", "Decisiones recurrentes")}</h2>
            </div>
            {(["error", "departure"] as const).map((mode) => {
              const repeated = repeatedFirst(selected, mode);
              return (
                <div key={mode} className="tf-decision">
                  <strong>
                    {mode === "error"
                      ? t("First opening error", "Primer error de apertura")
                      : t("First repertoire change", "Primer desvío del repertorio")}
                  </strong>
                  {repeated ? (
                    <>
                      <p>
                        {side(repeated.row.game)} · {branch(repeated.row)} ·{" "}
                        {Math.floor(repeated.ply / 2) + 1}
                        {repeated.row.game.color === "w" ? "." : "…"} {repeated.move}
                      </p>
                      <small>
                        {repeated.count}/{selected.length}{" "}
                        {t("games in this sample", "partidas de la muestra")}
                      </small>
                      <div className="row">
                        <button onClick={() => onReview(repeated.row.game, repeated.ply)}>{source}</button>
                        {mode === "departure" && repeated.row.departure && (
                          <button
                            onClick={() => {
                              if (repeated.row.departure) onPractice(repeated.row.departure);
                            }}
                          >
                            {next}
                          </button>
                        )}
                      </div>
                    </>
                  ) : (
                    <small className="muted">
                      {mode === "error"
                        ? t(
                            "No repeated first error in the available analyses.",
                            "No hay un primer error repetido en los análisis disponibles.",
                          )
                        : t("No repeated first departure found.", "No hay un primer desvío repetido.")}
                    </small>
                  )}
                </div>
              );
            })}
          </section>
          {series.length > 0 && (
            <section className="panel stack">
              <div className="row">
                <ChartNoAxesCombined size={20} aria-hidden />
                <h2>{t("Monthly score", "Puntuación mensual")}</h2>
              </div>
              <small className="muted">
                {t(
                  "One point per win and half per draw, divided by games played. Up to six months with dated games.",
                  "Un punto por victoria y medio por tablas, dividido por partidas. Hasta seis meses con partidas fechadas.",
                )}
              </small>
              {series.map((s) => (
                <div className="tf-month" key={s.period}>
                  <span>
                    {new Date(`${s.period}-01T00:00:00Z`).toLocaleDateString(lang, {
                      month: "short",
                      year: "numeric",
                      timeZone: "UTC",
                    })}{" "}
                    · {s.size} {t("games", "partidas")}
                  </span>
                  <Meter percent={s.score || 0} />
                  <strong>{s.score}%</strong>
                </div>
              ))}
            </section>
          )}
        </>
      )}
    </div>
  );
}
