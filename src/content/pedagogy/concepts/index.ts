import type { Concept } from "../../../domain/pedagogy/concept.ts";
import { calculationConcepts } from "./calculation.ts";
import { endgameConcepts } from "./endgame.ts";
import { fundamentalsConcepts } from "./fundamentals.ts";
import { openingConcepts } from "./opening.ts";
import { pawnStructureConcepts } from "./pawn-structure.ts";
import { positionalConcepts } from "./positional.ts";
import { sacrificeConcepts } from "./sacrifice.ts";
import { tacticsConcepts } from "./tactics.ts";
import { visualizationConcepts } from "./visualization.ts";

export const concepts: Concept[] = [
  ...fundamentalsConcepts,
  ...openingConcepts,
  ...tacticsConcepts,
  ...positionalConcepts,
  ...pawnStructureConcepts,
  ...endgameConcepts,
  ...calculationConcepts,
  ...visualizationConcepts,
  ...sacrificeConcepts,
];
