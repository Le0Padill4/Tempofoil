import type { Lang } from "../domain/courses";
import type { AutoSync, AutoStatus } from "./useAutoSync";

const messages: Record<AutoStatus, [string, string]> = {
  off: ["Solo manual", "Manual only"],
  pending: ["Cambios pendientes en este navegador", "Pending changes in this browser"],
  running: ["Sincronizando…", "Syncing…"],
  synced: ["Sincronizado", "Synced"],
  offline: ["Sin conexión. Se reintentará al volver.", "Offline. Will retry on reconnect."],
  retry: [
    "No se pudo conectar. Se reintentará automáticamente.",
    "Could not connect. Will retry automatically.",
  ],
  expired: ["Inicia sesión con la misma cuenta para continuar.", "Sign in to the same account to continue."],
  conflict: [
    "Hay cambios incompatibles. Pausa la sincronización y exporta ambas copias antes de combinarlas.",
    "Conflicting changes. Pause sync and export both copies before combining.",
  ],
  tooLarge: [
    "La copia supera el límite de 8 MiB. Exporta tu estudio local.",
    "The snapshot exceeds 8 MiB. Export your local study.",
  ],
  storage: [
    "No se pudo confirmar la escritura local. Conserva una copia y revisa el espacio.",
    "Could not confirm the local write. Export a copy and check free space.",
  ],
};
export function AutoSyncPanel({
  sync,
  username,
  lang,
  busy,
  run,
}: {
  sync: AutoSync;
  username?: string;
  lang: Lang;
  busy: boolean;
  run: (job: () => Promise<void>) => Promise<void>;
}) {
  const t = (es: string, en: string) => (lang === "es" ? es : en);
  if (!sync.modern || (!username && !sync.enabled)) return null;
  const matching = username === sync.username;
  const enable = () => {
    if (
      !username ||
      !confirm(
        t(
          "¿Sincronizar automáticamente tu estudio, partidas y notas con esta cuenta? Al activar se combinan ambas copias, con los ajustes, conexiones y sesiones en curso del servidor. Pueden volver elementos eliminados antes de activar. Después también se sincronizan los borrados. Exporta las dos copias antes de activar.",
          "Automatically sync your study, games and notes with this account? Enabling combines both copies using server settings, connections and active sessions. Items removed before enabling can return. Later deletions sync too. Export both copies before enabling.",
        ),
      )
    )
      return;
    void run(() => sync.toggle(username));
  };
  return (
    <section className="stack">
      <strong>{t("Sincronización automática", "Automatic sync")}</strong>
      <small>
        {t(
          "Opcional en este navegador. Se envían los cambios al salir del entrenamiento con la app abierta.",
          "Optional for this browser. Changes sync after training while the app is open.",
        )}
      </small>
      <p role="status" data-sync={sync.status}>
        {messages[sync.status][lang === "es" ? 0 : 1]}
      </p>
      {sync.last && matching && (
        <small>
          {t("Última sincronización", "Last sync")} · {new Date(sync.last).toLocaleString(lang)}
        </small>
      )}
      <div className="row">
        {sync.enabled ? (
          <>
            <button disabled={busy} onClick={() => void run(() => sync.toggle())}>
              {t("Pausar sincronización", "Pause sync")}
            </button>
            {matching && (
              <button disabled={busy || sync.status === "running"} onClick={sync.refresh}>
                {t("Sincronizar ahora", "Sync now")}
              </button>
            )}
          </>
        ) : (
          <button disabled={busy || !username} onClick={enable}>
            {t("Activar sincronización", "Enable automatic sync")}
          </button>
        )}
      </div>
      {sync.enabled && (
        <small>
          {t(
            "Pausa antes de sustituir o combinar copias. Puedes exportar y cerrar otras sesiones sin pausar.",
            "Pause before replacing or combining copies. You can export and sign out other devices without pausing.",
          )}
        </small>
      )}
    </section>
  );
}
