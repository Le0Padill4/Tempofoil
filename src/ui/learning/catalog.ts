import { copy, puzzles, type Exercise, type Lang } from "../../domain/courses";
import { extras } from "../../domain/extras";
import { modes } from "../../domain/workshop-lessons";
import { countLessons, type BoardMode, workshopVersion } from "../../domain/workshop";
import type { LearningOutput } from "../../application/integrations/learning-engine";

export type Listing = LearningOutput["listLessons"]["lessons"][number];
export const categories = {
  fundamentals: copy("Fundamentals", "Fundamentos"),
  tactics: copy("Tactics", "Táctica"),
  endgame: copy("Endgames", "Finales"),
  position: copy("Positional play", "Juego posicional"),
  pawns: copy("Pawn structures", "Estructuras de peones"),
  sacrifice: copy("Sacrifices", "Sacrificios"),
  calculation: copy("Calculation", "Cálculo"),
  visualization: copy("Visualization", "Visualización"),
  defense: copy("Defense", "Defensa"),
  middlegame: copy("Middlegame", "Medio juego"),
};
export type Entry = Omit<Listing, "difficulty" | "objective"> & {
  difficulty?: number;
  objective?: string;
  count?: number;
  mode?: BoardMode;
  items?: Exercise[];
};
const collections: Partial<Record<Listing["category"], BoardMode[]>> = {
  fundamentals: ["opening", "purpose", "recognize"],
  tactics: ["threat", "tactics", "mistake", "surprise"],
  position: ["plan", "piece", "beyond"],
  pawns: ["structure", "break"],
  calculation: ["candidates"],
  visualization: ["transpose"],
};
export function localCatalog(lang: Lang): Entry[] {
  const local: Entry[] = [];
  for (const [category, members] of Object.entries(collections)) {
    for (const mode of members) {
      local.push({
        id: "local-" + mode,
        version: String(workshopVersion),
        category: category as Listing["category"],
        title: modes[mode][lang],
        concepts: [mode],
        mode,
        count: countLessons(mode),
      });
    }
  }
  const items = [...puzzles, ...extras].filter((q) => q.kind === "ending");
  if (items.length)
    local.push({
      id: "local-ending",
      version: "1",
      title: copy("Fundamental endings", "Finales básicos")[lang],
      category: "endgame",
      concepts: ["endgame"],
      count: items.length,
      items,
    });
  return local;
}
export const link = (id: string) => "academy/" + encodeURIComponent(id);
export function decode(slug: string) {
  try {
    return decodeURIComponent(slug);
  } catch {
    return "";
  }
}
