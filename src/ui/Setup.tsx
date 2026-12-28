import { useState } from "react";
import { ArrowRight, ChevronLeft, ShieldCheck } from "lucide-react";
import type { Profile } from "../application/profile";

import { tr } from "./Practice";
import { Diagram } from "./Board";
import { replay } from "../domain/courses";
const italian = replay(["e4", "e5", "Nf3", "Nc6", "Bc4"]).at(-1)?.after;

export type Base = { p: Profile; change: (patch: Partial<Profile>) => void; go: (path: string) => void };
const choices = [600, 900, 1200, 1500, 1800, 2100];
export function Rating({ p, change, go }: Base) {
  const [rating, set] = useState(p.onboarded && p.ratingKnown !== false ? String(p.elo) : "");
  const [tempo, select] = useState<NonNullable<Profile["tempo"]>>(p.tempo ?? "rapid");
  const t = tr(p.lang);
  function submit(known: boolean) {
    change({ tempo, ratingKnown: known, elo: known ? Number(rating) : 800, onboarded: true });
    go("connect");
  }
  return (
    <div className="start-screen">
      <div className="opening-art" aria-hidden="true">
        {italian && <Diagram fen={italian} color="w" />}
        <div className="setup-notation">
          <b>Tempofoil</b>
          <span>{t("1. e4 e5  2. Nf3 Nc6  3. Bc4", "1. e4 e5  2. Cf3 Cc6  3. Ac4")}</span>
        </div>
      </div>
      <form
        className="stack rating"
        onSubmit={(e) => {
          e.preventDefault();
          submit(true);
        }}
      >
        <div className="row spread">
          <span className="kicker">{t("Training profile", "Perfil de entrenamiento")} · 1/3</span>
          <button
            type="button"
            className="plain"
            onClick={() => change({ onboarded: p.onboarded ?? false, lang: p.lang === "es" ? "en" : "es" })}
          >
            {t("Español", "English")}
          </button>
        </div>
        <h1>{t("What’s your approximate Elo?", "¿Cuál es tu Elo aproximado?")}</h1>
        <p>
          {t(
            "Use your Chess.com rating. You can change it later.",
            "Usa tu Elo de Chess.com. Puedes cambiarlo después.",
          )}
        </p>
        <fieldset aria-label={t("Time control", "Ritmo de juego")} className="time-options">
          {(["rapid", "blitz", "bullet", "daily"] as const).map((k, i) => (
            <button type="button" aria-pressed={tempo === k} key={k} onClick={() => select(k)}>
              {t(["Rapid", "Blitz", "Bullet", "Daily"][i], ["Rápidas", "Blitz", "Bala", "Diarias"][i])}
            </button>
          ))}
        </fieldset>
        <fieldset aria-label={t("Approximate rating", "Elo aproximado")} className="rating-options">
          {choices.map((n) => (
            <button type="button" aria-pressed={Number(rating) === n} key={n} onClick={() => set(String(n))}>
              {n}
            </button>
          ))}
        </fieldset>
        <label>
          {t("Exact rating", "Elo exacto")}
          <input
            required
            inputMode="numeric"
            type="number"
            min={100}
            max={3500}
            value={rating}
            placeholder="100 – 3500"
            onChange={(e) => set(e.target.value)}
          />
        </label>
        <button className="primary">
          {t("Continue", "Continuar")}
          <ArrowRight />
        </button>
        <button className="plain" type="button" onClick={() => submit(false)}>
          {t("I don’t know my rating", "No sé mi Elo")}
        </button>
      </form>
    </div>
  );
}

export function Connection({
  p,
  go,
  choose,
}: Base & { choose: (source: "chess.com" | "lichess" | "pgn") => void }) {
  const t = tr(p.lang);
  return (
    <div className="stack setup-head">
      <div className="row spread">
        <button onClick={() => go("rating")} className="plain">
          <ChevronLeft />
          {p.ratingKnown
            ? p.elo +
              " · " +
              {
                rapid: t("Rapid", "Rápidas"),
                blitz: "Blitz",
                bullet: t("Bullet", "Bala"),
                daily: t("Daily", "Diarias"),
              }[p.tempo ?? "rapid"]
            : t("Level", "Nivel")}
        </button>
        <span className="kicker">2/3</span>
      </div>
      <h1>
        {t(
          "Would you like training based on your games?",
          "¿Quieres que preparemos un entrenamiento basado en tus partidas?",
        )}
      </h1>
      <p>
        <ShieldCheck size={18} />{" "}
        {t(
          "Use a public username or import a PGN. This is not a sign-in. We analyze up to 100 recent finished games on this device.",
          "Usa un nombre público o importa un PGN. No es un inicio de sesión. Analizamos hasta 100 partidas recientes terminadas en este dispositivo.",
        )}
      </p>
      <button className="primary" onClick={() => choose("chess.com")}>
        {t("Import from Chess.com", "Importar desde Chess.com")} <ArrowRight />
      </button>
      <button onClick={() => go("today")}>{t("Continue as a guest", "Continuar como invitado")}</button>
      <div className="dual14">
        <button className="plain" onClick={() => choose("lichess")}>
          Lichess
        </button>
        <button className="plain" onClick={() => choose("pgn")}>
          {t("Paste PGN", "Pegar PGN")}
        </button>
      </div>
    </div>
  );
}
