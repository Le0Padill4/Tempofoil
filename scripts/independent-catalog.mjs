// Independent replay and semantic probes. No provider, credentials or generated coverage data required.
import { strict as assert } from "node:assert";
import { readFileSync, writeFileSync } from "node:fs";
import { Chess } from "chess.js";
import { createServer } from "vite";

const v = await createServer({
  configFile: false,
  server: { middlewareMode: true, hmr: false, watch: null },
});
const { atlas, revision, exact, continuations, through, searchCatalog } = await v.ssrLoadModule(
  "/src/infrastructure/eco.ts",
);
const { overview, teach, lesson } = await v.ssrLoadModule("/src/domain/education.ts");
await v.close();
const key = (b) => b.fen().split(" ").slice(0, 4).join(" ");
const source = readFileSync("catalog/revision", "utf8").trim();
assert.equal(revision, source);
const graph = new Map(),
  prefix = new Map(),
  warnings = new Map(),
  lines = new Map();
const rows = [];
for (const volume of "abcde") {
  const file = readFileSync(`catalog/${source}/${volume}.tsv`, "utf8").trimEnd().split(/\r?\n/);
  assert.equal(file.shift(), "eco\tname\tpgn");
  for (const [i, raw] of file.entries()) {
    const [eco, name, pgn] = raw.split("\t");
    const url = `https://github.com/lichess-org/chess-openings/blob/${source}/${volume}.tsv#L${i + 2}`;
    rows.push({ eco, name, pgn, url });
  }
}
assert.equal(rows.length, atlas.length);
const products = new Map(atlas.map((l) => [l.source, l]));
assert.equal(products.size, rows.length);
let plies = 0,
  searchHits = 0;
