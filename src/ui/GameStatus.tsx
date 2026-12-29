import { Activity, CircleCheck, TriangleAlert } from "lucide-react";
import { useSyncExternalStore } from "react";
import type { BatchProgress } from "../application/batch";
import type { Profile } from "../application/profile";
import { CLASSIFIER_VERSION, reportStage, type Analysis } from "../domain/analysis";
import type { Lang } from "../domain/courses";
import { tr } from "./Practice";
import "./game-status.css";

// Progress changes several times a second. Keep those renders local to the
// status indicator instead of recalculating a lesson and its graph every tick.
export function progressSource() {
  let value: BatchProgress | undefined;
  const listeners = new Set<() => void>();
  return {
    get: () => value,
    subscribe: (fn: () => void) => {
      listeners.add(fn);
      return () => {
        listeners.delete(fn);
      };
    },
    publish: (next?: BatchProgress) => {
      if (value === next) return;
      value = next;
      for (const fn of listeners) fn();
    },
  };
}
export type ProgressSource = ReturnType<typeof progressSource>;
const idle = progressSource();
export function GameStatus({
  source = idle,
  id,
  report,
  batch,
  lang,
}: {
  source?: ProgressSource;
  id: string;
  report?: Analysis;
  batch?: Profile["batch"];
  lang: Lang;
}) {
  const latest = useSyncExternalStore(source.subscribe, source.get);
  const t = tr(lang);
  const state = batch?.ids.includes(id) ? batch.state : undefined;
  const live = latest?.id === id && state === "working" ? latest : undefined;
  const stage = reportStage(report);
  const held = batch?.protected?.includes(id);
  const status =
    live?.stage === "verifying"
      ? t("Checking critical positions", "Verificando posiciones críticas")
      : live?.stage === "standard"
        ? t("Analyzing game", "Analizando partida")
        : live
          ? t("Preparing preview", "Preparando vista previa")
          : held
            ? t("Protected review · check manually", "Repaso protegido · revisa manualmente")
            : stage === "verified"
              ? t("Analysis complete", "Análisis completo")
              : state === "paused"
                ? t("Paused", "En pausa")
                : state === "failed"
                  ? t("Failed · retry in Games", "Falló · reintenta en Mis partidas")
                  : state === "cancelled"
                    ? t("Cancelled", "Cancelado")
                    : report && report.classifier !== CLASSIFIER_VERSION
                      ? t(
                          "Earlier analysis · refresh to update grades",
                          "Análisis anterior · repite para actualizar notas",
                        )
                      : {
                          pending: t("Pending", "Pendiente"),
                          preliminary: t("Preliminary analysis", "Análisis preliminar"),
                          standard: t("Standard analysis", "Análisis estándar"),
                          insufficient: t("Insufficient evidence", "Evidencia insuficiente"),
                        }[stage];
  const depth = live?.depth || (report && Math.min(...report.moves.map((m) => m.depth)));
  const Icon =
    stage === "verified"
      ? CircleCheck
      : held || stage === "insufficient" || state === "failed"
        ? TriangleAlert
        : Activity;
  return (
    <div className="game-status" data-stage={stage}>
      <span>
        <Icon size={16} />
        {status}
        {live && " · " + live.done + t(" of ", " de ") + live.total}
        {!!depth && " · D" + depth}
      </span>
      {live && live.total > 0 && <progress aria-label={status} max={live.total} value={live.done} />}
      {stage === "preliminary" && (live || state === "paused" || state === "failed") && (
        <small>{t("Preliminary results", "Resultados preliminares")}</small>
      )}
    </div>
  );
}
