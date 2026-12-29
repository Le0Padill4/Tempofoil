import { subjects } from "../domain/subjects/catalog";
import { activeFor } from "../domain/game";
import { recurringErrorKey, supportedError, uniqueReports } from "../domain/evidence";
import { fromError, type Report } from "../domain/learning";
import type { Exercise, Color } from "../domain/courses";
import type { Activity, LearningContext, LearningFacts } from "./integrations/learning-engine";
import type { Profile } from "./profile";
import { activeMemory } from "./learner";

type Opportunity = NonNullable<LearningFacts["opportunities"]>[number];
type Destination = { title: string } & (
  | { lesson: string }
  | { opening: string; side: Color }
  | { exercise: Exercise }
);
const order = ["resume", "due", "repeat", "game", "new"] as const;
export function recommendNextLesson({ facts, lang, elo }: LearningContext): Activity {
  const t = (es: string, en: string) => (lang === "es" ? es : en);
  const best = facts?.opportunities
    ?.slice()
    .sort((a, b) => order.indexOf(a.kind) - order.indexOf(b.kind) || b.weight - a.weight)[0];
  if (best) {
    const kind: Record<Opportunity["kind"], Activity["kind"]> = {
      resume: "opening",
      due: "review",
      repeat: "mistake",
      game: "game",
      new: "opening",
    };
    const reasons = {
      resume: t("Sigue en la posición donde te quedaste.", "Resume exactly where you left off."),
      due: t(
        "Ya es hora de repasar esta decisión sin ayuda.",
        "This decision is due for independent review.",
      ),
      repeat: t(
        "Has fallado varias veces en esta apertura. Repite una decisión difícil.",
        "You’ve struggled repeatedly in this opening. Try a difficult decision again.",
      ),
      game: t(
        "Practica una decisión que te costó ventaja en una partida terminada.",
        "Retry a costly decision from a completed game.",
      ),
      new: t("Estudia una apertura de tu selección.", "Study an opening you selected."),
    };
    return {
      id: best.id,
      title: t("Tu próxima actividad", "Your next activity"),
      kind: kind[best.kind],
      reason: reasons[best.kind],
    };
  }
  const done = new Set(facts?.completedSubjects);
  const level = elo === undefined ? 1 : Math.min(5, Math.max(1, Math.floor(elo / 400)));
  const subject =
    subjects
      .filter((s) => !done.has(s.id) && (!s.prerequisite || done.has(s.prerequisite)))
      .sort((a, b) => Math.abs(a.level - level) - Math.abs(b.level - level))[0] ?? subjects[0];
  return {
    id: "topic",
    kind: "strategy",
    lessonId: subject.id,
    title: subject.title[lang],
    reason: subject.aim[lang],
  };
}

// A recommendation can only point into this request's local set. Keep solutions,
// personal names, raw games, URLs and FSRS keys out of the learning port.
export function lessonOptions(p: Profile, rows: Report[], now: number, lessons: ReadonlySet<string>) {
  const targets = new Map<string, Destination>();
  const opportunities: Opportunity[] = [];
  const add = (kind: Opportunity["kind"], weight: number, target: Destination) => {
    const id = "next-" + opportunities.length;
    opportunities.push({ id, kind, weight });
    targets.set(id, target);
  };
  const previous = p.academy?.sessions.find((s) => !s.done && (s.personal || lessons.has(s.id)));
  if (previous) add("resume", previous.at, { lesson: previous.id, title: previous.title });
  const course = [p.deepStudy, ...(p.pausedCourses ?? [])].find((c) => c && !c.done);
  if (course)
    add("resume", course.at, {
      opening: course.id,
      side: course.color,
      title:
        p.lang === "es"
          ? "Tu apertura · Jugada " + (Math.floor(course.ply / 2) + 1)
          : "Your opening · Move " + (Math.floor(course.ply / 2) + 1),
    });
  const memory = activeMemory(p);
  const demos = new Set(p.games.filter((g) => g.provider === "demo").map((g) => g.id));
  const due = Object.values(memory)
    .filter((m) => m.card.reps && +m.card.dueAt <= now && !demos.has(m.exercise.source ?? ""))
    .sort((a, b) => +a.card.dueAt - +b.card.dueAt)[0];
  if (due)
    add("due", -Number(due.card.dueAt), {
      exercise: due.exercise,
      title: p.lang === "es" ? "Repaso pendiente" : "Due review",
    });
  const failures = new Map<string, { count: number; exercise: Exercise }>();
  const resolved = new Set<string>();
  for (let i = p.study.history.length - 1; i >= 0; i--) {
    const event = p.study.history[i];
    const q = memory[event.key]?.exercise;
    if (event.at > now || !q?.line || q.kind !== "opening" || resolved.has(event.key)) continue;
    if (event.correct) {
      if (!event.assisted) resolved.add(event.key);
      continue;
    }
    const key = q.line.replace(/^(eco|deep)-/, "") + "-" + q.fen.split(" ")[1];
    const old = failures.get(key);
    failures.set(key, { count: (old?.count ?? 0) + 1, exercise: old?.exercise ?? q });
  }
  const repeat = [...failures.values()].sort((a, b) => b.count - a.count)[0];
  if (repeat?.count >= 2)
    add("repeat", repeat.count, {
      exercise: repeat.exercise,
      title: p.lang === "es" ? "Errores de apertura" : "Opening mistakes",
    });
  const errors = uniqueReports(rows)
    .filter((row) => activeFor(row.game, p.sync))
    .flatMap((row) =>
      row.errors
        .filter((m) => supportedError(row, m))
        .map((m) => ({ game: row.game, m, key: recurringErrorKey(m) })),
    );
  const seen = new Map<string, number>();
  for (const { key } of errors) seen.set(key, (seen.get(key) ?? 0) + 1);
  errors.sort(
    (a, b) =>
      (seen.get(b.key) ?? 0) - (seen.get(a.key) ?? 0) || b.m.loss - a.m.loss || b.game.date - a.game.date,
  );
  for (const { game, m } of errors) {
    const exercise = fromError(game, m);
    if (!exercise) continue;
    add("game", m.loss, { exercise, title: p.lang === "es" ? "Decisión de partida" : "Game decision" });
    break;
  }
  const started = new Set([p.deepStudy, ...(p.pausedCourses ?? [])].map((c) => c?.id));
  const planned = p.trainingPlan?.ids.findIndex((id) => !started.has(id)) ?? -1;
  const opening = planned >= 0 ? p.trainingPlan?.ids[planned] : p.favorites?.find((id) => !started.has(id));
  const color = planned >= 0 ? (p.trainingPlan?.sides?.[planned] ?? p.trainingPlan?.color) : undefined;
  if (opening && /^[a-z0-9-]{1,32}$/.test(opening))
    add("new", 0, {
      opening,
      side: color === "w" || color === "b" ? color : (p.pathSettings?.side ?? "w"),
      title: p.lang === "es" ? "Una apertura de tu lista" : "An opening on your list",
    });
  const completedSubjects = p.academy?.sessions.filter((s) => s.done).map((s) => s.id);
  return { targets, facts: { opportunities, completedSubjects } };
}
