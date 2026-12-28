import type { Lang } from "./courses";
import type { AtlasLine } from "./eco";
import { overview } from "./education";
import { plans } from "./middlegame";
import { notationText } from "./notation";
import type { CoursePlan } from "./whitePlan";
import { dossierVersion, translated } from "./dossier";
import { series } from "./dossier-editorial";
import { annotate } from "./dossier-annotation";

type Curriculum = {
  white: Record<string, CoursePlan>;
  black: Record<string, CoursePlan>;
  family: (line: AtlasLine) => string;
  through: (fen: string) => AtlasLine[];
};
export function familyIndex(atlas: AtlasLine[], courses: Curriculum) {
  const groups = new Map<string, AtlasLine[]>();
  for (const line of atlas) {
    const items = groups.get(line.family) ?? [];
    items.push(line);
    groups.set(line.family, items);
  }
  const codes = new Map([...groups].map(([k, ls]) => [k, [...new Set(ls.map((l) => l.eco))].sort()]));
  const title = (l: AtlasLine, lang: Lang) => (lang === "es" ? l.nameEs : l.name);
  function dossierFor(line: AtlasLine, lang: Lang, elo: number) {
    const key = courses.family(line);
    const strategy = (color: "white" | "black") => {
      const registry = courses[color];
      const plan = registry[key] ?? registry[line.family];
      if (!plan) throw Error("Missing course plan " + key);
      return { id: plan[0], goal: notationText(plan[lang === "es" ? 1 : 2], lang) };
    };
    const white = strategy("white"),
      black = strategy("black");
    const family = groups.get(line.family) ?? [line];
    const related = courses.through(line.fen).filter((l) => l.id !== line.id);
    const transpositions = related.filter((l) => {
      const at = l.keys.indexOf(line.keys.at(-1) ?? "");
      return at >= 0 && l.moves.slice(0, at).join(" ") !== line.moves.join(" ");
    });
    const fork = line.alternatives.findLastIndex(Boolean);
    const origins = courses.through(line.fens[Math.max(0, fork)]);
    const relatives = new Map<string, AtlasLine>();
    for (const l of [...related, ...origins]) {
      if (l.family !== line.family && l.moves[0] === line.moves[0] && !relatives.has(l.family))
        relatives.set(l.family, l);
      if (relatives.size === 4) break;
    }
    const branches = family
      .filter((l) => l.id !== line.id)
      .sort(
        (l, r) =>
          Number(l.warnings.some(Boolean)) - Number(r.warnings.some(Boolean)) ||
          Math.abs(l.moves.length - line.moves.length) - Math.abs(r.moves.length - line.moves.length),
      );
    const branchNames = new Set<string>();
    const variations = branches
      .filter((l) => {
        const i = l.moves.findIndex((m, j) => m !== line.moves[j]);
        const san = i < 0 ? "" : i + "." + l.moves[i];
        if (branchNames.has(san)) return false;
        branchNames.add(san);
        return true;
      })
      .slice(0, 4);
    const core = series.find((study) => study.family === key);
    const view = overview(line, lang, elo);
    const transition = core ? translated(core.transition, lang) : (plans(line.fen, lang)[0] ?? view.threats);
    return {
      version: dossierVersion,
      id: line.id,
      source: line.source,
      title: title(line, lang),
      family: lang === "es" ? line.familyEs : line.family,
      eco: line.eco,
      codes: codes.get(line.family) ?? [line.eco],
      count: family.length,
      white,
      black,
      view,
      transition: notationText(transition, lang),
      priority: !!core,
      variations,
      related: [...relatives.values()],
      transpositions,
      difficulty: line.difficulty,
      defining: annotate(line, line.moves.length - 1, lang, elo),
    };
  }
  return { groups, dossierFor };
}
