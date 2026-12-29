import { useMemo, useState } from "react";
import { recurringErrorKey } from "../domain/evidence";
import type { Profile } from "../application/profile";
import type { Report } from "../domain/learning";
import type { Game } from "../domain/game";
import { afterPractice, completion, indicators, transfer, weekly } from "../domain/transfer";
import { Diagram } from "./Board";
import { tr } from "./Practice";
import "./transfer.css";

const ratio = (n: number, total: number) => (total ? n + " / " + total : "—");
const date = (v: string, end = false) =>
  v ? new Date(v + (end ? "T23:59:59.999" : "T00:00:00")).getTime() : end ? Infinity : 0;
export default function TransferPanel({
  p,
  rows,
  open,
  go,
}: {
  p: Profile;
  rows: Report[];
  open: (g: Game, i: number) => void;
  go: (path: string) => void;
}) {
  const t = tr(p.lang);
  const [limit, set] = useState(25),
    [from, start] = useState(""),
    [to, end] = useState("");
  const [now] = useState(Date.now);
  const [index, choose] = useState(0);
  const { history } = p.study;
  const report = useMemo(
    () =>
      transfer(
        history,
        rows,
        p.analyses,
        now,
        limit || Infinity,
        limit ? 0 : date(from),
        limit ? now : date(to, true),
      ),
    [history, rows, p.analyses, now, limit, from, to],
  );
  const week = useMemo(
    () => weekly(rows, p.analyses, p.lines, now, history),
    [rows, p.analyses, p.lines, now, history],
  );
  const sample = useMemo(() => {
    const map = new Map(rows.map((r) => [r.game.id, r]));
    return report.selected.flatMap((g) => map.get(g.id) ?? []);
  }, [report, rows]);
  const stats = useMemo(() => {
    const pivot = report.firstLesson;
    const groups = pivot
      ? [
          sample,
          sample.filter((r) => (completion(r.game) ?? 0) < pivot && r.game.confidence !== "conflict"),
          sample.filter((r) => afterPractice(r.game, pivot)),
        ]
      : [sample, [], []];
    return groups.map((s) => indicators(s, p.analyses, p.lines));
  }, [sample, p.analyses, p.lines, report.firstLesson]);
  const entries = report.encounters;
  const e = entries[index] ?? entries[0];
  const previous = e?.original;
  const originalIndex = e?.origin ?? 0;
  const opportunity = e?.decision.line?.startsWith("eco-") ? e.decision.line.slice(4) : undefined;
  const displayDate = (g: Game) =>
    new Date(completion(g) ?? g.date).toLocaleDateString(p.lang, { timeZone: "UTC" });
  const position = (x?: { name: string; side: string; games: number; quality: number }) =>
    x
      ? x.name +
        " · " +
        (x.side === "w" ? t("White", "Blancas") : t("Black", "Negras")) +
        " · " +
        Math.round(x.quality / x.games) +
        "% (n=" +
        x.games +
        ")"
      : "—";
  const locate = (ids: Set<string>) => sample.concat(rows).find((r) => ids.has(r.game.id))?.game;
  const old = week.repeated && locate(week.repeated[1]);
  const slip = old && p.analyses[old.id]?.moves.find((m) => week.repeated?.[0] === recurringErrorKey(m));
  return (
    <section className="transfer stack">
      <h1>{t("Applied in your games", "Lo aplicaste en tus partidas")}</h1>
      <div className="row">
        <label>
          {t("Completed games", "Partidas finalizadas")}
          <select
            value={limit}
            onChange={(event) => {
              set(Number(event.target.value));
              choose(0);
            }}
          >
            {[10, 25, 50, 100].map((n) => (
              <option key={n} value={n}>
                {t("Last ", "Últimas ")}
                {n}
              </option>
            ))}
            <option value="0">{t("Date range", "Fechas")}</option>
          </select>
        </label>
        {!limit && (
          <>
            <label>
              {t("From", "Desde")}
              <input
                value={from}
                max={to}
                type="date"
                onChange={(e) => {
                  start(e.target.value);
                  choose(0);
                }}
              />
            </label>
            <label>
              {t("To", "Hasta")}
              <input
                value={to}
                min={from}
                type="date"
                onChange={(e) => {
                  end(e.target.value);
                  choose(0);
                }}
              />
            </label>
          </>
        )}
      </div>
      <div className="profile-summary">
        {[
          [report.trained, t("Positions trained", "Posiciones practicadas")],
          [report.returned, t("Seen again", "Reencontradas")],
          [ratio(report.applied, entries.length), t("Trained move played", "Jugada aplicada")],
          [report.recurring, t("Recurring errors", "Errores repetidos")],
        ].map(([n, label]) => (
          <span key={label}>
            <b>{n}</b>
            {label}
          </span>
        ))}
      </div>
      <p>
        {t(
          "Matching positions and moves only. Another move can also be valid.",
          "Comparamos posiciones y jugadas. Otra respuesta también puede ser válida.",
        )}{" "}
        {t("Sample", "Muestra")} · {sample.length}.{" "}
        {report.unknown > 0 && t("Missing finish time", "Sin hora de fin") + " · " + report.unknown + ". "}
        {report.ambiguous > 0 &&
          t("Conflicting goals excluded", "Objetivos incompatibles excluidos") +
            " · " +
            report.ambiguous +
            ". "}
        {entries.length < 10
          ? t("Too few encounters to infer a trend.", "Pocos encuentros para inferir una tendencia.")
          : t("Observed association only.", "La coincidencia no demuestra causalidad.")}
      </p>
      {report.uncertain.start + report.uncertain.overlap + report.uncertain.conflict > 0 && (
        <p className="muted">
          {t("Uncertain encounters excluded", "Encuentros inciertos excluidos")} ·{" "}
          {[
            [report.uncertain.start, t("unknown start", "inicio desconocido")],
            [report.uncertain.overlap, t("already in play or equal time", "en curso o a la misma hora")],
            [report.uncertain.conflict, t("conflicting times", "horas incompatibles")],
          ]
            .filter(([n]) => n)
            .map(([n, text]) => text + " (" + n + ")")
            .join(" · ")}
          .
        </p>
      )}
      {!e ? (
        <p>
          {t(
            "Solve a position, then play it again on the same side in a game started later. Include start and end times with a time zone. Demo games are excluded.",
            "Resuelve una posición y vuelve a jugarla con el mismo color en una partida iniciada después. Incluye inicio y fin con zona horaria. Se excluyen las partidas demo.",
          )}
        </p>
      ) : (
        <>
          <label>
            {t("Encounter", "Encuentro")}
            <select value={index} onChange={(event) => choose(Number(event.target.value))}>
              {entries.map((item, i) => (
                <option key={item.game.id + ":" + item.ply} value={i}>
                  {displayDate(item.game)} · {item.game.white} / {item.game.black} ·{" "}
                  {Math.floor(item.ply / 2) + 1}. {item.san}
                </option>
              ))}
            </select>
          </label>
          <div className="transfer-pair">
            <div>
              <strong>{previous ? t("Original", "Original") : t("Lesson", "Lección")}</strong>
              <Diagram
                color={e.game.color}
                fen={e.decision.fen}
                label={t("Decision position", "Posición de partida")}
              />
              {previous && (
                <button onClick={() => open(previous, originalIndex)}>
                  {previous.moves[originalIndex]} · {displayDate(previous)}
                </button>
              )}
              <small>
                {t("Practiced", "Practicada")} · {e.decision.solutions.join(" / ")}
              </small>
            </div>
            <div>
              <strong>
                {e.applied
                  ? t("Applied", "Aplicada")
                  : e.error
                    ? t("Review", "Revisar")
                    : t("Different move", "Otra jugada")}
              </strong>
              <Diagram
                color={e.game.color}
                fen={e.after}
                label={t("Resulting position", "Posición resultante")}
              />
              <button onClick={() => open(e.game, e.ply)}>
                {e.san} · {displayDate(e.game)}
              </button>
              <small>
                {e.priorLoss !== undefined && e.loss !== undefined
                  ? t("Loss in points", "Pérdida en puntos") +
                    " · " +
                    e.priorLoss.toFixed(1) +
                    " → " +
                    e.loss.toFixed(1)
                  : t("Analysis needed to compare losses", "Falta análisis para comparar pérdidas")}
              </small>
            </div>
          </div>
          {opportunity && (
            <button onClick={() => go("openings/eco/" + opportunity)}>
              {t("Return to lesson", "Volver a la lección")}
            </button>
          )}
        </>
      )}
      <h2>{t("Game trends", "Evolución de las partidas")}</h2>
      <small>
        {t(
          "Before and after the first recorded practice. Only decisions analyzed at depth 6 or above count for engine metrics. Adherence uses today's repertoire.",
          "Antes y después de la primera práctica registrada. Métricas del motor desde profundidad 6. El seguimiento se compara con el repertorio actual.",
        )}
      </small>
      {report.firstLesson && (
        <small>
          {t("First practice", "Primera práctica")} · {new Date(report.firstLesson).toLocaleString(p.lang)}
        </small>
      )}
      <table>
        <thead>
          <tr>
            <th>{t("Games", "Partidas")}</th>
            {[t("All", "Todas"), t("Earlier", "Antes"), t("After", "Después")].map((label, i) => (
              <th key={label}>
                {label}
                <br />
                {stats[i].n}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {[
            t("Opening accuracy", "Precisión inicial"),
            t("Blunders", "Graves"),
            t("Misses", "Omisiones"),
            t("Adherence", "Seguimiento"),
          ].map((name, i) => (
            <tr key={name}>
              <th>{name}</th>
              {stats.map((m, j) => (
                <td key={["all", "older", "newer"][j]}>
                  {
                    [
                      m.accuracy === null ? "—" : m.accuracy + "% (" + m.opening + ")",
                      ratio(m.blunders, m.moves),
                      ratio(m.misses, m.moves),
                      ratio(m.followed, m.prepared),
                    ][i]
                  }
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      <h2>
        {t("Last seven days", "Últimos siete días")} · {week.games}
      </h2>
      <p>
        {t("Strongest opening", "Mejor apertura")} · {position(week.best)}
        <br />
        {t("Needs work", "Necesita repaso")} · {position(week.weak)}
      </p>
      <small>
        {t(
          "At least three analyzed games per side and family. A weakness needs two games with opening errors.",
          "Al menos tres partidas analizadas por color y familia. Una debilidad requiere dos partidas con errores iniciales.",
        )}
      </small>
      {week.gain && (
        <button onClick={() => open(week.gain.e.game, week.gain.e.ply)}>
          {t("Largest drop in loss", "Mayor reducción de pérdida")} · {week.gain.e.san} ·{" "}
          {week.gain.gain.toFixed(1)}
        </button>
      )}
      {week.repeated && old && slip && (
        <button onClick={() => open(old, slip.ply - 1)}>
          {t("Recurring error", "Error repetido")} · {slip.san} × {week.repeated[1].size}
        </button>
      )}
      {week.gap && (
        <button onClick={() => go("repertoire")}>
          {t("Most frequent first gap", "Primer hueco más frecuente")} · {week.gap[1].size}{" "}
          {t("games", "partidas")}
        </button>
      )}
      <p>
        {t("Weekly goal", "Objetivo semanal")} ·{" "}
        {week.repeated
          ? t("Retry the repeated error without hints.", "Reintenta el error repetido sin pistas.")
          : week.gap
            ? t(
                "Prepare one response to the most frequent gap.",
                "Prepara una respuesta al hueco más frecuente.",
              )
            : t(
                "Practice five decisions and review your next game.",
                "Practica cinco decisiones y revisa tu próxima partida.",
              )}
      </p>
      <button
        className="primary"
        onClick={() => go(week.repeated ? "practice" : week.gap ? "repertoire" : "today")}
      >
        {t("Start", "Empezar")}
      </button>
    </section>
  );
}
