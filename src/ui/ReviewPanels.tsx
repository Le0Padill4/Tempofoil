import { reviewKind } from "../domain/classification";
import { classNameFor } from "./MoveClassificationBadge";
import type { Color } from "chess.js";
import { PRESETS, accuracy, type Analysis, type Assessment, type Settings } from "../domain/analysis";
import { keyMoments } from "../application/game-review";
import type { Lang } from "../domain/courses";
import { notation as renderSan } from "../domain/notation";
type Translate = (en: string, es: string) => string;
export type Branch = { ply: number; moves: string[] };

export function gradeText(grade: Assessment["grade"], t: Translate) {
  return {
    optimal: t("Optimal", "Óptima"),
    sound: t("Sound", "Sólida"),
    forced: t("Forced", "Forzada"),
    uncertain: t("Uncertain", "Incierta"),
    slip: t("Slip", "Imprecisión"),
    mistake: t("Mistake", "Error"),
    major: t("Major error", "Error grave"),
  }[grade];
}
export function reviewLabel(move: Assessment, lang: Lang, t: Translate) {
  const kind = reviewKind(move);
  return kind ? classNameFor(kind, lang) : gradeText(move.grade, t);
}
export function label(fen: string, san: string) {
  const fields = fen.split(" ");
  return fields[5] + (fields[1] === "w" ? ". " : "… ") + san;
}
function controlsLabel(settings: Settings) {
  return `D${settings.depth} · ${settings.timeMs} ms · ${settings.multiPV} PV`;
}
export function ReviewSettings({
  value,
  onChange,
  t,
}: {
  value: Settings;
  onChange: (s: Settings) => void;
  t: Translate;
}) {
  const names = {
    quick: t("Quick", "Rápido"),
    standard: t("Standard", "Estándar"),
    deep: t("Deep", "Profundo"),
  };
  return (
    <details className="rv-details">
      <summary>{t("Search · engine settings", "Búsqueda · ajustes del motor")}</summary>
      <small>{controlsLabel(value)}</small>
      <div className="row">
        {Object.entries(PRESETS).map(([key, preset]) => (
          <button
            type="button"
            key={key}
            aria-pressed={controlsLabel(value) === controlsLabel(preset)}
            onClick={() => onChange(preset)}
          >
            {names[key as keyof typeof names]}
          </button>
        ))}
      </div>
      <div className="rv-options">
        <label>
          {t("Depth", "Profundidad")}
          <select value={value.depth} onChange={(e) => onChange({ ...value, depth: Number(e.target.value) })}>
            {Array.from({ length: 22 }, (_, i) => i + 1).map((d) => (
              <option key={d}>{d}</option>
            ))}
          </select>
        </label>
        <label>
          ms
          <select
            value={value.timeMs}
            onChange={(e) => onChange({ ...value, timeMs: Number(e.target.value) })}
          >
            {Array.from(new Set([50, 150, 300, 650, 1200, 2400, 5000, value.timeMs]))
              .sort((a, b) => a - b)
              .map((d) => (
                <option key={d}>{d}</option>
              ))}
          </select>
        </label>
        <label>
          {t("Lines", "Líneas")}
          <select
            value={value.multiPV}
            onChange={(e) => onChange({ ...value, multiPV: Number(e.target.value) })}
          >
            {[1, 2, 3].map((d) => (
              <option key={d}>{d}</option>
            ))}
          </select>
        </label>
      </div>
      <p className="muted">
        {t(
          "Target per search. Critical moves may need several searches. Depth below 5 receives no grade.",
          "Objetivo por búsqueda. Una jugada crítica puede requerir varias búsquedas. Sin nota por debajo de profundidad 5.",
        )}
      </p>
    </details>
  );
}

export function Overview({
  lang,
  notationLang,
  report,
  color,
  onGo,
  t,
}: {
  lang: Lang;
  notationLang: Lang;
  report: Analysis;
  color: Color;
  onGo: (ply: number) => void;
  t: Translate;
}) {
  const phases = {
    opening: t("Opening", "Apertura"),
    middlegame: t("Middlegame", "Medio juego"),
    endgame: t("Endgame", "Final"),
  };
  const own = report.moves.filter((m) => m.color === color);
  const turns = keyMoments(report, color)
    .sort((a, b) => b.loss - a.loss)
    .slice(0, 4);
  return (
    <div className="panel stack">
      <div className="rv-pair">
        <strong>{t("Move precision", "Precisión de jugadas")}</strong>
        <span className="muted">
          {t("Target depth", "Profundidad objetivo")} {report.settings.depth}
        </span>
      </div>
      <div className="rv-two">
        {(["w", "b"] as const).map((c) => (
          <div key={c}>
            {c === "w" ? t("White", "Blancas") : t("Black", "Negras")} {c === color ? t("(you)", "(tú)") : ""}
            <b>
              {report.accuracy[c] ?? "—"}
              {report.accuracy[c] !== null ? "%" : ""}
            </b>
          </div>
        ))}
      </div>
      <div className="rv-options">
        {Object.entries(phases).map(([key, name]) => {
          const pct = accuracy(
            own.filter((m) => m.phase === key),
            color,
          );
          return (
            <div key={key}>
              <small>{name}</small>
              <br />
              <b>{pct === null ? "—" : `${pct}%`}</b>
            </div>
          );
        })}
      </div>
      <details>
        <summary>{t("How to read this score", "Cómo interpretar la puntuación")}</summary>
        <p>
          {t(
            "Your phase scores use only your moves. We compare the played move and engine alternatives at equal depth. Larger losses weigh more. Forced and uncertain turns do not count. A short search can miss tactics. This is not a rating.",
            "Las fases incluyen solo tus jugadas. Comparamos las opciones del motor y la jugada real a igual profundidad. Los errores grandes pesan más. Excluimos jugadas forzadas e inciertas. Una búsqueda corta puede omitir tácticas. No es una puntuación Elo.",
          )}
        </p>
      </details>
      <strong>{t("Your turning points", "Tus momentos decisivos")}</strong>
      {turns.length ? (
        turns.map((m) => (
          <button className="rv-pair" type="button" key={m.ply} onClick={() => onGo(m.ply - 1)}>
            <b>{label(m.fen, renderSan(m.san, notationLang))}</b>
            <span>
              {reviewLabel(m, lang, t)} · −{m.loss}
            </span>
          </button>
        ))
      ) : (
        <p className="muted">
          {t("No clear losses found at this depth.", "No se detectaron pérdidas claras a esta profundidad.")}
        </p>
      )}
    </div>
  );
}
