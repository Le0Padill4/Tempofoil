// Candidate positions from the public Lichess puzzle API. The puzzles are CC0
// (https://database.lichess.org/#puzzles). Output goes to output/, never to src/.
// Usage: node scripts/pedagogy/lichess.mjs <theme> [count] [easiest|easier|normal|harder|hardest]
import { mkdirSync, writeFileSync } from "node:fs";
import { Chess } from "chess.js";
const [theme, count = "15", difficulty = "normal"] = process.argv.slice(2);
if (!theme) throw Error("theme");
const url = `https://lichess.org/api/puzzle/batch/${theme}?nb=${count}&difficulty=${difficulty}`;
const res = await fetch(url);
if (!res.ok) throw Error("HTTP " + res.status + (res.status === 429 ? " (wait one minute)" : ""));
const { puzzles } = await res.json();
const rows = puzzles.map(({ game, puzzle }) => {
  const b = new Chess();
  for (const san of game.pgn.split(" ")) b.move(san);
  const fen = b.fen();
  const line = puzzle.solution.map(
    (u) => b.move({ from: u.slice(0, 2), to: u.slice(2, 4), promotion: u[4] }).san,
  );
  return {
    source: "lichess:" + puzzle.id,
    rating: puzzle.rating,
    themes: puzzle.themes.join(","),
    fen,
    line,
  };
});
mkdirSync("output/puzzles", { recursive: true });
writeFileSync(`output/puzzles/${theme}-${difficulty}.json`, JSON.stringify(rows, null, 1));
for (const r of rows) console.log(`${r.source} ${r.rating} [${r.themes}]\n  ${r.fen}\n  ${r.line.join(" ")}`);
