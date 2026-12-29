// Look at a position while writing content.
// Usage: node scripts/pedagogy/board.mjs "<fen or SAN moves from the start>" [SAN line...] [--engine]
import { Chess } from "chess.js";
import { createEngine, tablebase, unitCount } from "./engine.mjs";
const args = process.argv.slice(2);
const engine = args.includes("--engine");
const [first, ...line] = args.filter((a) => a !== "--engine");
let b;
if (first.includes("/")) b = new Chess(first);
else {
  b = new Chess();
  for (const s of first.split(" ").filter(Boolean)) b.move(s);
}
for (const s of line.join(" ").split(" ").filter(Boolean)) b.move(s);
console.log(b.ascii() + "\n" + b.fen() + "\nLegal: " + b.moves().join(" "));
if (b.isGameOver()) console.log(b.isCheckmate() ? "CHECKMATE" : b.isStalemate() ? "STALEMATE" : "DRAW");
else if (engine) {
  if (unitCount(b.fen()) <= 7) {
    const t = await tablebase(b.fen());
    console.log("Tablebase:", t.category, "dtm", t.dtm);
    for (const m of t.moves) console.log("  ", m.san, "-> opponent", m.category, m.dtm);
  } else {
    const e = createEngine();
    const r = await e.search(b.fen(), 16, 5);
    for (const l of r.lines)
      console.log("  ", l.mate !== undefined ? "mate " + l.mate : l.cp, l.pv.join(" "));
    e.close();
  }
}
