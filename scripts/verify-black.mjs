// Exercise the same bilingual material, course index and move generator as the app.
import assert from "node:assert/strict";
import { mkdirSync, writeFileSync } from "node:fs";
import { createServer } from "vite";
import { Chess } from "chess.js";

const runner = await createServer({
  configFile: false,
  envDir: false,
  server: { middlewareMode: true, hmr: false, ws: false, watch: null },
  optimizeDeps: { noDiscovery: true },
});
try {
  const load = (path) => runner.ssrLoadModule("/src/" + path + ".ts");
  const { atlas, revision, examples, lessonLine } = await load("infrastructure/eco");
  const { blackBook, courseSearch } = await load("infrastructure/whiteBook");
  const { blackPlans } = await load("application/blackCurriculum");
  const { courseStep, introduction } = await load("application/whiteLesson");
  const { planCheck } = await load("application/whiteCheck");
  const { studyUrl } = await load("application/whiteCourse");
  const { lesson } = await load("domain/education");
  const { blackReason } = await load("domain/blackReason");
  const { exerciseKey, legacyExerciseKey } = await load("domain/courses");
  const languages = ["es", "en"];
  const all = courseSearch("", "es", "", "b");
  const official = atlas.filter((l) => l.moves.length > 1);
  const prompts = atlas.filter((l) => l.moves.length === 1);
  const seen = new Set();
  const stats = {
    courses: all.length,
    official: official.length,
    decisions: 0,
    whiteMoves: 0,
    corrections: 0,
    firstMoveOnly: prompts.length,
    examples: examples.length,
    exampleDecisions: 0,
  };
  const url = (line) => studyUrl(line.id, "b");
  const validText = (s) => typeof s === "string" && s.length > 7 && !/undefined|NaN|\[object /.test(s);
  assert.deepEqual(new Set(all.map((f) => f.key)), new Set(Object.keys(blackPlans)));
  assert.equal(all.length, courseSearch("", "en", "", "b").length);
  for (const group of all) {
    const main = group.main;
    assert.equal(blackBook.family(main), group);
    assert.equal(main.id, blackPlans[group.key][0]);
    const { preferred, rest } = blackBook.branches(main);
    const visible = new Set([main, ...preferred, ...rest]);
    assert.equal(visible.size, 1 + preferred.length + rest.length, group.key);
    for (const line of group.lines) {
      assert(visible.has(line) && !seen.has(line.id), line.id);
      seen.add(line.id);
    }
    for (const lang of languages) {
      const quiz = planCheck(main.id, lang, "b");
      assert(
        validText(quiz?.prompt) && validText(quiz.reason) && quiz.choices.includes(quiz.answer),
        main.id,
      );
      assert.equal(new Set(quiz.choices).size, 3);
    }
  }
  assert.equal(seen.size, official.length + examples.length);
  const starts = prompts.map((l) => {
    const { main } = blackBook.family(l);
    assert.equal(main.moves[0], l.moves[0], l.name);
    return { id: l.id, first: l.moves[0], course: url(main) };
  });
  const rows = [];
  const tested = new Set();
  for (const line of [...official, ...examples]) {
    const { id, moves, warnings } = line;
    assert(seen.has(id) && lessonLine(id) === line, id);
    const group = blackBook.family(line);
    const guided = lesson(line, "b", "guided");
    const recall = lesson(line, "b", "recall");
    assert.equal(guided.length, Math.floor(moves.length / 2));
    assert.deepEqual(
      guided.map((q) => q.solutions),
      recall.map((q) => q.solutions),
    );
    for (const [i, q] of guided.entries()) {
      const ply = 2 * i + 1;
      assert.equal(q.ply, ply);
      assert.equal(q.fen, line.fens[ply]);
      assert.equal(q.fen.split(" ")[1], "b");
      assert.equal(q.last, line.uci[ply - 1]);
      assert.equal(q.solutions[0], warnings[ply]?.[0] ?? moves[ply]);
      assert.equal(legacyExerciseKey(q), ["eco-" + id, ply, line.keys[ply]].join("@"));
      assert.equal(
        exerciseKey(q),
        "fsrs:2:" +
          JSON.stringify([line.keys[ply], "opening", "exact", false, ["eco-" + id, ply], q.solutions]),
      );
      assert.equal(exerciseKey(q), exerciseKey(recall[i]));
      if (warnings[ply]) {
        assert.notEqual(q.solutions[0], moves[ply]);
        assert(new Chess(q.fen).move(q.solutions[0], { strict: true }));
        stats.corrections++;
      }
    }
    for (const lang of languages) {
      const intro = introduction(group, line, lang, 1200, "b");
      assert(validText(intro.plan), id);
      if (line !== group.main) assert(intro.delta, id);
      const tail = moves.length % 2 ? moves.length - 2 : moves.length - 1;
      const step = courseStep(group, line, tail, lang, 1200, "b");
      assert(validText(step.context), id);
      assert.equal(!!step.finalReply, !!(moves.length % 2 && !warnings[tail]), id);
      if (step.finalReply) assert.equal(step.finalReply.fen, line.fen);
    }
    for (const [i, san] of moves.entries()) {
      const path = moves.slice(0, i + 1).join(" ");
      if (tested.has(path)) continue;
      tested.add(path);
      const board = new Chess(line.fens[i]);
      assert.equal(board.move(san, { strict: true }).lan, line.uci[i]);
      assert.equal(board.fen(), line.fens[i + 1]);
      for (const after of i % 2 ? [false, true] : [true]) {
        const notes = languages.map((lang) => blackReason(line, i, lang, 1200, after));
        assert.notEqual(notes[0].why, notes[1].why, path);
        for (const note of notes) {
          assert(validText(note.why), path);
          assert(
            note.marks.every((m) => /^[a-h][1-8]$/.test(m)),
            path,
          );
          for (const arrow of note.arrows ?? []) {
            const from = arrow.slice(0, 2);
            assert(
              board.attackers(arrow.slice(2, 4), board.get(from)?.color).includes(from),
              path + " " + arrow,
            );
          }
        }
      }
    }
    if (line.sourceId) stats.exampleDecisions += guided.length;
    else {
      stats.decisions += guided.length;
      stats.whiteMoves += moves.length - guided.length;
    }
    rows.push({
      id,
      source: line.sourceId ? "Tempofoil" : "Lichess",
      course: group.key,
      url: url(line),
      main: url(group.main),
      guided: guided.length,
      recall: recall.length,
      autoWhite: line.moves.length - guided.length,
    });
  }
  mkdirSync("output", { recursive: true });
  writeFileSync(
    "output/black-coverage.json",
    JSON.stringify({ revision, stats, languages, starts, rows }, null, 2) + "\n",
  );
  console.log("Black lesson coverage", stats);
} finally {
  await runner.close();
}
