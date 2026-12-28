import { familyOf, sortCourses, syllabus } from "../application/whiteCurriculum";
import { blackPlans } from "../application/blackCurriculum";
import type { Color, Lang } from "../domain/courses";
import { atlas, examples, searchCatalog, matchesLine } from "./eco";

export const whiteBook = syllabus(atlas);
export const blackBook = syllabus([...atlas.filter((l) => l.moves.length > 1), ...examples], blackPlans);
export const bookFor = (color: Color) => (color === "b" ? blackBook : whiteBook);
function ordered(color: Color) {
  const { families } = bookFor(color);
  return { es: sortCourses(families, "es", color), en: sortCourses(families, "en", color) };
}
const order = { w: ordered("w"), b: ordered("b") };
export function courseSearch(query: string, lang: Lang, first = "", color: Color = "w") {
  const found = query.trim() ? new Set(searchCatalog(query).map(familyOf)) : undefined;
  if (found && color === "b") {
    for (const line of examples) if (matchesLine(line, query)) found.add(familyOf(line));
  }
  const results = order[color][lang].filter(
    (course) =>
      (!found || found.has(course.key)) &&
      (!first ||
        course.main.moves[0] === first ||
        (first === "other" && !firstMoves.includes(course.main.moves[0]))),
  );
  if (!found) return results;
  // Prefer a family name over an identically named subvariation elsewhere.
  const fold = (s: string) => s.toLowerCase().normalize("NFD").replace(/\p{M}/gu, "").trim();
  const term = fold(query);
  const priority = (g: (typeof results)[number]) => {
    const names = [fold(g.en), fold(g.es)];
    if (names.includes(term)) return 2;
    return Number(names.some((name) => name.includes(term)));
  };
  return results.sort((a, b) => priority(b) - priority(a));
}
export const firstMoves = ["e4", "d4", "c4", "Nf3"];
