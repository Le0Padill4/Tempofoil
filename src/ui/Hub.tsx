import { activeMemory } from "../application/learner";
import { clock, estimateSeconds } from "../application/duration";
import { SessionControls } from "./SessionControls";
import { missedOpenings } from "../application/openingReview";
import { PersonalLab, Retention } from "./PersonalLab";
import { Diagram } from "./Board";
import "./hub.css";
import { extras } from "../domain/extras";
import { DEFAULT_POSITION } from "chess.js";
import {
  BookOpen,
  BrainCircuit,
  CalendarClock,
  ChevronRight,
  Clock3,
  Shuffle,
  Flag,
  Compass,
  GraduationCap,
  Medal,
  Route,
  Swords,
  Target,
  Trophy,
} from "lucide-react";
import type { Profile } from "../application/profile";
import { book, exerciseKey, puzzles, type Exercise } from "../domain/courses";
import { type Recommendation, day, distinct, dueList, progress } from "../domain/learning";
import { type Session, tr } from "./Practice";
type HubProps = {
  change: (x: Partial<Profile>) => void;
  p: Profile;
  ranked: Recommendation[];
  go: (url: string) => void;
  start: (items: Exercise[], mode: Session["mode"]) => void;
  spar: (fen: string) => void;
};
export function Hub({ p, change, ranked, go, start, spar }: HubProps) {
  const t = tr(p.lang);
  const now = Date.now();
  const due = dueList(activeMemory(p), now);
  const missed = missedOpenings(p.study);
  const pool = [...puzzles, ...extras];
  const challenge = pool[day(now) % pool.length];
  const mistakes = distinct([...ranked.filter((r) => r.loss > 0).map((r) => r.exercise), ...p.saved]);
  return (
    <div className="stack hub">
      <div className="row spread">
        <h1>{t("Practice", "Práctica")}</h1>
        <button onClick={() => go("progress")}>
          <Trophy />
          {t("Progress", "Progreso")}
        </button>
      </div>
      <div className="columns">
        <section className="stack hub-queue">
          <h2>
            <CalendarClock />
            {t("Review queue", "Repasos pendientes")} · {due.length}
          </h2>
          {ranked[0]?.loss > 0 && (
            <div className="practice-focus">
              <span>
                {t("From your games", "De tus partidas")} · {t("Depth", "Profundidad")} {ranked[0].depth} · ~
                {clock(estimateSeconds(p))}
              </span>
              <button className="primary" onClick={() => start([ranked[0].exercise], "recall")}>
                {t("Retry a critical decision", "Reintentar una decisión crítica")}
              </button>
            </div>
          )}
          {missed.length > 0 && (
            <button onClick={() => start(missed, "mixed")}>
              <BrainCircuit />
              {t("Review opening mistakes", "Repasar errores de apertura")} · {missed.length}
              <ChevronRight />
            </button>
          )}
          {due.length > 0 ? (
            <button className="primary" onClick={() => start(due, "mixed")}>
              {t("Review due positions", "Repasar pendientes")} <ChevronRight />
            </button>
          ) : missed.length ? null : (
            <p>
              {t(
                "All caught up. Missed moves return for review.",
                "Estás al día. Volverás a repasar las jugadas que falles.",
              )}
            </p>
          )}
          <small>
            {t(
              "Practice without hints for recall. Add time pressure for a harder challenge.",
              "Practica sin pistas para recordar. Añade presión de tiempo para aumentar la dificultad.",
            )}
          </small>
          <SessionControls p={p} change={change} />
          <button
            onClick={() =>
              start(
                distinct([...due, ...ranked.map((r) => r.exercise), ...pool, ...book]).slice(
                  0,
                  p.decisions ?? 5,
                ),
                "mixed",
              )
            }
          >
            <BrainCircuit />
            {t("Mixed review", "Repaso mixto")}
          </button>
          <button
            onClick={() => start(distinct([...book.slice(2), ...pool]).slice(0, p.decisions ?? 5), "timed")}
          >
            <Clock3 />
            {t("30-second drills", "Ejercicios de 30 segundos")}
          </button>
          <button onClick={() => go("openings/shuffle")}>
            <Shuffle />
            {t("Random variations", "Variantes al azar")}
            <ChevronRight />
          </button>
          <button onClick={() => go("openings/white")}>
            <BookOpen />
            {t("Learn as White", "Aprende con blancas")}
            <ChevronRight />
          </button>
          <button onClick={() => go("openings/black")}>
            <BookOpen />
            {t("Learn as Black", "Aprende con negras")}
            <ChevronRight />
          </button>
          <button onClick={() => go("plans")}>
            <Compass />
            {t("Choose the plan", "Elige el plan")}
          </button>
          <button onClick={() => go("repertoire")}>
            <Route />
            {t("My repertoire", "Mi repertorio")}
          </button>
        </section>
        <section className="panel stack">
          <button onClick={() => go("path")}>
            <Route />
            {t("Learning path", "Ruta de aprendizaje")}
            <ChevronRight />
          </button>
          <button onClick={() => go("tactics")}>
            <Target />
            {t("Personal puzzles", "Problemas personales")}
            <ChevronRight />
          </button>
          <button onClick={() => go("prepare")}>
            <Swords />
            {t("Prepare for an opponent", "Preparar un rival")}
            <ChevronRight />
          </button>
          <button onClick={() => go("explore")}>
            <Compass />
            {t("Position explorer", "Explorador de posiciones")}
            <ChevronRight />
          </button>
          <button onClick={() => go("workshop")}>
            <GraduationCap />
            {t("Decision workshop", "Taller de decisiones")}
            <ChevronRight />
          </button>

          <h2>
            <Target />
            {t("Daily challenge", "Reto diario")}
          </h2>
          <div className="challenge">
            <Diagram fen={challenge.fen} color={challenge.fen.split(" ")[1] === "b" ? "b" : "w"} />
            <div>
              <strong>{challenge.title[p.lang]}</strong>
              <p>{challenge.detail[p.lang]}</p>
            </div>
          </div>
          <button onClick={() => start([challenge], "recall")} className="primary">
            {t("Solve challenge", "Resolver reto")} <ChevronRight />
          </button>
          <button onClick={() => go("puzzles")}>
            <Flag />
            {t("Tactics & endgames", "Táctica y finales")}
          </button>
          <button onClick={() => spar(DEFAULT_POSITION)}>
            <Swords />
            {t("Play the computer", "Jugar contra el motor")}
          </button>
          <button onClick={() => go("openings")}>
            <BookOpen />
            {t("Study openings", "Estudiar aperturas")}
          </button>
        </section>
      </div>
      <section className="stack hub-source">
        <h2>
          <GraduationCap />
          {t("From your games", "De tus partidas")}
        </h2>
        {mistakes.length ? (
          <button className="primary" onClick={() => start(mistakes, "recall")}>
            {t("Train game positions", "Entrenar posiciones")} · {mistakes.length}
          </button>
        ) : (
          <p>
            {t(
              "Analyze a completed game to turn a missed opportunity into a drill.",
              "Analiza una partida terminada para convertir una oportunidad perdida en un ejercicio.",
            )}
          </p>
        )}
        {p.saved.length > 0 && (
          <details open>
            <summary>
              {t("Saved for practice", "Guardadas para practicar")} · {p.saved.length}
            </summary>
            <div className="saved-exercises">
              {p.saved.map((q, index) => (
                <button key={exerciseKey(q)} onClick={() => start([q], "recall")}>
                  {index < 8 && <Diagram fen={q.fen} color={q.fen.split(" ")[1] === "b" ? "b" : "w"} />}
                  <span>
                    {q.title[p.lang]}
                    <small>{q.detail[p.lang]}</small>
                  </span>
                  <ChevronRight />
                </button>
              ))}
            </div>
          </details>
        )}
        {ranked.slice(0, 8).map((r) => (
          <button
            className="spread"
            key={exerciseKey(r.exercise)}
            onClick={() => start([r.exercise], "recall")}
          >
            <span>
              {r.exercise.title[p.lang]} · {r.exercise.detail[p.lang]}
            </span>
            <small>
              {r.count}× ·{" "}
              {r.loss
                ? t("loss", "pérdida") + " " + r.loss + " · d" + r.depth
                : t("Book choice", "Elección de repertorio")}
            </small>
          </button>
        ))}
        <button onClick={() => go("games")}>{t("Review games", "Revisar partidas")}</button>
      </section>
    </div>
  );
}
export function PuzzleHub({ p, start, ranked }: HubProps) {
  const t = tr(p.lang);
  const personal = distinct([...p.saved, ...ranked.filter((r) => r.loss > 0).map((r) => r.exercise)]);
  return (
    <div className="stack lab">
      <h1>{t("Position lab", "Laboratorio de posiciones")}</h1>
      <PersonalLab p={p} start={start} />
      {(["tactic", "ending", "game"] as const).map((kind, i) => {
        const items = kind === "game" ? personal : [...puzzles, ...extras].filter((q) => q.kind === kind);
        return (
          <section className="stack" key={kind}>
            <h2>
              {
                [
                  t("Tactics", "Táctica"),
                  t("Fundamental endings", "Finales básicos"),
                  t("From your games", "De tus partidas"),
                ][i]
              }
            </h2>
            {items.length > 0 ? (
              <div className="saved-exercises">
                {items.map((q, j) => (
                  <button key={exerciseKey(q)} onClick={() => start([q], "recall")}>
                    {j < 12 && <Diagram fen={q.fen} color={q.fen.split(" ")[1] === "b" ? "b" : "w"} />}
                    <span>{kind === "game" ? q.detail[p.lang] : q.title[p.lang]}</span> <ChevronRight />
                  </button>
                ))}
              </div>
            ) : (
              <p>
                {t(
                  "Use a game review to create exercises.",
                  "Crea ejercicios desde el análisis de una partida.",
                )}
              </p>
            )}
          </section>
        );
      })}
    </div>
  );
}
export function Progress({ p, start, go }: HubProps) {
  const now = Date.now();
  const t = tr(p.lang);
  const cards = Object.values(p.study.memory).sort((a, b) => +a.card.dueAt - +b.card.dueAt);
  const stats = progress(p.study.history, now);
  const mastered = cards.filter((c) => c.card.scheduledDays >= 14).length;
  const due = dueList(activeMemory(p), now);
  const daily = p.study.history.filter((a) => day(a.at) === day(now));
  const active = daily.reduce((n, a) => n + (a.activeSeconds ?? 0), 0);
  const reliable = p.study.history.filter((a) => a.due);
  const week = Array.from({ length: 7 }, (_, i) => day(now) - 6 + i);
  const recalled = new Map(week.map((d) => [d, new Set<string>()]));
  for (const entry of p.study.history) {
    if (entry.correct && !entry.assisted) recalled.get(day(entry.at))?.add(entry.key);
  }
  return (
    <div className="stack">
      <div className="row spread">
        <h1>{t("Progress", "Progreso")}</h1>
        <button className="primary" onClick={() => go("today")}>
          {t("Today", "Hoy")} <ChevronRight />
        </button>
      </div>
      <div className="progress-links">
        <a href="#path">{t("Mastery", "Dominio")}</a>
        <a href="#trends">{t("Trends", "Tendencias")}</a>
        <a href="#transfer">{t("In my games", "En mis partidas")}</a>
        {import.meta.env.VITE_DEVICE_DEMO !== "1" && <a href="#social">{t("Community", "Comunidad")}</a>}
      </div>
      <div className="columns">
        <section className="panel stack">
          <h2>
            <Target />
            {t("Daily recall", "Recuerdo diario")}
          </h2>
          <strong>
            {clock(active)} / {p.minutes} min · {stats.today} {t("unaided positions", "posiciones sin ayuda")}
          </strong>
          <progress
            aria-label={t("Daily active time", "Tiempo activo diario")}
            value={Math.min(active, p.minutes * 60)}
            max={p.minutes * 60}
          />
          <section
            className="week"
            aria-label={t(
              "Daily unaided recalls over the last week",
              "Aciertos diarios sin ayuda en la última semana",
            )}
          >
            {week.map((d) => {
              const count = recalled.get(d)?.size ?? 0;
              return (
                <div key={d}>
                  <b>{count}</b>
                  <i
                    style={{
                      height: Math.max(
                        3,
                        Math.min(
                          48,
                          (48 * count) / Math.max(1, ...[...recalled.values()].map((s) => s.size)),
                        ),
                      ),
                    }}
                  />
                  <small>
                    {new Date(d * 86400000).toLocaleDateString(p.lang, { weekday: "short", timeZone: "UTC" })}
                  </small>
                </div>
              );
            })}
          </section>
          <p>
            {daily.length} {daily.length === 1 ? t("attempt", "intento") : t("attempts", "intentos")} ·{" "}
            {p.pathSettings?.gamification !== false && (
              <>
                {stats.xp} XP · {stats.streak}{" "}
                {t("day streak", stats.streak === 1 ? "día de racha" : "días de racha")}
              </>
            )}
          </p>
          {p.pathSettings?.gamification !== false && (
            <small>
              {t(
                "10 XP for an unaided first or due recall. Budget about one minute per position.",
                "10 XP por recordar sin ayuda una posición nueva o pendiente. Calcula un minuto por posición.",
              )}
            </small>
          )}
        </section>
        <section className="panel stack" hidden={p.pathSettings?.gamification === false}>
          <h2>
            <Medal />
            {t("Milestones", "Hitos")}
          </h2>
          {[
            [1, t("First recall", "Primer acierto")],
            [10, t("Ten positions", "Diez posiciones")],
            [50, t("Fifty positions", "Cincuenta posiciones")],
          ].map(([n, name]) => (
            <div className="row spread" key={name}>
              <b>{name}</b>
              {stats.solved >= Number(n) ? <Trophy /> : stats.solved + " / " + n}
            </div>
          ))}
          <p>
            {mastered}{" "}
            {mastered === 1
              ? t("stable position (interval ≥14 days)", "posición estable (intervalo ≥14 días)")
              : t("stable positions (interval ≥14 days)", "posiciones estables (intervalo ≥14 días)")}
          </p>
        </section>
      </div>
      <section className="panel stack">
        <h2>
          <CalendarClock /> {t("Spaced review", "Repaso espaciado")} · {due.length}{" "}
          {t("due", due.length === 1 ? "pendiente" : "pendientes")}
        </h2>
        <p>
          {reliable.filter((a) => a.correct && !a.assisted).length} / {reliable.length}{" "}
          {reliable.length === 1
            ? t("new or due attempt solved unaided", "intento nuevo o pendiente resuelto sin ayuda")
            : t("new or due attempts solved unaided", "intentos nuevos o pendientes resueltos sin ayuda")}
        </p>
        {due.length > 0 && (
          <button className="primary" onClick={() => start(due, "mixed")}>
            {t("Review due positions", "Repasar pendientes")}
          </button>
        )}
        {cards.map(({ exercise: q, card }) => (
          <details key={card.cardId}>
            <summary>
              {q.title[p.lang]} · {q.detail[p.lang]} · {card.dueAt.toLocaleString(p.lang)}
            </summary>
            <p>
              {t("Difficulty", "Dificultad")} {card.difficulty.toFixed(1)} · {t("Lapses", "Olvidos")}{" "}
              {card.lapses} · {t("Reviews", "Repasos")} {card.reps}
            </p>
            <button onClick={() => start([q], "recall")}>{t("Practice again", "Practicar de nuevo")}</button>
          </details>
        ))}
      </section>
      <Retention p={p} />
    </div>
  );
}
