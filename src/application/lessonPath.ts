import { Chess } from "chess.js";
import { copy, courses, lineDrills, type Color, type Exercise, type Lang } from "../domain/courses.ts";
import { positionKey, type AtlasLine } from "../domain/eco.ts";
import type { lesson } from "../domain/education.ts";

type Exact = (moves: string[]) => AtlasLine[];
type Teach = typeof lesson;
const modelMoves = new Set(
  courses.flatMap((course) => course.moves.map((_, i) => course.moves.slice(0, i + 1).join(" "))),
);
export function bookEstimate(fen: string, line?: AtlasLine) {
  if (!line) return;
  const index = line.keys.indexOf(positionKey(fen));
  const score = line.recommendations[index]?.[0];
  if (score !== undefined) return fen.split(" ")[1] === "w" ? score : -score;
}

export function matchingCourse(q: Pick<Exercise, "line">) {
  return courses.find((l) => l.id === q.line);
}

export function guidedFrom(
  q: Exercise,
  line: AtlasLine | undefined,
  exact: Exact,
  teach: Teach,
  elo: number,
) {
  const course = matchingCourse(q);
  const color = new Chess(q.fen).turn();
  if (line) return teach(line, color, "guided", elo);
  if (!course) return [];
  // Start with the named opening the daily position defines, before its longer branches.
  const moves = course.moves.slice(0, (q.ply ?? 0) + 1);
  const named = exact(moves).find((l) => l.moves.length === moves.length);
  return named ? teach(named, color, "guided", elo) : lineDrills(course);
}

// If a second accepted move leads to a different opening, the recap and its
// follow-up lesson must reference that line. Never name an unreached variation.
export function recapLine(
  q: Exercise,
  line: AtlasLine | undefined,
  chosen: string | undefined,
  exact: Exact,
) {
  if (!line || !q.applied || !chosen || !q.solutions.includes(chosen) || q.ply === undefined) return line;
  const path = [...line.moves.slice(0, q.ply), chosen];
  return (
    exact(path).find((candidate) => candidate.moves.length === path.length) ??
    (line.moves[q.ply] === chosen && line.moves.length === path.length ? line : undefined)
  );
}

export function tacticalFeedback(q: Pick<Exercise, "fen">, answer: string, lang: Lang) {
  const board = new Chess(q.fen);
  board.move(answer);
  const mate = board.moves().find((move) => move.endsWith("#"));
  if (mate)
    return lang === "es"
      ? "El rival puede dar mate con " + mate + ". Busca cómo evitarlo."
      : "Your opponent can mate with " + mate + ". Find a way to prevent it.";
}

export function alternative(
  q: Pick<Exercise, "line" | "ply" | "order">,
  line: AtlasLine | undefined,
  answer: string,
  lang: Lang,
  exact: Exact,
) {
  const path = q.order ?? (line ?? matchingCourse(q))?.moves;
  if (!path || q.ply === undefined) return;
  const moves = [...path.slice(0, q.ply), answer];
  const possible = exact(moves);
  const named = possible.find((candidate) => candidate.moves.length === moves.length);
  if (!named)
    return possible.length
      ? copy(
          "This legal move starts another book line. Try the one you studied.",
          "La jugada es legal y abre otra línea del libro. Busca la que estudiaste.",
        )[lang]
      : undefined;
  return lang === "es"
    ? "La jugada es legal. Has entrado en otra variante (" + named.nameEs + ")."
    : "This move is legal. You reached another line, " + named.name + ". Try again.";
}

