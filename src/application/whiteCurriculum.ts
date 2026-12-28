import type { AtlasLine } from "../domain/eco";
import type { CoursePlan } from "../domain/whitePlan";
import { type Color, type Lang, exerciseKey, legacyExerciseKey } from "../domain/courses";
import type { Study } from "../domain/learning";
import { londonLines } from "../domain/london";
import { whitePlansA } from "../domain/whitePlansA";
import { whitePlansB } from "../domain/whitePlansB";
import { firstChange, isLondonSystem, londonChapter, londonMain, numbered } from "./whiteCourse";
import { nextVariations } from "./whiteVariations";

export const whitePlans = { ...whitePlansA, ...whitePlansB };
export type CourseFamily = {
  key: string;
  es: string;
  en: string;
  main: AtlasLine;
  lines: AtlasLine[];
};
export const familyOf = (line: AtlasLine) => (isLondonSystem(line) ? "London System" : line.family);
export const historical = (line: AtlasLine, color: Color = "w") =>
  line.warnings.some((w, i) => !!w && i % 2 === (color === "w" ? 0 : 1));

const priority = [
  "Italian Game",
  "London System",
  "Queen's Gambit",
  "Ruy Lopez",
  "English Opening",
  "Sicilian Defense",
  "Scotch Game",
  "Réti Opening",
  "Caro-Kann Defense",
  "French Defense",
  "Vienna Game",
  "King's Indian Attack",
  "Catalan Opening",
  "King's Gambit",
  "Slav Defense",
  "King's Indian Defense",
  "Four Knights Game",
  "Bishop's Opening",
  "Scandinavian Defense",
];
const linked: Record<string, string[]> = {
  "Queen's Gambit": [
    "Queen's Gambit Declined",
    "Queen's Gambit Accepted",
    "Slav Defense",
    "Semi-Slav Defense",
  ],
  "King's Gambit": ["King's Gambit Accepted", "King's Gambit Declined"],
  "Danish Gambit": ["Danish Gambit Accepted", "Danish Gambit Declined"],
  "Blackmar-Diemer Gambit": ["Blackmar-Diemer Gambit Accepted", "Blackmar-Diemer Gambit Declined"],
  "Benko Gambit": ["Benko Gambit Accepted", "Benko Gambit Declined"],
  "Englund Gambit": ["Englund Gambit Declined"],
  "Latvian Gambit": ["Latvian Gambit Accepted"],
  "Queen's Pawn Game": ["London System", "Queen's Gambit", "Colle System"],
  "King's Pawn Game": ["Italian Game", "Ruy Lopez", "Scotch Game"],
  "Zukertort Opening": ["Réti Opening", "King's Indian Attack"],
  "Indian Defense": ["King's Indian Defense", "Nimzo-Indian Defense", "Grünfeld Defense"],
};

// An earlier decision can teach more than the nearest sub-line. For
// example, compare d3, the Two Knights and the Evans before deepening c3.
export const contrasts: Record<string, string[]> = {
  "Italian Game": ["fe987baab5534a84", "2f547c651cd395cb", "a240634d7313d69a"],
  "Ruy Lopez": ["775801fc129e8196", "2fadaebc54f3ad62", "193fe746be69138e", "d14723b304db759c"],
  "English Opening": ["4d7a0dfd7b3da746", "e447f826c0f4f943", "c6e81d7cf16f1ac4"],
  "Sicilian Defense": ["7dbad02c6f7ee735", "0662b48c06a5b561", "25e894f8c4a85219", "1c2ac625d0808ec0"],
  "Scotch Game": ["a691fb99c50f9c46", "cf4f4111d0c364de", "095824179a1c2128"],
  "Caro-Kann Defense": ["7e7241f125ffa9fd", "d39699846d4e6e78", "58a0e6a8f2aeb5e3", "f38620edbf4a874c"],
  "French Defense": ["b2e7fee12be09898", "3886a0e15ec7f3c9", "39c83fdf01952f0f", "d58ec4276b1fe473"],
  "Vienna Game": ["14559d668f360d09"],
  "Catalan Opening": ["af5ed77755a6926a", "419b6b93ddb1028e"],
  "Slav Defense": ["df1ff3766152a298", "0ae87b30021de020", "87577a7f166643a0"],
  "King's Indian Defense": ["f73108b779f5839c", "a8551e5b8d87ebd6", "af8c5237210feed7"],
  "Four Knights Game": ["6475f6abf1505a2a", "daf7a371596ee2b0"],
  "Scandinavian Defense": ["78c7709ccfce85e8", "ea7bf29e80603b22"],
  "Nimzo-Indian Defense": ["3ba86cbe711abac7"],
  "Queen's Gambit Declined": ["557a9bfbf4a89aa4", "fb66e18b61791542", "a6d4d06f253b50c6"],
};

