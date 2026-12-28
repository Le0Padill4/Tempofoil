// Offline training supplement. No additions to the Lichess database.
import { spawn } from "node:child_process";
import { createInterface } from "node:readline";
import { readFileSync, writeFileSync } from "node:fs";
import { Chess } from "chess.js";
import { createServer } from "vite";
import assert from "node:assert/strict";

const runner = await createServer({
  configFile: false,
  server: { middlewareMode: true, hmr: false, watch: null },
  optimizeDeps: { noDiscovery: true },
});
const positions = new Set();
try {
  const load = (name) => runner.ssrLoadModule("/src/" + name + ".ts");
  const { bookFor } = await load("infrastructure/whiteBook");
  const { variationTree } = await load("application/variationTree");
  const { exact } = await load("infrastructure/eco");
  for (const color of ["w", "b"]) {
    for (const group of bookFor(color).families) {
      const { narrow } = variationTree(group, color, exact);
      for (const end of narrow) positions.add(end.fen);
    }
  }
} finally {
  await runner.close();
}

const version = "19.0.2";
assert.equal(JSON.parse(readFileSync("node_modules/stockfish/package.json")).version, version);
const depth = 13;
const queue = [...positions];
const replies = {};
async function worker() {
  const child = spawn(process.execPath, ["node_modules/stockfish/bin/stockfish-19-lite-single.js"], {
    stdio: ["pipe", "pipe", "inherit"],
  });
  const lines = createInterface({ input: child.stdout })[Symbol.asyncIterator]();
  const send = (s) => child.stdin.write(s + "\n");
  send("uci\nsetoption name Hash value 4\nsetoption name MultiPV value 3\nisready");
  async function search(fen) {
    send("ucinewgame\nposition fen " + fen + "\ngo depth " + depth);
    const result = [];
    while (true) {
      const { done, value } = await lines.next();
      if (done) throw Error("Incomplete search");
      const m = value.match(/^info depth (\d+) .* multipv (\d+) score (cp|mate) (-?\d+) .* pv (\S+)/);
      if (m && +m[1] === depth)
        result[+m[2] - 1] = {
          score: m[3] === "mate" ? Math.sign(+m[4]) * (30000 - Math.abs(+m[4])) : +m[4],
          move: new Chess(fen).move(m[5]),
        };
      if (value.startsWith("bestmove")) return result;
    }
  }
  try {
    while (queue.length) {
      const fen = queue.shift();
      const choices = await search(fen);
      const options = [];
      for (const { move, score } of choices) {
        if (new Chess(move.after).isGameOver() || (options.length >= 2 && choices[0].score - score > 100))
          continue;
        const answers = await search(move.after);
        assert(answers.length);
        options.push([
          move.san,
          ...answers.filter((a) => answers[0].score - a.score <= 35).map((a) => a.move.san),
        ]);
      }
      if (options.length < 2) console.log("Limited replies", fen, options);
      replies[fen] = options;
      if (Object.keys(replies).length % 10 === 0) console.log(Object.keys(replies).length, positions.size);
    }
  } finally {
    send("quit");
  }
}
await Promise.all([worker(), worker(), worker()]);
writeFileSync(
  "catalog/practice-replies.json",
  JSON.stringify({
    version,
    depth,
    replies: Object.fromEntries([...positions].map((key) => [key, replies[key]])),
  }) + "\n",
);
