import { Play, Pause } from "lucide-react";
import type { Move, Color } from "chess.js";
import type { Lang } from "../domain/courses";
import type { Game } from "../domain/game";
import type { Analysis, Evaluation } from "../domain/analysis";
import { CLASSIFICATIONS } from "../domain/classification";
import { MoveClassificationBadge, classNameFor } from "./MoveClassificationBadge";
import { type theory, sameOpening } from "../application/theory";
import type { AtlasLine } from "../domain/eco";
import { tr } from "./Practice";

export function Classes({
  report,
  lang,
  ply,
  jump,
}: {
  report: Analysis;
  lang: Lang;
  ply: number;
  jump: (n: number) => void;
}) {
  const t = tr(lang);
  const classified = report.moves.filter((m) => m.classification).length;
  const critical = report.moves
    .filter((m) => m.loss >= 10 && m.classification)
    .sort((a, b) => b.loss - a.loss)[0];
  return (
    <section className="panel stack rv-stats">
      <strong>{t("Move quality", "Calidad de las jugadas")}</strong>
      <small>
        {classified} / {report.moves.length} {t("moves classified", "jugadas clasificadas")}
        {classified < report.moves.length &&
          " · " +
            t(
              "Try a deeper analysis for decisions without sufficient evidence.",
              "Prueba un análisis más profundo para las decisiones sin evidencia suficiente.",
            )}
      </small>
      <div className="class-head">
        <span>{t("White", "Blancas")}</span>
        <span>{t("Move", "Jugada")}</span>
        <span>{t("Black", "Negras")}</span>
      </div>
      {CLASSIFICATIONS.map((k) => {
        const counts = (color: Color) => {
          const moves = report.moves.filter((m) => m.classification === k && m.color === color);
          const next = moves.find((m) => m.ply - 1 > ply) ?? moves[0];
          return (
            <button
              disabled={!next}
              onClick={() => jump(next.ply - 1)}
              aria-label={
                (color === "w" ? t("White", "Blancas") : t("Black", "Negras")) +
                " · " +
                classNameFor(k, lang) +
                " · " +
                moves.length
              }
            >
              {moves.length}
            </button>
          );
        };
        return (
          <div key={k} className="class-count">
            {counts("w")}
            <span>
              <MoveClassificationBadge kind={k} lang={lang} />
              {classNameFor(k, lang)}
            </span>
            {counts("b")}
          </div>
        );
      })}
      {critical && (
        <p>
          {t("Largest swing", "Mayor cambio")} · {critical.san} (−{critical.loss} pp).{" "}
          {critical.tactical?.[lang] ?? critical.explanation[lang]}
        </p>
      )}
    </section>
  );
}
export function Meter({ score, color, lang }: { score?: Evaluation; color: Color; lang: Lang }) {
  const white = score ? Math.round(50 + 49 * Math.tanh(score.cp / 400)) : 50;
  return (
    <div
      className="score-meter"
      aria-hidden="true"
      title={tr(lang)("White advantage", "Ventaja blanca")}
      style={{ opacity: score ? 1 : 0.35 }}
    >
      <span style={{ height: white + "%", [color === "w" ? "bottom" : "top"]: 0 }} />
    </div>
  );
}
export function Player({ game, color }: { game: Game; color: Color }) {
  const white = color === "w";
  return (
    <div className="rv-pair rv-players">
      <b>
        <i className={"rv-side " + color} />
        {white ? game.white : game.black} <small>{white ? game.whiteRating : game.blackRating}</small>
      </b>
      <strong>{game.result}</strong>
    </div>
  );
}
export function AutoPlay({ active, toggle, lang }: { active: boolean; toggle: () => void; lang: Lang }) {
  return (
    <button onClick={toggle} aria-pressed={active}>
      {active ? <Pause /> : <Play />}
      {active ? tr(lang)("Pause replay", "Pausar reproducción") : tr(lang)("Autoplay", "Reproducir")}
    </button>
  );
}
export type TheoryActions = {
  games: Game[];
  studyLine: (line: AtlasLine, mode: "family" | "practice" | "save" | "explore") => void;
  reviewGame: (game: Game, ply: number) => void;
};
export function TheoryPanel({
  history,
  recognition,
  game,
  lang,
  jump,
  branch,
  play,
  actions,
}: {
  history: Move[];
  recognition: ReturnType<typeof theory>;
  game: Game;
  lang: Lang;
  jump: (n: number) => void;
  branch: boolean;
  play: (m: string) => void;
  actions: TheoryActions;
}) {
  const t = tr(lang);
  const { last, bookEnd, departure, choices, transposed } = recognition;
  const group = last ? sameOpening(actions.games, last) : [];
  const won = group.filter((g) => g.result === (g.color === "w" ? "1-0" : "0-1")).length;
  const drawn = group.filter((g) => g.result === "1/2-1/2").length;
  const name = last && (lang === "es" ? last.nameEs : last.name);
  return (
    <div className="rv-theory panel stack">
      <div>
        <small className="kicker">
          {last?.eco ?? t("Opening", "Apertura")} {transposed && t("· Transposition", "· Transposición")}
        </small>
        <h2>
          {name ??
            (history.length
              ? t("No named line yet", "Sin variante reconocida")
              : t("Initial position", "Posición inicial"))}
        </h2>
      </div>
      {history.length > 0 && (
        <div className="theory-strip">
          {history.map((m, i) => (
            <button
              key={m.before}
              onClick={() => jump(i + 1)}
              aria-current={i + 1 === history.length ? "step" : undefined}
            >
              {m.before.split(" ")[5]}
              {m.color === "w" ? "." : "…"}
              {m.san}
            </button>
          ))}
        </div>
      )}
      {bookEnd > 0 && (
        <small>
          {t("Last consecutive book move", "Última jugada consecutiva de libro")} · {history[bookEnd - 1].san}
        </small>
      )}
      {departure && (
        <details>
          <summary>
            {t("First departure", "Primera desviación")} ·{" "}
            {departure.move.color === "w" ? t("White", "Blancas") : t("Black", "Negras")} ·{" "}
            {departure.move.san}
          </summary>
          <p>
            {t(
              "Leaving the catalog alone says nothing about move quality.",
              "Salir del catálogo no indica por sí solo un error.",
            )}
          </p>
          <button onClick={() => jump(departure.index)}>
            {t("Return to decision", "Volver a la decisión")}
          </button>
          <p>{departure.choices.map((c) => c.san).join(" · ")}</p>
        </details>
      )}
      {choices.length > 0 && (
        <details>
          <summary>
            {t("Other continuations", "Ver otras continuaciones")} · {choices.length}
          </summary>
          <div className="row">
            {choices.map((c) => (
              <button key={c.uci} onClick={() => play(c.san)}>
                {c.san}
              </button>
            ))}
          </div>
        </details>
      )}
      {last && (
        <>
          <div className="row">
            <button onClick={() => actions.studyLine(last, "family")}>
              {t("Practice this opening", "Practicar esta apertura")}
            </button>
            <button onClick={() => actions.studyLine(last, "practice")}>
              {t("Practice this variation", "Practicar esta variante")}
            </button>
            <button onClick={() => actions.studyLine(last, "explore")}>{t("Explore", "Explorar")}</button>
            <button onClick={() => actions.studyLine(last, "save")}>
              {t("Add to my repertoire", "Añadir a mi repertorio")}
            </button>
          </div>
          <details>
            <summary>
              {t("Review my games in this opening", "Revisar mis partidas con esta apertura")} ·{" "}
              {group.length}
            </summary>
            <small>
              {t("Exact order · wins / draws / losses", "Orden exacto · victorias / tablas / derrotas")} ·{" "}
              {won} / {drawn} / {group.length - won - drawn}
            </small>
            {group.map((g) => (
              <button
                key={g.id}
                onClick={() =>
                  g.id === game.id && !branch
                    ? jump(last.moves.length)
                    : actions.reviewGame(g, last.moves.length)
                }
              >
                {g.white} · {g.black} · {g.result}
              </button>
            ))}
          </details>
        </>
      )}
    </div>
  );
}
