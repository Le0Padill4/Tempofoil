// node scripts/game-rating/validate.mjs [--write]. RATING_CACHE may point at
// downloaded MONTH-OFFSET.zst files. The default compares, never changes, data.
import assert from "node:assert/strict";
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { Worker } from "node:worker_threads";
import { blocks, classical, confirmation, heldOut, audit, whiteEvaluation } from "./sample.mjs";
import { evaluate, metrics } from "./fit.mjs";

const queue = [...blocks.flatMap((block, i) => [block, classical[i]]), ...confirmation, ...heldOut, ...audit];

export function report(samples, write = false) {
  // First appearances decide who is excluded. Always process the audit
  // last, regardless of the order in which workers completed their reads.
  assert.equal(samples.length, queue.length);
  const ordered = queue.map((block) => {
    const part = samples.find(({ log }) => block.month === log.month && block.offset === log.offset);
    assert.ok(part?.rows.length, "Missing or empty block " + block.month + "/" + block.offset);
    return {
      ...part,
      audit: audit.includes(block),
      heldOut: heldOut.includes(block),
      confirmation: confirmation.includes(block),
    };
  });
  const { models, checks } = evaluate(ordered);
  const filename = "src/domain/strength-coefficients.json";
  if (write) {
    writeFileSync(filename, JSON.stringify(models, null, 2) + "\n");
    execFileSync(process.execPath, ["node_modules/@biomejs/biome/bin/biome", "format", "--write", filename]);
  } else assert.deepEqual(models, JSON.parse(readFileSync(filename, "utf8")));
  mkdirSync("output/elo", { recursive: true });
  writeFileSync("output/elo/validation.json", JSON.stringify(checks, null, 2) + "\n");
  console.table(
    Object.entries(checks.details).map(([speed, s]) => ({
      speed,
      train: s.train,
      calibration: s.calibration,
      select: s.select,
      replicate: s.replicate,
      test: s.test,
      mae: s.mae,
      previous: s.previous.baseline,
      improvement: s.previous.gain,
      noClock: s.noClock.mae,
      withClock: s.withClock.mae,
      useClock: s.useClock,
      gain: s.confirmation.gain,
      baseline: s.baseline,
      coverage: s.coverage,
    })),
  );
  console.log(
    checks.summary,
    "players",
    checks.players,
    "vs v1",
    checks.previous,
    "fresh blocks vs v1",
    checks.audit,
  );
}

async function main() {
  assert.equal(whiteEvaluation("Qxf7#", 7, "#0"), 10000);
  assert.equal(whiteEvaluation("Qh4#", 4, "#0"), -10000);
  assert.equal(whiteEvaluation("Qh4#", 4), -10000);
  assert.equal(whiteEvaluation("Qh4+", 4, "#0"), undefined);
  assert.equal(whiteEvaluation("Qh4+", 4, "#-3"), -10000);
  assert.equal(whiteEvaluation("e5", 2, "-0.04"), -4);
  assert.equal(metrics([{ error: 25, rating: 1200, baseline: 1300, inBand: true }]).gain95, undefined);
  const samples = [];
  let next = 0;
  async function consume() {
    while (next < queue.length) {
      const index = next++,
        block = queue[index];
      const sample = await new Promise((resolve, reject) => {
        const worker = new Worker(new URL("./sample.mjs", import.meta.url), {
          workerData: { kind: "rating-archive", block },
        });
        worker.once("message", resolve);
        worker.once("error", reject);
        worker.once("exit", (code) => {
          if (code) reject(new Error("Sampling worker exited " + code));
        });
      });
      samples[index] = sample;
      console.log(block.month, block.offset, sample.log.eligible);
    }
  }
  // Online reads stay serial. Cached blocks may be replayed in parallel.
  await Promise.all(Array.from({ length: process.env.RATING_CACHE ? 2 : 1 }, consume));
  report(samples, process.argv.includes("--write"));
}
if (import.meta.main) await main();
