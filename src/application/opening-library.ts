import type { Color, Lang } from "../domain/courses";
import type { AtlasLine } from "../domain/eco";
import type { Game } from "../domain/game";
import type { Profile } from "./profile";
import type { CourseFamily } from "./whiteCurriculum";
import type { Cursor } from "./deep-course";

export type CourseSize = [plies: number, white: number, black: number];
export type Shelf = "all" | "active" | "complete" | "favorites" | "due" | "personal";
export const fullLesson = (id: string, color: Color) => "#study/" + id + "/" + color;

const featured = [
  "Italian Game",
  "cf1a9b0ab107d11e",
  "e87a31e81dd63667",
  "b412f59896861d17",
  "Ruy Lopez",
  "Sicilian Defense",
  "London System",
  "Caro-Kann Defense",
  "French Defense",
  "Queen's Gambit",
];

const labels: Record<string, Record<Lang, string>> = {
  cf1a9b0ab107d11e: { en: "Two Knights Defense", es: "Defensa de los dos caballos" },
  e87a31e81dd63667: { en: "Evans Gambit", es: "Gambito Evans" },
  b412f59896861d17: { en: "Berlin Defense", es: "Defensa berlinesa" },
  "Ruy Lopez": { en: "Ruy Lopez", es: "Apertura española" },
};

export function libraryIndex(families: CourseFamily[]) {
  const lines = new Map<string, { family: CourseFamily; line: AtlasLine }>();
  const mains = new Map<string, string>();
  for (const family of families) {
    mains.set(family.key, family.main.id);
    for (const line of family.lines) lines.set(line.id, { family, line });
  }
  const order = new Set([...featured.map((s) => mains.get(s) ?? s), ...mains.values()]);
  function title(id: string, lang: Lang) {
    const item = lines.get(id);
    if (!item) return "";
    const { line, family } = item;
    if (line === family.main) return labels[family.key]?.[lang] ?? family[lang];
    return labels[id]?.[lang] ?? (lang === "es" ? line.nameEs : line.name);
  }
  return { lines, order, title };
}

// A named branch such as the Evans has its own continuations within
// the Italian. Conversely, some labels (e.g. Queen’s Gambit) have only
// one row. Their continuations live under other names in the catalog.
export function variationPool(family: CourseFamily, line: AtlasLine, catalog: readonly AtlasLine[]) {
  const continuation = (l: AtlasLine) =>
    l.moves.length > line.moves.length && line.moves.every((m, i) => m === l.moves[i]);
  if (line.id !== family.main.id) return family.lines.filter(continuation);
  if (family.lines.length === 1) return catalog.filter(continuation);
  return family.lines.filter((l) => l.id !== line.id);
}

type RecordRow = {
  cursor?: Cursor;
  due: boolean;
  solved: Set<number>;
  touched: number;
};

export function lineActivity(
  p: Pick<Profile, "study" | "deepStudy" | "pausedCourses">,
  color: Color,
  now: number,
) {
  const index = new Map<string, RecordRow>();
  function get(id: string) {
    let row = index.get(id);
    if (!row) {
      row = { solved: new Set(), due: false, touched: 0 };
      index.set(id, row);
    }
    return row;
  }
  for (const c of [p.deepStudy, ...(p.pausedCourses ?? [])]) {
    if (!c || c.color !== color) continue;
    const row = get(c.id);
    row.cursor ??= c;
    row.touched = Math.max(row.touched, c.at);
  }
  // FSRS can attach several exercises to one move. Count exact, unaided
  // recall once. Demonstrations, jumps and applied alternatives are separate.
  for (const h of p.study.history) {
    const d = h.decision;
    if (!d?.line?.startsWith("deep-") || d.fen.split(" ")[1] !== color) continue;
    const row = get(d.line.slice(5));
    row.touched = Math.max(row.touched, h.at);
    if (h.correct && !h.assisted && !h.hinted && !d.applied && d.ply !== undefined) row.solved.add(d.ply);
  }
  for (const { exercise, card } of Object.values(p.study.memory)) {
    if (!exercise.line?.startsWith("deep-") || exercise.fen.split(" ")[1] !== color) continue;
    if (card.reps && +card.dueAt <= now) get(exercise.line.slice(5)).due = true;
  }
  return index;
}

// Retain only the deepest matching sequence of each imported game.
// Otherwise one Sicilian can become a dozen recommendations, starting at 1.e4.
export function personalLines(
  library: ReturnType<typeof libraryIndex>,
  rows: Map<string, Game[]>,
  color: Color,
) {
  const deepest = new Map<string, AtlasLine>();
  for (const [id, games] of rows) {
    const line = library.lines.get(id)?.line;
    if (!line) continue;
    for (const g of games) {
      if (g.provider === "demo" || g.color !== color) continue;
      if ((deepest.get(g.id)?.moves.length ?? 0) < line.moves.length) deepest.set(g.id, line);
    }
  }
  const counts = new Map<string, number>();
  for (const { id } of deepest.values()) counts.set(id, (counts.get(id) ?? 0) + 1);
  return new Map([...counts].sort((a, b) => b[1] - a[1]));
}

export function lineMetrics(size: CourseSize, color: Color, seconds: number, row?: RecordRow) {
  const [plies, w, b] = size;
  const total = color === "w" ? w : b;
  const solved = Math.min(row?.solved.size ?? 0, total);
  return {
    total,
    solved,
    complete: total > 0 && solved === total,
    percent: total > 0 ? Math.floor((100 * solved) / total) : 0,
    moves: Math.ceil(plies / 2),
    minutes: Math.ceil((total * seconds) / 60),
  };
}
