import { WeeklyReport } from "./WeeklyReport";
import { useMemo, useState } from "react";
import { pathHistory } from "../application/learning-path";
import type { Profile } from "../application/profile";
import { trends, windows } from "../application/trends";
import { localName } from "../domain/catalog-names";
import type { Exercise } from "../domain/courses";
import type { Game } from "../domain/game";
import { controlGroup } from "../domain/insights";
import type { Attempt, Report } from "../domain/learning";
import { lessonLine } from "../infrastructure/eco";
import { tr } from "./Practice";
import "./trends.css";

type Props = {
  p: Profile;
  rows: Report[];
  start: (items: Exercise[], mode: "mixed") => void;
  open: (g: Game, ply?: number) => void;
};
const num = (v: number | undefined | null, suffix = "") => (v == null ? "—" : Number(v.toFixed(2)) + suffix);
const ratio = (a: number, b: number) => (b ? a + "/" + b + " · " + Math.round((a * 100) / b) + "%" : "—");
export default function Trends({ p, rows, start, open }: Props) {
  const t = tr(p.lang);
  const [days, setDays] = useState<(typeof windows)[number]>(7),
    [color, side] = useState(""),
    [pace, setPace] = useState(""),
    [family, setFamily] = useState(""),
    [now] = useState(Date.now);
  const r = useMemo(
    () => trends(p, rows, now, days, color, pace, family),
    [p, rows, now, days, color, pace, family],
  );
  const mastered = useMemo(
    () =>
      pathHistory(p, rows, now, lessonLine)
        .model.group("variation")
        .filter((v) => v.state === "mastered"),
    [p, rows, now],
  );
  const speed: Record<string, string> = {
    bullet: t("Bullet", "Bala"),
    blitz: t("Blitz", "Relámpago"),
    rapid: t("Rapid", "Rápidas"),
    classical: t("Classical", "Clásicas"),
    daily: t("Daily", "Por días"),
    "?": t("Unknown", "Desconocido"),
  };
  const familyName = (name: string) => (p.lang === "es" ? localName(name) : name);
  const periods = [...new Set(rows.map(({ game }) => controlGroup(game.timeControl)))];
  const families = [...new Set(rows.flatMap((row) => row.opening?.family ?? []))].sort();
  const { wins, draws, losses } = r.outcomes(r.rows);
  const games = (items: Report[]) =>
    items.map(({ game: g }) => (
      <button key={g.id} onClick={() => open(g)}>
        {g.white} · {g.black} · {g.result}
      </button>
    ));
  const moves = (items: typeof r.moves) =>
    items.map(({ m, r: row }) => (
      <button key={row.game.id + "-" + m.ply} onClick={() => open(row.game, m.ply - 1)}>
        {row.game.white} · {row.game.black} · {Math.ceil(m.ply / 2)}
        {m.color === "w" ? "." : "…"} {m.san} ·{" "}
        {num(m.expectedLoss === undefined ? null : m.expectedLoss * 100, " pp")}
      </button>
    ));
  const attempts = (items: Attempt[]) =>
    items.map((a) => {
      const q = r.active[a.key]?.exercise;
      const label =
        new Date(a.at).toLocaleString(p.lang) +
        " · " +
        (a.assisted
          ? t("Assisted", "Con ayuda")
          : a.correct
            ? t("Correct", "Acierto")
            : t("Retry", "Reintentar"));
      return q ? (
        <button key={a.at + a.key} onClick={() => start([q], "mixed")}>
          {label} · {q.title[p.lang]}
        </button>
      ) : (
        <small key={a.at + a.key}>{label}</small>
      );
    });
  const stats = (label: string, value: string, detail: () => React.ReactNode) => (
    <Metric key={label + days + pace + color + family} title={label} value={value} render={detail} />
  );
  const known = r.history.filter((a) => a.hinted !== undefined);
  const expected = r.moves.filter(({ m }) => m.expectedLoss !== undefined);
  const mistakes = r.moves.filter(({ m }) => m.classification === "blunder");
  const omitted = r.moves.filter(({ m }) => m.classification === "miss");
  return (
    <div className="stack rolling">
      <h1>{t("How is my play changing?", "¿Cómo evoluciona mi juego?")}</h1>
      <nav aria-label={t("Rolling period", "Período móvil")}>
        {windows.map((n) => (
          <button key={n} aria-pressed={days === n} onClick={() => setDays(n)}>
            {n} {t("days", "días")}
          </button>
        ))}
      </nav>
      <WeeklyReport key={[days, color, pace, family].join("/")} sample={r} days={days} lang={p.lang} />
      <h2>{t("Completed games", "Partidas terminadas")}</h2>
      <div className="roll-filters">
        <label>
          {t("Side", "Color")}
          <select value={color} onChange={(e) => side(e.target.value)}>
            <option value="">{t("Both", "Ambos")}</option>
            <option value="w">{t("White", "Blancas")}</option>
            <option value="b">{t("Black", "Negras")}</option>
          </select>
        </label>
        <label>
          {t("Pace", "Ritmo")}
          <select value={pace} onChange={(e) => setPace(e.target.value)}>
            <option value="">{t("All", "Todos")}</option>
            {periods.map((n) => (
              <option key={n} value={n}>
                {speed[n]}
              </option>
            ))}
          </select>
        </label>
        <label>
          {t("Family", "Familia")}
          <select value={family} onChange={(e) => setFamily(e.target.value)}>
            <option value="">{t("All", "Todas")}</option>
            {families.map((n) => (
              <option key={n} value={n}>
                {familyName(n)}
              </option>
            ))}
          </select>
        </label>
      </div>
      <small>
        {t("Excluded for time uncertainty", "Excluidas por fecha incierta")} · {r.unknown}.{" "}
        {t(
          "Small samples can fluctuate. Open a metric to inspect its sources.",
          "Las muestras pequeñas pueden fluctuar. Abre un indicador para consultar sus fuentes.",
        )}
      </small>
      {!r.rows.length && (
        <a href="#games">
          {t("No matching games. Import games", "Sin partidas en este período. Importar partidas")}
        </a>
      )}
      {stats(
        t("Wins · draws · losses", "Victorias · tablas · derrotas"),
        [wins, draws, losses].join(" · "),
        () => games(r.rows),
      )}
      {stats(
        t("Opening accuracy", "Precisión en la apertura"),
        num(r.counts.accuracy, "%") + " · n=" + r.counts.opening,
        () => moves(r.moves.filter(({ m }) => m.phase === "opening")),
      )}
      {stats(
        t("Mean expected score lost", "Pérdida media de puntuación esperada"),
        num(r.loss, " pp") + " · n=" + expected.length,
        () => moves(expected),
      )}
      {stats(
        t("Verified errors · decisions", "Errores verificados · decisiones"),
        ratio(r.current.errors.length, r.current.moves.length),
        () => moves(r.current.errors),
      )}
      {stats(
        t("Blunders per analyzed game", "Errores graves por partida analizada"),
        num(r.analyzed.length ? mistakes.length / r.analyzed.length : null) + " · n=" + r.analyzed.length,
        () => moves(mistakes),
      )}
      {stats(
        t("Misses · analyzed games", "Omisiones · partidas analizadas"),
        omitted.length + " · " + r.analyzed.length,
        () => moves(omitted),
      )}
      {stats(
        t("Repeated mistakes · decisions", "Errores repetidos · decisiones"),
        String(r.repeated.length),
        () => moves(r.repeated),
      )}
      {stats(
        t("Prepared positions", "Decisiones preparadas"),
        ratio(r.coverage.prepared, r.coverage.total),
        () => games(r.rows),
      )}
      {stats(
        t("Repertoire adherence", "Fidelidad al repertorio"),
        ratio(r.coverage.adherent, r.coverage.prepared),
        () => games(r.rows),
      )}
      {stats(
        t("Applied in later games", "Aplicadas en partidas posteriores"),
        ratio(r.matches.filter((e) => e.applied).length, r.matches.length),
        () =>
          r.matches.map((e) => (
            <button key={e.game.id + e.ply} onClick={() => open(e.game, e.ply)}>
              {e.game.white} · {e.game.black} · {e.san}
            </button>
          )),
      )}
      <h2>{t("Rating in game headers", "Elo registrado en las partidas")}</h2>
      {!r.ratings.size && <small>{t("No ratings in this sample.", "Sin Elo en la muestra.")}</small>}
      {[...r.ratings].map(([name, series]) =>
        stats(
          name.replace(/[^ ]+$/, (key) => speed[key] ?? key),
          String(series.at(-1)?.elo) + " → " + series[0].elo + " · n=" + series.length,
          () =>
            series.map(({ elo, r: row }) => (
              <button key={row.game.id} onClick={() => open(row.game)}>
                {elo} · {row.game.white} · {row.game.black}
              </button>
            )),
        ),
      )}
      <h2>{t("Score by family", "Puntuación por familia")}</h2>
      <small>
        {t(
          "Previous period → current. One point per win, half for a draw.",
          "Período anterior → actual. Un punto por victoria, medio por tablas.",
        )}
      </small>
      {r.byFamily.map((v) =>
        stats(
          familyName(v.name),
          num(v.b, "%") + " (" + v.prior.length + ") → " + num(v.a, "%") + " (" + v.current.length + ")",
          () => games([...v.current, ...v.prior]),
        ),
      )}
      <h2>{t("Training · all exercises", "Práctica · todos los ejercicios")}</h2>
      {stats(
        t("Independent first attempts", "Primeros intentos sin ayuda"),
        ratio(r.history.filter(r.success).length, r.history.length),
        () => attempts(r.history),
      )}
      {stats(
        t("Hints used · tracked attempts", "Pistas usadas · intentos medidos"),
        ratio(known.filter((a) => a.hinted).length, known.length),
        () => attempts(known),
      )}
      {stats(
        t("Mean active decision time", "Tiempo activo medio"),
        num(r.seconds, " s") + " · n=" + r.history.filter((a) => a.activeSeconds !== undefined).length,
        () => attempts(r.history.filter((a) => a.activeSeconds !== undefined)),
      )}
      {stats(
        t("Unaided due recall after ≥24 h", "Repasos vencidos sin ayuda tras ≥24 h"),
        ratio(r.reviews.filter(r.success).length, r.reviews.length),
        () => attempts(r.reviews),
      )}
      {stats(t("Mastered variations now", "Variantes dominadas ahora"), String(mastered.length), () =>
        mastered.map((v) => (
          <button key={v.id} onClick={() => start([v.sample], "mixed")}>
            {v.label}
          </button>
        )),
      )}
      <a href="#path">{t("Go to learning path", "Ir a la ruta")}</a>
    </div>
  );
}
function Metric({ title, value, render }: { title: string; value: string; render: () => React.ReactNode }) {
  const [show, expand] = useState(false);
  return (
    <details onToggle={(e) => expand(e.currentTarget.open)}>
      <summary>
        {title}
        <strong>{value}</strong>
      </summary>
      {show && <div className="roll-sources">{render()}</div>}
    </details>
  );
}
