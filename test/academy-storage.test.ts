import { test, expect } from "vitest";
import { emptyAcademy, storeLesson, newLesson, mergeAcademy } from "../src/application/academy";
import { initial, migrate } from "../src/application/profile";
import { mergeProfiles } from "../src/application/sync";
import { localCatalog } from "../src/ui/learning/catalog";
import { boardLesson } from "../src/domain/workshop";

test("academy catalog maps to playable local sources in both languages", () => {
  for (const lang of ["en", "es"] as const) {
    for (const item of localCatalog(lang)) {
      expect(item.count).toBeGreaterThan(0);
      if (item.mode)
        for (let n = 0; n < (item.count ?? 0); n++)
          expect(boardLesson(item.mode, n).moves.length).toBeGreaterThan(0);
    }
  }
});
test("academy upgrades, idempotency and two device progress preserve lesson versions", () => {
  const p = initial("es");
  const l = newLesson(localCatalog("es")[0], 10);
  const next = {
    ...l,
    moves: ["e4"],
    hints: 1,
    attempts: [{ at: 12, answer: "e4", hints: 1 }],
    completed: ["a"],
    saved: ["b"],
  };
  const first = storeLesson(emptyAcademy, next, 13);
  const twice = storeLesson(first, next, 14);
  expect(twice.sessions[0]).toMatchObject({ totalAttempts: 1, totalHints: 1, completed: ["a"] });
  const updated = storeLesson(emptyAcademy, { ...next, completed: ["c"], index: 1 }, 15);
  expect(
    mergeProfiles({ ...p, academy: twice }, { ...p, academy: updated }, "device").academy?.sessions[0],
  ).toMatchObject({ completed: ["c", "a"], index: 1, saved: ["b"] });
  const another = storeLesson(twice, { ...l, version: "2" }, 18);
  expect(mergeAcademy(first, another)?.sessions).toHaveLength(2);
  expect(migrate({ ...p, academy: another }).study.history).toHaveLength(0);
  expect(() => migrate({ ...p, academy: { ...first, sessions: [{ ...next, index: -1 }] } })).toThrow();
});
