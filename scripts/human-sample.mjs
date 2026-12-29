// Node 24. Index only public, completed games. Do not retain player names, IDs or PGN.
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, renameSync, writeFileSync } from "node:fs";
import { zstdDecompressSync } from "node:zlib";
import { Chess, DEFAULT_POSITION } from "chess.js";

const root = "catalog/human",
  out = "output/personal",
  revision = "2026-11";
const mode = process.argv[2] ?? "--check";
assert.ok(["--check", "--fetch", "--rebuild", "--merge", "--verify"].includes(mode));
mkdirSync(root, { recursive: true });
mkdirSync(out, { recursive: true });
const catalog = JSON.parse(readFileSync("src/infrastructure/eco-data.json", "utf8"));
const key = (fen) => fen.split(" ", 4).join(" ");
const graph = new Set(catalog.nodes.map((n) => key(n[3])));
const sha = (data) => createHash("sha256").update(data).digest("hex");
const sources = {
  master: {
    name: "Lichess Broadcasts",
    license: "CC BY-SA 4.0",
    licenseURL: "https://creativecommons.org/licenses/by-sa/4.0/",
    source: "https://database.lichess.org/#broadcasts",
    url: "https://database.lichess.org/broadcast/lichess_db_broadcast_2026-11.pgn.zst",
    bytes: 23066630,
    sha256: "b6803dbb689344ada45fd0562a4f921a0b344596918774a1dddc09503977812d",
    selection:
      "Both players titled GM, IM, FM, WGM, WIM or WFM. Includes ratings as published in the broadcast.",
  },
  practical: {
    name: "Lichess standard rated",
    license: "CC0 1.0",
    licenseURL: "https://creativecommons.org/publicdomain/zero/1.0/",
    source: "https://database.lichess.org/#standard_games",
    url: "https://database.lichess.org/standard/lichess_db_standard_rated_2026-11.pgn.zst",
    bytes: 65518783,
    sha256: "75d4229880b2046732faf2bc25a309d36169dcc935dec19240084dcbcb4568b0",
    selection:
      "First 14 complete compressed frames. Both players 1100–1299 Lichess rating. No conversion to another scale.",
  },
};
const config = {
  schema: 1,
  revision,
  catalog: catalog.commit,
  author: "Tempofoil",
  changes:
    "Filtered games. Removed names and comments. Aggregated white wins, draws, black wins and rounded mean rating of the mover by first visit. First retained game per edge as example.",
  maxPly: 50,
  extra: 3,
};
const write = (path, value) => {
  const body = JSON.stringify(value) + "\n";
  assert.ok(Buffer.byteLength(body) < 25000000 || path.startsWith(out), path);
  writeFileSync(path + ".tmp", body);
  renameSync(path + ".tmp", path);
};
async function load(group) {
  const s = sources[group],
    file = out + "/human-" + group + ".zst";
  let input;
  if (existsSync(file)) input = readFileSync(file).subarray(0, s.bytes);
  else {
    assert.equal(mode, "--fetch", "Download requires --fetch");
    const response = await fetch(s.url, {
      headers: { Range: "bytes=0-" + (s.bytes - 1) },
      signal: AbortSignal.timeout(125000),
    });
    assert.ok(response.status === 206 || (group === "master" && response.status === 200));
    assert.equal(Number(response.headers.get("content-length")), s.bytes);
    input = Buffer.from(await response.arrayBuffer());
  }
  assert.equal(input.length, s.bytes);
  assert.equal(sha(input), s.sha256);
  return input;
}
// Lichess uses skippable frame headers that give the compressed size of each
// independent frame. Decompress them separately and carry unfinished PGNs forward.
function* records(input, complete) {
  let carry = Buffer.alloc(0);
  for (let i = 0; i < input.length; ) {
    assert.equal(input.readUInt32LE(i), 0x184d2a50);
    assert.equal(input.readUInt32LE(i + 4), 4);
    const end = i + 12 + input.readUInt32LE(i + 8);
    assert.ok(end <= input.length);
    const frame = zstdDecompressSync(input.subarray(i + 12, end), { maxOutputLength: 33554432 });
    const data = Buffer.concat([carry, frame]);
    const stop = data.lastIndexOf("\n[Event ");
    assert.ok(stop > 0);
    for (const pgn of data
      .subarray(0, stop)
      .toString("utf8")
      .split(/\n(?=\[Event ")/))
      yield pgn;
    carry = Buffer.from(data.subarray(stop + 1));
    i = end;
  }
  if (complete) yield carry.toString("utf8");
}
const standardStart = key(DEFAULT_POSITION);
function sample(group, input) {
  const source = sources[group],
    master = group === "master";
  const summary = {
    records: 0,
    selected: 0,
    duplicates: 0,
    invalid: 0,
    games: 0,
    positions: 0,
    edges: 0,
    occurrences: 0,
  };
  const positions = {},
    examples = {},
    seen = new Set(),
    cache = new Map();
  for (const pgn of records(input, master)) {
    summary.records++;
    const get = (name) => pgn.match(new RegExp("^\\[" + name + ' "([^"]*)"\\]', "m"))?.[1];
    const title = /^W?(GM|IM|FM)$/;
    const white = Number(get("WhiteElo")),
      black = Number(get("BlackElo"));
    if (![white, black].every((x) => Number.isInteger(x) && x > 0 && x <= 4000)) continue;
    if (
      master
        ? !title.test(get("WhiteTitle")) || !title.test(get("BlackTitle"))
        : white < 1100 || white > 1299 || black < 1100 || black > 1299
    )
      continue;
    if ((get("Variant") ?? "Standard") !== "Standard" || get("FEN") || get("SetUp") === "1") continue;
    if (!master && !["Normal", "Time forfeit"].includes(get("Termination"))) continue;
    const result = get("Result");
    if (!["1-0", "0-1", "1/2-1/2"].includes(result)) continue;
    const id = master ? get("GameURL") : get("Site");
    if (
      !id ||
      !(
        master
          ? /^https:\/\/lichess\.org\/broadcast\/[a-zA-Z0-9_-]+\/[a-zA-Z0-9_-]+\/[a-zA-Z0-9]{8}\/[a-zA-Z0-9]{8}$/
          : /^https:\/\/lichess\.org\/(?:game\/)?[a-zA-Z0-9]{8}$/
      ).test(id)
    )
      continue;
    summary.selected++;
    // Copy the small identifier out of the decompressed frame to bound memory.
    const gameID = id
      .split("/")
      .slice(master ? -2 : -1)
      .join("/");
    if (seen.has(gameID)) {
      summary.duplicates++;
      continue;
    }
    const moves = pgn
      .slice(pgn.indexOf("\n\n"))
      .replace(/\{[^}]*\}/g, " ")
      .replace(/\d+\.+/g, " ")
      .replace(/[!?]+(?=\s|$)/g, "")
      .trim()
      .split(/\s+/);
    if (moves.pop() !== result || !moves.length || moves.some((m) => /[()]/.test(m))) {
      summary.invalid++;
      continue;
    }
    const rows = [],
      visited = new Set(),
      path = [];
    let current = standardStart,
      gap = 0;
    try {
      for (const san of moves.slice(0, config.maxPly)) {
        const i = path.length,
          turn = i % 2 === 0 ? "w" : "b";
        const token = current + " " + san;
        let edge = cache.get(token);
        if (!edge) {
          const board = new Chess(current + " 0 1");
          const m = board.move(san, { strict: true });
          assert.equal(m.san, san);
          edge = { uci: m.lan, next: key(m.after) };
          if (graph.has(current)) cache.set(token, edge);
        }
        if (graph.has(current)) gap = 0;
        path.push(edge.uci);
        if (gap <= config.extra && !visited.has(current)) {
          rows.push([current, edge.uci, turn === "w" ? white : black]);
        }
        visited.add(current);
        current = edge.next;
        gap++;
      }
    } catch {
      summary.invalid++;
      continue;
    }
    seen.add(gameID);
    summary.games++;
    const ref = master ? Buffer.from(id).toString("utf8") : revision + "#" + summary.records;
    for (const [fen, uci, rating] of rows) {
      positions[fen] ??= {};
      const entry = positions[fen];
      if (!entry[uci]) {
        examples[ref] = path.join(" ");
        summary.edges++;
      }
      entry[uci] ??= { white: 0, draws: 0, black: 0, elo: 0, ref };
      const edge = entry[uci];
      edge[result === "1-0" ? "white" : result === "0-1" ? "black" : "draws"]++;
      edge.elo += rating;
      summary.occurrences++;
    }
  }
  assert.ok(summary.games > 5000 && summary.invalid < summary.selected / 20, JSON.stringify(summary));
  summary.positions = Object.keys(positions).length;
  for (const moves of Object.values(positions))
    for (const e of Object.values(moves)) e.elo = Math.round(e.elo / (e.white + e.draws + e.black));
  return { config, source, summary, positions, examples };
}
// Independently replay representative paths from the initial position. This
// checks move order and every indexed edge even when several lines transpose.
function verify(group, { positions, examples, summary }) {
  let edges = 0,
    occurrences = 0,
    plies = 0,
    matched = 0;
  const unique = new Set();
  const root = positions[standardStart];
  for (const [position, moves] of Object.entries(positions)) {
    assert.equal(key(new Chess(position + " 0 1").fen()), position);
    for (const [uci, stats] of Object.entries(moves)) {
      const count = stats.white + stats.draws + stats.black;
      assert.ok(
        [stats.white, stats.draws, stats.black].every((x) => Number.isInteger(x) && x >= 0) && count > 0,
      );
      assert.ok(Number.isInteger(stats.elo) && stats.elo > 0 && stats.elo <= 4000);
      if (group === "practical") assert.ok(stats.elo >= 1100 && stats.elo <= 1299);
      assert.match(uci, /^[a-h][1-8][a-h][1-8][qrbn]?$/);
      edges++;
      occurrences += count;
    }
  }
  assert.equal(Object.keys(positions).length, summary.positions);
  assert.equal(edges, summary.edges);
  assert.equal(occurrences, summary.occurrences);
  assert.equal(
    Object.values(root).reduce((n, e) => n + e.white + e.draws + e.black, 0),
    summary.games,
  );
  assert.equal(summary.games + summary.duplicates + summary.invalid, summary.selected);
  for (const [ref, sequence] of Object.entries(examples)) {
    if (group === "practical") assert.match(ref, /^2026-11#\d+$/);
    else assert.match(ref, /^https:\/\/lichess\.org\/broadcast\//);
    const board = new Chess(),
      moves = sequence.split(" ");
    assert.ok(moves.length <= config.maxPly && moves.length > 0);
    const visited = new Set();
    for (const uci of moves) {
      const position = key(board.fen());
      const played = board.move({ from: uci.slice(0, 2), to: uci.slice(2, 4), promotion: uci[4] });
      assert.equal(played.lan, uci);
      if (!visited.has(position) && positions[position]?.[uci]?.ref === ref) {
        matched++;
        unique.add(ref);
      }
      visited.add(position);
      plies++;
    }
  }
  assert.equal(matched, edges);
  assert.equal(unique.size, Object.keys(examples).length);
  const endpoints = catalog.rows.filter((row) => positions[key(catalog.nodes[row[5]][3])]).length;
  console.log(group, { matched, examples: unique.size, plies, endpoints });
}
const merged = { sources, summary: {}, positions: {} },
  files = {};
for (const group of Object.keys(sources)) {
  const path = root + "/" + group + ".json";
  if (mode === "--fetch" || mode === "--rebuild") write(path, sample(group, await load(group)));
  const bytes = readFileSync(path),
    entry = JSON.parse(bytes);
  assert.deepEqual(entry.source, sources[group]);
  assert.deepEqual(entry.config, config);
  if (mode === "--verify") verify(group, entry);
  files[group] = sha(bytes);
  console.log(group, bytes.length, entry.summary);
  merged.summary[group] = entry.summary;
  for (const [fen, moves] of Object.entries(entry.positions)) {
    merged.positions[fen] ??= {};
    const indexed = merged.positions[fen];
    for (const [uci, stats] of Object.entries(moves)) {
      assert.ok(entry.examples[stats.ref]);
      indexed[uci] ??= {};
      indexed[uci][group] = stats;
    }
  }
}
const provenance = { config, sources, summary: merged.summary, files };
if (mode === "--check" || mode === "--merge" || mode === "--verify")
  assert.deepEqual(JSON.parse(readFileSync(root + "/provenance.json")), provenance);
else write(root + "/provenance.json", provenance);
write(out + "/human.json", merged);
