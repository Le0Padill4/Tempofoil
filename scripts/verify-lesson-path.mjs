// From the repository root: node scripts/verify-lesson-path.mjs
// Exercise the same TypeScript modules as the UI without a browser or listening port.
import assert from "node:assert/strict";
import { mkdirSync, writeFileSync } from "node:fs";
import { Chess } from "chess.js";
import { createServer } from "vite";

const elo = 1200;
const output = "output/coach/qa";
mkdirSync(output, { recursive: true });
const server = await createServer({
  configFile: false,
  cacheDir: output + "/vite",
  server: { middlewareMode: true, hmr: false, ws: false, watch: null },
  optimizeDeps: { noDiscovery: true },
});

function verifyText(value) {
  assert.equal(typeof value, "string");
  assert.ok(value.trim() && !/\b(?:undefined|NaN|null|placeholder|TODO)\b/.test(value), value);
}

function verifyCoach(q, coach, board, played) {
  let english;
  for (const lang of ["en", "es"]) {
    for (const field of ["title", "detail", "hint"]) verifyText(q[field][lang]);
    const guidance = coach(q, lang);
    for (const field of ["goal", "why", "piece"]) verifyText(guidance[field]);
    assert.ok(guidance.piece.includes(played.from));
    assert.ok(!guidance.piece.includes(played.to));
    assert.ok(guidance.marks.length > 0 && guidance.marks.every((sq) => /^[a-h][1-8]$/.test(sq)));
    const quiz = guidance.check;
    assert.ok(quiz, "Missing follow-up question");
    for (const field of ["answer", "reason", "prompt"]) verifyText(quiz[field]);
    assert.equal(quiz.choices.length, 3);
    assert.equal(new Set(quiz.choices).size, 3);
    assert.ok(quiz.choices.includes(quiz.answer));
    if (lang === "en") {
      english = quiz;
      if (quiz.prompt.startsWith("Which square does")) {
        const controlled = quiz.choices.filter((sq) => board.attackers(sq, played.color).includes(played.to));
        assert.deepEqual(controlled, [quiz.answer]);
      }
      if (quiz.prompt.includes("allows an immediate recapture")) {
        const recaptures = board.moves({ verbose: true }).filter((m) => m.captured && m.to === played.to);
        const legal = quiz.choices.filter((sq) => recaptures.some((m) => m.from === sq));
        assert.deepEqual(legal, [quiz.answer]);
      }
    } else {
      assert.equal(quiz.answer, english.answer);
      assert.deepEqual(quiz.choices, english.choices);
      assert.notEqual(quiz.prompt, english.prompt);
    }
  }
}

function verifyCard(q, target, color, coach) {
  assert.ok(q.applied);
  assert.equal(q.line, "eco-" + target.id);
  assert.equal(q.fen, target.fens[q.ply]);
  assert.equal(q.last, target.uci[q.ply - 1]);
  const board = new Chess(q.fen);
  assert.equal(board.turn(), color);
  assert.ok(!board.isGameOver());
  assert.equal(new Set(q.solutions).size, q.solutions.length);
  const sourceMove = target.moves[q.ply];
  const correction = target.warnings[q.ply]?.[0];
  const expected = correction ?? sourceMove;
  assert.ok(q.solutions.includes(expected));
  if (correction) assert.ok(!q.solutions.includes(sourceMove));
  for (const san of q.solutions) {
    const played = board.move(san, { strict: true });
    assert.equal(played.san, san);
    assert.equal(played.color, color);
    // Only a verified engine alternative or a second mate in one is acceptable.
    if (san !== expected) {
      if (expected.endsWith("#")) assert.ok(board.isCheckmate());
      else assert.equal(san, target.recommendations[q.ply]?.[1]);
    }
    verifyCoach({ ...q, solutions: [san] }, coach, board, played);
    board.undo();
  }
}

function describeBranch(line, target, items, cards, color, lesson) {
  const { ply, solutions } = cards[0];
  const previous = line.moves[ply - 1];
  const reply = target.moves[ply - 1];
  if (line.id === target.id) {
    const puzzle = lesson(line, color, "puzzle", elo);
    const signature = (q) => [q.ply, q.solutions];
    assert.deepEqual(cards.map(signature), puzzle.map(signature));
    return { kind: "fallback" };
  }
  assert.equal(cards.length, 1);
  assert.ok(ply >= 1 && ply <= line.moves.length + 1);
  assert.deepEqual(line.moves.slice(0, ply - 1), target.moves.slice(0, ply - 1));
  assert.ok(!items.some((q) => line.keys[q.ply] === target.keys[ply]), "Recycled recall position");
  assert.ok(!target.warnings.some((flag, i) => flag && i <= ply && i % 2 === ply % 2), "Unsafe learner move");
  const changed = previous !== undefined && previous !== reply;
  if (changed) {
    // The opponent may have closed the source line. There is no prior answer
    // to compare in that case, but the opponent's choice must still differ.
    if (ply < line.moves.length) assert.notEqual(line.moves[ply], target.moves[ply]);
    else assert.equal(ply, line.moves.length);
  } else {
    assert.ok(ply >= line.moves.length);
    assert.deepEqual(target.moves.slice(0, line.moves.length), line.moves);
  }
  const priorAnswer = items.find((q) => q.ply === ply)?.solutions[0];
  return {
    kind: changed ? "changed" : "extension",
    finalReply: changed && ply === line.moves.length,
    previous,
    reply,
    priorAnswer,
    samePlayable: !!priorAnswer && solutions.includes(priorAnswer),
    crossFamily: target.family !== line.family,
  };
}

