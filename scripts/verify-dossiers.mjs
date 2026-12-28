import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { Chess } from "chess.js";
import { createServer } from "vite";

const flag = process.argv[2];
assert([undefined, "--check", "--resume"].includes(flag));
const server = await createServer({
  configFile: false,
  server: { middlewareMode: true, ws: false, watch: null },
  optimizeDeps: { noDiscovery: true },
});
const load = (mod) => server.ssrLoadModule("/src/" + mod + ".ts");
function digest(value) {
  return createHash("sha256").update(value).digest("hex");
}
const inputs = ["src/domain", "src/application", "src/infrastructure"].flatMap((dir) =>
  readdirSync(dir)
    .filter((f) => f.endsWith(".ts"))
    .sort()
    .map((f) => dir + "/" + f),
);
inputs.push("catalog/engine.json", "src/infrastructure/eco-data.json", "scripts/verify-dossiers.mjs");
const hash = digest(inputs.map((f) => digest(readFileSync(f))).join(""));
const folder = "output/v13/dossiers/" + hash;
mkdirSync(folder, { recursive: true });
const valid = (s) =>
  assert(typeof s === "string" && s.length > 5 && !/\b(undefined|null|TODO|NaN)\b/.test(s), s);
const langs = ["es", "en"];
const bump = (set, type) => {
  set[type] = (set[type] ?? 0) + 1;
};
function normalized(s) {
  return s
    .toLowerCase()
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}
const recent = [];
function checkCopy(es, en) {
  valid(es);
  valid(en);
  assert.notEqual(es, en);
  for (const text of [es, en]) {
    const words = new Set(normalized(text).split(" "));
    for (const old of recent) {
      const common = [...old.words].filter((w) => words.has(w)).length;
      const ratio = common / (old.words.size + words.size - common);
      assert(ratio < 0.9, "Near-duplicate editorial note: " + text + " / " + old.text);
    }
    recent.push({ words, text });
  }
}
try {
  const { atlas, totals, revision, exact, through, lessonLine } = await load("infrastructure/eco");
  const { blackPlans } = await load("application/blackCurriculum");
  const { whitePlans, familyOf } = await load("application/whiteCurriculum");
  const { dossierVersion } = await load("domain/dossier");
  const { annotate } = await load("domain/dossier-annotation");
  const { familyIndex } = await load("domain/dossier-family");
  const { series } = await load("domain/dossier-editorial");
  const { groups, dossierFor } = familyIndex(atlas, {
    family: familyOf,
    white: whitePlans,
    black: blackPlans,
    through,
  });
  assert.equal(groups.size, totals.families);
  const named = new Set();
  const editorial = new Set();
  for (const set of series) {
    assert(!named.has(set.family));
    named.add(set.family);
    checkCopy(...set.transition);
    const b = new Chess();
    const path = set.prefix.split(" ");
    for (const m of path) b.move(m, { strict: true });
    for (const [san, es, en] of set.moves) {
      checkCopy(es, en);
      const key = b.fen().split(" ").slice(0, 4).join(" ") + " " + san;
      assert(!editorial.has(key), key);
      editorial.add(key);
      assert.equal(b.move(san, { strict: true }).san, san);
      path.push(san);
      assert(exact(path).length > 0, path.join(" "));
    }
  }
  const owners = new Set(),
    records = [];
  for (let i = 0; i < atlas.length; i += 100) {
    const file = folder + "/" + i + ".json";
    if (flag === "--resume" && existsSync(file)) {
      const cached = JSON.parse(readFileSync(file, "utf8"));
      for (const r of cached) for (const n of r.notes) owners.add(n.node);
      records.push(...cached);
      continue;
    }
    const batch = [];
    for (const line of atlas.slice(i, i + 100)) {
      const documents = langs.map((lang) => dossierFor(line, lang, 1200));
      for (const data of documents) {
        for (const s of [
          data.white.goal,
          data.black.goal,
          data.transition,
          data.view.development,
          data.view.mistakes,
          data.view.structure,
          data.view.tactics,
          data.view.response,
          data.view.purpose,
        ])
          valid(s);
        assert(lessonLine(data.white.id));
        assert(lessonLine(data.black.id)?.moves.length > 1);
        assert(data.codes.includes(line.eco));
        for (const other of data.transpositions) {
          const level = other.keys.indexOf(line.keys.at(-1));
          assert(level >= 0);
          assert.notDeepEqual(other.moves.slice(0, level), line.moves);
        }
      }
      assert.notEqual(documents[0].white.goal, documents[1].white.goal);
      assert.notEqual(documents[0].black.goal, documents[1].black.goal);
      const notes = [];
      const b = new Chess();
      for (const [ply, san] of line.moves.entries()) {
        assert.equal(b.fen(), line.fens[ply]);
        const legal = b.moves();
        assert.equal(b.move(san, { strict: true }).san, san);
        const node = line.nodes[ply + 1];
        if (owners.has(node)) continue;
        owners.add(node);
        const copies = documents.map((doc, j) =>
          ply === line.moves.length - 1 ? doc.defining : annotate(line, ply, langs[j], 1200),
        );
        const [es, en] = copies;
        assert.notEqual(es.why, en.why);
        for (const copy of copies) {
          for (const s of [copy.why, copy.task, copy.effect]) valid(s);
          assert(copy.choices.length);
          for (const choice of copy.choices) assert(legal.includes(choice));
          if (copy.warning) assert(copy.warning !== san && legal.includes(copy.warning));
          const replay = new Chess(b.fen());
          for (const next of copy.sequence) assert.equal(replay.move(next, { strict: true }).san, next);
        }
        notes.push({ node, source: es.provenance, es: digest(es.why), en: digest(en.why) });
      }
      batch.push({ id: line.id, family: line.family, eco: line.eco, priority: documents[0].priority, notes });
    }
    records.push(...batch);
    if (flag === "--resume") writeFileSync(file, JSON.stringify(batch));
    if (i % 500 === 0) console.log("Dossiers", records.length, "/", atlas.length);
  }
  assert.equal(records.length, totals.rows);
  assert.equal(owners.size, totals.prefixes);
  const bySource = {},
    families = {};
  for (const row of records) {
    bump(families, row.family);
    for (const n of row.notes) bump(bySource, n.source);
  }
  const summary = {
    revision,
    version: dossierVersion,
    rows: records.length,
    families: groups.size,
    languages: langs,
    languageRows: records.length * langs.length,
    prefixes: owners.size,
    normalizedPositions: new Set(atlas.flatMap((l) => l.keys)).size,
    prioritySeries: series.length,
    priorityRows: records.filter((x) => x.priority).length,
    uniqueNewNotes: editorial.size,
    engineSource: "catalog/engine.json",
    bySource,
    humanReview: 0,
  };
  console.log(JSON.stringify(summary, null, 2));
  writeFileSync("output/v13/dossier-coverage.json", JSON.stringify({ summary, families, records }));
} finally {
  await server.close();
}
