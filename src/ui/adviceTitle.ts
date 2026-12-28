import type { Advice } from "../application/personalCoach";
import type { Lang } from "../domain/courses";
import { notation } from "../domain/notation";
import { tr } from "./Practice";
export function adviceTitle(pick: Advice, lang: Lang, san: Lang = "en") {
  const t = tr(lang);
  const names = {
    mate: t("Find the mate in one", "Encuentra el mate en una"),
    check: t("Look for a stronger check", "Busca un jaque más fuerte"),
    capture: t("Compare captures", "Compara las capturas"),
    promotion: t("Choose a promotion", "Elige la promoción"),
    improve: t("Revisit a missed decision", "Revisa una decisión difícil"),
    review: t("Recall without a hint", "Recuerda sin pistas"),
    opening: pick.label?.[lang],
    response: t("Respond to ", "Responde a ") + notation(pick.move ?? "", san),
  };
  return names[pick.kind];
}
