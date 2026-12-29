import { useState } from "react";
import { ArrowRight, ChevronLeft, ShieldCheck, ChevronDown } from "lucide-react";
import type { Profile } from "../application/profile";
import { guestProfile } from "../application/journey";
import { tr } from "./Practice";
import { Diagram } from "./Board";
import { replay } from "../domain/courses";

const italian = replay(["e4", "e5", "Nf3", "Nc6", "Bc4"]).at(-1)?.after;
export type Base = { p: Profile; change: (patch: Partial<Profile>) => void; go: (path: string) => void };
const controls = ["rapid", "blitz", "bullet", "daily"] as const;
export function Rating({ p, change, go }: Base) {
  const [rating, set] = useState(p.ratingKnown ? String(p.elo) : "");
  const [tempo, select] = useState<NonNullable<Profile["tempo"]>>(p.tempo ?? "rapid");
  const t = tr(p.lang);
  const tempos = t("Rapid,Blitz,Bullet,Daily", "Rápidas,Blitz,Bala,Diarias").split(",");
  function choose(value: string, control = tempo) {
    set(value);
    select(control);
    if (Number.isInteger(+value) && +value >= 100 && +value <= 3500)
      change({
        onboarded: false,
        tempo: control,
        ratingKnown: true,
        elo: +value,
        onboarding: { version: 1, step: "level" },
      });
  }
  function submit(known: boolean) {
    change({
      tempo,
      ratingKnown: known,
      elo: known ? Number(rating) : 800,
      onboarded: false,
      onboarding: { version: 1, step: "choice" },
    });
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
          <span className="setup-sign">
            <img src="/icon.svg" width="36" height="36" alt="" /> Tempofoil
          </span>
          <button
            type="button"
            className="plain"
            onClick={() => change({ onboarded: p.onboarded ?? false, lang: p.lang === "es" ? "en" : "es" })}
          >
            {t("Español", "English")}
          </button>
        </div>
        <p className="intro18">
          {t("Learn to play better with your own games.", "Aprende a jugar mejor con tus propias partidas.")}
        </p>
        <h1>{t("What’s your approximate Elo?", "¿Cuál es tu Elo aproximado?")}</h1>
        <fieldset className="rating-options" aria-label={t("Approximate rating", "Elo aproximado")}>
          {[600, 900, 1200, 1500, 1800, 2100].map((n) => (
            <button
              type="button"
              key={n}
              aria-pressed={Number(rating) === n}
              onClick={() => choose(String(n))}
            >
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
            onChange={(e) => choose(e.target.value)}
          />
        </label>
        <details className="setup-extra">
          <summary>
            {t("Time control", "Ritmo de juego")} · {tempos[controls.indexOf(tempo)]} <ChevronDown />
          </summary>
          <fieldset className="time-options" aria-label={t("Time control", "Ritmo de juego")}>
            {controls.map((k, i) => (
              <button key={k} type="button" aria-pressed={tempo === k} onClick={() => choose(rating, k)}>
                {tempos[i]}
              </button>
            ))}
          </fieldset>
        </details>
        <button className="primary">
          {t("Continue", "Continuar")} <ArrowRight />
        </button>
        <button className="plain" type="button" onClick={() => submit(false)}>
          {t("I don’t know my rating", "No sé mi Elo")}
        </button>
      </form>
    </div>
  );
}
export function Guest({ setup }: { setup: Base }) {
  const { p, change, go } = setup;
  return (
    <button
      onClick={() => {
        change(guestProfile(p));
        go(p.drill || p.session ? "home" : "today");
      }}
    >
      {tr(p.lang)("Continue as a guest", "Empezar sin cuenta")}
    </button>
  );
}
export function Connection({ p, go, change }: Base) {
  const t = tr(p.lang);
  const choose = (method: "chess.com" | "lichess" | "pgn") => {
    change({ onboarding: { version: 1, step: "import", method }, onboarded: false });
    go("connect/" + method);
  };
  return (
    <div className="stack setup-head">
      <div className="row spread">
        <button
          className="plain"
          onClick={() => {
            change({ onboarding: { version: 1, step: "level" } });
            go("rating");
          }}
        >
          <ChevronLeft />
          {p.ratingKnown
            ? p.elo +
              " · " +
              t("Rapid,Blitz,Bullet,Daily", "Rápidas,Blitz,Bala,Diarias").split(",")[
                controls.indexOf(p.tempo ?? "rapid")
              ]
            : t("Level", "Nivel")}
        </button>
        <span className="setup-sign">
          <img src="/icon.svg" width="32" height="32" alt="Tempofoil" />
        </span>
      </div>
      <h1>{t("Want to train with your own games?", "¿Quieres entrenar con tus propias partidas?")}</h1>
      <p>
        {t(
          "We’ll look for openings and missed opportunities in your last 100 completed games.",
          "Buscaremos aperturas y oportunidades de mejora en tus últimas 100 partidas terminadas.",
        )}
      </p>
      <button className="primary" onClick={() => choose("chess.com")}>
        {t("Import from Chess.com", "Importar desde Chess.com")} <ArrowRight />
      </button>
      <Guest setup={{ p, go, change }} />
      <details className="setup-extra">
        <summary>
          {t("More options", "Más opciones")} <ChevronDown />
        </summary>
        <div className="dual14">
          <button className="plain" onClick={() => choose("lichess")}>
            Lichess
          </button>
          <button className="plain" onClick={() => choose("pgn")}>
            {t("Paste PGN", "Pegar PGN")}
          </button>
        </div>
        <a className="tf-trend-link" href="?tour=1#rating">
          {t("Try synthetic games", "Probar con partidas de ejemplo")}
        </a>
      </details>
      <p className="setup-note">
        <ShieldCheck size={20} aria-hidden />
        {t(
          "Only your public username is needed. This is not a sign-in.",
          "Solo necesitas tu nombre público. La importación no inicia sesión.",
        )}
      </p>
    </div>
  );
}
