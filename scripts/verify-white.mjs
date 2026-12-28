// Exhaustively check the same domain functions used by the lessons.
// This is a catalog check, not a claim that a human reviewed every sentence.
import assert from "node:assert/strict";
import { mkdirSync, writeFileSync } from "node:fs";
import { Chess } from "chess.js";
import { createServer } from "vite";

const runner = await createServer({
  configFile: false,
  envDir: false,
  server: { middlewareMode: true, hmr: false, ws: false, watch: null },
  optimizeDeps: { noDiscovery: true },
});
try {
  const load = (path) => runner.ssrLoadModule("/src/" + path + ".ts");
  const { atlas, totals, revision, byId } = await load("infrastructure/eco");
  const { whiteBook, courseSearch } = await load("infrastructure/whiteBook");
  const { explainWhite, introduction } = await load("application/whiteLesson");
  const { whitePlans, historical } = await load("application/whiteCurriculum");
  const { studyUrl, londonChapter } = await load("application/whiteCourse");
  const { planCheck } = await load("application/whiteCheck");
  const { lesson } = await load("domain/education");
  const languages = ["es", "en"];
  const names = new Set(atlas.map((l) => l.family));
  assert.deepEqual(new Set(Object.keys(whitePlans)), names);
  for (const [name, [id, es, en]] of Object.entries(whitePlans)) {
    assert.equal(byId.get(id)?.family, name);
    assert(es && en && es !== en);
    for (const lang of languages) {
      const quiz = planCheck(id, lang);
      assert(quiz?.prompt && quiz.reason && quiz.choices.includes(quiz.answer), id);
      assert.equal(new Set(quiz.choices).size, 3, id);
    }
  }
  const discoverable = new Set();
  for (const family of courseSearch("", "es")) {
    const line = family.main;
    const { preferred, rest } = whiteBook.branches(line);
    const listing = [line, ...preferred, ...rest];
    const ids = new Set(listing.map((l) => l.id));
    assert.equal(listing.length, ids.size);
    assert(planCheck(line.id, "es") || londonChapter(line.id)?.check);
    for (const l of family.lines) {
      assert(ids.has(l.id), l.id);
      assert(!discoverable.has(l.id));
      discoverable.add(l.id);
    }
  }
  assert.equal(discoverable.size, atlas.length);
  const seen = new Set();
  const stats = {
    families: names.size,
    courses: whiteBook.families.length,
    lines: 0,
    whiteDecisions: 0,
    blackReplies: 0,
    plies: 0,
    corrections: 0,
    uniquePrefixes: 0,
  };
  const rows = [];
  for (const line of atlas) {
    const group = whiteBook.family(line);
    const guided = lesson(line, "w", "guided");
    const recall = lesson(line, "w", "recall");
    assert.equal(guided.length, Math.ceil(line.moves.length / 2));
    assert.deepEqual(
      guided.map((q) => q.solutions),
      recall.map((q) => q.solutions),
    );
    for (const [index, q] of guided.entries()) {
      const ply = index * 2;
      assert.equal(q.fen, line.fens[ply]);
      assert.equal(q.ply, ply);
      assert.equal(q.fen.split(" ")[1], "w");
      assert.equal(q.solutions[0], line.warnings[ply]?.[0] ?? line.moves[ply]);
      if (line.warnings[ply]) {
        assert.notEqual(q.solutions[0], line.moves[ply]);
        assert(new Chess(q.fen).move(q.solutions[0], { strict: true }));
        stats.corrections++;
      }
    }
    for (const lang of languages) {
      const intro = introduction(group, line, lang, 1200);
      assert(intro.plan.length > 10 && !/undefined|NaN/.test(intro.plan), line.id);
      if (group.main !== line) assert(intro.delta, line.id);
    }
    for (const [i, san] of line.moves.entries()) {
      const node = line.nodes[i + 1];
      const skip = seen.has(node) && !londonChapter(line.id) && i !== 0;
      seen.add(node);
      if (skip) continue;
      const game = new Chess(line.fens[i]);
      assert.equal(game.move(san, { strict: true }).lan, line.uci[i]);
      assert.equal(game.fen(), line.fens[i + 1]);
      const reasons = languages.map((lang) => explainWhite(line, i, lang, 1200, true));
      assert.notEqual(reasons[0].why, reasons[1].why);
      for (const result of reasons) {
        assert(result.why && !/undefined|NaN/.test(result.why), line.id + "@" + i);
        assert(result.marks.every((m) => /^[a-h][1-8]$/.test(m)));
        for (const arrow of result.arrows ?? []) {
          const from = arrow.slice(0, 2);
          const to = arrow.slice(2, 4);
          assert(game.attackers(to, game.get(from).color).includes(from), line.id + "@" + i + " " + arrow);
        }
      }
    }
    stats.plies += line.moves.length;
    stats.whiteDecisions += guided.length;
    stats.blackReplies += line.moves.length - guided.length;
    stats.lines++;
    rows.push({
      id: line.id,
      course: group.key,
      url: studyUrl(line.id),
      main: studyUrl(group.main.id),
      guided: guided.length,
      recall: recall.length,
      plies: line.moves.length,
      correction: historical(line),
    });
  }
  stats.uniquePrefixes = seen.size;
  assert.equal(seen.size, totals.prefixes);
  mkdirSync("output", { recursive: true });
  writeFileSync(
    "output/white-coverage.json",
    JSON.stringify({ revision, stats, languages, rows }, null, 2) + "\n",
  );
  console.log("White lesson coverage", stats);
} finally {
  await runner.close();
}
