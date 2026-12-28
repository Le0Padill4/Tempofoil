import { useEffect, useState, useEffectEvent } from "react";
import { Pause, Play, Square, RefreshCw } from "lucide-react";
import { commitResult, remaining } from "../application/batch";
import type { Profile } from "../application/profile";
import { BATCH_SETTINGS } from "../domain/analysis";
import { Engine } from "../infrastructure/engine";
import { tr } from "./Practice";

type State = NonNullable<Profile["batch"]>["state"];
export function Batch({
  temporary,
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
  p: Profile;
  change: (patch: Partial<Profile>) => void;
  active?: string;
  suspend: boolean;
  saving: boolean;
  show: boolean;
  plan: boolean;
  open: () => void;
}) {
  const [engine] = useState(() => new Engine());
  const [progress, set] = useState({ id: "", index: 0, total: 0 });
  const { first, done, list } = remaining(p, active);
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
    (game: NonNullable<typeof first>, a: Awaited<ReturnType<Engine["analyze"]>>) => {
      const update = commitResult(p, game, a, Date.now());
      if (update?.analyses) change(update);
      else if (update) state("failed");
    },
  );
  useEffect(() => () => engine.dispose(), [engine]);
  useEffect(() => {
    if (!running || !first) {
      engine.dispose();
      return;
    }
    const job = new AbortController();
    const timer = setTimeout(() => {
      let last = 0;
      engine
        .analyze(
          first.fen,
          first.moves,
          BATCH_SETTINGS,
          (index, total) => {
            const now = performance.now();
            if (!job.signal.aborted && (index === 0 || now - last > 200 || index === total)) {
              set({ index, total, id: first.id });
              last = now;
            }
          },
          job.signal,
        )
        .then((a) => {
          if (!job.signal.aborted) completed(first, a);
        })
        .catch(() => {
          if (!job.signal.aborted) fail();
        });
    }, 100);
    return () => {
      clearTimeout(timer);
      job.abort();
    };
  }, [engine, first, running]);
  if (!show || !task || !list.length) return null;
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
          ? t("Engine unavailable", "Motor no disponible")
          : task.state === "cancelled"
            ? t("Cancelled", "Cancelado")
            : running
              ? t("Local analysis", "Análisis local")
              : t("Paused", "En pausa");
  return (
    <section className="batch panel" aria-label="Stockfish">
      <div>
        <strong>
          {status} · {done}/{list.length}
        </strong>
        {first && running && (
          <small>
            {first.white} · {first.black}{" "}
            {progress.id === first.id && progress.total > 0
              ? " · " + progress.index + "/" + progress.total
              : ""}
          </small>
        )}
        <progress
          aria-label={t("Games analyzed", "Partidas analizadas")}
          max={list.length}
          value={
            done +
            (running && first?.id === progress.id && progress.total > 0
              ? (0.99 * progress.index) / progress.total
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
