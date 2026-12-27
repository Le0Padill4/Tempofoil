import { test, expect } from "vitest";
import { migrate, initial } from "../src/application/profile";
import { review } from "../src/domain/learning";
import { book } from "../src/domain/courses";
import { demos } from "../src/infrastructure/demo";
test("schema v1 adds preferences, revives FSRS and revalidates exported positions", () => {
  const study = review(initial("es").study, book[3], true, false, Date.now());
  const next = migrate(JSON.parse(JSON.stringify({ version: 1, study, games: demos() })));
  expect(next.study).toEqual(study);
  expect(next.games.length).toEqual(5);
  expect(() => migrate({ ...next, saved: [{ ...book[0], solutions: ["Nf9"] }] })).toThrow();
  expect(() => migrate({ ...next, version: 3 })).toThrow();
});
test("a backup cannot alias branches through duplicate IDs", () => {
  const line = { id: "first", name: "Main", color: "w", version: 1, moves: ["e4"], marks: [] };
  const p = { ...initial("en"), lines: [line, { ...line, moves: ["d4"] }] };
  expect(() => migrate(p)).toThrow();
  expect(migrate({ ...p, lines: [line, { ...p.lines[1], id: "second" }] }).lines).toHaveLength(2);
});
