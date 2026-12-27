// Reproducible offline screen. Keep resumable raw searches outside the public tree.
import { spawn } from "node:child_process";
import { createInterface } from "node:readline";
import { appendFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { Chess } from "chess.js";
import assert from "node:assert/strict";
const { commit, nodes, rows } = JSON.parse(readFileSync("src/infrastructure/eco-data.json", "utf8"));
const engine = "stockfish-19-lite-single";
const version = "19.0.2";
assert.equal(JSON.parse(readFileSync("node_modules/stockfish/package.json")).version, version);
mkdirSync("output", { recursive: true });
const save = `output/catalog-${commit}-${version}-pv.ndjson`;
const key = (i) => nodes[i][3].split(" ").slice(0, 4).join(" ");
const first = new Map();
const positions = nodes.map((_, i) => {
  const k = key(i);
  if (!first.has(k)) first.set(k, i);
  return first.get(k);
});
const known = new Map(
  existsSync(save)
    ? readFileSync(save, "utf8")
        .trimEnd()
        .split("\n")
        .filter(Boolean)
        .map((row) => JSON.parse(row))
    : [],
);
function player() {
  const child = spawn(process.execPath, ["node_modules/stockfish/bin/" + engine + ".js"], {
    stdio: ["pipe", "pipe", "inherit"],
  });
  const lines = createInterface({ input: child.stdout })[Symbol.asyncIterator]();
  const send = (cmd) => child.stdin.write(cmd + "\n");
  send("uci\nsetoption name Hash value 1\nisready");
  async function search(i, depth, only = "") {
    const id = [i, depth, only].join("-");
    if (known.has(id)) return known.get(id);
    const fen = nodes[i][3];
    send(`ucinewgame\nposition fen ${fen}\ngo depth ${depth}${only ? " searchmoves " + only : ""}`);
    let result;
    while (true) {
      const { value: line, done } = await lines.next();
      if (done) throw Error("Incomplete search");
      const match = line.match(/^info depth (\d+) .* score (cp|mate) (-?\d+) .* pv (.+)/);
      if (match)
        result = [
          match[2] === "mate" ? Math.sign(+match[3]) * (30000 - Math.abs(+match[3])) : +match[3],
          match[4].split(" ")[0],
          match[4].split(" ").slice(0, 4),
        ];
      if (line.startsWith("bestmove")) {
        if (!result && new Chess(fen).isCheckmate()) result = [-30000, ""];
        assert.ok(result, `No evaluation ${i} ${line}`);
        if (only) assert.equal(result[1], only);
        known.set(id, result);
        appendFileSync(save, JSON.stringify([id, result]) + "\n");
        return result;
      }
    }
  }
  return { search, quit: () => send("quit") };
}
const workers = Array.from({ length: 3 }, player);
async function pool(jobs, fn) {
  let n = 0;
  await Promise.all(
    workers.map(async (w) => {
      while (n < jobs.length) {
        const index = n++;
        if (index % 500 === 0) console.log(index, jobs.length);
        await fn(jobs[index], w.search);
      }
    }),
  );
}
const san = (i, uci) =>
  uci
    ? new Chess(nodes[i][3]).move({ from: uci.slice(0, 2), to: uci.slice(2, 4), promotion: uci[4] }).san
    : "";
const screen = 10,
  verify = 14;
const principal = {};
const endings = new Set(rows.map((row) => positions[row.at(-1)]));
const general = {};
const flagged = {};
const sigmoid = (n) => 1 / (1 + Math.exp(-n / 210));
try {
  await pool([...first.values()], async (i, search) => {
    const [cp, move, pv = []] = await search(i, screen);
    if (endings.has(i)) {
      const board = new Chess(nodes[i][3]);
      principal[i] = pv.map(
        (uci) => board.move({ from: uci.slice(0, 2), to: uci.slice(2, 4), promotion: uci[4] }).san,
      );
    }
    general[i] = [cp, san(i, move)];
  });
  const checks = nodes.flatMap(([parent, san], i) => {
    if (!i) return [];
    return general[positions[parent]][1] !== san ? [i] : [];
  });
  await pool(checks, async (i, search) => {
    const [parent, , move] = nodes[i];
    const p = positions[parent];
    const [test] = await search(p, screen, move);
    const [headline] = general[p];
    if (headline - test < 100 && Math.abs(test) < 29000 && Math.abs(headline) < 29000) return;
    const [best, better] = await search(p, verify);
    if (better === move) return;
    const [score] = await search(p, verify, move);
    const mate = (score < -29000 && best >= -29000) || (best > 29000 && score <= 29000);
    if (mate || (best - score >= 155 && sigmoid(best) - sigmoid(score) >= 0.18))
      flagged[i] = [san(parent, better), best, score];
  });
  const packed = { commit, engine, version, screen, verify, positions, general, flagged, principal };
  writeFileSync("catalog/engine.json", JSON.stringify(packed) + "\n");
  console.log(
    "Checked",
    first.size,
    "positions,",
    checks.length,
    "candidates,",
    Object.keys(flagged).length,
    "corrections",
  );
} finally {
  for (const w of workers) w.quit();
}
