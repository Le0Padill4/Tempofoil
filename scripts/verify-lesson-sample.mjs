// Cross-check a stratified sample against chess.js independently of the catalog builder.
// The selected legal positions and both languages are written only under output/ for review.
import { Chess } from "chess.js";
import assert from "node:assert/strict";
import fs from "node:fs";
import { createServer } from "vite";
const server = await createServer({
  configFile: false,
  server: { middlewareMode: true, ws: false, watch: null },
  optimizeDeps: { noDiscovery: true },
});
const mod = (path) => server.ssrLoadModule("/src/" + path + ".ts");
const dir = "output/v14/qa14/";
const sqkey = (fen) => new Chess(fen).fen().split(" ").slice(0, 4).join(" ");
const play = (board, san) => board.move(san, { strict: true });
fs.mkdirSync(dir, { recursive: true });
try {
  const { atlas } = await mod("infrastructure/eco");
  const { extendedSeries } = await mod("domain/dossier-extended");
  const { annotate, noteFor } = await mod("domain/dossier-annotation");
  const { lesson } = await mod("domain/education");
  const used = new Set();
  const annotations = [];
  for (const { family, prefix, moves } of extendedSeries) {
    const ch = new Chess(),
      path = prefix.split(" ");
    for (const san of path) play(ch, san);
    for (const [san, es, en] of moves) {
      const key = sqkey(ch.fen()) + " " + san;
      assert(!used.has(key));
      used.add(key);
      const move = play(ch, san);
      path.push(san);
      assert.deepEqual(noteFor(move, "es"), { source: "editorial-1.4", text: es });
      assert.deepEqual(noteFor(move, "en"), { source: "editorial-1.4", text: en });
      const line = atlas.find((l) => l.moves.slice(0, path.length).join(" ") === path.join(" "));
      assert(line, family + " " + path.join(" "));
      assert.equal(sqkey(line.fens[path.length]), sqkey(ch.fen()));
      const ply = path.length - 1;
      const displayed = annotate(line, ply, "es", 1200);
      const newAttacks = {},
        defenders = {};
      for (const square of ch
        .board()
        .flat()
        .map((_, i) => "abcdefgh"[i % 8] + (8 - Math.floor(i / 8)))) {
        if (ch.attackers(square, move.color).includes(move.to))
          newAttacks[square] = ch.get(square)?.type ?? "empty";
        if (ch.get(square)) defenders[square] = ch.attackers(square, ch.get(square).color);
      }
      annotations.push({
        family,
        ply: ply + 1,
        san,
        es,
        en,
        position: move.after,
        provenance: displayed.provenance,
        displayed: displayed.why,
        attacks: newAttacks,
        defenders,
        responses: ch.moves(),
      });
    }
  }
  assert(used.size >= 62);
  assert(annotations.every((a) => a.provenance === "editorial-1.4"));
  fs.writeFileSync(dir + "all-notes.json", JSON.stringify(annotations, null, 2));
  const rows = [];
  const translation = (s) => s.length > 5 && !/\b(undefined|TODO|null|NaN)\b/.test(s);
  const records = new Map();
  for (const line of atlas)
    for (let i = 1; i <= line.moves.length; i++) {
      const p = line.keys[i],
        paths = records.get(p) ?? new Set();
      paths.add(line.moves.slice(0, i).join(" "));
      records.set(p, paths);
    }
  const transposed = (l) => l.keys.slice(1).some((k) => records.get(k)?.size > 1);
  for (const volume of "ABCDE") {
    const subset = atlas.filter((l) => l.eco.startsWith(volume));
    const samples = new Set();
    for (const predicate of [
      (l) => l.moves.at(-1).endsWith("#"),
      (l) => l.warnings.some(Boolean),
      (l) => transposed(l),
      (l) => l.moves.length === 1,
      (l) => /trap/i.test(l.name),
      (l) => /gambit/i.test(l.name),
      (l) => l.moves.includes("O-O-O"),
    ]) {
      const row = subset.find(predicate);
      if (row) samples.add(row);
    }
    const byLength = [...subset].sort((a, b) => b.moves.length - a.moves.length);
    samples.add(byLength[0]);
    const families = new Set([...samples].map((l) => l.family));
    for (let k = 0; samples.size < 25 && k < subset.length; k++) {
      const row = subset[(k * 13 + Math.floor(subset.length / 7)) % subset.length];
      if (!families.has(row.family)) {
        samples.add(row);
        families.add(row.family);
      }
    }
    assert(subset.length >= 25);
    for (let k = 0; samples.size < 25 && k < 25; k++)
      samples.add(subset[Math.floor((k * (subset.length - 1)) / 24)]);
    assert.equal(samples.size, 25);
    for (const line of samples) {
      const b = new Chess();
      const item = {
        id: line.id,
        eco: line.eco,
        name: line.name,
        plies: line.moves.length,
        transposition: transposed(line),
        mate: line.moves.at(-1).endsWith("#"),
        exerciseCount: 0,
        annotations: [],
        warnings: 0,
      };
      for (const [ply, san] of line.moves.entries()) {
        assert.equal(sqkey(b.fen()), sqkey(line.fens[ply]));
        const available = b.moves();
        const m = play(b, san);
        assert.equal(m.lan, line.uci[ply]);
        assert.equal(m.san, san);
        const notes = {};
        for (const lang of ["es", "en"]) {
          const note = annotate(line, ply, lang, 1200);
          assert(translation(note.why) && translation(note.task) && translation(note.effect));
          assert(note.choices.length > 0 && note.choices.every((a) => available.includes(a)));
          if (line.warnings[ply]) {
            assert.equal(note.sequence.length, 0);
            assert.notEqual(note.choices[0], san);
            if (lang === "es") item.warnings++;
          }
          const continuation = new Chess(b.fen());
          for (const step of note.sequence) play(continuation, step);
          notes[lang] = note.why;
          notes.source = note.provenance;
        }
        assert.notEqual(notes.es, notes.en);
        item.annotations.push({ san, fen: m.before, ...notes });
      }
      assert.equal(sqkey(b.fen()), sqkey(line.fen));
      for (const color of ["w", "b"])
        for (const mode of ["guided", "recall", "puzzle"]) {
          const exercises = lesson(line, color, mode, 1200);
          const turns = line.moves.filter((_, i) => i % 2 === (color === "w" ? 0 : 1)).length;
          if (mode !== "puzzle") assert.equal(exercises.length, turns);
          assert.equal(!!turns, !!exercises.length);
          for (const q of exercises) {
            const board = new Chess(q.fen);
            assert.equal(color, board.turn());
            assert.equal(q.fen, line.fens[q.ply]);
            assert(translation(q.hint.es) && translation(q.hint.en));
            assert(q.solutions.length && q.solutions.every((s) => board.moves().includes(s)));
            if (q.correction) assert(!q.solutions.includes(line.moves[q.ply]));
            item.exerciseCount++;
          }
        }
      rows.push(item);
    }
  }
  fs.writeFileSync(dir + "legal-sample.json", JSON.stringify(rows, null, 2));
  const sum = (key) => rows.reduce((acc, v) => acc + Number(v[key]), 0);
  const summary = {
    notes: annotations.length,
    covered: annotations.filter((a) => a.provenance === "editorial-1.4").length,
    distinctSamples: new Set(rows.map((r) => r.id)).size,
    volumes: Object.fromEntries([..."ABCDE"].map((v) => [v, rows.filter((r) => r.eco[0] === v).length])),
    plies: sum("plies"),
    exercises: sum("exerciseCount"),
    transposed: sum("transposition"),
    mate: sum("mate"),
    warnings: sum("warnings"),
    traps: rows.filter((r) => /trap/i.test(r.name)).length,
  };
  fs.writeFileSync(dir + "summary.json", JSON.stringify(summary, null, 2));
  console.log(summary);
} finally {
  await server.close();
}
