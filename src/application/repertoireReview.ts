import { Chess } from "chess.js";
import { type AtlasLine, positionKey } from "../domain/eco";
import { copy, type Exercise } from "../domain/courses";
import type { Analysis } from "../domain/analysis";

// A private annotation and its historical moves stay editable and exportable.
// The learner rehearses a correction only when we have evidence for it.
export function corrections(lines: AtlasLine[], reviews: Record<string, Analysis>) {
  const known = new Map<string, { best: string; depth: number }>();
  function note(key: string, san: string, best: string, depth: number) {
    const id = key + "/" + san;
    if (best && best !== san && (known.get(id)?.depth ?? 0) < depth) known.set(id, { best, depth });
  }
  for (const line of lines)
    line.warnings.forEach((warning, i) => {
      if (warning) note(line.keys[i], line.moves[i], warning[0], line.verify);
    });
  for (const review of Object.values(reviews))
    for (const move of review.moves)
      if ((move.grade === "major" || move.classification === "miss") && move.solutions.includes(move.best))
        note(positionKey(move.fen), move.san, move.best, move.depth);

  return (q: Exercise): Exercise => {
    if (q.kind !== "personal" || q.solutions.length !== 1) return q;
    const original = q.solutions[0];
    const recommendation = known.get(positionKey(q.fen) + "/" + original);
    const board = new Chess(q.fen);
    if (recommendation && board.moves().includes(recommendation.best)) {
      const { best, depth } = recommendation;
      return {
        ...q,
        solutions: [best],
        detail: copy("Improve on your saved move", "Mejora tu jugada guardada"),
        hint: copy(
          "At depth " + depth + ", Stockfish prefers " + best + " to " + original + ".",
          "A profundidad " + depth + ", Stockfish prefiere " + best + " a " + original + ".",
        ),
      };
    }
    const allowsMate = (san: string) => {
      board.move(san);
      const mate = board.moves().find((m) => m.endsWith("#"));
      board.undo();
      return mate;
    };
    const mate = allowsMate(original);
    if (!mate) return q;
    const safe = board.moves().filter((san) => !allowsMate(san));
    if (!safe.length) return q;
    return {
      ...q,
      solutions: safe,
      detail: copy("Prevent mate in one", "Evita el mate en una"),
      hint: copy(
        original + " allows " + mate + ". Stop the immediate threat.",
        original + " permite " + mate + ". Evita la amenaza inmediata.",
      ),
    };
  };
}
