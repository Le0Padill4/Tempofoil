// Use the same compiled TypeScript as the app, without launching a web server.
import { createServer } from "vite";
import { Chess } from "chess.js";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
const arg = process.argv[2];
assert.ok([undefined, "--check", "--resume"].includes(arg));
const runner = await createServer({
  configFile: false,
  server: { middlewareMode: true, hmr: false, ws: false, watch: null },
  optimizeDeps: { noDiscovery: true },
});
const hash = (bytes) => createHash("sha256").update(bytes).digest("hex");
const read = (file) => readFileSync(file, "utf8");
const inputs = [
  "src/domain/eco.ts",
  "src/domain/notation.ts",
  "src/domain/education.ts",
  "src/domain/position-comparisons.ts",
  "src/domain/catalog-names.ts",
  "src/domain/catalog-patterns.ts",
  "src/infrastructure/eco.ts",
  "src/infrastructure/eco-data.json",
  "catalog/engine.json",
  "scripts/catalog-coverage.mjs",
];
const fingerprint = hash(inputs.map((f) => hash(read(f))).join(""));
const proof = "docs/catalog-coverage.json";
const cache = "output/catalog-checks/" + fingerprint + "/";
const modes = ["guided", "recall", "puzzle"];
const elo = 1200;
const validCopy = (value) => {
  assert.equal(typeof value, "string");
  assert.ok(value.trim().length > 0 && !/\b(undefined|null|NaN|TODO|placeholder)\b/.test(value), value);
};
try {
  const { atlas, byId, revision, totals, searchCatalog, exact, through, isBookMove } =
    await runner.ssrLoadModule("/src/infrastructure/eco.ts");
  const { overview, lesson, teach } = await runner.ssrLoadModule("/src/domain/education.ts");
  const engine = JSON.parse(read("catalog/engine.json"));
  assert.equal(engine.commit, revision);
  assert.equal(Object.keys(engine.general).length, totals.positions);
  assert.equal(byId.size, totals.rows);
  const verifiedNodes = new Set();
  const rows = [];
  function verify(line) {
    const issues = [];
    assert.equal(byId.get(line.id), line);
    assert.ok(exact(line.moves).includes(line));
    assert.ok(through(line.fen).includes(line));
    assert.ok(searchCatalog(line.pgn).includes(line));
    assert.ok(searchCatalog(line.nameEs).includes(line));
    assert.ok(searchCatalog(line.name).includes(line));
    const chess = new Chess();
    for (const [i, san] of line.moves.entries()) {
      assert.equal(chess.fen(), line.fens[i]);
      assert.ok(isBookMove(chess.fen(), san));
      const warning = line.warnings[i];
      if (warning) {
        const better = warning[0];
        assert.notEqual(better, san);
        assert.ok(chess.moves().includes(better));
        issues.push([i, san, better]);
      }
      const move = chess.move(san, { strict: true });
      assert.equal(move.lan, line.uci[i]);
      assert.equal(move.after, line.fens[i + 1]);
      const node = line.nodes[i + 1];
      if (!verifiedNodes.has(node)) {
        const reply = line.recommendations[i + 1]?.[1];
        if (reply) assert.ok(chess.moves().includes(reply));
        else assert.ok(chess.isGameOver());
        verifiedNodes.add(node);
      }
    }
    assert.equal(chess.fen(), line.fen);
    const follow = new Chess(line.fen);
    for (const move of line.principal ?? []) follow.move(move, { strict: true });
    const education = {};
    for (const lang of ["es", "en"]) {
      const notes = overview(line, lang, elo);
      for (const [label, value] of Object.entries(notes)) {
        if (label === "risk" && !value) continue;
        if (Array.isArray(value)) {
          assert.ok(value.length);
          value.forEach(validCopy);
        } else validCopy(value);
      }
      const text = line.moves.map((_, i) => teach(line, i, lang, elo));
      text.forEach(validCopy);
      education[lang] = hash(JSON.stringify([notes, text]));
    }
    assert.notEqual(education.es, education.en);
    const exercises = {};
    for (const color of ["w", "b"]) {
      const count = color === "w" ? Math.ceil(line.moves.length / 2) : Math.floor(line.moves.length / 2);
      const sets = {};
      for (const mode of modes) {
        const cards = lesson(line, color, mode, elo);
        if (mode === "puzzle" && count) assert.ok(cards.length >= 1 && cards.length <= 3);
        else assert.equal(cards.length, count);
        const plies = cards.map((q) => {
          assert.equal(q.line, "eco-" + line.id);
          assert.equal(q.fen, line.fens[q.ply]);
          assert.equal(q.last, line.uci[q.ply - 1]);
          assert.equal(q.fen.split(" ")[1], color);
          assert.ok(q.solutions.includes(line.warnings[q.ply]?.[0] ?? line.moves[q.ply]));
          if (q.solutions.length > 1)
            assert.ok(q.solutions.every((s) => new Chess(q.fen).move(s).san.endsWith("#")));
          if (line.warnings[q.ply]) assert.ok(!q.solutions.includes(line.moves[q.ply]));
          for (const lang of ["en", "es"])
            for (const field of ["title", "detail", "hint"]) validCopy(q[field][lang]);
          return q.ply;
        });
        if (count) sets[mode] = plies;
      }
      if (count) exercises[color] = sets;
    }
    return {
      id: line.id,
      source: line.source.split("/").at(-1),
      route: "#openings/eco/" + line.id,
      eco: line.eco,
      plies: line.moves.length,
      education,
      exercises,
      corrections: issues,
      legal: true,
      discoverable: true,
    };
  }
  if (arg === "--resume") mkdirSync(cache, { recursive: true });
  for (let i = 0; i < atlas.length; i += 100) {
    const checkpoint = cache + i + ".json";
    const cached = arg === "--resume" && existsSync(checkpoint);
    const chunk = cached ? JSON.parse(read(checkpoint)) : atlas.slice(i, i + 100).map(verify);
    if (arg === "--resume" && !cached) writeFileSync(checkpoint, JSON.stringify(chunk));
    rows.push(...chunk);
    if (i % 500 === 0) console.log("Validated", rows.length, "of", totals.rows);
  }
  assert.equal(rows.length, totals.rows);
  const byMode = Object.fromEntries(
    modes.map((m) => [
      m,
      rows.reduce((sum, line) => sum + Object.values(line.exercises).reduce((n, c) => n + c[m].length, 0), 0),
    ]),
  );
  const summary = {
    ...totals,
    eligibleSides: rows.reduce((n, l) => n + Object.keys(l.exercises).length, 0),
    byMode,
    cards: Object.values(byMode).reduce((n, c) => n + c, 0),
    correctedLines: rows.filter((l) => l.corrections.length).length,
    correctedPrefixes: Object.keys(engine.flagged).length,
  };
  const metadata = {
    revision,
    fingerprint,
    elo,
    summary,
    sourceBase: "https://github.com/lichess-org/chess-openings/blob/" + revision + "/",
    education: "SHA-256 of JSON [overview, teach for each ply] in src/domain/education.ts",
    exercises:
      "Zero-based source plies by color and mode. Call lesson(byId.get(id), color, mode, elo). Corrections list ply, historical SAN and replacement.",
  };
  const result = JSON.stringify({ ...metadata, rows }).replaceAll('},{"id":', '},\n{"id":') + "\n";
  if (arg === "--check")
    assert.ok(
      existsSync(proof) && read(proof) === result,
      "Coverage differs. Rebuild, inspect, then commit the report.",
    );
  else writeFileSync(proof, result);
  console.log(JSON.stringify(summary));
} finally {
  await runner.close();
}
