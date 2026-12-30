import type { AcademyModule } from "../../../domain/pedagogy/curriculum.ts";
import { queenMate, rookMate } from "./endgames/mates.ts";
import { keySquares, kingPawn, opposition } from "./endgames/pawns.ts";
import { kingActivity, passedPawns, pawnRaces, ruleOfSquare } from "./endgames/races.ts";
import { lucena, philidor, rookPrinciples } from "./endgames/rooks.ts";
import { conversion, drawing, minorPieces } from "./endgames/technique.ts";

export const endgames: AcademyModule = {
  id: "endgames",
  title: { en: "Endgames", es: "Finales" },
  summary: {
    en: "From basic mates to rook endings: what wins, what draws and why.",
    es: "De los mates básicos a los finales de torres: qué gana, qué es tablas y por qué.",
  },
  lessons: [
    queenMate,
    rookMate,
    kingPawn,
    opposition,
    keySquares,
    ruleOfSquare,
    pawnRaces,
    passedPawns,
    kingActivity,
    rookPrinciples,
    lucena,
    philidor,
    minorPieces,
    drawing,
    conversion,
  ],
};
export default endgames;
