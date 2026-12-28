import { useState, useEffect, useRef } from "react";
import type { Lang } from "../domain/courses";
import { downloadEngine, inventory } from "../infrastructure/offline";
export function OfflineResources({ lang, online }: { lang: Lang; online: boolean }) {
  const t = (en: string, es: string) => (lang === "es" ? es : en);
  const [state, set] = useState<Awaited<ReturnType<typeof inventory>>>();
  const [failed, fail] = useState(false);
  const [step, report] = useState<number>();
  const job = useRef<AbortController | null>(null);
  const revision = useRef(0);
  useEffect(() => {
    // Settings can mount before the first installation has populated its cache.
    // Discard older reads if activation or a completed download starts a fresh one.
    function refresh() {
      const request = ++revision.current;
      inventory()
        .then((result) => {
          if (request === revision.current) set(result);
        })
        .catch(() => {
          if (request === revision.current) fail(true);
        });
    }
    const worker = navigator.serviceWorker;
    worker?.addEventListener("controllerchange", refresh);
    refresh();
    return () => {
      worker?.removeEventListener("controllerchange", refresh);
      revision.current++;
      job.current?.abort();
    };
  }, []);
  const ready = (ok: boolean) => (ok ? t("available", "disponible") : t("not confirmed", "sin confirmar"));
  async function save() {
    const controller = new AbortController();
    job.current = controller;
    fail(false);
    report(0);
    try {
      await downloadEngine(controller.signal, report);
      controller.signal.throwIfAborted();
      const request = ++revision.current;
      const result = await inventory();
      if (request !== revision.current) return;
      if (!result.engine) throw Error("storage");
      set(result);
    } catch {
      if (!controller.signal.aborted) fail(true);
    } finally {
      report(undefined);
      job.current = null;
    }
  }
  return (
    <div className="stack resources">
      {state && (
        <p>
          {t("Lessons and catalog", "Lecciones y catálogo")} · {ready(state.app)}
          <br />
          Stockfish 19 · {ready(state.engine)}
          {state.free !== undefined && (
            <>
              <br />
              {t("Estimated free storage", "Espacio libre estimado")} · {state.free} MiB
            </>
          )}
        </p>
      )}
      {failed && (
        <p>
          {t(
            "Could not verify the download. Check storage and retry online.",
            "No se pudo verificar la descarga. Comprueba el espacio y reintenta con conexión.",
          )}
        </p>
      )}
      {step !== undefined ? (
        <button onClick={() => job.current?.abort()}>
          {t("Cancel", "Cancelar")} · {step}/2
        </button>
      ) : (
        !state?.engine && (
          <button disabled={!online} onClick={save}>
            {t("Download Stockfish offline", "Descargar Stockfish sin conexión")} · 1.9 MB
          </button>
        )
      )}
    </div>
  );
}
