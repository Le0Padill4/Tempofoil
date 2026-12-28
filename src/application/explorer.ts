import { Chess, DEFAULT_POSITION, SQUARES, type Square } from "chess.js";
import { londonMain } from "./whiteCourse";
import { teach } from "../domain/education";
import type { Color, Lang } from "../domain/courses";
import { type AtlasLine, positionKey } from "../domain/eco";
import type { Game } from "../domain/game";
import type { Study } from "../domain/learning";
import type { Profile } from "./profile";
import { studyPool } from "./learner";
import { maxPlies, replay, makeLine, saveBranch, maxBranches } from "../domain/repertoire";

export type Side = Color | "both";
export type Progress = "unseen" | "started" | "due" | "mastered";
export type Filters = {
  query: string;
  family: string;
  color: Side;
  progress: Progress | "";
  difficulty: string;
  group: "all" | "recent" | "favorites" | "games" | "saved";
  order: "suggested" | "frequent" | "alphabetic" | "eco";
  page: number;
};

export const initialFilters: Filters = {
  query: "",
  family: "",
  color: "both",
  progress: "",
  difficulty: "",
  group: "all",
  order: "suggested",
  page: 0,
};
export const title = (line: AtlasLine, lang: Lang) => (lang === "es" ? line.nameEs : line.name);
export const family = (line: AtlasLine, lang: Lang) => (lang === "es" ? line.familyEs : line.family);

// Personal frequency here always means the exact sequence from move one.
// A transposition can share a diagram, but is a different record to study.
export function catalogIndex(lines: readonly AtlasLine[]) {
  const paths = new Map<string, AtlasLine[]>();
  const families = new Map<string, AtlasLine[]>();
  const endpoints = new Map<string, AtlasLine[]>();
  const byId = new Map<string, AtlasLine>();
  function add(map: Map<string, AtlasLine[]>, key: string, line: AtlasLine) {
    const group = map.get(key);
    if (group) group.push(line);
    else map.set(key, [line]);
  }
  for (const line of lines) {
    add(paths, line.moves.join(" "), line);
    add(families, line.family, line);
    add(endpoints, positionKey(line.fen), line);
    byId.set(line.id, line);
  }
  return {
    paths,
    families,
    endpoints,
    byId,
    longest: lines.reduce((max, l) => Math.max(max, l.moves.length), 0),
  };
}
type Index = ReturnType<typeof catalogIndex>;
export function openingGames(index: Index, games: Game[], sync: Profile["sync"]) {
  const { real, relevant } = studyPool(
    games.map((game) => ({ game, errors: [], covered: 0, total: 0 })),
    sync,
  );
  const rows = new Map<string, Game[]>();
  const ids = new Set<string>();
  let total = 0;
  for (const { game } of relevant) {
    if (ids.has(game.id) || positionKey(game.fen) !== positionKey(DEFAULT_POSITION)) continue;
    ids.add(game.id);
    total++;
    let prefix = "";
    for (const move of game.moves.slice(0, index.longest)) {
      prefix += prefix ? " " + move : move;
      for (const line of index.paths.get(prefix) ?? []) {
        const matches = rows.get(line.id);
        if (matches) matches.push(game);
        else rows.set(line.id, [game]);
      }
    }
  }
  return { rows, total, demo: !real.length && total > 0 };
}
export function outcomes(games: Game[]) {
  let wins = 0,
    draws = 0;
  for (const g of games) {
    if (g.result === "1/2-1/2") draws++;
    else if (g.result === (g.color === "w" ? "1-0" : "0-1")) wins++;
  }
  return { wins, draws, losses: games.length - wins - draws };
}

