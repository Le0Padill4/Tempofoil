import { test, expect } from "vitest";
import { Chess } from "chess.js";
import {
  addPracticeReplies,
  variationTree,
  walk,
  draw,
  type Draws,
  type Branch,
} from "../src/application/variationTree";
import { exact } from "../src/infrastructure/eco";
import { bookFor } from "../src/infrastructure/whiteBook";
import { practiceFor } from "../src/infrastructure/variationPractice";
import { copy, exerciseKey, type Exercise } from "../src/domain/courses";
import { review } from "../src/domain/learning";
import { initial, migrate } from "../src/application/profile";
import { replies } from "../catalog/practice-replies.json";

test("London accepts different player decisions and shuffles each fork independently", () => {
  const practice = practiceFor("c10facbb8c987e48", "w");
  if (!practice) throw Error();
  const { root } = practice;
  const first = root.next.get("d4");
  if (!first) throw Error();
  const bag: Draws = {};
  const cycle = () => Array.from(first.next, () => draw(first, ["d4"], bag, () => 0.8));
  const a = cycle(),
    b = cycle();
  expect(new Set(a)).toEqual(new Set(["d5", "Nf6", "g6"]));
  expect(new Set(b)).toEqual(new Set(a));
  expect(b[0]).not.toBe(a.at(-1));
  expect(walk(root, ["d4", "d5", "Bf4", "c5", "dxc5"])).toBeDefined();
  expect(walk(root, ["d4", "d5", "Nf3", "Nf6", "Bf4"])).toBeDefined();
  expect(walk(root, ["d4", "g6", "Bf4"])).toBeUndefined();
  expect(walk(root, ["d4", "d5", "Nf3"])?.at(-1)?.next.size).toBeGreaterThan(1);
  expect(walk(root, ["b4"])).toBeUndefined();
});
test("Caro-Kann accepts the advance, exchange and knight branches as Black", () => {
  const p = practiceFor("5d2a5d448cc921a3", "b");
  if (!p) throw Error();
  const start = ["e4", "c6", "d4", "d5"];
  for (const moves of [
    ["e5", "Bf5"],
    ["exd5", "cxd5"],
    ["Nd2", "dxe4"],
  ])
    expect(walk(p.root, [...start, ...moves])).toBeDefined();
  const duras = practiceFor("e3a0ba24f855d474", "b");
  expect(duras?.root.next.get("e4")?.next.has("f5")).toBe(false);
  expect(duras?.root.next.get("e4")?.next.get("e5")?.source).toBe("correction");
});
test("First-attempt memory stays separate across courses, round trips and cannot farm XP", () => {
  const p = initial("es");
  const label = copy("London", "Londres");
  const q: Exercise = {
    kind: "opening",
    title: label,
    detail: label,
    hint: label,
    fen: new Chess().fen(),
    solutions: ["d4"],
    line: "shuffle-c10facbb8c987e48",
    ply: 0,
  };
  expect(exerciseKey(q)).not.toEqual(exerciseKey({ ...q, line: "shuffle-other" }));
  const first = review(p.study, q, true, false, 100000);
  const again = review(first, q, true, false, 101000);
  expect(again.history.map((h) => h.xp)).toEqual([10, 0]);
  expect(migrate({ ...p, study: again }).study).toEqual(again);
});
test("Both colors have legal, answerable and genuinely varied paths throughout the catalog", () => {
  const seen = new Set<string>();
  const verified = new Set<string>();
  const failures: string[] = [];
  for (const color of ["w", "b"] as const) {
    const side = color === "w" ? 0 : 1;
    for (const group of bookFor(color).families) {
      const tree = variationTree(group, color, exact);
      for (const end of tree.narrow) seen.add(end.fen);
      addPracticeReplies(tree, replies);
      const scan = (node: Branch, ply: number, branched: boolean) => {
        const opponent = ply % 2 !== side;
        if (!node.next.size && (!opponent || !branched))
          failures.push(group.key + " " + color + " " + node.fen);
        for (const child of node.next.values()) {
          const k = node.fen + " " + child.san + " " + child.fen;
          if (!verified.has(k)) {
            const move = new Chess(node.fen).move(child.san, { strict: true });
            if (move.after !== child.fen || move.lan !== child.uci) failures.push(k);
            verified.add(k);
          }
          if (!opponent && child.source === "book" && child.line.warnings[ply]) failures.push(child.line.id);
          scan(child, ply + 1, branched || (opponent && node.next.size > 1));
        }
      };
      scan(tree.root, 0, false);
    }
  }
  expect(failures).toEqual([]);
  expect(new Set(Object.keys(replies))).toEqual(seen);
}, 30000);
