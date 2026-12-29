import { spawn } from "node:child_process";
import { createInterface } from "node:readline";
import { appendFileSync, readFileSync, existsSync, mkdirSync } from "node:fs";
import { createHash } from "node:crypto";
import { Chess } from "chess.js";
import assert from "node:assert/strict";
export const version = "19.0.2";
const bin = "node_modules/stockfish/bin/stockfish-19-lite-single";
assert.equal(JSON.parse(readFileSync("node_modules/stockfish/package.json")).version, version);
export const hash = (value) => createHash("sha256").update(value).digest("hex");
export const engineHash = hash(readFileSync(bin + ".wasm"));
const dir = "output/personal";
mkdirSync(dir, { recursive: true });
const log = dir + "/sf-" + engineHash.slice(0, 12) + "-3.ndjson";
const cache = new Map();
if (existsSync(log))
  for (const row of readFileSync(log, "utf8").split("\n").filter(Boolean)) {
    const [key, list] = JSON.parse(row);
    cache.set(key, list);
  }
export const stats = () => ({ cached: cache.size });
export function worker() {
  const child = spawn(process.execPath, [bin + ".js"], { stdio: ["pipe", "pipe", "inherit"] });
  const lines = createInterface({ input: child.stdout })[Symbol.asyncIterator]();
  const send = (s) => child.stdin.write(s + "\n");
  send("uci\nsetoption name Hash value 4\nsetoption name MultiPV value 3\nisready");
  async function search(moves, depth = 8, only = "") {
    const key = depth + ":" + moves.join(" ") + ":" + only;
    if (cache.has(key)) return cache.get(key);
    const job = (async () => {
      send(
        "ucinewgame\nposition startpos" +
          (moves.length ? " moves " + moves.join(" ") : "") +
          "\ngo depth " +
          depth +
          (only ? " searchmoves " + only : ""),
      );
      const list = [];
      while (true) {
        const { value: line, done } = await lines.next();
        if (done) throw Error("Stockfish interrupted");
        const m = line.match(/^info depth (\d+) .* multipv (\d+) score (cp|mate) (-?\d+) nodes .* pv (.+)/);
        if (m && +m[1] === depth)
          list[+m[2] - 1] = [
            m[3] === "mate" ? Math.sign(+m[4]) * (30000 - Math.abs(+m[4])) : +m[4],
            ...m[5].trim().split(" ").slice(0, 4),
          ];
        if (line.startsWith("bestmove")) {
          if (!list.length && line.includes("(none)")) return [];
          assert(list.length && list[0][1] === line.split(" ")[1], JSON.stringify({ line, key, list }));
          assert(!only || list[0][1] === only);
          appendFileSync(log, JSON.stringify([key, list]) + "\n");
          return list;
        }
      }
    })();
    cache.set(key, job);
    const list = await job;
    cache.set(key, list);
    return list;
  }
  return { search, stop: () => send("quit") };
}
export async function pool(jobs, fn) {
  const workers = Array.from({ length: +process.env.SF_WORKERS || 6 }, worker);
  let i = 0;
  try {
    await Promise.all(
      workers.map(async (w) => {
        while (i < jobs.length) {
          const j = i++;
          await fn(jobs[j], w.search, j);
          if (j % 200 === 0) console.log(new Date().toISOString(), j, jobs.length, stats());
        }
      }),
    );
  } finally {
    for (const w of workers) w.stop();
  }
}
if (process.argv.includes("--warm")) {
  const { nodes } = JSON.parse(readFileSync("src/infrastructure/eco-data.json"));
  const paths = [[]];
  for (const [parent, , uci] of nodes.slice(1)) paths.push([...paths[parent], uci]);
  await pool(paths, async (path, search, i) => {
    const board = new Chess(nodes[i][3]);
    if (!board.isGameOver()) await search(path, 9);
  });
}
