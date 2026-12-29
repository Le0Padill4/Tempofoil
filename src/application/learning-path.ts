import { Chess } from "chess.js";
import type { Profile } from "./profile";
import { exerciseKey, playableLine, type Color, type Exercise, copy } from "../domain/courses";
import { type Report, distinct, personalDrills } from "../domain/learning";
import { transfer } from "../domain/transfer";
import type { AtlasLine } from "../domain/eco";
import { mastery } from "../domain/path-mastery";
import { defaults, milestones } from "../domain/path-rewards";
import { lesson } from "../domain/education";
import { applyLine } from "./lessonPath";
import { activeMemory } from "./learner";
import { replayTrack, trainingQuestion, type Track } from "../domain/deep-study";
import { positionKey } from "../domain/eco";
import { transitionAt } from "./deep-course";
import { decisions } from "../domain/lesson-activities";
import { explainMove } from "../domain/understanding";

type Lookup = (id: string) => AtlasLine | undefined;
export function pathHistory(p: Profile, rows: Report[], now: number, look: Lookup) {
  const study = { ...p.study, memory: activeMemory(p) };
  const verified = transfer(study.history, rows, p.analyses, now);
  const applied = new Set(verified.encounters.filter((e) => e.applied).map((e) => exerciseKey(e.decision)));
  const model = mastery(study, now, look, p.lang, applied);
  const rewards = milestones(study.history, now, p.pathSettings ?? defaults, (id) => look(id)?.family);
  return { model, rewards };
}
export function pathChoices(p: Profile, side: Color, look: Lookup, base: AtlasLine) {
  const set = new Map<string, AtlasLine>();
  function add(id: string) {
    const line = look(id);
    if (line && line.moves.length > Number(side === "b")) set.set(id, line);
  }
  if (p.pathSettings?.focus && p.pathSettings.side === side) add(p.pathSettings.focus);
  for (const course of [p.deepStudy, ...(p.pausedCourses ?? [])]) {
    if (course?.color === side) add(course.id);
  }
  const plan = p.trainingPlan;
  plan?.ids.forEach((id, i) => {
    const color = plan.sides?.[i] ?? plan.color;
    if (color === side || color === "both") add(id);
  });
  for (const id of [...(p.recent ?? []), ...(p.favorites ?? [])]) add(id);
  add(base.id);
  return [...set.values()];
}
// A finite engine line is supporting evidence. Never extend it with an
// invented reply or treat an end-of-game node as an unfinished opening.
export function beyond(line: AtlasLine, side: Color) {
  const board = new Chess(line.fen);
  const cards: Exercise[] = [];
  let last = line.uci.at(-1);
  for (const [i, san] of line.principal.entries()) {
    if (board.isGameOver()) break;
    const m = board.move(san, { strict: true });
    if (m.color === side) {
      const solutions = m.san.endsWith("#")
        ? new Chess(m.before).moves().filter((s) => s.endsWith("#"))
        : [m.san];
      cards.push({
        kind: "opening",
        line: "beyond-" + line.id,
        objective: "decision",
        ply: line.moves.length + i,
        fen: m.before,
        solutions,
        last,
        title: copy("Beyond theory", "Fuera de la teoría"),
        detail: copy(
          "Reconstruct the engine line at depth " + line.screen,
          "Reconstruye la línea del motor a profundidad " + line.screen,
        ),
        hint: copy("Look at the piece on " + m.from + ".", "Observa la pieza de " + m.from + "."),
      });
    }
    last = m.lan;
  }
  return cards;
}
export function studyQuestions(line: AtlasLine, side: Color, track: Track) {
  if (track.id !== line.id) throw new Error("Wrong lesson");
  const route = replayTrack(track, !!track.rescue);
  const end = transitionAt(route, line.moves.length, side);
  const tactical = new Set(decisions(route, side, "tactics").map((d) => d.ply));
  const recall: Exercise[] = [];
  const apply: Exercise[] = [];
  const extension: Exercise[] = [];
  for (const [i, m] of route.moves.entries()) {
    const step = route.steps[i];
    if (m.color !== side || step[4]) continue;
    const build = (applied: boolean) =>
      trainingQuestion(line.id, i, route.moves, step, route.notes[i], applied);
    recall.push(build(false));
    if (!tactical.has(i) && i < end) continue;
    const q = build(true);
    // Never describe the source continuation as the solution to a different engine move.
    if (!q.solutions.includes(m.san)) {
      const [san, , ...continuation] = step[3][0];
      const explanation = explainMove({ fen: m.before, san, opening: line.name, continuation });
      q.detail = copy(explanation.en.brief, explanation.es.brief);
    }
    if (tactical.has(i)) apply.push(q);
    if (i >= end) extension.push(q);
  }
  return { recall, apply: apply.length ? apply : recall, extension };
}

