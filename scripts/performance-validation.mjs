// Standalone CC0 experiment. No game, identity or model leaves memory.
// It tests predicting a recorded Lichess rating, not a hidden game performance.
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { zstdDecompressSync } from "node:zlib";
import { writeFileSync } from "node:fs";
import { createServer } from "vite";

const server = await createServer({
  configFile: false,
  server: { middlewareMode: true, hmr: false, ws: false, watch: null },
  optimizeDeps: { noDiscovery: true },
});
const { controlGroup } = await server.ssrLoadModule("/src/domain/insights.ts");
const bytes = 32 * 1024 * 1024;
const sources = [];
const used = new Set();
function* records(input) {
  // Lichess uses a size-prefixed independent zstd frame. A final incomplete
  // frame or truncated game is never consumed.
  let carry = "";
  for (let i = 0; i + 12 < input.length; ) {
    assert.equal(input.readUInt32LE(i), 0x184d2a50);
    const end = i + 12 + input.readUInt32LE(i + 8);
    if (end > input.length) break;
    const text =
      carry + zstdDecompressSync(input.subarray(i + 12, end), { maxOutputLength: 33554432 }).toString();
    const games = text.split(/\n(?=\[Event ")/);
    carry = games.pop();
    yield* games;
    i = end;
  }
}
function chance(v) {
  if (v.startsWith("#")) return v.startsWith("#-") ? 0 : 1;
  return 1 / (1 + Math.exp(-0.368208 * Number(v)));
}
function features(scores, white) {
  let n = 0,
    mean = 0,
    big = 0,
    close = 0;
  for (let i = white ? 2 : 1; i < scores.length; i += 2) {
    const pre = white ? scores[i - 1] : 1 - scores[i - 1];
    const post = white ? scores[i] : 1 - scores[i];
    if (pre < 0.1 || (pre > 0.9 && post > 0.9)) continue;
    const loss = Math.max(0, pre - post);
    n++;
    mean += loss;
    big += Number(loss >= 0.2);
    close += Number(loss < 0.02);
  }
  return n >= 12 ? [1, mean / n, big / n, close / n] : undefined;
}
async function sample(month) {
  const url = "https://database.lichess.org/standard/lichess_db_standard_rated_" + month + ".pgn.zst";
  const response = await fetch(url, {
    headers: { Range: "bytes=0-" + (bytes - 1) },
    signal: AbortSignal.timeout(60000),
  });
  assert.equal(response.status, 206);
  const input = Buffer.from(await response.arrayBuffer());
  assert.equal(input.length, bytes);
  const log = {
    month,
    url,
    bytes,
    sha256: createHash("sha256").update(input).digest("hex"),
    games: 0,
    annotated: 0,
    held: 0,
  };
  sources.push(log);
  const rows = [],
    prior = new Map(),
    actors = new Set();
  for (const pgn of records(input)) {
    log.games++;
    const [tags, moves] = pgn.trim().split(/\n\n/);
    if (
      !moves ||
      !/ (?:1-0|0-1|1\/2-1\/2)$/.test(moves) ||
      tags.includes('Title "BOT"') ||
      tags.includes("[FEN ") ||
      tags.includes("[Variant ")
    )
      continue;
    const g = Object.fromEntries([...tags.matchAll(/\[(\w+) "([^"]+)"\]/g)].map((m) => [m[1], m[2]]));
    if (!g.White || !g.Black || !g.UTCDate?.replaceAll(".", "-").startsWith(month)) continue;
    const speed = controlGroup(g.TimeControl ?? "");
    if (!["bullet", "blitz", "rapid"].includes(speed)) continue;
    const stamp = Date.parse(g.UTCDate.replaceAll(".", "-") + "T" + g.UTCTime + "Z");
    if (!Number.isFinite(stamp)) continue;
    const who = [g.White.toLowerCase(), g.Black.toLowerCase()];
    if (who.some((name) => used.has(name))) continue;
    const values = [Number(g.WhiteElo), Number(g.BlackElo)];
    if (!values.every((x) => x >= 400 && x < 4000)) continue;
    const scores = moves.includes("[%eval ")
      ? Array.from(moves.matchAll(/\[%eval (#?-?[0-9.]+)\]/g), (m) => chance(m[1]))
      : [];
    if (scores.length) log.annotated++;
    // Every evaluation corresponds to one move. Exclude gaps, including
    // checkmates without a scored last move. Ignore variation text.
    const usable =
      scores.length >= 25 &&
      scores.every(Number.isFinite) &&
      moves.match(/\[%clk /g)?.length === scores.length &&
      !moves.includes("(");
    for (const side of [0, 1]) {
      const name = who[side];
      const k = name + "/" + speed;
      const prev = prior.get(k);
      if (usable && prev && prev.stamp < stamp && !who.some((u) => actors.has(u))) {
        const x = features(scores, side === 0);
        if (x) {
          rows.push({ speed, y: values[side], baseline: prev.rating, x });
          for (const u of [...who, prev.other]) actors.add(u);
        }
      }
      if (!prev || stamp > prev.stamp) prior.set(k, { stamp, rating: values[side], other: who[1 - side] });
    }
  }
  for (const a of actors) used.add(a);
  log.held = rows.length;
  return rows;
}
const mean = (nums) => nums.reduce((a, b) => a + b, 0) / nums.length;
// Ridge fit to the correction over the previous rating. Standardization
// uses training data only. The shrinkage penalty is fixed before the test.
function trainCorrection(train) {
  const moments = train[0].x.map((_, j) => {
    if (!j) return [0, 1];
    const m = mean(train.map((r) => r.x[j]));
    return [m, Math.sqrt(mean(train.map((r) => (r.x[j] - m) ** 2))) || 1];
  });
  const scale = (r) => r.x.map((x, j) => (x - moments[j][0]) / moments[j][1]);
  const rows = train.map((r) => ({ x: scale(r), y: r.y - r.baseline }));
  const b = moments.map(() => 0);
  const dot = (x) => x.reduce((s, n, i) => s + n * b[i], 0);
  for (let iteration = 0; iteration < 100; iteration++) {
    const residual = rows.map((r) => r.y - dot(r.x));
    for (let j = 0; j < b.length; j++)
      b[j] += 0.15 * (mean(rows.map((r, i) => r.x[j] * residual[i])) - (j ? 0.2 * b[j] : 0));
  }
  return (r) => r.baseline + dot(scale(r));
}
function summarize(rows, predict, width) {
  if (!rows.length) return { n: 0 };
  const e = rows.map((r) => predict(r) - r.y);
  const mae = mean(e.map(Math.abs));
  const baseline = mean(rows.map((r) => Math.abs(r.baseline - r.y)));
  const round = (v) => Math.round(v * 1000) / 1000;
  return {
    n: rows.length,
    mae: round(mae),
    bias: round(mean(e)),
    baselineMAE: round(baseline),
    improvement: round(baseline - mae),
    coverage: round(mean(e.map((v) => Number(Math.abs(v) <= width)))),
  };
}
try {
  const train = await sample("2026-08"),
    calibration = await sample("2026-09"),
    test = await sample("2026-10");
  assert(train.length >= 20 && calibration.length >= 20 && test.length >= 20);
  const predict = trainCorrection(train);
  const sorted = calibration.map((r) => Math.abs(predict(r) - r.y)).sort((a, b) => a - b);
  const width = sorted[Math.ceil(0.9 * (sorted.length + 1)) - 1];
  const group = (bucket, keys) =>
    Object.fromEntries(
      keys.map((key) => [
        key,
        summarize(
          test.filter((r) => bucket(r) === key),
          predict,
          width,
        ),
      ]),
    );
  const output = {
    source: "Lichess CC0",
    target: "Pre-game Lichess rating, not a game rating",
    sources,
    interval: "90% split-conformal diagnostic only",
    halfWidth: Math.round(width * 1000) / 1000,
    overall: summarize(test, predict, width),
    speed: group((r) => r.speed, ["bullet", "blitz", "rapid", "daily"]),
    rating: group(
      (r) => (r.y < 1000 ? "<1000" : r.y < 1400 ? "1000-1399" : r.y < 1800 ? "1400-1799" : "1800+"),
      ["<1000", "1000-1399", "1400-1799", "1800+"],
    ),
  };
  writeFileSync("docs/review/validation.json", JSON.stringify(output, null, 2) + "\n");
  console.log(output);
} finally {
  console.log(sources);
  await server.close();
}
