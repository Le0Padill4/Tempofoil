import { useEffect, useState } from "react";
import { account } from "../infrastructure/account";
import { download } from "../infrastructure/storage";
import type { tr } from "./Practice";

export function Recovery({
  username,
  t,
  disabled,
  run,
}: {
  username?: string;
  t: ReturnType<typeof tr>;
  disabled: boolean;
  run: (fn: () => Promise<void>) => Promise<void>;
}) {
  const [secret, show] = useState("");
  const [done, reset] = useState(false);
  useEffect(() => {
    if (!secret) return;
    const clear = () => show("");
    const timer = setTimeout(clear, 120000);
    window.addEventListener("pagehide", clear);
    document.addEventListener("visibilitychange", clear);
    return () => {
      clearTimeout(timer);
      window.removeEventListener("pagehide", clear);
      document.removeEventListener("visibilitychange", clear);
    };
  }, [secret]);
  return (
    <>
      {username && (
        <button
          disabled={disabled}
          onClick={() => run(async () => download(await account.archive(username)))}
        >
          {t("Export account records", "Exportar datos de la cuenta")}
        </button>
      )}
      <details
        onToggle={(e) => {
          if (!e.currentTarget.open) {
            show("");
            reset(false);
          }
        }}
      >
        <summary>
          {username
            ? t("Recovery code", "Código de recuperación")
            : t("Forgot your password?", "¿Olvidaste tu contraseña?")}
        </summary>
        <form
          className="stack"
          onSubmit={(e) => {
            e.preventDefault();
            const form = e.currentTarget;
            const data = new FormData(form);
            const password = String(data.get("password"));
            form.reset();
            show("");
            reset(false);
            void run(async () => {
              if (username) show((await account.code(username, password)).code);
              else {
                await account.recover(
                  String(data.get("username")),
                  password,
                  String(data.get("code")).trim(),
                );
                reset(true);
              }
            });
          }}
        >
          <p>
            {username
              ? t(
                  "Each new single-use code replaces the last. Store it privately. It disappears in two minutes.",
                  "Cada código de un solo uso reemplaza al anterior. Guárdalo en privado. Dejará de mostrarse en dos minutos.",
                )
              : t(
                  "Use the code you saved before signing out. Resetting the password closes all sessions. Local study remains on the device.",
                  "Usa el código guardado en tu cuenta de Tempofoil. Al cambiar la contraseña se cerrarán todas las sesiones. El estudio local queda en el dispositivo.",
                )}
          </p>
          {!username && (
            <>
              <label>
                {t("Account name", "Nombre de cuenta")}
                <input
                  name="username"
                  required
                  minLength={3}
                  maxLength={32}
                  autoComplete="username"
                  autoCapitalize="none"
                />
              </label>
              <label>
                {t("Single-use code", "Código de un solo uso")}
                <input
                  name="code"
                  required
                  type="password"
                  minLength={32}
                  maxLength={32}
                  autoComplete="one-time-code"
                />
              </label>
            </>
          )}
          <label>
            {username
              ? t("Current password", "Contraseña actual")
              : t("New password · 12 characters minimum", "Nueva contraseña · mínimo 12 caracteres")}
            <input
              type="password"
              name="password"
              autoComplete={username ? "current-password" : "new-password"}
              required
              minLength={12}
              maxLength={128}
            />
          </label>
          <button type="submit" disabled={disabled}>
            {username ? t("Generate code", "Generar código") : t("Reset password", "Cambiar contraseña")}
          </button>
          {secret && (
            <>
              <output style={{ userSelect: "all", overflowWrap: "anywhere" }}>{secret}</output>
              <button type="button" onClick={() => show("")}>
                {t("Hide", "Ocultar")}
              </button>
            </>
          )}
          {done && (
            <p role="status">
              {t("Password changed. Sign in above.", "Contraseña cambiada. Inicia sesión arriba.")}
            </p>
          )}
        </form>
      </details>
    </>
  );
}
