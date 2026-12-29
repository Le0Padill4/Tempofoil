import { ArrowRight } from "lucide-react";
import { useMemo, useState } from "react";
import { estimateSeconds } from "../application/duration";
import { blend, propose } from "../application/plan";
import type { Color, Exercise } from "../domain/courses";
import { lesson } from "../domain/education";
import { evidencePolicy, observedCoverage, supportedError, uniqueReports } from "../domain/evidence";
import { openingHistory, type Report } from "../domain/learning";
import { notation } from "../domain/notation";
import { directDrill, personalStats } from "../domain/personal-stats";
import { byId, continuations, lookup } from "../infrastructure/eco";
import { CoachReport } from "./CoachReport";
import { tr } from "./Practice";
import type { Base } from "./Setup";

export function TrainingPlan({
  p,
  change,
  go,
  rows,
  start,
}: Base & { rows: Report[]; start: (items: Exercise[], mode: "mixed") => void }) {
  const t = tr(p.lang);
  const [color, set] = useState<Color | "both">(p.trainingPlan?.color ?? "both");
  const [expanded, expand] = useState(false);
  const [count, resize] = useState(p.decisions ?? 5);
  const [selection, pick] = useState<string[]>();
  const sample = useMemo(() => uniqueReports(rows, color), [rows, color]);
  const options = useMemo(
    () =>
      propose(sample, p.elo, lookup, Date.now(), { color, memory: p.study.memory }).flatMap((o) =>
        o.color === "both" || (o.color === "b" && o.line.moves.length < 2)
          ? []
          : [{ ...o, color: o.color, id: o.line.id + "/" + o.color }],
      ),
    [sample, color, p.elo, p.study.memory],
  );
  const previous = options.filter((o) =>
    p.trainingPlan?.ids.some(
      (id, i) => id === o.line.id && (!p.trainingPlan?.sides?.[i] || p.trainingPlan.sides[i] === o.color),
    ),
  );
  const selected = selection
    ? options.filter((o) => selection.includes(o.id))
    : previous.length
      ? previous
      : options.slice(0, 3);
  const ids = selected.map((o) => o.id);
  const plan = { ids: selected.map((o) => o.line.id), sides: selected.map((o) => o.color), color };
  const stats = useMemo(
    () => personalStats(sample, p.analyses, { lookup, continuations }),
    [sample, p.analyses],
  );
  const coverage = useMemo(
    () => observedCoverage(sample, p.lines, p.study.memory, Date.now()),
    [sample, p.lines, p.study.memory],
  );
  const items = blend(plan, count, p.elo, (id, c, elo) => {
    const line = byId.get(id);
    return line ? lesson(line, c, "puzzle", elo) : [];
  });
  const frequent = (choices: typeof stats.mine) =>
    choices
      .slice(0, 2)
      .map(
        ({ target, stats: s }) =>
          (p.lang === "es" ? target.line.nameEs : target.line.name) +
          " (" +
          s.size +
          "/" +
          sample.length +
          ")",
      )
      .join(" · ") || "—";
  const headline = (own: boolean) => {
    const groups = own ? stats.mineFamilies : stats.theirFamilies;
    const entry = groups[0];
    if (entry) {
      const line = entry.target.line;
      return (
        (p.lang === "es" ? line.familyEs : line.family) + " (" + entry.stats.size + "/" + sample.length + ")"
      );
    }
    const choices = own ? stats.mine : stats.theirs;
    if (choices.length) return frequent(choices.slice(0, 1));
    const first = (own ? stats.myFirst : stats.theirFirst)[0];
    if (!first) return "—";
    const move = openingHistory(first.game)[first.index];
    return (
      move.before.split(" ")[5] +
      (move.color === "w" ? ". " : "… ") +
      notation(first.san, p.notationLang ?? "en") +
      " (" +
      first.count +
      "/" +
      sample.length +
      ")"
    );
  };
  const repeat = stats.repeated.find((s) => s.assessment?.phase === "opening");
  const drill = repeat && directDrill(repeat.game, repeat.index, p.analyses, { lookup, continuations });
  const later = (phase: "middlegame" | "endgame") =>
    sample.filter((r) => r.errors.some((m) => m.phase === phase && supportedError(r, m))).length;
  const uncertain = sample.filter((r) =>
    p.analyses[r.game.id]?.moves.some(
      (m) =>
        m.color === r.game.color &&
        m.phase === "opening" &&
        (m.grade === "uncertain" || m.depth < evidencePolicy.minDepth),
    ),
  ).length;
  return (
    <div className="setup-plan stack">
      <span className="kicker">
        {t("Your plan", "Tu plan")} · {sample.length}{" "}
        {sample.length === 1 ? t("game", "partida") : t("games", "partidas")}
      </span>
      <h1>{t("Train from your games", "Entrena con tus partidas")}</h1>
      <section className="plan-overview">
        {sample.length > 0 && (
          <>
            <div data-own>
              <small>{t("Most played", "Lo que más juegas")}</small>
              <strong>{headline(true)}</strong>
            </div>
            <div data-faced>
              <small>{t("Most often faced", "Lo que más te juegan")}</small>
              <strong>{headline(false)}</strong>
            </div>
            <div>
              <small>{t("Recurring opening error", "Error recurrente de apertura")}</small>
              {repeat
                ? notation(repeat.san, p.notationLang ?? "en") +
                  " · " +
                  repeat.count +
                  " " +
                  t("games", "partidas")
                : t("No repeated mistake confirmed yet.", "Aún no hay un error repetido confirmado.")}
            </div>
          </>
        )}
        {items.length ? (
          <>
            <small>
              {items.length} {t("decisions", "decisiones")} · ≈{" "}
              {Math.ceil((estimateSeconds(p) * items.length) / 60)} min
            </small>{" "}
            <button
              className="primary"
              onClick={() => {
                change({ decisions: count, trainingPlan: plan });
                start(items, "mixed");
              }}
            >
              {t("Start my training", "Empezar mi entrenamiento")}
              <ArrowRight />
            </button>
          </>
        ) : (
          <button className="primary" onClick={() => go("today")}>
            {t("Start daily practice", "Empezar práctica diaria")}
          </button>
        )}
        {sample.length > 0 && <a href="#insights">{t("See my report", "Ver mi informe")}</a>}
      </section>
      <details className="custom14">
        <summary>{t("Customize plan and see evidence", "Personalizar plan y ver datos")}</summary>
        <div className="stack">
          <div className="row">
            <label>
              {t("Your pieces", "Tus piezas")}
              <select
                value={color}
                onChange={(e) => {
                  set(e.target.value as typeof color);
                  pick(undefined);
                  expand(false);
                }}
              >
                <option value="both">{t("Both sides", "Ambos colores")}</option>
                <option value="w">{t("White", "Blancas")}</option>
                <option value="b">{t("Black", "Negras")}</option>
              </select>
            </label>
            <label>
              {t("Decisions", "Decisiones")}
              <select value={count} onChange={(e) => resize(Number(e.target.value))}>
                {[...new Set([3, 5, 10, 15, p.decisions ?? 5])].map((n) => (
                  <option key={n} value={n}>
                    {n}
                  </option>
                ))}
              </select>
            </label>
          </div>
          <p aria-live="polite">
            {sample.length} {sample.length === 1 ? t("game", "partida") : t("games", "partidas")} ·{" "}
            {stats.overall.analyzed}/{sample.length} {t("analyzed", "analizadas")} · {stats.overall.wins}{" "}
            {t("W", "V")} / {stats.overall.draws} {t("D", "T")} / {stats.overall.losses} {t("L", "D")}
          </p>
          {sample.length > 0 && (
            <div>
              {color === "both" &&
                stats.colors.map((s) => (
                  <small key={s.label} style={{ display: "block" }}>
                    {s.label === "w" ? t("White", "Blancas") : t("Black", "Negras")} · {s.size} · {s.wins}{" "}
                    {t("W", "V")} / {s.draws} {t("D", "T")} / {s.losses} {t("L", "D")}
                  </small>
                ))}
              <p>
                <b>{t("You play", "Lo que juegas")}</b> · {frequent(stats.mine)}
              </p>
              <p>
                <b>{t("You face", "Lo que te juegan")}</b> · {frequent(stats.theirs)}
              </p>
              <p>
                <b>{t("Preparation gaps", "Falta preparar")}</b> ·{" "}
                {coverage.observed
                  ? coverage.unprepared +
                    "/" +
                    coverage.observed +
                    " " +
                    t("positions after a reply", "posiciones tras una respuesta")
                  : "—"}
              </p>
              {repeat && drill && (
                <button onClick={() => start([drill], "mixed")}>
                  {t("Retry recurring mistake", "Repasar error recurrente")} ·{" "}
                  {notation(repeat.san, p.notationLang ?? "en")} ({repeat.count})
                </button>
              )}
              <details>
                <summary>{t("Why this order?", "¿Por qué este orden?")}</summary>
                <p>
                  {t(
                    "We weigh frequency, recency, level, retention, due reviews and verified opening losses. Results alone cannot establish an opening problem.",
                    "Pesan la frecuencia, la fecha, el nivel, la memoria, los repasos y las pérdidas verificadas en la apertura. Una derrota por sí sola no demuestra un problema de apertura.",
                  )}
                </p>
                <p>
                  {t("Games without analysis", "Partidas sin análisis")} ·{" "}
                  {sample.length - stats.overall.analyzed}.{" "}
                  {t("With uncertain opening moves", "Con jugadas iniciales inciertas")} · {uncertain}.{" "}
                  {t("Middlegame errors", "Con errores en el medio juego")} · {later("middlegame")}.{" "}
                  {t("Endgame errors", "Con errores en el final")} · {later("endgame")}.
                </p>
              </details>
            </div>
          )}
          <CoachReport compact p={p} rows={sample} side={color} start={(items) => start(items, "mixed")} />
          <div className="selection-list">
            {options
              .filter((o, i) => expanded || i < 3 || ids.includes(o.id))
              .map((o) => (
                <label key={o.id}>
                  <input
                    type="checkbox"
                    checked={ids.includes(o.id)}
                    disabled={!ids.includes(o.id) && ids.length >= 100}
                    onChange={(e) =>
                      pick(e.target.checked ? [...ids, o.id] : ids.filter((id) => id !== o.id))
                    }
                  />
                  <span>
                    <strong>{p.lang === "es" ? o.line.nameEs : o.line.name}</strong>
                    <small>
                      {o.color === "w" ? t("White", "Blancas") : t("Black", "Negras")} · {o.line.eco} ·{" "}
                      {o.count} {o.count === 1 ? t("game", "partida") : t("games", "partidas")} · {o.points}/
                      {o.count} {t("points", "puntos")}
                    </small>
                    <small>
                      {o.errors
                        ? o.errors +
                          " " +
                          t("verified opening errors", "errores de apertura verificados") +
                          " · " +
                          t("largest loss", "pérdida máxima") +
                          " " +
                          o.largestLoss.toFixed(1) +
                          "/100"
                        : o.count > 1
                          ? t("Frequent line", "Variante frecuente")
                          : t("One observation. Explore this line.", "Un caso. Explora esta línea.")}
                      {o.recurring > 0 &&
                        " · " +
                          t("Same error in", "Mismo error en") +
                          " " +
                          o.recurring +
                          " " +
                          t("games", "partidas")}
                      {o.due > 0 && " · " + o.due + " " + t("due", "pendientes")}
                    </small>
                  </span>
                </label>
              ))}
          </div>
          {options.length > 3 && (
            <button aria-expanded={expanded} onClick={() => expand(!expanded)}>
              {expanded
                ? t("See priorities", "Ver prioridades")
                : t("See all", "Ver todas") + " · " + options.length}
            </button>
          )}
          {!options.length && (
            <p>
              {t(
                "No matching opening yet. Explore the catalog or add another game.",
                "Aún no hay coincidencias. Explora el catálogo o añade otra partida.",
              )}
            </p>
          )}
        </div>
      </details>
      <div className="row spread">
        <button onClick={() => go("openings")}>{t("All openings", "Todas las aperturas")}</button>
        <button className="plain" onClick={() => go("today")}>
          {t("Maybe later", "Más tarde")}
        </button>
      </div>
    </div>
  );
}
