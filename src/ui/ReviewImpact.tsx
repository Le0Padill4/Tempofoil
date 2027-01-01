import type { ReactNode } from "react";
import type { Assessment, Evaluation } from "../domain/analysis";
import { comparisonScores, verifiedLine } from "../domain/classification";
import type { Lang } from "../domain/courses";
import { notation } from "../domain/notation";
import { tr } from "./Practice";

export function ReviewImpact({
  move,
  root,
  lang,
  notationLang,
  showBest,
  children,
}: {
  move: Assessment;
  root: Evaluation;
  lang: Lang;
  notationLang: Lang;
  showBest: boolean;
  children?: ReactNode;
}) {
  const best = root.lines[0];
  if (
    !move.played ||
    move.grade === "uncertain" ||
    move.grade === "forced" ||
    !best ||
    move.best !== best.san ||
    move.depth !== root.depth
  )
    return children ?? null;
  const t = tr(lang);
  const matches = move.san === best.san;
  const runner = root.lines[1];
  const compareRunner =
    matches &&
    showBest &&
    runner &&
    runner.san !== best.san &&
    runner.pv[0] === runner.san &&
    verifiedLine(move.fen, runner.pv)[0]?.lan === runner.uci;
  const scores = comparisonScores(best, compareRunner ? runner : move.played, move.color);
  const side = move.color === "w" ? t("White", "Blancas") : t("Black", "Negras");
  const format = (n: number) => n.toLocaleString(lang, { maximumFractionDigits: 2 });
  const bar = (label: string, value: number, actual: boolean) => (
    <div className="rv-impact-line" data-played={actual} data-other={!actual && matches}>
      <span>{label}</span>
      <span className="rv-track" aria-hidden="true">
        <span style={{ width: value * 100 + "%" }} />
      </span>
      <b>{format(value * 100)}</b>
    </div>
  );
  return (
    <section
      className="rv-impact"
      data-loss={move.loss >= 5}
      aria-label={t("Move impact", "Impacto de la jugada")}
    >
      <div className="rv-impact-head">
        <strong>
          {side} · {t("Expected points", "Puntos esperados")}
        </strong>
        <span>
          {move.loss >= 0.005
            ? notation(move.san, notationLang) + " −" + format(move.loss)
            : t("No loss", "Sin pérdida")}
        </span>
      </div>
      {!matches &&
        bar(showBest ? notation(move.best, notationLang) : t("Before", "Antes"), scores.best, false)}
      {bar(notation(move.san, notationLang), compareRunner ? scores.best : scores.played, true)}
      {compareRunner && bar(notation(runner.san, notationLang), scores.played, false)}
      <div className="rv-impact-actions">
        <details>
          <summary>
            {children ? t("Scale guide", "Ver escala") : t("How to read this scale", "Cómo leer la escala")}
          </summary>
          {compareRunner && (
            <p>
              {t(
                "You are comparing the first and second choices of the engine.",
                "Se comparan la primera y la segunda opción del motor.",
              )}
            </p>
          )}
          <p>
            {t(
              "Out of 100 points, a win counts as 100, a draw as 50 and a loss as 0. Stockfish compares both choices at the same depth. These are engine estimates, not your personal odds.",
              "Sobre 100 puntos, ganar vale 100, las tablas 50 y perder 0. Stockfish compara las opciones a la misma profundidad. Es una estimación del motor, no tu probabilidad personal de ganar.",
            )}
          </p>
          {scores.played > scores.best && (
            <p>
              {t(
                "The searches slightly disagree. No loss is charged.",
                "Las búsquedas discrepan ligeramente. No se descuenta ningún punto.",
              )}
            </p>
          )}
        </details>
        {children}
      </div>
    </section>
  );
}
