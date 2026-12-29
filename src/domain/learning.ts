import { catalogPlies, coverageDepth, repertoireDecisions } from "./opening-coverage";
import { extras } from "./extras";
import { Chess } from "chess.js";
import { DefaultScheduler, Rating, type DefaultSchedulerCard } from "ts-fsrs";
import { type Exercise, copy, book, puzzles, exerciseKey, questionKey, lineDrills, replay } from "./courses";
import { type Opening, positionKey } from "./eco";
import type { PersonalLine } from "./repertoire";
import type { Game } from "./game";
import type { Analysis, Assessment } from "./analysis";
const scheduler = await DefaultScheduler({
  version: "FSRS-7",
  desiredRetention: 0.9,
  enableFuzz: false,
  enableShortTerm: true,
  learningSteps: ["1m", "10m"],
  relearningSteps: ["10m"],
});
export type Memory = { demoMiss?: boolean; card: DefaultSchedulerCard; exercise: Exercise };
export type Attempt = {
  at: number;
  key: string;
  correct: boolean;
  assisted: boolean;
  masteryTest?: boolean;
  activeSeconds?: number;
  hinted?: boolean;
  retrieval?: "guided" | "assisted" | "independent" | "delayed";
  decision?: Pick<
    Exercise,
    "fen" | "solutions" | "objective" | "kind" | "source" | "ply" | "line" | "applied"
  > & { completed?: number };
  xp: number;
  due: boolean;
};
export type Study = { memory: Record<string, Memory>; history: Attempt[] };
export function day(timestamp: number) {
  const date = new Date(timestamp);
  return Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / 86400000;
}
export function progress(history: Attempt[], now: number) {
  const solved = history.filter((a) => a.correct && !a.assisted);
  const days = new Set(solved.map((a) => day(a.at)));
  const today = day(now);
  let streak = 0;
  for (let i = days.has(today) ? today : today - 1; days.has(i); i--) streak++;
  return {
    streak,
    xp: history.reduce((s, a) => s + a.xp, 0),
    today: new Set(solved.filter((a) => day(a.at) === today).map((a) => a.key)).size,
    solved: new Set(solved.map((a) => a.key)).size,
  };
}
export function review(state: Study, q: Exercise, correct: boolean, assisted: boolean, at: number): Study {
  const key = exerciseKey(q);
  const existing = state.memory[key];
  const previous = existing?.card;
  const due = !previous || +previous.dueAt <= at;
  const now = new Date(at);
  const grade = correct && !assisted ? Rating.Good : Rating.Again;
  // Extra practice before a due date cannot inflate stability or farm XP.
  // Following guidance is exposure, not a lapse. Preserve prior evidence on the same board.
  const retain = existing && correct && (assisted || !due);
  const memory = retain
    ? existing.demoMiss && !assisted
      ? { ...state.memory, [key]: { card: existing.card, exercise: existing.exercise } }
      : state.memory
    : {
        ...state.memory,
        [key]: {
          exercise: q,
          card: scheduler.review({ card: previous ?? scheduler.newCard({ now }), grade, now }).card,
        },
      };
  const xp = grade === Rating.Good && due ? 10 : 0;
  return {
    memory,
    history: [
      ...state.history,
      {
        at,
        key,
        correct,
        assisted,
        xp,
        due,
        decision: {
          fen: q.fen,
          solutions: [...q.solutions],
          objective: q.objective,
          kind: q.kind,
          source: q.source,
          ply: q.ply,
          line: q.line,
          applied: q.applied,
          completed: correct ? at : undefined,
        },
      },
    ],
  };
}
export function newMemory(exercise: Exercise, at: number): Memory {
  return { exercise, card: scheduler.newCard({ now: new Date(at) }) };
}
export function personalDrills(line: PersonalLine) {
  const title = copy(line.name, line.name);
  return lineDrills({
    ...line,
    title,
    branch: copy("My repertoire", "Mi repertorio"),
    idea: copy("Recall your saved move.", "Recuerda tu jugada guardada."),
    trap: title,
  }).map((q) => {
    const note = line.marks.find((m) => m.ply === q.ply)?.note;
    return { ...q, kind: "personal" as const, hint: note ? copy(note, note) : q.hint };
  });
}
const errorCache = new WeakMap<Assessment, { game: Game; q: Exercise }>();
export function fromError(game: Game, m: Assessment): Exercise | undefined {
  const memo = errorCache.get(m);
  if (memo?.game === game) return memo.q;
  if (!m.solutions.length || m.grade === "uncertain" || !m.depth || game.moves[m.ply - 1] !== m.san) return;
  const legal = new Chess(m.fen).moves();
  if (!m.solutions.every((s) => legal.includes(s))) return;
  const opponent = game.color === "w" ? game.black : game.white;
  const q: Exercise = {
    kind: "game",
    fen: m.fen,
    solutions: m.solutions,
    source: game.id,
    last: m.ply > 1 ? replay(game.moves.slice(0, m.ply - 1), game.fen).at(-1)?.lan : undefined,
    ply: m.ply - 1,
    title: ["optimal", "sound", "forced"].includes(m.grade)
      ? copy("Find a strong move", "Busca una buena jugada")
      : copy("Find a better move", "Busca una mejora"),
    detail: copy(
      "vs " + opponent + " • Move " + Math.ceil(m.ply / 2),
      "vs " + opponent + " • Jugada " + Math.ceil(m.ply / 2),
    ),
    hint: m.explanation,
  };
  errorCache.set(m, { game, q });
  return q;
}
export type Report = {
  game: Game;
  opening?: Opening;
  departure?: Exercise;
  covered: number;
  prepared?: number;
  total: number;
  errors: Assessment[];
  suggestion?: Exercise;
};
export type Recommendation = {
  exercise: Exercise;
  score: number;
  count: number;
  loss: number;
  depth: number;
  recent: number;
};
function index(drills: Exercise[]) {
  const map = new Map<string, Exercise[]>();
  for (const q of drills) {
    const k = positionKey(q.fen);
    map.set(k, [...(map.get(k) ?? []), q]);
  }
  return map;
}
const defaults = index(book);
const openingsByGame = new WeakMap<Game, ReturnType<typeof replay>>();
export function openingHistory(game: Game, limit = catalogPlies) {
  const cached = openingsByGame.get(game);
  const size = Math.min(game.moves.length, limit);
  if (cached && cached.length >= size) return cached.length === size ? cached : cached.slice(0, size);
  const moves = replay(game.moves.slice(0, size), game.fen);
  openingsByGame.set(game, moves);
  return moves;
}
export function reports(
  games: Game[],
  analyses: Record<string, Analysis>,
  lines: PersonalLine[],
  identify: (fens: string[]) => Opening | undefined,
): Report[] {
  const personal = index(lines.flatMap(personalDrills));
  const limit = coverageDepth(lines);
  const common = new Map<string, ReturnType<typeof replay>>();
  return games.map((game) => {
    const prefix = JSON.stringify([game.fen, game.moves.slice(0, limit)]);
    const moves = common.get(prefix) ?? openingHistory(game, limit);
    if (common.size < 128) common.set(prefix, moves);
    openingsByGame.set(game, moves);
    const opening = identify([game.fen, ...moves.map((m) => m.after)]);
    let departure: Exercise | undefined,
      suggestion: Exercise | undefined,
      covered = 0,
      prepared = 0,
      total = 0;
    for (const { ply: i, move: m, key } of repertoireDecisions(game, moves, personal)) {
      total++;
      if (personal.has(key)) prepared++;
      const options = personal.get(key) ?? defaults.get(key);
      if (!options) continue;
      const match = options.find((q) => q.solutions.includes(m.san));
      const q = match ?? options[0];
      suggestion = {
        ...q,
        fen: m.before,
        source: game.id,
        ply: i,
        last: moves[i - 1]?.lan,
        solutions: Array.from(new Set(options.flatMap((x) => x.solutions))),
      };
      if (match && personal.has(key)) covered++;
      else if (!match && !departure) departure = suggestion;
    }
    const errors =
      analyses[game.id]?.moves.filter(
        (m) =>
          m.color === game.color &&
          ["major", "mistake", "slip"].includes(m.grade) &&
          m.solutions.length > 0 &&
          !m.solutions.includes(m.san),
      ) ?? [];
    return { game, opening, departure, covered, prepared, total, errors, suggestion };
  });
}
export function rank(rows: Report[], memory: Study["memory"], now: number): Recommendation[] {
  const groups = new Map<string, Recommendation>();
  function add(q: Exercise, loss: number, depth: number, date: number) {
    const key = exerciseKey(q);
    const old = groups.get(key);
    if (old && old.loss >= loss) {
      old.count++;
      old.recent = Math.max(date, old.recent);
      return;
    }
    groups.set(key, {
      exercise: q,
      count: (old?.count ?? 0) + 1,
      score: 0,
      loss,
      depth,
      recent: Math.max(date, old?.recent ?? 0),
    });
  }
  for (const r of new Map(rows.map((row) => [row.game.id, row])).values()) {
    const seen = new Set<string>();
    for (const e of r.errors) {
      const q = fromError(r.game, e);
      if (q && !seen.has(exerciseKey(q))) {
        add(q, e.loss, e.depth, r.game.date);
        seen.add(exerciseKey(q));
      }
    }
    const q = r.departure ?? r.suggestion;
    if (q && !seen.has(exerciseKey(q)) && (q.ply ?? 0) > 0) add(q, 0, 0, r.game.date);
  }
  for (const [key, r] of groups) {
    const card = memory[key]?.card;
    const days = Math.max(0, (now - r.recent) / 86400000);
    r.score =
      (Math.log2(1 + r.count) * 10 +
        Math.min(40, r.loss) * Math.min(1, r.depth / 10) +
        10 / (1 + days / 30) +
        (r.exercise.kind === "personal" ? 6 : 0)) *
      (card && +card.dueAt > now ? 0.1 : 1);
  }
  return [...groups.values()].sort((a, b) => b.score - a.score);
}
export const dueList = (memory: Study["memory"], now: number) =>
  Object.values(memory)
    .filter((m) => +m.card.dueAt <= now)
    .sort((a, b) => +a.card.dueAt - +b.card.dueAt)
    .map((m) => m.exercise);
export function distinct(items: Exercise[]) {
  const seen = new Set<string>();
  return items.filter((q) => {
    const key = questionKey(q);
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}
export function workout(
  memory: Study["memory"],
  ranked: Recommendation[],
  count: number,
  now: number,
  planned: Exercise[] = [],
) {
  const due = dueList(memory, now);

  const priority = ranked.map((r) => r.exercise).filter((q) => !memory[exerciseKey(q)]);
  const practice = [...puzzles, ...extras];
  const challenge = practice[day(now) % practice.length];
  const pool = distinct([
    ...planned.slice(0, Math.ceil(count / 2)),
    ...priority,
    ...planned,
    book[2],
    book[3],
    challenge,
    book.find((q) => q.title.en === "Caro-Kann Defense") ?? book[0],
    ...practice,
    ...book.slice(4),
    ...book,
  ]);
  const fresh = pool.filter((q) => !memory[exerciseKey(q)]);
  const mixed = distinct([
    ...due.slice(0, Math.ceil(count * 0.6)),
    ...fresh.slice(0, Math.max(2, count - due.length)),
    ...due,
    ...fresh,
    ...pool,
  ]);
  return mixed.slice(0, count);
}
