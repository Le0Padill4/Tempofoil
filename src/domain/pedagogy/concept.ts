import type { Square } from "chess.js";
import type { DifficultyLevel, Text } from "./contracts.ts";

export const conceptCategories = [
  "fundamentals",
  "opening",
  "tactics",
  "positional",
  "pawn-structure",
  "endgame",
  "calculation",
  "visualization",
  "sacrifice",
] as const;
export type ConceptCategory = (typeof conceptCategories)[number];

/** Fixed identifiers. Content, detectors, lessons and mastery all refer to these strings. */
export const conceptIds = {
  fundamentals: [
    "board-coordinates",
    "piece-movement",
    "check-and-mate",
    "stalemate",
    "special-moves",
    "piece-values",
    "piece-safety",
  ],
  opening: [
    "center-control",
    "piece-development",
    "king-safety",
    "castling",
    "development-tempo",
    "initiative",
    "opening-move-order",
    "pawn-breaks",
    "piece-coordination",
    "opening-to-middlegame",
  ],
  tactics: [
    "checks-captures-threats",
    "fork",
    "pin",
    "skewer",
    "discovered-attack",
    "double-attack",
    "removing-defender",
    "deflection",
    "decoy",
    "overloading",
    "interference",
    "zwischenzug",
    "trapped-piece",
    "back-rank",
    "mating-patterns",
    "defensive-resources",
  ],
  positional: [
    "weak-squares",
    "outposts",
    "open-files",
    "semi-open-files",
    "space-advantage",
    "piece-activity",
    "bad-bishop",
    "bishop-pair",
    "prophylaxis",
    "exchange-decisions",
    "positional-compensation",
    "strategic-planning",
  ],
  "pawn-structure": [
    "isolated-pawns",
    "doubled-pawns",
    "backward-pawns",
    "passed-pawns",
    "connected-passed-pawns",
    "pawn-chains",
    "pawn-islands",
    "hanging-pawns",
    "pawn-majorities",
    "minority-attack",
    "carlsbad-structure",
    "sicilian-structures",
    "french-structures",
    "caro-kann-structures",
    "kings-indian-structures",
  ],
  endgame: [
    "basic-mates",
    "opposition",
    "key-squares",
    "rule-of-the-square",
    "king-activity",
    "pawn-races",
    "lucena",
    "philidor",
    "rook-activity",
    "minor-piece-endings",
    "drawing-techniques",
    "conversion",
  ],
  calculation: ["candidate-moves", "calculation-trees", "position-evaluation"],
  visualization: ["board-vision", "visual-memory"],
  sacrifice: ["tactical-sacrifice", "positional-sacrifice", "exchange-sacrifice"],
} as const satisfies Record<ConceptCategory, readonly string[]>;
export type ConceptId = (typeof conceptIds)[ConceptCategory][number];
export const allConceptIds = Object.values(conceptIds).flat() as ConceptId[];

export type ConceptExample = {
  fen: string;
  /** SAN line that shows the idea from this position. May be empty for static ideas. */
  line: string[];
  squares: Square[];
  note: Text;
};
export type Concept = {
  id: ConceptId;
  category: ConceptCategory;
  name: Text;
  difficulty: DifficultyLevel;
  prerequisites: ConceptId[];
  objective: Text;
  explanation: Text;
  /** How to notice it on the board, in the student's words. */
  patterns: Text[];
  examples: ConceptExample[];
  /** Position where the rule of thumb fails or does not apply. */
  counterexamples: ConceptExample[];
  misconceptions: Text[];
  /** Observable behaviour that shows the concept is known. */
  assessment: Text[];
  related: ConceptId[];
};

/** Order by prerequisites. Throws on a missing reference or a cycle. */
export function conceptOrder(concepts: readonly Pick<Concept, "id" | "prerequisites">[]): ConceptId[] {
  const byId = new Map(concepts.map((c) => [c.id, c]));
  const state = new Map<ConceptId, 1 | 2>();
  const out: ConceptId[] = [];
  const visit = (id: ConceptId, path: ConceptId[]) => {
    if (state.get(id) === 2) return;
    if (state.get(id) === 1) throw Error("Prerequisite cycle: " + [...path, id].join(" > "));
    const c = byId.get(id);
    if (!c) throw Error("Unknown concept " + id);
    state.set(id, 1);
    for (const p of c.prerequisites) visit(p, [...path, id]);
    state.set(id, 2);
    out.push(id);
  };
  for (const c of concepts) visit(c.id, []);
  return out;
}
