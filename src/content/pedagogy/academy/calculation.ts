import { text as t } from "../../../domain/pedagogy/contracts.ts";
import type { AcademyModule } from "../../../domain/pedagogy/curriculum.ts";
import { forcingLessons } from "./calculation/forcing.ts";
import { treeLessons } from "./calculation/trees.ts";

const calculation: AcademyModule = {
  id: "calculation",
  title: t("Calculation", "Cálculo"),
  summary: t(
    "One procedure for every position: choose candidates, follow the forcing moves, look for the defence and judge the end.",
    "Un mismo procedimiento para cada posición: elegir candidatas, seguir las jugadas forzadas, buscar la defensa y valorar el final.",
  ),
  lessons: [...forcingLessons, ...treeLessons],
};
export default calculation;
