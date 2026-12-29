import { useMemo } from "react";
import { ChevronDown, ScanSearch } from "lucide-react";
import type { Analysis } from "../domain/analysis";
import type { Lang } from "../domain/courses";
import { concepts, recurringPatterns, type Recurrence } from "../domain/error-patterns";
import type { Game } from "../domain/game";
import type { Report } from "../domain/learning";
import { notation, notationText } from "../domain/notation";
import { isBookMove, lookup } from "../infrastructure/eco";
import { MoveClassificationBadge } from "./MoveClassificationBadge";

interface Props {
  rows: Report[];
  analyses: Record<string, Analysis>;
  lang: Lang;
  san: Lang;
  review: (g: Game, ply: number, stage?: "solution") => void;
  play: (g: Game, ply: number) => void;
}
export function ErrorPatterns({ rows, analyses, lang, san, review, play }: Props) {
  const result = useMemo(
    () =>
      recurringPatterns(rows, analyses, isBookMove, (fen) =>
        lang === "es" ? lookup(fen)?.familyEs : lookup(fen)?.family,
      ),
    [rows, analyses, lang],
  );
  const t = (en: string, es: string) => (lang === "es" ? es : en);
  const title = (p: Recurrence) => {
    if (p.concept) return concepts[p.concept][lang] + (p.family ? " · " + p.family : "");
    if (p.items.every((i) => i.m.best.endsWith("#"))) return t("Missed mate in one", "Omites mate en una");
    const tag = [...p.items[0].tags].find((tag) => p.items.every((i) => i.tags.has(tag)));
    return tag
      ? concepts[tag][lang]
      : t("Repeated move", "Jugada repetida") + " · " + notation(p.items[0].m.san, san);
  };
  const first = result.exact[0] ?? result.thematic[0];
  const count = (p: Recurrence) => p.items.length + "/" + result.sample;
  function occurrence(p: Recurrence) {
    const { m, game } = p.items[0];
    const index = m.ply - 1;
    const line = (m.playedPV ?? [])
      .slice(0, 4)
      .map((s) => notation(s, san))
      .join(" ");
    const { change } = p;
    const ratio = (n: { n: number; total: number }) => n.n + "/" + n.total;
    return (
      <article key={p.key} className="os-occurrence">
        <div className="row">
          {m.classification && <MoveClassificationBadge kind={m.classification} lang={lang} size={22} />}
          <strong>{title(p)}</strong>
        </div>
        <small>
          {count(p)} {t("analyzed games", "partidas analizadas")} · {p.positions}{" "}
          {p.positions === 1 ? t("position", "posición") : t("positions", "posiciones")}
        </small>
        <p>
          {t("Average loss", "Pérdida media")} · {p.mean.toFixed(1)}/100{" "}
          {t("expected points", "puntos esperados")}
        </p>
        <small>
          {p.verified
            ? t("Rechecked at depth 8 or more", "Verificado a profundidad 8 o mayor")
            : t("Initial analysis, depth 6 or more", "Análisis inicial a profundidad 6 o mayor")}
        </small>
        {line && m.playedPV && m.playedPV.length > 1 && (
          <p>
            {t("Engine line after your move", "Línea del motor tras tu jugada")} · {line}
          </p>
        )}
        <div className="row">
          <button className="os-retry" onClick={() => play(game, index)}>
            {t("Practice this problem", "Practicar este problema")}
          </button>
          <button className="os-solution plain" onClick={() => review(game, index, "solution")}>
            {t("Show best move", "Ver mejor jugada")}
          </button>
        </div>
        <details className="os-more">
          <summary>
            {t("Examples and solutions", "Ver ejemplos y soluciones")} · {p.items.length}
          </summary>
          {p.items.map(({ game: g, m: move }) => (
            <div key={g.id} className="os-example">
              <strong>
                vs {g.color === "w" ? g.black : g.white} ·{" "}
                {g.date ? new Date(g.date).toLocaleDateString(lang, { timeZone: "UTC" }) : g.timeControl}
              </strong>
              <p>
                {move.fen.split(" ")[5]}
                {move.color === "w" ? "." : "…"} {notation(move.san, san)} · {t("Better", "Mejor")}{" "}
                {notation(move.best, san)}
              </p>
              <small>{notationText((move.tactical ?? move.explanation)[lang], san)}</small>
              <div className="row">
                <button onClick={() => review(g, move.ply - 1)}>{t("View game", "Ver partida")}</button>
                <button onClick={() => play(g, move.ply - 1)}>{t("Retry", "Reintentar")}</button>
                <button className="plain" onClick={() => review(g, move.ply - 1, "solution")}>
                  {t("Show best move", "Ver mejor jugada")}
                </button>
              </div>
            </div>
          ))}
        </details>
        <small>
          {change
            ? t(
                `Earlier games ${ratio(change.before)} · recent ${ratio(change.now)}`,
                `Partidas anteriores ${ratio(change.before)} · recientes ${ratio(change.now)}`,
              )
            : t(
                "Trends need two periods of at least five dated games.",
                "La tendencia requiere dos períodos de al menos cinco partidas con fecha.",
              )}
        </small>
      </article>
    );
  }
  function section(title: string, items: Recurrence[]) {
    return (
      <section>
        <h3>{title}</h3>
        {!items.length && <small>{t("No confirmed recurrence.", "Sin repetición confirmada.")}</small>}
        {items.slice(0, 2).map(occurrence)}
        {items.length > 2 && (
          <details className="os-more">
            <summary>
              {t("More patterns", "Más patrones")} · {items.length - 2}
            </summary>
            {items.slice(2).map(occurrence)}
          </details>
        )}
      </section>
    );
  }
  return (
    <details className="os-head os-errors">
      <summary>
        <ScanSearch size={20} aria-hidden />
        <span>
          <strong>{t("Frequent mistakes", "Errores frecuentes")}</strong>
          <small>
            {first
              ? title(first)
              : result.sample
                ? t("No confirmed recurrence", "Sin repetición confirmada")
                : t("No analysis yet", "Pendiente de análisis")}
          </small>
        </span>
        <span className="os-count">{first ? count(first) : result.sample ? "0/" + result.sample : "—"}</span>
        <ChevronDown size={18} aria-hidden />
      </summary>
      <div className="os-body">
        <small>
          {t(
            "One case per game. Themes require different positions and can overlap. A game’s result does not establish the cause.",
            "Un caso por partida. Los temas exigen posiciones distintas y pueden coincidir. El resultado de la partida no indica la causa.",
          )}
        </small>
        {section(t("Same position and move", "Misma posición y jugada"), result.exact)}
        {section(t("Themes in different positions", "Temas en posiciones distintas"), result.thematic)}
      </div>
    </details>
  );
}
