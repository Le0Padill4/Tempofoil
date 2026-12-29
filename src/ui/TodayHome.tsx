import { LearningSignals } from "./LearningSignals";
import { latestReport } from "../application/latest-review";
import { LatestGame, latestPosition } from "./LatestGame";
import { useItinerary } from "./learning/useItinerary";
import { snapshotValue } from "../application/snapshot-value";
import { academyResume, activities, keepDrill, type Activity } from "../application/activities";
import { adviceTitle } from "./adviceTitle";
import { activeMemory } from "../application/learner";
import { lazy, Suspense, useMemo } from "react";
import {
  ArrowRight,
  ChevronRight,
  CalendarClock,
  SlidersHorizontal,
  BookOpen,
  Swords,
  ChartNoAxesCombined,
  Target,
  Route,
  Layers,
  Puzzle,
  Compass,
  Trophy,
  GraduationCap,
} from "lucide-react";
import type { Report, Recommendation, Study } from "../domain/learning";
import { progress, day, dueList } from "../domain/learning";
import { clock, estimateSeconds } from "../application/duration";
import { guide, previousPlayer } from "../application/daily-guide";
import { personalCoach } from "../application/personalCoach";
import { tr } from "./Practice";
import { Diagram } from "./Board";
import type { Exercise } from "../domain/courses";
import type { Profile } from "../application/profile";
import type { Base } from "./Setup";

// Load workshop material only if a local lesson was left open. Replay the saved
// step, never the next move. No diagram is invented for an external exercise.
const AcademyDiagram = lazy(() => import("./Workshop").then((m) => ({ default: m.SavedDiagram })));

type HomeProps = Base & {
  progress?: import("./GameStatus").ProgressSource;
  retryGame: (row: Report) => void;
  openGame: (g: Profile["games"][number]) => void;
  now: number;
  catalog?: typeof import("../infrastructure/eco");
  rows: Report[];
  ranked: Recommendation[];
  memory: Study["memory"];
  planned: Exercise[];
};

