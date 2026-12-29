import { expect, test } from "vitest";
import { readFileSync } from "node:fs";
import { catalogIndex, openingGames } from "../src/application/explorer";
import { lineActivity, lineMetrics, personalLines, variationPool } from "../src/application/opening-library";
import { atlas, examples } from "../src/infrastructure/eco";
import { lessonSizes, library } from "../src/infrastructure/library";
import { demos } from "../src/infrastructure/demo";
import { copy, type Exercise } from "../src/domain/courses";
import { review, type Study } from "../src/domain/learning";
import { initial } from "../src/application/profile";

const white = library.w;
const main = "f21db3f039822f3d";
const at = Date.UTC(2026, 1, 1);

test("the ten promoted lessons in both colors are distinct and point to real practice routes", () => {
  for (const side of ["w", "b"] as const) {
    const courses = library[side];
    expect([...courses.order].slice(0, 10).map((id) => courses.title(id, "es"))).toEqual([
      "Apertura italiana",
      "Defensa de los dos caballos",
      "Gambito Evans",
      "Defensa berlinesa",
      "Apertura española",
      "Defensa siciliana",
      "Sistema Londres",
      "Defensa Caro-Kann",
      "Defensa francesa",
      "Gambito de dama",
    ]);
    expect([...courses.order].every((id) => !!courses.lines.get(id) && !!lessonSizes[id])).toBe(true);
    expect(atlas.every((line) => courses.lines.get(line.id)?.line === line)).toBe(true);
    const queen = courses.lines.get("dbec116e06c49c1a");
    if (!queen) throw Error("Queen’s Gambit missing");
    const branches = variationPool(queen.family, queen.line, atlas);
    expect(branches.some((l) => l.family === "Queen's Gambit Accepted")).toBe(true);
    expect(branches.some((l) => l.family === "Queen's Gambit Declined")).toBe(true);
    expect(branches.every((l) => l.moves.slice(0, 3).join(" ") === "d4 d5 c4")).toBe(true);
    const evans = courses.lines.get("e87a31e81dd63667");
    if (!evans) throw Error("Evans missing");
    expect(variationPool(evans.family, evans.line, atlas).every((l) => l.moves[6] === "b4")).toBe(true);
  }
});
test("the library uses actual deep lesson depth for every row plus the three examples", () => {
  const tails = JSON.parse(readFileSync("src/infrastructure/study-paths.json", "utf8")) as Record<
    string,
    string
  >;
  const all = [...atlas, ...examples];
  expect(Object.keys(lessonSizes)).toHaveLength(all.length);
  expect(
    all
      .filter((l) => {
        const size = lessonSizes[l.id];
        return (
          !size ||
          size[0] !== l.moves.length + (tails[l.id] ? tails[l.id].split(" ").length : 0) ||
          !size[1] ||
          !size[2]
        );
      })
      .map((l) => l.id),
  ).toEqual([]);
  const size = lessonSizes[main];
  expect(lineMetrics(size, "w", 12).minutes).toBe(Math.ceil((size[1] * 12) / 60));
});
test("completion and review reflect FSRS, never autocomplete a line by watching it", () => {
  const item = white.lines.get(main);
  if (!item) throw Error("Italian missing");
  const p = initial("es");
  const label = copy("Recall", "Recordar");
  const q: Exercise = {
    kind: "opening",
    fen: item.line.fens[0],
    line: "deep-" + main,
    ply: 0,
    solutions: ["e4"],
    objective: "exact",
    title: label,
    detail: label,
    hint: label,
  };
  const empty: Study = { memory: {}, history: [] };
  p.study = review(empty, q, true, true, at);
  expect(lineActivity(p, "w", at).get(main)?.solved.size).toBe(0);
  p.study = review(p.study, { ...q, applied: true, objective: "decision" }, true, false, at + 1000);
  expect(lineActivity(p, "w", at + 1000).get(main)?.solved.size).toBe(0);
  p.study = review(p.study, q, true, false, at + 2000);
  p.study = review(p.study, q, true, false, at + 3000);
  expect(lineActivity(p, "b", at + 5000).size).toBe(0);
  const state = lineActivity(p, "w", at + 86400000).get(main);
  expect(state?.due).toBe(true);
  expect(state?.solved.size).toBe(1);
  expect(lineMetrics(lessonSizes[main], "w", 20, state).complete).toBe(false);
  expect(lineMetrics([2, 1, 1], "w", 20, state).complete).toBe(true);
});
test("personal suggestions use one deepest line per real game, separating White and Black", () => {
  const game = { ...demos()[2], provider: "pgn" as const };
  const index = catalogIndex(atlas);
  const data = openingGames(index, [game, game, { ...game, id: "sample", provider: "demo" }], undefined);
  const personal = personalLines(white, data.rows, "w");
  expect(personal.size).toBe(1);
  const [id, count] = [...personal][0];
  expect(count).toBe(1);
  expect(white.lines.get(id)?.line.moves.length).toBe(
    Math.max(...[...data.rows.keys()].map((k) => index.byId.get(k)?.moves.length ?? 0)),
  );
  expect(personalLines(library.b, data.rows, "b").size).toBe(0);
  const samples = openingGames(index, demos(), undefined);
  expect(personalLines(white, samples.rows, "w").size).toBe(0);
});