// Give priority to distinct plans White can choose, each with a real Black
// decision after the fork. E.g. Advance, Exchange and Panov before the
// smaller branches of the Classical Caro-Kann.
export const blackContrasts: Record<string, string[]> = {
  "Caro-Kann Defense": ["ac9840d44218a044", "991a57c0bb5885a4", "a055c0dc954de896"],
  "Sicilian Defense": ["4b3c04ee149b192a", "0324989548b31948", "d66b67ad245ab82c"],
  "French Defense": ["4762faf47edfa250", "c75e1bae8636a732", "2ffbb25c94f55505"],
  "London System": ["52a2fe4761b1294d", "8e9ba771b779dbe1", "1cb66470caf1ca8b"],
  "Italian Game": ["d633ebba9ccaf12e", "bc207d0e919df369", "8a5a0083a04e7980"],
  "Ruy Lopez": ["9386afd62f2145d6"],
};
const defenses = [
  "Caro-Kann Defense",
  "Sicilian Defense",
  "French Defense",
  "Queen's Gambit Declined",
  "King's Indian Defense",
  "Slav Defense",
  "Scandinavian Defense",
  "Italian Game",
  "Ruy Lopez",
  "London System",
  "Nimzo-Indian Defense",
  "Pirc Defense",
  "Petrov's Defense",
  "Dutch Defense",
  "English Opening",
  "Réti Opening",
];
function rank(family: CourseFamily, color: Color) {
  const order = color === "b" ? defenses : priority;
  const i = order.indexOf(family.key);
  return i < 0 ? order.length : i;
}
export function sortCourses(families: CourseFamily[], lang: Lang, color: Color = "w") {
  const compare = new Intl.Collator(lang, { sensitivity: "base" }).compare;
  return [...families].sort((a, b) => rank(a, color) - rank(b, color) || compare(a[lang], b[lang]));
}

