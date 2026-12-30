import { useMemo } from "react";
import { relativePerformance, type PersonalReports } from "../domain/performance";
import { RatingLine, speedLabel } from "./GameRating";
import type { Analysis } from "../domain/analysis";
import type { Game } from "../domain/game";
import type { Lang } from "../domain/courses";

type Props = {
  game: Game;
  analysis?: Analysis;
  history?: PersonalReports & { elo?: number; ratingKnown?: boolean };
  lang: Lang;
  compact?: boolean;
};

export function Performance({ game, analysis, history, lang, compact }: Props) {
  const result = useMemo(() => relativePerformance(game, analysis, history), [game, analysis, history]);
  const t = (es: string, en: string) => (lang === "es" ? es : en);
  const label = {
    short: t("Partida muy breve", "Very short game"),
    bot: t("Partida de ejemplo o contra un bot", "Sample game or bot opponent"),
    history: t("Faltan partidas comparables", "More comparable games needed"),
    unknown: t("Falta el ritmo o el jugador", "Missing time control or player"),
    undated: t("Falta una fecha fiable", "No reliable date"),
    evidence: t("Faltan decisiones analizadas", "More decisions needed"),
    match: t("Pocas posiciones comparables", "Too few comparable positions"),
    higher: t("Por encima de tu media", "Above your average"),
    similar: t("En tu nivel habitual", "Close to your average"),
    lower: t("Por debajo de tu media", "Below your average"),
  }[result.status];
  if (compact)
    return (
      <>
        <RatingLine game={game} analysis={analysis} lang={lang} />
        {result.loss !== undefined && (
          <span className="tf-relative-compact">
            {t("Rendimiento", "Performance")} · {label}
          </span>
        )}
      </>
    );
  const speed = speedLabel(result.speed, lang);
  const recorded = game.color === "w" ? game.whiteRating : game.blackRating;
  const number = (value: number) =>
    value.toLocaleString(lang, { minimumFractionDigits: 1, maximumFractionDigits: 1 });
  return (
    <section className="tf-relative stack">
      <strong>{t("Rendimiento estimado de esta partida", "Estimated performance in this game")}</strong>
      <div>
        {label}
        {speed && " · " + speed}
      </div>
      {result.loss !== undefined && result.usual !== undefined ? (
        <p>
          {t(
            `En ${result.compared} decisiones comparables perdiste ${number(result.loss)} puntos de cada 100 por jugada. Tu media en ${result.previous} partidas anteriores del mismo ritmo es ${number(result.usual)}. Menos es mejor.`,
            `Across ${result.compared} comparable decisions you lost ${number(result.loss)} points out of 100 per move. Your average across ${result.previous} previous games at this speed is ${number(result.usual)}. Lower is better.`,
          )}
        </p>
      ) : result.status === "history" ? (
        <small>
          {t(
            `${result.previous} de 5 partidas previas del mismo ritmo y jugador con suficiente análisis.`,
            `${result.previous} of 5 earlier games at this speed for the same player with enough analysis.`,
          )}
        </small>
      ) : result.status === "evidence" || result.status === "short" ? (
        <small>
          {t(
            "Se necesitan 10 decisiones con al menos dos opciones evaluadas a profundidad 12 o superior.",
            "At least 10 decisions with two or more options at depth 12 or higher are needed.",
          )}
        </small>
      ) : null}
      {!!analysis?.previousReports?.length && (
        <details>
          <summary>{t("Análisis anteriores", "Earlier reports")}</summary>
          {analysis.previousReports.map((a) => (
            <p key={a.classifier ?? "legacy"}>
              {a.classifier ?? t("Versión anterior", "Legacy")} · D{Math.min(...a.moves.map((m) => m.depth))}{" "}
              · {t("Blancas", "White")} {a.accuracy.w == null ? "—" : a.accuracy.w + "%"} ·{" "}
              {t("Negras", "Black")} {a.accuracy.b == null ? "—" : a.accuracy.b + "%"}
            </p>
          ))}
        </details>
      )}
      <details>
        <summary>{t("Cómo se compara", "How this comparison works")}</summary>
        {!!recorded && (
          <p>
            {t("Rating registrado en la partida", "Recorded game rating")} · {recorded}
            {game.provider === "chess.com"
              ? " · Chess.com"
              : game.provider === "lichess"
                ? " · Lichess"
                : " · PGN"}
          </p>
        )}
        {history?.elo && history.ratingKnown !== false && (
          <p>
            {t("Nivel de aprendizaje configurado", "Configured study level")} · {history.elo}
          </p>
        )}
        <p>
          {t(
            "Comparamos tu pérdida de puntos esperados según la fase y la diferencia entre las dos mejores opciones. Excluimos jugadas forzadas, posiciones decididas y valoraciones inestables.",
            "We compare expected points lost by phase and the gap between the two best options. Forced moves, decided positions and unstable scores are excluded.",
          )}
        </p>
        {result.clocks > 0 && (
          <p>
            {t(
              `Jugaste con poco tiempo en ${result.pressure} de ${result.clocks} decisiones con reloj fiable.`,
              `You were short of time in ${result.pressure} of ${result.clocks} decisions with reliable clocks.`,
            )}
          </p>
        )}
        <small>
          {t(
            "Esta comparación usa tu historial personal. El Elo estimado usa una referencia externa de Lichess.",
            "This comparison uses your personal history. Estimated Elo uses a separate Lichess reference.",
          )}
        </small>
      </details>
    </section>
  );
}
