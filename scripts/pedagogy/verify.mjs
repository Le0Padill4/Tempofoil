// Verify educational content and store the evidence next to it.
//   node scripts/pedagogy/verify.mjs academy <module|all> [--check]
//   node scripts/pedagogy/verify.mjs openings [all|core|extended] [--check]
//   node scripts/pedagogy/verify.mjs concepts
//   node scripts/pedagogy/verify.mjs lines <module>
// --check compares stored hashes and rules without starting an engine or a request.
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { pathToFileURL } from "node:url";
import { Chess } from "chess.js";
import { createEngine, tablebase, unitCount } from "./engine.mjs";
import {
  checkConcepts,
  checkLesson,
  checkOpening,
  evidenceProblems,
} from "../../src/domain/pedagogy/quality.ts";
import { itemHash } from "../../src/domain/pedagogy/curriculum.ts";
import { expectedLoss } from "../../src/domain/classification.ts";

const [kind, target = "all"] = process.argv.slice(2).filter((a) => !a.startsWith("--"));
const checkOnly = process.argv.includes("--check");
const root = new URL("../../src/content/pedagogy/", import.meta.url);
const load = (f) => import(pathToFileURL(new URL(f, root).pathname.replace(/^\/(\w:)/, "$1")).href);
const read = (f) => (existsSync(new URL(f, root)) ? JSON.parse(readFileSync(new URL(f, root), "utf8")) : {});
const save = (f, v) => {
  writeFileSync(new URL(f, root), JSON.stringify(v, null, 1) + "\n");
  // Same style as the rest of the repository, so format:check passes.
  const biome = "node_modules/@biomejs/biome/bin/biome";
  execFileSync(process.execPath, [biome, "format", "--write", "src/content/pedagogy/" + f], {
    stdio: "ignore",
  });
};
const problems = [];
const fail = (id, why) => problems.push(id + ": " + why);
let engine;
const search = (...a) => {
  engine ??= createEngine();
  return engine.search(...a);
};
const DEPTH = 16;

async function evidenceFor(e) {
  const hash = itemHash(e);
  const b = new Chess(e.fen);
  const small =
    unitCount(e.fen) <= 7 &&
    b.getCastlingRights("w").k +
      b.getCastlingRights("w").q +
      b.getCastlingRights("b").k +
      b.getCastlingRights("b").q ===
      0;
  if (e.solutions) {
    if (e.solutions[0].endsWith("#")) return { hash, method: "mate" };
    if (small) {
      const t = await tablebase(e.fen);
      const rank = {
        loss: 2,
        "blessed-loss": 1,
        "maybe-loss": 1,
        draw: 0,
        "cursed-win": -1,
        "maybe-win": -1,
        win: -2,
      };
      const value = (san) => rank[t.moves.find((m) => m.san === san)?.category] ?? -9;
      const best = Math.max(...t.moves.map((m) => rank[m.category] ?? -9));
      const equals = t.moves
        .filter((m) => rank[m.category] === best && !e.solutions.includes(m.san))
        .map((m) => m.san);
      for (const s of e.solutions)
        if (value(s) !== best) fail(e.id, `${s} throws away the tablebase result (${t.category})`);
      return { hash, method: "tablebase", verdict: t.category, equals };
    }
    const r = await search(e.fen, DEPTH, 5);
    const color = b.turn();
    const top = r.lines[0];
    const lines = [...r.lines];
    for (const s of e.solutions) {
      if (lines.some((l) => l.san === s)) continue;
      const m = new Chess(e.fen).move(s);
      lines.push((await search(e.fen, DEPTH, 1, m.lan)).lines[0]);
    }
    const loss = (l) => expectedLoss(top, l, color);
    for (const s of e.solutions) {
      const l = lines.find((x) => x.san === s);
      if (loss(l) >= 0.05)
        fail(e.id, `${s} (${l.cp}) is worse than ${top.san} (${top.cp}): ${top.pv.join(" ")}`);
    }
    return {
      hash,
      method: "engine",
      depth: r.depth,
      lines: lines.slice(0, 5).map(({ san, cp, mate, pv }) => ({
        san,
        cp,
        ...(mate === undefined ? {} : { mate }),
        pv: pv.slice(0, 6),
      })),
      equals: lines.filter((l) => !e.solutions.includes(l.san) && loss(l) < 0.05).map((l) => l.san),
    };
  }
  if (e.rule?.type === "verdict") {
    if (small) {
      const t = await tablebase(e.fen);
      const white = b.turn() === "w";
      const verdict =
        t.category === "draw" || /cursed|blessed/.test(t.category)
          ? "draw"
          : (t.category === "win") === white
            ? "white-wins"
            : "black-wins";
      return { hash, method: "tablebase", verdict };
    }
    const r = await search(e.fen, DEPTH + 2, 1);
    const cp = r.lines[0].cp;
    const verdict =
      cp >= 300
        ? "white-wins"
        : cp <= -300
          ? "black-wins"
          : cp >= 60
            ? "white-better"
            : cp <= -60
              ? "black-better"
              : "equal";
    return {
      hash,
      method: "engine",
      depth: r.depth,
      verdict,
      lines: [{ san: r.lines[0].san, cp, pv: r.lines[0].pv.slice(0, 6) }],
    };
  }
  return { hash, method: e.rule ? "rule" : "editorial" };
}
/** Teaching lines must not contain unannounced mistakes by either side. */
async function exampleProblems(x) {
  let fen = x.fen;
  for (const [i, san] of x.line.entries()) {
    const b = new Chess(fen);
    const color = b.turn();
    const m = b.move(san);
    if (!m.san.endsWith("#") && b.moves().length && new Chess(fen).moves().length > 1 && unitCount(fen) > 7) {
      const top = (await search(fen, 13, 1)).lines[0];
      const own = top.san === m.san ? top : (await search(fen, 13, 1, m.lan)).lines[0];
      const loss = expectedLoss(top, own, color);
      const planned = x.mistakes?.includes(i);
      if (!planned && loss >= 0.15)
        fail(
          x.id,
          `ply ${i} ${san} (${own.cp}) loses to ${top.san} (${top.cp}). Fix it or list it in "mistakes".`,
        );
      if (planned && loss < 0.05)
        fail(x.id, `ply ${i} ${san} is listed as a mistake but costs only ${loss.toFixed(2)}`);
    } else if (unitCount(fen) <= 7 && !m.san.endsWith("#")) {
      const t = await tablebase(fen);
      const row = t.moves.find((r) => r.san === m.san);
      const score = { loss: 1, win: -1 };
      const best = Math.max(...t.moves.map((r) => score[r.category] ?? 0));
      const kept = (score[row?.category] ?? 0) === best;
      if (!kept && !x.mistakes?.includes(i)) fail(x.id, `ply ${i} ${san} changes the tablebase result`);
      if (kept && x.mistakes?.includes(i))
        fail(x.id, `ply ${i} ${san} is listed as a mistake but keeps the result`);
    }
    fen = m.after;
  }
}

