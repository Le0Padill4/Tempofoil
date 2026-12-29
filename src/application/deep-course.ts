import { Chess } from "chess.js";
import { replayTrack } from "../domain/deep-study";
import { type Color, type Exercise, exerciseKey } from "../domain/courses";
import type { Track, Route } from "../domain/deep-study";
import { distinct, fromError } from "../domain/learning";
import { activeMemory } from "./learner";
import { activeFor } from "../domain/game";
import { supportedError } from "../domain/evidence";
import { positionKey } from "../domain/eco";
import type { Profile } from "./profile";

export type Cursor = NonNullable<Profile["deepStudy"]>;
export type Mode = Cursor["mode"];
export const freshDecision = { answer: "", assisted: false, hint: 0, tries: 0 };
export function rememberCourse(p: Profile, next: Cursor) {
  const active = p.deepStudy;
  const paused = p.pausedCourses ?? [];
  const other = (c: Cursor) => c.id !== next.id || c.color !== next.color;
  if (!active || !other(active)) return { deepStudy: next };
  const earlier = paused.filter((c) => other(c) && (c.id !== active.id || c.color !== active.color));
  return {
    deepStudy: next,
    pausedCourses: active.done || active.mode === "random" ? earlier : [active, ...earlier],
  };
}
export function findCourse(p: Profile, id: string, color: Color) {
  return [p.deepStudy, ...(p.pausedCourses ?? [])].find((c) => c?.id === id && c.color === color);
}
export function openCourse(
  id: string,
  color: Color,
  version: string,
  raw: Track,
  saved?: Cursor,
  action?: string,
): Cursor {
  if (saved && saved.id === id && saved.color === color && !action && (!saved.rescue || raw.rescue)) {
    const route = replayTrack(raw, saved.rescue);
    const len = route.moves.length;
    const compatible =
      saved.version === version ||
      saved.signature ===
        route.moves
          .slice(0, saved.ply + 1)
          .map((m) => m.lan)
          .join(" ");
    const board = route.moves[saved.ply]?.before;
    if (
      compatible &&
      saved.ply <= len &&
      saved.start < len &&
      saved.done === (saved.ply === len) &&
      (!saved.answer || (board && new Chess(board).moves().includes(saved.answer)))
    )
      return { ...saved, version };
  }
  const index = action?.match(/^at-(\d{1,3})$/);
  const ply = Math.min(index ? Number(index[1]) : 0, raw.steps.length - 1);
  return {
    id,
    color,
    version,
    mode: "learn",
    ply,
    start: ply,
    rescue: false,
    done: false,
    at: Date.now(),
    ...freshDecision,
  };
}
export function studyMistakes(p: Profile, positions: string[], id: string, color: Color) {
  const keys = new Set(positions.map(positionKey));
  const failed = new Set(p.study.history.filter((a) => !a.correct).map((a) => a.key));
  const training = Object.values(activeMemory(p))
    .filter(
      ({ exercise: q, card }) =>
        q.fen.split(" ")[1] === color &&
        (q.line === "deep-" + id || keys.has(positionKey(q.fen))) &&
        (card.lapses || failed.has(exerciseKey(q))),
    )
    .map(({ exercise }) => exercise);
  const games: Exercise[] = [];
  for (const g of p.games) {
    if (g.color !== color || !activeFor(g, p.sync)) continue;
    for (const m of p.analyses[g.id]?.moves ?? []) {
      if (m.color !== color || !keys.has(positionKey(m.fen)) || !supportedError({ game: g }, m)) continue;
      const ex = fromError(g, m);
      if (ex) games.push(ex);
    }
  }
  return distinct([...games, ...training]);
}
export function progressFor(p: Profile, id: string, color: Color) {
  const records = p.study.history.filter(
    (h) => h.decision?.line === "deep-" + id && h.decision.fen.split(" ")[1] === color,
  );
  const passed = new Set(records.filter((h) => h.correct && !h.assisted).map((h) => h.key));
  const due = Object.values(p.study.memory).filter(
    (m) => passed.has(exerciseKey(m.exercise)) && +m.card.dueAt <= Date.now(),
  );
  return { passed: passed.size, due: due.length, attempts: records.length };
}
export function transitionAt(route: Route, end: number, side: Color) {
  const last = route.steps.length - 1;
  const ply = Math.min(end, Math.max(0, last - 3));
  return ply % 2 === (side === "w" ? 0 : 1) ? ply : Math.min(last, ply + 1);
}
