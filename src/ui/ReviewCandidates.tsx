import { useMemo } from "react";
import { candidates } from "../application/game-review";
import type { Evaluation } from "../domain/analysis";
import type { Lang } from "../domain/courses";
import { notation, notationText } from "../domain/notation";
import { tr } from "./Practice";
import { scoreText } from "./ReviewDecision";

type Props = {
  fen: string;
  evaluation: Evaluation;
  lang: Lang;
  notationLang: Lang;
  running: boolean;
  pending: boolean;
  search: () => void;
  explore: (move: string) => void;
};

export function ReviewCandidates({
  fen,
  evaluation,
  lang,
  notationLang,
  running,
  pending,
  search,
  explore,
}: Props) {
  const t = tr(lang);
  const options = useMemo(() => candidates(fen, evaluation), [fen, evaluation]);
  return (
    <div className="stack">
      <small>
        {t("White evaluation", "Evaluación de blancas")} · D{evaluation.depth} ·{" "}
        {t("Expected loss for the moving side", "Pérdida esperada para quien mueve")}
      </small>
      <div className="rv-pvs" aria-busy={pending}>
        {options.map(({ line, difference, reason }) => (
          <button type="button" key={line.uci} onClick={() => explore(line.san)}>
            <b>{scoreText(line)}</b>
            <span>{line.pv.map((s) => notation(s, notationLang)).join(" ")}</span>
            <small>{difference === 0 ? "0" : "−" + difference} pp</small>
            <small>{notationText(reason[lang], notationLang)}</small>
          </button>
        ))}
        {!options.length && (
          <p>{t("No verified line at this depth.", "Sin líneas verificadas a esta profundidad.")}</p>
        )}
      </div>
      <button type="button" onClick={search} disabled={running}>
        {pending
          ? t("Calculating…", "Calculando…")
          : t("Search deeper · up to 3 lines", "Profundizar · hasta 3 líneas")}
      </button>
    </div>
  );
}
