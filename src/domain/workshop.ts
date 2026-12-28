import { copy, type Exercise, replay } from "./courses";
import type { Study } from "./learning";
import { comparisons, example } from "./position-comparisons";
import { type Lesson, lessons, modes, type WorkshopMode } from "./workshop-lessons";

export const workshopVersion = 1;
export const workshopModes = Object.keys(modes) as WorkshopMode[];
export type BoardMode = Exclude<WorkshopMode, "retry">;

export function countLessons(mode: BoardMode) {
  return mode === "break" ? 2 * comparisons.length : lessons[mode].length;
}

function breakLesson(index: number): Lesson {
  const pair = comparisons[Math.floor(index / 2)];
  const branch = pair.branches[index % 2];
  const { path, strike } = example(pair, branch);
  const step = path.indexOf(strike);
  return {
    setup: [pair.prefix, ...path.slice(0, step).map((m) => m.san)].join(" "),
    line: path
      .slice(step, step + 3)
      .map((m) => m.san)
      .join(" "),
    ask: copy(
      "Advance the " + strike.from[0] + "-pawn to challenge the pawn on " + branch.target + ".",
      "Avanza el peón de la columna " + strike.from[0] + " para atacar al peón de " + branch.target + ".",
    ),
    hint: branch.goal,
    why: branch.breakIdea,
    focus: [strike.from, branch.target],
  };
}

// A single replay drives the diagram, incoming move, legal answer and continuation.
export function boardLesson(mode: BoardMode, index: number) {
  const lesson = mode === "break" ? breakLesson(index) : lessons[mode][index];
  const setup = replay(lesson.setup.split(" "));
  const last = setup[setup.length - 1];
  const other = lesson.compare ? replay(lesson.compare.split(" ")).at(-1)?.after : undefined;
  const moves = replay(lesson.line.split(" "), last.after);
  return { lesson, last, other, moves };
}

export function personalMistakes(study: Study, active: Study["memory"], real: ReadonlySet<string>) {
  const found = new Map<string, Exercise>();
  function add(key: string) {
    const item = active[key];
    if (!item || item.demoMiss) return;
    const q = item.exercise;
    if (q.source && !real.has(q.source)) return;
    found.set(key, q);
  }
  for (let i = study.history.length - 1; i >= 0; i--) {
    const event = study.history[i];
    if (!event.correct) add(event.key);
  }
  // Confirmed errors seeded from game analysis can have no training history yet.
  for (const [key, { exercise: q }] of Object.entries(active)) {
    if (q.kind === "game" && q.source) add(key);
  }
  return [...found.values()];
}

// This is a hand-off to normal recall. Inspecting an example alone earns no XP.
// Never turn the wrong answer in a "spot the mistake" prompt into a memory card.
export function workshopRecall(mode: BoardMode, index: number): Exercise[] {
  const { lesson, last, moves } = boardLesson(mode, index);
  if (lesson.choices) return [];
  const tactic = mode === "tactics" || mode === "threat";
  const turns = mode === "tactics" ? moves.filter((m) => m.color === moves[0].color) : [moves[0]];
  return turns.map((m, i) => ({
    fen: m.before,
    solutions: [m.san],
    last: i === 0 ? last.lan : moves[2 * i - 1].lan,
    title: modes[mode],
    detail: lesson.why,
    hint: lesson.hint,
    kind: tactic ? "tactic" : "opening",
    objective: tactic ? "tactic" : "exact",
    line: "workshop-" + workshopVersion + "-" + mode + "-" + index,
    ply: 2 * i,
  }));
}