export function syllabus(lines: readonly AtlasLine[], blackPlans?: Record<string, CoursePlan>) {
  const color = blackPlans ? "b" : "w";
  const byId = new Map(lines.map((l) => [l.id, l]));
  const groups = new Map<string, CourseFamily>();
  for (const line of lines) {
    const key = familyOf(line);
    let group = groups.get(key);
    if (!group) {
      // London has source labels in three different opening trees. Its
      // classical chapter is catalogued as a Queen's Pawn Game.
      const id = blackPlans
        ? blackPlans[key]?.[0]
        : key === "London System"
          ? londonMain.id
          : whitePlans[key]?.[0];
      const main = byId.get(id);
      if (!main || familyOf(main) !== key) throw new Error("Missing course for " + color + ": " + key);
      group = {
        key,
        main,
        lines: [],
        en: key,
        es: key === "London System" ? "Sistema Londres" : main.familyEs,
      };
      groups.set(key, group);
    }
    group.lines.push(line);
  }
  const families = Array.from(groups.values());
  function family(line: AtlasLine) {
    const course = groups.get(familyOf(line));
    if (!course) throw new Error("Line outside course library");
    return course;
  }
  function branches(line: AtlasLine) {
    const group = family(line);
    const preferred: AtlasLine[] = [];
    const visited = new Set([line.id]);
    const add = (other?: AtlasLine) => {
      if (other && !visited.has(other.id)) {
        visited.add(other.id);
        preferred.push(other);
      }
    };
    if (!blackPlans && isLondonSystem(line)) {
      const at = londonLines.findIndex((l) => l.id === line.id);
      for (const c of [...londonLines.slice(at + 1), ...londonLines.slice(0, Math.max(0, at))])
        add(byId.get(c.id));
    } else {
      if (line !== group.main) add(group.main);
      // Against White, prefer a changed white choice with a real Black reply.
      const options = nextVariations(line, group.lines, blackPlans ? 1 : 0, 4);
      const focus = blackPlans ? blackContrasts[group.key] : undefined;
      if (blackPlans && !focus) for (const v of options.slice(0, 3)) add(v);
      for (const id of focus ?? contrasts[group.key] ?? []) {
        const v = byId.get(id);
        if (v && !v.warnings.some(Boolean) && preferred.length < 4) {
          if (blackPlans) {
            const fork = v.moves.findIndex((move, i) => line.moves[i] !== move);
            if (fork < 0 || !v.moves[fork + (fork % 2 === 0 ? 1 : 0)]) continue;
          }
          add(v);
        }
      }
      for (const name of linked[group.key] ?? []) add(groups.get(name)?.main);
      for (const option of options) {
        if (preferred.length >= 4) break;
        add(option);
      }
    }
    // Do not hide short source rows, distinct orders, or tactical cautions.
    // Present them separately from the suggested next decisions.
    const rest = group.lines
      .filter((v) => !visited.has(v.id))
      .sort(
        (a, b) =>
          Number(historical(a, color)) - Number(historical(b, color)) ||
          a.moves.length - b.moves.length ||
          a.id.localeCompare(b.id),
      );
    // Families whose only continuations are short, historical or have
    // another move order still get visible routes, explicitly labelled.
    if (blackPlans && rest.length + preferred.length <= 4) preferred.push(...rest.splice(0));
    else if (!preferred.length && rest.length) preferred.push(...rest.splice(0, 3));
    return { preferred, rest };
  }
  function related(line: AtlasLine) {
    // A shared first move can lead to a different opening. Keep those
    // suggestions outside the variation list and show what they share.
    return families
      .flatMap((other) => {
        if (other === family(line) || other.main.warnings.some(Boolean)) return [];
        let common = 0;
        while (common < line.moves.length && line.moves[common] === other.main.moves[common]) common++;
        return common ? [{ other, common }] : [];
      })
      .sort((a, b) => b.common - a.common || rank(a.other, color) - rank(b.other, color))
      .slice(0, 2);
  }
  return { families, family, branches, related };
}

export function lineName(line: AtlasLine, lang: Lang) {
  return londonChapter(line.id)?.title[lang] ?? (lang === "es" ? line.nameEs : line.name);
}
export function moveDifference(line: AtlasLine, ref: AtlasLine, lang: Lang) {
  const change = firstChange(line.moves, ref.moves, lang);
  if (change) return change;
  const end = line.moves.length - 1;
  return (lang === "es" ? "Hasta " : "Up to ") + numbered(line.moves[end], end, lang);
}

export function solvedWhite(study: Study) {
  return courseProgress(study, "w");
}
export function courseProgress(study: Study, color: Color) {
  const offset = color === "b" ? 1 : 0;
  const solved = new Set(study.history.filter((h) => h.correct && !h.assisted).map((h) => h.key));
  return (line: AtlasLine) => {
    let count = 0;
    for (let i = offset; i < line.moves.length; i += 2) {
      const objective = {
        kind: "opening" as const,
        line: "eco-" + line.id,
        ply: i,
        objective: "exact" as const,
        fen: line.fens[i],
        solutions: [line.warnings[i]?.[0] ?? line.moves[i]],
      };
      // Old ECO records without decision details still name this exact source ply.
      if (solved.has(exerciseKey(objective)) || solved.has(legacyExerciseKey(objective))) count++;
    }
    return { count, total: Math.ceil((line.moves.length - offset) / 2) };
  };
}
