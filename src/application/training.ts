import { acceptedMove } from "../domain/exercise-verdict";
import { sawAnswer, recordCue, assistanceWindow } from "./grade-exercise";
import type { Profile, Attempt, Mode } from "./profile";
import { copy, exerciseKey, type Exercise } from "../domain/courses";
import { day, review } from "../domain/learning";

export type Workout = {
  mode: Mode;
  items: Exercise[];
  start?: number;
  attempt?: Attempt;
  missed?: number[];
  evidence?: Record<string, number>;
  elapsed?: number;
  masteryTest?: boolean;
  paused?: boolean;
  budget?: number;
  lastSolution?: string;
};

// A checkpoint and the FSRS result for the first submission share a single profile revision.
export function checkpoint(
  profile: Profile,
  session: Workout,
  at: number,
  index: number,
  attempt: Attempt,
  first?: { exercise: Exercise; correct: boolean; assisted: boolean },
): Partial<Profile> {
  const missed = first && !first.correct ? [...new Set([...(session.missed ?? []), index])] : session.missed;
  const answer = session.attempt?.answer;
  const lastSolution =
    index === session.items.length && answer && session.items.at(-1)?.solutions.includes(answer)
      ? answer
      : undefined;
  const slot = session.mode === "daily" ? profile.session : profile.drill;
  const startedAtSecond =
    index === 0 ? 0 : slot?.index === index ? (slot.startedAtSecond ?? 0) : (session.elapsed ?? 0);
  const record = {
    startedAtSecond,
    elapsed: session.elapsed,
    paused: session.paused,
    masteryTest: session.masteryTest,
    budget: session.budget,
    day: day(at),
    items: session.items,
    index,
    attempt,
    missed,
    // Refer to the first attempt by index and timestamp. No session totals
    // are inferred from unrelated attempts made today or from skipped boards.
    evidence: first ? { ...session.evidence, [index]: at } : session.evidence,
    lastSolution,
  };
  const progress: Partial<Profile> =
    session.mode === "daily"
      ? { session: record }
      : { drill: { ...record, mode: session.mode, origin: profile.drill?.origin ?? "practice" } };
  progress.lastWorkout = session.mode === "daily" ? "daily" : "lesson";
  if (first) {
    if (slot?.items === session.items && (slot.index !== index || slot.attempt?.answer)) return {};
    const guided = session.mode === "guided" || first.assisted || attempt.hint > 0;
    if (guided) progress.cues = recordCue(profile.cues, first.exercise.fen, at, first.exercise.solutions);
    const assisted = guided || sawAnswer(profile.cues, first.exercise.fen, at, first.exercise.solutions);
    progress.study = review(profile.study, first.exercise, first.correct, assisted, at);
    const last = progress.study.history.at(-1);
    if (last) {
      last.hinted = attempt.hint > 0;
      const prior = profile.study.history.findLast((h) => h.key === last.key);
      last.retrieval =
        session.mode === "guided"
          ? "guided"
          : assisted
            ? "assisted"
            : prior && at - prior.at >= assistanceWindow
              ? "delayed"
              : "independent";
    }
    if (last && session.masteryTest) last.masteryTest = true;
    if (last && session.elapsed !== undefined)
      last.activeSeconds = Math.max(0, session.elapsed - startedAtSecond);
  }
  if (
    !first &&
    attempt.tries &&
    attempt.answer &&
    (acceptedMove(attempt.verdict) || session.items[index]?.solutions.includes(attempt.answer))
  ) {
    // A resumed retry may follow attempts from another activity, even at
    // this same position. Bind it to this session’s recorded first attempt.
    const events = profile.study.history;
    const owner =
      session.evidence?.[index] ?? (slot?.items === session.items ? slot.evidence?.[index] : undefined);
    const key = exerciseKey(session.items[index]);
    const offset =
      owner === undefined ? events.length - 1 : events.findLastIndex((a) => a.at === owner && a.key === key);
    const entry = events[offset];
    if (
      entry?.decision &&
      !entry.decision.completed &&
      !entry.correct &&
      entry.at <= at &&
      entry.key === key &&
      (acceptedMove(attempt.verdict) || entry.decision.solutions.includes(attempt.answer))
    ) {
      const history = [
        ...events.slice(0, offset),
        { ...entry, decision: { ...entry.decision, completed: at } },
        ...events.slice(offset + 1),
      ];
      progress.study = { ...profile.study, history };
    }
  }
  return progress;
}

export function reviewReason(profile: Profile, next?: Exercise) {
  if (!next) return;
  if (next.kind === "game") return copy("From your game", "De tu partida");
  const key = exerciseKey(next);
  const last = profile.study.history.findLast((a) => a.key === key);
  if (last && !last.correct) return copy("Last time you missed", "Fallaste la anterior");
  if (last?.assisted) return copy("Try unaided", "Ahora sin ayuda");
  return copy("Due by interval", "Por intervalo FSRS");
}

// A line missing from a shallow MultiPV list is not proof that the player's move is weak.
export function recordedLoss(profile: Profile, q?: Exercise) {
  if (q?.kind !== "game" || !q.source || q.ply === undefined) return;
  const move = profile.analyses[q.source]?.moves[q.ply];
  if (
    move?.fen === q.fen &&
    move.played &&
    move.depth > 0 &&
    ["slip", "mistake", "major"].includes(move.grade)
  )
    return { san: move.san, depth: move.depth };
}
