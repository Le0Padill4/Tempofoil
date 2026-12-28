import { blackChecksA } from "../domain/blackChecksA";
import { blackChecksB } from "../domain/blackChecksB";
import { centralLine } from "../domain/zaragoza";
import type { PlanCheck } from "../domain/whitePlan";
import { whiteChecksA } from "../domain/whiteChecksA";
import { whiteChecksB } from "../domain/whiteChecksB";
import type { Color, Lang } from "../domain/courses";
import type { Coaching } from "../domain/coach";

const checks = { ...whiteChecksA, ...whiteChecksB };

const defenseChecks: Record<string, PlanCheck> = {
  ...blackChecksA,
  ...blackChecksB,
  [centralLine]: [
    [
      "¿Qué peón blanco atacas desde c5?",
      "d4",
      "c3",
      "e4",
      "El peón de c5 ataca d4 en diagonal. El peón blanco de c3 defiende esa misma casilla.",
    ],
    [
      "Which white pawn do you attack from c5?",
      "d4",
      "c3",
      "e4",
      "The pawn on c5 attacks d4 diagonally. White’s c3 pawn defends that same square.",
    ],
  ],
};
export function planCheck(id: string, lang: Lang, color: Color = "w"): Coaching["check"] {
  const row = (color === "b" ? defenseChecks : checks)[id]?.[lang === "es" ? 0 : 1];
  if (!row) return;
  const [prompt, answer, alternative, other, reason] = row;
  const choices = [alternative, other];
  // Keep positions stable on retry, reload and language changes.
  choices.splice(Number.parseInt(id.slice(-4), 16) % 3, 0, answer);
  return { prompt, answer, choices, reason };
}
