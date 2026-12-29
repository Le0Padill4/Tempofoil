import { gzipSync, gunzipSync } from "node:zlib";
import { readFileSync, writeFileSync, existsSync, mkdirSync, readdirSync, renameSync } from "node:fs";
import { createHash } from "node:crypto";
import assert from "node:assert/strict";
import { Chess } from "chess.js";
import { createServer } from "vite";
const read = (f) => readFileSync(f, "utf8");
const json = (f) => JSON.parse(read(f));
const sha = (data) => createHash("sha256").update(data).digest("hex");
const save = (path, value) => {
  const tmp = path + "." + process.pid + ".tmp";
  writeFileSync(tmp, value);
  renameSync(tmp, path);
};
const write = (file, d) => save(file, JSON.stringify(d) + "\n");
const reportDir = "docs/personal";
const inventory = json(reportDir + "/inventory.json");
const data = inventory.catalog;
const check = process.argv.includes("--check");
const part = process.argv.includes("--partial");
const stage = process.argv.includes("--stage");
if (stage) assert(part && !check);
const base = "output/personal",
  dst = stage ? base + "/staged" : "public/study";
const split = 24;
const indexFile = "src/infrastructure/study-manifest.json";
const pathsFile = "src/infrastructure/study-paths.json";
const meta = check ? json(indexFile) : json(base + "/generation.json");
const workers = Number(process.env.STAGE_COUNT || 1),
  worker = Number(process.env.STAGE_WORKER || 0);
assert(!stage || (Number.isInteger(workers) && Number.isInteger(worker) && worker >= 0 && worker < workers));
const pipeline = sha(
  [
    meta.fingerprint,
    ...readdirSync("src/domain/understanding")
      .filter((k) => k.endsWith(".ts"))
      .sort()
      .map((k) => read("src/domain/understanding/" + k)),
    read("scripts/curriculum/package.mjs"),
  ].join("\n"),
);
if (check) assert.equal(pipeline, meta.pipeline, "stale lessons, regenerate packs");
else if (!part) assert.equal(meta.done, data.length);
const manifest = {
  schema: 1,
  revision: meta.revision,
  version: meta.version,
  engineHash: meta.engineHash,
  fingerprint: meta.fingerprint,
  pipeline,
  packs: [],
};
assert.equal(inventory.revision, meta.revision);
const { positions: human } = json(base + "/human.json");
const vite = await createServer({
  configFile: false,
  envDir: false,
  server: { middlewareMode: true, hmr: false, watch: null },
  optimizeDeps: { noDiscovery: true },
});
const { explainMove, validateExplanation } = await vite.ssrLoadModule("/src/domain/understanding/index.ts");
const dir = base + "/lessons-" + pipeline.slice(0, 12);
mkdirSync(dir, { recursive: true });
mkdirSync(dst, { recursive: true });
const paths = {},
  reports = [],
  allKeys = new Set();
