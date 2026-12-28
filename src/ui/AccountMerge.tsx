import { useLayoutEffect, useRef, useState } from "react";
import type { Profile } from "../application/profile";
import type { SettingsSource } from "../application/sync";
import { account, prepareSync, type AccountSnapshot } from "../infrastructure/account";
import { download } from "../infrastructure/storage";
import { tr } from "./Practice";

type Props = {
  p: Profile;
  auth: AccountSnapshot;
  disabled: boolean;
  automatic?: boolean;
  run: (work: () => Promise<void>) => Promise<void>;
  report: (message: string) => void;
  replace: (next: Profile) => Promise<void>;
  updated: (snapshot: AccountSnapshot, profile: Profile) => void;
};

export function AccountMerge({ p, auth, disabled, automatic, run, report, replace, updated }: Props) {
  const t = tr(p.lang);
  const [prefer, setPrefer] = useState<SettingsSource>("device");
  const active = useRef<{ device: Profile; job: AbortController } | null>(null);
  // A game analysis or another settings edit can commit while the worker runs.
  // Never apply a snapshot computed against a different local revision.
  useLayoutEffect(
    () => () => {
      if (active.current?.device === p) active.current.job.abort();
    },
    [p],
  );
  async function newest() {
    const latest = await account.get();
    if (latest.username !== auth.username) throw Error("expired");
    if (!latest.data) throw Error("notUploaded");
    return latest;
  }
  async function merge() {
    const job = new AbortController();
    active.current = { device: p, job };
    try {
      const latest = await newest();
      if (job.signal.aborted) throw Error("changed");
      const { merged, patch } = await prepareSync(
        { device: p, server: latest.data as Profile, prefer },
        job.signal,
      );
      if (job.signal.aborted) throw Error("changed");
      const counts = [
        merged.lines.length + " " + t("lines", "líneas"),
        merged.study.history.length + " " + t("attempts", "intentos"),
        merged.games.length + " " + t("games", "partidas"),
      ].join(" · ");
      if (
        !confirm(
          t(
            "Save the combined study here and on the server?",
            "¿Guardar el estudio combinado aquí y en el servidor?",
          ) +
            "\n" +
            counts +
            "\n" +
            t("Server revision", "Revisión del servidor") +
            " " +
            latest.revision,
        )
      )
        return;
      const result = await account.patch(latest.revision, patch, auth.username);
      if (job.signal.aborted) throw Error("localRetry");
      active.current = null;
      try {
        await replace(merged);
      } catch {
        throw Error("localRetry");
      }
      updated({ ...result, data: merged }, merged);
      report(t("Studies combined", "Estudios combinados"));
    } catch (e) {
      if (job.signal.aborted && !(e instanceof Error && e.message === "localRetry")) throw Error("changed");
      throw e;
    } finally {
      active.current = null;
    }
  }
  return (
    <>
      <details>
        <summary>{t("Combine device and server", "Combinar dispositivo y servidor")}</summary>
        <div className="stack">
          <p>
            {t(
              "Add games, notes and learning history from both copies. Removed items can return. Conflicting reviews or annotations stop the merge. Export both copies before resolving a conflict.",
              "Suma partidas, notas y aprendizaje de las dos copias. Pueden reaparecer elementos borrados. Si los repasos o las notas son incompatibles, se detiene la combinación. Exporta ambas copias antes de resolver un conflicto.",
            )}
          </p>
          <label>
            {t(
              "Keep settings, connections and current sessions from",
              "Conservar ajustes, conexiones y sesiones en curso de",
            )}
            <select
              value={prefer}
              disabled={disabled}
              onChange={(e) => setPrefer(e.target.value === "server" ? "server" : "device")}
            >
              <option value="device">{t("This device", "Este dispositivo")}</option>
              <option value="server">{t("Server", "Servidor")}</option>
            </select>
          </label>
          <button className="primary" disabled={disabled || automatic} onClick={() => run(merge)}>
            {t("Combine changes", "Combinar cambios")}
          </button>
          <button disabled={disabled} onClick={() => run(async () => download((await newest()).data))}>
            {t("Export server copy", "Exportar copia del servidor")}
          </button>
        </div>
      </details>
      <button
        disabled={disabled}
        onClick={() =>
          run(async () => {
            if (
              !confirm(
                t("Sign out on every other device?", "¿Cerrar sesión en todos los demás dispositivos?"),
              )
            )
              return;
            const { revoked } = await account.revoke(auth.username);
            report(t("Other sessions closed", "Otras sesiones cerradas") + " · " + revoked);
          })
        }
      >
        {t("Sign out other devices", "Cerrar otras sesiones")}
      </button>
    </>
  );
}
