// Deterministic Stockfish wrapper for content verification. One search per position.
import { spawn } from "node:child_process";
import { createInterface } from "node:readline";
import { Chess } from "chess.js";

export const engineName = "stockfish-19-lite-single";
export function createEngine() {
  const child = spawn(process.execPath, ["node_modules/stockfish/bin/" + engineName + ".js"], {
    stdio: ["pipe", "pipe", "inherit"],
  });
  const lines = createInterface({ input: child.stdout })[Symbol.asyncIterator]();
  const send = (cmd) => child.stdin.write(cmd + "\n");
  send("uci\nsetoption name Hash value 32\nsetoption name UCI_ShowWDL value true\nisready");
  let tail = Promise.resolve();
  async function run(fen, depth, multipv, only) {
    const board = new Chess(fen);
    const sign = board.turn() === "w" ? 1 : -1;
    const count = Math.min(multipv, only ? 1 : board.moves().length);
    send(
      `ucinewgame\nsetoption name MultiPV value ${count}\nposition fen ${fen}\ngo depth ${depth}${only ? " searchmoves " + only : ""}`,
    );
    const best = new Map();
    let reached = 0;
    while (true) {
      const { value: line, done } = await lines.next();
      if (done) throw Error("Engine stopped");
      if (line.startsWith("bestmove")) break;
      const m =
        /^info depth (\d+) .*?multipv (\d+) score (cp|mate) (-?\d+) (?:wdl (\d+) (\d+) (\d+) )?.*? pv (.+)$/.exec(
          line,
        );
      if (!m || /upperbound|lowerbound/.test(line)) continue;
      reached = +m[1];
      const b = new Chess(fen);
      const pv = m[8]
        .trim()
        .split(" ")
        .slice(0, 9)
        .map((u) => b.move({ from: u.slice(0, 2), to: u.slice(2, 4), promotion: u[4] }).san);
      const wdl = m[5] && [+m[5], +m[6], +m[7]];
      best.set(+m[2], {
        san: pv[0],
        cp: m[3] === "mate" ? sign * Math.sign(+m[4] || -1) * 10000 : sign * +m[4],
        ...(m[3] === "mate" ? { mate: sign * +m[4] } : {}),
        ...(wdl ? { wdl: sign === 1 ? wdl : [wdl[2], wdl[1], wdl[0]] } : {}),
        pv,
      });
    }
    return { fen, depth: reached, lines: [...best.entries()].sort((l, r) => l[0] - r[0]).map((e) => e[1]) };
  }
  return {
    search(fen, depth = 16, multipv = 5, only) {
      const job = tail.then(() => run(fen, depth, multipv, only));
      tail = job.catch(() => {});
      return job;
    },
    close() {
      child.stdin.end("quit\n");
      child.kill();
    },
  };
}

const pause = (ms) => new Promise((r) => setTimeout(r, ms));
/** Exact result for seven units or fewer, from the public Lichess tablebase. Only the position is sent. */
export async function tablebase(fen) {
  for (let i = 0; i < 5; i++) {
    const res = await fetch("https://tablebase.lichess.ovh/standard?fen=" + fen.replaceAll(" ", "_"));
    if (res.ok) {
      const data = await res.json();
      await pause(150);
      return {
        category: data.category,
        dtm: data.dtm,
        moves: data.moves.map((m) => ({ san: m.san, category: m.category, dtm: m.dtm, dtz: m.dtz })),
      };
    }
    await pause(res.status === 429 ? 30000 : 1500);
  }
  throw Error("Tablebase unavailable for " + fen);
}
export const unitCount = (fen) => fen.split(" ")[0].replace(/[\d/]/g, "").length;
