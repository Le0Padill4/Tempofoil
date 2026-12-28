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
export function pathDeck(
  p: Profile,
  side: Color,
  line: AtlasLine,
  model: ReturnType<typeof mastery>,
  exact: Parameters<typeof applyLine>[2],
  personal?: string,
) {
  const custom = p.lines.find(
    (l) => l.color === side && l.id === personal && l.moves.length > Number(side === "b"),
  );
  const recall = custom ? personalDrills(custom) : playableLine(lesson(line, side, "recall", p.elo));
  const learn = custom ? recall : playableLine(lesson(line, side, "guided", p.elo));
  const apply = custom
    ? distinct(p.lines.filter((l) => l.color === side).flatMap((l) => personalDrills(l).slice(-1)))
    : applyLine(recall, line, exact, lesson, p.elo);
  const extension = custom ? [] : beyond(line, side);
  const selected = recall.map((q) => model.states.get(exerciseKey(q)));
  const revision = distinct([...model.reviews, ...model.fading].map((r) => r.q));
  const exam = distinct([...recall.slice().reverse(), ...apply, ...extension])
    .sort((a, b) => {
      const score = (q: Exercise) =>
        Number(model.states.get(exerciseKey(q))?.state === "review") * 100 +
        Number(!model.states.get(exerciseKey(q))?.tested) * 200 +
        Number(!!q.applied) * 40 +
        (q.ply ?? 0);
      return score(b) - score(a);
    })
    .slice(0, p.decisions ?? 5);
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
    review: revision.length ? revision.slice(0, p.decisions ?? 5) : recall,
    exam,
    passed,
    steps,
    recommend,
    custom,
  };
}
