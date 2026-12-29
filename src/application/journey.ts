import { courses, lineDrills } from "../domain/courses";
import { day, progress } from "../domain/learning";
import type { Profile } from "./profile";
import { resumeTarget } from "./daily-guide";

const areas = new Set(
  "home study packages learn academy social rating connect training welcome plans openings games analysis transfer insights path tactics share prepare explore trends demo workshop practice puzzles progress settings repertoire spar today lesson".split(
    " ",
  ),
);
export function entry(p: Profile, fresh: boolean, hash: string) {
  const area = hash.split("/")[0];
  if (areas.has(area) && (area !== "lesson" || p.drill)) return hash;
  if (p.onboarding?.step === "choice" || p.onboarding?.step === "import")
    return "connect" + (p.onboarding.method ? "/" + p.onboarding.method : "");
  if (p.onboarding?.step === "diagnosis" && p.games.length) return "training";
  if (p.onboarded === false || (fresh && p.onboarded === undefined)) return "rating";
  return "home";
}

export function journey(p: Profile, route: string, now: number) {
  if (route === "rating") return p.ratingKnown === undefined ? "new-user" : "level-selected";
  if (route === "connect") return p.onboarding?.pending ? "import-in-progress" : "personalization-pending";
  if (route === "training" && p.batch?.state === "working" && p.batch.ids.some((id) => !p.analyses[id]))
    return "analysis-in-progress";
  if (route === "training") return "first-lesson-ready";
  if (route === "lesson" || route === "today") {
    const slot = route === "lesson" ? p.drill : p.session;
    if (slot?.items.length && slot.index === slot.items.length) return "session-completed";
    return route === "lesson" ? "lesson-in-progress" : "practice-in-progress";
  }
  if (
    route === "home" &&
    !resumeTarget(p) &&
    p.session?.day === day(now) &&
    p.session.index === p.session.items.length
  )
    return progress(p.study.history, now).today >= (p.pathSettings?.daily ?? 5)
      ? "daily-goal-completed"
      : "session-completed";
  return "returning-user";
}

export function guestProfile(p: Profile): Partial<Profile> {
  const done = { onboarded: true, onboarding: undefined };
  if (p.session || p.drill || p.study.history.length) return done;
  if (p.ratingKnown !== false && p.elo >= 800) return done;
  return {
    ...done,
    lastWorkout: "daily",
    session: { items: lineDrills(courses[0]).slice(0, 3), day: day(Date.now()), index: 0 },
  };
}
