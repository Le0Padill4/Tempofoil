import { useMemo } from "react";
import { bindItinerary, offeredChoices } from "../../application/training-itinerary";
import { learningFacts } from "../../application/integrations/learning-engine/facts";
import type { Profile } from "../../application/profile";
import type { Exercise } from "../../domain/courses";
import type { Report } from "../../domain/learning";
import { useLearning } from "./contract";

export function useItinerary(p: Profile, rows: Report[], pool: Exercise[], resume: boolean) {
  const lessons = useLearning("generateLesson").available;
  const available = useLearning("generateTrainingPlan").available;
  const minutes =
    p.sessionSeconds === 1800 ? 30 : p.sessionSeconds === 600 ? 10 : p.sessionSeconds === 900 ? 15 : 5;
  const input = useMemo(
    () =>
      available && !resume
        ? {
            lang: p.lang,
            elo: p.elo,
            minutes: minutes as 5 | 10 | 15 | 30,
            facts: { ...learningFacts(p, rows), choices: offeredChoices(pool) },
          }
        : undefined,
    [p, rows, resume, available, minutes, pool],
  );
  const response = useLearning("generateTrainingPlan", input);
  return useMemo(
    () =>
      response.data
        ? bindItinerary(
            response.data.activities,
            pool,
            rows.map((r) => r.game),
            lessons,
          )
        : [],
    [response.data, pool, rows, lessons],
  );
}
