import type { Concept } from "./concept.ts";
import { type Text, text, unique } from "./contracts.ts";
import type { Lesson } from "./curriculum.ts";
import { creditedXp, type LearningEvent, type MasteryState, masteryIndex, masteryStates } from "./mastery.ts";
import type { RecurringTheme } from "./mistakes.ts";
import type { ConceptPriority, LessonRecommendation } from "./recommend.ts";

export type PlanBlock = {
  type: "review" | "lesson" | "practice" | "transfer" | "play";
  minutes: number;
  /** Exercise, lesson or concept ids, depending on the type. */
  refs: string[];
  text: Text;
};
export type PlanDay = { day: number; minutes: number; blocks: PlanBlock[] };
export type TrainingPlan = { days: PlanDay[]; focus: string[]; note: Text };
export type PlanInput = {
  days: number;
  minutesPerDay: number;
  ranked: readonly ConceptPriority[];
  lessons: readonly LessonRecommendation[];
  catalog: readonly Lesson[];
  concepts: readonly Concept[];
  /** Pending reviews by day offset. Zero is today and anything overdue. */
  due: readonly { id: string; day: number }[];
};
/**
 * Reviews come first, then at most one new lesson per day. A lesson returns as
 * mixed practice the next day and as transfer three days later.
 */
export function buildTrainingPlan(input: PlanInput): TrainingPlan {
  const days = Math.min(28, Math.max(1, Math.trunc(input.days)));
  const minutes = Math.min(180, Math.max(5, Math.trunc(input.minutesPerDay)));
  const byId = new Map(input.catalog.map((l) => [l.id, l]));
  const queue = input.lessons.map((l) => byId.get(l.lessonId)).filter((l): l is Lesson => !!l);
  const focus = input.ranked.slice(0, 3).map((r) => r.conceptId);
  const name = (id: string) => input.concepts.find((c) => c.id === id)?.name ?? text(id, id);
  const later = new Map<number, PlanBlock[]>();
  const schedule = (day: number, b: PlanBlock) => later.set(day, [...(later.get(day) ?? []), b]);
  let backlog: string[] = [];
  const out: PlanDay[] = [];
  for (let day = 0; day < days; day++) {
    let left = minutes;
    const blocks: PlanBlock[] = [];
    const push = (b: PlanBlock) => {
      const m = Math.min(left, b.minutes);
      if (m < 3) return;
      blocks.push({ ...b, minutes: m });
      left -= m;
    };
    const arriving = input.due.filter((d) => (day ? d.day === day : d.day <= 0));
    backlog = unique([...backlog, ...arriving.map((d) => d.id)]);
    if (backlog.length) {
      // About a minute per card and never more than half of the session, except in very short ones.
      const refs = backlog.slice(0, Math.max(3, Math.floor(minutes / 2)));
      const n = refs.length;
      push({
        type: "review",
        minutes: Math.max(3, n),
        refs,
        text: text(
          `Review ${n} pending ${n === 1 ? "position" : "positions"}.`,
          `Repasa ${n} ${n === 1 ? "posición pendiente" : "posiciones pendientes"}.`,
        ),
      });
      backlog = backlog.slice(n);
    }
    for (const b of later.get(day) ?? []) push(b);
    const next = queue[0];
    if (next && left >= Math.min(next.minutes, 8)) {
      queue.shift();
      push({
        type: "lesson",
        minutes: next.minutes,
        refs: [next.id],
        text: text(`Lesson: ${next.title.en}.`, `Lección: ${next.title.es}.`),
      });
      schedule(day + 1, {
        type: "practice",
        minutes: 6,
        refs: [...next.concepts],
        text: text(
          `Mixed exercises that include “${next.title.en}”.`,
          `Ejercicios mezclados que incluyen «${next.title.es}».`,
        ),
      });
      schedule(day + 4, {
        type: "transfer",
        minutes: 5,
        refs: [...next.concepts],
        text: text(
          "The same idea in a new position, without hints.",
          "La misma idea en una posición nueva y sin pistas.",
        ),
      });
    } else if (focus.length && left >= 5) {
      const id = focus[day % focus.length];
      push({
        type: "practice",
        minutes: 10,
        refs: [id],
        text: text(`Practice: ${name(id).en}.`, `Práctica: ${name(id).es}.`),
      });
    }
    if (left >= 10)
      push({
        type: "play",
        minutes: left,
        refs: [],
        text: text(
          "Play one unhurried game, then review it.",
          "Juega una partida sin prisa y luego revísala.",
        ),
      });
    out.push({ day, minutes: minutes - left, blocks });
  }
  return {
    days: out,
    focus,
    note: text(
      "The plan is a suggestion. Every lesson stays open and you can change the order.",
      "El plan es una sugerencia. Todas las lecciones siguen abiertas y puedes cambiar el orden.",
    ),
  };
}

