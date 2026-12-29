// Offline only. Every subsequent root is searched anew with the entire legal history.
import assert from "node:assert/strict";
import { mkdirSync, readFileSync, writeFileSync, existsSync, renameSync } from "node:fs";
import { Chess } from "chess.js";
import { version, engineHash, hash, pool, stats } from "./search.mjs";
import { loadCatalog } from "./catalog.mjs";
const read = (f) => readFileSync(f, "utf8");
const human = JSON.parse(read("output/personal/human.json"));
assert(human.summary.master.games && human.summary.practical.games);
const { all, revision, continuations, target, close } = await loadCatalog();
const editorial = new Map();
const italian = "e4 e5 Nf3 Nc6 Bc4 Bc5 c3 Nf6 d4 exd4 cxd4";
let path = italian;
for (const san of ["Bb4+", "Bd2", "Bxd2+", "Nbxd2", "d5"]) {
  editorial.set(path, san);
  path += " " + san;
}
editorial.set("e4 c5 Nf3 g6 d4 cxd4 Qxd4 Nf6 Nc3 Nc6 Qa4 d6 e5 Ng4 exd6 Qxd6 Bf4 Qc5 Ne4", "Qf5");
const fingerprint = hash(
  [
    revision,
    engineHash,
    version,
    ...[
      "catalog/human/provenance.json",
      "catalog/engine.json",
      "docs/personal/inventory.json",
      ...["extend", "search", "catalog"].map((x) => "scripts/curriculum/" + x + ".mjs"),
    ].map(read),
  ].join("\n"),
);
const dir = "output/personal/routes-" + fingerprint.slice(0, 12);
mkdirSync(dir, { recursive: true });
const save = (file, value) => {
  writeFileSync(file + ".tmp", JSON.stringify(value) + "\n");
  renameSync(file + ".tmp", file);
};
const manifest = { fingerprint, revision, engineHash, version, dir, total: all.length, done: 0 };
const checkpoint = () => save("output/personal/generation.json", { ...manifest, ...stats() });
const key = (fen) => fen.split(" ").slice(0, 4).join(" ");
const apply = (b, m) => b.move({ from: m.slice(0, 2), to: m.slice(2, 4), promotion: m[4] });
const freq = (v) => (v ? v.white + v.draws + v.black : 0);
function choose(fen, lines, seen) {
  const board = new Chess(fen);
  const book = continuations(fen);
  const obs = human.positions[key(fen)];
  const proposed = lines.map(([score, uci]) => {
    const move = apply(board, uci);
    const end = key(board.fen());
    board.undo();
    const count = book.find((c) => c.uci === uci)?.lines.length || 0;
    const master = freq(obs?.[uci]?.master);
    const practical = freq(obs?.[uci]?.practical);
    const reason = count ? "graph" : master ? "master" : practical ? "practical" : "engine";
    // Only prefer a documented alternative in a narrow band; a forced mate stays a mate.
    const gap = lines[0][0] - score;
    const viable = gap <= 22 && Math.abs(lines[0][0]) < 29000;
    const weight = viable
      ? Math.min(
          24,
          (count ? 9 : 0) +
            (master ? 12 : 0) +
            (practical ? 4 : 0) +
            Math.log2(1 + count + master + practical),
        )
      : 0;
    const repeated = seen.has(end);
    return {
      uci,
      reason,
      priority: weight - gap - (repeated && gap <= 65 ? 90 : 0),
      repeated,
      san: move.san,
    };
  });
  return proposed.sort((a, b) => b.priority - a.priority)[0];
}
function candidates(fen, list) {
  return list.map(([s, ...pv]) => {
    const b = new Chess(fen);
    const [san, ...reply] = pv.map((m) => apply(b, m).san);
    return [san, s, ...reply.slice(0, 2)];
  });
}
async function extend(line, search, branch, floor = 8) {
  const board = new Chess(),
    seen = new Set(),
    uci = [],
    san = [],
    steps = [];
  const goal = target(line);
  // Preserve original moves before consulting the continuation selector.
  const prefix = branch ? line.moves.slice(0, branch[0]).concat(branch[1]) : line.moves;
  let stop, critical;
  while (true) {
    if (board.isGameOver()) {
      stop = board.isCheckmate()
        ? "mate"
        : board.isStalemate()
          ? "stalemate"
          : board.isInsufficientMaterial()
            ? "material"
            : board.isThreefoldRepetition()
              ? "repetition"
              : "draw";
      break;
    }
    const i = san.length;
    if (i >= goal && !board.inCheck() && (i % 2 === 0 || i >= goal + 8)) break;
    const fen = board.fen();
    seen.add(key(fen));
    const fixed = prefix[i] || editorial.get(san.join(" "));
    const source = i < line.moves.length && !branch;
    const forced = fixed ? new Chess(fen).move(fixed, { strict: true }).lan : null;
    let depth =
      fixed === "Qf5" && i === 19
        ? 15
        : branch && i === branch[0]
          ? 14
          : source
            ? 9
            : forced
              ? Math.max(12, floor)
              : floor;
    let pv = await search(uci, depth);
    assert(pv.length, fen);
    let chosen = !forced && choose(fen, pv, seen);
    // A child-root swing only triggers investigation. Never grade a move from two different roots.
    // Re-search the original root before choosing in volatile positions.
    if (chosen) {
      const test = new Chess(fen);
      apply(test, chosen.uci);
      if (!test.isGameOver()) {
        const reply = await search([...uci, chosen.uci], floor);
        const offered = pv.find((c) => c[1] === chosen.uci)[0];
        const threat = reply[0][0] + offered;
        if (threat >= 120 || reply[0][0] > 29000 || chosen.repeated) {
          depth = Math.max(12, floor);
          pv = await search(uci, depth);
          chosen = choose(fen, pv, seen);
        }
        const after = new Chess(fen);
        apply(after, chosen.uci);
        if (after.moves().some((s) => s.endsWith("#"))) {
          const safety = await search(uci, 14);
          const sound = safety.filter(([, m]) => {
            const b = new Chess(fen);
            apply(b, m);
            return !b.moves().some((v) => v.endsWith("#"));
          });
          depth = 14;
          pv = safety;
          chosen = choose(fen, sound.length ? sound : safety, seen);
        }
      }
    }
    const selected = forced || chosen.uci;
    const reason = source ? (line.sourceId ? "example" : "source") : fixed ? "lesson" : chosen.reason;
    const compare = async () => {
      const evidence = pv.slice();
      if (!pv.some((c) => c[1] === selected)) evidence.push((await search(uci, depth, selected))[0]);
      const choices = candidates(fen, evidence);
      return { choices, loss: choices[0][1] - choices[evidence.findIndex((c) => c[1] === selected)][1] };
    };
    let { choices, loss } = await compare();
    const warning = source && line.warnings[i];
    if (source && (warning || loss >= 100)) {
      depth = 14;
      pv = await search(uci, depth);
      ({ choices, loss } = await compare());
    }
    const move = apply(board, selected);
    const row = [move.san, depth, reason, choices];
    if (source && loss >= 100 && choices[0][0] !== move.san) {
      const best = choices[0];
      row.push([best[0], best[1], best[1] - loss]);
      if (!critical || loss > critical.loss) critical = { at: i, better: best[0], loss };
    }
    uci.push(move.lan);
    san.push(move.san);
    steps.push(row);
    assert(i < 110, "Unbounded extension");
  }
  return { steps, stop, critical };
}
checkpoint();
try {
  await pool(all, async (line, search) => {
    const file = dir + "/" + line.id + ".json";
    if (!existsSync(file)) {
      // Rebuild volatile continuations from their last catalog position, preserving the source.
      async function stable(branch) {
        const prefix = branch ? branch[0] + 1 : line.moves.length;
        let draft = await extend(line, search, branch);
        for (const floor of [12, 14]) {
          const extra = draft.steps.slice(prefix);
          const scores = extra.map((s) => Math.abs(s[3][0][1]));
          if (
            !extra.length ||
            (!draft.stop &&
              Math.max(...scores) <
                Math.max((floor === 12 ? 350 : 700) + scores[0], floor === 12 ? 400 : 800))
          )
            break;
          draft = await extend(line, search, branch, floor);
        }
        return draft;
      }
      const { steps, stop, critical } = await stable();
      const out = { id: line.id, steps, stop };
      if (critical) {
        const { at, better } = critical;
        // The correction itself is a D14 root, even on a D8 training branch.
        const rescue = await stable([at, better]);
        const root = rescue.steps[at];
        assert.equal(root[3][0][0], better);
        out.rescue = { at, steps: rescue.steps.slice(at), stop: rescue.stop };
      }
      save(file, out);
    }
    if (++manifest.done % 25 === 0) checkpoint();
  });
} finally {
  checkpoint();
  await close();
}
console.log(manifest);
