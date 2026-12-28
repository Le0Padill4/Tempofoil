import { describe, expect, it } from "vitest";
import { initial, migrate } from "../src/application/profile";
import { mergeProfiles, syncPatch } from "../src/application/sync";
import { review, progress } from "../src/domain/learning";
import { book, exerciseKey } from "../src/domain/courses";
import { parseOne } from "../src/domain/pgn";
import { makeLine } from "../src/domain/repertoire";

const time = Date.UTC(2026, 1, 21);
const wire = (v: unknown) => JSON.parse(JSON.stringify(v));
describe("explicit additive sync", () => {
  it("preserves independent decisions and avoids repeating XP on a second merge", () => {
    const a = initial("es"),
      b = initial("en");
    a.study = review(a.study, book[0], true, false, time);
    b.study = review(b.study, book[1], true, false, time + 500);
    a.saved = [book[1]];
    b.saved = [book[1], book[2]];
    b.elo = 1380;
    b.tempo = "bullet";
    const first = mergeProfiles(a, wire(b), "server");
    expect(first.elo).toBe(1380);
    expect(first.tempo).toBe("bullet");
    expect(first.saved).toHaveLength(2);
    expect(progress(first.study.history, time).xp).toBe(20);
    expect(Object.keys(first.study.memory)).toHaveLength(2);
    const again = mergeProfiles(first, wire(b), "device");
    expect(again).toEqual(first);
    expect(mergeProfiles(first, wire(first), "device")).toEqual(first);
    expect(syncPatch(first, again)).toMatchObject({
      append: [],
      memory: {},
      set: {},
      analyses: {},
      bookmarks: {},
    });
  });
  it("keeps the FSRS card for the strictly longer history, without replaying that history", () => {
    const a = initial("en");
    a.study = review(a.study, book[0], true, false, time);
    const b = migrate(wire(a));
    b.study = review(b.study, book[0], false, false, time + 86400000);
    const result = mergeProfiles(a, wire(b), "device");
    expect(result.study.history).toHaveLength(2);
    expect(result.study.memory[exerciseKey(book[0])].card).toEqual(b.study.memory[exerciseKey(book[0])].card);
    const patch = syncPatch(a, result);
    expect("append" in patch && patch.append).toHaveLength(1);
    expect(patch.set.games).toBeUndefined();
    expect(patch.set.lines).toBeUndefined();
  });
  it("rejects concurrent changes to the same review without altering either copy", () => {
    const a = initial("en"),
      b = initial("en");
    a.study = review(a.study, book[0], true, false, time);
    b.study = review(b.study, book[0], false, false, time + 1);
    const before = wire([a, b]);
    expect(() => mergeProfiles(a, wire(b), "server")).toThrow("reviewConflict");
    expect(wire([a, b])).toEqual(before);
  });
  it("combines independent annotations and rejects incompatible edits at the same ply", () => {
    const a = initial("en"),
      b = initial("es");
    const line = makeLine("Italian", "w", ["e4", "e5", "Nf3"]);
    a.lines = [{ ...line, marks: [{ ply: 0, note: "Centre", arrows: ["e2e4"] }] }];
    b.lines = [{ ...line, marks: [{ ply: 2, note: "Attaque", arrows: ["g1f3"] }] }];
    const result = mergeProfiles(a, wire(b), "device");
    expect(result.lines[0].marks).toEqual([...a.lines[0].marks, ...b.lines[0].marks]);
    b.lines[0].marks[0].ply = 0;
    expect(() => mergeProfiles(a, wire(b), "device")).toThrow("lineConflict");
  });
  it("preserves a migrated completion timestamp, bookmarks, decisions and matching PGN history", () => {
    const before = initial("en");
    const g = parseOne('[White "A"]\n[Black "B"]\n[Result "0-1"]\n\n1. f3 e5 2. g4 Qh4# 0-1', "w");
    before.games = [{ ...g, provider: "chess.com", date: time, completedAt: undefined }];
    before.bookmarks[g.id] = [0, 2];
    before.study = review(before.study, book[0], true, false, time);
    const local = migrate(wire(before));
    local.bookmarks[g.id] = [2, 3];
    const result = mergeProfiles(local, wire(before), "device");
    expect(result.games[0].completedAt).toBe(time);
    expect(result.games).toHaveLength(1);
    expect(result.bookmarks[g.id].sort()).toEqual([0, 2, 3]);
    expect(result.study.history).toEqual(before.study.history);
    expect(syncPatch(wire(before), result).set.games).toEqual(result.games);
  });
  it("does not rewrite a profile with unsupported data or broken references", () => {
    const a = initial("en");
    expect(() => mergeProfiles(a, { ...a, futureAnnotations: {} }, "device")).toThrow("corrupt");
    expect(() => mergeProfiles(a, { ...a, bookmarks: { orphan: [1] } }, "device")).toThrow("orphan");
  });
});
