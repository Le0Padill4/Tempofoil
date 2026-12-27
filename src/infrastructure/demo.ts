import { parseOne } from "./import";
import type { Game } from "../domain/game";
export function demos(): Game[] {
  return [
    [
      "Demo",
      "Juniper",
      "1. e4 e5 2. Nf3 Nc6 3. Bc4 Nd4 4. Nxe5 Qg5 5. Nxf7 Qxg2 6. Rf1 Qxe4+ 7. Be2 Nf3# 0-1",
    ],
    ["Maple", "Demo", "1. e4 e5 2. Qh5 Nc6 3. Bc4 Nf6 4. Qxf7# 1-0"],
    [
      "Demo",
      "Aspen",
      "1. e4 e5 2. Nf3 Nc6 3. Bc4 Bc5 4. c3 Nf6 5. d4 exd4 6. cxd4 Bb4+ 7. Nc3 Nxe4 8. O-O Bxc3 9. d5 1/2-1/2",
    ],
    ["Cedar", "Demo", "1. d4 d5 2. c4 e6 3. Nc3 Nf6 4. Bg5 Be7 5. e3 O-O 6. Nf3 Nbd7 7. Bd3 c5 1/2-1/2"],
    ["Demo", "Olive", "1. e4 c5 2. Nf3 d6 3. d4 cxd4 4. Nxd4 Nf6 5. Nc3 g6 6. Be3 Bg7 1-0"],
  ].map(([w, b, m], i) => {
    const pgn = [
      '[Event "Tempofoil Demo"]',
      '[White "' + w + '"]',
      '[Black "' + b + '"]',
      '[Date "2026.01.0' + (5 - i) + '"]',
      '[TimeControl "600"]',
      '[Result "' + m.split(" ").at(-1) + '"]',
      "",
      m,
    ].join("\n");
    return { ...parseOne(pgn, "w", "Demo"), provider: "demo" };
  });
}
