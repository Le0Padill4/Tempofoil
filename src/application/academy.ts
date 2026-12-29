import { responses } from "./integrations/learning-engine/validation";
import { z } from "zod";
const id = z.string().regex(/^[a-zA-Z0-9_:./-]{1,150}$/);
const instant = z.int().nonnegative().max(8640000000000000);
const lesson = z.object({
  id,
  version: id,
  title: z.string().max(1200),
  at: instant,
  concepts: z.array(id).max(256),
  index: z.int().min(0).max(65535),
  moves: z.array(z.string().max(12)).max(1024),
  hints: z.int().nonnegative(),
  assessed: z.array(z.int().min(0).max(1024)).max(1024).optional(),
  attempts: z
    .array(z.object({ answer: z.string().max(1200), hints: z.int().nonnegative(), at: instant }))
    .max(1024),
  completed: z.array(id).max(65536),
  mastery: z.number().min(0).max(100).optional(),
  dueAt: instant.optional(),
  personal: responses.generatePersonalExercise.optional(),
  done: z.boolean().optional(),
  solved: z.boolean().optional(),
  saved: z.array(id).max(1024).optional(),
  draft: z.string().max(8192).optional(),
  feedback: z.string().max(2400).optional(),
  totalAttempts: z.int().nonnegative().optional(),
  totalHints: z.int().nonnegative().optional(),
  local: z
    .object({
      step: z.int().min(0).max(256),
      result: z.enum(["solved", "shown"]).optional(),
      mistake: z.string().max(1200).optional(),
    })
    .optional(),
});
export const academySchema = z.object({
  saved: z.array(id).max(10000),
  sessions: z.array(lesson).max(10000),
  filter: z.string().max(80).optional(),
  difficulty: z.int().min(0).max(5).optional(),
  active: id.optional(),
});
export type LessonState = z.infer<typeof lesson>;
export type AcademyState = z.infer<typeof academySchema>;
export const emptyAcademy: AcademyState = { saved: [], sessions: [] };
export function newLesson(
  meta: Pick<LessonState, "id" | "title" | "concepts" | "version">,
  now: number,
): LessonState {
  const { id, title, concepts, version } = meta;
  return {
    id,
    title,
    concepts,
    version,
    at: now,
    index: 0,
    moves: [],
    hints: 0,
    attempts: [],
    completed: [],
  };
}
export function storeLesson(data: AcademyState, next: LessonState, now: number): AcademyState {
  const same = (s: LessonState) => s.id === next.id && s.version === next.version;
  const prev = data.sessions.find(same);
  const sameIndex = prev?.index === next.index;
  const totalAttempts =
    (prev?.totalAttempts ?? 0) + Math.max(0, next.attempts.length - (sameIndex ? prev.attempts.length : 0));
  const totalHints = (prev?.totalHints ?? 0) + Math.max(0, next.hints - (sameIndex ? prev.hints : 0));
  const state = lesson.parse({
    ...next,
    at: now,
    totalHints,
    totalAttempts,
    completed: [...new Set([...(prev?.completed ?? []), ...next.completed])],
  });
  return {
    ...data,
    active: state.done ? undefined : state.id,
    sessions: [state, ...data.sessions.filter((s) => !same(s))],
  };
}
export function mergeAcademy(preferred?: AcademyState, extra?: AcademyState): AcademyState | undefined {
  if (!preferred || !extra) return preferred ?? extra;
  const seen = new Map<string, LessonState>();
  for (const s of [...preferred.sessions, ...extra.sessions].sort((a, b) => b.at - a.at)) {
    const key = JSON.stringify([s.id, s.version]);
    const latest = seen.get(key);
    if (!latest) {
      seen.set(key, s);
      continue;
    }
    seen.set(key, {
      ...latest,
      completed: [...new Set([...latest.completed, ...s.completed])],
      saved: [...new Set([...(latest.saved ?? []), ...(s.saved ?? [])])],
      totalAttempts: Math.max(latest.totalAttempts ?? 0, s.totalAttempts ?? 0),
      totalHints: Math.max(latest.totalHints ?? 0, s.totalHints ?? 0),
    });
  }
  return {
    ...preferred,
    sessions: [...seen.values()],
    saved: [...new Set([...preferred.saved, ...extra.saved])],
  };
}
