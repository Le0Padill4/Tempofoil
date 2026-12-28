// Dedicated educational batches. The full coach and catalog validators remain separate.
import { createServer } from "vite";
import { Chess } from "chess.js";
import { strict as assert } from "node:assert";
import { readFileSync, writeFileSync, existsSync, mkdirSync } from "node:fs";
import { createHash } from "node:crypto";
const runner = await createServer({
  configFile: false,
  server: { middlewareMode: true, hmr: false, ws: false, watch: null },
  optimizeDeps: { noDiscovery: true },
});
const cache = "output/comparisons/";
mkdirSync(cache, { recursive: true });
const sha = (s) => createHash("sha256").update(s).digest("hex");
const read = (p) => readFileSync(p, "utf8");
const hash = [
  "src/domain/position-comparisons.ts",
  "src/domain/coach-ideas.ts",
  "scripts/check-comparisons.mjs",
  "src/infrastructure/eco-data.json",
  "package-lock.json",
]
  .map((p) => sha(read(p)))
  .join("");
try {
  const { batches, example, strategicNote } = await runner.ssrLoadModule(
    "/src/domain/position-comparisons.ts",
  );
  const { isBookMove } = await runner.ssrLoadModule("/src/infrastructure/eco.ts");
  const { teachingIdea } = await runner.ssrLoadModule("/src/domain/coach-ideas.ts");
  const ids = new Set();
  const rows = batches.map((batch) => {
    const cached = cache + sha(hash + JSON.stringify(batch)) + ".json";
    if (process.argv.includes("--resume") && existsSync(cached)) return JSON.parse(read(cached));
    const positions = batch.pairs.flatMap((pair) =>
      pair.branches.map((branch) => {
        const { strike, path, preview } = example(pair, branch);
        const game = new Chess();
        const moves = [...pair.prefix.split(" "), ...path.map((m) => m.san)];
        for (const san of moves) assert.equal(game.move(san, { strict: true }).san, san);
        const after = new Chess(strike.after);
        assert.deepEqual(after.get(branch.target), { type: "p", color: after.turn() });
        assert(after.attackers(branch.target, strike.color).includes(strike.to));
        assert.equal(strategicNote(strike.before, strike.san), branch);
        const coach = teachingIdea(strike);
        assert(coach);
        for (const text of [branch.name, branch.plan, branch.goal, branch.idea, branch.breakIdea]) {
          assert(text.es && text.en && text.en !== text.es);
        }
        return {
          pair: pair.id,
          name: branch.name,
          preview,
          halfMoves: moves.length,
          legal: true,
          move: strike.san,
          target: branch.target,
          pawnContact: true,
          inCatalog: isBookMove(strike.before, strike.san),
          previousCoachCopyPreserved: coach.why[0] !== branch.breakIdea.es,
          copyDigest: sha(JSON.stringify(branch)),
        };
      }),
    );
    const verified = { batch: batch.id, positions };
    writeFileSync(cached, JSON.stringify(verified));
    return verified;
  });
  const positions = rows.flatMap((row) => row.positions);
  for (const p of positions) {
    assert(!ids.has(p.copyDigest));
    ids.add(p.copyDigest);
  }
  const report = {
    scope:
      "Comparison lessons only. Rules verify SAN replay and pawn contact. Agent authorship is separate from independent and human review.",
    pairs: new Set(positions.map((p) => p.pair)).size,
    automatedChecks: positions.length,
    agentAuthored: positions.length,
    engineEvaluated: 0,
    totalHalfMoves: positions.reduce((sum, p) => sum + p.halfMoves, 0),
    batches: rows,
  };
  const output = "docs/comparisons.json";
  const data = JSON.stringify(report, null, 2) + "\n";
  if (process.argv.includes("--write")) writeFileSync(output, data);
  else assert(read(output) === data, "Review updated comparison copy before regenerating with --write");
  console.log({ pairs: report.pairs, checked: positions.length, moves: report.totalHalfMoves });
} finally {
  await runner.close();
}
