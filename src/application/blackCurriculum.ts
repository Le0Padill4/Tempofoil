import { blackPlansA } from "../domain/blackPlansA";
import { blackPlansB } from "../domain/blackPlansB";
import type { CoursePlan } from "../domain/whitePlan";
import { centralLine } from "../domain/zaragoza";

export const blackPlans: Record<string, CoursePlan> = {
  ...blackPlansA,
  ...blackPlansB,
  "Saragossa Opening": [
    centralLine,
    "El peón de c3 anuncia d4, pero ocupa la salida natural del caballo blanco. Desarrolla tu caballo a f6 para controlar e4 y disputa d4 con el peón de c5.",
    "White prepares d4 but blocks the knight’s usual square on c3. Develop your knight to f6 to control e4, then challenge d4 with your c-pawn.",
  ],
};
