import { useState, useEffect, useRef } from "react";
import type { Lang } from "../domain/courses";
import { downloadEngine, inventory } from "../infrastructure/offline";
export function OfflineResources({ lang, online }: { lang: Lang; online: boolean }) {
  const t = (en: string, es: string) => (lang === "es" ? es : en);
  const [state, set] = useState<Awaited<ReturnType<typeof inventory>>>();
  const [failed, fail] = useState(false);
  const [step, report] = useState<number>();
  const job = useRef<AbortController | null>(null);
  useEffect(() => {
    let active = true;
    inventory()
      .then((result) => {
        if (active) set(result);
      })
      .catch(() => {
        if (active) fail(true);
      });
    return () => {
      active = false;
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
      const result = await inventory();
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
