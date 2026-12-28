import { test, expect } from "vitest";
import { contrasts, whitePlans, solvedWhite } from "../src/application/whiteCurriculum";
import { planCheck } from "../src/application/whiteCheck";
import { explainWhite, introduction, whiteStep } from "../src/application/whiteLesson";
import { studyUrl, londonMain } from "../src/application/whiteCourse";
import { whiteBook, courseSearch } from "../src/infrastructure/whiteBook";
import { atlas, byId } from "../src/infrastructure/eco";
import { exerciseKey } from "../src/domain/courses";
import { lesson } from "../src/domain/education";

test("Every literal opening family has a real reference line and a bilingual plan question", () => {
  const keys = new Set(atlas.map((l) => l.family));
  expect(new Set(Object.keys(whitePlans))).toEqual(keys);
  for (const [family, [id, es, en]] of Object.entries(whitePlans)) {
    const line = byId.get(id);
    expect(line?.family).toBe(family);
    expect(es).not.toEqual(en);
    for (const lang of ["es", "en"] as const) {
      const check = planCheck(id, lang);
      expect(check?.choices).toContain(check?.answer);
      expect(new Set(check?.choices).size).toBe(3);
      expect(check?.reason.length).toBeGreaterThan(12);
    }
  }
});
test("The directory reaches every original sequence and keeps distinct move orders", () => {
  const reached = whiteBook.families.flatMap((group) => {
    const { main, lines } = group;
    expect(whiteBook.family(main)).toBe(group);
    const { preferred, rest } = whiteBook.branches(main);
    const ids = [main, ...preferred, ...rest].filter((l) => whiteBook.family(l) === group).map((l) => l.id);
    expect(new Set(ids)).toEqual(new Set(lines.map((l) => l.id)));
    return ids;
  });
  expect(reached.sort()).toEqual(atlas.map((l) => l.id).sort());
  expect(courseSearch("Londres", "es").map((g) => studyUrl(g.main.id))).toContain("#openings/london");
  const london = byId.get(londonMain.id);
  if (!london) throw Error("Missing London");
  expect(whiteBook.family(london).main.id).toBe(londonMain.id);
  expect(courseSearch("Najdorf", "es")[0].key).toBe("Sicilian Defense");
  expect(courseSearch("1.e4 e5 2.Cf3 Cc6 3.Ac4", "es")[0].key).toBe("Italian Game");
  expect(courseSearch("Italiana", "es", "d4")).toEqual([]);
});
test("Contrasts are safe, unique and lead to a new White chapter with an explicit turn", () => {
  for (const [key, ids] of Object.entries(contrasts)) {
    const group = whiteBook.families.find((g) => g.key === key);
    if (!group) throw Error(key);
    const { preferred } = whiteBook.branches(group.main);
    for (const id of ids) {
      const target = preferred.find((l) => l.id === id);
      if (!target) throw Error(id);
      expect(target.family).toBe(key);
      expect(target.warnings.some(Boolean)).toBe(false);
      expect(introduction(group, target, "es", 1200).delta).toBeTruthy();
      expect(whiteStep(group, target, 0, "es", 1200).before).toBeTruthy();
    }
  }
  const gambit = whiteBook.families.find((g) => g.key === "Queen's Gambit");
  if (!gambit) throw Error("Missing gambit");
  expect(whiteBook.branches(gambit.main).preferred.map((l) => l.family)).toContain("Queen's Gambit Accepted");
});
test("Only actual independent decisions advance the matching line", () => {
  const group = courseSearch("Italian Game", "en")[0];
  const q = lesson(group.main, "w", "recall")[0];
  const hit = { key: exerciseKey(q), at: 1234, assisted: false, correct: true, due: true, xp: 5 };
  const score = solvedWhite({ history: [hit, hit, { ...hit, assisted: true }], memory: {} });
  expect(score(group.main)).toEqual({ count: 1, total: 6 });
  expect(score(whiteBook.branches(group.main).preferred[0]).count).toBe(0);
  const risky = byId.get("1c98dd354bfeb24b");
  if (!risky) throw Error("Missing Dresden");
  expect(explainWhite(risky, 6, "es", 1200).why).toContain("Cxe5");
  expect(explainWhite(risky, 6, "en", 1200).why).toContain("Nxe5");
  expect(whiteStep(whiteBook.family(risky), risky, 6, "es", 1200).after).toBeUndefined();
});
