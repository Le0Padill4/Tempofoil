import { Chess, DEFAULT_POSITION } from "chess.js";
import type { AtlasLine } from "../domain/eco";
import type { Color } from "../domain/courses";
import type { CourseFamily } from "./whiteCurriculum";

export type Branch = {
  line: AtlasLine;
  san: string;
  uci: string;
  fen: string;
  source: "book" | "correction" | "engine";
  next: Map<string, Branch>;
};
export type Extensions = Record<string, string[][]>;
type Exact = (moves: string[]) => AtlasLine[];

// Keep the actual order. A move that is part of many named lines still gets
// one ticket in the draw. Never resume a historical line after correcting it.
function extend(node: Branch, san: string, line: AtlasLine, source: "correction" | "engine") {
  const known = node.next.get(san);
  if (known) return known;
  const move = new Chess(node.fen).move(san, { strict: true });
  const child: Branch = { line, san, uci: move.lan, fen: move.after, source, next: new Map() };
  node.next.set(san, child);
  return child;
}

export function variationTree(group: CourseFamily, color: Color, exact: Exact) {
  const side = color === "w" ? 0 : 1;
  const root: Branch = {
    line: group.main,
    fen: DEFAULT_POSITION,
    san: "",
    uci: "",
    source: "book",
    next: new Map(),
  };
  const rows = new Set([group.main, ...group.lines]);
  // For example, Queen's Gambit Accepted is a different family, but is
  // reached through the exact Queen's Gambit position after 1.d4 d5 2.c4.
  for (const line of group.lines) {
    for (const child of exact(line.moves)) rows.add(child);
  }
  for (const line of rows) {
    let node = root;
    for (let i = 0; i < line.moves.length; i++) {
      const san = line.moves[i];
      const fix = line.warnings[i]?.[0];
      if (i % 2 === side && fix) {
        extend(node, fix, line, "correction");
        break;
      }
      let child = node.next.get(san);
      if (!child || child.source === "correction") {
        child = { line, san, uci: line.uci[i], fen: line.fens[i + 1], source: "book", next: new Map() };
        node.next.set(san, child);
      }
      node = child;
    }
  }
  // Do not draw a last move with no answer. At a dead end only, use the
  // catalog's separate Stockfish continuation, never label it as theory.
  function prepare(node: Branch, ply: number) {
    for (const child of node.next.values()) prepare(child, ply + 1);
    if (ply % 2 === side || !node.next.size) return;
    const playable = [...node.next.values()].some((child) => child.next.size);
    for (const child of node.next.values()) {
      if (child.next.size) continue;
      const reply = child.line.principal?.[0];
      if (!playable && reply && child.line.fen === child.fen) extend(child, reply, child.line, "engine");
      else node.next.delete(child.san);
    }
  }
  prepare(root, 0);
  // Which paths give the opponent no choice at all? Even when there is
  // a fork elsewhere, the learner might consistently choose another line.
  const narrow: Branch[] = [];
  function collect(node: Branch, ply: number) {
    if (!node.next.size) narrow.push(node);
    else if (ply % 2 === side || node.next.size === 1) {
      for (const child of node.next.values()) collect(child, ply + 1);
    }
  }
  collect(root, 0);
  return { root, narrow };
}

export function addPracticeReplies(tree: ReturnType<typeof variationTree>, extras: Extensions) {
  for (const end of tree.narrow) {
    for (const [move, ...answers] of extras[end.fen] ?? []) {
      const reply = extend(end, move, end.line, "engine");
      for (const answer of answers) extend(reply, answer, end.line, "engine");
    }
  }
}

// A shuffled bag per exact prefix. Exhaust the alternatives before
// repeating one, and avoid an immediate repeat at the cycle boundary.
export type Draws = Record<string, string[]>;
export function draw(node: Branch, path: string[], draws: Draws, random = Math.random) {
  const key = path.join(" ");
  const options = [...node.next.keys()];
  if (!options.length) throw new Error("No reply at end of line");
  if (options.length === 1) return options[0];
  const used = draws[key] ?? [];
  let pool = options.filter((move) => !used.includes(move));
  const reset = !pool.length;
  if (reset) pool = options.filter((move) => move !== used.at(-1));
  const move = pool[Math.floor(random() * pool.length)];
  draws[key] = reset ? [move] : [...used, move];
  return move;
}

export function walk(root: Branch, moves: string[]) {
  const path = [root];
  for (const san of moves) {
    const next = path.at(-1)?.next.get(san);
    if (!next) return;
    path.push(next);
  }
  return path;
}
