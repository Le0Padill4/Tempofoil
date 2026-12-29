import { Chess, type Move } from "chess.js";
import type { Color, Exercise, Lang } from "./courses";
import type { AtlasLine } from "./eco";
import type { LessonText } from "./understanding";

export type Source = "source" | "example" | "graph" | "master" | "practical" | "lesson" | "engine";
export type Choice = [string, number, ...string[]];
export type Step = [string, number, Source, Choice[], [string, number, number]?];
export type Note = Record<Lang, LessonText> & { concepts: string[]; editorial: boolean; highlight: string[] };
export type Route = { steps: Step[]; notes: Note[]; stop?: string };
export type Track = Route & { id: string; rescue?: Route & { at: number } };
export type Observed = { white: number; black: number; draws: number; ref: string; elo: number };
export type People = Record<string, { master?: Observed; practical?: Observed }>;
export type Pack = { schema: 1; lines: Record<string, Track>; human: Record<string, People> };

export function replayTrack(raw: Track, repair: boolean) {
  const branch = repair && raw.rescue;
  const route: Route = branch
    ? {
        steps: [...raw.steps.slice(0, branch.at), ...branch.steps],
        notes: [...raw.notes.slice(0, branch.at), ...branch.notes],
        stop: branch.stop,
      }
    : raw;
  const chess = new Chess();
  const moves = route.steps.map(([m]) => chess.move(m, { strict: true }));
  return { ...route, moves, last: chess.fen() };
}
export function trainingQuestion(
  id: string,
  i: number,
  moves: Move[],
  step: Step,
  note: Note,
  applied: boolean,
): Exercise {
  const move = moves[i];
  const best = step[3][0];
  const solutions = applied
    ? step[3].filter(([, cp]) => sameChoice(cp, best[1])).map(([m]) => m)
    : [move.san];
  return {
    kind: "opening",
    line: "deep-" + id,
    ply: i,
    fen: move.before,
    last: moves[i - 1]?.lan,
    solutions,
    applied,
    objective: applied ? "decision" : "exact",
    title: applied
      ? { es: "Encuentra una continuación", en: "Find a continuation" }
      : { es: "Recuerda tu línea", en: "Recall your line" },
    detail: { es: note.es.brief, en: note.en.brief },
    hint: {
      es: "Revisa primero los jaques, las capturas y las amenazas.",
      en: "First check for checks, captures and threats.",
    },
  };
}
export function sameChoice(cp: number, best: number) {
  return Math.abs(best) > 20000 || Math.abs(cp) > 20000 ? cp === best : Math.abs(best - cp) <= 22;
}
export const difference = (a: string[], b: string[]) => {
  let i = 0;
  while (i < a.length && a[i] === b[i]) i++;
  return i;
};
export const total = (item: Observed) => item.white + item.draws + item.black;
export function nextBranch(
  lines: AtlasLine[],
  selected: AtlasLine,
  side: Color,
  visited: string[],
  random = Math.random,
) {
  const pool = lines.filter((l) => {
    const i = difference(l.moves, selected.moves);
    return i < l.moves.length && i % 2 === (side === "w" ? 1 : 0) && !l.warnings[i + 1];
  });
  // Sample replies before lines so a single heavily annotated defence cannot dominate.
  const key = (l: AtlasLine) => l.moves.slice(0, difference(l.moves, selected.moves) + 1).join(" ");
  const seen = new Set(visited);
  const used = new Set(pool.filter((l) => seen.has(l.id)).map(key));
  const fresh = pool.filter((l) => !used.has(key(l)));
  const unused = pool.filter((l) => !seen.has(l.id));
  const choices = fresh.length ? fresh : unused.length ? unused : pool;
  if (!choices.length) return;
  const pick = <T>(options: T[]) => options[Math.floor(random() * options.length)];
  const prefix = pick([...new Set(choices.map(key))]);
  const chosen = pick(choices.filter((l) => key(l) === prefix));
  return { chosen, visited: [...(unused.length ? visited : []), chosen.id] };
}
