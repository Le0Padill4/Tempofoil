import data from "../../catalog/practice-replies.json";
import type { Color } from "../domain/courses";
import {
  addPracticeReplies,
  draw,
  variationTree,
  type Branch,
  type Draws,
} from "../application/variationTree";
import { exact, lessonLine } from "./eco";
import { bookFor } from "./whiteBook";

export function practiceFor(id: string, color: Color) {
  const selected = lessonLine(id);
  if (!selected) return;
  const group = bookFor(color).family(selected);
  const tree = variationTree(group, color, exact);
  addPracticeReplies(tree, data.replies);
  const key = "tempofoil:shuffle:" + color + ":" + group.main.id;
  // Only the draw history is shared between rounds, never the solution.
  let draws: Draws = {};
  try {
    const saved = JSON.parse(sessionStorage.getItem(key) ?? "{}");
    if (saved && typeof saved === "object" && Object.values(saved).every(Array.isArray)) draws = saved;
  } catch {
    /* In private mode the bag lives for this practice session. */
  }
  function reply(node: Branch, moves: string[]) {
    const move = draw(node, moves, draws);
    try {
      sessionStorage.setItem(key, JSON.stringify(draws));
    } catch {
      /* The current round remains usable. */
    }
    return move;
  }
  function reached(path: Branch[]) {
    for (let i = path.length - 1; i > 0; i--) {
      const current = path[i];
      if (current.source !== "book") continue;
      if (current.line.moves.length === i) return current.line;
      const named = exact(current.line.moves.slice(0, i)).find((l) => l.moves.length === i);
      if (named) return named;
    }
  }
  return {
    group,
    root: tree.root,
    reply,
    key,
    reached,
    lessonId: color === "w" ? (selected.sourceId ?? id) : id,
  };
}
