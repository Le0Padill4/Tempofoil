import { Chess } from "chess.js";
import { positionKey, type AtlasLine } from "./eco.ts";

// The source only records 1.c3. These are Tempofoil examples, deliberately
// kept out of opening recognition, catalog counts and the official trie.
export const zaragoza = "58dec10983e828ae";
export const centralLine = "tf-zaragoza-0001";
export function zaragozaExamples(source: AtlasLine | undefined): AtlasLine[] {
  if (source?.id !== zaragoza || source.moves.join(" ") !== "c3") throw Error("Review Zaragoza source");
  return [
    [centralLine, "Nf6 Nf3 c5 d4 d5", "Presión sobre d4", "Pressure on d4"],
    ["tf-zaragoza-0002", "d5 d4 Nf6 Nf3 c5", "Otra ruta al mismo centro", "Another route to the same center"],
    ["tf-zaragoza-0003", "e5 d4 exd4 cxd4 d5", "Cambio en d4", "Exchange on d4"],
  ].map(([id, sequence, es, en]) => {
    const board = new Chess();
    const moves = [...source.moves, ...sequence.split(" ")];
    const fens = [board.fen()];
    const uci = moves.map((san) => {
      const move = board.move(san, { strict: true });
      fens.push(board.fen());
      return move.lan;
    });
    return {
      ...source,
      id,
      sourceId: source.id,
      source: "Tempofoil",
      name: source.family + ": " + en,
      nameEs: source.familyEs + ": " + es,
      fen: board.fen(),
      keys: fens.map(positionKey),
      moves,
      uci,
      fens,
      pgn: moves.map((san, i) => (i % 2 ? san : 1 + i / 2 + ". " + san)).join(" "),
      warnings: moves.map(() => undefined),
      alternatives: moves.map(() => undefined),
      principal: [],
      // Never reuse a catalog score beyond the common prefix.
      recommendations: source.recommendations.slice(0, 2),
      nodes: source.nodes.slice(0, 2),
    };
  });
}