const key = (fen) => fen.split(" ").slice(0, 4).join(" ");
const san = (b, m) => {
  const v = b.move(m, { strict: true });
  assert.equal(v.san, m);
  return v;
};
function describe(row, raw, counts, seen) {
  const board = new Chess(),
    history = [],
    moves = raw.steps.map((s) => s[0]);
  const explanation = [];
  for (const [i, step] of raw.steps.entries()) {
    const [move, depth, origin, lines] = step;
    const fen = board.fen(),
      k = key(fen);
    assert(!board.isGameOver());
    if (origin === "source") assert(i < row.plies);
    assert(depth >= 8 && lines.length && lines.some((c) => c[0] === move));
    for (const [m, cp, ...pv] of lines) {
      assert(Number.isFinite(cp));
      const branch = new Chess(fen);
      for (const v of [m, ...pv]) san(branch, v);
    }
    if (step[4]) san(new Chess(fen), step[4][0]);
    if (origin === "graph") assert(book.get(k)?.has(move));
    if (origin === "master" || origin === "practical")
      assert(human[k]?.[new Chess(fen).move(move, { strict: true }).lan]?.[origin]);
    const input = {
      fen,
      san: move,
      history,
      opening: row.variation,
      continuation: moves.slice(i + 1, i + 6),
      elo: 1200,
    };
    const result = explainMove(input);
    const errors = validateExplanation(input, result);
    assert.equal(errors.length, 0, JSON.stringify({ id: row.id, i, errors, move, es: result.es }));
    const { es, en, concepts, editorial, highlight } = result;
    assert(es.brief && en.brief && es.brief !== en.brief);
    const m = san(board, move);
    const observations = human[k];
    if (observations) seen[k] = observations;
    if (counts) {
      allKeys.add(k);
      counts.moves++;
      counts.sources[origin] = (counts.sources[origin] || 0) + 1;
      counts.alternatives += lines.length - 1;
      counts.editorial += Number(editorial);
      if (observations?.[m.lan]?.master) counts.master.add(observations[m.lan].master.ref);
      if (observations?.[m.lan]?.practical) counts.practical++;
    }
    explanation.push({ es, en, concepts, editorial, highlight });
    history.push(move);
  }
  if (raw.stop)
    assert(
      raw.stop === "mate"
        ? board.isCheckmate()
        : raw.stop === "stalemate"
          ? board.isStalemate()
          : raw.stop === "material"
            ? board.isInsufficientMaterial()
            : raw.stop === "repetition"
              ? board.isThreefoldRepetition()
              : board.isDraw(),
    );
  else assert(!board.isGameOver());
  return explanation;
}
const graph = json("src/infrastructure/eco-data.json");
const book = new Map();
for (const [parent, m] of graph.nodes.slice(1)) {
  const k = key(graph.nodes[parent][3]);
  if (!book.has(k)) book.set(k, new Set());
  book.get(k).add(m);
}
const problems = [];
try {
  for (let n = 0; n < data.length; n += split) {
    const group = data.slice(n, n + split),
      i = n / split;
    if (stage && i % workers !== worker) continue;
    const filename = dst + "/" + i + ".gz";
    const journal = dir + "/" + i + ".json";
    if (!check && group.some((row) => !existsSync(meta.dir + "/" + row.id + ".json"))) {
      if (part) continue;
      throw Error("Missing source rows");
    }
    const prepared = base + "/staged/" + i + ".gz";
    if (
      !check &&
      !stage &&
      existsSync(journal) &&
      existsSync(prepared) &&
      sha(readFileSync(prepared)) === json(journal).pack.hash
    )
      save(filename, readFileSync(prepared));
    if (!check && existsSync(journal) && existsSync(filename)) {
      const restored = json(journal);
      if (sha(readFileSync(filename)) === restored.pack.hash) {
        manifest.packs.push(restored.pack);
        reports.push(...restored.reports);
        Object.assign(paths, restored.paths);
        for (const k of restored.keys) allKeys.add(k);
        continue;
      }
    }
    const pack = {
      schema: 1,
      lines: {},
      human: {},
      attribution:
        "Lichess Broadcasts https://database.lichess.org/#broadcast · CC BY-SA 4.0 https://creativecommons.org/licenses/by-sa/4.0/ · selection and aggregates by Tempofoil, master data distributed under the same licence. Standard games and chess-openings (Lichess): CC0. Tempofoil original explanations. Stockfish Lite " +
        meta.version,
    };
    const keys = new Set(),
      groupPaths = {},
      groupReports = [];
    const stored = check ? JSON.parse(gunzipSync(readFileSync(filename)).toString()) : null;
    for (const row of group) {
      const raw = check ? stored.lines[row.id] : json(meta.dir + "/" + row.id + ".json");
      try {
        assert.equal(raw.id, row.id);
        const b = new Chess();
        b.loadPgn(row.pgn);
        const original = b.history();
        assert.deepEqual(
          raw.steps.slice(0, row.plies).map((s) => s[0]),
          original,
        );
        const counts = {
          moves: 0,
          sources: {},
          editorial: 0,
          master: new Set(),
          practical: 0,
          alternatives: 0,
        };
        const notes = describe(row, raw, counts, pack.human);
        if (check) assert.deepEqual(notes, raw.notes);
        raw.notes = notes;
        if (raw.rescue) {
          const full = [...raw.steps.slice(0, raw.rescue.at), ...raw.rescue.steps];
          assert(full.length >= row.target || raw.rescue.stop);
          const notes = describe(row, { steps: full, stop: raw.rescue.stop }, null, pack.human).slice(
            raw.rescue.at,
          );
          if (check) assert.deepEqual(notes, raw.rescue.notes);
          raw.rescue.notes = notes;
        }
        const c = new Chess();
        for (const [m] of raw.steps) {
          keys.add(key(c.fen()));
          san(c, m);
        }
        const length = raw.steps.length;
        const rescue = raw.rescue ? raw.rescue.at + raw.rescue.steps.length : 0;
        const terminal = raw.stop || null;
        const training = raw.rescue ? [...raw.steps.slice(0, raw.rescue.at), ...raw.rescue.steps] : raw.steps;
        const practiceWhite = training.filter((s, i) => !s[4] && i % 2 === 0).length;
        const practiceBlack = training.filter((s, i) => !s[4] && i % 2 === 1).length;
        assert(practiceWhite && practiceBlack);
        if (raw.rescue) {
          const first = raw.rescue.steps[0];
          assert(
            raw.steps[raw.rescue.at][4][0] === first[0] && first[1] === 14 && first[3][0][0] === first[0],
          );
        }
        assert(length >= row.target || terminal);
        const entry = {
          id: row.id,
          eco: row.eco,
          family: row.family,
          name: row.variation,
          source: row.source,
          main: row.main,
          original: row.plies,
          target: row.target,
          plies: length,
          white: Math.ceil(length / 2),
          black: length >> 1,
          explained: notes.length,
          es: notes.filter((x) => x.es?.brief).length,
          en: notes.filter((x) => x.en?.brief).length,
          alternatives: counts.alternatives,
          exercises: practiceWhite + practiceBlack,
          practiceWhite,
          practiceBlack,
          skippedHistorical: training.length - practiceWhite - practiceBlack,
          correctionAt: raw.rescue?.at ?? null,
          references: [...counts.master],
          practical: counts.practical,
          engine: versionLabel(),
          depth: [...new Set(raw.steps.map((s) => s[1]))],
          origins: counts.sources,
          transition: terminal ? "terminal" : length >= row.target ? "study" : "incomplete",
          rescue,
          terminal,
          editorial: counts.editorial,
          generated: notes.length - counts.editorial,
          verified: true,
          limitations: [
            "bounded-search",
            "mixed-editorial-and-rules",
            ...(terminal ? [terminal] : []),
            ...(counts.master.size ? [] : ["no-master-match"]),
          ],
          pack: i,
        };
        groupReports.push(entry);
        groupPaths[row.id] = raw.steps
          .slice(row.plies)
          .map((s) => s[0])
          .join(" ");
        pack.lines[row.id] = raw;
      } catch (e) {
        problems.push([row.id, String(e).slice(0, 650)]);
        console.error(problems.at(-1));
        if (problems.length > 8) throw e;
      }
    }
    if (problems.length) throw Error("Failed validation");
    const bytes = check ? readFileSync(filename) : gzipSync(JSON.stringify(pack), { level: 7 });
    const item = { id: i, hash: sha(bytes), size: bytes.length, lines: group.map((r) => r.id) };
    if (check) {
      assert.deepEqual(stored, pack);
      assert.deepEqual(item, meta.packs[i]);
    } else {
      save(filename, bytes);
      write(journal, { pack: item, paths: groupPaths, reports: groupReports, keys: [...keys] });
    }
    manifest.packs.push(item);
    reports.push(...groupReports);
    Object.assign(paths, groupPaths);
    if (i % 5 === 0) console.log(new Date().toISOString(), i, reports.length);
  }
  const rows = reports.filter((r) => !r.id.startsWith("tf-"));
  const summary = {
    families: new Set(rows.map((r) => r.family)).size,
    names: new Set(rows.map((r) => r.name)).size,
    sequences: rows.length,
    examples: reports.length - rows.length,
    bytes: manifest.packs.reduce((a, p) => a + p.size, 0),
    uniquePositions: allKeys.size,
    verifiedPositions: allKeys.size,
    explainedPositions: allKeys.size,
    main: rows.filter((r) => r.main).length,
    main20: rows.filter((r) => r.main && r.plies >= 40).length,
    variations15: rows.filter((r) => !r.main && r.plies >= 30).length,
    advanced25: rows.filter((r) => r.plies >= 50).length,
    terminal: rows.filter((r) => r.terminal && r.plies < r.target).length,
    missing: rows.reduce((n, r) => n + r.plies - r.explained, 0),
    incomplete: rows.filter((r) => !r.terminal && r.plies < r.target).length,
    failed: problems.length,
  };
  for (const k of [
    "original",
    "plies",
    "white",
    "black",
    "explained",
    "es",
    "en",
    "alternatives",
    "exercises",
    "practiceWhite",
    "practiceBlack",
    "skippedHistorical",
    "editorial",
    "generated",
  ])
    summary[k] = rows.reduce((n, r) => n + r[k], 0);
  const report = { schema: 1, pipeline, summary, rows: reports };
  if (check) {
    assert.deepEqual(json(pathsFile), paths);
    assert.deepEqual(json(reportDir + "/coverage.json"), report);
    assert.deepEqual(manifest, meta);
  } else if (!stage) {
    write(indexFile, manifest);
    write(pathsFile, paths);
    write(reportDir + "/coverage.json", report);
  }
  console.log(summary);
} finally {
  await vite.close();
}
function versionLabel() {
  return "Stockfish Lite " + meta.version;
}