type Count = { attempted: number; learned: number; due: number };
const blank = (): Count => ({ attempted: 0, learned: 0, due: 0 });
// Index cards rather than generating the full educational content on a search.
export function masteryIndex(index: Index, study: Study, now: number) {
  const counts = new Map<string, Record<Color, Count>>();
  // Multiple independent tasks can target one ECO ply. Report one result for
  // that source decision, with any due task taking precedence over mastery.
  const positions = new Map<string, { side: Count; due: boolean; learned: boolean }>();
  for (const { exercise: q, card } of Object.values(study.memory)) {
    if (!card.reps || !q.line?.startsWith("eco-") || q.ply === undefined) continue;
    const line = index.byId.get(q.line.slice(4));
    if (
      !line ||
      !q.solutions.includes(line.warnings[q.ply]?.[0] ?? line.moves[q.ply]) ||
      line.keys[q.ply] !== positionKey(q.fen)
    )
      continue;
    const pair = counts.get(line.id) ?? { w: blank(), b: blank() };
    counts.set(line.id, pair);
    const side = pair[q.ply % 2 ? "b" : "w"];
    const id = line.id + "@" + q.ply;
    const item = positions.get(id) ?? { side, due: false, learned: true };
    item.due ||= +card.dueAt <= now;
    item.learned &&= card.scheduleStatus === "review";
    positions.set(id, item);
  }
  for (const { side, due, learned } of positions.values()) {
    side.attempted++;
    if (due) side.due++;
    else if (learned) side.learned++;
  }
  return (line: AtlasLine, color: Side) => {
    const pair = counts.get(line.id);
    const w = pair?.w ?? blank(),
      b = pair?.b ?? blank();
    const { attempted, learned, due } =
      color !== "both"
        ? color === "w"
          ? w
          : b
        : {
            attempted: w.attempted + b.attempted,
            learned: w.learned + b.learned,
            due: w.due + b.due,
          };
    const n = line.moves.length;
    const total = color === "both" ? n : color === "w" ? Math.ceil(n / 2) : Math.floor(n / 2);
    const state: Progress = due ? "due" : !attempted ? "unseen" : learned === total ? "mastered" : "started";
    return {
      attempted,
      learned,
      due,
      total,
      state,
      percent: total ? Math.round((100 * learned) / total) : 0,
    };
  };
}
type Info = Pick<Profile, "favorites" | "lines" | "recent">;
export function organizer(index: Index, p: Info) {
  const favorites = new Set(p.favorites);
  const recent = new Map(p.recent?.map((id, i) => [id, i]));
  const saved = new Map<string, Set<Color>>();
  for (const branch of p.lines) {
    for (const line of index.paths.get(branch.moves.join(" ")) ?? []) {
      const set = saved.get(line.id) ?? new Set<Color>();
      set.add(branch.color);
      saved.set(line.id, set);
    }
  }
  return { favorites, recent, saved };
}

// A small starting curriculum for a guest, not a statement about popularity.
// The player's own games and reviews take priority as soon as they exist.
const starts = [
  "e4 e5 Nf3 Nc6 Bc4",
  "e4 c5",
  "d4 d5 c4",
  "e4 c6",
  "e4 e6",
  "e4 e5 Nf3 Nc6 Bb5",
  "e4 c6 d4 d5 e5",
  "e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 a6",
  londonMain.moves.join(" "),
];
const starter = new Map(starts.map((san, i) => [san, i]));
export function browse(
  lines: readonly AtlasLine[],
  f: Filters,
  lang: Lang,
  elo: number,
  games: ReturnType<typeof openingGames>,
  progress: ReturnType<typeof masteryIndex>,
  saved: ReturnType<typeof organizer>,
) {
  const { favorites, recent, saved: personal } = saved;
  const level = elo < 1100 ? 1 : elo < 1700 ? 2 : 3;
  const rows = [];
  for (const line of lines) {
    if (f.color === "b" && line.moves.length < 2) continue;
    if (f.family && f.family !== line.family) continue;
    if (f.difficulty && Number(f.difficulty) !== line.difficulty) continue;
    if (f.group === "favorites" && !favorites.has(line.id)) continue;
    if (f.group === "recent" && !recent.has(line.id)) continue;
    if (
      f.group === "saved" &&
      !(f.color === "both" ? personal.has(line.id) : personal.get(line.id)?.has(f.color))
    )
      continue;
    const matches = games.rows.get(line.id) ?? [];
    const frequency = f.color === "both" ? matches.length : matches.filter((g) => g.color === f.color).length;
    if (f.group === "games" && !frequency) continue;
    const status = progress(line, f.color);
    if (f.progress && f.progress !== status.state) continue;
    const first = starter.get(line.moves.join(" "));
    const priority =
      (status.due ? 10000 : 0) +
      (favorites.has(line.id) ? 5000 : 0) +
      (frequency ? 1000 + frequency : 0) +
      (personal.has(line.id) ? 500 : 0) +
      (first === undefined ? 0 : 100 - first) -
      Math.abs(level - line.difficulty) * 5;
    rows.push({ line, frequency, status, priority });
  }
  const collator = new Intl.Collator(lang, { sensitivity: "base" });
  return rows.sort((a, b) => {
    if (f.order === "frequent") return b.frequency - a.frequency;
    if (f.order === "alphabetic") return collator.compare(title(a.line, lang), title(b.line, lang));
    if (f.order === "eco") return a.line.eco.localeCompare(b.line.eco);
    if (f.group === "recent") return (recent.get(a.line.id) ?? 0) - (recent.get(b.line.id) ?? 0);
    if (f.query.trim()) return a.line.moves.length - b.line.moves.length;
    return b.priority - a.priority;
  });
}

