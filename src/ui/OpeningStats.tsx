import { useMemo } from "react";
import { ChevronDown, GraduationCap } from "lucide-react";
import type { Analysis } from "../domain/analysis";
import type { Exercise, Lang } from "../domain/courses";
import type { Game } from "../domain/game";
import type { Report } from "../domain/learning";
import { directDrill, personalStats, type Signal, type PersonalStats } from "../domain/personal-stats";
import { lookup, continuations } from "../infrastructure/eco";
import { MoveClassificationBadge } from "./MoveClassificationBadge";
import "./opening-stats.css";

interface Props {
  rows: Report[];
  analyses: Record<string, Analysis>;
  lang: Lang;
  onReview: (game: Game, ply?: number) => void;
  onPractice: (exercise: Exercise) => void;
  onLine?: (id: string) => void;
  onPlan?: () => void;
}
const index = { lookup, continuations };
type Sample = PersonalStats["overall"];

export function OpeningStats({ rows, analyses, lang, onReview, onPractice, onLine, onPlan }: Props) {
  const t = (en: string, es: string) => (lang === "es" ? es : en);
  const gamesLabel = (size: number) => (size === 1 ? t("game", "partida") : t("games", "partidas"));
  const stats = useMemo(() => personalStats(rows, analyses, index), [rows, analyses]);
  const summary = stats.overall;
  const split = (m: Sample) =>
    t(
      `${m.winRate}% W · ${m.drawRate}% D · ${m.lossRate}% L`,
      `${m.winRate}% V · ${m.drawRate}% T · ${m.lossRate}% D`,
    );
  const side = (color: string) => (color === "w" ? t("White", "Blancas") : t("Black", "Negras"));
  const label = (game: Game) => (game.color === "w" ? game.black : game.white);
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

  function renderChoice({ target, stats: s }: PersonalStats["mine"][number]) {
    const { line, game, index: i, move } = target;
    const own = move.color === game.color;
    const retry = own ? i : i + 1;
    const frequency = Math.round((100 * s.size) / summary.size);
    const assessed = analyses[game.id]?.moves[retry];
    const canPractice =
      retry < game.moves.length &&
      (assessed ? assessed.solutions.length > 0 : continuations(own ? move.before : move.after).length > 0);
    return (
      <details className="os-choice" key={line.id}>
        <summary>
          <span className="os-turn">
            {move.before.split(" ")[5]}
            {move.color === "w" ? "." : "…"} {move.san}
          </span>
          <strong>{lang === "es" ? line.nameEs : line.name}</strong>
          <span className="os-count">
            {s.size}/{summary.size}
            <small>{frequency}%</small>
          </span>
          <ChevronDown size={16} aria-hidden />
        </summary>
        <div className="os-detail">
          {evidence(s)}
          <small>
            {line.eco} · {side(game.color)} vs {label(game)} · {game.timeControl}
          </small>
          <div className="row">
            {canPractice && (
              <button onClick={() => play(game, retry)}>
                {own
                  ? t("Practice decision", "Practicar decisión")
                  : t("Train response", "Ensayar respuesta")}
              </button>
            )}
            <button onClick={() => onReview(game, i)}>{t("View game", "Ver partida")}</button>
            {onLine && (
              <button className="plain" onClick={() => onLine(line.id)}>
                {t("Explore line", "Ver variante")}
              </button>
            )}
          </div>
        </div>
      </details>
    );
  }

  function choices(title: string, items: PersonalStats["mine"]) {
    return (
      <section className="os-list">
        <h2>{title}</h2>
        {items.length === 0 && (
          <small>
            {t("No named decisions in this sample.", "Sin decisiones identificadas en esta muestra.")}
          </small>
        )}
        {items.slice(0, 4).map(renderChoice)}
        {items.length > 4 && (
          <details className="os-more">
            <summary>
              {t("More decisions", "Más decisiones")} · {items.length - 4}
            </summary>
            {items.slice(4).map(renderChoice)}
          </details>
        )}
      </section>
    );
  }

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
    const labelMove = `${a?.fen.split(" ")[5] ?? Math.floor(i / 2) + 1}${game.color === "w" ? "." : "…"} ${entry.san}`;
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
      <div className="os-pair">
        {choices(t("What you play", "Lo que juegas"), stats.mine)}
        {choices(t("What you face", "Lo que te juegan"), stats.theirs)}
      </div>
      <div className="os-caption">
        <small>
          {t(
            "Each name is credited to the move that first reached it. A game may include several choices.",
            "Cada nombre se atribuye a la jugada que lo alcanza por primera vez. Una partida puede incluir varias decisiones.",
          )}
        </small>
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
                "Accuracy covers your first ten moves. Mean score in pawns after Black’s tenth move, from your side. Mate and missing evaluations are excluded.",
                "Precisión de tus primeras diez jugadas. La media en peones tras la décima jugada negra se expresa desde tu lado. Se excluyen mates y evaluaciones ausentes.",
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
        {summary.analyzed > 0 &&
          trend(
            t("Recurring errors", "Errores repetidos"),
            stats.repeated,
            t(
              "No identical errors in multiple analyzed games.",
              "Sin errores idénticos en varias partidas analizadas.",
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
    </div>
  );
}
