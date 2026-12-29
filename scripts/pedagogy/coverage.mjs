// Recomputes every figure quoted in docs/learning-engine/COVERAGE.md.
// node scripts/pedagogy/coverage.mjs [--write | --check]
import { readFileSync, writeFileSync } from "node:fs";
import assert from "node:assert/strict";
import { atlas } from "../../src/infrastructure/eco.ts";
import { positionKey } from "../../src/domain/eco.ts";
import { levelProfile } from "../../src/domain/pedagogy/level.ts";
import { openingCoverage } from "../../src/domain/pedagogy/opening-lesson.ts";
import { allConceptIds } from "../../src/domain/pedagogy/concept.ts";
import { loadContent } from "../../src/infrastructure/pedagogy/content.ts";

const file = "docs/learning-engine/coverage.json";
const content = await loadContent();
const openings = openingCoverage(atlas, content.openings, levelProfile(1200));
const exercises = content.lessons.flatMap((l) => l.exercises);
const count = (items) =>
  Object.fromEntries([...new Set(items)].sort().map((k) => [k, items.filter((x) => x === k).length]));
const report = {
  openings: {
    ...openings,
    positions: new Set(atlas.flatMap((l) => l.keys)).size,
    profiles: content.openings.length,
    coreProfiles: content.openings.filter((o) => o.tier === "core").length,
  },
  concepts: { defined: allConceptIds.length, written: content.concepts.length },
  academy: {
    modules: Object.fromEntries(
      content.modules.map((m) => [
        m.id,
        { lessons: m.lessons.length, exercises: m.lessons.reduce((n, l) => n + l.exercises.length, 0) },
      ]),
    ),
    lessons: content.lessons.length,
    exercises: exercises.length,
    workedExamples: content.lessons.reduce((n, l) => n + l.examples.length + 1, 0),
    uniquePositions: new Set(exercises.map((e) => positionKey(e.fen))).size,
    byStage: count(exercises.map((e) => e.stage)),
    byVerification: count(exercises.map((e) => content.evidence[e.id]?.method ?? "none")),
  },
  humanReviewed: 0,
};
const body = JSON.stringify(report, null, 2) + "\n";
if (process.argv.includes("--write")) writeFileSync(file, body);
if (process.argv.includes("--check")) assert.deepEqual(JSON.parse(readFileSync(file, "utf8")), report);
console.log(body);