if (kind === "academy") {
  const names = [
    "fundamentals",
    "tactics",
    "endgames",
    "positional",
    "structures",
    "sacrifices",
    "calculation",
    "visualization",
  ];
  for (const name of target === "all" ? names : [target]) {
    if (!existsSync(new URL("academy/" + name + ".ts", root))) {
      fail(name, "module file is missing");
      continue;
    }
    const module = (await load("academy/" + name + ".ts")).default;
    const file = "academy/evidence/" + name + ".json";
    const stored = read(file);
    const next = {};
    for (const lesson of module.lessons) {
      const local = checkLesson(lesson);
      for (const p of local) fail(lesson.id, p);
      if (local.length) continue;
      for (const x of [...lesson.examples, lesson.demonstration]) {
        const key = "example:" + x.id;
        const hash = JSON.stringify([x.fen, x.line, x.mistakes]);
        if (stored[key]?.hash !== hash) {
          if (checkOnly) fail(x.id, "example changed after verification");
          else {
            const before = problems.length;
            await exampleProblems(x);
            if (problems.length > before) continue;
          }
        }
        next[key] = { hash, method: "engine" };
      }
      for (const e of lesson.exercises) {
        let ev = stored[e.id];
        if (ev?.hash !== itemHash(e)) {
          if (checkOnly) {
            fail(e.id, "exercise changed after verification");
            continue;
          }
          const before = problems.length;
          ev = await evidenceFor(e);
          if (problems.length > before) continue;
        }
        const issues = evidenceProblems(e, ev);
        for (const p of issues) fail(e.id, p);
        if (!issues.length) next[e.id] = ev;
      }
    }
    if (!checkOnly) save(file, next);
    const items = module.lessons.flatMap((l) => l.exercises);
    console.log(
      `${name}: ${module.lessons.length} lessons, ${items.length} exercises, ${Object.keys(next).filter((k) => !k.startsWith("example:")).length} verified`,
    );
  }
} else if (kind === "openings") {
  const data = JSON.parse(readFileSync("src/infrastructure/eco-data.json", "utf8"));
  const names = data.rows.map((r) => r[2]);
  const { openingProfiles } = await load("openings/index.ts");
  const file = "openings/evidence.json";
  const stored = read(file);
  const next = {};
  const only = target === "all" ? openingProfiles : openingProfiles.filter((p) => p.tier === target);
  for (const p of only) {
    const id = p.variation ? p.family + ": " + p.variation : p.family;
    const local = checkOpening(p, names);
    for (const x of local) fail(id, x);
    if (local.length) continue;
    for (const m of p.mistakes) {
      const moves = m.moves.split(" ");
      const b = new Chess();
      for (const s of moves.slice(0, -1)) b.move(s);
      const fen = b.fen();
      const hash = m.moves + " | " + m.refutation.join(" ");
      if (stored[hash]) {
        next[hash] = stored[hash];
        continue;
      }
      if (checkOnly) {
        fail(id, "mistake not verified: " + hash);
        continue;
      }
      const bad = b.move(moves.at(-1));
      const top = (await search(fen, DEPTH, 1)).lines[0];
      const own = (await search(fen, DEPTH, 1, bad.lan)).lines[0];
      const loss = expectedLoss(top, own, bad.color);
      if (loss < 0.08)
        fail(
          id,
          `${bad.san} after ${moves.slice(0, -1).join(" ")} is not a clear mistake: ${own.cp} against ${top.cp} for ${top.san}`,
        );
      if (!b.isGameOver()) {
        const best = (await search(b.fen(), DEPTH, 1)).lines[0];
        const r = new Chess(b.fen()).move(m.refutation[0]);
        const reply = best.san === r.san ? best : (await search(b.fen(), DEPTH, 1, r.lan)).lines[0];
        if (expectedLoss(best, reply, r.color) >= 0.05)
          fail(
            id,
            `refutation ${r.san} (${reply.cp}) is worse than ${best.san} (${best.cp}): ${best.pv.join(" ")}`,
          );
        else if (loss >= 0.08)
          next[hash] = { depth: DEPTH, loss: Math.round(loss * 1000) / 1000, best: top.san };
      } else next[hash] = { depth: DEPTH, loss: 1, best: top.san };
    }
    for (const c of [...p.continuations.map((c) => c.moves), ...p.tactics.map((t) => t.moves)]) {
      if (stored["line " + c]) {
        next["line " + c] = stored["line " + c];
        continue;
      }
      if (checkOnly) {
        fail(id, "line not verified: " + c);
        continue;
      }
      const b = new Chess();
      for (const s of c.split(" ")) b.move(s);
      if (b.isGameOver()) {
        next["line " + c] = { depth: 0, cp: 0 };
        continue;
      }
      const r = (await search(b.fen(), 14, 1)).lines[0];
      next["line " + c] = { depth: 14, cp: r.cp };
      const tactic = p.tactics.some((t) => t.moves === c);
      if (!tactic && Math.abs(r.cp) > 180) {
        fail(id, `main line ${c} ends at ${r.cp}, not a playable balance`);
        delete next["line " + c];
      }
    }
  }
  // A partial run keeps what another run stored meanwhile.
  if (!checkOnly) save(file, target === "all" ? next : { ...read(file), ...next });
  console.log(`openings: ${only.length} profiles checked`);
} else if (kind === "concepts") {
  const { concepts } = await load("concepts/index.ts");
  for (const p of checkConcepts(concepts, target === "all")) fail("concepts", p);
  console.log(`concepts: ${concepts.length}`);
} else if (kind === "lines") {
  // The academy run checks the first move. This one checks the solver's later moves.
  const { lessons } = (await load("academy/" + target + ".ts")).default;
  let count = 0;
  for (const e of lessons.flatMap((l) => l.exercises)) {
    if (!e.solutions || !e.line) continue;
    const b = new Chess(e.fen);
    for (const [i, san] of e.line.entries()) {
      const fen = b.fen();
      const m = b.move(san);
      if (i < 2 || i % 2 || b.isCheckmate() || new Chess(fen).moves().length === 1) continue;
      count++;
      const top = (await search(fen, 14, 1)).lines[0];
      const own = top.san === m.san ? top : (await search(fen, 14, 1, m.lan)).lines[0];
      if (expectedLoss(top, own, m.color) >= 0.08)
        fail(e.id, `later move ${m.san} (${own.cp}) is worse than ${top.san} (${top.cp})`);
    }
  }
  console.log(`${target}: ${count} later moves checked`);
} else throw Error("Usage: academy <module|all> | lines <module> | openings | concepts");
engine?.close();
if (problems.length) {
  console.error(problems.length + " problems\n" + problems.map((p) => " - " + p).join("\n"));
  process.exitCode = 1;
} else console.log("OK");
