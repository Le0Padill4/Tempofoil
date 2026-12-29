import { Chess } from "chess.js";
import { decisions } from "../domain/lesson-activities";
import { replayTrack } from "../domain/deep-study";
import { type Color, type Exercise, exerciseKey } from "../domain/courses";
import type { Track, Route } from "../domain/deep-study";
import { distinct, fromError } from "../domain/learning";
import { assessRecall } from "../domain/path-mastery";
import { activeMemory } from "./learner";
import { activeFor } from "../domain/game";
import { supportedError } from "../domain/evidence";
import { positionKey } from "../domain/eco";
import { courseCursor, type Profile } from "./profile";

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
    pausedCourses: active.mode === "random" ? earlier : [active, ...earlier],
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
  const parent = action?.match(/^from-([a-z0-9-]{1,32})$/)?.[1];
  if (parent && parent !== id) return { ...openCourse(id, color, version, raw, saved), parent };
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
  const index = action?.match(/^(?:at|review|review-fixed|practice)-(\d{1,3})$/);
  const fromGame = !!index && !action?.startsWith("at-");
  const practice = action?.startsWith("practice-");
  const previous =
    fromGame && saved && saved.id === id && saved.color === color
      ? openCourse(id, color, version, raw, saved)
      : undefined;
  let mode: Mode =
    action === "tactics" || action === "challenge" || action === "transition" || action === "recall"
      ? action
      : "learn";
  if (practice) mode = "recall";
  const rescue = !!raw.rescue && (mode !== "learn" || !!action?.startsWith("review-fixed-"));
  const route = replayTrack(raw, rescue);
  const tactical = mode === "tactics" ? decisions(route, color, "tactics")[0]?.ply : undefined;
  if (mode === "tactics" && tactical === undefined) mode = "challenge";
  const ply =
    tactical ??
    (mode === "transition"
      ? transitionAt(route, raw.steps.filter((s) => s[2] === "source" || s[2] === "example").length, color)
      : mode === "challenge" && color === "b"
        ? 1
        : Math.min(index ? Number(index[1]) : 0, route.steps.length - 1));
  return {
    id,
    color,
    version,
    mode,
    ply,
    start: ply,
    rescue,
    done: false,
    at: Date.now(),
    ...freshDecision,
    ...(previous && previous.at === saved?.at ? { returnTo: previous.returnTo ?? previous } : {}),
    ...(saved?.version === version && saved.viewed ? { viewed: saved.viewed } : {}),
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
  const keys = new Set(records.map((h) => h.key));
  const memory = Object.values(p.study.memory).filter((m) => keys.has(exerciseKey(m.exercise)));
  const due = memory.filter((m) => +m.card.dueAt <= Date.now());
  const assisted = new Set(records.filter((h) => h.assisted).map((h) => h.key));
  const mastered = memory.filter(
    (m) =>
      assessRecall(
        m,
        records.filter((r) => r.key === exerciseKey(m.exercise)),
        Date.now(),
        m.exercise.applied,
      ).state === "mastered",
  ).length;
  return {
    mastered,
    passed: passed.size,
    due: due.length,
    attempts: records.length,
    assisted: assisted.size,
    practiced: keys.size,
    memory,
  };
}
export function transitionAt(route: Route, end: number, side: Color) {
  const last = route.steps.length - 1;
  const ply = Math.min(end, Math.max(0, last - 3));
  return ply % 2 === (side === "w" ? 0 : 1) ? ply : Math.min(last, ply + 1);
}

// A synchronous navigation bookmark covers the small interval between painting
// the board and committing IndexedDB. It cannot supersede a newer profile or
// migrate between players. The grade itself is recomputed from the pack.
export function interruptedStep(
  p: Profile,
  id: string,
  color: Color,
  version: string,
  raw: Track,
  action: string | undefined,
  bookmark: unknown,
) {
  const saved = findCourse(p, id, color);
  const normal = () => ({ state: openCourse(id, color, version, raw, saved, action), grade: false });
  if (action || !saved || typeof bookmark !== "object" || !bookmark) return normal();
  const pending = bookmark as Record<string, unknown>;
  if (
    pending.before !== saved.at ||
    pending.count !== p.study.history.length ||
    pending.previous !== p.study.history.at(-1)?.at
  )
    return normal();
  const parsed = courseCursor.safeParse(pending.cursor);
  if (
    !parsed.success ||
    parsed.data.version !== version ||
    parsed.data.at <= saved.at ||
    parsed.data.id !== id ||
    parsed.data.color !== color
  )
    return normal();
  const state = openCourse(id, color, version, raw, parsed.data);
  if (state.at !== parsed.data.at || state.signature !== parsed.data.signature) return normal();
  return {
    state,
    grade:
      pending.grade === true &&
      !!state.answer &&
      state.mode !== "learn" &&
      state.mode !== "compare" &&
      state.tries <= 1,
  };
}
export function navigationBookmark(p: Profile, cursor: Cursor, grade: boolean) {
  return {
    cursor,
    before: findCourse(p, cursor.id, cursor.color)?.at,
    count: p.study.history.length,
    previous: p.study.history.at(-1)?.at,
    grade,
  };
}
