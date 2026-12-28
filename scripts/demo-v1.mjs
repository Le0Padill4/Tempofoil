import { mkdir, writeFile } from "node:fs/promises";
import { strict as assert } from "node:assert";
import { Chess } from "chess.js";

// Fixed synthetic records. Dates predate study, so the demo never implies learning transfer.
const cases = [
  ["Sol", "1. e4 e5 2. Bc4 Nc6 3. Qh5 Nf6 4. Qd1", "1/2-1/2"],
  ["Luna", "1. f3 e5 2. g4 Qh4#", "0-1"],
  ["Cobre", "1. e4 c6 2. d4 d5 3. e5", "1-0"],
  ["Jade", "1. d4 d5 2. e4 c6 3. e5", "1/2-1/2"],
];
const finalPositions = [];
const records = cases.map(([opponent, moves, result], i) => {
  const date = "2024.01.0" + (i + 1);
  const headers = {
    Event: "Tempofoil Demo",
    Site: "?",
    Date: date,
    Round: String(i + 1),
    White: "Nube",
    Black: opponent,
    Result: result,
    EndDate: date,
    EndTime: "12:00:00",
    Timezone: "UTC",
    TimeControl: "600",
  };
  const game =
    Object.entries(headers)
      .map(([key, value]) => `[${key} "${value}"]`)
      .join("\n") +
    "\n\n" +
    moves +
    " " +
    result;
  const chess = new Chess();
  chess.loadPgn(game, { strict: true });
  finalPositions.push(chess.fen());
  if (i === 1) assert(chess.isCheckmate());
  if (i === 0) {
    assert.equal(chess.undo().san, "Qd1");
    assert.equal(chess.move("Qxf7").san, "Qxf7#");
  }
  return game;
});
assert.equal(finalPositions[2], finalPositions[3]);
await mkdir("output/demo-v1", { recursive: true });
await writeFile("output/demo-v1/partidas.pgn", records.join("\n\n") + "\n");
console.log("4 partidas sintéticas en output/demo-v1/partidas.pgn");
