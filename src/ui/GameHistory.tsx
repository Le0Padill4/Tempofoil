import { ArrowRight, CheckCheck, ExternalLink, SlidersHorizontal } from "lucide-react";
import { gamePace } from "./GameFacts";
import { RatingLine } from "./GameRating";
import { useState } from "react";
import type { Game } from "../domain/game";
import type { Lang } from "../domain/courses";
import { reportStage, type Analysis } from "../domain/analysis";
import type { Visit, useVisit, HistoryOrder } from "./listVisit";
import { type Filters, filter, initialFilters } from "../domain/insights";
export { type Filters, filter, initialFilters };

export function Filter({
  lang,
  filters: f,
  onChange,
}: {
  lang: Lang;
  filters: Filters;
  onChange: (f: Filters) => void;
}) {
  const t = (en: string, es: string) => (lang === "es" ? es : en);
  const any = t("Any", "Todos");
  const change = (key: keyof Filters, value: string) =>
    onChange({ ...f, [key]: key === "limit" ? Number(value) : value });
  function select(key: keyof Filters, title: string, options: string[][]) {
    return (
      <label>
        {title}
        <select value={f[key]} onChange={(event) => change(key, event.target.value)}>
          {options.map(([value, name]) => (
            <option value={value} key={value}>
              {name}
            </option>
          ))}
        </select>
      </label>
    );
  }
  const active = Object.keys(f).filter(
    (key) => f[key as keyof Filters] !== initialFilters[key as keyof Filters],
  ).length;
  return (
    <details className="tf-filter">
      <summary>
        <SlidersHorizontal size={17} aria-hidden="true" /> {t("Filters", "Filtros")}
        {active ? ` (${active})` : ""}
      </summary>
      <div className="tf-fields">
        {select("limit", t("Latest", "Últimas"), [
          ["20", "20"],
          ["50", "50"],
          ["100", "100"],
          ["0", t("All", "Todas")],
        ])}
        {select("color", t("Your color", "Tu color"), [
          ["", any],
          ["w", t("White", "Blancas")],
          ["b", t("Black", "Negras")],
        ])}
        {select("rated", t("Format", "Formato"), [
          ["", any],
          ["rated", t("Rated", "Puntuadas")],
          ["casual", t("Casual", "Amistosas")],
        ])}
        {select("time", t("Time control", "Ritmo"), [
          ["", any],
          ["bullet", t("Bullet", "Bala")],
          ["blitz", t("Blitz", "Relámpago")],
          ["rapid", t("Rapid", "Rápidas")],
          ["classical", t("Classical", "Clásicas")],
          ["daily", t("Daily", "Por días")],
          ["?", t("Unknown", "Desconocido")],
        ])}
        {select("source", t("Source", "Origen"), [
          ["", any],
          ["chess.com", "Chess.com"],
          ["lichess", "Lichess"],
          ["pgn", "PGN"],
          ["demo", "Demo"],
        ])}
        <label>
          {t("From (UTC)", "Desde (UTC)")}
          <input
            type="date"
            value={f.from}
            max={f.to || undefined}
            onChange={(ev) => change("from", ev.target.value)}
          />
        </label>
        <label>
          {t("To (UTC)", "Hasta (UTC)")}
          <input
            type="date"
            value={f.to}
            min={f.from || undefined}
            onChange={(ev) => change("to", ev.target.value)}
          />
        </label>
        <button disabled={!active} onClick={() => onChange(initialFilters)}>
          {t("Clear filters", "Quitar filtros")}
        </button>
      </div>
    </details>
  );
}

export const source = { "chess.com": "Chess.com", lichess: "Lichess", pgn: "PGN", demo: "Demo" };

type Props = {
  lang: Lang;
  games: Game[];
  visit: Visit;
  history: ReturnType<typeof useVisit>;
  local: boolean;
  analyzed: string[];
  analyses?: Record<string, Analysis>;
  opening: (g: Game) => string;
  onReview: (g: Game) => void;
};

