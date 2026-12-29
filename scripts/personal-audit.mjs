// Independent of the catalog builder, opening index, lesson generator, search adapter and validators.
// Only the actual training-question factory is invoked, as the subject of a contract test.
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { existsSync, readFileSync } from "node:fs";
import { gunzipSync } from "node:zlib";
import { spawn } from "node:child_process";
import { createInterface } from "node:readline";
import { Chess } from "chess.js";
import { trainingQuestion } from "../src/domain/deep-study.ts";

const read = (p) => readFileSync(p, "utf8");
const json = (p) => JSON.parse(read(p));
const hash = (value) => createHash("sha256").update(value).digest("hex");
const key = (fen) => fen.split(" ").slice(0, 4).join(" ");
const list = (items) => new Map(items.map((item) => [item.id, item]));
function append(map, k, v) {
  if (!map.has(k)) map.set(k, new Set());
  map.get(k).add(v);
}
function apply(game, san) {
  const move = game.move(san, { strict: true });
  assert.equal(move.san, san);
  assert.notEqual(move.from, move.to);
  return move;
}
const meta = json("src/infrastructure/study-manifest.json");
const inventory = json("docs/personal/inventory.json");
const coverage = json("docs/personal/coverage.json");
const paths = json("src/infrastructure/study-paths.json");
const revision = read("catalog/revision").trim();
const bin = "node_modules/stockfish/bin/stockfish-19-lite-single";
assert.equal(revision, meta.revision);
assert.equal(inventory.revision, revision);
assert.equal(coverage.pipeline, meta.pipeline);
assert.equal(hash(readFileSync(bin + ".wasm")), meta.engineHash);
assert.equal(json("node_modules/stockfish/package.json").version, meta.version);
const useLog = process.argv.includes("--logs");
const searchLog = "output/personal/sf-" + meta.engineHash.slice(0, 12) + "-3.ndjson";
const evidence = new Map();
if (useLog) {
  assert(existsSync(searchLog), "Generate local search records first");
  for (const line of read(searchLog).trim().split("\n")) {
    const [k, result] = JSON.parse(line);
    evidence.set(k, result);
  }
}
const people = useLog ? json("output/personal/human.json").positions : null;
const index = list(inventory.catalog);
const report = list(coverage.rows);
const original = new Map(),
  edges = new Map(),
  byPrefix = new Map(),
  byPosition = new Map();
const tally = {
  tsv: 0,
  sourceMoves: 0,
  transpositions: 0,
  packs: 0,
  rows: 0,
  examples: 0,
  examplePlies: 0,
  exampleExercises: 0,
  main: 0,
  white: 0,
  black: 0,
  plies: 0,
  alternativeHeads: 0,
  localizedMoves: 0,
  editorial: 0,
  middlegameDecisions: 0,
  whiteExercises: 0,
  blackExercises: 0,
  rescues: 0,
  rescuePlies: 0,
  warnings: 0,
  skippedHistorical: 0,
  mateInOneRoots: 0,
  verifiedSearchRecords: 0,
};
const names = new Set(),
  families = new Set(),
  codes = new Set(),
  seen = new Set(),
  observations = {},
  errors = {};
