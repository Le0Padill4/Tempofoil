import { useMemo, useState } from "react";
import type { Profile } from "../application/profile";
import type { Analysis } from "../domain/analysis";
import { copy, type Exercise } from "../domain/courses";
import { concepts } from "../domain/error-patterns";
import type { Game } from "../domain/game";
import { errorSession, learnerPatterns, type Segment } from "../domain/learner-patterns";
import type { Report } from "../domain/learning";
import { exact, isBookMove, lookup } from "../infrastructure/eco";

const catalog = { exact, book: isBookMove, lookup };
const topics = {
  ...concepts,
  isolated: copy("More isolated pawns", "Aumentan tus peones aislados"),
  doubled: copy("More doubled pawns", "Aumentan tus peones doblados"),
  shelter: copy("Fewer pawns protecting the king", "Pierdes cobertura de peones junto al rey"),
  trapped: copy("Your moved piece can be captured", "El rival puede capturar la pieza que acabas de mover"),
  calculation: copy(
    "A later capture in the calculation",
    "Una captura al calcular la segunda respuesta rival",
  ),
};
const groups: Record<string, ReturnType<typeof copy>> = {
  w: copy("White", "Blancas"),
  b: copy("Black", "Negras"),
  opening: copy("Opening", "Apertura"),
  middlegame: copy("Middlegame", "Medio juego"),
  endgame: copy("Endgame", "Final"),
  rapid: copy("Rapid", "Rápidas"),
  blitz: copy("Blitz", "Relámpago"),
  bullet: copy("Bullet", "Bala"),
  classical: copy("Classical", "Clásicas"),
  daily: copy("Daily", "Por días"),
  "?": copy("Unknown", "Ritmo desconocido"),
  low: copy("Low time", "Con poco tiempo"),
  ample: copy("More time left", "Con más tiempo"),
  tactic: copy("Tactics", "Táctica"),
  strategy: copy("Strategy", "Estrategia"),
  variation: copy("Variation", "Variante"),
};
type Props = {
  p: Profile;
  rows: Report[];
  analyses: Record<string, Analysis>;
  start: (items: Exercise[]) => void;
  open: (game: Game, ply: number) => void;
};

// Parsing PGN clocks and replaying tactical lines is deferred until the reader
// opens this report. Use the same filtered games as the surrounding insights.
export function PersonalEvidence(props: Props) {
  const [expanded, show] = useState(false);
  return (
    <details className="panel" onToggle={(e) => show(e.currentTarget.open)}>
      <summary>
        {props.p.lang === "es" ? "Tus decisiones por fase y tiempo" : "Your decisions by phase and time"}
      </summary>
      {expanded && <Evidence {...props} />}
    </details>
  );
}