export type Trail = { moves: string[]; at: number };
export function branch(trail: Trail, san: string): Trail {
  if (trail.at >= maxPlies) return trail;
  if (trail.moves[trail.at] === san) return { ...trail, at: trail.at + 1 };
  return { moves: [...trail.moves.slice(0, trail.at), san], at: trail.at + 1 };
}
export function explore(index: Index, trail: Trail) {
  const positions = replay(trail.moves);
  const moves = trail.moves.slice(0, trail.at);
  const { fen, last } = positions[trail.at];
  const candidates = index.endpoints.get(positionKey(fen)) ?? [];
  const exact = index.paths.get(moves.join(" "))?.[0];
  const line = exact ?? candidates[0];
  return { fen, last, line, transposed: !!line && !exact, limited: trail.at >= maxPlies };
}

export function familyProgress(
  lines: readonly AtlasLine[],
  progress: ReturnType<typeof masteryIndex>,
  side: Color,
) {
  let learned = 0,
    total = 0,
    studied = 0,
    eligible = 0;
  for (const line of lines) {
    const row = progress(line, side);
    if (!row.total) continue;
    eligible++;
    if (row.attempted) studied++;
    learned += row.learned;
    total += row.total;
  }
  return { studied, eligible, learned, total, percent: total ? Math.round((learned * 100) / total) : 0 };
}

// Preserve the original sequence for exploration. In a personal study, stop at
// the learner's first verified correction. The rest belongs to another board.
export function repertoireAction(line: AtlasLine, color: Color, profile: Pick<Profile, "lang" | "lines">) {
  const critical = line.warnings.findIndex((warning, ply) => !!warning && (ply % 2 ? "b" : "w") === color);
  const replacement = line.warnings[critical]?.[0];
  const moves = replacement ? [...line.moves.slice(0, critical), replacement] : line.moves;
  const path = moves.join(" ");
  const saved = profile.lines.some((l) => l.color === color && l.moves.join(" ") === path);
  const capacity = profile.lines.length >= maxBranches;
  return {
    critical,
    replacement,
    saved,
    capacity,
    add() {
      if (capacity || saved) return profile.lines;
      const name = title(line, profile.lang) + (replacement ? " · " + replacement : "");
      return saveBranch(profile.lines, makeLine(name, color, moves));
    },
  };
}

export type ConceptQuestion = {
  line: AtlasLine;
  prompt: string;
  choices: string[];
  answer: string;
  explanation: string;
  arrow?: string;
};

