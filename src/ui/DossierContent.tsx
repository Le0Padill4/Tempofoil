import { Chess } from "chess.js";
import { useMemo, useState } from "react";
import { blackPlans } from "../application/blackCurriculum";
import { whitePlans, familyOf } from "../application/whiteCurriculum";
import { studyUrl, numbered } from "../application/whiteCourse";
import { annotate, consequence } from "../domain/dossier-annotation";
import { familyIndex } from "../domain/dossier-family";
import { notation, notationText } from "../domain/notation";
import { atlas, through } from "../infrastructure/eco";
import type { DossierProps, StepProps } from "./Dossier";

const { dossierFor } = familyIndex(atlas, {
  family: familyOf,
  through,
  white: whitePlans,
  black: blackPlans,
});
function Decision({ line, lang, elo, ply }: StepProps) {
  const t = (es: string, en: string) => (lang === "es" ? es : en);
  const note = useMemo(() => annotate(line, ply, lang, elo), [line, ply, lang, elo]);
  const [selected, choose] = useState("");
  const san = note.choices.includes(selected) ? selected : note.choices[0];
  const effect =
    san === line.moves[ply]
      ? note.effect
      : notationText(consequence(new Chess(line.fens[ply]).move(san, { strict: true }), lang), lang);
  const sequence = (start: number, end: number) =>
    note.sequence
      .slice(start, end)
      .map((m, i) => numbered(m, ply + 1 + i + start, lang))
      .join(" ");
  return (
    <section className="ds-body">
      <p>
        <strong>{numbered(line.moves[ply], ply, lang)}</strong> · {note.why}
      </p>
      <p>{note.task}</p>
      {note.historical > 0 && (
        <p className="ds-line">
          {t("Línea de estudio", "Study line")} · {sequence(0, note.historical)}
        </p>
      )}
      {note.historical < note.sequence.length && (
        <p className="ds-line">
          Stockfish · {t("profundidad", "depth")} {line.screen} ·{" "}
          {sequence(note.historical, note.sequence.length)}
        </p>
      )}
      {note.more.map((idea) => (
        <p key={idea}>{idea}</p>
      ))}
      {note.choices.length > 1 && (
        <>
          <small>
            {t(
              "Compara opciones legales en la posición anterior. La lista no indica su calidad.",
              "Compare legal options in the previous position. The list does not rank their quality.",
            )}
          </small>
          <div className="ds-options">
            {note.choices.map((move) => (
              <button key={move} aria-pressed={san === move} onClick={() => choose(move)}>
                {notation(move, lang)}
              </button>
            ))}
          </div>
        </>
      )}
      <p aria-live="polite">
        <strong>{notation(san, lang)}</strong> · {effect}
      </p>
      <small>
        {note.provenance.startsWith("editorial")
          ? t("Nota editorial", "Editorial note")
          : note.warning
            ? t("Advertencia de Stockfish", "Stockfish warning")
            : t("Explicación por reglas", "Rule-based explanation")}{" "}
        · Elo {note.band.label}
      </small>
    </section>
  );
}

function Guide(props: DossierProps) {
  const { line, lang, elo, onExplore } = props;
  const t = (es: string, en: string) => (lang === "es" ? es : en);
  const [at, setAt] = useState(line.moves.length - 1);
  const data = useMemo(() => dossierFor(line, lang, elo), [line, lang, elo]);
  const links = (name: string, lines: typeof data.related) =>
    lines.length > 0 && (
      <div>
        <strong>{name}</strong>
        <div className="ds-options">
          {lines.slice(0, 4).map((other) =>
            onExplore ? (
              <button key={other.id} onClick={() => onExplore(other.id)}>
                {other.eco} · {lang === "es" ? other.nameEs : other.name}
              </button>
            ) : (
              <a key={other.id} href={studyUrl(other.id)}>
                {lang === "es" ? other.nameEs : other.name}
              </a>
            ),
          )}
        </div>
      </div>
    );
  return (
    <div className="ds-body">
      <h3>{data.family}</h3>
      <small>
        {data.count} {t("secuencias", "sequences")} · ECO {data.codes.join(", ")}
      </small>
      <p>
        {
          [
            t("Empieza por la idea de la primera jugada.", "Start with the purpose of the first move."),
            t(
              "Ensaya la primera bifurcación antes de recordar la línea entera.",
              "Rehearse the first fork before recalling the full line.",
            ),
            t(
              "Divide la línea en tramos y calcula las respuestas antes de avanzar.",
              "Split the line into sections and calculate replies before moving on.",
            ),
          ][data.difficulty - 1]
        }
      </p>
      <dl>
        <dt>{t("Objetivo de las blancas", "White’s aim")}</dt>
        <dd>{data.white.goal}</dd>
        <dt>{t("Objetivo de las negras", "Black’s aim")}</dt>
        <dd>{data.black.goal}</dd>
        <dt>{t("Paso al medio juego", "Towards the middlegame")}</dt>
        <dd>{data.transition}</dd>
        <dt>{t("Estructura en esta variante", "Structure in this variation")}</dt>
        <dd>{data.view.structure}</dd>
        <dt>{t("Casillas clave", "Key squares")}</dt>
        <dd>{data.view.squares.join(" · ")}</dd>
      </dl>
      <div className="ds-options">
        <a href={studyUrl(data.white.id, "w")}>{t("Estudiar con blancas", "Study as White")}</a>
        <a href={studyUrl(data.black.id, "b")}>{t("Estudiar con negras", "Study as Black")}</a>
      </div>
      <strong>{t("Elige una jugada para entenderla", "Pick a move to understand it")}</strong>
      <div className="ds-options">
        {line.moves.map((m, i) => (
          <button key={line.nodes[i]} aria-pressed={at === i} onClick={() => setAt(i)}>
            {numbered(m, i, lang)}
          </button>
        ))}
      </div>
      <Decision key={at} {...props} ply={at} />
      {links(t("Variantes", "Variations"), data.variations)}
      {links(
        t("Otros órdenes que llegan a esta posición", "Other routes to this position"),
        data.transpositions,
      )}
      {links(t("Familias cercanas", "Related families"), data.related)}
      <small>
        {t(
          "Planes editoriales de las líneas de referencia. Estructura y opciones calculadas sobre el tablero.",
          "Editorial plans for the reference lines. Structures and options calculated from the board.",
        )}{" "}
        <a href={data.source} target="_blank" rel="noreferrer">
          {t("Fuente", "Source")} · Lichess
        </a>
      </small>
    </div>
  );
}
export default function DossierContent(props: DossierProps | StepProps) {
  return "ply" in props ? <Decision {...props} /> : <Guide {...props} />;
}
