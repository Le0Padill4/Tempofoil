import { reviewKind } from "../domain/classification";
import { useMemo, useState } from "react";
import type { Color } from "chess.js";
import type { Analysis, Evaluation } from "../domain/analysis";
import type { Lang } from "../domain/courses";
import { evaluationHistory, perspectiveReading } from "../application/game-review";
import { notation } from "../domain/notation";
import { tr } from "./Practice";
import { scoreText } from "./ReviewDecision";
import { classNameFor } from "./MoveClassificationBadge";

interface Props {
  report: Analysis;
  lang: Lang;
  notationLang: Lang;
  ply: number;
  onChange: (ply: number) => void;
  played?: Evaluation;
  alternative?: { score: Evaluation; san: string };
}
export function ReviewGraph({ report, lang, notationLang, ply, onChange, alternative, played }: Props) {
  const t = tr(lang);
  const [side, perspective] = useState<Color>("w");
  const [hover, read] = useState<number>();
  const points = useMemo(() => {
    const history = evaluationHistory(report, side);
    if (played) history[ply] = { ...history[ply], ...perspectiveReading(played, side) };
    return history;
  }, [report, side, played, ply]);
  const count = report.moves.length;
  const x = (index: number) => (1000 * index) / count;
  const curve = points.map((p) => [x(p.index), 100 - p.share].join(",")).join(" ");
  const phase = {
    opening: t("Opening", "Apertura"),
    middlegame: t("Middlegame", "Medio juego"),
    endgame: t("Endgame", "Final"),
  };
  const milestones = points.filter((p) => p.boundary || p.index === 0);
  const title =
    side === "w"
      ? t("White evaluation by half-move", "Evaluación de blancas por media jugada")
      : t("Black evaluation by half-move", "Evaluación de negras por media jugada");
  const candidate = alternative && perspectiveReading(alternative.score, side);
  const describe = (index: number) => {
    const { move, score, phase: at } = points[index];
    const label = move ? notation(move.san, notationLang) : t("Start", "Inicio");
    const kind = reviewKind(move);
    return [index, phase[at], label, scoreText(score), kind && classNameFor(kind, lang)]
      .filter((v) => v !== undefined)
      .join(" · ");
  };
  const alt =
    candidate && alternative
      ? notation(alternative.san, notationLang) + " · " + scoreText(candidate.score)
      : undefined;
  const point = hover !== undefined && hover <= count ? hover : ply;
  return (
    <>
      <div className="rv-chart">
        <div className="rv-plot">
          <svg viewBox="0 0 1000 100" preserveAspectRatio="none" aria-hidden>
            <polygon points={`0,100 ${curve} 1000,100`} fill="var(--accent)" opacity=".22" />
            <path d="M0,50H1000" stroke="var(--muted)" strokeDasharray="8 8" />
            {points
              .filter((p) => p.boundary)
              .map((p) => (
                <path
                  key={p.index}
                  d={`M${x(p.index)},0V100`}
                  stroke="var(--muted)"
                  strokeDasharray="4 4"
                  vectorEffect="non-scaling-stroke"
                />
              ))}
            <polyline
              points={curve}
              fill="none"
              stroke="var(--accent)"
              vectorEffect="non-scaling-stroke"
              strokeWidth="2"
            />
            {candidate && (
              <path
                d={`M${x(ply - 1)},${100 - points[ply - 1].share}L${x(ply)},${100 - candidate.share}`}
                stroke="var(--ink)"
                strokeDasharray="5 3"
                strokeWidth="2"
                vectorEffect="non-scaling-stroke"
              />
            )}
            <path
              d={`M${x(ply)},0V100`}
              stroke="var(--ink)"
              vectorEffect="non-scaling-stroke"
              strokeWidth="2"
            />
          </svg>
          {points
            .filter(
              (p) =>
                p.critical ||
                p.move?.san.endsWith("#") ||
                ["great", "brilliant", "tricky"].includes(p.move?.classification ?? ""),
            )
            .map((p) => (
              <i
                key={p.index}
                aria-hidden
                data-event={
                  p.move?.san.endsWith("#")
                    ? "mate"
                    : p.move?.classification === "miss"
                      ? "miss"
                      : p.critical
                        ? "loss"
                        : "tactic"
                }
                style={{ left: x(p.index) / 10 + "%", top: 100 - p.share + "%" }}
              />
            ))}
          {candidate && (
            <i
              className="rv-alt"
              aria-hidden
              style={{ left: x(ply) / 10 + "%", top: 100 - candidate.share + "%" }}
            />
          )}
        </div>
        <input
          type="range"
          aria-label={title}
          min={0}
          max={count}
          value={ply}
          aria-valuetext={alt ?? describe(ply)}
          onChange={(e) => {
            read(undefined);
            onChange(Number(e.target.value));
          }}
          onPointerMove={(e) => {
            const r = e.currentTarget.getBoundingClientRect();
            read(
              Math.min(
                count,
                Math.max(0, Math.round((count * (e.clientX - r.left - 6)) / Math.max(1, r.width - 12))),
              ),
            );
          }}
          onPointerLeave={() => read(undefined)}
          onBlur={() => read(undefined)}
        />
        {hover !== undefined && (
          <span className="rv-hover" aria-hidden>
            {describe(point)}
          </span>
        )}
      </div>
      {milestones.length > 1 && (
        <div className="rv-graph-phases">
          {milestones.map((m) => (
            <button key={m.index} onClick={() => onChange(m.index)}>
              {phase[m.phase]} · {Math.max(1, Math.ceil(m.index / 2))}
            </button>
          ))}
        </div>
      )}
      <div className="rv-readout">
        <button
          className="rv-pov"
          title={title}
          aria-label={
            side === "w"
              ? t("White · switch to Black perspective", "Blancas · ver desde las negras")
              : t("Black · switch to White perspective", "Negras · ver desde las blancas")
          }
          onClick={() => perspective(side === "w" ? "b" : "w")}
        >
          {side === "w" ? t("White", "Blancas") : t("Black", "Negras")}
        </button>
        <small>
          {describe(ply)}
          {alt && " / " + alt}
        </small>
      </div>
    </>
  );
}
