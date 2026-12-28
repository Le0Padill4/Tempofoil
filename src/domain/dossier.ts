import type { Lang } from "./courses";

export const dossierVersion = "1.4.0";
export const teachingBands = [
  { label: "<800", min: 0, depth: 1, candidates: 1, marks: 3, hint: "square" },
  { label: "800–999", min: 800, depth: 2, candidates: 1, marks: 3, hint: "piece" },
  { label: "1000–1199", min: 1000, depth: 3, candidates: 2, marks: 2, hint: "target" },
  { label: "1200–1399", min: 1200, depth: 4, candidates: 2, marks: 2, hint: "reply" },
  { label: "1400–1599", min: 1400, depth: 5, candidates: 3, marks: 2, hint: "trade" },
  { label: "1600–1799", min: 1600, depth: 6, candidates: 3, marks: 1, hint: "structure" },
  { label: "1800–1999", min: 1800, depth: 7, candidates: 4, marks: 1, hint: "comparison" },
  { label: "2000+", min: 2000, depth: 8, candidates: 4, marks: 0, hint: "calculation" },
] as const;
export function coachingBand(elo: number) {
  return teachingBands.findLast((b) => elo >= b.min) ?? teachingBands[0];
}

export type DossierCopy = readonly [es: string, en: string];
export function translated(text: DossierCopy, lang: Lang) {
  return text[lang === "es" ? 0 : 1];
}
export type EditorialSeries = {
  edition?: "1.4";
  family: string;
  // The line must end at an actual Lichess node, even if some later
  // moves continue under a different family name.
  prefix: string;
  moves: readonly (readonly [san: string, ...note: DossierCopy])[];
  transition: DossierCopy;
};
