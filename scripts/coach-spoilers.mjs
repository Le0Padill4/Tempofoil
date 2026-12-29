import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { gunzipSync } from "node:zlib";
import { createServer } from "vite";
import { fork } from "node:child_process";
import { once } from "node:events";
import assert from "node:assert/strict";
const out = "output/coach22";
mkdirSync(out, { recursive: true });
const threads = 3;
const part = Number(process.argv[2]);
if (Number.isNaN(part)) {
  await Promise.all(
    Array.from({ length: threads }, async (_, i) => {
      const child = fork(process.argv[1], [String(i)], { execArgv: [] });
      const [status] = await once(child, "exit");
      assert.equal(status, 0);
    }),
  );
  const rows = Array.from({ length: threads }, (_, i) =>
    JSON.parse(readFileSync(`${out}/spoilers-${i}.json`)),
  );
  const total = (key) => rows.reduce((sum, row) => sum + row[key], 0);
  const summary = {
    lines: total("lines"),
    plies: total("plies"),
    rescues: total("rescues"),
    checks: total("checks"),
    detected: total("detected"),
    examples: rows.flatMap((row) => row.examples),
  };
  writeFileSync(`${out}/spoilers.json`, JSON.stringify(summary, null, 2));
  console.log(summary);
  assert.equal(
    summary.lines,
    JSON.parse(readFileSync("src/infrastructure/study-manifest.json")).packs.flatMap((p) => p.lines).length,
  );
  assert.equal(summary.checks, (summary.plies + summary.rescues) * 2);
  assert.equal(summary.detected, 0);
} else {
  const server = await createServer({
    configFile: false,
    server: { middlewareMode: true, hmr: false, ws: false, watch: null },
    optimizeDeps: { noDiscovery: true },
  });
  const summary = { lines: 0, plies: 0, rescues: 0, checks: 0, detected: 0, examples: [] };
  try {
    const { lessonCoach } = await server.ssrLoadModule("/src/domain/lesson-coach.ts");
    const { replayTrack } = await server.ssrLoadModule("/src/domain/deep-study.ts");
    const { notation } = await server.ssrLoadModule("/src/domain/notation.ts");
    const names = new Map(
      JSON.parse(readFileSync("src/infrastructure/eco-data.json")).rows.map(([id, , name]) => [id, name]),
    );
    for (const pack of JSON.parse(readFileSync("src/infrastructure/study-manifest.json")).packs.filter(
      (p) => p.id % threads === part,
    )) {
      const lines = JSON.parse(gunzipSync(readFileSync(`public/study/${pack.id}.gz`))).lines;
      for (const track of Object.values(lines)) {
        summary.lines++;
        const name = names.get(track.id) ?? "Saragossa Opening";
        for (const rescue of track.rescue ? [false, true] : [false]) {
          const route = replayTrack(track, rescue);
          for (let i = rescue ? track.rescue.at : 0; i < route.moves.length; i++) {
            summary[rescue ? "rescues" : "plies"]++;
            const move = route.moves[i];
            for (const lang of ["es", "en"]) {
              const coach = lessonCoach(route, i, name, lang);
              const text = [coach.question, ...coach.hints.slice(0, 3)].join(" ");
              const full = notation(move.san, lang);
              const bad =
                [move.to, move.san, full].some((x) => text.includes(x)) ||
                !coach.hints[2].includes(move.from) ||
                !coach.hints[3].startsWith(full);
              if (bad) {
                summary.detected++;
                if (summary.examples.length < 4)
                  summary.examples.push({ id: track.id, i, san: move.san, text });
              }
              summary.checks++;
            }
          }
        }
      }
      console.log("checked", pack.id, summary.plies, summary.detected);
      writeFileSync(`${out}/spoilers-${part}.json`, JSON.stringify(summary));
    }
  } finally {
    await server.close();
  }
}