export function TodayHome({
  p,
  change,
  go,
  now,
  catalog,
  rows,
  ranked,
  memory,
  planned,
  progress: source,
  openGame,
  retryGame,
}: HomeProps) {
  const t = tr(p.lang);
  const newest = useMemo(() => latestReport(rows), [rows]);
  const local = useMemo(
    () =>
      guide(
        p,
        memory,
        ranked,
        now,
        planned,
        catalog && rows.length ? personalCoach(p, rows, catalog, now, 7).picks : [],
      ),
    [p, rows, now, ranked, catalog, memory, planned],
  );
  const pool = useMemo(
    () => [
      ...local.items,
      ...planned,
      ...ranked.map((r) => r.exercise),
      ...Object.values(memory).map((m) => m.exercise),
    ],
    [local, planned, ranked, memory],
  );
  const academy = academyResume(p);
  const mainLesson = academy?.primary ? academy.lesson : undefined;
  const itinerary = useItinerary(p, rows, pool, !!local.saved || !!mainLesson);
  const first = itinerary[0];
  const suggested = itinerary.flatMap((a) => (a.exercise ? [a.exercise] : []));
  const plan = suggested.length && !local.saved ? { ...local, items: suggested } : local;
  const current = plan.items[plan.index];
  const sameBoard = !!newest && !mainLesson && !!current && current.fen === latestPosition(newest, p);
  const pick = !first && "advice" in plan ? plan.advice : undefined;
  const count = plan.items.length - plan.index;
  const stats = progress(p.study.history, now);
  const target = p.pathSettings?.daily ?? 5;
  const complete = stats.today >= target;
  const alternatives = activities(p).slice(1);
  const due = dueList(memory, now);
  const active = p.study.history
    .filter((a) => day(a.at) === day(now))
    .reduce((n, a) => n + (a.activeSeconds ?? 0), 0);
  const hour = new Date(now).getHours();
  const greeting =
    hour < 12
      ? t("Good morning", "Buenos días")
      : hour < 19
        ? t("Good afternoon", "Buenas tardes")
        : t("Good evening", "Buenas noches");
  const duration = plan.budget
    ? Math.ceil(plan.budget / 60)
    : Math.max(1, Math.ceil((estimateSeconds(p) * count) / 60));
  const remaining =
    plan.saved?.budget !== undefined ? Math.max(0, plan.saved.budget - (plan.saved.elapsed ?? 0)) : undefined;
  const previous = plan.saved ? previousPlayer(p, plan.items, plan.index) : undefined;
  const title =
    first?.activity.title ??
    (previous
      ? t("Previous session", "Sesión anterior")
      : ((pick && adviceTitle(pick, p.lang, p.notationLang ?? "en")) ??
        (current.kind === "game"
          ? t("A decision from your games", "Una decisión de tus partidas")
          : current.title[p.lang])));
  const resume = (choice: Activity) => {
    if (choice.route === "lesson") change(keepDrill(p, choice.saved));
    else change({ lastWorkout: "daily" });
    go(choice.route);
  };
  const begin = () => {
    if (plan.saved) return resume(plan);
    if (first?.href) return go(first.href);
    change({
      lastWorkout: "daily",
      session: { items: plan.items, index: 0, budget: plan.budget, day: day(Date.now()) },
    });
    go(plan.route);
  };
  return (
    <div className="home14">
      {!newest && p.sync?.provider === "chess.com" && (
        <button onClick={() => go("games/just-played")}>
          {t("I just played a game", "Acabo de jugar una partida")}
        </button>
      )}
      {newest && (
        <LatestGame
          go={go}
          retry={() => retryGame(newest)}
          p={p}
          source={source}
          row={newest}
          open={() => openGame(newest.game)}
        />
      )}
      <header>
        <span>
          {greeting}
          {p.sync?.username ? ", " + p.sync.username : ""}
        </span>
        <h1>
          {complete && !plan.saved && !mainLesson
            ? t("Daily goal reached", "Objetivo diario cumplido")
            : t("Your training today", "Tu entrenamiento de hoy")}
        </h1>
      </header>
      {p.deepStudy && !p.deepStudy.done && (
        <a href={"#study/" + p.deepStudy.id + "/" + p.deepStudy.color} className="jump14 resume-study">
          <BookOpen />
          <span>
            {t("Resume opening", "Retomar apertura")} · {Math.floor(p.deepStudy.ply / 2) + 1}
            <small>{p.deepStudy.color === "w" ? t("White", "Blancas") : t("Black", "Negras")}</small>
          </span>
          <ChevronRight />
        </a>
      )}
      <section
        className={"home-board" + (sameBoard || (mainLesson && !mainLesson.local) ? " home-no-preview" : "")}
      >
        {mainLesson?.local && (
          <div className="home-position">
            <Suspense fallback={null}>
              <AcademyDiagram
                lesson={mainLesson}
                label={t("Saved lesson position", "Posición de la lección guardada")}
              />
            </Suspense>
          </div>
        )}
        {!sameBoard && !mainLesson && !first?.href && (
          <div className="home-position">
            <Diagram
              fen={current.fen}
              color={(current.fen.split(" ")[1] === "b") !== !!plan.saved?.attempt?.flip ? "b" : "w"}
              label={t("First training position", "Posición para practicar")}
            />
          </div>
        )}
        <div className="home-copy">
          {mainLesson ? (
            <>
              <div className="home-kicker">{t("Chess academy", "Academia de ajedrez")}</div>
              <h2>{mainLesson.title}</h2>
              <p>
                {t(
                  "Pick up where you left off. Your hints are saved.",
                  "Retoma el ejercicio donde lo dejaste. Conservamos tus pistas.",
                )}
              </p>
              <div className="home-meta">
                {t("Exercise", "Ejercicio")} {mainLesson.index + 1} · {t("Hints", "Pistas")}{" "}
                {mainLesson.hints}
              </div>
              <a className="primary home-begin" href={"#academy/" + encodeURIComponent(mainLesson.id)}>
                {t("Continue lesson", "Continuar lección")}
                <ArrowRight />
              </a>
            </>
          ) : (
            <>
              <div className="home-kicker">
                {plan.saved
                  ? t("Continue", "Para retomar")
                  : complete
                    ? t("Optional practice", "Práctica opcional")
                    : pick?.kind === "review"
                      ? t("Review", "Repaso")
                      : pick
                        ? t("From your games", "De tus partidas")
                        : due.length
                          ? t("Review", "Repaso")
                          : t("Recommended", "Recomendación")}
              </div>
              <h2>{title}</h2>
              <p>
                {first
                  ? first.activity.reason
                  : previous
                    ? t(
                        "Includes a decision from a different profile",
                        "Incluye una decisión de otro perfil",
                      ) +
                      " · " +
                      (previous.white ? t("White", "Blancas") : t("Black", "Negras")) +
                      (previous.name ? " · " + previous.name : "")
                    : plan.saved
                      ? t(
                          "Resume at the same position with your hints and time intact.",
                          "Retoma la misma posición con tus pistas y tu tiempo.",
                        )
                      : pick && pick.sample > 0 && pick.kind !== "review"
                        ? t(
                            `This theme occurred in ${pick.count} of ${pick.sample} games in the sample.`,
                            `Este tema apareció en ${pick.count} de ${pick.sample} partidas de la muestra.`,
                          )
                        : due.length
                          ? t(
                              "Bring back a decision from a previous session before learning a new one.",
                              "Recuerda una decisión de otra sesión antes de practicar una nueva.",
                            )
                          : t(
                              "Read the position and choose your move. Ask for a hint if you need one.",
                              "Observa la posición y elige tu jugada. Puedes pedir una pista si la necesitas.",
                            )}
              </p>
              <div className="home-meta">
                {first?.href ? (
                  t("Open activity", "Abrir actividad")
                ) : (
                  <>
                    {" "}
                    {count} {count === 1 ? t("exercise", "ejercicio") : t("exercises", "ejercicios")} ·{" "}
                    {remaining !== undefined
                      ? remaining
                        ? clock(remaining) + t(" left", " restantes")
                        : t("Time is up", "Tiempo cumplido")
                      : (plan.budget ? "" : "≈ ") + duration + " min"}
                  </>
                )}
              </div>
              {first?.game && (
                <small>
                  {first.game.white} · {first.game.black} · {first.game.result}
                </small>
              )}
              <button className="primary home-begin" onClick={begin}>
                {plan.saved
                  ? t("Continue training", "Continuar entrenamiento")
                  : complete
                    ? t("Practice a little more", "Practicar un poco más")
                    : t("Start training", "Empezar entrenamiento")}{" "}
                <ArrowRight />
              </button>
            </>
          )}
          <details className="home-options">
            <summary>
              <SlidersHorizontal />
              {t("Change training", "Cambiar entrenamiento")}
            </summary>
            {mainLesson && (
              <button onClick={begin}>
                {plan.saved
                  ? t("Continue training", "Continuar entrenamiento")
                  : t("Start training", "Empezar entrenamiento")}{" "}
                · {title}
              </button>
            )}
            {alternatives.length > 0 && (
              <div className="stack">
                <strong>{t("Other saved activities", "Otras actividades guardadas")}</strong>
                {alternatives.map((choice) => {
                  const { saved } = choice;
                  const exercise = saved.items[saved.index];
                  const seat = previousPlayer(p, saved.items, saved.index);
                  return (
                    <button key={snapshotValue(saved)} onClick={() => resume(choice)}>
                      {choice.route === "today"
                        ? t("Daily practice", "Práctica diaria")
                        : exercise.title[p.lang]}{" "}
                      · {saved.index + 1}/{saved.items.length}
                      {seat && " · " + (seat.name || t("Previous profile", "Perfil anterior"))}
                    </button>
                  );
                })}
              </div>
            )}
            {!plan.saved && (
              <fieldset aria-label={t("Active time", "Tiempo activo")}>
                {[5, 10, 15, 30].map((n) => (
                  <button
                    key={n}
                    aria-pressed={plan.budget === n * 60}
                    onClick={() => change({ sessionSeconds: n * 60, decisions: undefined })}
                  >
                    {n} min
                  </button>
                ))}
              </fieldset>
            )}
            {itinerary.length > 0 && (
              <ol>
                {itinerary.map((a) => (
                  <li key={a.activity.id}>
                    {a.href ? (
                      <a href={"#" + a.href}>{a.activity.title}</a>
                    ) : (
                      <strong>{a.activity.title}</strong>
                    )}
                    <p>{a.activity.reason}</p>
                  </li>
                ))}
              </ol>
            )}
            <a href="#practice">{t("Choose exercises and time", "Elegir ejercicios y tiempo")}</a>
            <a href="#path">{t("Follow a learning path", "Seguir una ruta")}</a>
            {rows.length > 0 && (
              <a href="#training">{t("Adjust my opening plan", "Ajustar mi plan de aperturas")}</a>
            )}
          </details>
        </div>
      </section>
      {academy && !mainLesson && (
        <a className="jump14" href={"#academy/" + encodeURIComponent(academy.lesson.id)}>
          <GraduationCap />
          {t("Continue lesson", "Continuar lección")} · {academy.lesson.title}
          <ChevronRight />
        </a>
      )}
      <LearningSignals p={p} rows={rows} compact />
      <div className="home-goal">
        <div>
          <strong>
            {complete ? t("Goal reached", "Meta alcanzada") : t("Daily goal", "Objetivo diario")}
          </strong>
          <small>
            {Math.floor(active / 60)} / {p.minutes} min
          </small>
        </div>
        <progress
          aria-label={t("Unaided recall", "Recuerdo sin ayuda")}
          max={target}
          value={Math.min(target, stats.today)}
        />
        <span>
          {stats.today} / {target} {t("positions without hints", "posiciones sin pistas")}
        </span>
      </div>
      <a className="jump14" href="#academy">
        <GraduationCap />
        <span>{t("Chess academy", "Academia de ajedrez")}</span>
        <ChevronRight />
      </a>
      <a className="jump14" href={rows.length ? "#insights" : "#games"}>
        <ChartNoAxesCombined />
        <span>
          {rows.length
            ? t("See my report", "Ver mi informe")
            : t("Personalize with my games", "Personalizar con mis partidas")}
        </span>
        <ChevronRight />
      </a>
    </div>
  );
}

