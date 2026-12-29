import { useMemo } from "react";
import type { Move } from "chess.js";
import { BookOpen, Repeat2 } from "lucide-react";
import type { Lang } from "../domain/courses";
import type { Game } from "../domain/game";
import type { Analysis, Assessment } from "../domain/analysis";
import { notation } from "../domain/notation";
import { lessonLine } from "../infrastructure/eco";
import { fullLesson } from "../application/opening-library";
import type { theory } from "../application/theory";
import {
  courseFromGame,
  reviewPriorities,
  studyTrace,
  type HistoryProfile,
} from "../application/game-lesson";
import { label } from "./ReviewPanels";
import { tr } from "./Practice";

export function ReviewStudy({
  game,
  moves,
  analysis,
  profile,
  recognition,
  lang,
  notationLang,
  visit,
  practice,
}: {
  game: Game;
  moves: Move[];
  analysis: Analysis;
  profile?: HistoryProfile;
  recognition: ReturnType<typeof theory>;
  lang: Lang;
  notationLang: Lang;
  practice: (move: Assessment) => void;
  visit: (index: number, variation?: string[]) => void;
}) {
  const t = tr(lang);
  const { first, repeated, major, picks } = useMemo(
    () => reviewPriorities(game, analysis, profile),
    [game, analysis, profile],
  );
  const trace = useMemo(
    () => profile && studyTrace(game, moves, profile, lessonLine),
    [game, moves, profile],
  );
  const difference = trace?.difference;
  const lastStudied = trace?.lastStudied;
  const { last, lastBook } = recognition;
  const ending = analysis.moves.find((m) => m.phase === "endgame");
  const transition = analysis.moves.find((m) => m.phase === "middlegame");
  const name = (m: { fen: string; san: string }) => label(m.fen, notation(m.san, notationLang));
  const book = moves[lastBook - 1];
  if (!first && !difference && !last && !book && !picks.length && lastStudied === undefined && !transition)
    return null;
  return (
    <section className="rv-study-lesson stack">
      <strong>{t("From game to practice", "De la partida al tablero")}</strong>
      {last && (
        <a className="tf-study-link" href={fullLesson(last.id, game.color)}>
          <BookOpen aria-hidden="true" size={18} />
          {t("Study the full variation", "Estudiar la variante completa")} · {last.eco}
        </a>
      )}
      {book && (
        <button onClick={() => visit(lastBook, [])}>
          {t("Last catalog move", "Última jugada del catálogo")} · {name({ fen: book.before, san: book.san })}
        </button>
      )}
      {lastStudied !== undefined && (
        <button onClick={() => visit(lastStudied + 1, [])}>
          {t("Last studied move", "Última jugada estudiada")} ·{" "}
          {name({ fen: moves[lastStudied].before, san: moves[lastStudied].san })}
        </button>
      )}
      {(recognition.transposed || trace?.transposed) && (
        <small>
          {t(
            "Same position via a different move order.",
            "Transposición · misma posición con otro orden de jugadas.",
          )}
        </small>
      )}
      {transition && (
        <button onClick={() => visit(transition.ply - 1, [])}>
          {t("Middlegame transition", "Transición al medio juego")} · {name(transition)}
        </button>
      )}
      {ending && (
        <button onClick={() => visit(ending.ply - 1, [])}>
          {t("Start of the endgame", "Inicio del final")} · {name(ending)}
        </button>
      )}
      {difference && (
        <details>
          <summary>
            {t("First difference from my studies", "Primera diferencia con lo estudiado")} ·{" "}
            {name({ fen: difference.move.before, san: difference.move.san })}
          </summary>
          <p>
            {lang === "es" ? difference.expected.line.nameEs : difference.expected.line.name} ·{" "}
            {difference.move.color === game.color
              ? t("Your move", "Tu jugada")
              : t("Opponent’s move", "Jugada rival")}
            .{" "}
            {t(
              "A different continuation can be just as good.",
              "Otra continuación puede ser igual de buena.",
            )}
          </p>
          <div className="row">
            <button onClick={() => visit(difference.index + 1, [])}>
              {t("Game", "Partida")} · {notation(difference.move.san, notationLang)}
            </button>
            <button onClick={() => visit(difference.index, [difference.expected.san])}>
              {t("Lesson", "Lección")} · {notation(difference.expected.san, notationLang)}
            </button>
          </div>
          <a className="tf-study-link" href={fullLesson(difference.expected.line.id, game.color)}>
            {t("Return to this lesson", "Volver a esta lección")}
          </a>
        </details>
      )}
      {difference && (
        <a className="tf-study-link" href={courseFromGame(trace, game.color)}>
          <BookOpen aria-hidden="true" size={18} />
          {t("Study from this position", "Estudiar desde esta posición")} ·{" "}
          {Math.ceil((difference.index + 1) / 2)}
        </a>
      )}
      {(last || difference || trace?.matched) && (
        <a className="tf-study-link" href={courseFromGame(trace, game.color, last, true)}>
          {t("Practice this entire opening", "Practicar la apertura completa")}
        </a>
      )}
      {first && (
        <button onClick={() => visit(first.ply - 1)}>
          {t("First significant loss", "Primera pérdida clara")} · {name(first)} · D{first.depth}
        </button>
      )}
      {major && major !== first && (
        <button onClick={() => visit(major.ply - 1)}>
          {t("First major mistake", "Primer error importante")} · {name(major)}
        </button>
      )}
      {picks.length > 0 && (
        <div className="practice-picks">
          <strong>{t("Practice this game", "Practica esta partida")}</strong>
          {picks.map((m) => (
            <button key={m.ply} onClick={() => practice(m)}>
              {t("Practice this position", "Practicar esta posición")}
              <span>
                {t("Move ", "Jugada ")}
                {Math.ceil(m.ply / 2)}
              </span>
            </button>
          ))}
        </div>
      )}
      {repeated && (
        <button onClick={() => visit(repeated.move.ply - 1)}>
          <Repeat2 aria-hidden="true" size={18} /> {t("Same error in", "Mismo error en")} {repeated.games}{" "}
          {t("games", "partidas")} · {name(repeated.move)}
        </button>
      )}
    </section>
  );
}
