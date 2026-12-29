import type { Concept } from "./concept.ts";
import type { Confidence, DifficultyLevel, Text } from "./contracts.ts";
import { text } from "./contracts.ts";
import type { Lesson } from "./curriculum.ts";
import type { LevelProfile } from "./level.ts";
import { type ConceptMastery, secure } from "./mastery.ts";
import type { RecurringTheme } from "./mistakes.ts";

export type Reason = { factor: string; weight: number; text: Text };
export type Priority = "high" | "medium" | "low";
export type ConceptPriority = {
  conceptId: string;
  priority: Priority;
  reasons: Reason[];
  confidence: Confidence;
  /** Prerequisites to study first. Empty when the concept can be started now. */
  missing: string[];
  /** Ordering value only. It has no unit and must not be shown as a precision. */
  order: number;
};
export type RankingInput = {
  concepts: readonly Concept[];
  mastery: ReadonlyMap<string, ConceptMastery>;
  themes: readonly RecurringTheme[];
  games: number;
  level: LevelProfile;
  now: number;
  /** Concepts with reviews that are due in the existing scheduler. */
  due?: ReadonlyMap<string, number>;
  /** Share of the sampled games that reached openings related to the concept. */
  openingFrequency?: ReadonlyMap<string, number>;
  /** Start of the games behind the findings, by game id. */
  gameDates?: ReadonlyMap<string, number>;
};
const cap = (n: number, max: number) => Math.min(max, Math.max(0, n));

/** Additive, inspectable ranking. Every point comes with the sentence that justifies it. */
export function rankConcepts(input: RankingInput): ConceptPriority[] {
  const { concepts, mastery, themes, level, now } = input;
  return concepts
    .map((c): ConceptPriority => {
      const m = mastery.get(c.id);
      const reasons: Reason[] = [];
      const why = (factor: string, weight: number, t: Text) => {
        if (weight > 0) reasons.push({ factor, weight, text: t });
      };
      const hits = themes.filter((t) => t.conceptId === c.id);
      const games = Math.max(0, ...hits.map((t) => t.games));
      let confidence: Confidence = m?.confidence ?? "none";
      if (games) {
        // Small samples are shrunk: one game out of two is not a 50 % habit.
        const share = games / (input.games + 4);
        why(
          "recurrence",
          cap(share * 40 + games * 2, 30),
          text(
            `It appeared in ${games} of ${input.games} analyzed ${input.games === 1 ? "game" : "games"}.`,
            `Apareció en ${games} de ${input.games} ${input.games === 1 ? "partida analizada" : "partidas analizadas"}.`,
          ),
        );
        const losses = hits.flatMap((t) => t.findings.flatMap((f) => (f.loss === undefined ? [] : [f.loss])));
        const mean = losses.length ? losses.reduce((a, b) => a + b, 0) / losses.length : 0;
        why(
          "severity",
          cap(mean * 40, 16),
          mean >= 0.2
            ? text(
                "Those moments cost a large part of the expected result.",
                "Esos momentos costaron buena parte del resultado esperado.",
              )
            : text("Those moments had a measurable cost.", "Esos momentos tuvieron un coste medible."),
        );
        const dates = hits.flatMap((t) => t.findings.flatMap((f) => input.gameDates?.get(f.gameId) ?? []));
        const days = dates.length ? (now - Math.max(...dates)) / 86400000 : undefined;
        if (days !== undefined)
          why(
            "recency",
            cap(8 - days / 7, 8),
            text("The latest case is recent.", "El último caso es reciente."),
          );
        confidence = games >= 3 && losses.length >= 3 ? "supported" : "tentative";
      }
      const due = input.due?.get(c.id) ?? 0;
      why(
        "review",
        cap(due * 4, 14),
        text(
          `${due} ${due === 1 ? "review is" : "reviews are"} due.`,
          `${due === 1 ? "Hay 1 repaso pendiente" : `Hay ${due} repasos pendientes`}.`,
        ),
      );
      if (m?.state === "needs-review")
        why(
          "lapse",
          12,
          text("Your last answer on this idea was wrong.", "Fallaste tu última respuesta sobre esta idea."),
        );
      if (m?.repeatedMistakes.length)
        why(
          "repeated",
          6,
          text(
            "You have missed the same exercise more than once.",
            "Has fallado el mismo ejercicio más de una vez.",
          ),
        );
      const frequency = input.openingFrequency?.get(c.id) ?? 0;
      why(
        "opening",
        cap(frequency * 10, 10),
        text(
          "It is a typical idea in the openings you play.",
          "Es una idea típica de las aperturas que juegas.",
        ),
      );
      const gap = c.difficulty - level.difficulty;
      if (!m || ["new", "exposed"].includes(m.state))
        why(
          "level",
          cap(8 - Math.abs(gap) * 4, 8),
          text(
            "It fits your current level and you have not practiced it yet.",
            "Encaja con tu nivel y aún no la has practicado.",
          ),
        );
      const missing = c.prerequisites.filter((p) => {
        const known = mastery.get(p);
        const required = concepts.find((x) => x.id === p);
        return !secure(known) && (required?.difficulty ?? 1) >= level.difficulty;
      });
      let order = reasons.reduce((n, r) => n + r.weight, 0);
      if (secure(m) && !games && !due) order *= 0.2;
      if (gap > 1) order *= 0.6;
      return {
        conceptId: c.id,
        priority: order >= 24 ? "high" : order >= 10 ? "medium" : "low",
        reasons: reasons.sort((l, r) => r.weight - l.weight),
        confidence,
        missing,
        order,
      };
    })
    .sort((l, r) => r.order - l.order || l.conceptId.localeCompare(r.conceptId));
}