export type WeeklyReport = {
  from: number;
  to: number;
  activity: { days: number; answers: number; cleanFirstTries: number; assisted: number; xp: number };
  previous: { answers: number; cleanFirstTries: number };
  advanced: { conceptId: string; from: MasteryState; to: MasteryState }[];
  needsReview: string[];
  themes: { conceptId: string; games: number; sample: "small" | "recurring" }[];
  next: LessonRecommendation[];
  summary: Text[];
};
const week = 7 * 86400000;
/** Compares recorded facts only. It gives no rating estimate and claims no cause. */
export function weeklyReport(
  events: readonly LearningEvent[],
  now: number,
  themes: readonly RecurringTheme[] = [],
  next: readonly LessonRecommendation[] = [],
  concepts: readonly Concept[] = [],
  utcOffsetMinutes = 0,
): WeeklyReport {
  const from = now - week;
  const between = (a: number, b: number) =>
    events.filter((e) => e.at > a && e.at <= b && e.context !== "view");
  const list = between(from, now);
  const before = between(from - week, from);
  const clean = (l: LearningEvent[]) => l.filter((e) => e.correct && e.attempt === 1 && !e.hintLevel).length;
  const then = masteryIndex(events, from);
  const today = [...masteryIndex(events, now).values()];
  const rank = (s: MasteryState) => masteryStates.indexOf(s);
  const advanced = today
    .map((m) => ({
      conceptId: m.conceptId,
      from: then.get(m.conceptId)?.peak ?? ("new" as const),
      to: m.peak,
    }))
    .filter((m) => rank(m.to) > rank(m.from) && rank(m.to) >= rank("demonstrated"));
  const needsReview = today.filter((m) => m.state === "needs-review").map((m) => m.conceptId);
  const name = (id: string) => concepts.find((c) => c.id === id)?.name ?? text(id, id);
  const summary: Text[] = [];
  const n = list.length;
  const good = clean(list);
  summary.push(
    n
      ? text(
          `You gave ${n} ${n === 1 ? "answer" : "answers"}. Right on the first try and without help: ${good}.`,
          `Diste ${n} ${n === 1 ? "respuesta" : "respuestas"}. Correctas al primer intento y sin ayuda: ${good}.`,
        )
      : text("There is no recorded practice this week.", "Esta semana no hay práctica registrada."),
  );
  if (advanced[0]) {
    const c = name(advanced[0].conceptId);
    summary.push(text(`A concept that moved forward: ${c.en}.`, `Un concepto que avanzó: ${c.es}.`));
  }
  if (needsReview[0]) {
    const c = name(needsReview[0]);
    summary.push(text(`Go back to: ${c.en}.`, `Conviene volver a: ${c.es}.`));
  }
  const top = themes[0];
  if (top) {
    const c = name(top.conceptId);
    summary.push(
      top.sample === "recurring"
        ? text(
            `Seen in ${top.games} of your analyzed games: ${c.en}.`,
            `Visto en ${top.games} de tus partidas analizadas: ${c.es}.`,
          )
        : text(`A clue from very few games: ${c.en}.`, `Una pista de muy pocas partidas: ${c.es}.`),
    );
  }
  return {
    from,
    to: now,
    activity: {
      days: unique(list.map((e) => Math.floor((e.at + utcOffsetMinutes * 60000) / 86400000))).length,
      answers: n,
      cleanFirstTries: good,
      assisted: list.filter((e) => e.hintLevel > 0).length,
      xp: list.reduce((sum, e) => sum + creditedXp(e, events), 0),
    },
    previous: { answers: before.length, cleanFirstTries: clean(before) },
    advanced,
    needsReview,
    themes: themes.map((t) => ({ conceptId: t.conceptId, games: t.games, sample: t.sample })),
    next: [...next],
    summary,
  };
}