function Evidence({ p, rows, analyses, start, open }: Props) {
  const lang = p.lang;
  const t = (en: string, es: string) => (lang === "es" ? es : en);
  const report = useMemo(
    () => learnerPatterns(rows, analyses, p.study, Date.now(), catalog),
    [rows, analyses, p.study],
  );
  const { analyzed, games, total, costly, first, repeated, applied, returns, repeatedLater } = report;
  if (!total)
    return (
      <p>
        {t(
          "Analyze a completed game of your own to compare your decisions. Examples and forced moves are excluded.",
          "Analiza una partida tuya terminada para comparar tus decisiones. Se excluyen las partidas de ejemplo y las jugadas forzadas.",
        )}
      </p>
    );
  const practice = (hits: typeof first, title: string) =>
    hits.length > 0 && (
      <button
        aria-label={t("Practice", "Practicar") + " · " + title}
        onClick={() => {
          const items = errorSession(hits, p.study.memory, Date.now());
          if (items.length) start(items);
        }}
      >
        {t("Practice", "Practicar")}
      </button>
    );
  const course = (subject: string, label: string) => (
    <a
      className="train-report"
      href={"#academy/subject-" + subject}
      aria-label={t("Study", "Estudiar") + " · " + label}
    >
      {t("Study", "Estudiar")}
    </a>
  );
  const segments = (items: Segment[]) =>
    items.map(({ key, games: count, errors, total: n, accuracy, median, timed, mistakes }) => {
      const label = groups[key][lang];
      return (
        <div className="row spread" key={key}>
          <div>
            <strong>{label}</strong>
            <p>
              {t("Errors", "Errores")} {errors}/{n} · {count}{" "}
              {count === 1 ? t("game", "partida") : t("games", "partidas")}
              {n >= 10 && count >= 3
                ? " · " + t("Accuracy", "Precisión") + " " + accuracy + "%"
                : " · " + t("Small sample", "Muestra pequeña")}
            </p>
            {median !== undefined && timed >= 3 && (
              <small>
                {t("Median time per move", "Mediana por jugada")} ·{" "}
                {median.toLocaleString(lang, { maximumFractionDigits: 1 })} s ({timed}/{n})
              </small>
            )}
          </div>
          <div className="row">
            {practice(mistakes, label)}
            {errors > 0 && (key === "middlegame" || key === "endgame") && course(key, label)}
          </div>
        </div>
      );
    });
  const list = (title: string, hits: typeof first) => (
    <details>
      <summary>
        {title} · {hits.length}
      </summary>
      <div className="stack">
        {hits.slice(0, 5).map(({ game, move }) => (
          <div key={game.id + "-" + move.ply} className="row">
            <button onClick={() => open(game, move.ply - 1)}>
              {t("Review", "Revisar")} · {Math.ceil(move.ply / 2)}
              {move.color === "b" ? "…" : "."} {move.san}
            </button>
            <small>
              vs {game.color === "w" ? game.black : game.white} · {t("Estimated loss", "Pérdida estimada")}{" "}
              {move.loss.toFixed(1)}/100 · {t("Depth", "Profundidad")} {move.depth}
            </small>
          </div>
        ))}
        <div>{practice(hits, title)}</div>
      </div>
    </details>
  );
  return (
    <div className="stack">
      <p>
        {t("Games analyzed", "Partidas analizadas")} {analyzed}/{games} · {total}{" "}
        {total === 1 ? t("decision", "decisión") : t("decisions", "decisiones")}
      </p>
      <small>
        {t(
          "Only your non-forced decisions at depth 6 or more. Errors cost at least 5 expected points out of 100. Estimates below depth 12",
          "Solo tus decisiones no forzadas desde profundidad 6. Se cuentan errores de al menos 5 puntos esperados sobre 100. Estimaciones por debajo de profundidad 12",
        )}{" "}
        · {report.initial}/{total}
      </small>
      {segments(report.phase)}
      {costly.length > 0 && (
        <>
          {costly.length === 1 ? (
            list(t("Review your error", "Revisa tu error"), costly)
          ) : (
            <>
              {list(
                t(
                  "First error per game, most recent first",
                  "Primer error por partida, empezando por la más reciente",
                ),
                first,
              )}
              {list(t("Errors by loss", "Errores por pérdida de puntos"), costly)}
            </>
          )}
          <small>
            {t(
              "Each list shows up to five decisions. Practice starts just before a mistake and prioritizes recurring and due positions.",
              "Cada lista muestra hasta cinco decisiones. Practicas desde la posición anterior al error, con prioridad para los repetidos y los repasos pendientes.",
            )}
          </small>
        </>
      )}
      <details>
        <summary>{t("Color and time control", "Color y ritmo de juego")}</summary>
        <div className="stack">
          {segments(report.color)}
          {segments(report.control)}
        </div>
      </details>
      <details>
        <summary>
          {t("Clock coverage", "Decisiones con reloj")} · {report.timed}/{total}
        </summary>
        <div className="stack">
          {report.timed ? (
            <>
              <p>
                {t(
                  "Low time means at most 10% of your initial time, capped at 30 seconds before moving. Median thinking time includes the increment adjustment. These data cannot establish what caused a mistake.",
                  "Hay poco tiempo si antes de mover te queda el 10 % o menos del tiempo inicial, hasta un máximo de 30 segundos. La mediana tiene en cuenta el incremento. El reloj no explica por sí solo cada error.",
                )}
              </p>
              {segments(report.clock)}
            </>
          ) : (
            <p>
              {t(
                "No usable clocks. Import a game with clock annotations and a known time control.",
                "Faltan datos de reloj. Importa una partida con tiempos por jugada y ritmo conocido.",
              )}
            </p>
          )}
        </div>
      </details>
      <details>
        <summary>{t("Recurring errors and later games", "Errores repetidos y partidas posteriores")}</summary>
        <div className="stack">
          <p>
            {t(
              "Same position and move in two or more games",
              "Misma posición y jugada en dos partidas o más",
            )}{" "}
            · {repeated}
          </p>
          <p>
            {t(
              "A pattern is a clue. It requires two games and, for a tactical or strategic theme, two different positions. One decision may have several themes.",
              "Cada patrón es una pista. Exige dos partidas y, para temas de táctica o estrategia, dos posiciones distintas. Una decisión puede tener varios temas.",
            )}
          </p>
          {report.topics.map(({ key, topic, type, opening, games: count, positions, items, sample }) => {
            const label = opening
              ? opening.eco + " · " + (lang === "es" ? (opening.nameEs ?? opening.name) : opening.name)
              : topic
                ? topics[topic][lang]
                : "";
            return (
              <div key={key} className="row spread">
                <div>
                  <small>{groups[type][lang]}</small>
                  <p>
                    <strong>{label}</strong>
                  </p>
                  <small>
                    {count}/{sample ?? analyzed}{" "}
                    {opening ? t("games in this line", "partidas de esta línea") : t("games", "partidas")} ·{" "}
                    {positions} {positions === 1 ? t("position", "posición") : t("positions", "posiciones")}
                  </small>
                </div>
                <div className="row">
                  {practice(items, label)}
                  {topic &&
                    course(
                      ["isolated", "doubled"].includes(topic)
                        ? "pawns"
                        : ["shelter", "threat", "safety", "castle"].includes(topic)
                          ? "defense"
                          : topic === "calculation"
                            ? "calculation"
                            : type === "strategy"
                              ? "position"
                              : "tactics",
                      label,
                    )}
                </div>
              </div>
            );
          })}
          <strong>{t("After training", "Después de practicar")}</strong>
          {returns ? (
            <p>
              {t("You played a trained solution", "Jugaste una solución practicada")} · {applied}/{returns}
              {report.comparable > 0 && (
                <>
                  <br />
                  {t(
                    "You repeated the original error in comparable decisions",
                    "Repetiste el error original en decisiones comparables",
                  )}{" "}
                  · {repeatedLater}/{report.comparable}
                </>
              )}
            </p>
          ) : (
            <p>
              {t(
                "No later game with a verified start has reached a trained position.",
                "Aún no se registran posiciones practicadas en partidas con inicio posterior comprobado.",
              )}
            </p>
          )}
        </div>
      </details>
    </div>
  );
}
