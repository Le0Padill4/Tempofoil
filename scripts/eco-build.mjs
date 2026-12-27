// Node 24. All public upstream TSV rows are CC0. No player data is read.
import { Chess, DEFAULT_POSITION } from "chess.js";
import { mkdir, readFile, writeFile, rename } from "node:fs/promises";
import { createHash } from "node:crypto";
import { fileURLToPath } from "node:url";
import assert from "node:assert/strict";

process.chdir(fileURLToPath(new URL("../", import.meta.url)));
const flag = process.argv[2];
const pinned = (await readFile("catalog/revision", "utf8")).trim();
const commit = flag === "--update" ? process.argv[3] : pinned;
assert.ok(
  [undefined, "--check", "--fetch", "--update"].includes(flag) && /^[a-f0-9]{40}$/.test(commit),
  "Use --check, --fetch, or --update <exact SHA>",
);
const base = `catalog/${commit}`;
const output = "src/infrastructure/eco-data.json";
const digest = (text) => createHash("sha256").update(text).digest("hex");
const tables = {};
const manifest = {};
for (const file of ["COPYING.txt", ..."abcde".split("").map((k) => k + ".tsv")]) {
  let data;
  if (flag === "--update" || flag === "--fetch") {
    const url = `https://raw.githubusercontent.com/lichess-org/chess-openings/${commit}/${file}`;
    const response = await fetch(url, { signal: AbortSignal.timeout(30000) });
    if (!response.ok) throw Error(`${response.status} retrieving ${file}`);
    data = await response.text();
  } else data = await readFile(`${base}/${file}`, "utf8");
  tables[file] = data;
  manifest[file] = digest(data);
}
assert.match(tables["COPYING.txt"], /CC0/);
const rows = [];
const nodes = [[-1, "", "", DEFAULT_POSITION]];
const edges = new Set(),
  positions = new Set(),
  sequences = new Set(),
  names = new Set(),
  families = new Set(),
  codes = new Set(),
  ids = new Set();
const key = (fen) => fen.split(" ").slice(0, 4).join(" ");
positions.add(key(DEFAULT_POSITION));
const trie = new Map();
let plies = 0;
for (const letter of "abcde") {
  const [header, ...lines] = tables[letter + ".tsv"].trimEnd().split(/\r?\n/);
  assert.equal(header, "eco\tname\tpgn");
  for (const [i, line] of lines.entries()) {
    const [eco, name, pgn, ...rest] = line.split("\t");
    assert.ok(
      new RegExp(`^${letter.toUpperCase()}[0-9]{2}$`).test(eco) && name && pgn && !rest.length,
      "Malformed row " + line,
    );
    const game = new Chess();
    const path = [],
      uci = [];
    let parent = 0;
    for (const san of pgn.replace(/\d+\.\s*/g, "").split(/\s+/)) {
      const m = game.move(san, { strict: true });
      const id = parent + " " + m.san;
      if (!trie.has(id)) {
        trie.set(id, nodes.length);
        nodes.push([parent, m.san, m.lan, m.after]);
      }
      parent = trie.get(id);
      assert.equal(nodes[parent][3], m.after);
      positions.add(key(m.after));
      edges.add(key(m.before) + " " + m.lan);
      path.push(parent);
      uci.push(m.lan);
      plies++;
    }
    const sequence = uci.join(" ");
    const seed = sequences.has(sequence) ? [sequence, eco, name].join("\n") : sequence;
    let id = digest(seed).slice(0, 16);
    for (let n = 1; ids.has(id); n++) id = digest(seed + "\n" + n).slice(0, 16);
    ids.add(id);
    sequences.add(sequence);
    names.add(name);
    families.add(name.split(":")[0]);
    codes.add(eco);
    rows.push([id, eco, name, pgn, i + 2, parent]);
  }
}
const totals = {
  rows: rows.length,
  sequences: sequences.size,
  names: names.size,
  families: families.size,
  codes: codes.size,
  plies,
  prefixes: nodes.length - 1,
  positions: positions.size,
  edges: edges.size,
};
if (commit === "48a8c0e733facfdc9a3723fe882e51ec28014074")
  assert.deepEqual(totals, {
    rows: 3865,
    sequences: 3865,
    names: 3177,
    families: 149,
    codes: 500,
    plies: 37700,
    prefixes: 8801,
    positions: 7983,
    edges: 8192,
  });
const packed = JSON.stringify({ commit, manifest, totals, nodes, rows }) + "\n";
if (flag === "--check")
  assert.equal((await readFile(output, "utf8")) === packed, true, "Source and generated index differ");
else {
  if (flag === "--update" || flag === "--fetch") {
    await mkdir(base, { recursive: true });
    for (const [file, data] of Object.entries(tables)) await writeFile(base + "/" + file, data);
  }
  await writeFile(output + ".tmp", packed);
  await rename(output + ".tmp", output);
  if (commit !== pinned) await writeFile("catalog/revision", commit + "\n");
}
console.log(commit, totals);
