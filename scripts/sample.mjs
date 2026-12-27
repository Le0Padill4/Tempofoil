// Feed only the decompressed prefix of the CC0 database. Never ship player handles.
import { createInterface } from "node:readline";
import { writeFileSync } from "node:fs";
const buckets = [{}, {}, {}];
let white,
  black,
  url,
  total = 0;
for await (const line of createInterface({ input: process.stdin })) {
  if (line.startsWith("[Event ")) {
    white = black = url = undefined;
  }
  if (line.startsWith("[WhiteElo ")) white = Number(line.split('"')[1]);
  if (line.startsWith("[BlackElo ")) black = Number(line.split('"')[1]);
  if (line.startsWith("[Site ")) url = line.match(/lichess\.org\/(?:game\/)?(\w{8})"/)?.[1];
  if (!line.startsWith("1. ") || !white || !black || !/(?:1-0|0-1|1\/2-1\/2)$/.test(line)) continue;
  const moves = line
    .replace(/\{[^}]*\}|\d+\.+|\([^()]*\)/g, " ")
    .trim()
    .split(/\s+/)
    .slice(0, -1);
  if (moves.length < 2 || moves.some((m) => !/^[a-hKQRBNO][a-h1-8KQRBNOx=+#-]*$/.test(m))) continue;
  total++;
  const group = (white + black) / 2;
  const bucket = buckets[group < 1400 ? 0 : group < 1800 ? 1 : 2];
  for (let j = 0; j < Math.min(12, moves.length); j++) {
    const key = moves.slice(0, j).join(" ");
    bucket[key] ??= { n: 0, m: {}, example: null };
    const row = bucket[key];
    row.n++;
    if (url && moves.length >= 50) row.example = url;
    row.m[moves[j]] = (row.m[moves[j]] || 0) + 1;
  }
}
for (const b of buckets)
  for (const [key, row] of Object.entries(b)) {
    if (row.n < 5) delete b[key];
    else
      row.m = Object.entries(row.m)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 6);
  }
console.log(
  total,
  buckets.map((b) => [b[""].n, Object.keys(b).length]),
);
writeFileSync("src/infrastructure/stats.json", JSON.stringify(buckets));
