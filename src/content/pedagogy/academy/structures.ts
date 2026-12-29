import type { AcademyModule } from "../../../domain/pedagogy/curriculum.ts";
import backwardPawns from "./structures/backward-pawns.ts";
import carlsbad from "./structures/carlsbad.ts";
import caroKann from "./structures/caro-kann.ts";
import connectedPassedPawns from "./structures/connected-passed-pawns.ts";
import doubledPawns from "./structures/doubled-pawns.ts";
import french from "./structures/french.ts";
import hangingPawns from "./structures/hanging-pawns.ts";
import isolatedQueenPawn from "./structures/isolated-queen-pawn.ts";
import kingsIndian from "./structures/kings-indian.ts";
import minorityAttack from "./structures/minority-attack.ts";
import pawnChains from "./structures/pawn-chains.ts";
import sicilian from "./structures/sicilian.ts";

const structures: AcademyModule = {
  id: "structures",
  title: {
    en: "Pawn structures",
    es: "Estructuras de peones",
  },
  summary: {
    en: "The plans of both sides in the structures your openings produce.",
    es: "Los planes de los dos bandos en las estructuras que nacen de tus aperturas.",
  },
  // Ordered by prerequisites.
  lessons: [
    isolatedQueenPawn,
    doubledPawns,
    backwardPawns,
    connectedPassedPawns,
    pawnChains,
    hangingPawns,
    carlsbad,
    minorityAttack,
    sicilian,
    french,
    caroKann,
    kingsIndian,
  ],
};
export default structures;
