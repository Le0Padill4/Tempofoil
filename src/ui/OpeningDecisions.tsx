import { useMemo } from "react";
import { ChevronDown, Swords, Shield } from "lucide-react";
import type { Analysis } from "../domain/analysis";
import type { Exercise, Lang } from "../domain/courses";
import type { Game } from "../domain/game";
import { openingHistory } from "../domain/learning";
import { bookChoice, type Signal, type PersonalStats } from "../domain/personal-stats";
import { lookup, continuations } from "../infrastructure/eco";
import { describeChoice, repertoireIndex } from "../domain/opening-report";
import { notation } from "../domain/notation";
import { positionKey } from "../domain/eco";
import type { PersonalLine } from "../domain/repertoire";

const index = { lookup, continuations };
export function openingLabels(lang: Lang, san: Lang) {
  const t = (en: string, es: string) => (lang === "es" ? es : en);
  const gamesLabel = (size: number) => (size === 1 ? t("game", "partida") : t("games", "partidas"));
  const name = (item: PersonalStats["mine"][number], family = false) => {
    const { line } = item.target;
    return family ? t(line.family, line.familyEs) : t(line.name, line.nameEs);
  };
  const moveName = (move: string) => notation(move, san);
  const hunch = t("Small sample", "Muestra pequeña");
  const side = (color: string) => (color === "w" ? t("White", "Blancas") : t("Black", "Negras"));
  const label = (game: Game) => (game.color === "w" ? game.black : game.white);
  return { t, gamesLabel, name, moveName, hunch, side, label };
}

