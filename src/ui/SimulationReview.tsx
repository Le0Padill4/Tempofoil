import { useState } from "react";
import { Chess } from "chess.js";
import type { Lang } from "../domain/courses";
import { PRESETS, type Analysis, type Assessment } from "../domain/analysis";
import type { SimulationGame } from "../application/simulation";
import type { Engine } from "../infrastructure/engine";
import { Board } from "./Board";
import AnalysisView from "./AnalysisView";
import { tr } from "./Practice";
import type { TheoryActions } from "./ReviewTools";

type Props = {
  game: SimulationGame;
  lang: Lang;
  notationLang: Lang;
  engine: Engine;
  elo: number;
  actions: TheoryActions;
  reset: () => void;
};

// Keep the simulation's analysis and bookmarks in this session, separate from imported games.
export default function SimulationReview({ game, lang, notationLang, engine, elo, actions, reset }: Props) {
  const t = tr(lang);
  const [analysis, save] = useState<Analysis>();
  const [bookmarks, mark] = useState<number[]>([]);
  const [puzzle, retry] = useState<Assessment>();
  const [answer, play] = useState("");
  const cursor = puzzle ? puzzle.ply - 1 : undefined;
  const [back, returnAt] = useState<number>();
  const solved = puzzle?.solutions.includes(answer);
  const attempt = solved && puzzle ? new Chess(puzzle.fen).move(answer) : undefined;
  return (
    <div className="stack review-page simulation-review">
      <div className="row spread review-heading">
        <h1>{t("Practice review", "Revisión de práctica")}</h1>
        <button onClick={reset}>{t("Play again", "Jugar otra vez")}</button>
      </div>
      {puzzle ? (
        <section className="spar-retry stack">
          <Board
            lang={lang}
            color={puzzle.color}
            fen={attempt ? attempt.after : puzzle.fen}
            last={attempt?.lan}
            onMove={solved ? undefined : play}
          />
          <p role="status">
            {solved
              ? t("Correct", "Correcto")
              : answer
                ? t("Try another move", "Prueba otra jugada")
                : t("Find a better move", "Encuentra una mejora")}
          </p>
          <button
            onClick={() => {
              returnAt(cursor);
              retry(undefined);
              play("");
            }}
          >
            {t("Return to review", "Volver a la revisión")}
          </button>
        </section>
      ) : (
        <>
          <small>
            {t(
              "Practice only. Analysis and bookmarks last until you leave.",
              "Solo práctica. El análisis y los marcadores se conservan hasta salir.",
            )}{" "}
            {game.result === "*" &&
              t("The exercise ended without a result (*).", "El ejercicio terminó sin resultado (*).")}
          </small>
          <AnalysisView
            game={game}
            lang={lang}
            notationLang={notationLang}
            settings={PRESETS.quick}
            elo={elo}
            engine={engine}
            actions={actions}
            analysis={analysis}
            onAnalysis={(a) => {
              save(a);
              return true;
            }}
            saved={[]}
            onPractice={(m) => {
              retry(m);
              window.scrollTo(0, 0);
            }}
            initialPly={back}
            bookmarks={bookmarks}
            onBookmark={(n) => mark((old) => (old.includes(n) ? old.filter((i) => i !== n) : [...old, n]))}
          />
        </>
      )}
    </div>
  );
}
