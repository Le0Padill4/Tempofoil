import { Chess } from "chess.js";

export interface Opening {
  eco: string;
  name: string;
  nameEs?: string;
  family: string;
  moves: string[];
  fen: string;
}

/** Clock-independent chess position. An uncapturable en passant target is irrelevant. */
export function positionKey(fen: string): string {
  const fields = fen.trim().split(/\s+/);
  if (fields[3] !== "-") return new Chess(fen).fen().split(" ").slice(0, 4).join(" ");
  return fields.slice(0, 4).join(" ");
}

export function openingIndex<T extends Opening>(catalog: readonly T[]) {
  const index = new Map(catalog.map((opening) => [positionKey(opening.fen), opening]));
  function lookup(fen: string) {
    return index.get(positionKey(fen));
  }
  function identify(fens: readonly string[]) {
    let deepest: T | undefined;
    for (const fen of fens) {
      const candidate = lookup(fen);
      if (candidate && (!deepest || candidate.moves.length >= deepest.moves.length)) deepest = candidate;
    }
    return deepest;
  }
  return { lookup, identify };
}

/** Index zero in fens/keys is the starting position. Moves and UCI start at ply zero. */
export interface AtlasLine extends Opening {
  id: string;
  /** Original catalog row for a separately labelled teaching example. */
  sourceId?: string;
  nameEs: string;
  familyEs: string;
  fens: string[];
  keys: string[];
  uci: string[];
  pgn: string;
  difficulty: 1 | 2 | 3;
  source: string;
  nodes: number[];
  screen: number;
  verify: number;
  /** Side-to-move score and candidate SAN at each position. */
  principal: string[];
  recommendations: [number, string][];
  /** Verified replacement SAN, top and restricted scores per historical ply. */
  warnings: ([string, number, number] | undefined)[];
  alternatives: (string | undefined)[];
}
export interface Continuation {
  san: string;
  uci: string;
  lines: AtlasLine[];
}
