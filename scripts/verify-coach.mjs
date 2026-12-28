// Check the production coaching functions through Vite's TypeScript loader.
// No HTTP listener, credentials, game imports or engine downloads are needed.
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { mkdirSync, readFileSync, renameSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { Chess, SQUARES } from "chess.js";
import { createServer } from "vite";

const root = fileURLToPath(new URL("../", import.meta.url));
const read = (path) => readFileSync(root + path, "utf8");
const data = JSON.parse(read("src/infrastructure/eco-data.json"));
const engine = JSON.parse(read("catalog/engine.json"));
assert.equal(data.commit, engine.commit, "Stale corrections for this catalog revision");
assert.equal(data.nodes.length - 1, data.totals.prefixes);
const languages = ["es", "en"];

// Compute legal solutions independently from the quiz choices. The six
// editorial question types refer to plans, not just square control.
function customAnswers(board, move) {
  const { color, to, from, lan } = move;
  const other = board.turn();
  const covers = (sq, source) => board.attackers(sq, color).includes(source);
  switch (lan) {
    case "e2e4":
      return board.findPiece({ type: "b", color }).filter((sq) => covers(from, sq));
    case "f1c4":
      return board.findPiece({ type: "p", color: other }).filter((sq) => covers(sq, to));
    case "f1b5": {
      const attackedKnights = board.findPiece({ type: "n", color: other }).filter((sq) => covers(sq, to));
      return board
        .findPiece({ type: "p", color: other })
        .filter((sq) => board.attackers(sq, other).some((n) => attackedKnights.includes(n)));
    }
    case "c5d4":
      return board
        .moves({ verbose: true })
        .filter((m) => m.piece === "n" && m.to === to && m.captured)
        .map((m) => m.from);
    case "e4e5":
      return board.attackers(to, color).filter((sq) => board.get(sq)?.type === "p");
    case "c2c4": {
      const reply = new Chess(board.fen());
      const accepted = reply.move("dxc4", { strict: true });
      return SQUARES.filter(
        (sq) =>
          board.attackers(sq, other).includes(accepted.from) &&
          !reply.attackers(sq, other).includes(accepted.to),
      );
    }
    default:
      assert.fail(`Add a rule for the editorial question on ${lan}`);
  }
}

function answers(board, move, idea) {
  const { to, color } = move;
  if (idea?.question) return ["editorial", customAnswers(board, move)];
  if (move.isKingsideCastle() || move.isQueensideCastle()) {
    const rook = (move.isKingsideCastle() ? "f" : "d") + to[1];
    assert.deepEqual(board.get(rook), { type: "r", color });
    return ["castling", [rook]];
  }
  if (board.inCheck()) {
    const king = board.findPiece({ type: "k", color: board.turn() })[0];
    const checkers = board.attackers(king, color);
    const defenders = board.attackers(checkers[0], color);
    if (board.isCheckmate() && defenders.length && board.attackers(checkers[0], board.turn()).includes(king))
      return ["mateSupport", defenders];
    return ["check", checkers];
  }
  if (!idea && move.captured && !move.promotion) {
    const recaptures = board.moves({ verbose: true }).filter((m) => m.to === to && m.captured);
    if (recaptures.length) return ["recapture", recaptures.map((m) => m.from)];
  }
  return ["control", SQUARES.filter((sq) => board.attackers(sq, color).includes(to))];
}

function counters() {
  return {
    decisions: 0,
    localizedResults: 0,
    explanation: { editorial: 0, geometry: 0 },
    questions: {},
    answerSlots: [0, 0, 0],
    longestExplanationWords: 0,
  };
}

function validate(result, move, valid) {
  const { goal, why, piece, marks, check } = result;
  assert.ok(check, "Missing question");
  for (const text of [goal, why, piece, check.prompt, check.reason]) {
    assert.ok(typeof text === "string" && text.trim().length);
    assert.doesNotMatch(text, /\b(undefined|NaN|null|TODO|placeholder)\b/);
    assert.ok(text.trim().split(/\s+/).length <= 30, text);
  }
  assert.doesNotMatch(goal, /[a-h][1-8]|[O0]-[O0]/i, "Goal discloses notation");
  assert.deepEqual(piece.match(/[a-h][1-8]/g), [move.from], "Piece hint must identify only the origin");
  assert.ok(!piece.includes(move.san) && !piece.includes(move.to), "Piece hint discloses the solution");
  assert.ok(marks.length && marks.every((sq) => SQUARES.includes(sq)), "Invalid highlight");
  assert.equal(check.choices.length, 3);
  assert.equal(new Set(check.choices).size, 3);
  assert.ok(check.choices.every((sq) => SQUARES.includes(sq)));
  assert.deepEqual(
    check.choices.filter((sq) => valid.includes(sq)),
    [check.answer],
    "Ambiguous or wrong answer",
  );
}

const runner = await createServer({
  root,
  configFile: false,
  envDir: false,
  server: { middlewareMode: true, hmr: false, ws: false, watch: null },
  optimizeDeps: { noDiscovery: true },
});
try {
  const { coach } = await runner.ssrLoadModule("/src/domain/coach.ts");
  const { teachingIdea } = await runner.ssrLoadModule("/src/domain/coach-ideas.ts");
  const { positionKey } = await runner.ssrLoadModule("/src/domain/eco.ts");
  const { courses, replay } = await runner.ssrLoadModule("/src/domain/courses.ts");
  const identity = (move) => `${positionKey(move.before)} ${move.lan}`;
  const source = counters(),
    corrections = counters(),
    extraEditorial = counters();
  const curated = new Map();
  const digest = createHash("sha256");

  function verify(input, id, fen, san, stats, node) {
    try {
      const board = new Chess(fen);
      const move = board.move(san, { strict: true });
      if (node) {
        assert.equal(move.lan, node[2]);
        assert.equal(move.after, node[3]);
      }
      const idea = teachingIdea(move);
      const [type, valid] = answers(board, move, idea);
      const exercise = { kind: "opening", fen, solutions: [san] };
      const records = languages.map((lang, i) => {
        const result = coach(exercise, lang);
        validate(result, move, valid);
        if (idea) {
          assert.equal(result.goal, idea.goal[i]);
          assert.equal(result.why, idea.why[i]);
          assert.deepEqual(result.marks, idea.marks);
        }
        const { choices, answer } = result.check;
        stats.answerSlots[choices.indexOf(answer)]++;
        stats.longestExplanationWords = Math.max(
          stats.longestExplanationWords,
          result.why.split(/\s+/).length,
        );
        stats.localizedResults++;
        digest.update(JSON.stringify([input, id, fen, san, lang, result]));
        return result;
      });
      const [es, en] = records;
      for (const prop of ["goal", "why", "piece"]) assert.notEqual(es[prop], en[prop]);
      for (const prop of ["prompt", "reason"]) assert.notEqual(es.check[prop], en.check[prop]);
      assert.deepEqual(es.marks, en.marks);
      assert.deepEqual(es.check.choices, en.check.choices);
      assert.equal(es.check.answer, en.check.answer);
      stats.decisions++;
      stats.questions[type] = (stats.questions[type] ?? 0) + 1;
      stats.explanation[idea ? "editorial" : "geometry"]++;
      if (idea && !curated.has(identity(move)))
        curated.set(identity(move), { input, id, position: positionKey(move.before), uci: move.lan, san });
    } catch (error) {
      throw new Error(`${input} ${id} · ${san} · ${fen}`, { cause: error });
    }
  }

  // Preserve distinct move orders. A corrected continuation is checked
  // separately from the historical one at exactly the same decision.
  for (let id = 1; id < data.nodes.length; id++) {
    const node = data.nodes[id];
    const [parent, san] = node;
    const fen = data.nodes[parent][3];
    verify("source", id, fen, san, source, node);
    if (engine.flagged[id]) {
      const [better] = engine.flagged[id];
      assert.notEqual(better, san);
      verify("corrections", id, fen, better, corrections);
    }
  }
  assert.equal(corrections.decisions, Object.keys(engine.flagged).length);
  assert.equal(source.decisions, data.totals.prefixes);
  assert.ok(source.answerSlots.every((n) => n > 0));
  const editorialInCatalog = curated.size;
  // The guided courses can extend beyond a named opening. Verify these
  // additional editorial positions without inflating catalog coverage.
  for (const line of courses)
    for (const [ply, move] of replay(line.moves).entries())
      if (teachingIdea(move) && !curated.has(identity(move)))
        verify("courses", `${line.id}/${ply}`, move.before, move.san, extraEditorial);

  const editorialDecisions = [...curated.values()];
  const summary = {
    source,
    corrections,
    catalogLocalizedResults: source.localizedResults + corrections.localizedResults,
    editorialInCatalog,
    extraEditorial,
    distinctEditorialDecisions: curated.size,
    distinctEditorialStartingPositions: new Set(editorialDecisions.map((d) => d.position)).size,
  };
  const report = {
    revision: data.commit,
    languages,
    counts:
      "Explanation and question counts use one decision per input. Answer slots count each language. Catalog totals exclude supplementary course decisions.",
    scope:
      "Automatic checks of legal moves, feedback structure and answer uniqueness. Editorial decisions are deduplicated by normalized position and UCI move. Geometry includes rule-based motifs.",
    summary,
    editorialDecisions,
    resultsSha256: digest.digest("hex"),
  };
  const out = root + "output/coach/qa/";
  mkdirSync(out, { recursive: true });
  const temp = `${out}content-${process.pid}.tmp`;
  writeFileSync(temp, JSON.stringify(report, null, 2) + "\n", { flag: "wx" });
  renameSync(temp, out + "content.json");
  console.log(JSON.stringify(summary));
} finally {
  await runner.close();
}
