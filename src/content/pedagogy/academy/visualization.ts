import { text as t } from "../../../domain/pedagogy/contracts.ts";
import type { AcademyModule } from "../../../domain/pedagogy/curriculum.ts";
import { boardVisionLessons } from "./visualization/board-vision.ts";
import { mentalBoardLessons } from "./visualization/mental-board.ts";

const visualization: AcademyModule = {
  id: "visualization",
  title: t("Visualization", "Visualización"),
  summary: t(
    "See colours, attacks and routes at a glance, then keep the board in your head while the pieces move.",
    "Ver colores, ataques y rutas de un vistazo, y después mantener el tablero en la mente mientras las piezas se mueven.",
  ),
  lessons: [...boardVisionLessons, ...mentalBoardLessons],
};
export default visualization;
