import { useMemo } from "react";
import { candidates } from "../application/game-review";
import type { EvaluatedDecision } from "../domain/review-search";
import type { Lang } from "../domain/courses";
import { notation, notationText } from "../domain/notation";
import { qualityOf } from "../domain/review-learning";
import { classNameFor } from "./MoveClassificationBadge";
import { scoreText } from "./ReviewDecision";
import { tr } from "./Practice";
import type { Replay } from "../domain/review-learning";
import { replayTracks } from "../domain/review-learning";

export function ReviewFocused({
  result,
  previousDepth,
  recorded,
  prefix,
  lang,
  notationLang,
  walk,
  close,
  apply,
}: {
  result: EvaluatedDecision;
  previousDepth: number;
  recorded: string[];
  prefix?: readonly import("chess.js").Move[];
  lang: Lang;
  notationLang: Lang;
  walk: (step: Replay) => void;
  close: () => void;
  apply: () => void;
}) {
  const { root, assessment: move } = result;
  const t = tr(lang),
    san = (m: string) => notation(m, notationLang);
  const choices = useMemo(() => candidates(move.fen, root), [move.fen, root]);
  const tracks = replayTracks(move, root, recorded, prefix);
  const quality = qualityOf(move, root);
  return (
    <section
      aria-live="polite"
      className="rv-focused stack"
      aria-label={t("Position analysis", "Análisis de posición")}
    >
      <div className="rv-pair">
        <strong>Stockfish 19.0.2 Lite</strong>
        <span>
          D{previousDepth} → D{root.depth}
        </span>
      </div>
      <p>
        {san(move.san)} ·{" "}
        {quality === "equivalent"
          ? t("Equivalent alternative", "Alternativa equivalente")
          : classNameFor(quality, lang)}{" "}
        · {move.played && scoreText(move.played)} · {Number(move.loss.toFixed(2))} pp
      </p>
      <small>
        {t(
          "Scores for White. Changes apply only when saved.",
          "Evaluación de blancas. Los cambios solo se aplican al guardar.",
        )}
      </small>
      {move.grade === "uncertain" || move.stability === "changed" || root.depth <= previousDepth ? (
        <p>
          {t(
            "The greater depth or stability sought was not confirmed. Keep the previous assessment for comparison.",
            "No se confirmó la profundidad o estabilidad buscada. Conserva la evaluación previa para contrastar.",
          )}
        </p>
      ) : null}
      <div className="rv-pvs">
        {choices.map(({ line, reason, difference }) => {
          const choice = tracks.findIndex(
            (x) => (x.kind === "best" || x.kind === "other") && x.moves[0] === line.san,
          );
          return (
            <button
              type="button"
              key={line.uci}
              disabled={choice < 0}
              onClick={() => walk({ tracks, choice, at: 1 })}
            >
              <b>{scoreText(line)}</b>
              <span>{line.pv.map(san).join(" ")}</span>
              <small>{Number(difference.toFixed(2))} pp</small>
              <small>{notationText(reason[lang], notationLang)}</small>
            </button>
          );
        })}
      </div>
      {root.depth > previousDepth && move.grade !== "uncertain" && (
        <button type="button" onClick={apply}>
          {t("Save deeper evaluation", "Guardar evaluación más profunda")}
        </button>
      )}
      <button type="button" onClick={close}>
        {t("Close position analysis", "Cerrar análisis de posición")}
      </button>
    </section>
  );
}
