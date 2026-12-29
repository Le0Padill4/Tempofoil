import { type Exercise, copy, exerciseKey } from "../domain/courses";
import { type Study, type Report, review, fromError } from "../domain/learning";
import { supportedError } from "../domain/evidence";
import { errorTopics, repertoireTopics, type Topic } from "../domain/subjects/links";
import { boardFor, subjects, type Subject } from "../domain/subjects/catalog";
import type { LessonState } from "./academy";
import type { Profile } from "./profile";
import { subjectExample, subjectVersion } from "./personal-academy";

function decision(id: string, moves: string[]): Exercise | undefined {
  const p = subjectExample(id);
  const ply = moves.length;
  if (!p || ply % 2 || ply >= p.line.length || moves.some((m, i) => p.line[i] !== m)) return;
  const board = boardFor(p.example);
  for (const san of moves) board.move(san, { strict: true });
  const final = ply > 0;
  const mate = p.line[ply].endsWith("#");
  const solutions = mate
    ? board.moves().filter((m) => m.endsWith("#"))
    : [p.line[ply], ...(final ? [] : (p.example.alternatives ?? []))];
  return {
    fen: board.fen(),
    solutions,
    kind: p.subject.category === "endgame" ? "ending" : "tactic",
    objective: "exact",
    line: id,
    ply,
    title: p.subject.title,
    detail: final ? copy("Complete the idea.", "Completa la idea.") : p.example.goal,
    hint: p.example.why,
  };
}

// A corrected answer advances the exercise but never replaces the first decision recorded on a board.
export function recordSubject(study: Study, id: string, before: LessonState, after: LessonState) {
  const ply = before.moves.length,
    attempt = after.attempts.at(-1);
  if (
    before.version !== subjectVersion ||
    !attempt ||
    before.index !== after.index ||
    before.attempts.length >= after.attempts.length ||
    before.assessed?.includes(ply)
  )
    return;
  const q = decision(id, before.moves);
  if (!q) return;
  const correct = after.moves.length > ply;
  const current = review(study, q, correct, before.hints > 0 || id.endsWith("-guided"), attempt.at);
  const dueAt = +current.memory[exerciseKey(q)].card.dueAt;
  return {
    study: current,
    state: {
      ...after,
      assessed: [...(before.assessed ?? []), ply],
      dueAt: Math.min(after.dueAt ?? dueAt, dueAt),
    },
  };
}

export function subjectCards(id: string, study: Study) {
  return Object.values(study.memory)
    .filter(({ exercise }) => subjectExample(exercise.line)?.subject.id === id)
    .sort((a, b) => +a.card.dueAt - +b.card.dueAt);
}

type Connection = { mistake?: Exercise; repertoire?: Exercise };
export type ConnectionList = Array<Connection & { subject: Subject }>;
// Yield between positions so the view can interrupt work on large libraries.
export function* connections(
  lines: Profile["lines"],
  analyses: Profile["analyses"],
  rows: Report[],
): Generator<void, ConnectionList> {
  const entries = new Map<Topic, Connection>();
  function get(topic: Topic) {
    const entry = entries.get(topic) ?? {};
    entries.set(topic, entry);
    return entry;
  }
  for (const row of rows) {
    if (row.game.provider === "demo") continue;
    const analysis = analyses[row.game.id];
    if (!analysis) continue;
    for (const m of row.errors) {
      if (!supportedError(row, m)) continue;
      for (const tag of errorTopics(m, analysis)) get(tag).mistake ??= fromError(row.game, m);
      yield;
    }
  }
  for (const line of lines) {
    for (const [tag, q] of repertoireTopics(line)) get(tag).repertoire ??= q;
    yield;
  }
  return subjects.flatMap((subject) => {
    const entry = entries.get(subject.category);
    return entry?.repertoire || entry?.mistake ? [{ ...entry, subject }] : [];
  });
}
