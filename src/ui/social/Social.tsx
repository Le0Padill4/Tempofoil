import { UsersRound, LibraryBig, Trophy, ChevronRight, RefreshCcw } from "lucide-react";
import { lazy, useCallback, useEffect, useState } from "react";
import { onSessionChange } from "../../infrastructure/session-events";
import { account } from "../../infrastructure/account";
import { tr } from "../Practice";
import type { Base } from "../Setup";
import "./social.css";
const Friends = lazy(() => import("./Friends"));
const Community = lazy(() => import("./Community"));
const Contests = lazy(() => import("./Contests"));
type Session = { state: "ready"; username?: string } | { state: "pending" | "error"; username?: undefined };

export default function Social({
  tab,
  slug,
  offline,
  temporary,
  ...base
}: Base & { tab?: string; slug?: string; offline: boolean; temporary: boolean }) {
  const t = tr(base.p.lang);
  const section = tab === "community" || tab === "contests" ? tab : "friends";
  const [auth, setAuth] = useState<Session>({ state: "pending" });
  const [retry, refresh] = useState(0);
  const local = temporary || import.meta.env.VITE_DEVICE_DEMO === "1";
  useEffect(() => {
    if (offline || local) {
      setAuth({ state: "pending" });
      return;
    }
    let active = true;
    // A retry invalidates pending readers, even if the active account has not changed.
    let generation = retry;
    const check = async () => {
      const request = ++generation;
      try {
        const { username } = await account.revision();
        if (active && request === generation) setAuth({ state: "ready", username });
      } catch (err) {
        if (active && request === generation)
          setAuth({ state: (err as Error).message === "expired" ? "ready" : "error" });
      }
    };
    void check();
    const verify = () => {
      if (!document.hidden) void check();
    };
    window.addEventListener("pageshow", verify);
    const stop = onSessionChange(() => {
      setAuth({ state: "pending" });
      void check();
    });
    document.addEventListener("visibilitychange", verify);
    return () => {
      stop();
      active = false;
      window.removeEventListener("pageshow", verify);
      document.removeEventListener("visibilitychange", verify);
    };
  }, [retry, offline, local]);
  const username = auth.username;
  const call = useCallback(
    async (op: string, body: object = {}) => {
      try {
        return await account.social(section, op, body, username);
      } catch (error) {
        if ((error as Error).message === "expired") {
          setAuth({ state: "pending" });
          refresh((n) => n + 1);
        }
        throw error;
      }
    },
    [section, username],
  );
  const Tab = section === "friends" ? Friends : section === "contests" ? Contests : Community;
  return (
    <div className="tf-social stack">
      <header className="row spread">
        <h1>{t("Community", "Comunidad")}</h1>
        {!local && !offline && auth.state === "ready" && (
          <a href="#settings/account">{username ? "@" + username : t("Sign in", "Iniciar sesión")}</a>
        )}
      </header>
      <nav aria-label={t("Community", "Comunidad")}>
        {(
          [
            ["friends", UsersRound, t("Friends", "Amigos")],
            ["community", LibraryBig, t("Repertoires", "Repertorios")],
            ["contests", Trophy, t("Challenges", "Retos")],
          ] as const
        ).map(([id, Icon, label]) => (
          <a key={id} href={"#social/" + id} aria-current={section === id ? "page" : undefined}>
            <Icon size={18} />
            {label}
          </a>
        ))}
      </nav>
      {offline || local || auth.state === "error" ? (
        <section className="panel stack">
          <h2>
            {offline
              ? t("Offline", "Sin conexión")
              : t("Online services unavailable", "Servicios en línea no disponibles")}
          </h2>
          <p>
            {t(
              "You can continue training on this device. Friends and competitions require a connected Tempofoil server.",
              "Puedes seguir practicando en este dispositivo. Para ver amistades y competiciones necesitas conexión a un servidor de Tempofoil.",
            )}
          </p>
          {!local && !offline && (
            <button
              onClick={() => {
                setAuth({ state: "pending" });
                refresh((n) => n + 1);
              }}
            >
              <RefreshCcw />
              {t("Retry", "Reintentar")}
            </button>
          )}
          <button className="primary" onClick={() => base.go("home")}>
            {t("Train on this device", "Practicar en este dispositivo")}
          </button>
        </section>
      ) : auth.state === "pending" ? (
        <progress aria-label={t("Checking account", "Comprobando cuenta")} />
      ) : !username && section !== "community" ? (
        <section className="panel stack">
          <h2>
            {section === "friends"
              ? t("Study with friends", "Estudia con amigos")
              : t("Challenge a friend", "Reta a un amigo")}
          </h2>
          <p>
            {t(
              "Sign in with your Tempofoil account. Your games stay private. Importing a Chess.com name does not sign you in.",
              "Accede con tu cuenta de Tempofoil. Tus partidas siguen siendo privadas. Importar un usuario de Chess.com no inicia sesión.",
            )}
          </p>
          <button className="primary" onClick={() => base.go("settings/account")}>
            {t("Sign in or register", "Entrar o crear cuenta")}
            <ChevronRight />
          </button>
          <a href="#social/community">{t("Explore public repertoires", "Explorar repertorios públicos")}</a>
        </section>
      ) : (
        <Tab
          key={JSON.stringify([username, section, slug])}
          {...base}
          username={username}
          slug={slug}
          call={call}
        />
      )}
    </div>
  );
}
