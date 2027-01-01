// Run under Node 24. The optional local archive cache is gitignored. No
// usernames, links, PGNs or individual records belong in the published model.
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { isMainThread, parentPort, workerData } from "node:worker_threads";
import { Chess } from "chess.js";
import { quality, referenceSpeed } from "../../src/domain/rating-quality.ts";
import { records } from "./archives.mjs";

export const months = ["2025-09", "2026-02", "2026-06", "2026-11"];
export const offsets = [0, 9100000000, 17700000000];
const size = 32 * 1024 * 1024;
export const blocks = months.flatMap((month) => offsets.map((offset) => ({ month, offset })));
// Additional blocks for the comparatively rare classical time controls.
export const classical = months.flatMap((month) =>
  [4200000000, 13500000000, 22100000000].map((offset) => ({ month, offset, only: "classical" })),
);
// These extra slices have never been used for training, calibration or selecting
// clock features. Test them last, excluding both players of every previous row.
export const confirmation = [
  ...[2300000000, 6200000000, 14700000000].map((offset) => ({ month: "2026-11", offset })),
  ...[5900000000, 11300000000, 19000000000, 3500000000, 20400000000].map((offset) => ({
    month: "2026-11",
    offset,
    only: "classical",
  })),
];

// Later November blocks are reserved for reporting the locked procedure.
// Do not tune on these rows or reuse anyone in the previous four subsets.
export const heldOut = [
  ...[23500000000, 26400000000, 29700000000].map((offset) => ({ month: "2026-11", offset })),
  ...[23900000000, 24800000000, 25900000000, 27500000000, 28700000000, 30100000000].map((offset) => ({
    month: "2026-11",
    offset,
    only: "classical",
  })),
];
// Version 2: a separate audit after the five original groups. The two
// extra blocks never select a model or contribute to its displayed error.
export const audit = [8600000000, 16000000000].map((offset) => ({ month: "2026-11", offset }));
export const archive = (month) =>
  "https://database.lichess.org/standard/lichess_db_standard_rated_" + month + ".pgn.zst";
const digest = (value) => createHash("sha256").update(value).digest("hex");
async function data(month, offset) {
  if (process.env.RATING_CACHE)
    return readFileSync(process.env.RATING_CACHE + "/" + month + "-" + offset + ".zst");
  const response = await fetch(archive(month), {
    headers: { Range: "bytes=" + offset + "-" + (offset + size - 1) },
    signal: AbortSignal.timeout(240000),
  });
  assert.equal(response.status, 206);
  return Buffer.from(await response.arrayBuffer());
}

export function whiteEvaluation(san, ply, value) {
  // The terminal #0 has no sign. Its winner is the side that just moved.
  if (san.endsWith("#")) return ply % 2 ? 10000 : -10000;
  if (!value) return;
  const mate = value.startsWith("#"),
    n = Number(mate ? value.slice(1) : value);
  if (!Number.isFinite(n) || (mate && n === 0)) return;
  return mate ? Math.sign(n) * 10000 : Math.round(n * 100);
}

export function tagged(pgn, month) {
  const [tags, moves] = pgn.trim().split(/\n\n/);
  if (!moves?.includes("[%eval ") || !/(?: 1-0| 0-1| 1\/2-1\/2)$/.test(moves) || moves.includes("(")) return;
  const g = Object.fromEntries([...tags.matchAll(/\[(\w+) "([^"]+)"\]/g)].map((m) => [m[1], m[2]]));
  if (
    g.FEN ||
    g.Variant ||
    !g.White ||
    !g.Black ||
    !g.Site ||
    g.WhiteTitle === "BOT" ||
    g.BlackTitle === "BOT" ||
    !g.UTCDate?.replaceAll(".", "-").startsWith(month)
  )
    return;
  const speed = referenceSpeed(g.TimeControl ?? "");
  if (speed === "?" || speed === "daily") return;
  const ratings = [Number(g.WhiteElo), Number(g.BlackElo)];
  if (!ratings.every((v) => Number.isInteger(v) && v >= 400 && v <= 3500)) return;
  const actors = [g.White, g.Black].map((s) => digest(s.toLowerCase()));
  const side = Number.parseInt(digest(g.Site).slice(0, 2), 16) % 2;
  const san = [],
    cp = [],
    readings = [];
  // Match a score to its own ply, never shift across a missing annotation.
  const sequence = /(\d+)\.(?:\.\.)? (\S+) \{ ([^{}]*) \} /gy;
  while (sequence.lastIndex < moves.length) {
    const tail = sequence.lastIndex;
    const m = sequence.exec(moves);
    if (!m) {
      if (moves.slice(tail) !== g.Result) return;
      break;
    }
    if (Number(m[1]) !== 1 + Math.floor(san.length / 2)) return;
    const move = m[2].replace(/[?!]+$/, "");
    const evaluation = /\[%eval (#?-?\d+(?:\.\d+)?)\]/.exec(m[3])?.[1];
    const score = whiteEvaluation(move, san.length + 1, evaluation);
    if (score === undefined) return;
    const clock = /\[%clk (\d{1,2}):([0-5]\d):([0-5]\d)\]/.exec(m[3]);
    readings.push(clock ? Number(clock[1]) * 3600 + Number(clock[2]) * 60 + Number(clock[3]) : null);
    cp.push(score);
    san.push(move);
  }
  if (san.length < 23 || san.length > 500) return;
  return { speed, actors, side, rating: ratings[side], san, cp, readings, control: g.TimeControl };
}

export function extract(g) {
  const { speed, actors, side, rating, san, cp } = g;
  const board = new Chess();
  const decisions = [];
  try {
    for (let i = 0; i < san.length; i++) {
      if (i % 2 === side && i >= 4) {
        decisions.push({
          ply: i + 1,
          before: cp[i - 1],
          after: cp[i],
          forced: board.moves().length === 1,
          respondingToCheck: board.inCheck(),
        });
      }
      board.move(san[i], { strict: true });
    }
  } catch {
    return;
  }
  const { count, features, timed } = quality(decisions, {
    control: g.control,
    readings: g.readings,
    moves: san,
  });
  if (features) return { speed, actors, side, rating, count, features, timed };
}

export async function sample({ month, offset, only }, limit = Infinity, withMoves = false) {
  const input = await data(month, offset);
  assert.equal(input.length, size);
  const log = { month, offset, sha256: digest(input), games: 0, eligible: 0 };
  const rows = [],
    used = new Set();
  for (const pgn of records(input, offset)) {
    log.games++;
    const g = tagged(pgn, month);
    if (!g || (only && g.speed !== only) || g.actors.some((a) => used.has(a))) continue;
    const row = extract(g);
    if (!row) continue;
    for (const a of g.actors) used.add(a);
    rows.push(withMoves ? { ...row, san: g.san, readings: g.readings, control: g.control } : row);
    if (rows.length >= limit) break;
  }
  log.eligible = rows.length;
  return { log, rows };
}
if (!isMainThread && workerData?.kind === "rating-archive")
  parentPort.postMessage(await sample(workerData.block));