export function Learn({ p }: { p: Profile }) {
  const t = tr(p.lang);
  const due = dueList(activeMemory(p), Date.now()).length;
  const main = [
    [
      "path",
      Route,
      t("Learning path", "Ruta de aprendizaje"),
      t("Study a line and put it into practice", "Estudia una línea y ponla a prueba"),
    ],
    [
      "openings",
      BookOpen,
      t("Openings", "Aperturas"),
      t("Explore the catalog and guided courses", "Explora el catálogo y los cursos guiados"),
    ],
    [
      "repertoire",
      Layers,
      t("My repertoire", "Mi repertorio"),
      t("Organize your lines and find gaps", "Organiza tus líneas y encuentra huecos"),
    ],
    [
      "practice",
      Target,
      t("Practice", "Práctica"),
      due
        ? due + t(" reviews due", " repasos pendientes")
        : t("Review and play random variations", "Repasa y juega variantes aleatorias"),
    ],
    [
      "tactics",
      Puzzle,
      t("My mistakes", "Mis errores"),
      t("Retry decisions from your games", "Repite decisiones de tus partidas"),
    ],
    [
      "academy",
      GraduationCap,
      t("Chess academy", "Academia de ajedrez"),
      t("Study by topic and pick up where you left off", "Estudia por tema y retoma tus lecciones"),
    ],
    [
      "workshop",
      GraduationCap,
      t("Decision workshop", "Taller de decisiones"),
      t("Read threats and compare plans", "Detecta amenazas y compara planes"),
    ],
  ] as const;
  const tools = [
    ["explore", Compass, t("Position explorer", "Explorador de posiciones")],
    ["prepare", Swords, t("Prepare for an opponent", "Preparar un rival")],
    ["training", CalendarClock, t("Opening plan", "Plan de aperturas")],
    ["puzzles", Trophy, t("Tactics and endgames", "Táctica y finales")],
  ] as const;
  return (
    <section className="learn14">
      <h1>{t("Learn", "Aprender")}</h1>
      <div className="learn-grid">
        {main.map(([key, Icon, title, body]) => (
          <a key={key} className="jump14" href={"#" + key}>
            <Icon />
            <span>
              {title}
              <small>{body}</small>
            </span>
            <ChevronRight />
          </a>
        ))}
      </div>
      <details>
        <summary>{t("More training tools", "Más herramientas")}</summary>
        {tools.map(([key, Icon, title]) => (
          <a key={key} className="jump14" href={"#" + key}>
            <Icon />
            <span>{title}</span>
            <ChevronRight />
          </a>
        ))}
      </details>
    </section>
  );
}
