import { version as versionNumber } from "../../package.json";
import { CheckCircle2, RefreshCw } from "lucide-react";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import type { Lang } from "../domain/courses";
import { installedVersion, updateApp, type UpdatePhase } from "../infrastructure/appUpdate";
import "./app-update.css";

type Status = UpdatePhase | "idle" | "current" | "failed" | "deferred" | "reload" | "updated";
const confirmation = "tempofoil:updated-from";
function initialStatus(): Status {
  try {
    const previous = sessionStorage.getItem(confirmation);
    if (previous && installedVersion() && previous !== installedVersion()) return "updated";
  } catch {
    /* A private session may disallow session storage. */
  }
  return "idle";
}

export function AppUpdate({ lang, blocked, offline }: { lang: Lang; blocked: boolean; offline: boolean }) {
  const t = (en: string, es: string) => (lang === "es" ? es : en);
  const [status, show] = useState<Status>(initialStatus);
  const [waiting, announce] = useState(false);
  useEffect(() => {
    if (!navigator.serviceWorker) return;
    const clean = new AbortController();
    const { signal } = clean;
    navigator.serviceWorker
      .getRegistration("/")
      .then((reg) => {
        if (!reg || signal.aborted) return;
        const listen = () => {
          if (reg.waiting && navigator.serviceWorker.controller) announce(true);
          const worker = reg.installing;
          worker?.addEventListener(
            "statechange",
            () => {
              if (worker.state === "installed" && navigator.serviceWorker.controller) announce(true);
            },
            { signal },
          );
        };
        listen();
        reg.addEventListener("updatefound", listen, { signal });
      })
      .catch(() => {});
    return () => clean.abort();
  }, []);
  const request = useRef<AbortController | null>(null);
  const guarded = useRef(blocked);
  useLayoutEffect(() => {
    guarded.current = blocked;
  }, [blocked]);
  useEffect(() => {
    try {
      sessionStorage.removeItem(confirmation);
    } catch {
      /* Feedback only. */
    }
    return () => request.current?.abort();
  }, []);
  const version = installedVersion();
  const supported = !!version && "serviceWorker" in navigator;
  const busy =
    status === "checking" || status === "downloading" || status === "activating" || status === "reload";
  const success = status === "current" || status === "updated";
  const messages: Record<Status, string> = {
    idle: waiting
      ? t(
          "An update is ready. Install it when you finish practicing.",
          "Hay una actualización lista. Instálala cuando termines de practicar.",
        )
      : t(
          "The app reloads only if there’s a new version.",
          "La app solo se recargará si hay una versión nueva.",
        ),
    checking: t("Checking for updates…", "Buscando actualizaciones…"),
    downloading: t("Downloading the new version…", "Descargando la nueva versión…"),
    activating: t("Installing the update…", "Instalando la actualización…"),
    reload: t("Opening the new version…", "Abriendo la nueva versión…"),
    updated: t("Tempofoil was updated.", "Tempofoil se actualizó correctamente."),
    current: t("You have the latest version.", "Ya tienes la última versión."),
    failed: t(
      "Couldn’t update. Check your connection and try again.",
      "No se pudo actualizar. Revisa la conexión y vuelve a intentarlo.",
    ),
    deferred: t(
      "Try again once your changes are saved.",
      "Vuelve a intentarlo cuando se guarden los cambios.",
    ),
  };
  const message = !supported
    ? t(
        "Updates are available in the installed app or on the secure site.",
        "Las actualizaciones están disponibles en la app instalada o en el sitio seguro.",
      )
    : offline
      ? t(
          "Connect to the internet to check for updates.",
          "Sin conexión. Conéctate a internet para actualizar.",
        )
      : blocked && !busy
        ? messages.deferred
        : messages[status];

  async function check() {
    if (request.current || offline || !supported || guarded.current) return;
    const job = new AbortController();
    request.current = job;
    const timer = window.setTimeout(() => {
      if (job.signal.aborted) return;
      job.abort();
      request.current = null;
      show("failed");
    }, 60000);
    const canActivate = () => !guarded.current && !job.signal.aborted && location.hash === "#settings";
    try {
      const result = await updateApp(
        job.signal,
        (state) => {
          if (!job.signal.aborted) show(state);
        },
        canActivate,
      );
      if (job.signal.aborted) return;
      if (!canActivate()) {
        show("deferred");
        return;
      }
      show(result);
      if (result === "reload") {
        try {
          sessionStorage.setItem(confirmation, version);
        } catch {
          /* Reload even without confirmation. */
        }
        window.location.reload();
      }
    } catch {
      if (!job.signal.aborted) show("failed");
    } finally {
      window.clearTimeout(timer);
      if (request.current === job) request.current = null;
    }
  }
  return (
    <section className="app-update panel" aria-labelledby="version-title">
      <div>
        <h2 id="version-title">
          Tempofoil {versionNumber}{" "}
          {version && (
            <small>
              {t("Version", "Versión")} {version.slice(10, 17)}
            </small>
          )}
        </h2>
        <p role="status" aria-atomic="true">
          {message}
        </p>
      </div>
      <button
        type="button"
        onClick={check}
        disabled={busy || offline || !supported || blocked}
        aria-busy={busy}
      >
        {success && !offline ? <CheckCircle2 aria-hidden="true" /> : <RefreshCw aria-hidden="true" />}
        {busy
          ? t("Updating…", "Actualizando…")
          : t("Update to the latest version", "Actualizar a la última versión")}
      </button>
    </section>
  );
}