// Rank only real, ordered continuations. A transposition by itself is not a
// changed opponent reply. Never practise a flagged historical move as a target.
export function applyLine(
  items: Exercise[],
  line: AtlasLine | undefined,
  exact: Exact,
  teach: Teach,
  elo: number,
) {
  const first = items[0];
  const course = matchingCourse(first);
  const source = line ?? course;
  if (!source) return [];
  const color: Color = new Chess(first.fen).turn();
  const moves = source.moves;
  const last = items.at(-1)?.ply ?? 0;
  const contrast = (q: Exercise, reply: string, before?: string) => {
    const detail = before
      ? copy("Previously " + before + " · Now " + reply, "Antes " + before + " · Ahora " + reply)
      : copy("Opponent played " + reply, "El rival jugó " + reply);
    return [
      {
        ...q,
        applied: true,
        title: before
          ? copy("A different reply", "Otra respuesta del rival")
          : copy("One move further", "Una jugada más"),
        detail,
      },
    ];
  };
  // In curated courses use the paired model variation (e.g. …Bc5 vs …Nf6).
  if (course) {
    for (const candidate of courses) {
      if (candidate.title.en !== course.title.en || candidate.color !== color) continue;
      const index = moves.findIndex((move, i) => candidate.moves[i] !== move);
      if (index < 0 || !candidate.moves[index + 1] || moves[index + 1] === candidate.moves[index + 1])
        continue;
      const q = lineDrills(candidate).find((item) => item.ply === index + 1);
      if (q) return contrast(q, candidate.moves[index], moves[index]);
    }
  }
  // Extend short seed lines by one decision. For longer lines change the
  // most recent reply that actually changes the learner's decision.
  const turns = items
    .map((q) => (q.ply ?? 0) - 1)
    .filter((i) => i >= 0)
    .reverse();
  // Include the opponent's final reply even when the learner had no further
  // turn on the selected line. Prefer a close contrast over a random opening.
  if (!first.applied && (last + 2 === moves.length || items.length <= 3)) turns.unshift(last + 1);
  else turns.push(last + 1);
  for (const i of turns) {
    if (line?.warnings.some((w, n) => w && n < i && n % 2 === last % 2)) continue;
    const candidates = exact(moves.slice(0, i)).filter(
      (l) =>
        l.moves[i + 1] && l.moves[i] !== moves[i] && l.moves[i + 1] !== moves[i + 1] && !l.warnings[i + 1],
    );
    const count = new Map<string, number>();
    const pairs = new Map<string, number>();
    for (const candidate of candidates) {
      const reply = candidate.moves[i];
      count.set(reply, (count.get(reply) ?? 0) + 1);
      const pair = reply + " " + candidate.moves[i + 1];
      pairs.set(pair, (pairs.get(pair) ?? 0) + 1);
    }
    // Breadth is a tie-breaker for well documented continuations, not play frequency.
    let high = -Infinity;
    let choice: AtlasLine | undefined;
    for (const candidate of candidates) {
      const reply = candidate.moves[i];
      const response = candidate.moves[i + 1];
      const engine = candidate.recommendations[i + 1]?.[1];
      const score =
        2 * Math.log2(count.get(reply) ?? 1) +
        2 * Math.log2(pairs.get(reply + " " + response) ?? 1) +
        (elo < 1600 && modelMoves.has(candidate.moves.slice(0, i + 2).join(" ")) ? 9 : 0) +
        (reply === line?.recommendations[i]?.[1] ? 3 : 0) +
        (candidate.family === line?.family ? 3 : 0) +
        (response === engine ? 4 : 0) -
        (engine === moves[i + 1] ? 2 : 0) -
        (candidate.warnings[i] ? 9 : 0) -
        (candidate.moves.length - i - 2) * 0.08;
      if (score > high) {
        high = score;
        choice = candidate;
      }
    }
    if (!choice) continue;
    const q = teach(choice, color, "recall", elo).find((q) => q.ply === i + 1);
    if (!q || items.some((item) => positionKey(item.fen) === positionKey(q.fen))) continue;
    const board = new Chess(q.fen);
    const best = choice.recommendations[i + 1]?.[1];
    if (q.solutions[0].endsWith("#")) q.solutions = board.moves().filter((m) => m.endsWith("#"));
    else if (best && !q.solutions.includes(best) && board.moves().includes(best)) q.solutions.push(best);
    return contrast(q, choice.moves[i], moves[i]);
  }
  return (line ? teach(line, color, "puzzle", elo) : items.slice(-1)).map((q) => ({ ...q, applied: true }));
}
