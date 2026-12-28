import { useEffect, useState } from "react";
import type { Profile } from "../application/profile";
import type { Game } from "../domain/game";
import { links, handle, detach } from "../application/public-profiles";
import type { Sync } from "../infrastructure/providers";
import { tr } from "./Practice";
async function provider(path: string, action = false) {
  const response = await fetch("/api/lichess/" + path, {
    method: action ? "POST" : "GET",
    headers: { "X-Tempofoil": "1" },
    cache: "no-store",
  });
  if (!response.ok || !response.headers.get("content-type")?.includes("application/json"))
    throw Error("Unavailable");
  return (await response.json()) as { subject?: string; url?: string; status: string };
}
export default function Linked({
  p,
  change,
  onImport,
}: {
  p: Profile;
  change: (patch: Partial<Profile>) => void;
  onImport: (games: Game[], s: Sync) => void;
}) {
  const all = links(p);
  const t = tr(p.lang);
  const [grant, set] = useState<Awaited<ReturnType<typeof provider>>>();
  const [failed, warn] = useState(false);
  const [pending, busy] = useState(false);
  useEffect(() => {
    let active = true;
    if (navigator.onLine)
      void provider("status")
        .then((r) => {
          if (active) set(r);
        })
        .catch(() => {});
    return () => {
      active = false;
    };
  }, []);
  async function connect() {
    busy(true);
    warn(false);
    try {
      const r = await provider(grant?.subject ? "disconnect" : "begin", true);
      if (r.url && new URL(r.url).origin === "https://lichess.org") location.assign(r.url);
      else set(r);
    } catch {
      warn(true);
    } finally {
      busy(false);
    }
  }
  if (!all.length && (!grant || grant.status === "unavailable")) return null;
  return (
    <details className="panel linked-profiles" open={/^#games\/(connected|denied)$/.test(location.hash)}>
      <summary>
        {t("Linked profiles", "Perfiles vinculados")} · {all.length}
      </summary>
      <div className="stack">
        {location.hash === "#games/denied" && (
          <p role="alert">
            {t(
              "Authorization was not completed. Try again or use a public username.",
              "No se completó la autorización. Reintenta o usa un nombre público.",
            )}
          </p>
        )}
        <p>
          {t(
            "Switching selects games for analysis. Training history and the repertoire stay on this device.",
            "Al cambiar de perfil eliges qué partidas analizar. El historial y el repertorio se conservan en este dispositivo.",
          )}
        </p>
        {all.map((s) => {
          const active = p.sync && handle(p.sync) === handle(s);
          return (
            <section key={handle(s)} className="stack">
              <strong>
                {s.provider} · {s.username}
              </strong>
              <div className="row">
                <button disabled={active} onClick={() => onImport(p.games, s)}>
                  {active ? t("Active", "Activo") : t("Use profile", "Usar perfil")}
                </button>
                {!active && (
                  <button onClick={() => change(detach(p, s))}>{t("Unlink", "Desvincular")}</button>
                )}
                <button
                  onClick={() => {
                    if (
                      confirm(
                        t(
                          "Remove this association and its games? Unique games, analyses and attached reviews will be erased. Shared games remain with their other source.",
                          "¿Eliminar este vínculo y sus partidas? Se borrarán las partidas exclusivas, sus análisis y repasos asociados. Las compartidas conservarán la otra fuente.",
                        ),
                      )
                    )
                      change(detach(p, s, true));
                  }}
                >
                  {t("Delete imports", "Eliminar importaciones")}
                </button>
              </div>
            </section>
          );
        })}
        {grant && grant.status !== "unavailable" && (
          <>
            <strong>Lichess OAuth · {grant.subject ?? t("Disconnected", "Sin conexión")}</strong>
            <small>
              {t(
                "Optional verification for this browser for up to one hour. No extra permissions. Enables aggregate queries on request. Imports remain public. Revoke here separately before leaving a shared device.",
                "Verificación opcional en este navegador durante una hora como máximo. Sin permisos adicionales. Permite consultar estadísticas agregadas a petición. La importación sigue siendo pública. Revoca aquí el acceso antes de dejar un dispositivo compartido.",
              )}
            </small>
            <button disabled={pending} onClick={connect}>
              {grant.subject
                ? t("Revoke Lichess access", "Revocar acceso a Lichess")
                : t("Authorize on Lichess", "Autorizar en Lichess")}
            </button>
            {grant.subject && (
              <button
                onClick={() =>
                  onImport(
                    p.games,
                    all.find((s) => s.provider === "lichess" && s.username === grant.subject) ?? {
                      provider: "lichess",
                      username: grant.subject ?? "",
                      at: 0,
                      incomplete: false,
                      limit: 100,
                    },
                  )
                }
              >
                {t("Use verified username", "Usar nombre verificado")}
              </button>
            )}
            {failed && (
              <p role="alert">
                {t(
                  "Check authorization on Lichess or retry.",
                  "Comprueba la autorización en Lichess o vuelve a intentar.",
                )}
              </p>
            )}
          </>
        )}
      </div>
    </details>
  );
}
