import { useEffect, useMemo, useState } from "react";
import { ArrowUpRight, Crosshair } from "lucide-react";
import { fullLesson } from "../application/opening-library";
import type { Profile } from "../application/profile";
import type { Report } from "../domain/learning";
import { learningSignals, practiceOutcomes, tacticalSignals } from "../domain/learning-signals";
import { concepts, type Concept } from "../domain/error-patterns";
import { themes, type Theme } from "../domain/personalTactics";
import { tr } from "./Practice";
import "./learning-signals.css";

type Signals = ReturnType<typeof learningSignals>;
type Segment = Signals["series"][number];
type Options = { p: Profile; rows: Report[]; compact?: boolean };
function frequency(m: Segment["now"]) {
  return m.total ? m.errors + " / " + m.total : "—";
}

export function LearningSignals({ p, rows, compact }: Options) {
  const t = tr(p.lang);
  const signals = useMemo(() => learningSignals(rows, p.analyses, compact), [rows, p.analyses, compact]);
  const [show, setShow] = useState(false);
  const { total, focus, opening, sample } = signals;
  if (!sample.length) return null;
  const names: Record<string, string> = {
    isolated: t("More isolated pawns", "Más peones aislados"),
    doubled: t("More doubled pawns", "Más peones doblados"),
    shelter: t("Reduced pawn cover", "Menor cobertura del rey"),
    trapped: t("Moved piece under attack", "La pieza movida queda atacada"),
    calculation: t("Capture in the second reply", "Captura en la segunda respuesta"),
    all: t("All decisions", "Todas las decisiones"),
    clock: t("Low on time", "Con poco tiempo"),
    mate: t("Mate in one", "Mate en una"),
    conversion: t("Clear advantage", "Ventaja clara"),
    development: t("Develop a minor piece", "Desarrollo de caballo o alfil"),
    opening: t("Opening", "Apertura"),
    middlegame: t("Middlegame", "Medio juego"),
    endgame: t("Endgame", "Final"),
    rapid: t("Rapid", "Rápidas"),
    daily: t("Daily", "Diarias"),
    bullet: t("Bullet", "Bala"),
    blitz: "Blitz",
    classical: t("Classical", "Clásicas"),
  };
  const name = (s: Segment) => {
    if (s.key.startsWith("observed:")) {
      const topic = s.key.slice(9);
      return concepts[topic as Concept]?.[p.lang] ?? names[topic] ?? topic;
    }
    const row = s.all.first?.row;
    const line = row?.opening;
    if (s.key.startsWith("line:") && line)
      return (
        (p.lang === "es" ? (line.nameEs ?? line.name) : line.name) +
        " · " +
        (row.game.color === "w" ? t("White", "Blancas") : t("Black", "Negras"))
      );
    return names[s.key] ?? themes[s.key as Theme]?.[p.lang] ?? s.key;
  };
  function link(s: Segment) {
    const d = s.recent.example ?? s.all.example;
    if (!d) return;
    const { opening, game } = d.row;
    if (s.key.startsWith("line:") && opening && "id" in opening && typeof opening.id === "string")
      return fullLesson(opening.id, game.color);
    return "#analysis/" + game.id + "/" + (d.move.ply - 1);
  }
  if (!total)
    return compact ? null : (
      <p>
        {t(
          "Waiting for stable decisions at depth 12 or deeper.",
          "Faltan decisiones estables a profundidad 12 o más.",
        )}
      </p>
    );
  const trend = total.now.games.size >= 3 && total.prior.games.size >= 3;
  return (
    <section className="learning-signals">
      <h2>
        <Crosshair size={20} aria-hidden />
        {t("Your practice focus", "Qué conviene practicar")}
      </h2>
      {focus ? (
        <a href={link(focus)}>
          <span>
            {name(focus)}
            <small>
              {frequency(focus.recent)} {t("decisions with a loss", "decisiones con pérdida")} ·{" "}
              {focus.recent.games.size} {t("games", "partidas")}
            </small>
          </span>
          <ArrowUpRight size={18} aria-hidden />
        </a>
      ) : (
        <p>
          {t(
            "No pattern repeats in two evaluated games yet.",
            "Aún no hay un patrón que se repita en dos partidas evaluadas.",
          )}
        </p>
      )}
      {opening && (
        <a href={link(opening)}>
          <span>
            {t("Study", "Estudiar")} · {name(opening)}
            <small>
              {frequency(opening.recent)}{" "}
              {t("opening decisions with a loss", "decisiones con pérdida en la apertura")}
            </small>
          </span>
          <ArrowUpRight size={18} aria-hidden />
        </a>
      )}
      {compact ? (
        <a href="#progress">
          {trend
            ? t("Losses, earlier → recent", "Pérdidas, antes → ahora") +
              " · " +
              frequency(total.prior) +
              " → " +
              frequency(total.now)
            : t("See my progress", "Ver mi progreso")}
          <ArrowUpRight size={18} aria-hidden />
        </a>
      ) : (
        <>
          <p>
            {t(
              "A loss is a drop of at least 5 percentage points in expected score. Minimum depth 12.",
              "Contamos una pérdida si tu puntuación esperada cae al menos 5 puntos de cada 100. Profundidad mínima 12.",
            )}
          </p>
          {signals.excluded > 0 && (
            <p>
              {t(
                "Forced decisions or insufficient evidence in analyzed games",
                "Decisiones forzadas o sin evidencia suficiente en partidas analizadas",
              )}{" "}
              · {signals.excluded}
            </p>
          )}
          <details onToggle={(e) => setShow(e.currentTarget.open)}>
            <summary>{t("Compare opportunities and practice", "Comparar oportunidades y práctica")}</summary>
            {show && <SignalDetail signals={signals} name={name} link={link} p={p} />}
          </details>
        </>
      )}
    </section>
  );
}
function SignalDetail({
  signals,
  name,
  link,
  p,
}: {
  signals: Signals;
  name: (s: Segment) => string;
  link: (s: Segment) => string | undefined;
  p: Profile;
}) {
  const t = tr(p.lang);
  const [motifs, setMotifs] = useState<{ signals: Signals; items: Segment[] }>();
  const [trends, setTrends] = useState(false);
  useEffect(() => {
    const scan = tacticalSignals(signals);
    let timeout: number;
    function next() {
      const start = performance.now();
      do {
        const result = scan.next();
        if (result.done) {
          setMotifs({ signals, items: result.value });
          return;
        }
      } while (performance.now() - start < 7);
      timeout = window.setTimeout(next, 8);
    }
    next();
    return () => window.clearTimeout(timeout);
  }, [signals]);
  const practice = useMemo(
    () => practiceOutcomes(p.study.history, signals.sample),
    [p.study.history, signals.sample],
  );
  const items = motifs?.signals === signals ? motifs.items : [];
  const rows = [...signals.series, ...items.filter((s) => !s.key.startsWith("observed:"))];
  const observed = items
    .filter((s) => s.key.startsWith("observed:"))
    .sort((a, b) => b.all.errors - a.all.errors);
  const [more, setMore] = useState(false);
  return (
    <>
      <p>
        {t(
          "Losses / opportunities. Motifs describe the engine's top move, not the cause of a mistake. Groups overlap.",
          "Pérdidas / oportunidades. Los motivos describen la primera opción del motor. Pueden coincidir y no indican la causa del error.",
        )}
      </p>
      <label>
        <input type="checkbox" checked={trends} onChange={(e) => setTrends(e.target.checked)} />
        {t("Compare periods", "Comparar períodos")}
      </label>
      {trends && (
        <p>
          {t(
            "Older and newer halves of up to 100 dated games. A dash means no evidence.",
            "Mitad anterior y reciente de hasta 100 partidas con fecha de cierre. Un guion indica falta de evidencia.",
          )}
        </p>
      )}
      <table>
        <thead>
          <tr>
            <th>{t("Context", "Contexto")}</th>
            <th>
              {trends ? t("Earlier", "Antes") : t("Last ", "Últimas ") + Math.min(100, signals.sample.length)}
            </th>
            <th>{trends ? t("Recent", "Ahora") : t("All", "Total")}</th>
          </tr>
        </thead>
        <tbody>
          {(more ? rows : rows.slice(0, 15)).map((s) => (
            <tr key={s.key}>
              <th scope="row">{link(s) ? <a href={link(s)}>{name(s)}</a> : name(s)}</th>
              <td>{frequency(trends ? s.prior : s.recent)}</td>
              <td>{frequency(trends ? s.now : s.all)}</td>
            </tr>
          ))}
        </tbody>
      </table>
      {rows.length > 15 && (
        <button type="button" aria-expanded={more} onClick={() => setMore((v) => !v)}>
          {more
            ? t("Show less", "Mostrar menos")
            : t("Show all contexts", "Ver todos los contextos") + " (" + rows.length + ")"}
        </button>
      )}
      {observed.length > 0 && (
        <>
          <h3>{t("What happened in your mistakes", "Qué ocurrió en tus errores")}</h3>
          <p>
            {t(
              "Cases only. We cannot count every chance to avoid these situations.",
              "Solo contamos casos observados. Desconocemos cuántas oportunidades había de evitarlos.",
            )}
          </p>
          <table>
            <thead>
              <tr>
                <th>{t("Pattern", "Patrón")}</th>
                <th>
                  {trends
                    ? t("Earlier", "Antes")
                    : t("Last ", "Últimas ") + Math.min(100, signals.sample.length)}
                </th>
                <th>{trends ? t("Recent", "Ahora") : t("All", "Total")}</th>
              </tr>
            </thead>
            <tbody>
              {observed.map((s) => (
                <tr key={s.key}>
                  <th scope="row">
                    <a href={link(s)}>{name(s)}</a>
                  </th>
                  <td>{(trends ? s.prior : s.recent).errors || "—"}</td>
                  <td>{(trends ? s.now : s.all).errors || "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </>
      )}
      {motifs?.signals !== signals && (
        <p role="status">{t("Checking tactical motifs…", "Comprobando motivos tácticos…")}</p>
      )}
      <h3>{t("Practice from your games", "Práctica con tus partidas")}</h3>
      <p>
        {t("Unaided", "Sin ayuda")} {practice.independent} · {t("Assisted", "Con ayuda")} {practice.assisted}{" "}
        · {t("Failed", "Fallos")} {practice.missed}
      </p>
      <p>
        {t("Positions missed repeatedly", "Posiciones con fallos repetidos")} {practice.repeated} ·{" "}
        {t("Forgotten at review", "Olvidadas al repasar")} {practice.lapsed}
      </p>
      <a href="#transfer">
        {t(
          "Check later games for the same positions",
          "Ver cómo resolví esas posiciones en partidas posteriores",
        )}
      </a>
    </>
  );
}
