import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowRight, BookOpen, Brain, Check, Flag, GitBranch, RefreshCcw, Route } from "lucide-react";
import { pathChoices, pathDeck, pathHistory } from "../application/learning-path";
import type { Mode, Profile } from "../application/profile";
import type { Exercise, Color } from "../domain/courses";
import type { Report } from "../domain/learning";
import { type Dimension, stateLabels } from "../domain/path-mastery";
import { defaults, type Goals } from "../domain/path-rewards";
import { exact, lessonLine } from "../infrastructure/eco";
import { bookFor } from "../infrastructure/whiteBook";
import { studyUrl } from "../application/whiteCourse";
import { loadPack } from "../infrastructure/study-packs";
import { findCourse } from "../application/deep-course";
import type { Track } from "../domain/deep-study";
import "./LearningPath.css";

type Props = {
  id?: string;
  side?: Color;
  action?: string;
  p: Profile;
  rows: Report[];
  start: (items: Exercise[], mode: Mode, masteryTest?: boolean) => void;
  update: (changes: Partial<Profile>) => void;
};
const names = {
  position: ["Posición", "Position"],
  decision: ["Decisión", "Decision"],
  variation: ["Variante", "Variation"],
  opening: ["Apertura y ECO", "Opening and ECO"],
  family: ["Familia", "Family"],
  color: ["Color", "Color"],
  theme: ["Tema táctico", "Tactical theme"],
  structure: ["Estructura", "Structure"],
};
const icons = [BookOpen, Brain, GitBranch, Route, RefreshCcw, Flag];
export function LearningPath({ p, rows, start, update, id, side: preferred, action }: Props) {
  const es = p.lang === "es";
  const t = (a: string, b: string) => (es ? a : b);
  const requested = id ? lessonLine(id) : undefined;
  const side =
    (requested && preferred) ??
    p.pathSettings?.side ??
    p.deepStudy?.color ??
    p.trainingPlan?.sides?.[0] ??
    (p.trainingPlan?.color === "b" ? "b" : "w");
  const selected = requested?.id ?? p.pathSettings?.focus ?? "";
  const [axis, choose] = useState<Dimension>("family");
  const [count, more] = useState(6);
  const base =
    bookFor(side).families.find((g) => g.key === (side === "w" ? "Italian Game" : "Caro-Kann Defense"))
      ?.main ?? bookFor(side).families[0].main;
  const choices = pathChoices(p, side, lessonLine, base);
  if (requested && !choices.some((l) => l.id === requested.id)) choices.unshift(requested);
  const line = choices.find((l) => l.id === selected) ?? choices[0];
  const personal = p.lines.filter((l) => l.color === side && l.moves.length > Number(side === "b"));
  const custom = personal.some((l) => l.id === selected);
  const [loaded, setLoaded] = useState<{ id: string; track?: Track }>();
  const [retry, reload] = useState(0);
  useEffect(() => {
    if (custom) return;
    let active = true;
    loadPack(line.id, retry > 0)
      .then((pack) => {
        if (active) setLoaded({ id: line.id, track: pack.lines[line.id] });
      })
      .catch(() => {
        if (active) setLoaded({ id: line.id });
      });
    return () => {
      active = false;
    };
  }, [custom, line.id, retry]);
  const track = loaded?.id === line.id ? loaded.track : undefined;
  const waiting = !custom && loaded?.id !== line.id;
  const { model, rewards } = useMemo(() => pathHistory(p, rows, Date.now(), lessonLine), [p, rows]);
  const deck = useMemo(
    () => pathDeck(p, side, line, model, exact, selected, track, action === "review"),
    [p, side, line, model, selected, track, action],
  );
  const groups = useMemo(() => model.group(axis), [model, axis]);
  const goals = p.pathSettings ?? defaults;
  const saved = findCourse(p, line.id, side);
  const resume = saved && !saved.done ? saved.mode : undefined;
  const adjust = (changes: Partial<Goals>) => update({ pathSettings: { ...goals, ...changes } });
  const titles = [
    t("Aprender", "Learn"),
    t("Recordar", "Recall"),
    t("Aplicar", "Apply"),
    t("Continuar", "Continue"),
    t("Repasar", "Review"),
    t("Prueba de dominio", "Mastery test"),
  ];
  const descriptions = [
    resume === "learn"
      ? t("Sigue donde te quedaste", "Resume your lesson")
      : t("Entiende cada jugada", "Understand each move"),
    t("Reproduce la línea sin ayuda", "Recall the line without help"),
    deck.custom
      ? t("Mezcla tus ramas", "Mix your branches")
      : deck.deep
        ? t("Resuelve un reto de la apertura", "Solve an opening challenge")
        : t("Responde en otra posición", "Respond in a new position"),
    deck.deep
      ? t("Conecta la apertura con el medio juego", "Connect the opening to the middlegame")
      : deck.extension.length
        ? t("Sigue la continuación de Stockfish", "Follow the Stockfish continuation")
        : t("Explora el medio juego en el taller", "Study the middlegame in the workshop"),
    model.reviews.length
      ? model.reviews.length + t(" decisiones pendientes", " pending decisions")
      : model.fading.length
        ? t("Próximas 24 horas", "Next 24 hours")
        : t("Práctica libre de la línea", "Free line practice"),
    t("Intercala posiciones sin pistas", "Mix positions without hints") + " · " + deck.exam.length,
  ];
  const decks = [deck.learn, deck.recall, deck.apply, deck.extension, deck.review, deck.exam];
  const active = deck.custom?.id ?? line.id;
  const launched = useRef(false);
  useEffect(() => {
    if (!requested || !track || launched.current || (action !== "test" && action !== "review")) return;
    const items = action === "test" ? deck.exam : deck.review;
    if (!items.length) return;
    launched.current = true;
    // Consume this request once. Returning from a completed or suspended
    // test must not start it again or overwrite its checkpoint.
    history.replaceState(history.state, "", "#path");
    update({ pathSettings: { ...goals, focus: active, side } });
    start(items, "mixed", action === "test");
  }, [requested, track, action, active, side, goals, deck, start, update]);
  const run = (i: number) => {
    if (p.pathSettings?.focus !== active || p.pathSettings.side !== side) adjust({ focus: active, side });
    if (deck.deep && i < 4) {
      const mode = ["learn", "recall", "tactics", "transition"][i];
      const keep = resume === mode || (mode === "tactics" && resume === "challenge");
      location.hash = "study/" + line.id + "/" + side + (keep ? "" : "/" + mode);
      return;
    }
    if (!decks[i].length) {
      location.hash = "workshop";
      return;
    }
    start(decks[i], i === 0 ? "guided" : i === 1 ? "recall" : "mixed", i === 5);
  };
  return (
    <div className="learning-path stack">
      <header>
        <h1>{t("Ruta de aprendizaje", "Learning path")}</h1>
        <p>
          {t("Sigue la recomendación o empieza donde prefieras.", "Follow the suggestion or start anywhere.")}
        </p>
      </header>

      <section className="lp-track">
        {waiting && <p role="status">{t("Preparando el curso…", "Preparing your course…")}</p>}
        {!custom && !waiting && !track && (
          <div className="stack">
            <p role="status">
              {t(
                "El curso completo no está disponible. Puedes seguir con la línea breve.",
                "The full course is unavailable. You can still study the short line.",
              )}
            </p>
            <button
              onClick={() => {
                setLoaded(undefined);
                reload(retry + 1);
              }}
            >
              {t("Reintentar", "Retry")}
            </button>
            <a href="#packages">{t("Descargas", "Downloads")}</a>
          </div>
        )}
        <details className="path-choice">
          <summary>
            {deck.custom?.name ?? (es ? line.nameEs : line.name)} ·{" "}
            {side === "w" ? t("Blancas", "White") : t("Negras", "Black")}
          </summary>
          <div className="lp-picker">
            <label>
              {t("Jugar con", "Play as")}
              <select
                value={side}
                onChange={(e) => {
                  adjust({ side: e.target.value as Color, focus: undefined });
                }}
              >
                <option value="w">{t("Blancas", "White")}</option>
                <option value="b">{t("Negras", "Black")}</option>
              </select>
            </label>
            <label>
              {t("Tu línea", "Your line")}
              <select value={active} onChange={(e) => adjust({ side, focus: e.target.value })}>
                {choices.map((l) => (
                  <option key={l.id} value={l.id}>
                    {l.eco} · {es ? l.nameEs : l.name}
                  </option>
                ))}
                {personal.map((l) => (
                  <option key={l.id} value={l.id}>
                    {t("Repertorio", "Repertoire")} · {l.name}
                  </option>
                ))}
              </select>
            </label>
          </div>
        </details>
        <div className="lp-target">
          <strong>
            {deck.passed}/{deck.recall.length} {t("decisiones dominadas", "decisions mastered")}
          </strong>
          {!deck.custom && <a href={"#study/" + line.id + "/" + side}>{t("Abrir curso", "Open course")}</a>}
        </div>
        <progress
          aria-label={t("Dominio de la línea", "Line mastery")}
          max={Math.max(1, deck.recall.length)}
          value={deck.passed}
        />
        <ol>
          {titles.map((name, i) => {
            const Icon = icons[i];
            return (
              <li key={name} className={deck.recommend === i ? "is-next" : ""}>
                <button
                  disabled={waiting || !!(requested && track && (action === "test" || action === "review"))}
                  onClick={() => run(i)}
                >
                  <span className="lp-icon">
                    <Icon aria-hidden="true" />
                  </span>
                  <span>
                    <strong>{name}</strong>
                    <small>{descriptions[i]}</small>
                  </span>
                  {deck.recommend === i ? (
                    <em>{t("Siguiente", "Next")}</em>
                  ) : deck.steps[i] ? (
                    <Check aria-label={t("Practicado", "Practiced")} />
                  ) : (
                    <ArrowRight aria-hidden="true" />
                  )}
                </button>
              </li>
            );
          })}
        </ol>
      </section>
      <nav aria-label={t("Formas de practicar", "Practice options")} className="lp-links">
        {!deck.custom && <a href={studyUrl(line.id, side)}>{t("Curso breve", "Short course")}</a>}
        <a href="#today">{t("Práctica diaria", "Daily practice")}</a>
        <a href="#openings">{t("Explorar aperturas", "Explore openings")}</a>
        <a href="#repertoire">{t("Mi repertorio", "My repertoire")}</a>
        <a href="#tactics">{t("Mis errores", "My mistakes")}</a>
        <a href="#workshop">{t("Principios y táctica", "Principles and tactics")}</a>
      </nav>
      <section className="lp-progress">
        <div className="lp-target">
          <h2>{t("Lo que recuerdas", "What you remember")}</h2>
          <select
            aria-label={t("Agrupar por", "Group by")}
            value={axis}
            onChange={(e) => {
              choose(e.target.value as Dimension);
              more(6);
            }}
          >
            {Object.entries(names).map(([key, pair]) => (
              <option key={key} value={key}>
                {pair[es ? 0 : 1]}
              </option>
            ))}
          </select>
        </div>
        <p>
          {t(
            "Solo se cuentan decisiones que ya tienes en tu cola.",
            "Only decisions already in your queue are included.",
          )}
        </p>
        {!groups.length && (
          <p>
            {t("Empieza con una lección para medir tus avances.", "Start a lesson to track your progress.")}
          </p>
        )}
        {groups.slice(0, count).map((g) => (
          <button className="lp-group" key={g.id} onClick={() => start([g.sample], "recall")}>
            <span>
              <strong>{g.label}</strong>
              <small>
                {stateLabels[g.state][es ? 0 : 1]} · {g.review} {t("pendientes", "due")}
              </small>
              {axis === "decision" && (
                <small>
                  {model.states.get(g.id)?.days} {t("días sin ayuda", "independent days")} ·{" "}
                  {model.states.get(g.id)?.hints} {t("con ayuda", "assisted")} ·{" "}
                  {model.states.get(g.id)?.interval} d FSRS
                </small>
              )}
              {axis === "family" && (
                <small>
                  {g.replies.size} {t("respuestas distintas", "different replies")}
                </small>
              )}
            </span>
            <span>
              {g.mastered}/{g.total}
            </span>
            <ArrowRight aria-hidden="true" />
          </button>
        ))}
        {groups.length > count && (
          <button onClick={() => more(count + 12)}>{t("Ver más", "Show more")}</button>
        )}
        <details>
          <summary>{t("Cómo se calcula", "How this is measured")}</summary>
          <p>
            {t(
              "Para retener una decisión, acierta sin ayuda en dos días de repaso y alcanza un intervalo de 7 días. Para dominarla, necesitas tres días, un intervalo de 14 días y una prueba superada o aplicación verificada en una partida posterior. Un fallo o pista reinicia la serie. Las familias requieren al menos dos respuestas rivales distintas.",
              "Retention needs two independent review days and a 7-day interval. Mastery takes three days, a 14-day interval and a successful test or verified use in a later game. A miss or hint resets the sequence. Families need at least two different opposing replies.",
            )}
          </p>
        </details>
      </section>
      <Achievements p={p} goals={goals} adjust={adjust} rewards={rewards} pending={model.reviews.length} />
    </div>
  );
}
function Achievements({
  p,
  goals,
  adjust,
  rewards: r,
  pending,
}: {
  p: Profile;
  goals: Goals;
  adjust: (changes: Partial<Goals>) => void;
  rewards: ReturnType<typeof pathHistory>["rewards"];
  pending: number;
}) {
  const t = (es: string, en: string) => (p.lang === "es" ? es : en);
  return (
    <section className="lp-progress">
      <h2>{t("Metas de aprendizaje", "Study goals")}</h2>
      {(["daily", "weekly"] as const).map((key) => {
        const value = key === "daily" ? r.daily : r.weekTotal;
        const limit = key === "daily" ? 100 : 700;
        const label = key === "daily" ? t("Hoy", "Today") : t("Esta semana", "This week");
        return (
          <label className="lp-goal" key={key}>
            {label} · {value}/{goals[key]}
            <input
              aria-label={label}
              type="number"
              min={1}
              max={limit}
              key={goals[key]}
              defaultValue={goals[key]}
              onBlur={(event) => {
                const next = Math.min(
                  limit,
                  Math.max(1, Math.round(Number(event.target.value) || goals[key])),
                );
                event.target.value = String(next);
                adjust({ [key]: next });
              }}
            />
            <progress value={Math.min(value, goals[key])} max={goals[key]} />
          </label>
        );
      })}
      <small>
        {t(
          "Cada meta cuenta posiciones nuevas o vencidas resueltas al primer intento sin ayuda.",
          "Goals count new or due decisions answered correctly on the first try without help.",
        )}
      </small>
      <p>
        {!pending && r.reviews > 0
          ? t("¡Repasos de hoy completados!", "Today’s review queue is clear!")
          : t("Repasos resueltos hoy", "Reviews completed today") + " · " + r.reviews}
      </p>
    </section>
  );
}