function add(bucket, label, detail) {
  bucket[label] ??= { count: 0, examples: [] };
  const item = bucket[label];
  item.count++;
  if (item.examples.length < 7) item.examples.push(detail);
}
const observed = (label, detail) => add(observations, label, detail);
const violation = (label, detail) => add(errors, label, detail);
for (const letter of "abcde") {
  const rows = read("catalog/" + revision + "/" + letter + ".tsv")
    .trimEnd()
    .split(/\r?\n/);
  assert.equal(rows.shift(), "eco\tname\tpgn");
  for (const [i, row] of rows.entries()) {
    const [eco, name, pgn] = row.split("\t");
    const board = new Chess();
    board.loadPgn(pgn, { strict: true });
    const moves = board.history({ verbose: true });
    const id = hash(moves.map((move) => move.lan).join(" ")).slice(0, 16);
    assert(!original.has(id), "Duplicate source sequence " + id);
    const official = {
      eco,
      variation: name,
      pgn,
      source:
        "https://github.com/lichess-org/chess-openings/blob/" + revision + "/" + letter + ".tsv#L" + (i + 2),
      plies: moves.length,
    };
    const entry = index.get(id);
    for (const [k, value] of Object.entries(official)) assert.equal(entry[k], value, id + " " + k);
    const prefix = [];
    for (const m of moves) {
      append(edges, key(m.before), m.san);
      append(byPosition, key(m.after), id);
      prefix.push(m.san);
      append(byPrefix, prefix.join(" "), id);
    }
    original.set(id, { prefix, end: key(board.fen()) });
    codes.add(eco);
    names.add(name);
    families.add(name.split(":")[0]);
    tally.tsv++;
    tally.sourceMoves += moves.length;
  }
}
for (const [id, { prefix, end }] of original) {
  const entry = index.get(id),
    exact = byPrefix.get(prefix.join(" "));
  assert.deepEqual(new Set(entry.related), new Set([...exact].filter((k) => k !== id)), id + " related");
  const transposed = new Set([...byPosition.get(end)].filter((k) => !exact.has(k)));
  assert.deepEqual(new Set(entry.transpositions), transposed, id + " transpositions");
  tally.transpositions += transposed.size;
}
const scenarios = {
  Italian: "f21db3f039822f3d",
  Nc3: "6458189588409210",
  Spanish: "09cd8a667eb787f7",
  Najdorf: "8027198672529536",
  Dragon: "85c67cf491595dce",
  Accelerated: "f50839fb97777f74",
  Classical: "08c01ee64502a461",
  Scheveningen: "bb1b3beed1972cf9",
  Sveshnikov: "2754ec305c1763cb",
  Alapin: "8983a79a33184ad5",
  SmithMorra: "5991d8b10e5bafae",
  SmithMorraAccepted: "f646d7f4b1d5dfc4",
  Closed: "da3b07614f17f079",
  Advance: "7e7241f125ffa9fd",
  Exchange: "d39699846d4e6e78",
  CaroClassical: "86b1096ff40dd48f",
  Panov: "58a0e6a8f2aeb5e3",
  Maroczy: "1ded7c4a17a31937",
};
const dragon = "e4 c5 Nf3 g6 d4 cxd4 Qxd4 Nf6 Nc3 Nc6 Qa4 d6 e5 Ng4 exd6 Qxd6 Bf4 Qc5 Ne4";
const samplePool = [],
  actual = {},
  depths = {},
  originCounts = {},
  terminals = [];
const validated = new Map(),
  mating = new Map();
