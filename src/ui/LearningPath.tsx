import { useMemo, useState } from "react";
import {
  ArrowRight,
  BookOpen,
  Brain,
  Check,
  Flag,
  GitBranch,
  Medal,
  RefreshCcw,
  Route,
  Trophy,
} from "lucide-react";
import { pathChoices, pathDeck, pathHistory } from "../application/learning-path";
import type { Mode, Profile } from "../application/profile";
import type { Exercise, Color } from "../domain/courses";
import type { Report } from "../domain/learning";
import { type Dimension, stateLabels } from "../domain/path-mastery";
import { defaults, type Goals } from "../domain/path-rewards";
import { exact, lessonLine } from "../infrastructure/eco";
import { bookFor } from "../infrastructure/whiteBook";
import { studyUrl } from "../application/whiteCourse";
import "./LearningPath.css";

type Props = {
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
export function LearningPath({ p, rows, start, update }: Props) {
  const es = p.lang === "es";
  const t = (a: string, b: string) => (es ? a : b);
  const side =
    p.pathSettings?.side ?? p.trainingPlan?.sides?.[0] ?? (p.trainingPlan?.color === "b" ? "b" : "w");
  const selected = p.pathSettings?.focus ?? "";
  const [axis, choose] = useState<Dimension>("family");
  const [count, more] = useState(6);
  const base =
    bookFor(side).families.find((g) => g.key === (side === "w" ? "Italian Game" : "Caro-Kann Defense"))
      ?.main ?? bookFor(side).families[0].main;
  const choices = pathChoices(p, side, lessonLine, base);
  const line = choices.find((l) => l.id === selected) ?? choices[0];
  const personal = p.lines.filter((l) => l.color === side && l.moves.length > Number(side === "b"));
  const { model, rewards } = useMemo(() => pathHistory(p, rows, Date.now(), lessonLine), [p, rows]);
  const deck = useMemo(
    () => pathDeck(p, side, line, model, exact, selected),
    [p, side, line, model, selected],
  );
  const groups = useMemo(() => model.group(axis), [model, axis]);
  const goals = p.pathSettings ?? defaults;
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
    t("Entiende cada jugada", "Understand each move"),
    t("Reproduce la línea sin ayuda", "Recall the line without help"),
    deck.custom
      ? t("Mezcla tus ramas", "Mix your branches")
      : t("Responde en otra posición", "Respond in a new position"),
    deck.extension.length
      ? t("Sigue la continuación de Stockfish", "Follow the Stockfish continuation")
      : t("Explora el medio juego en el taller", "Study the middlegame in the workshop"),
    model.reviews.length
      ? model.reviews.length + t(" decisiones pendientes", " pending decisions")
      : model.fading.length
        ? t("Próximas 24 horas", "Next 24 hours")
        : t("Práctica libre de la línea", "Free line practice"),
    t("Intercala posiciones sin pistas", "Mix positions without hints"),
  ];
  const decks = [deck.learn, deck.recall, deck.apply, deck.extension, deck.review, deck.exam];
  const run = (i: number) => {
    if (!decks[i].length) {
      location.hash = "workshop";
      return;
    }
    if (p.pathSettings?.focus !== active) adjust({ focus: active, side });
    start(decks[i], i === 0 ? "guided" : i === 1 ? "recall" : "mixed", i === 5);
  };
  const active = deck.custom?.id ?? line.id;
  return (
    <div className="learning-path stack">
      <header>
        <h1>{t("Ruta de aprendizaje", "Learning path")}</h1>
        <p>
          {t("Sigue la recomendación o empieza donde prefieras.", "Follow the suggestion or start anywhere.")}
        </p>
      </header>

      <section className="lp-track">
        {deck.passed > 0 && goals.gamification && (
          <strong className="lp-target">
            <Medal aria-hidden="true" />
            {deck.passed === deck.recall.length
              ? t("¡Línea dominada!", "Line mastered!")
              : t("¡Ya retienes decisiones de esta línea!", "You are retaining decisions in this line!")}
          </strong>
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
          {!deck.custom && <a href={studyUrl(line.id, side)}>{t("Ver variantes", "Explore branches")}</a>}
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
                <button onClick={() => run(i)}>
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
            "Solo se cuentan decisiones que ya tienes en tu cola. El dominio y los XP se miden por separado.",
            "Only decisions already in your queue are included. Mastery and XP are tracked separately.",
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
  const awards: Record<string, string> = {
    first: t("Primer acierto sin ayuda", "First independent win"),
    "25": t("25 repasos", "25 reviews"),
    "100": t("100 repasos", "100 reviews"),
    exam: t("Acierto en una prueba", "Mastery test success"),
  };
  return (
    <section className="lp-progress">
      <div className="lp-target">
        <h2>{t("Metas y logros", "Goals and achievements")}</h2>
        <label>
          <input
            type="checkbox"
            checked={goals.gamification}
            onChange={(e) => adjust({ gamification: e.target.checked })}
          />
          {t("Mostrar", "Show")}
        </label>
      </div>
      {goals.gamification && (
        <>
          <p>
            <Trophy aria-hidden="true" /> {t("Nivel", "Level")} {r.level} · {r.xp} XP · {r.streak}{" "}
            {t("días de racha", "day streak")} {r.recovered && t("(recuperada)", "(recovered)")}
          </p>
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
            {r.weekXp} XP · {t("Semana anterior", "Previous week")} {r.previous} ·{" "}
            {t("Récord diario", "Daily best")} {r.record} · {t("Mejor racha", "Best streak")} {r.best}
          </p>
          <p>
            {!pending && r.reviews > 0
              ? t("¡Repasos de hoy completados!", "Today’s review queue is clear!")
              : t("Repasos resueltos hoy", "Reviews completed today") + " · " + r.reviews}
          </p>
          <label>
            <input
              type="checkbox"
              checked={goals.recovery}
              onChange={(e) => adjust({ recovery: e.target.checked })}
            />
            {t(
              "Al completar la meta de hoy, unir la racha tras un día de descanso esta semana. El día sin actividad no suma.",
              "Meet today’s goal to bridge one rest day in the past week. The rest day earns no credit.",
            )}
          </label>
          {r.badges.length > 0 && (
            <details>
              <summary>
                <Medal aria-hidden="true" /> {t("Historial de logros", "Achievement history")} ·{" "}
                {r.badges.length}
              </summary>
              <ul>
                {r.badges.map((b) => (
                  <li key={b.name}>
                    {awards[b.name] ?? b.name.slice(7)} ·{" "}
                    <time dateTime={new Date(b.at).toISOString()}>
                      {new Date(b.at).toLocaleDateString(p.lang)}
                    </time>
                  </li>
                ))}
              </ul>
            </details>
          )}
        </>
      )}
    </section>
  );
}