export type LessonRecommendation = {
  lessonId: string;
  priority: Priority;
  reasons: Reason[];
  confidence: Confidence;
  /** Open lessons suggested before this one. The lesson itself is never locked. */
  before: string[];
};
export type LessonProgress = { completed: ReadonlySet<string> };
/** Lessons that train the most urgent concepts, replaced by an unfinished prerequisite when it is needed. */
export function recommendLessons(
  lessons: readonly Lesson[],
  ranked: readonly ConceptPriority[],
  progress: LessonProgress,
  mastery: ReadonlyMap<string, ConceptMastery>,
  level: LevelProfile,
  count = 3,
): LessonRecommendation[] {
  const byId = new Map(lessons.map((l) => [l.id, l]));
  const chosen = new Map<string, LessonRecommendation>();
  const root = (l: Lesson, seen = new Set<string>()): Lesson => {
    for (const id of l.prerequisites) {
      const p = byId.get(id);
      if (!p || seen.has(id) || progress.completed.has(id)) continue;
      // An experienced player is not sent back to material well below the band.
      if (p.difficulty < level.difficulty - 1 || p.concepts.every((c) => secure(mastery.get(c)))) continue;
      seen.add(id);
      return root(p, seen);
    }
    return l;
  };
  for (const r of ranked) {
    if (chosen.size >= count) break;
    const options = lessons
      .filter((l) => l.concepts.includes(r.conceptId as Lesson["concepts"][number]))
      .filter(
        (l) =>
          !progress.completed.has(l.id) ||
          r.reasons.some((x) => ["lapse", "review", "recurrence"].includes(x.factor)),
      )
      .sort(
        (a, b) =>
          a.concepts.indexOf(r.conceptId as Lesson["concepts"][number]) -
            b.concepts.indexOf(r.conceptId as Lesson["concepts"][number]) ||
          Math.abs(a.difficulty - level.difficulty) - Math.abs(b.difficulty - level.difficulty) ||
          a.id.localeCompare(b.id),
      );
    const wanted = options[0];
    if (!wanted) continue;
    const first = root(wanted);
    if (chosen.has(first.id)) continue;
    chosen.set(first.id, {
      lessonId: first.id,
      priority: r.priority,
      confidence: r.confidence,
      reasons:
        first === wanted
          ? r.reasons
          : [
              {
                factor: "prerequisite",
                weight: 0,
                text: text(`It prepares “${wanted.title.en}”.`, `Prepara «${wanted.title.es}».`),
              },
              ...r.reasons,
            ],
      before: wanted.prerequisites.filter((p) => !progress.completed.has(p) && p !== first.id),
    });
  }
  return [...chosen.values()];
}
/** Next difficulty after a run of answers. Moves one step at a time and only with enough evidence. */
export function nextDifficulty(
  current: DifficultyLevel,
  recent: readonly { correct: boolean; hintLevel: number }[],
): DifficultyLevel {
  const last = recent.slice(-5);
  if (last.length < 3) return current;
  const good = last.filter((r) => r.correct && r.hintLevel === 0).length;
  if (last.length >= 4 && good === last.length) return Math.min(5, current + 1) as DifficultyLevel;
  if (good * 2 < last.length) return Math.max(1, current - 1) as DifficultyLevel;
  return current;
}
