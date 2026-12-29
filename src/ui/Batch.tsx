import { useEffect, useState, useEffectEvent } from "react";
import { Pause, Play, Square, RefreshCw } from "lucide-react";
import { type BatchProgress, publishPass, nextAnalysis } from "../application/batch";
import type { Profile } from "../application/profile";
import { type Analysis, BATCH_SETTINGS, PRESETS, reportStage } from "../domain/analysis";
import type { EvaluatedDecision } from "../domain/review-search";
import { passCheckpoint } from "../infrastructure/review-checkpoint";
import { Engine } from "../infrastructure/engine";
import { tr } from "./Practice";

type State = NonNullable<Profile["batch"]>["state"];
export function Batch({
  temporary,
  onProgress,
  beforeAnalysis,
  synthetic = false,
  p,
  change,
  active,
  suspend,
  saving,
  show,
  plan,
  open,
}: {
  temporary: boolean;
  onProgress?: (value: BatchProgress | undefined) => void;
  synthetic?: boolean;
  p: Profile;
  change: (patch: Partial<Profile>) => void | Promise<void>;
  beforeAnalysis?: (game: Profile["games"][number], previous?: Analysis) => Promise<boolean>;
  active?: string;
  suspend: boolean;
  saving: boolean;
  show: boolean;
  plan: boolean;
  open: () => void;
}) {
  const [engine] = useState(() => new Engine());
  const [progress, set] = useState<BatchProgress>();
  const { first, done, list, stage, previous } = nextAnalysis(p, active, synthetic);
  const [waiting, setWaiting] = useState(false);
  const task = p.batch;
  const t = tr(p.lang);
  const [hidden, setHidden] = useState(() => document.hidden);
  useEffect(() => {
    const sync = () => setHidden(document.hidden);
    document.addEventListener("visibilitychange", sync);
    return () => document.removeEventListener("visibilitychange", sync);
  }, []);
  const running = task?.state === "working" && !suspend && !hidden;
  const state = (state: State) => {
    if (task) change({ batch: { ...task, state } });
  };
  const fail = useEffectEvent(() => state("failed"));
  const completed = useEffectEvent(
    (game: NonNullable<typeof first>, before: Analysis | undefined, a: Analysis) => {
      const update = publishPass(p, game, before, a, Date.now());
      if (update) return change(update);
    },
  );
  const fresh = useEffectEvent(
    (game: Profile["games"][number], before?: Analysis) => beforeAnalysis?.(game, before) ?? true,
  );
  const notify = useEffectEvent((next: BatchProgress | undefined) => {
    set(next);
    onProgress?.(next);
  });
  useEffect(() => () => engine.dispose(), [engine]);
  useEffect(() => {
    if (!running || !first) {
      engine.dispose();
      notify(undefined);
      return;
    }
    const game = first;
    const job = new AbortController();
    const { signal } = job;
    let retry: ReturnType<typeof setTimeout> | undefined;
    let finished = false;
    let tries = 0;
    const settings =
      stage === "standard" ? PRESETS.standard : stage === "preliminary" ? BATCH_SETTINGS : PRESETS.deep;
    const checkpoint =
      temporary || synthetic || game.provider === "demo" ? undefined : passCheckpoint(game, stage, settings);
    const partial = checkpoint?.completed ?? new Map<number, EvaluatedDecision>();
    async function work() {
      if (signal.aborted) return;
      setWaiting(false);
      await checkpoint?.recover();
      if (signal.aborted) return;
      let last = 0;
      let checkpointAt = 0;
      const progress = (index: number, length: number, evaluation?: { depth: number }) => {
        if (signal.aborted) return;
        const now = performance.now();
        // The trailing sample closes the graph, it is not another move.
        const total = stage === "verifying" ? length : game.moves.length;
        if (index === 0 || now - last > 200 || index >= total) {
          notify({ stage, done: Math.min(index, total), total, id: game.id, depth: evaluation?.depth ?? 0 });
          last = now;
        }
        if (index && (index === 1 || now - checkpointAt > 1000)) {
          checkpoint?.save();
          checkpointAt = now;
        }
      };
      const a = synthetic
        ? await engine.analyze(game.fen, game.moves, BATCH_SETTINGS, progress, signal, { completed: partial })
        : await engine.automatic(game.fen, game.moves, previous, progress, signal, partial);
      if (signal.aborted) return;
      await completed(game, previous, a);
      finished = true;
      checkpoint?.remove();
    }
    async function run() {
      if (signal.aborted) return;
      try {
        if (temporary || !navigator.locks) await work();
        else
          await navigator.locks.request(
            "tempofoil:automatic-analysis",
            { ifAvailable: true },
            async (lock) => {
              if (signal.aborted) return;
              if (lock) {
                if (await fresh(game, previous)) return work();
                if (!signal.aborted) retry = setTimeout(run, 400);
                return;
              }
              // The active writer will announce its saved revision. Re-read
              // current React state before trying to take over a closed tab.
              setWaiting(true);
              retry = setTimeout(run, 2200);
            },
          );
      } catch {
        if (signal.aborted) return;
        checkpoint?.save();
        engine.dispose();
        if (tries++ < 2) retry = setTimeout(run, 500 * 2 ** tries);
        else fail();
      }
    }
    // Give a synchronous pause or manual review precedence over a new pass.
    const timer = setTimeout(run, 100);
    const flush = () => checkpoint?.save();
    window.addEventListener("pagehide", flush);
    return () => {
      window.removeEventListener("pagehide", flush);
      clearTimeout(timer);
      clearTimeout(retry);
      job.abort();
      if (!finished) checkpoint?.save();
    };
  }, [engine, first, previous, running, stage, temporary, synthetic]);
  if (!show || !task || !list.length) return null;
  const current = first?.id === progress?.id && progress?.stage === stage ? progress : undefined;
  const limited = list.filter((g) => reportStage(p.analyses[g.id]) === "insufficient").length;
  const totals = { graded: 0, moves: 0 };
  if (!first)
    for (const g of list)
      for (const m of p.analyses[g.id]?.moves ?? []) {
        totals.moves++;
        if (m.classification) totals.graded++;
      }
  const status =
    saving && (!first || task.state === "paused" || task.state === "cancelled")
      ? t("Saving changes", "Guardando cambios")
      : !first
        ? t("Analysis complete", "Análisis completo")
        : task.state === "failed"
          ? t("Engine unavailable · retry", "Motor no disponible · reintenta")
          : task.state === "cancelled"
            ? t("Cancelled", "Cancelado")
            : running
              ? waiting
                ? t("Analysis in another tab", "Análisis en otra pestaña")
                : stage === "verifying"
                  ? t("Verifying critical positions", "Verificando posiciones críticas")
                  : stage === "standard"
                    ? t("Analyzing game · standard", "Analizando partida · estándar")
                    : t("Preliminary analysis", "Análisis preliminar")
              : t("Paused", "En pausa");
  return (
    <section
      className="batch panel"
      aria-label="Stockfish"
      data-analysis-state={
        !first
          ? limited
            ? "insufficient"
            : "complete"
          : running
            ? stage
            : task.state === "working"
              ? "paused"
              : task.state
      }
      data-game-id={first?.id}
      data-depth={current?.depth}
      data-done={current?.done}
      data-total={current?.total}
    >
      <div>
        {!first && limited > 0 && (
          <small>{t("Search finished · partial results", "Búsqueda terminada · resultados parciales")}</small>
        )}
        <strong>
          {status} · {done}/{list.length}
        </strong>
        {first && running && (
          <small>
            {first.white} · {first.black}{" "}
            {!waiting && current && current.total > 0 && (
              <>
                · {current.done} {t("of", "de")} {current.total}{" "}
                {stage === "verifying" ? t("positions", "posiciones") : t("moves", "movimientos")}
                {current.depth > 0 && " · D" + current.depth}
              </>
            )}
          </small>
        )}
        <progress
          aria-label={t("Games analyzed", "Partidas analizadas")}
          max={list.length}
          value={
            done +
            (running && current && current.total > 0
              ? ((stage === "preliminary" ? 0 : stage === "standard" ? 1 : 2) +
                  (0.99 * current.done) / current.total) /
                3
              : 0)
          }
        />
        <small>
          {temporary
            ? t("Temporary analysis · resets on reload", "Análisis temporal · se reinicia al recargar")
            : first
              ? t(
                  "Keep this tab open. Completed games are saved.",
                  "Mantén esta pestaña abierta. Cada partida terminada se guarda.",
                )
              : t("Both colors · cached on this device", "Ambos colores · guardado en este dispositivo")}
        </small>
        {limited > 0 && (
          <small>
            {t("Insufficient evidence in", "Evidencia insuficiente en")} {limited} ·{" "}
            {t("Review search depth", "Revisa la profundidad alcanzada")}
          </small>
        )}
        {!!task.protected?.length && (
          <small>
            {t(
              "Previous analysis kept to protect saved exercises. Reanalyze manually to compare.",
              "Se conservó el análisis anterior para proteger tus ejercicios. Analiza manualmente para comparar.",
            )}
          </small>
        )}
        {!first && totals.moves > 0 && (
          <small>
            {totals.graded} / {totals.moves} {t("moves classified", "jugadas clasificadas")}
          </small>
        )}
      </div>
      <div className="row">
        {plan && first && running && (
          <small>
            {t(
              "Checking for recurring mistakes. You can start now.",
              "Buscando errores recurrentes. Ya puedes entrenar.",
            )}
          </small>
        )}
        {first && !suspend && (
          <>
            <button onClick={() => state(running ? "paused" : "working")}>
              {running ? <Pause /> : task.state === "failed" ? <RefreshCw /> : <Play />}
              {running ? t("Pause batch", "Pausar lote") : t("Resume batch", "Reanudar lote")}
            </button>
            {task.state !== "cancelled" && (
              <button aria-label={t("Cancel batch", "Cancelar lote")} onClick={() => state("cancelled")}>
                <Square />
              </button>
            )}
          </>
        )}
        {!plan && <button onClick={open}>{t("Training plan", "Plan de práctica")}</button>}
      </div>
    </section>
  );
}