interface Props {
  stats: PersonalStats;
  analyses: Record<string, Analysis>;
  labels: ReturnType<typeof openingLabels>;
  lines: PersonalLine[];
  play: (game: Game, ply: number) => void;
  onPractice: (exercise: Exercise) => void;
  onReview: (game: Game, ply: number) => void;
  onLine?: (id: string) => void;
}
export function OpeningDecisions({
  stats,
  analyses,
  labels,
  lines,
  play,
  onPractice,
  onReview,
  onLine,
}: Props) {
  const { t, gamesLabel, name, moveName, hunch, side, label } = labels;
  const summary = stats.overall;
  const saved = useMemo(() => repertoireIndex(lines), [lines]);
  function renderChoice(item: PersonalStats["mine"][number], family = false) {
    const { target, stats: s } = item;
    const { line, game, index: i, move } = target;
    const own = move.color === game.color;
    const detail = describeChoice(item, stats, analyses);
    const { ply, fen, replies, exit, critical } = detail;
    const frequency = Math.round((100 * s.size) / summary.size);
    const assessed = analyses[game.id]?.moves.at(ply);
    const engine = assessed?.solutions.length && assessed.grade !== "uncertain" ? assessed : undefined;
    const personal = saved
      .get(positionKey(fen))
      ?.find((q) => !engine || q.solutions.every((m) => engine.solutions.includes(m)));
    const firstBook = !assessed && bookChoice(fen, game.moves[ply], index);
    const canPractice = personal || engine || (!assessed && firstBook && ply < game.moves.length);
    return (
      <details className="os-choice" key={family ? line.family : line.id}>
        <summary>
          <span className="os-turn">
            {move.before.split(" ")[5]}
            {move.color === "w" ? "." : "…"} {moveName(move.san)}
          </span>
          <strong>{name(item, family)}</strong>
          <span className="os-count">
            {s.size}/{summary.size}
            <small>{frequency}%</small>
          </span>
          <ChevronDown size={16} aria-hidden />
        </summary>
        <div className="os-detail">
          <strong>
            {s.wins} {t("W", "V")} · {s.draws} {t("D", "T")} · {s.losses} {t("L", "D")} · {s.winRate}%{" "}
            {t("wins", "victorias")}
          </strong>
          <small>
            {s.size} {gamesLabel(s.size)}
            {s.size < 5 ? " · " + hunch : ""} · {s.analyzed}/{s.size} {t("analyzed", "con análisis")}
          </small>
          {s.accuracy !== null && (
            <small>
              {t("Opening accuracy", "Precisión en apertura")} · {s.accuracy}% · {s.graded}{" "}
              {t("moves", "jugadas")}
            </small>
          )}
          {detail.responded > 0 && (
            <p>
              {own ? t("Opponent replies", "Réplicas rivales") : t("Your responses", "Tus respuestas")} ·{" "}
              {replies
                .map((r) => moveName(r.item) + " (" + r.count + "/" + detail.responded + ")")
                .join(", ")}
            </p>
          )}
          {exit && (
            <small>
              {t("Most common exit from theory", "Salida teórica más habitual")} · {moveName(exit.item.san)} (
              {exit.count}/{s.size}).{" "}
              {t("This alone is not an error.", "El desvío por sí solo no es un error.")}
            </small>
          )}
          {s.analyzed > 0 && (
            <small>
              {t(
                "Games with errors from this decision through move ten",
                "Partidas con errores desde esta decisión hasta la jugada diez",
              )}{" "}
              · {detail.errorGames}/{s.analyzed}
            </small>
          )}
          {critical && (
            <button
              className="plain os-critical"
              onClick={() => onReview(critical.item.game, critical.item.m.ply - 1)}
            >
              {t("Review error", "Revisar error")} · {moveName(critical.item.m.san)} ({critical.count}/
              {s.analyzed})
            </button>
          )}
          <small>
            {t("Example", "Ejemplo")} · {side(game.color)} vs {label(game)} · {line.eco} · {name(item)}
          </small>
          {personal ? (
            <strong>
              {t("Your repertoire", "Tu repertorio")} · {personal.solutions.map(moveName).join(" / ")}
            </strong>
          ) : engine ? (
            <strong>
              {t("Engine suggestion", "Sugerencia del motor")} · {moveName(engine.best)} ·{" "}
              {t("depth", "profundidad")} {engine.depth}
            </strong>
          ) : firstBook && !assessed ? (
            <strong>
              {t("Book option", "Opción de libro")} · {moveName(firstBook.san)}
            </strong>
          ) : null}
          <div className="row">
            {canPractice && (
              <button
                onClick={() =>
                  personal
                    ? onPractice({
                        ...personal,
                        fen,
                        last: own ? openingHistory(game)[i - 1]?.lan : move.lan,
                        source: game.id,
                        ply,
                      })
                    : play(game, ply)
                }
              >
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

  function choices(own: boolean) {
    const families = own ? stats.mineFamilies : stats.theirFamilies;
    const items = own ? stats.mine : stats.theirs;
    const first = families[0] ?? items[0];
    const choices = own ? stats.myFirst : stats.theirFirst;
    const initial = choices[0];
    function moveLabel(entry: Signal) {
      const move = openingHistory(entry.game)[entry.index];
      return move.before.split(" ")[5] + (move.color === "w" ? ". " : "… ") + moveName(move.san);
    }
    const list = (groups: typeof items, family: boolean) => (
      <>
        {groups.slice(0, 4).map((g) => renderChoice(g, family))}
        {groups.length > 4 && (
          <details className="os-more">
            <summary>
              {t("Show more", "Mostrar más")} · {groups.length - 4}
            </summary>
            {groups.slice(4).map((g) => renderChoice(g, family))}
          </details>
        )}
      </>
    );
    const Icon = own ? Swords : Shield;
    return (
      <details className="os-head">
        <summary>
          <Icon size={20} aria-hidden />
          <span>
            <strong>{own ? t("What I play", "Lo que juego") : t("What I face", "Lo que me juegan")}</strong>
            <small>
              {first
                ? name(first, !!families.length)
                : initial
                  ? moveLabel(initial)
                  : t("No identified choices", "Sin decisiones identificadas")}
            </small>
          </span>
          <span className="os-count">
            {first?.stats.size ?? initial?.count ?? 0}/{summary.size}
          </span>
          <ChevronDown size={18} aria-hidden />
        </summary>
        <div className="os-body">
          {choices.length > 0 && (
            <details className="os-more">
              <summary>{t("First moves by position", "Primeras jugadas por posición")}</summary>
              {choices.map((entry) => (
                <div className="os-first" key={entry.game.id}>
                  <strong>
                    {moveLabel(entry)}
                    {entry.index === 1
                      ? " · " + t("after", "tras") + " " + moveName(entry.game.moves[0])
                      : ""}{" "}
                    · {entry.count}/{summary.size}
                  </strong>
                  <button className="plain" onClick={() => onReview(entry.game, entry.index)}>
                    {t("View game", "Ver partida")}
                  </button>
                </div>
              ))}
            </details>
          )}
          <h3>{t("Families", "Familias")}</h3>
          <small>
            {t(
              "Last new family introduced by this player, at most one per game. Out of all selected games.",
              "Última familia nueva que introdujo este jugador. Como máximo una por partida, sobre el total seleccionado.",
            )}
          </small>
          {families.length ? (
            list(families, true)
          ) : (
            <small>
              {t("No new family introduced by this side.", "Este bando no introdujo una nueva familia.")}
            </small>
          )}
          <h3>{t("Opening and variation decisions", "Decisiones de apertura y variante")}</h3>
          <small>
            {t(
              "Credit goes to the move reaching each name first. The same game can appear on several lines.",
              "Cada nombre se asigna a la jugada que lo alcanza primero. Una partida puede figurar en varias líneas.",
            )}
          </small>
          {items.length ? (
            list(items, false)
          ) : (
            <small>{t("No named decisions.", "Sin decisiones con nombre.")}</small>
          )}
        </div>
      </details>
    );
  }
  return (
    <>
      {choices(true)}
      {choices(false)}
    </>
  );
}
