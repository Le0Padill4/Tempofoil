import { text as t } from "../../../domain/pedagogy/contracts.ts";
import type { AcademyModule } from "../../../domain/pedagogy/curriculum.ts";
import { boardLessons } from "./fundamentals/board.ts";
import { firstStepLessons } from "./fundamentals/first-steps.ts";
import { ruleLessons } from "./fundamentals/rules.ts";

const fundamentals: AcademyModule = {
  id: "fundamentals",
  title: t("Chess fundamentals", "Fundamentos del ajedrez"),
  summary: t(
    "The board, the moves, the special rules, the value of the pieces and the first mates.",
    "El tablero, los movimientos, las reglas especiales, el valor de las piezas y los primeros mates.",
  ),
  lessons: [...boardLessons, ...ruleLessons, ...firstStepLessons],
};
export default fundamentals;