export function GameHistory({
  lang,
  games,
  visit,
  history,
  local,
  analyzed,
  analyses,
  opening,
  onReview,
}: Props) {
  const t = (en: string, es: string) => (lang === "es" ? es : en);
  const { filters, setFilters, remember } = history;
  const [visible, setVisible] = useState(visit.visible ?? 20);
  const [order, setOrder] = useState<HistoryOrder>(visit.order ?? "recent");
  const ready = new Set(analyzed);
  const shown = filter(games, filters);
  const score = (g: Game) => analyses?.[g.id]?.accuracy[g.color] ?? 101;
  if (order === "earliest") shown.sort((a, b) => (a.date || Infinity) - (b.date || Infinity));
  if (order === "pending") shown.sort((a, b) => Number(ready.has(a.id)) - Number(ready.has(b.id)));
  if (order === "accuracy") shown.sort((a, b) => score(a) - score(b));
  const completed = shown.filter((g) => ready.has(g.id)).length;
  const gameList = shown.slice(0, visible);
  const results = { win: t("Win", "Victoria"), draw: t("Draw", "Tablas"), loss: t("Loss", "Derrota") };
  return (
    <section className="stack tf-game-history">
      <h2>
        {t("History", "Historial")} · {shown.length}/{games.length}
      </h2>
      {shown.length > 0 && (
        <div className="history-order">
          <div>
            <small>
              {t("Analyzed", "Analizadas")} · {completed}/{shown.length}
            </small>
            <progress
              value={completed}
              max={shown.length}
              aria-label={t("Analysis progress", "Progreso de análisis")}
            />
          </div>
          <select
            value={order}
            aria-label={t("Sort games", "Ordenar partidas")}
            onChange={(e) => {
              setOrder(e.target.value as HistoryOrder);
              setVisible(20);
            }}
          >
            <option value="recent">{t("Newest first", "Más recientes")}</option>
            <option value="earliest">{t("Oldest first", "Más antiguas")}</option>
            <option value="pending">{t("Pending first", "Pendientes primero")}</option>
            <option value="accuracy">{t("Lowest accuracy", "Menor precisión")}</option>
          </select>
        </div>
      )}
      <Filter
        lang={lang}
        filters={filters}
        onChange={(f) => {
          setFilters(f);
          setVisible(20);
        }}
      />
      {gameList.length === 0 && (
        <p className="muted">
          {games.length
            ? t("No matches. Adjust your filters.", "Sin coincidencias. Ajusta los filtros.")
            : t(
                "Import a game or load the demo to start.",
                "Importa una partida o carga la demo para comenzar.",
              )}
        </p>
      )}
      <div>
        {gameList.map((g) => {
          const report = analyses?.[g.id];
          const measured = report?.accuracy[g.color];
          const serious = report?.moves.filter(
            (m) =>
              m.color === g.color &&
              m.checked &&
              m.grade !== "uncertain" &&
              m.classification &&
              ["mistake", "blunder", "miss"].includes(m.classification),
          ).length;
          const white = g.color === "w";
          const opponent = white ? g.black : g.white;
          const rating = white ? g.blackRating : g.whiteRating;
          const result = g.result === "1/2-1/2" ? "draw" : (g.result === "1-0") === white ? "win" : "loss";
          return (
            <article key={g.id} className="tf-game">
              <div className="tf-game-title">
                <strong>
                  {white ? t("White", "Blancas") : t("Black", "Negras")} · vs {opponent}
                  {rating ? ` (${rating})` : ""}
                </strong>
                <span>{opening(g)}</span>
                <span className="tf-grade">
                  {!ready.has(g.id)
                    ? t("Awaiting analysis", "Sin analizar")
                    : reportStage(report) === "preliminary"
                      ? t("Preliminary", "Preliminar")
                      : reportStage(report) === "insufficient"
                        ? t("Partial verification", "Verificación parcial")
                        : t("Analyzed", "Analizada")}
                  {measured != null && " · " + t("Your accuracy", "Tu precisión") + " " + measured + "%"}
                  {!!serious && " · " + t("Critical mistakes", "Errores críticos") + " " + serious}
                </span>
                <RatingLine game={g} analysis={report} lang={lang} />
                <small className="muted">
                  {source[g.provider]} ·{" "}
                  {g.date
                    ? new Date(g.date).toLocaleDateString(lang, { timeZone: "UTC" })
                    : t("No date", "Sin fecha")}{" "}
                  · {gamePace(g, lang)}{" "}
                  {g.rated === true
                    ? t("· Rated", "· Puntuada")
                    : g.rated === false
                      ? t("· Casual", "· Amistosa")
                      : ""}
                </small>
              </div>
              <span className={`tf-outcome ${result}`}>
                {results[result]} · {g.result}
              </span>
              <div className="row">
                {g.url && (
                  <a
                    className="tf-out"
                    href={g.url}
                    target="_blank"
                    rel="noreferrer"
                    aria-label={t("Original game", "Partida original")}
                  >
                    <ExternalLink size={18} aria-hidden />
                  </a>
                )}
                <button
                  title={ready.has(g.id) ? t("Analyzed", "Analizada") : undefined}
                  onClick={() => {
                    remember({ visible, pgn: local, order });
                    onReview(g);
                  }}
                >
                  {ready.has(g.id) ? (
                    <CheckCheck size={17} aria-hidden="true">
                      <title>{t("Analyzed", "Analizada")}</title>
                    </CheckCheck>
                  ) : null}
                  {t("Review", "Analizar")}
                  <ArrowRight size={17} aria-hidden />
                </button>
              </div>
            </article>
          );
        })}
      </div>
      {visible < shown.length && (
        <button onClick={() => setVisible((v) => v + 20)}>{t("Show more games", "Ver más partidas")}</button>
      )}
    </section>
  );
}
