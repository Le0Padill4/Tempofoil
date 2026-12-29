import type { AutoSync } from "./useAutoSync";
import { AutoSyncPanel } from "./AutoSyncPanel";
import { OfflineResources } from "./OfflineResources";
import { ArrowRight, Cloud, CloudDownload, CloudUpload, Download, LogOut, Trash } from "lucide-react";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { initial, migrate, type Profile } from "../application/profile";
import { PRESETS } from "../domain/analysis";
import { type AccountSnapshot, account } from "../infrastructure/account";
import { download, largeProfile, readBackup } from "../infrastructure/storage";
import { tr } from "./Practice";
import { Piece } from "./Board";
import { Recovery } from "./AccountRecovery";
import { onSessionChange } from "../infrastructure/session-events";
import { AccountMerge } from "./AccountMerge";
import { AppUpdate } from "./AppUpdate";
export function Preferences({
  autoSync,
  showAccount,
  temporary,
  p,
  change,
  replace,
  onLink,
  storageBlocked,
  offline,
}: {
  p: Profile;
  autoSync?: AutoSync;
  showAccount?: boolean;
  temporary: boolean;
  storageBlocked: boolean;
  offline: boolean;
  change: (values: Partial<Profile>) => void;
  replace: (p: Profile) => Promise<void>;
  onLink: () => void;
}) {
  const t = tr(p.lang);
  const [ready, setReady] = useState(() => !!navigator.serviceWorker?.controller);
  useEffect(() => {
    const sw = navigator.serviceWorker;
    if (!sw) return;
    const activated = () => setReady(!!sw.controller);
    sw.addEventListener("controllerchange", activated);
    return () => sw.removeEventListener("controllerchange", activated);
  }, []);
  const accountArea = useRef<HTMLElement>(null);
  useEffect(() => {
    if (!showAccount) return;
    const frame = requestAnimationFrame(() => {
      accountArea.current?.scrollIntoView({ block: "start" });
      accountArea.current?.focus({ preventScroll: true });
    });
    return () => cancelAnimationFrame(frame);
  }, [showAccount]);
  const [auth, setAuth] = useState<AccountSnapshot>();
  useEffect(() => {
    if (autoSync?.status === "expired") {
      setAuth(undefined);
      return;
    }
    if (autoSync?.status === "synced" && autoSync.username && autoSync.revision) {
      const username = autoSync.username,
        revision = autoSync.revision;
      setAuth((old) =>
        old?.username === username && old.revision === revision
          ? old
          : { username, revision, data: undefined },
      );
    }
  }, [autoSync?.status, autoSync?.username, autoSync?.revision]);
  const version = useRef<Profile | null>(p);
  useLayoutEffect(() => {
    version.current = p;
    return () => {
      version.current = null;
    };
  }, [p]);
  const [create, mode] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, msg] = useState("");
  const [elo, setElo] = useState(String(p.elo));
  useEffect(() => setElo(String(p.elo)), [p.elo]);
  const errors: Record<string, string> = {
    notUploaded: t(
      "Upload a first snapshot before combining devices.",
      "Sube una primera copia antes de combinar dispositivos.",
    ),
    localRetry: t(
      "Server saved. Your device could not apply the changes. Export your local study and combine again.",
      "Servidor actualizado. Este dispositivo no pudo aplicar los cambios. Exporta tu estudio local y vuelve a combinar.",
    ),
    changed: t("Local study changed. Combine again.", "El estudio local cambió. Vuelve a combinar."),
    reviewConflict: t(
      "Both copies changed the same review. Export both copies before choosing one.",
      "Ambas copias cambiaron el mismo repaso. Exporta las dos antes de elegir una.",
    ),
    lineConflict: t(
      "Two versions of a line or note. Export both copies, then align the line before combining.",
      "Hay dos versiones de una línea o nota. Exporta ambas copias y revisa la línea antes de combinar.",
    ),
    diverged: t(
      "Incompatible game or analysis. Both copies preserved. Export both before choosing one.",
      "Partida o análisis incompatible. Se conservan las copias. Exporta ambas antes de elegir una.",
    ),
    conflict: t(
      "Another device changed the snapshot. Combine changes or export both copies before replacing either one.",
      "Otro dispositivo modificó la copia. Combina los cambios o exporta las dos copias antes de sustituir una.",
    ),
    expired: t("Please sign in again.", "Inicia sesión otra vez."),
    invalid: t(
      "Check the username and password requirements.",
      "Revisa los requisitos de usuario y contraseña.",
    ),
    credentials: t("Incorrect credentials.", "Credenciales incorrectas."),
    rate: t("Wait one minute before trying again.", "Espera un minuto para volver a intentar."),
    taken: t("This username is already taken.", "Este usuario ya existe."),
    tooLarge: t(
      "8 MiB sync limit reached. A local export is still available.",
      "Se alcanzó el límite de 8 MiB. Puedes exportar localmente.",
    ),
    backupLimit: t(
      "Restore accepts 50 MiB files, up to 128 MiB after gzip expansion. Keep the original. Try a smaller export.",
      "Se admiten archivos de 50 MiB y hasta 128 MiB al descomprimir. Conserva el original. Prueba una copia más pequeña.",
    ),
    gzip: t(
      "Use a current browser with gzip support. Your study is unchanged.",
      "Usa un navegador actualizado compatible con gzip. Tu estudio sigue intacto.",
    ),
    corrupt: t(
      "Incompatible data. Local study preserved.",
      "Datos incompatibles. Se conserva tu estudio local.",
    ),
  };
  useEffect(() => {
    if (temporary || import.meta.env.VITE_DEVICE_DEMO === "1") return;
    let revision = 0;
    const verify = async () => {
      if (document.hidden || busy) return;
      const id = ++revision;
      try {
        const next = await account.revision();
        // Keep the version the user actually saw until an explicit merge.
        if (id === revision)
          setAuth((old) => (old?.username === next.username ? old : { ...next, data: undefined }));
      } catch (error) {
        if (id === revision && (error as Error).message === "expired") setAuth(undefined);
      }
    };
    void verify();
    document.addEventListener("visibilitychange", verify);
    window.addEventListener("focus", verify);
    window.addEventListener("pageshow", verify);
    const stop = onSessionChange(() => {
      setAuth(undefined);
      void verify();
    });
    return () => {
      stop();
      revision++;
      document.removeEventListener("visibilitychange", verify);
      window.removeEventListener("focus", verify);
      window.removeEventListener("pageshow", verify);
    };
  }, [temporary, busy]);
  async function run(fn: () => Promise<void>) {
    setBusy(true);
    msg("");
    try {
      await fn();
    } catch (e) {
      if ((e as Error).message === "expired") setAuth(undefined);
      msg(
        errors[(e as Error).message] ??
          t(
            "Account service unavailable. Check your connection or run the local server.",
            "Servicio de cuentas no disponible. Revisa la conexión o inicia el servidor local.",
          ),
      );
    } finally {
      setBusy(false);
    }
  }
  const confirmLocalChange = (prompt: string) =>
    confirm(
      largeProfile(p)
        ? t(
            "Your current study exceeds 50 MiB. Cancel and verify a compressed backup on another device first. A recovery-only file cannot be restored here.",
            "Tu estudio actual supera 50 MiB. Cancela y verifica primero una copia comprimida en otro equipo. Las copias de rescate no se pueden restaurar aquí.",
          ) +
            "\n\n" +
            prompt
        : prompt,
    );
  const restore = async (data: unknown) => {
    let next: Profile;
    try {
      next = migrate(data);
    } catch {
      throw Error("corrupt");
    }
    if (
      confirmLocalChange(
        t(
          "Replace all local data? Export first to keep a copy.",
          "¿Reemplazar tus datos locales? Exporta antes para guardar una copia.",
        ),
      )
    ) {
      await autoSync?.toggle();
      await replace(next);
      setElo(String(next.elo));
      msg(t("Restored", "Copia restaurada"));
      return true;
    }
    return false;
  };
  return (
    <div className="stack">
      <h1>{t("Your profile", "Tu perfil")}</h1>
      <AppUpdate lang={p.lang} blocked={busy || storageBlocked} offline={offline} />
      <div className="columns">
        <section className="panel stack">
          <h2>{t("Training goals", "Objetivos")}</h2>
          <p>
            {t(
              "Study as a guest. Link a public chess history to shape your lessons, or start with the opening library.",
              "Estudia como invitado. Vincula un historial público para personalizar las lecciones o empieza con las aperturas.",
            )}
          </p>
          <label>
            {t("Estimated Elo", "Elo estimado")}
            <input
              type="number"
              min="100"
              max="3500"
              value={elo}
              onChange={(e) => {
                setElo(e.target.value);
                const n = Number(e.target.value);
                if (Number.isInteger(n) && n >= 100 && n <= 3500) change({ elo: n, ratingKnown: true });
              }}
              onBlur={() => setElo(String(p.elo))}
            />
          </label>
          <label>
            {t("Preferred time control", "Ritmo preferido")}
            <select
              value={p.tempo ?? ""}
              onChange={(e) => change({ tempo: (e.target.value || undefined) as Profile["tempo"] })}
            >
              <option value="">{t("Any", "Cualquiera")}</option>
              <option value="rapid">{t("Rapid", "Rápidas")}</option>
              <option value="blitz">Blitz</option>
              <option value="bullet">{t("Bullet", "Bala")}</option>
              <option value="daily">{t("Daily", "Diarias")}</option>
            </select>
          </label>
          <label>
            {t("Daily goal", "Meta diaria")}
            <select value={p.minutes} onChange={(e) => change({ minutes: Number(e.target.value) })}>
              {[5, 10, 15, 30].map((n) => (
                <option key={n} value={n}>
                  {n} min
                </option>
              ))}
            </select>
          </label>
          <a href="#progress">{t("Review my learning history", "Revisar mi historial de aprendizaje")}</a>
          {p.sync && (
            <p className="muted">
              {t("Public games", "Partidas públicas")} · {p.sync.provider} / {p.sync.username} ·{" "}
              <a href="#games">{t("Manage", "Gestionar")}</a>
            </p>
          )}
          <button className="primary" onClick={onLink}>
            {t("Link a public profile", "Vincular perfil público")} <ArrowRight />
          </button>
        </section>
        <section className="panel stack">
          <h2>{t("Preferences", "Preferencias")}</h2>
          <label>
            Language / Idioma
            <select value={p.lang} onChange={(e) => change({ lang: e.target.value === "es" ? "es" : "en" })}>
              <option value="en">English</option>
              <option value="es">Español</option>
            </select>
          </label>
          <div className="palette-settings">
            <label>
              {t("Theme", "Tema")}
              <select
                value={p.systemTheme ? "system" : String(p.light)}
                onChange={(e) =>
                  change({ systemTheme: e.target.value === "system", light: e.target.value === "true" })
                }
              >
                <option value="system">{t("Follow system", "Como el sistema")}</option>
                <option value="false">{t("Dark", "Oscuro")}</option>
                <option value="true">{t("Light", "Claro")}</option>
              </select>
            </label>
            <label>
              {t("Interface colors", "Colores de la app")}
              <select
                value={p.palette ?? "classic"}
                onChange={(e) => change({ palette: e.target.value as Profile["palette"] })}
              >
                <option value="olive">{t("Olive", "Oliva")}</option>
                <option value="ocean">{t("Ocean", "Océano")}</option>
                <option value="classic">{t("Classic", "Clásico")}</option>
              </select>
            </label>
          </div>
          <label>
            {t("Piece style", "Estilo de piezas")}
            <select
              value={p.pieces ?? "tempo"}
              onChange={(e) => change({ pieces: e.target.value === "club" ? "club" : "tempo" })}
            >
              <option value="tempo">Tempofoil</option>
              <option value="club">Club</option>
            </select>
          </label>
          <div className="board-settings">
            <label>
              {t("Board palette", "Colores del tablero")}
              <select
                value={p.board ?? "classic"}
                onChange={(e) => change({ board: e.target.value as Profile["board"] })}
              >
                <option value="linen">{t("Olive and linen", "Oliva y lino")}</option>
                <option value="classic">{t("Classic green and cream", "Verde clásico y crema")}</option>
                <option value="blue">{t("Blue and ivory", "Azul y marfil")}</option>
                <option value="jade">{t("Jade and sand", "Jade y arena")}</option>
                <option value="sage">{t("Sage and sand", "Verde y arena")}</option>
                <option value="walnut">{t("Walnut and cream", "Nogal y crema")}</option>
                <option value="navy">{t("Navy and slate", "Azul marino y pizarra")}</option>
              </select>
            </label>
            <span key={p.pieces} className="board-sample" aria-hidden="true">
              <span>
                <Piece type="n" set={p.pieces ?? "tempo"} color="w" />
              </span>
              <span className="deep">
                <Piece type="n" set={p.pieces ?? "tempo"} color="b" />
              </span>
            </span>
          </div>
          <label className="row">
            <input type="checkbox" checked={!!p.haptics} onChange={() => change({ haptics: !p.haptics })} />
            {t("Move vibration, when supported", "Vibración al mover, si está disponible")}
          </label>
          <label>
            <input type="checkbox" checked={p.contrast} onChange={() => change({ contrast: !p.contrast })} />
            {t("High contrast board and text", "Tablero de alto contraste y texto más nítido")}
          </label>
          <label className="row">
            <input
              type="checkbox"
              checked={!!p.audio}
              onChange={(e) => change({ audio: e.target.checked })}
            />
            {t("Move sound", "Sonido de las jugadas")}
          </label>
          <label>
            {t("Review notation", "Notación de revisión")}
            <select
              value={p.notationLang ?? "en"}
              onChange={(e) => change({ notationLang: e.target.value === "es" ? "es" : "en" })}
            >
              <option value="en">{t("International", "Internacional")} · Nf3</option>
              <option value="es">Español · Cf3</option>
            </select>
          </label>
          <label>
            {t("Default analysis", "Análisis predeterminado")}
            <select
              value={p.settings.depth}
              onChange={(e) =>
                change({ settings: Object.values(PRESETS).find((s) => s.depth === Number(e.target.value)) })
              }
            >
              {!Object.values(PRESETS).some((s) => s.depth === p.settings.depth) && (
                <option value={p.settings.depth}>
                  {t("Saved depth", "Profundidad guardada")} · {p.settings.depth}
                </option>
              )}
              {Object.values(PRESETS).map((s, i) => (
                <option value={s.depth} key={s.depth}>
                  {[t("Quick", "Rápido"), t("Standard", "Estándar"), t("Deep", "Profundo")][i]} · {s.depth}
                </option>
              ))}
            </select>
          </label>
          <small>
            {t(
              "Board controls: tap two squares, or use arrows and Enter. Escape clears your selection.",
              "Tablero con dos toques, o flechas y Enter. Escape borra la selección.",
            )}
          </small>
        </section>
        {!temporary && import.meta.env.VITE_DEVICE_DEMO !== "1" && (
          <section
            ref={accountArea}
            tabIndex={-1}
            className="panel stack"
            style={{ scrollMarginTop: "5rem" }}
          >
            <h2>
              <Cloud /> {t("Optional sync", "Sincronización opcional")}
            </h2>
            <p>
              {t(
                "Local study stays on this browser. Transfer a snapshot between devices using the same server. Upload includes games and notes. Signing out leaves local data on this device. On a shared device also revoke Lichess access under Games.",
                "El estudio local queda en este navegador. Transfiere una copia entre equipos con el mismo servidor. Incluye partidas y notas. Cerrar sesión conserva los datos en el dispositivo. En un equipo compartido revoca también el acceso a Lichess desde Partidas.",
              )}
            </p>
            {autoSync && (
              <AutoSyncPanel sync={autoSync} username={auth?.username} lang={p.lang} busy={busy} run={run} />
            )}
            {!auth ? (
              <form
                className="stack"
                onSubmit={(e) => {
                  e.preventDefault();
                  const data = new FormData(e.currentTarget);
                  run(async () => {
                    const signedIn = await account[create ? "register" : "login"](
                      String(data.get("username")),
                      String(data.get("password")),
                    );
                    mode(false);
                    setAuth(signedIn);
                  });
                }}
              >
                <label>
                  {t("Tempofoil username", "Usuario de Tempofoil")}
                  <input
                    name="username"
                    required
                    pattern={"[A-Za-z0-9_\\-]{3,32}"}
                    autoComplete="username"
                    minLength={3}
                    maxLength={32}
                  />
                </label>
                <label>
                  {t("Tempofoil password", "Contraseña de Tempofoil")}
                  <input
                    type="password"
                    name="password"
                    minLength={12}
                    maxLength={128}
                    required
                    autoComplete={create ? "new-password" : "current-password"}
                  />
                </label>
                <small>
                  {t(
                    "3–32 letters, numbers, _ or -. Use a unique password of at least 12 characters.",
                    "3–32 letras, números, _ o -. Usa una contraseña única de al menos 12 caracteres.",
                  )}
                </small>
                <div className="row">
                  <button className="primary" type="submit" disabled={busy}>
                    {create ? t("Create account", "Crear cuenta") : t("Sign in", "Iniciar sesión")}
                  </button>
                  <button type="button" disabled={busy} onClick={() => mode(!create)}>
                    {create ? t("Back to sign in", "Volver al ingreso") : t("Register", "Registrarme")}
                  </button>
                </div>
              </form>
            ) : (
              <>
                <strong>
                  @{auth.username} · {t("Revision", "Versión")} {auth.revision}
                </strong>
                <div className="row">
                  <button
                    disabled={busy || storageBlocked || offline || autoSync?.enabled}
                    onClick={() =>
                      run(async () => {
                        if (
                          !confirm(
                            t(
                              "Replace the server snapshot with local data?",
                              "¿Reemplazar la copia del servidor por los datos locales?",
                            ),
                          )
                        )
                          return;
                        const a = await account.save(auth.revision, p, auth.username);
                        setAuth(a);
                        msg(t("Uploaded", "Copia enviada"));
                      })
                    }
                  >
                    <CloudUpload />
                    {t("Upload", "Subir")}
                  </button>
                  <button
                    disabled={busy || storageBlocked || offline || autoSync?.enabled}
                    onClick={() =>
                      run(async () => {
                        const a = await account.get();
                        if (a.username !== auth.username) throw Error("expired");
                        if (!a.data) {
                          msg(t("No snapshot yet.", "Todavía no hay copia."));
                          return;
                        }
                        if (version.current !== p) throw Error("changed");
                        if (await restore(a.data)) setAuth(a);
                      })
                    }
                  >
                    <CloudDownload />
                    {t("Download", "Descargar")}
                  </button>
                  <button
                    disabled={busy}
                    onClick={() =>
                      run(async () => {
                        await account.logout(auth.username);
                        setAuth(undefined);
                        await autoSync?.toggle();
                      })
                    }
                  >
                    <LogOut />
                    {t("Sign out", "Salir")}
                  </button>
                </div>
                <AccountMerge
                  key={auth.username}
                  p={p}
                  auth={auth}
                  disabled={busy || offline || storageBlocked}
                  automatic={autoSync?.enabled}
                  run={run}
                  report={msg}
                  replace={replace}
                  updated={(snapshot, profile) => {
                    setAuth(snapshot);
                    setElo(String(profile.elo));
                  }}
                />
                <details key={auth.username}>
                  <summary>{t("Delete server account", "Eliminar cuenta del servidor")}</summary>
                  <form
                    className="stack"
                    onSubmit={(e) => {
                      e.preventDefault();
                      const pw = String(new FormData(e.currentTarget).get("password"));
                      if (
                        confirm(
                          t(
                            "Permanently delete this server account?",
                            "¿Eliminar definitivamente esta cuenta del servidor?",
                          ),
                        )
                      )
                        run(async () => {
                          await account.remove(pw, auth.username);
                          setAuth(undefined);
                          await autoSync?.toggle();
                          msg(t("Account deleted", "Cuenta eliminada"));
                        });
                    }}
                  >
                    <label>
                      {t("Confirm password", "Confirma la contraseña")}
                      <input type="password" name="password" required autoComplete="current-password" />
                    </label>
                    <button className="danger" type="submit" disabled={busy}>
                      {t("Delete account", "Eliminar cuenta")}
                    </button>
                  </form>
                </details>
              </>
            )}
            <Recovery
              key={auth?.username}
              t={t}
              username={auth?.username}
              disabled={busy || offline}
              run={run}
            />
          </section>
        )}
        <section className="panel stack">
          <h2>{t("Local data", "Datos locales")}</h2>
          <details className="install-guide">
            <summary>{t("Install and practice offline", "Instalar y practicar sin conexión")}</summary>
            <OfflineResources lang={p.lang} online={!offline} />
            <p>
              {ready
                ? t(
                    "Offline support is active in this browser.",
                    "El modo sin conexión está activo en este navegador.",
                  )
                : t(
                    "Offline access is not confirmed yet. Reopen online to finish setup.",
                    "Aún no se confirmó el acceso sin conexión. Vuelve a abrir con internet para prepararlo.",
                  )}
            </p>
            <p>
              {t(
                "On iPhone use Share in Safari and choose Add to Home Screen. On Android use Install app in the browser menu if offered.",
                "En iPhone, usa Compartir en Safari y elige Agregar a inicio. En Android, busca Instalar aplicación en el menú del navegador si está disponible.",
              )}
            </p>
            <small>
              {t(
                "Open the installed app online first. Run an analysis to cache the engine. Imports and account backups still require internet.",
                "Abre la app instalada con internet la primera vez. Ejecuta un análisis para guardar el motor. Para importar partidas públicas y usar la cuenta necesitas conexión.",
              )}
            </small>
          </details>
          {import.meta.env.VITE_DEVICE_DEMO === "1" && (
            <p>
              {t(
                "Progress is saved in this browser. Export a copy to move it to another device or keep it before clearing your browser data.",
                "El progreso se guarda en este navegador. Exporta una copia para cambiar de dispositivo o antes de borrar los datos del navegador.",
              )}
            </p>
          )}
          <button disabled={busy} onClick={() => run(() => download(p))}>
            <Download />
            {t("Export all data", "Exportar datos")}
          </button>
          <label>
            {t("Restore a JSON export", "Restaurar una copia JSON")}
            <input
              type="file"
              accept=".json,.gz"
              disabled={busy}
              onChange={(e) => {
                const f = e.target.files?.[0];
                e.target.value = "";
                if (f)
                  run(async () => {
                    await restore(await readBackup(f));
                  });
              }}
            />
          </label>
          <small>
            {t(
              "Keep your backup private. Restore accepts JSON or JSON.gz up to 50 MiB, or 128 MiB after decompression.",
              "Mantén tu copia privada. Restaura JSON o JSON.gz de hasta 50 MiB y 128 MiB tras descomprimir.",
            )}
          </small>
          <button
            className="danger"
            disabled={busy}
            onClick={() => {
              if (
                confirmLocalChange(
                  t(
                    "Erase all local study? This cannot be undone.",
                    "¿Borrar el estudio local? Esta acción es irreversible.",
                  ),
                )
              ) {
                run(async () => {
                  await autoSync?.toggle();
                  await replace(initial(p.lang));
                  setElo("1200");
                  msg(t("Local data cleared", "Datos locales borrados"));
                });
              }
            }}
          >
            <Trash />
            {t("Erase local data", "Borrar datos locales")}
          </button>
          <small>
            {t(
              "Tempofoil is independent of Chess.com and Lichess. Use completed games only. No activity tracking.",
              "Tempofoil es independiente de Chess.com y Lichess. Solo partidas terminadas. Sin seguimiento de actividad.",
            )}
          </small>
          <div className="row">
            <a href="/engine/Copying.txt">Stockfish GPLv3</a>
            <a href="/engine/source.tar.gz">{t("Source", "Código fuente")}</a>
            <a href="/licenses.txt">{t("Attributions", "Atribuciones")}</a>
          </div>
        </section>
      </div>
      {message && (
        <p role="status" className="notice">
          {message}
        </p>
      )}
    </div>
  );
}
