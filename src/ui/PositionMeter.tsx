import type { Color } from "chess.js";
import { useEffect, useMemo, useState, type ReactNode } from "react";
import type { Evaluation } from "../domain/analysis";
import type { Lang } from "../domain/courses";
import { meterReading, positionScore } from "../domain/position-meter";
import { positionKey } from "../domain/eco";
import { Engine, hasOfflineEngine } from "../infrastructure/engine";
import "./position-meter.css";

declare const __COURSE_SCORES__: Record<string, number>;
const starter = typeof __COURSE_SCORES__ === "undefined" ? {} : __COURSE_SCORES__;
export function starterScore(fen: string) {
  return starter[positionKey(fen)];
}
interface Props {
  fen: string;
  color: Color;
  lang: Lang;
  children: ReactNode;
  /** Precomputed opening score in centipawns, always from White's perspective. */
  estimate?: number;
  /** Game review owns its engine, including partial results and repetition history. */
  score?: Evaluation;
  /** Allow a local search when neither source has a score. */
  active?: boolean;
  blind?: boolean;
}

function usePositionSearch(fen: string, enabled: boolean) {
  // Engine holds a bounded cache. It creates a worker only on the first uncached search.
  const [engine] = useState(() => new Engine());
  const [result, setResult] = useState<{ fen: string; score?: Evaluation }>();
  useEffect(() => () => engine.dispose(), [engine]);
  useEffect(() => {
    if (!enabled) return;
    const controller = new AbortController();
    const { signal } = controller;
    // Don't start a WASM search for every intermediate position during replay or scrubbing.
    const evaluate = async () => {
      try {
        if (!navigator.onLine && !(await hasOfflineEngine())) {
          if (!signal.aborted) setResult({ fen });
          return;
        }
        if (signal.aborted) return;
        const score = await engine.position(fen, { depth: 10, multiPV: 1, timeMs: 200 }, signal);
        if (!signal.aborted) setResult({ fen, score });
      } catch {
        if (!signal.aborted) setResult({ fen });
      }
    };
    const timer = setTimeout(evaluate, 140);
    const retry = () => {
      clearTimeout(timer);
      void evaluate();
    };
    window.addEventListener("online", retry);
    return () => {
      window.removeEventListener("online", retry);
      clearTimeout(timer);
      controller.abort();
    };
  }, [fen, enabled, engine]);
  return enabled && result?.fen === fen ? result : undefined;
}

export function RatedBoard({
  fen,
  color,
  lang,
  children,
  estimate,
  score,
  blind = false,
  active = true,
}: Props) {
  const known = useMemo(() => score ?? positionScore(fen, estimate), [fen, score, estimate]);
  const search = usePositionSearch(fen, !blind && active && !known);
  const current = known ?? search?.score;
  const reading = current && meterReading(current, color, lang);
  const pending = active && !known && !search;
  const es = lang === "es";
  const status = !active
    ? es
      ? "Sin evaluar"
      : "Not evaluated"
    : pending
      ? es
        ? "Calculando"
        : "Evaluating"
      : es
        ? "No disponible"
        : "Unavailable";
  const description = reading?.description ?? (es ? "Evaluación · " : "Evaluation · ") + status;
  return (
    <div className={blind ? "blind-board" : "rated-board"}>
      {!blind && (
        <div
          className="score-meter"
          role="img"
          aria-label={description}
          title={description}
          data-orientation={color}
          data-leader={reading?.leader}
          data-edge={reading && (reading.bottom ? "bottom" : "top")}
        >
          {reading && (
            <span className="meter-white" style={{ transform: "scaleY(" + reading.white / 100 + ")" }} />
          )}
          <span className="meter-caption" aria-hidden="true">
            <span
              className="meter-value"
              data-long={reading && reading.value.length > (current?.mate === undefined ? 4 : 3)}
            >
              {reading?.value ?? (pending ? "…" : "—")}
            </span>
            <span className="meter-label">{reading?.label ?? status}</span>
          </span>
        </div>
      )}
      {children}
    </div>
  );
}
