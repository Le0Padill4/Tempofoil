import { expect, test } from "vitest";
import { blackContrasts, courseProgress, familyOf, historical } from "../src/application/whiteCurriculum";
import { introduction, courseStep } from "../src/application/whiteLesson";
import { planCheck } from "../src/application/whiteCheck";
import { studyUrl } from "../src/application/whiteCourse";
import { blackBook, courseSearch, whiteBook } from "../src/infrastructure/whiteBook";
import { atlas, byId, examples, lessonLine, searchCatalog } from "../src/infrastructure/eco";
import { lesson } from "../src/domain/education";
import { exerciseKey } from "../src/domain/courses";

test("Each opening family has a plan and a playable Black line. All exact source orders are reachable", () => {
  const families = blackBook.families;
  expect(new Set(families.map((g) => g.key))).toEqual(new Set(atlas.map(familyOf)));
  const available = families.flatMap((g) => {
    const { main } = g;
    expect(main.moves[1]).toBeTruthy();
    for (const lang of ["es", "en"] as const) {
      expect(introduction(g, main, lang, 1200, "b").plan.length).toBeGreaterThan(22);
      const check = planCheck(main.id, lang, "b");
      expect(new Set(check?.choices).size).toBe(3);
      expect(check?.choices).toContain(check?.answer);
    }
    const { preferred, rest } = blackBook.branches(main);
    return [main, ...preferred, ...rest].filter((l) => blackBook.family(l) === g).map((l) => l.id);
  });
  const ids = new Set(available);
  expect(ids.size).toBe(available.length);
  expect(ids).toEqual(new Set([...atlas.filter((l) => l.moves[1]), ...examples].map((l) => l.id)));
  for (const line of atlas.filter((l) => l.moves.length === 1))
    expect(blackBook.family(line).main.moves[0]).toBe(line.moves[0]);
});

test("A new White option is paired with an actual decision by Black", () => {
  for (const [key, ids] of Object.entries(blackContrasts)) {
    const g = blackBook.families.find((group) => group.key === key);
    if (!g) throw Error(key);
    const options = blackBook.branches(g.main).preferred;
    for (const id of ids) {
      const next = options.find((l) => l.id === id);
      if (!next) throw Error(key + ":" + id);
      expect(historical(next, "b")).toBe(false);
      const fork = next.moves.findIndex((san, i) => san !== g.main.moves[i]);
      expect(fork).toBeGreaterThan(0);
      const decision = fork + (fork % 2 === 0 ? 1 : 0);
      const turn = lesson(next, "b", "recall").find((q) => q.ply === decision);
      expect(turn?.solutions).toEqual([next.moves[decision]]);
      expect(lessonLine(id)).toBe(next);
      expect(studyUrl(id, "b")).toBe("#openings/black/" + id);
      expect(introduction(g, next, "es", 1200, "b").delta).toBeTruthy();
    }
  }
});

test("Starting as Black keeps London, its quiz and its memory separate from White", () => {
  const l = byId.get("c10facbb8c987e48");
  if (!l) throw Error("Missing London");
  expect(blackBook.family(l).main).toBe(l);
  expect(whiteBook.family(l).main).toBe(l);
  expect(studyUrl(l.id, "b")).not.toBe(studyUrl(l.id));
  const q = lesson(l, "b", "recall")[0];
  const hit = { key: exerciseKey(q), correct: true, assisted: false, at: 1000, due: true, xp: 5 };
  const study = {
    memory: {},
    history: [hit, hit, { ...hit, key: exerciseKey(lesson(l, "b", "recall")[1]), assisted: true }],
  };
  expect(courseProgress(study, "b")(l)).toEqual({ count: 1, total: 5 });
  expect(courseProgress(study, "w")(l)).toEqual({ count: 0, total: 6 });
  expect(courseStep(blackBook.family(l), l, 9, "es", 1200, "b").finalReply?.san).toBe("c3");
  expect(planCheck(l.id, "es", "b")?.prompt).not.toEqual(planCheck(l.id, "es")?.prompt);
});

test("The separately labelled Zaragoza examples accept either notation and preserve both orders", () => {
  const [first, other] = examples;
  expect(first.moves).not.toEqual(other.moves);
  expect(first.keys.at(-1)).toBe(other.keys.at(-1));
  expect(first.source).toBe("Tempofoil");
  for (const query of ["1.c3 Cf6", "1.c3 Nf6", "c2c3 g8f6"]) {
    expect(searchCatalog(query).some((l) => l.id === first.id)).toBe(false);
    expect(courseSearch(query, "es", "", "b").map((g) => g.key)).toContain("Saragossa Opening");
  }
});
