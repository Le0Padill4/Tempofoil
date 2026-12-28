import { useMemo, useState } from "react";
import { ChevronRight } from "lucide-react";
import { tr } from "./Practice";
import type { Profile } from "../application/profile";
import type { Exercise } from "../domain/courses";
import { subsets, performanceSummary } from "../application/revision";
import { MoveClassificationBadge as Badge } from "./MoveClassificationBadge";
import { lesson } from "../domain/education";
import { lookup, byId, identify } from "../infrastructure/eco";
import { reports, distinct } from "../domain/learning";
import { estimateSeconds } from "../application/duration";
import { uniqueReports } from "../domain/evidence";
import { studyPool } from "../application/learner";
export function PersonalLab({ p, start }: { p: Profile; start: (items: Exercise[], mode: "mixed") => void }) {
  const t = tr(p.lang);
  const [limit, number] = useState(p.decisions ?? 5);
  const [color, setColor] = useState<"w" | "b" | "both">("both");
  const groups = useMemo(() => {
    const rows = studyPool(reports(p.games, p.analyses, p.lines, identify), p.sync);
    return subsets(
      p,
      uniqueReports(rows.relevant, color),
      Date.now(),
      (l, c) => lesson(l, c, "puzzle", p.elo),
      lookup,
    ).map((list) => list.filter((q) => color === "both" || q.fen.split(" ")[1] === color));
  }, [p, color]);
  const names = [
    t("My opening mistakes", "Mis errores de apertura"),
    t("My blunders", "Mis errores graves"),
    t("My missed chances", "Mis omisiones"),
    t("My inaccuracies", "Mis imprecisiones"),
    t("Other mistakes", "Otros errores"),
    t("Frequent opposing lines", "Aperturas que me juegan a menudo"),
    t("Difficult variations", "Variantes que me cuestan"),
    t("Previously failed", "Posiciones falladas"),
    t("Due today", "Repaso de hoy"),
  ];
  const all = distinct([...(groups[8] ?? []), ...(groups[7] ?? []), ...groups.flat()]);
  return (
    <section className="stack lab-personal">
      <div className="row spread">
        <h2>{t("Personal training", "Práctica personalizada")}</h2>
        <label>
          {t("Your pieces", "Tus piezas")}
          <select value={color} onChange={(e) => setColor(e.target.value as typeof color)}>
            <option value="both">{t("Both sides", "Ambos colores")}</option>
            <option value="w">{t("White", "Blancas")}</option>
            <option value="b">{t("Black", "Negras")}</option>
          </select>
        </label>
        <label>
          {t("Session size", "Tamaño de sesión")}
          <select value={limit} onChange={(e) => number(Number(e.target.value))}>
            {[...new Set([3, 5, 10, 15, 30, p.decisions ?? 5])].map((n) => (
              <option key={n} value={n}>
                {n} {t("positions", "posiciones")}
              </option>
            ))}
          </select>
        </label>
      </div>
      {all.length > 0 ? (
        <button className="primary" onClick={() => start(all.slice(0, limit), "mixed")}>
          {t("Mixed session", "Sesión mixta")} · {Math.min(limit, all.length)} · ≈{" "}
          {Math.ceil((estimateSeconds(p) * Math.min(limit, all.length)) / 60)} min
        </button>
      ) : (
        <a href="#games">
          {t(
            "Analyze a completed game to unlock your own exercises.",
            "Analiza una partida terminada para crear ejercicios propios.",
          )}
        </a>
      )}
      <small>
        {t(
          "Difficult variations require confirmed opening errors in at least two games on the same side, or a missed training position still awaiting recall.",
          "Una variante que te cuesta exige errores de apertura verificados en dos partidas del mismo color o un fallo de práctica aún pendiente.",
        )}
      </small>
      <div className="lab-menu">
        {groups.map((items, i) => {
          const kind = ([undefined, "blunder", "miss", "inaccuracy", "mistake"] as const)[i];
          return (
            <button
              key={names[i]}
              disabled={!items.length}
              onClick={() => start(items.slice(0, limit), "mixed")}
            >
              {kind && <Badge kind={kind} lang={p.lang} decorative />}
              <span>{names[i]}</span>
              <small>{items.length}</small>
              <ChevronRight size={16} />
            </button>
          );
        })}
      </div>
    </section>
  );
}
export function Retention({ p }: { p: Profile }) {
  const t = tr(p.lang);
  const summary = performanceSummary(p, (id) => byId.get(id));
  const counts = Object.values(p.analyses)
    .flatMap((a) => a.moves)
    .filter((m) => m.classification);
  return (
    <section className="stack">
      <h2>{t("Recall and assistance", "Memoria y ayuda")}</h2>
      <p>
        {p.study.history.filter((a) => a.correct && !a.assisted).length}/{p.study.history.length}{" "}
        {t("first tries without help", "aciertos al primer intento sin ayuda")} ·{" "}
        {p.study.history.filter((a) => a.assisted).length} {t("assisted attempts", "intentos con ayuda")}
      </p>
      {summary.map((g) => (
        <div key={g.name + g.side} className="row spread">
          <b>
            {g.name} · {g.side === "w" ? t("White", "Blancas") : t("Black", "Negras")}
          </b>
          <span>
            {g.retained}/{g.keys.size} {t("retained for 14+ days", "retenidas a 14 días")} · {g.due}{" "}
            {t("due", "pendientes")}
          </span>
        </div>
      ))}
      {counts.length > 0 && (
        <>
          <h2>{t("Analyzed moves · both sides", "Jugadas analizadas · ambos colores")}</h2>
          <div className="row">
            {[...new Set(counts.map((m) => m.classification))].map(
              (k) =>
                k && (
                  <span key={k}>
                    <Badge kind={k} lang={p.lang} /> {counts.filter((m) => m.classification === k).length}
                  </span>
                ),
            )}
          </div>
        </>
      )}
    </section>
  );
}