for (const { eco, name, pgn, url } of rows) {
  const line = products.get(url);
  assert.ok(line, url);
  assert.deepEqual([line.eco, line.name, line.pgn], [eco, name, pgn]);
  assert.doesNotMatch(
    line.nameEs,
    /\b(Knight|Queen|King|Rook|Bishop|Pawn|Kingside|Queenside|Opening|Game|Gambit|Trap|Defense|Attack|Variation)\b/,
  );
  for (const text of [name, line.nameEs, eco, line.moves.join(" "), line.uci.join(" ")]) {
    assert.ok(searchCatalog(text).includes(line), text);
    searchHits++;
  }
  const b = new Chess();
  const moves = pgn.split(/\s+/).filter((token) => !/^\d+\.$/.test(token));
  assert.deepEqual(line.moves, moves);
  const order = [];
  for (const [ply, san] of moves.entries()) {
    assert.equal(line.fens[ply], b.fen());
    const identity = key(b);
    assert.equal(identity, line.keys[ply]);
    const edges = graph.get(identity) ?? new Set();
    edges.add(san);
    graph.set(identity, edges);
    const decision = `${identity} ${san}`;
    const flag = line.warnings[ply];
    if (warnings.has(decision)) assert.deepEqual(warnings.get(decision), flag);
    warnings.set(decision, flag);
    const step = b.move(san, { strict: true });
    assert.equal(step.san, san);
    assert.equal(step.lan, line.uci[ply]);
    order.push(step.lan);
    plies++;
    const entry = prefix.get(key(b)) ?? new Set();
    entry.add(order.join(" "));
    prefix.set(key(b), entry);
  }
  assert.equal(b.fen(), line.fen);
  assert.equal(line.keys.at(-1), key(b));
  assert.ok(exact(moves).includes(line));
  assert.ok(through(b.fen()).includes(line));
  assert.ok(!lines.has(line.id));
  lines.set(line.id, line);
}
for (const [position, edges] of graph) {
  const choices = continuations(`${position} 0 1`);
  assert.deepEqual(new Set(choices.map((c) => c.san)), edges, position);
}
const transposes = (l) => l.keys.slice(1).some((k) => prefix.get(k).size > 1);
const selected = [];
for (const code of "ABCDE") {
  const pool = atlas.filter((line) => line.eco[0] === code);
  const subset = new Map();
  function take(condition, n, tag) {
    let count = 0;
    for (const l of pool)
      if (!subset.has(l) && condition(l)) {
        subset.set(l, tag);
        if (++count === n) return;
      }
  }
  take(
    (l) =>
      [
        "Amar Opening",
        "Barnes Opening: Fool's Mate",
        "Caro-Kann Defense: Advance Variation",
        "Sicilian Defense: Najdorf Variation",
        "Scotch Game: Sea-Cadet Mate",
        "Queen's Gambit Declined: Albin Countergambit, Lasker Trap",
        "Bogo-Indian Defense: Monticelli Trap",
        "King's Indian Defense: Sämisch Variation",
      ].includes(l.name),
    8,
    "reference",
  );
  take((l) => /\bTrap\b/.test(l.name), 2, "trap");
  take((l) => l.warnings.some(Boolean), 3, "correction");
  take((l) => transposes(l), 3, "transposition");
  take((l) => /Gambit/.test(l.name), 2, "gambit");
  take((l) => l.moves.length === Math.max(...pool.map((m) => m.moves.length)), 1, "long");
  take((l) => pool.filter((m) => m.family === l.family).length <= 4, 3, "small family");
  const shuffled = [...pool].sort((a, b) => (a.id < b.id ? -1 : 1));
  for (const l of shuffled)
    if (subset.size < 25 && ![...subset.keys()].some((m) => m.eco === l.eco)) subset.set(l, "ECO spread");
  for (const l of shuffled) if (subset.size < 25 && !subset.has(l)) subset.set(l, "supplement");
  assert.equal(subset.size, 25);
  selected.push(...subset);
}
const metrics = {
  rows: rows.length,
  plies,
  searchHits,
  normalizedDecisions: graph.size,
  edges: warnings.size,
  positions: new Set([...graph.keys(), ...prefix.keys()]).size,
  orders: [...prefix.values()].reduce((n, s) => n + s.size, 0),
  sample: selected.length,
  checks: 0,
  captures: 0,
  corrected: 0,
  castles: 0,
  mates: 0,
  pressure: 0,
  transpositions: 0,
  chains: 0,
  columns: 0,
  eligible: 0,
  cardChecks: 0,
  namedMoves: 0,
  tacticalOptions: 0,
  descriptions: 0,
  recaptures: 0,
  pairedAttacks: 0,
  themes: new Set(selected.map(([l]) => l.family)).size,
  codes: new Set(selected.map(([l]) => l.eco)).size,
  gambits: selected.filter(([l]) => /Gambit/.test(l.name)).length,
  traps: selected.filter(([l]) => /Trap/.test(l.name)).length,
  blindTitles: 0,
};
const inspect = [];
for (const [line, reason] of selected) {
  const { name, nameEs, id, eco, moves, fen, uci } = line;
  assert.notEqual(name, nameEs);
  const before = new Chess();
  const warnings = [];
  for (const [i, san] of moves.entries()) {
    const flag = line.warnings[i];
    const legal = before.moves();
    if (flag) {
      assert.ok(legal.includes(flag[0]));
      assert.notEqual(flag[0], san);
      assert.ok(flag[1] > flag[2]);
      metrics.corrected++;
      warnings.push([i + 1, san, flag[0]]);
    }
    const m = before.move(san);
    const eng = teach(line, i, "en", 1200),
      es = teach(line, i, "es", 1200);
    assert.notEqual(eng, es);
    metrics.descriptions += 2;
    for (const [_, from, a, b] of eng.matchAll(
      /From ([a-h][1-8]) the \w+ attacks both ([a-h][1-8]) and ([a-h][1-8])/g,
    )) {
      assert.equal(m.to, from);
      for (const target of [a, b]) {
        assert.ok(before.attackers(target, m.color).includes(from));
        assert.equal(before.get(target)?.color, before.turn());
        assert.ok(es.includes(target));
      }
      metrics.pairedAttacks++;
    }
    for (const text of [eng, es]) {
      assert.ok(!/undefined|null|\[object|NaN|TODO|placeholder/.test(text));
      if (flag) assert.ok(text.includes(flag[0]) && text.includes(san));
    }
    if (m.isKingsideCastle() || m.isQueensideCastle()) {
      metrics.castles++;
      const rook = (m.isKingsideCastle() ? "f" : "d") + m.to[1];
      assert.equal(before.get(rook)?.type, "r");
      for (const text of [eng, es]) assert.ok(text.includes(rook) && text.includes(m.to));
    }
    if (before.isCheckmate()) {
      metrics.mates++;
      assert.match(eng, /Checkmate/);
      assert.match(es, /Mate/);
    } else if (before.inCheck()) {
      metrics.checks++;
      const replies = before.moves();
      for (const text of [eng, es])
        assert.ok(text.includes(replies.length === 1 ? replies[0] : String(replies.length)));
    }
    if (m.captured) {
      metrics.captures++;
      for (const [_, reply] of eng.matchAll(/Calculate the recapture ([^.]+)\./g)) {
        const retake = new Chess(before.fen()).move(reply, { strict: true });
        assert.equal(retake.to, m.to);
        assert.ok(retake.captured);
        assert.ok(es.includes(reply));
        metrics.recaptures++;
      }
    }
    for (const [_, from, target] of eng.matchAll(
      /From ([a-h][1-8]) the \w+ attacks the \w+ on ([a-h][1-8])/g,
    )) {
      assert.equal(m.to, from);
      assert.ok(before.attackers(target, m.color).includes(from));
      assert.equal(before.get(target)?.color, before.turn());
      assert.ok(es.includes(from) && es.includes(target));
      metrics.pressure++;
    }
  }
  const board = new Chess(fen);
  const en = overview(line, "en", 1200),
    es = overview(line, "es", 1200);
  for (const field of [
    "purpose",
    "defining",
    "structure",
    "development",
    "white",
    "black",
    "mistakes",
    "tactics",
    "threats",
    "response",
    "difference",
  ]) {
    assert.ok(en[field].trim() && es[field].trim());
    assert.notEqual(en[field], es[field]);
  }
  const legalFinal = board.moves({ verbose: true });
  if (!legalFinal.some((m) => m.captured || /[+#]$/.test(m.san)) && !board.isCheckmate()) {
    assert.match(en.tactics, /no legal checks or captures/);
    assert.match(es.tactics, /No hay jaques ni capturas/);
  }
  for (const [_, list] of en.tactics.matchAll(
    /(?:Legal checks include|Calculate captures such as) ([^.]+)\./g,
  )) {
    for (const option of list.split(", ")) {
      const m = legalFinal.find((move) => move.san === option);
      assert.ok(m && (m.captured || /[+#]$/.test(m.san)));
      assert.ok(es.tactics.includes(option));
      metrics.tacticalOptions++;
    }
  }
  for (const detail of [en, es]) {
    assert.ok(detail.defining.includes(moves.at(-1)));
    assert.ok(detail.squares.includes(uci.at(-1).slice(2, 4)));
    if (board.inCheck() && !board.isCheckmate())
      for (const reply of board.moves()) assert.ok(detail.threats.includes(reply));
    if (/\b(Gambit|Trap)\b/.test(name) || warnings.length) assert.ok(detail.risk);
  }
  for (const [i, text] of en.structure.split(". ").entries()) {
    const c = i === 0 ? "w" : "b";
    const chain = text.match(/pawn chain (..)–(..)/);
    if (chain) {
      assert.ok(board.attackers(chain[2], c).includes(chain[1]));
      for (const sq of chain.slice(1)) assert.deepEqual(board.get(sq), { type: "p", color: c });
      assert.ok(es.structure.includes(`${chain[1]}–${chain[2]}`));
      metrics.chains++;
    }
    const doubled = text.match(/on the ([a-h])-file/);
    if (doubled) {
      assert.ok(board.findPiece({ type: "p", color: c }).filter((s) => s[0] === doubled[1]).length >= 2);
      metrics.columns++;
    }
  }
  const path = new Chess(fen);
  for (const san of line.principal) assert.equal(path.move(san, { strict: true }).san, san);
  if (!board.isCheckmate()) {
    assert.ok(line.principal.length);
    assert.equal(line.principal[0], line.recommendations.at(-1)[1]);
    assert.ok(en.response.includes(line.principal[0]) && es.response.includes(line.principal[0]));
  }
  const trial = [];
  for (const side of ["w", "b"]) {
    const turns = moves.filter((_, i) => (i % 2 === 0 ? "w" : "b") === side).length;
    if (turns) metrics.eligible++;
    for (const mode of ["guided", "recall", "puzzle"]) {
      for (const rating of [700, 1200, 1850]) {
        const cards = lesson(line, side, mode, rating);
        if (!turns) {
          assert.equal(cards.length, 0);
          continue;
        }
        if (mode === "puzzle")
          assert.ok(
            cards.length >= 1 &&
              cards.length <= Math.min(turns, rating === 700 ? 1 : rating === 1200 ? 2 : 3),
          );
        else assert.equal(cards.length, turns);
        for (const card of cards) {
          assert.equal(card.fen, line.fens[card.ply]);
          const pos = new Chess(card.fen);
          assert.equal(pos.turn(), side);
          assert.equal(card.last, uci[card.ply - 1]);
          assert.equal(card.line, `eco-${id}`);
          const flag = line.warnings[card.ply];
          const answer = flag?.[0] ?? moves[card.ply];
          assert.ok(card.solutions.includes(answer));
          if (flag) assert.ok(!card.solutions.includes(moves[card.ply]));
          if (mode !== "guided") {
            for (const text of [card.title.en, card.title.es])
              if (text.split(/\s+/).includes(answer)) metrics.blindTitles++;
          }
          assert.equal(new Chess(card.fen).move(answer, { strict: true }).san, answer);
          if (mode === "puzzle" && answer.endsWith("#"))
            assert.deepEqual(new Set(card.solutions), new Set(pos.moves().filter((m) => m.endsWith("#"))));
          assert.ok(card.hint.en && card.hint.es && card.hint.en !== card.hint.es);
          metrics.cardChecks++;
        }
        if (rating === 1200) trial.push(cards.length);
      }
    }
  }
  if (transposes(line)) metrics.transpositions++;
  inspect.push({ id, eco, reason, name, nameEs, plies: moves.length, warnings, trial });
}
const caro = new Chess(),
  other = new Chess();
for (const san of "e4 c6 d4 d5 e5".split(" ")) caro.move(san);
for (const san of "d4 d5 e4 c6 e5".split(" ")) other.move(san);
assert.equal(key(caro), key(other));
assert.notDeepEqual(caro.history(), other.history());
const advance = atlas.find((l) => l.name === "Caro-Kann Defense: Advance Variation");
assert.ok(exact(caro.history()).includes(advance) && !exact(other.history()).includes(advance));
assert.ok(through(other.fen()).includes(advance));
assert.ok(continuations(other.fen()).some((c) => c.san === "Bf5"));
// Check every official name that contains a SAN played on its own source path.
// Captures and disambiguation such as dxc4 and Nge2 must also be masked.
const tokens = (text) => text.split(/[\s,:()]+/);
for (const entry of atlas) {
  const names = [...tokens(entry.name), ...tokens(entry.nameEs)];
  if (!entry.moves.some((m) => names.includes(m))) continue;
  metrics.namedMoves++;
  for (const side of ["w", "b"])
    for (const mode of ["recall", "puzzle"]) {
      for (const q of lesson(entry, side, mode, 1200))
        for (const answer of q.solutions) {
          for (const text of [q.title.es, q.title.en]) {
            if (tokens(text).includes(answer)) {
              metrics.blindTitles++;
              console.error("Answer in blind title", entry.id, text, answer);
            }
          }
        }
    }
}
assert.equal(metrics.blindTitles, 0);
const result = `${JSON.stringify({ revision, metrics, sample: inspect }, null, 2)}\n`;
if (process.argv.includes("--write")) writeFileSync("docs/platform/sample.json", result);
else
  assert.ok(
    result === readFileSync("docs/platform/sample.json", "utf8"),
    "Review changed sample and regenerate with --write",
  );
console.log(metrics);
