// One legal deviation per decision, including player corrections. Does not
// call Stockfish or treat every legal alternative as a chess mistake.
import { strict as assert } from "node:assert";
import { readFileSync } from "node:fs";
import { Chess } from "chess.js";
import { createServer } from "vite";

const load = (path) => JSON.parse(readFileSync(path, "utf8"));
const data = load("src/infrastructure/eco-data.json");
const engine = load("catalog/engine.json");
assert.equal(data.commit, engine.commit);
const vite = await createServer({
  configFile: false,
  server: { middlewareMode: true, hmr: false, watch: null },
});
const { openingFeedback } = await vite.ssrLoadModule("/src/domain/openingFeedback.ts");
await vite.close();
const report = {
  revision: data.commit,
  prefixes: 0,
  forced: 0,
  white: 0,
  black: 0,
  corrections: 0,
  explanations: 0,
};
for (let i = 1; i < data.nodes.length; i++) {
  const [parent, san] = data.nodes[i];
  const fen = data.nodes[parent][3];
  const board = new Chess(fen);
  const expected = engine.flagged[i]?.[0] ?? san;
  if (expected !== san) report.corrections++;
  const legal = board.moves();
  assert(legal.includes(expected));
  const alternatives = legal.filter((m) => m !== expected);
  report.prefixes++;
  if (!alternatives.length) {
    report.forced++;
    continue;
  }
  const tried = expected === san ? alternatives[i % alternatives.length] : san;
  if (board.turn() === "w") report.white++;
  else report.black++;
  for (const lang of ["es", "en"]) {
    const { why, idea } = openingFeedback(fen, tried, expected, lang);
    for (const message of [why, idea]) {
      assert(message.trim().length > 10, JSON.stringify({ i, tried, expected, lang, message }));
      assert.doesNotMatch(message, /undefined|NaN|\[object Object\]/);
    }
    report.explanations++;
  }
}
assert.equal(report.prefixes, data.totals.prefixes);
assert.equal(report.corrections, Object.keys(engine.flagged).length);
console.log(JSON.stringify(report, null, 2));