const occurrence = (counts) => (counts ? counts.white + counts.black + counts.draws : 0);
function legalVariation(fen, line) {
  const lookup = key(fen) + " " + line.join(" ");
  if (!validated.has(lookup)) {
    const model = new Chess(fen);
    validated.set(
      lookup,
      line.map((s) => apply(model, s).lan),
    );
  }
  return validated.get(lookup);
}
const claims = {};
function verifyClaim(kind, detail, supported) {
  claims[kind] = (claims[kind] ?? 0) + 1;
  if (!supported) violation("claim." + kind, detail);
}
function inspectText(note, m, detail, board, steps, i) {
  assert(
    note.concepts.length && note.highlight[0] === m.to && note.highlight.every((s) => /^[a-h][1-8]$/.test(s)),
    detail,
  );
  for (const field of ["brief", "strategy", "deep", "remember"]) {
    const es = note.es[field],
      en = note.en[field];
    assert(es !== en && es.length >= 20 && en.length >= 20, detail + " " + field);
    assert(!/\b(?:undefined|null|placeholder|lorem ipsum|TODO[:]|texto de ejemplo)\b/i.test(es + en), detail);
  }
  for (const language of ["es", "en"])
    assert(/[a-h][1-8]/.test(note[language].deep), detail + " unanchored analysis");
  // Check the printed claims independently of the generator's internal facts.
  const text = note.en.brief + " " + note.en.strategy;
  const target = /From ([a-h][1-8]), the \w+ targets the \w+ on ([a-h][1-8])\./.exec(text);
  if (target)
    verifyClaim(
      "attack",
      detail,
      board.get(target[2])?.color === board.turn() && board.attackers(target[2], m.color).includes(target[1]),
    );
  const loose = /No enemy piece currently defends ([a-h][1-8])/.exec(text);
  if (loose) verifyClaim("undefended", detail, !board.isAttacked(loose[1], board.turn()));
  const abandoned = /gives up the last control of ([a-h][1-8])/.exec(text);
  if (abandoned)
    verifyClaim(
      "control",
      detail,
      new Chess(m.before).isAttacked(abandoned[1], m.color) && !board.isAttacked(abandoned[1], m.color),
    );
  const opened = /Leaving ([a-h][1-8]) opens the line from ([a-h][1-8]) to ([a-h][1-8])/.exec(text);
  if (opened)
    verifyClaim(
      "opened",
      detail,
      opened[1] === m.from &&
        board.attackers(opened[3], m.color).includes(opened[2]) &&
        !new Chess(m.before).attackers(opened[3], m.color).includes(opened[2]),
    );
  const castle = /can still castle with ([O-]+[+#]?)/.exec(text);
  if (castle) verifyClaim("castle", detail, board.moves().includes(castle[1]));
  const count = /one of the (\d+) legal replies is (\S+)\./.exec(note.en.deep);
  if (count) {
    const available = board.moves();
    verifyClaim("reply", detail, available.length === Number(count[1]) && available.includes(count[2]));
  }
  const forced = /only legal reply to \S+ is (\S+)\./.exec(note.en.deep);
  if (forced) verifyClaim("forcedReply", detail, board.moves().join(" ") === forced[1]);
  const continuation = /try the legal continuation (.+)\./.exec(note.en.deep);
  if (continuation) {
    const branch = continuation[1].split(" ");
    const exact = branch.every((san, k) => steps[i + k + 1]?.[0] === san);
    verifyClaim("continuation", detail, exact || legalVariation(m.after, branch).length === branch.length);
  }
  const mate = /(\S+#) delivers mate\./.exec(note.en.deep);
  if (mate) verifyClaim("mateThreat", detail, board.moves().includes(mate[1]));
  if (
    note.en.deep.includes("only legal move.") &&
    note.en.deep.includes("Return to the position before " + m.san + " and look for a defense")
  )
    violation("noAlternative", detail);
}
function route(item, steps, notes, stop, pack, repairAt, exercise) {
  const id = item.id;
  const repair = repairAt !== undefined;
  const info = id + (repair ? " / rescue" : "");
  assert.equal(steps.length, notes.length, info);
  assert(steps.length >= item.target || stop, info + " missing target");
  assert(item.target >= Math.max(item.main ? 40 : 30, item.plies + 1));
  const game = new Chess(),
    moves = [],
    uci = [];
  let frequency = 0;
  const motif = new Set();
  for (const [i, [san, depth, origin, lines, warning]] of steps.entries()) {
    const detail = info + " ply " + (i + 1) + " " + san;
    const suffix = repair && i >= repairAt;
    const fen = game.fen(),
      root = key(fen);
    assert(!game.isGameOver(), detail + " after terminal");
    const move = apply(game, san);
    moves.push(move);
    if (repair && !suffix) {
      uci.push(move.lan);
      continue;
    }
    assert(Number.isInteger(depth) && depth >= 8, detail + " depth");
    assert(
      lines.length > 0 && lines.length <= 4 && new Set(lines.map((c) => c[0])).size === lines.length,
      detail,
    );
    const hits = pack.human[root]?.[move.lan];
    if (people) assert.deepEqual(pack.human[root], people[root], detail + " evidence");
    if (origin === "master" || origin === "practical") {
      const x = hits?.[origin];
      assert(occurrence(x) > 0 && x.ref && x.elo > 0, detail + " human provenance");
    } else if (origin === "graph") assert(edges.get(root)?.has(san), detail + " absent from source graph");
    else assert(["source", "example", "lesson", "engine"].includes(origin), detail + " origin");
    const isSource = i < item.plies && !repair;
    assert.equal(origin === "source" || origin === "example", isSource, detail + " source boundary");
    if (isSource) assert.equal(origin, item.sourceId ? "example" : "source", detail);
    if (i === item.plies - 1) frequency = occurrence(hits?.master) + occurrence(hits?.practical);
    const anchor = depth + ":" + uci.join(" ") + ":";
    for (const [choice, cp, ...pv] of lines) {
      const path = legalVariation(fen, [choice, ...pv]);
      assert(Number.isInteger(cp) && Math.abs(cp) <= 30000, detail + " score");
      if (choice.endsWith("#")) assert.equal(cp, 29999, detail + " mate score");
      if (useLog) {
        const match =
          evidence.get(anchor)?.find((a) => a[1] === path[0]) ?? evidence.get(anchor + path[0])?.[0];
        if (!match || match[0] !== cp || match.slice(1, 4).join(" ") !== path.join(" "))
          violation("engineTrace", detail + " " + choice);
        else tally.verifiedSearchRecords++;
      }
    }
    if (!mating.has(root))
      mating.set(
        root,
        new Chess(fen).moves().filter((m) => m.endsWith("#")),
      );
    const mate = mating.get(root);
    if (mate.length) {
      tally.mateInOneRoots++;
      if (!mate.includes(lines[0][0])) violation("missedMate", detail);
      if (!isSource && !mate.includes(san)) violation("missedGeneratedMate", detail);
    }
    const played = lines.find(([x]) => x === san);
    assert(played, detail + " unscored");
    const gap = lines[0][1] - played[1];
    if (warning) {
      tally.warnings++;
      assert(isSource && warning[0] !== san, detail + " warning");
      assert(legalVariation(fen, [warning[0]])[0] !== move.lan, detail);
      if (depth < 14 || warning[0] !== lines[0][0] || warning[1] !== lines[0][1] || warning[2] !== played[1])
        violation("warningEvidence", detail);
    }
    if (gap >= 100 && !warning) violation(isSource ? "unmarkedRisk" : "unsafeExtension", detail + " " + gap);
    if (exercise && gap >= 100) violation("recallRisk", detail + " " + gap);
    if (gap < -50) observed("restrictedOutscores", detail + " " + gap);
    if (!isSource && Math.abs(lines[0][1]) > 29000) observed("mateContinuation", detail);
    if (!isSource && Math.abs(lines[0][1]) >= 500) observed("largeScore", detail);
    inspectText(notes[i], move, detail, game, steps, i);
    for (const tag of notes[i].concepts) motif.add(tag);
    if (!repair && i >= item.plies) tally.middlegameDecisions++;
    if (!repair) {
      tally.plies++;
      tally[move.color === "w" ? "white" : "black"]++;
      tally.localizedMoves++;
      tally.editorial += Number(notes[i].editorial);
      tally.alternativeHeads += lines.length - 1;
      originCounts[origin] = (originCounts[origin] ?? 0) + 1;
      depths[depth] = (depths[depth] ?? 0) + 1;
    } else tally.rescuePlies++;
    uci.push(move.lan);
  }
  const result = game.isCheckmate()
    ? "mate"
    : game.isStalemate()
      ? "stalemate"
      : game.isInsufficientMaterial()
        ? "material"
        : game.isThreefoldRepetition()
          ? "repetition"
          : game.isDraw()
            ? "draw"
            : undefined;
  assert.equal(stop, result, info + " terminal");
  if (stop) terminals.push({ id, repair, stop, plies: steps.length });
  else assert(!game.inCheck(), info + " ends in check");
  if (exercise) {
    const sides = new Set();
    const practice = { w: 0, b: 0 };
    for (const [i, m] of moves.entries()) {
      // Historical mistakes are shown, never assigned as recall targets.
      if (steps[i][4]) {
        assert(i < repairAt, "unmarked historical fork " + info);
        tally.skippedHistorical++;
        continue;
      }
      practice[m.color]++;
      const detail = info + " exercise " + (i + 1);
      const recall = trainingQuestion(id, i, moves, steps[i], notes[i], false);
      const applied = trainingQuestion(id, i, moves, steps[i], notes[i], true);
      assert.deepEqual(recall.solutions, [m.san], detail);
      assert.equal(applied.fen, m.before, detail);
      assert.equal(recall.last, moves[i - 1]?.lan, detail);
      assert(applied.solutions.length > 0 && applied.solutions[0] === steps[i][3][0][0], detail);
      const top = steps[i][3][0][1];
      for (const option of applied.solutions) {
        const score = steps[i][3].find(([s]) => s === option)?.[1];
        assert(Math.abs(top) > 20000 ? score === top : Math.abs(top - score) <= 22, detail);
      }
      sides.add(m.color);
      tally[m.color === "w" ? "whiteExercises" : "blackExercises"]++;
    }
    assert.equal(sides.size, 2, info + " both sides");
    const summary = report.get(id);
    assert.equal(summary.skippedHistorical, steps.length - practice.w - practice.b, info + " omissions");
    if (id === "dd4cbd15cb7cdc02") {
      assert.equal(steps[12][0], "Nd2", info);
      assert(steps[12][1] >= 14 && !steps[12][4], info);
    }
    if (
      steps
        .slice(0, 19)
        .map((step) => step[0])
        .join(" ") === dragon
    ) {
      assert.equal(steps[19][0], "Qf5", info);
      assert(steps[19][1] >= 15, info);
      assert(!stop, info);
    }
    assert.equal(summary.exercises, practice.w + practice.b, info + " historical moves excluded");
    assert.equal(summary.practiceWhite, practice.w, info + " white");
    assert.equal(summary.practiceBlack, practice.b, info + " black");
    assert.equal(summary.correctionAt, repairAt ?? null, info + " correction");
  }
  return { frequency, motif: motif.size };
}
for (const pack of meta.packs) {
  const file = readFileSync("public/study/" + pack.id + ".gz");
  assert.equal(file.length, pack.size);
  assert.equal(hash(file), pack.hash);
  const data = JSON.parse(gunzipSync(file));
  assert.equal(data.schema, 1);
  assert.deepEqual(Object.keys(data.lines), pack.lines);
  tally.packs++;
  for (const id of pack.lines) {
    const raw = data.lines[id],
      row = index.get(id),
      summary = report.get(id);
    assert.equal(raw.id, id);
    assert(!seen.has(id));
    seen.add(id);
    assert.equal(summary.pack, pack.id);
    assert.equal(summary.plies, raw.steps.length);
    assert.equal(summary.en, raw.notes.length);
    assert.equal(summary.es, raw.notes.length);
    const sequence = raw.steps.map((step) => step[0]);
    if (original.has(id)) {
      tally.rows++;
      if (row.main) tally.main++;
      assert.deepEqual(sequence.slice(0, row.plies), original.get(id).prefix, id);
    } else {
      assert(row.sourceId && original.has(row.sourceId) && row.source === "Tempofoil", id);
      tally.examples++;
      tally.examplePlies += sequence.length;
      tally.exampleExercises += summary.exercises;
    }
    assert.equal(paths[id], sequence.slice(row.plies).join(" "), id);
    const risk = raw.rescue;
    const { frequency, motif } = route(row, raw.steps, raw.notes, raw.stop, data, undefined, !risk);
    if (risk) {
      tally.rescues++;
      const at = risk.at;
      assert(Number.isInteger(at) && at >= 0 && at < row.plies, id);
      assert.notEqual(raw.steps[at][0], risk.steps[0][0], id);
      if (risk.steps[0][0] !== risk.steps[0][3][0][0] || risk.steps[0][1] < 14)
        violation("rescueEvidence", id);
      assert(raw.steps[at][4], id + " missing warning");
      route(
        row,
        [...raw.steps.slice(0, at), ...risk.steps],
        [...raw.notes.slice(0, at), ...risk.notes],
        risk.stop,
        data,
        at,
        true,
      );
    } else if (raw.steps.some((step) => step[4])) violation("missingCorrection", id);

    if (
      !row.main &&
      !row.sourceId &&
      !row.related.length &&
      frequency <= 2 &&
      !/^(Italian Game|Caro-Kann Defense|Sicilian Defense|Ruy Lopez)$/.test(row.family)
    )
      samplePool.push({
        id,
        eco: row.eco,
        name: row.variation,
        plies: sequence.length,
        source: row.plies,
        frequency,
        motif,
        distinctBrief: new Set(raw.notes.map((n) => n.es.brief)).size,
        correction: !!risk,
      });
    const scenario = Object.keys(scenarios).find((k) => scenarios[k] === id);
    if (scenario) {
      const summarized = {
        id,
        plies: sequence.length,
        source: row.plies,
        motif,
        reference: sequence.slice(0, row.plies).join(" "),
        next: sequence.slice(row.plies, row.plies + 4).join(" "),
      };
      actual[scenario] = summarized;
      if (scenario === "Italian") {
        assert.equal(
          sequence.slice(0, 16).join(" "),
          "e4 e5 Nf3 Nc6 Bc4 Bc5 c3 Nf6 d4 exd4 cxd4 Bb4+ Bd2 Bxd2+ Nbxd2 d5",
        );
        for (const [i, re] of [
          [6, /c3.*d4/],
          [8, /c5.*e5/],
          [10, /d4.*c5/],
          [11, /jaque.*b4.*e1/],
          [12, /c1.*d2/],
          [15, /d5.*c4.*e4.*aislado/],
        ])
          assert.match(raw.notes[i].es.brief, re);
      } else if (scenario === "Nc3") {
        assert.equal(sequence[12], "Nc3");
        assert.equal(sequence[13], "Nxe4");
        assert.match(raw.notes[12].es.brief, /clavado.*e1.*e4/);
        const tactical = new Chess();
        for (const san of sequence.slice(0, 14)) apply(tactical, san);
        assert(!tactical.moves({ square: "c3", verbose: true }).some((m) => m.to === "e4"));
      } else if (scenario === "Spanish") {
        assert.equal(sequence.slice(0, 5).join(" "), "e4 e5 Nf3 Nc6 Bb5");
        assert.match(raw.notes[4].es.brief, /española.*legítima/);
        assert(!raw.notes[4].es.brief.includes("Ac4"));
      } else assert(sequence.length >= 50 || raw.stop, id + " C/D");
    }
  }
  if (pack.id % 20 === 0) console.error("audited", pack.id, seen.size, new Date().toISOString());
}
assert.equal(seen.size, index.size);
assert.equal(tally.rows, original.size);
assert.equal(report.size, index.size);
assert.equal(Object.keys(actual).length, Object.keys(scenarios).length);
const seed = "Tempofoil / independent selection / F / 1";
const sample = [];
for (const volume of "ABCDE") {
  const eligible = samplePool.filter((r) => r.eco.startsWith(volume));
  const rank = (id) => hash(seed + " " + id);
  eligible.sort((a, b) => (rank(a.id) < rank(b.id) ? -1 : 1));
  if (eligible.length < 20) violation("sampleTooSmall", volume + " " + eligible.length);
  sample.push(...eligible.slice(0, 20));
}
assert.equal(tally.sourceMoves, inventory.totals.plies);
assert.equal(tally.plies - tally.examplePlies, coverage.summary.plies);
assert.equal(
  tally.whiteExercises + tally.blackExercises - tally.exampleExercises,
  coverage.summary.exercises,
);
const scores = [];
if (process.argv.includes("--engine")) {
  const child = spawn(process.execPath, [bin + ".js"], { stdio: ["pipe", "pipe", "inherit"] });
  const stream = createInterface({ input: child.stdout })[Symbol.asyncIterator]();
  const send = (s) => child.stdin.write(s + "\n");
  send("uci\nsetoption name Hash value 8\nsetoption name MultiPV value 3\nisready");
  async function search(prefix, depth, only) {
    const b = new Chess();
    const history = prefix.map((san) => apply(b, san).lan);
    const restrict = only ? " searchmoves " + apply(new Chess(b.fen()), only).lan : "";
    send("ucinewgame\nposition startpos moves " + history.join(" ") + "\ngo depth " + depth + restrict);
    const lines = [];
    while (true) {
      const { done, value } = await stream.next();
      assert(!done);
      const result = value.match(
        /^info depth (\d+) .* multipv (\d+) score (cp|mate) (-?\d+) nodes .* pv (.+)/,
      );
      if (result && Number(result[1]) === depth) {
        const position = new Chess(b.fen());
        lines[Number(result[2]) - 1] = [
          result[3],
          Number(result[4]),
          ...result[5]
            .trim()
            .split(" ")
            .slice(0, 4)
            .map((m) => position.move(m).san),
        ];
      }
      if (value.startsWith("bestmove")) break;
    }
    assert(lines.length && (!only || lines[0][2] === only));
    scores.push({ prefix: prefix.join(" "), depth, only, lines });
    return lines;
  }
  try {
    const main = original.get(scenarios.Nc3).prefix;
    await search(main.slice(0, 12), 16);
    await search(main.slice(0, 12), 16, "Nc3");
    const answer = await search(main, 16);
    assert.equal(answer[0][2], "Nxe4");
    const falkbeer = original.get("dd4cbd15cb7cdc02").prefix.slice(0, 12);
    await search(falkbeer, 16);
    await search(falkbeer, 16, "Nc3");
    await search(main.slice(0, 4), 16);
    await search(main.slice(0, 4), 16, "Bb5");
    const defense = await search(dragon.split(" "), 15);
    assert.equal(defense[0][2], "Qf5");
  } finally {
    send("quit");
  }
}
const summary = {
  revision,
  engineHash: meta.engineHash,
  pipeline: meta.pipeline,
  seed,
  tally,
  names: names.size,
  families: families.size,
  codes: codes.size,
  claims,
  distinctCandidatePaths: validated.size,
  distinctRoots: mating.size,
  depths,
  originCounts,
  terminals,
  pool: samplePool.length,
  actual,
  observations,
  errors,
  scores,
  sample,
};
console.log(JSON.stringify(summary, null, 2));
if (Object.keys(errors).length) process.exitCode = 1;
