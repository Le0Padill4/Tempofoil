import { useState, useMemo } from "react";
import { ArrowRight, Clock3 } from "lucide-react";
import type { Base } from "./Setup";
import type { Report } from "../domain/learning";
import type { Exercise } from "../domain/courses";
import { propose, blend } from "../application/plan";
import { lookup, byId } from "../infrastructure/eco";
import { lesson } from "../domain/education";
import { tr } from "./Practice";
export function TrainingPlan({
  p,
  change,
  go,
  rows,
  start,
}: Base & { rows: Report[]; start: (items: Exercise[], mode: "mixed") => void }) {
  const t = tr(p.lang);
  const options = useMemo(() => propose(rows, p.elo, lookup, Date.now()), [rows, p.elo]);
  const [ids, pick] = useState(
    () =>
      p.trainingPlan?.ids.filter((id) => byId.has(id) && options.some((o) => o.line.id === id)) ??
      options.slice(0, 3).map((o) => o.line.id),
  );
  const [color, set] = useState<"w" | "b" | "both">(p.trainingPlan?.color ?? "both");
  const [minutes, time] = useState(p.minutes);
  const selected = { ids, color };
  const items = useMemo(
    () =>
      blend({ ids, color }, minutes, p.elo, (id, c, elo) => {
        const line = byId.get(id);
        return line ? lesson(line, c, "puzzle", elo) : [];
      }),
    [ids, color, minutes, p.elo],
  );
  return (
    <div className="setup-plan stack">
      <span className="kicker">{t("Your plan", "Tu plan")} · 3/3</span>
      <h1>
        {t(
          "Practice the openings you play and face most often?",
          "¿Quieres practicar las aperturas que más juegas y las que más te juegan?",
        )}
      </h1>
      <p>
        {rows.length}{" "}
        {rows.length === 1
          ? t(
              "game. Start with a decision from your game.",
              "partida. Empieza por una decisión de tu partida.",
            )
          : t(
              "games · ranked by frequency, recency, results and opening errors.",
              "partidas · priorizamos frecuencia, fecha, resultados y errores de apertura.",
            )}
      </p>
      <div className="row">
        <label>
          {t("Your pieces", "Tus piezas")}
          <select value={color} onChange={(e) => set(e.target.value as typeof color)}>
            <option value="both">{t("Both sides", "Ambos colores")}</option>
            <option value="w">{t("White", "Blancas")}</option>
            <option value="b">{t("Black", "Negras")}</option>
          </select>
        </label>
        <label>
          <Clock3 size={16} />
          {t("Duration", "Duración")}
          <select value={minutes} onChange={(e) => time(Number(e.target.value))}>
            {[5, 10, 15, 30].map((n) => (
              <option key={n} value={n}>
                {n} min
              </option>
            ))}
          </select>
        </label>
      </div>
      <div className="selection-list">
        {options.map((o) => (
          <label key={o.line.id}>
            <input
              type="checkbox"
              checked={ids.includes(o.line.id)}
              disabled={!ids.includes(o.line.id) && ids.length >= 100}
              onChange={(e) =>
                pick(e.target.checked ? [...ids, o.line.id] : ids.filter((id) => id !== o.line.id))
              }
            />
            <span>
              <strong>{p.lang === "es" ? o.line.nameEs : o.line.name}</strong>
              <small>
                {o.line.eco} · {o.count} {o.count === 1 ? t("game", "partida") : t("games", "partidas")} ·{" "}
                {o.points}/{o.count} {t("points", "puntos")} · {o.errors}{" "}
                {t("early errors", "errores de apertura")}
              </small>
            </span>
          </label>
        ))}
      </div>
      {!options.length && (
        <p>
          {t(
            "No matching opening yet. Explore the catalog or add another game.",
            "Aún no hay coincidencias. Explora el catálogo o añade otra partida.",
          )}
        </p>
      )}
      <button
        className="primary"
        disabled={!items.length}
        onClick={() => {
          change({ minutes, trainingPlan: selected, session: undefined });
          start(items, "mixed");
        }}
      >
        {t("Practice", "Practicar")} · {items.length} <ArrowRight />
      </button>
      <div className="row spread">
        <button onClick={() => go("openings")}>{t("All openings", "Todas las aperturas")}</button>
        <button className="plain" onClick={() => go("today")}>
          {t("Maybe later", "Más tarde")}
        </button>
      </div>
    </div>
  );
}
