import type { ReviewGame } from "../application/simulation";
import { useState, useMemo } from "react";
import { notation } from "../domain/notation";
import { Play, Pause } from "lucide-react";
import type { Move, Color } from "chess.js";
import type { Lang } from "../domain/courses";
import type { Game } from "../domain/game";
import type { Analysis } from "../domain/analysis";
import { REVIEW_KINDS, reviewKind } from "../domain/classification";
import { MoveClassificationBadge, classNameFor } from "./MoveClassificationBadge";
import { type theory, gamesAt } from "../application/theory";
import type { AtlasLine } from "../domain/eco";
import { tr } from "./Practice";
import { fullLesson } from "../application/opening-library";

export function Classes({
  notationLang,
  report,
  lang,
  ply,
  jump,
}: {
  notationLang: Lang;
  report: Analysis;
  lang: Lang;
  ply: number;
  jump: (n: number) => void;
}) {
  const t = tr(lang);
  const classified = report.moves.filter((m) => m.grade !== "uncertain" && reviewKind(m)).length;
  const critical = report.moves
    .filter((m) => m.loss >= 10 && m.grade !== "uncertain" && m.grade !== "forced" && m.classification)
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
      {REVIEW_KINDS.map((k) => {
        const counts = (color: Color) => {
          const moves = report.moves.filter((m) => reviewKind(m) === k && m.color === color);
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
          {t("Largest swing", "Mayor cambio")} · {notation(critical.san, notationLang)} (−{critical.loss} pp).
        </p>
      )}
    </section>
  );
}
export function Player({ game, color }: { game: ReviewGame; color: Color }) {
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
  reviewFamily?: (line: AtlasLine) => (() => void) | undefined;
  games: Game[];
  studyLine: (line: AtlasLine, mode: "family" | "practice" | "save" | "explore") => void;
  reviewGame: (game: Game, ply: number) => void;
};
export function TheoryPanel({
  notationLang,
  history,
  recognition,
  game,
  lang,
  jump,
  branch,
  play,
  actions,
}: {
  notationLang: Lang;
  history: Move[];
  recognition: ReturnType<typeof theory>;
  game: ReviewGame;
  lang: Lang;
  jump: (n: number) => void;
  branch: boolean;
  play: (m: string) => void;
  actions: TheoryActions;
}) {
  const t = tr(lang);
  const { last, bookEnd, lastBook, returnedAt, departure, choices, transposed } = recognition;
  const san = (value: string) => notation(value, notationLang);
  const [order, setOrder] = useState<"exact" | "position">("exact");
  const [open, setOpen] = useState(false);
  const group = useMemo(
    () => (open ? gamesAt(actions.games, game.fen, history, order) : []),
    [open, order, history, actions.games, game.fen],
  );
  const won = group.filter(({ game: g }) => g.result === (g.color === "w" ? "1-0" : "0-1")).length;
  const drawn = group.filter(({ game: g }) => g.result === "1/2-1/2").length;
  const name = last && (lang === "es" ? last.nameEs : last.name);
  return (
    <div className="rv-theory panel stack">
      <div>
        <small className="kicker">
          {last?.eco ?? t("Opening", "Apertura")} {transposed && t("· Transposition", "· Transposición")}
        </small>
        {last && <small> · {lang === "es" ? last.familyEs : last.family}</small>}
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
              {san(m.san)}
            </button>
          ))}
        </div>
      )}
      {bookEnd > 0 && (
        <small>
          {t("Last consecutive book move", "Última jugada consecutiva de libro")} ·{" "}
          {san(history[bookEnd - 1].san)}
        </small>
      )}
      {returnedAt && (
        <button onClick={() => jump(returnedAt)}>
          {t("Return to theory", "Regreso a la teoría")} · {san(history[returnedAt - 1].san)}
        </button>
      )}
      {lastBook > bookEnd && (
        <small>
          {t("Last book move", "Última jugada de libro")} · {san(history[lastBook - 1].san)}
        </small>
      )}
      {departure && (
        <details>
          <summary>
            {t("First departure", "Primera desviación")} ·{" "}
            {departure.move.color === "w" ? t("White", "Blancas") : t("Black", "Negras")} ·{" "}
            {san(departure.move.san)}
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
          <p>{departure.choices.map((c) => san(c.san)).join(" · ")}</p>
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
                {san(c.san)}
              </button>
            ))}
          </div>
        </details>
      )}
      {last && (
        <>
          <a className="tf-study-link" href={fullLesson(last.id, game.color)}>
            {t("Open the full course", "Abrir el curso completo")} ·{" "}
            {game.color === "w" ? t("White", "Blancas") : t("Black", "Negras")}
          </a>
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
        </>
      )}
      <details onToggle={(e) => setOpen(e.currentTarget.open)}>
        <summary>{t("My games at this position", "Mis partidas en esta posición")}</summary>
        <div className="row">
          <button aria-pressed={order === "exact"} onClick={() => setOrder("exact")}>
            {t("Exact order", "Orden exacto")}
          </button>
          <button aria-pressed={order === "position"} onClick={() => setOrder("position")}>
            {t("Equivalent position", "Posición equivalente")}
          </button>
        </div>
        <p>
          {group.length} {t("games", "partidas")} ·{" "}
          {t("Wins / draws / losses", "Victorias / tablas / derrotas")} · {won} / {drawn} /{" "}
          {group.length - won - drawn}
        </p>
        <div className="rv-position-games stack">
          {group.map(({ game: g, ply }) => (
            <button
              key={g.id}
              onClick={() => (g.id === game.id && !branch ? jump(ply) : actions.reviewGame(g, ply))}
            >
              {g.white} · {g.black} · {g.result}
            </button>
          ))}
        </div>
      </details>
    </div>
  );
}
