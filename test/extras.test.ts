import { Chess } from "chess.js";
import { expect, test } from "vitest";
import { extras } from "../src/domain/extras";
import { exerciseKey } from "../src/domain/courses";

// Verify the full complement of optimal replies against the recorded WDL partitions.
// The other two columns list moves that draw or lose for the *original* player.
const proof = [
  ["win", "", "Ne3 Nf6+ Nc3 Nb4 Nb6 Kg1 Kg2 Kg3 Kh3 f5 Ne7 Kh1"],
  ["win", "", "Rf1+ Rg3 Rg4 Rg6 Rb1 Rh1 Rd1 Rg2 Kg5 Re1 Rc1 Ra1 Rg8 Kh5 Rg5 Kh7"],
  ["draw", "", "Kc3 Kc2 Bb5 Kb2 Kb4 Bg2+ Bd3 Ka4 Bh3 Ba6 Ka2 Ka3 Be2"],
  ["win", "Nc5+", "Ra3 Nb2+ Ra2 Re1 Nc3+ Rf1 Kh2 Rc1 Kg1 Kg2 Rb1 Rd1 Rg1"],
  ["win", "Kd3 Kf3 Kd4 Kf4", ""],
  ["draw", "", "Kd6 Ke6 Kc5 Kc6 Kc4"],
  ["draw", "", "Kd8 Kf8"],
  ["draw", "", "Kf4 Kg4 Kg5 Kf6 Kg6"],
  ["win", "a3 Kg1 Kg2 Kh2", ""],
  ["win", "c8=Q c8=B c8=N+ Kb5 Kc5 Kd5", ""],
];
test("the Syzygy outcome partitions cover every legal move exactly once", () => {
  expect(extras).toHaveLength(proof.length);
  expect(new Set(extras.map(exerciseKey)).size).toBe(extras.length);
  extras.forEach((exercise, i) => {
    const game = new Chess(exercise.fen);
    const [, ties, losses] = proof[i];
    const partition = [...exercise.solutions, ...ties.split(" "), ...losses.split(" ")].filter(Boolean);
    expect(partition.sort(), exercise.title.en).toEqual(game.moves().sort());
    for (const solution of exercise.solutions) {
      const board = new Chess(exercise.fen);
      board.move(solution, { strict: true });
      expect(board.isGameOver()).toBe(false);
    }
  });
});
test("every legal reply to each checking tactic permits immediate queen capture", () => {
  for (const q of extras.filter((q) => q.kind === "tactic")) {
    const game = new Chess(q.fen);
    game.move(q.solutions[0]);
    expect(game.inCheck()).toBe(true);
    for (const reply of game.moves()) {
      game.move(reply);
      expect(
        game.moves({ verbose: true }).some((m) => m.captured === "q"),
        q.title.en,
      ).toBe(true);
      game.undo();
    }
  }
});
test("rook underpromotion avoids stalemate", () => {
  const last = extras.at(-1);
  const board = new Chess(last?.fen);
  board.move("c8=Q");
  expect(board.isStalemate()).toBe(true);
  board.undo();
  board.move("c8=R");
  expect(board.moves()).toEqual(["Ka6"]);
});
if (process.env.VERIFY_SYZYGY === "1") {
  test("refresh exact win, draw and loss proof from public tablebases", async () => {
    for (const [i, q] of extras.entries()) {
      const result = await fetch(`https://tablebase.lichess.ovh/standard?fen=${q.fen.replaceAll(" ", "_")}`, {
        signal: AbortSignal.timeout(8000),
      });
      expect(result.ok).toBe(true);
      const data = (await result.json()) as { category: string; moves: { san: string; category: string }[] };
      const [goal, ties, losses] = proof[i];
      expect(data.category).toBe(goal);
      const replies = (category: string) =>
        data.moves
          .filter((m) => m.category === category)
          .map((m) => m.san)
          .sort();
      // API child outcomes are from the opponent's perspective.
      expect(replies("loss")).toEqual(goal === "win" ? [...q.solutions].sort() : []);
      expect(replies("draw")).toEqual(
        goal === "draw" ? [...q.solutions].sort() : ties.split(" ").filter(Boolean).sort(),
      );
      expect(replies("win")).toEqual(losses.split(" ").filter(Boolean).sort());
      await new Promise((resolve) => setTimeout(resolve, 1000));
    }
  }, 100000);
}
