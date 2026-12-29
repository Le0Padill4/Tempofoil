import { SessionControls } from "./SessionControls";
import {
  BookOpen,
  ChevronRight,
  Gamepad2,
  ShieldCheck,
  ChartNoAxesColumn,
  UserRound,
  UsersRound,
} from "lucide-react";
import { progress } from "../domain/learning";
import type { Profile } from "../application/profile";
import { tr } from "./Practice";

type Props = {
  p: Profile;
  change: (patch: Partial<Profile>) => void;
  go: (route: string) => void;
  loadDemo: () => void;
};
export default function Welcome({ p, change, go, loadDemo }: Props) {
  const t = tr(p.lang);
  const summary = progress(p.study.history, Date.now());
  const demo = p.games.some((g) => g.provider === "demo");
  return (
    <div className="stack">
      <h1>{t("Your training profile", "Tu perfil de entrenamiento")}</h1>
      <div className="profile-summary">
        <span>
          <b>{summary.today}</b>
          {t("Unaided today", "Hoy sin ayuda")}
        </span>
        <span>
          <b>{summary.streak}</b>
          {t("Day streak", "Días de racha")}
        </span>
        <span>
          <b>{summary.solved}</b>
          {t("Positions recalled", "Posiciones recordadas")}
        </span>
      </div>
      <div className="columns">
        <section className="panel stack">
          <span className="kicker">
            <UserRound />
            {t("On this device", "En este dispositivo")}
          </span>
          <h2>{t("Make practice your own", "Personaliza tu práctica")}</h2>
          <p>
            {t(
              "You can learn as a guest. Your rating sets the starting level for opening rehearsals.",
              "Puedes aprender como invitado. Tu Elo ajusta la dificultad inicial de los ensayos de apertura.",
            )}
          </p>
          <button onClick={() => go("rating")}>
            {t("Update level and time control", "Cambiar nivel y ritmo")}
          </button>
          <label>
            {t("Estimated Elo", "Elo estimado")} ·{" "}
            {p.ratingKnown === false ? t("Unknown", "Desconocido") : p.elo}
            <input
              type="range"
              min="100"
              max="3500"
              step="25"
              value={p.elo}
              onChange={(e) => change({ elo: Number(e.target.value), ratingKnown: true })}
            />
          </label>
          <label>
            {t("Time per day", "Tiempo al día")}
            <select value={p.minutes} onChange={(e) => change({ minutes: Number(e.target.value) })}>
              {[5, 10, 15, 30].map((n) => (
                <option value={n} key={n}>
                  {n} min
                </option>
              ))}
            </select>
          </label>
          <label>
            Language / Idioma
            <select value={p.lang} onChange={(e) => change({ lang: e.target.value === "es" ? "es" : "en" })}>
              <option value="es">Español</option>
              <option value="en">English</option>
            </select>
          </label>
          <SessionControls p={p} change={change} />
          <button className="primary" onClick={() => go("today")}>
            {t("Start training", "Empezar a entrenar")} <ChevronRight />
          </button>
        </section>
        <section className="panel stack">
          <span className="kicker">
            <ShieldCheck />
            {t("Completed games only", "Solo partidas terminadas")}
          </span>
          <h2>{t("Learn from your games", "Aprende de tus partidas")}</h2>
          <p>
            {t(
              "Link a public name or paste a PGN. Pick a game, run local analysis, then replay a missed move.",
              "Vincula un usuario público o pega un PGN. Elige una partida, analiza en el dispositivo y vuelve a jugar la posición.",
            )}
          </p>
          <button onClick={() => go("games")}>
            <BookOpen />
            {t("Import games", "Importar partidas")}
          </button>
          <button
            onClick={() => {
              if (!demo) loadDemo();
              go("games");
            }}
          >
            <Gamepad2 />
            {t("Explore demo games", "Explorar partidas de ejemplo")}
          </button>
          <button onClick={() => go("progress")}>
            <ChartNoAxesColumn />
            {t("Your progress", "Tu progreso")}
          </button>
          <button onClick={() => go("settings")}>
            <UsersRound />
            {import.meta.env.VITE_DEVICE_DEMO === "1"
              ? t("Settings and backups", "Ajustes y copias")
              : t("Account and settings", "Cuenta y ajustes")}
          </button>
          <small>
            {import.meta.env.VITE_DEVICE_DEMO === "1"
              ? t(
                  "This browser stores your progress. You can export it in Settings.",
                  "El progreso se guarda en este navegador. Puedes exportarlo en Ajustes.",
                )
              : t(
                  "No Chess.com or Lichess password is required. Account backups are optional.",
                  "No se pide la contraseña de Chess.com ni de Lichess. Las copias en la cuenta son opcionales.",
                )}
          </small>
        </section>
      </div>
    </div>
  );
}