function summarize(rows) {
  return Object.fromEntries(
    ["changed", "extension", "fallback"].map((kind) => {
      const group = rows.filter((row) => row.kind === kind);
      const count = (predicate) => group.filter(predicate).length;
      return [
        kind,
        {
          pairs: group.length,
          white: count((r) => r.color === "w"),
          black: count((r) => r.color === "b"),
          cards: group.reduce((n, r) => n + r.positions.length, 0),
          finalReply: count((r) => r.finalReply),
          multipleSolutions: count((r) => r.positions.some((p) => p.solutions.length > 1)),
          previousAnswerAccepted: count((r) => r.samePlayable),
          crossFamily: count((r) => r.crossFamily),
        },
      ];
    }),
  );
}

try {
  const { atlas, byId, revision, exact, totals } = await server.ssrLoadModule("/src/infrastructure/eco.ts");
  const { lesson } = await server.ssrLoadModule("/src/domain/education.ts");
  const { applyLine } = await server.ssrLoadModule("/src/application/lessonPath.ts");
  const { coach } = await server.ssrLoadModule("/src/domain/coach.ts");
  assert.ok(atlas.length > 0);
  assert.equal(atlas.length, totals.rows);
  assert.equal(atlas.length, byId.size);
  const rows = [],
    errors = [];
  const distinct = new Set();
  let sourcePlies = 0,
    skippedBlack = 0,
    appliedCards = 0,
    solutions = 0;
  for (const line of atlas) {
    const replay = new Chess();
    for (const [ply, san] of line.moves.entries()) {
      assert.equal(replay.fen(), line.fens[ply], line.id);
      assert.equal(replay.move(san, { strict: true }).lan, line.uci[ply], line.id);
      sourcePlies++;
    }
    assert.equal(replay.fen(), line.fen, line.id);
    for (const color of ["w", "b"]) {
      const source = { id: line.id, eco: line.eco, source: line.pgn, color };
      try {
        const items = lesson(line, color, "recall", elo);
        assert.equal(items.length, Math.floor((line.moves.length + Number(color === "w")) / 2));
        if (!items.length) {
          assert.ok(color === "b" && line.moves.length === 1);
          skippedBlack++;
          continue;
        }
        for (const [index, q] of items.entries()) {
          assert.equal(q.ply, 2 * index + Number(color === "b"));
          assert.equal(q.fen, line.fens[q.ply]);
          assert.equal(q.solutions[0], line.warnings[q.ply]?.[0] ?? line.moves[q.ply]);
        }
        const cards = applyLine(items, line, exact, lesson, elo);
        assert.ok(cards.length);
        const target = byId.get(cards[0].line.slice(4));
        assert.ok(target);
        const branch = describeBranch(line, target, items, cards, color, lesson);
        const positions = cards.map((q) => {
          verifyCard(q, target, color, coach);
          return { ply: q.ply, solutions: q.solutions };
        });
        for (const q of cards) {
          distinct.add(target.keys[q.ply]);
          appliedCards++;
          solutions += q.solutions.length;
        }
        rows.push({
          ...source,
          ...branch,
          to: target.id,
          played: target.moves.slice(0, cards[0].ply),
          positions,
        });
      } catch (error) {
        errors.push({ ...source, error: error.stack });
        if (errors.length <= 3) console.error(errors.at(-1));
      }
    }
  }
  const report = {
    revision,
    elo,
    lines: atlas.length,
    sourcePlies,
    skippedBlack,
    trainablePairs: 2 * atlas.length - skippedBlack,
    pass: rows.length,
    failed: errors.length,
    appliedCards,
    distinctPositions: distinct.size,
    solutions,
    byKind: summarize(rows),
  };
  for (const [name, content] of Object.entries({ report, cases: rows, issues: errors })) {
    writeFileSync(
      output + "/lesson-" + name + ".json",
      JSON.stringify(content, null, name === "cases" ? 0 : 2) + "\n",
    );
  }
  console.log(report);
  assert.equal(report.pass, report.trainablePairs, "Failed lessons in " + output + "/lesson-issues.json");
} finally {
  await server.close();
}