function alternatives(index: Index, line: AtlasLine, lang: Lang) {
  // A transposed endpoint or a second label for one move order would make a poor distractor.
  const unique = (l: AtlasLine) =>
    index.paths.get(l.moves.join(" "))?.length === 1 &&
    index.endpoints.get(l.keys[l.moves.length])?.length === 1;
  if (!unique(line)) return [];
  const rows = [line];
  function add(candidate: AtlasLine) {
    if (rows.some((old) => title(candidate, lang) === title(old, lang)) || !unique(candidate)) return;
    rows.push(candidate);
  }
  const relatives = index.families.get(line.family) ?? [];
  const at = relatives.indexOf(line);
  for (let d = 1; d < relatives.length && rows.length < 3; d++) {
    if (relatives[at + d]) add(relatives[at + d]);
    if (rows.length < 3 && relatives[at - d]) add(relatives[at - d]);
  }
  if (rows.length < 3) {
    for (const candidate of index.byId.values()) {
      if (candidate.family !== line.family && candidate.moves[0] === line.moves[0]) add(candidate);
      if (rows.length === 3) break;
    }
  }
  if (rows.length < 3) {
    for (const candidate of index.byId.values()) {
      add(candidate);
      if (rows.length === 3) break;
    }
  }
  return rows;
}

function controlQuestion(line: AtlasLine, lang: Lang, elo: number) {
  const ply = line.moves.length - 1;
  const from = line.uci[ply]?.slice(2, 4) as Square | undefined;
  if (!from) return;
  const board = new Chess(line.fen);
  const moved = board.get(from);
  if (!moved) return;
  const controls = (s: Square) => board.attackers(s, moved.color).includes(from);
  const central = (s: Square) => (["d4", "d5", "e4", "e5"].includes(s) ? 3 : 0);
  const importance = (s: Square) => {
    const p = board.get(s);
    return central(s) + (p ? (p.color !== moved.color ? 4 : 2) : 0);
  };
  const answer = SQUARES.filter(controls).sort((a, b) => importance(b) - importance(a))[0];
  if (!answer) return;
  // Nearby squares make plausible alternatives. Exclude every other controlled square.
  const distance = (s: Square) =>
    Math.abs(s.charCodeAt(0) - answer.charCodeAt(0)) + Math.abs(+s[1] - +answer[1]);
  const others = SQUARES.filter((s) => s !== from && !controls(s))
    .sort((a, b) => distance(a) - distance(b))
    .slice(0, 2);
  if (others.length < 2) return;
  const en = lang === "en";
  const prompt = en
    ? `Which square does the piece on ${from} cover?`
    : `¿Qué casilla controla la pieza de ${from}?`;
  const target = board.get(answer);
  const detail =
    target?.color === moved.color
      ? en
        ? "The piece supports a friendly unit on "
        : "La pieza protege a otra de su bando en "
      : target
        ? en
          ? "The piece attacks "
          : "La pieza ataca "
        : en
          ? "The piece covers the empty square "
          : "La pieza controla la casilla vacía ";
  return {
    line,
    prompt,
    answer,
    choices: [answer, ...others],
    arrow: from + answer,
    explanation: detail + answer + ". " + teach(line, ply, lang, elo),
  };
}

// Both answers come from the position or the exact source path. This self-check never grades an FSRS card.
export function conceptQuestions(
  index: Index,
  line: AtlasLine,
  lang: Lang,
  elo: number,
  seed: number,
): ConceptQuestion[] {
  const pool = alternatives(index, line, lang);
  if (pool.length !== 3) return [];
  const control = controlQuestion(line, lang, elo);
  if (!control) return [];
  const challenge = pool[seed % 3];
  function shuffle<T>(values: T[], permutation: number) {
    const [a, b, c] = values;
    return [
      [a, b, c],
      [a, c, b],
      [b, a, c],
      [b, c, a],
      [c, a, b],
      [c, b, a],
    ][permutation % 6];
  }
  const answer = title(challenge, lang);
  return [
    {
      line: challenge,
      prompt:
        lang === "en"
          ? "Which catalog line ends with this move order?"
          : "¿Qué línea del catálogo termina con este orden de jugadas?",
      choices: shuffle(
        pool.map((candidate) => title(candidate, lang)),
        Math.floor(seed / 3),
      ),
      answer,
      explanation:
        challenge.eco + " · " + answer + ". " + teach(challenge, challenge.moves.length - 1, lang, elo),
    },
    { ...control, choices: shuffle(control.choices, Math.floor(seed / 18)) },
  ];
}