export function pathDeck(
  p: Profile,
  side: Color,
  line: AtlasLine,
  model: ReturnType<typeof mastery>,
  exact: Parameters<typeof applyLine>[2],
  personal?: string,
  track?: Track,
  scoped = false,
) {
  const custom = p.lines.find(
    (l) => l.color === side && l.id === personal && l.moves.length > Number(side === "b"),
  );
  const deep = track && !custom ? studyQuestions(line, side, track) : undefined;
  const recall = custom
    ? personalDrills(custom)
    : (deep?.recall ?? playableLine(lesson(line, side, "recall", p.elo)));
  const learn = custom || deep ? recall : playableLine(lesson(line, side, "guided", p.elo));
  const apply = custom
    ? distinct(p.lines.filter((l) => l.color === side).flatMap((l) => personalDrills(l).slice(-1)))
    : (deep?.apply ?? applyLine(recall, line, exact, lesson, p.elo));
  const extension = custom ? [] : (deep?.extension ?? beyond(line, side));
  const selected = recall.map((q) => {
    const state = model.states.get(exerciseKey(q));
    if (!deep || q.ply === undefined || line.moves[q.ply] !== q.solutions[0] || line.fens[q.ply] !== q.fen)
      return state;
    const prior = model.states.get(exerciseKey({ ...q, line: "eco-" + line.id }));
    return (prior?.latest ?? 0) > (state?.latest ?? 0) ? prior : state;
  });
  const eligible = new Set([...recall, ...apply].map((q) => positionKey(q.fen)));
  const revision = distinct(
    [...model.reviews, ...model.fading]
      .map((r) => r.q)
      .filter(
        (q) =>
          !scoped ||
          (q.fen.split(" ")[1] === side &&
            (q.line === "deep-" + line.id ||
              q.line === "eco-" + line.id ||
              (q.kind === "game" && eligible.has(positionKey(q.fen))))),
      ),
  );
  const asked = new Set<string>();
  // Spread the test through development, the first branch and the transition,
  // instead of asking five consecutive late moves in reverse order.
  const count = p.decisions ?? 5;
  const anchors = new Set<number>();
  for (let slot = 0; slot < Math.min(count, recall.length); slot++) {
    const at = Math.floor(((slot + 0.5) * recall.length) / Math.min(count, recall.length));
    anchors.add(recall[at].ply ?? at);
  }
  const score = (q: Exercise) => {
    const status = model.states.get(exerciseKey(q));
    return (
      Number(status?.state === "review") * 1000 +
      Number(!status?.tested) * 500 +
      Number(deep && anchors.has(q.ply ?? -1)) * 200 +
      Number(deep ? !q.applied : !!q.applied) * 40 +
      (q.ply ?? 0)
    );
  };
  const exam = distinct([...recall.slice().reverse(), ...apply, ...extension])
    .sort((a, b) => score(b) - score(a))
    .filter((q) => {
      const fen = positionKey(q.fen);
      if (asked.has(fen)) return false;
      asked.add(fen);
      return true;
    })
    .slice(0, count);
  const passed = selected.filter((v) => v?.state === "mastered").length;
  const introduced = selected.some((v) => !!v?.attempts);
  const recalled = selected.every((v) => !!v?.passes);
  const applied = apply.some((q) => model.states.get(exerciseKey(q))?.passes);
  const continued = extension.some((q) => model.states.get(exerciseKey(q))?.passes);
  const tested = exam.every((q) => model.states.get(exerciseKey(q))?.tested);
  const steps = [introduced, recalled, applied, continued, model.reviews.length === 0 && introduced, tested];
  const recommend = model.reviews.length
    ? 4
    : !introduced
      ? 0
      : !recalled
        ? 1
        : !applied
          ? 2
          : !continued && extension.length
            ? 3
            : 5;
  return {
    learn,
    recall,
    apply,
    extension,
    review: (revision.length ? revision : deep ? exam : recall).slice(0, p.decisions ?? 5),
    deep: !!deep,
    exam,
    passed,
    steps,
    recommend,
    custom,
  };
}
