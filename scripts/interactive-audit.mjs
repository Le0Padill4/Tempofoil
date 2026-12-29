import { readFileSync, mkdirSync, writeFileSync } from "node:fs";
import { gunzipSync } from "node:zlib";
import assert from "node:assert/strict";
import { createServer } from "vite";
import { Chess } from "chess.js";
import { fork } from "node:child_process";
import { once } from "node:events";

const json = (f) => JSON.parse(readFileSync(f));
const meta = json("src/infrastructure/study-manifest.json");
const coverage = json("docs/personal/coverage.json");
const names = new Map(coverage.rows.map((r) => [r.id, r]));
const out = "output/coach22";
mkdirSync(out, { recursive: true });
const count = 4;
const part = Number(process.argv[2]);
if (Number.isNaN(part)) {
  await Promise.all(
    Array.from({ length: count }, async (_, i) => {
      const child = fork(process.argv[1], [String(i)], { execArgv: [] });
      const [code] = await once(child, "exit");
      assert.equal(code, 0);
    }),
  );
  const rows = Array.from({ length: count }, (_, i) => json(out + "/part" + i + ".json"))
    .flat()
    .sort((a, b) => a.id.localeCompare(b.id));
  assert.equal(new Set(rows.map((r) => r.id)).size, names.size);
  const sum = (key) => rows.reduce((s, r) => s + r[key], 0);
  const summary = Object.fromEntries(
    [
      "moves",
      "editorial",
      "guided",
      "recall",
      "white",
      "black",
      "blocks",
      "themes",
      "tacticsWhite",
      "tacticsBlack",
      "planChecks",
      "appliedChecks",
      "models",
      "mate",
      "corrections",
      "vocabulary",
    ].map((k) => [k, sum(k)]),
  );
  summary.lines = rows.length;
  summary.withTactics = rows.filter((r) => r.themes > 0).length;
  const motifs = {};
  for (const row of rows) for (const [k, v] of Object.entries(row.motifs)) motifs[k] = (motifs[k] ?? 0) + v;
  console.log({ summary, motifs });
  const examples = rows.filter((r) => r.id.startsWith("tf-zaragoza-"));
  assert.equal(examples.length, coverage.summary.examples);
  const original = rows.filter((r) => !examples.includes(r));
  for (const [key, metric] of [
    ["moves", "plies"],
    ["recall", "exercises"],
    ["white", "practiceWhite"],
    ["black", "practiceBlack"],
  ]) {
    assert.equal(
      original.reduce((s, r) => s + r[key], 0),
      coverage.summary[metric],
    );
  }
  const report = { pipeline: meta.pipeline, revision: meta.revision, summary, motifs, rows };
  writeFileSync(out + "/interactive.json", JSON.stringify(report) + "\n");
} else {
  const server = await createServer({
    configFile: false,
    server: { middlewareMode: true, hmr: false, ws: false, watch: null },
    optimizeDeps: { noDiscovery: true },
  });
  try {
    const { replayTrack, trainingQuestion } = await server.ssrLoadModule("/src/domain/deep-study.ts");
    const { lessonCoach } = await server.ssrLoadModule("/src/domain/lesson-coach.ts");
    const { notation } = await server.ssrLoadModule("/src/domain/notation.ts");
    const { decisions, blocks, demonstration } = await server.ssrLoadModule(
      "/src/domain/lesson-activities.ts",
    );
    const rows = [];
    for (const pack of meta.packs.filter((p) => p.id % count === part)) {
      const { lines } = JSON.parse(gunzipSync(readFileSync("public/study/" + pack.id + ".gz")));
      for (const [id, raw] of Object.entries(lines)) {
        const row = names.get(id);
        const route = replayTrack(raw, false);
        const practice = raw.rescue ? replayTrack(raw, true) : route;
        const result = {
          id,
          moves: route.moves.length,
          editorial: 0,
          guided: 0,
          recall: 0,
          white: 0,
          black: 0,
          blocks: 0,
          themes: 0,
          tacticsWhite: 0,
          tacticsBlack: 0,
          planChecks: 0,
          appliedChecks: 0,
          models: 0,
          mate: Number(route.stop === "mate"),
          corrections: Number(!!raw.rescue),
          motifs: {},
          vocabulary: 0,
        };
        const prompts = new Set();
        function inspect(path, i) {
          const move = path.moves[i];
          const coach = lessonCoach(path, i, row.name, "es");
          const en = lessonCoach(path, i, row.name, "en");
          for (const text of [coach, en]) {
            for (const key of ["question", "brief", "why", "deep", "plan"])
              assert(
                text[key]?.trim() && !/undefined|\[object Object\]/.test(text[key]),
                id + " " + i + " " + key,
              );
            assert.equal(text.hints.length, 4);
            assert(
              text.hints.every((s) => s.trim()),
              id + " " + i,
            );
            for (const s of text.highlight) assert(/^[a-h][1-8]$/.test(s), id);
          }
          assert.notEqual(move.from, move.to);
          const [frame] = demonstration(path, i, 1);
          assert.equal(frame.move.after, move.after);
          const after = new Chess(move.after);
          for (const s of frame.targets) {
            assert(
              after.get(s)?.color !== move.color && after.attackers(s, move.color).includes(move.to),
              id + " target " + s,
            );
          }
          result.planChecks++;
          if (path === route) {
            result.editorial += Number(coach.editorial);
            result.guided++;
            prompts.add(coach.question);
          }
        }
        for (let i = 0; i < route.moves.length; i++) inspect(route, i);
        if (raw.rescue) for (let i = raw.rescue.at; i < practice.moves.length; i++) inspect(practice, i);
        for (const side of ["w", "b"]) {
          const tasks = decisions(practice, side, "challenge");
          for (const block of blocks(tasks)) {
            result.blocks++;
            assert(block.length > 0 && block.length <= 10);
            for (const { ply: i, best } of block) {
              assert.equal(practice.moves[i].color, side);
              const q = trainingQuestion(id, i, practice.moves, practice.steps[i], practice.notes[i], false);
              assert.deepEqual(q.solutions, [best]);
              result.recall++;
              result[side === "w" ? "white" : "black"]++;
            }
          }
          result.models += decisions(practice, side, "model").length;
          for (const { ply: i, best, motif } of decisions(practice, side, "tactics")) {
            const q = trainingQuestion(id, i, practice.moves, practice.steps[i], practice.notes[i], true);
            assert(q.solutions.includes(best) && motif);
            const move = new Chess(q.fen).move(best, { strict: true });
            assert.equal(move.san, best);
            result[side === "w" ? "tacticsWhite" : "tacticsBlack"]++;
            if (best !== practice.moves[i].san) {
              const shown = demonstration(practice, i, 5, best);
              assert.equal(shown[0].move.after, move.after);
              for (const lang of ["es", "en"]) {
                const coach = lessonCoach(practice, i, row.name, lang, best);
                const hidden = [coach.question, ...coach.hints.slice(0, 3)].join(" ");
                assert(
                  ![move.to, move.san, notation(move.san, lang)].some((s) => hidden.includes(s)),
                  id + " " + i + " " + best + " " + hidden,
                );
                result.appliedChecks++;
              }
            }
            result.themes++;
            result.motifs[motif] = (result.motifs[motif] ?? 0) + 1;
          }
        }
        result.vocabulary = prompts.size;
        assert.equal(result.white, row.practiceWhite, id);
        assert.equal(result.black, row.practiceBlack, id);
        rows.push(result);
      }
      if (pack.id % 20 === part) console.log("pack", pack.id, rows.length);
    }
    writeFileSync(out + "/part" + part + ".json", JSON.stringify(rows));
  } finally {
    await server.close();
  }
}
