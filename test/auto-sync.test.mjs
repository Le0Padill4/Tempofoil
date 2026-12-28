import { expect, it } from "vitest";
import { automaticPlan } from "../src/application/automatic-sync";
import { migrate, initial } from "../src/application/profile";
import { book, exerciseKey } from "../src/domain/courses";
import { makeLine } from "../src/domain/repertoire";
import { review } from "../src/domain/learning";
import { applyPatch } from "../server/snapshot.mjs";
const now = Date.UTC(2026, 11, 20);
const wire = (x) => JSON.parse(JSON.stringify(x));
async function setup() {
  const p = initial("en");
  p.lines = [makeLine("Italian", "w", ["e4", "e5", "Nf3", "Nc6", "Bc4"])];
  p.favorites = ["a", "b"];
  p.recent = ["a", "b"];
  p.study = review(p.study, book[0], false, false, now);
  const data = await automaticPlan(p, null);
  return { p, base: data.automatic.baseline };
}
it("builds a compact manifest without storing notes or analysis payloads; retrying a confirmed PUT needs no upload", async () => {
  const { p, base } = await setup();
  expect(JSON.stringify(base)).not.toContain("Italian");
  expect(JSON.stringify(base)).not.toContain("moves");
  const identical = await automaticPlan(p, wire(p), base);
  expect(identical.automatic).toMatchObject({ serverChanged: false, deviceChanged: false });
  await expect(automaticPlan(p, null, base)).rejects.toThrow("diverged");
  await expect(automaticPlan(p, { ...wire(p), futureSchema: true }, base)).rejects.toThrow("corrupt");
});
it("merges a remote preference with a local learning retry, independent settings and completed goals via a sparse patch", async () => {
  const { p, base } = await setup();
  const server = wire(p);
  server.elo = 1580;
  server.favorites = ["b", "remote"];
  const local = wire(p);
  local.favorites.push("local");
  local.pathSettings = { weekly: 30, daily: 6, recovery: true, gamification: true };
  local.study.history[0].decision.completed = now + 100;
  const plan = await automaticPlan(local, server, base);
  expect(plan.merged.favorites.sort()).toEqual(["b", "local", "remote"]);
  expect(plan.merged.elo).toBe(1580);
  expect(plan.merged.pathSettings.daily).toBe(6);
  expect(plan.patch.analyses).toEqual({});
  expect(plan.patch.memory).toEqual({});
  const stored = applyPatch(server, wire(plan.patch));
  expect(stored.study.history).toHaveLength(1);
  expect(stored.study.history[0]).toMatchObject({
    correct: false,
    xp: 0,
    decision: { completed: now + 100 },
  });
  const retry = await automaticPlan(local, stored, base);
  expect(retry.automatic.serverChanged).toBe(false);
  expect(retry.merged.study.memory).toEqual(p.study.memory);
});
it("syncs exact line deletions, card removals and previously deleted slot controls in either direction", async () => {
  const { p, base } = await setup();
  const del = wire(p);
  const key = exerciseKey(book[0]);
  delete del.study.memory[key];
  del.lines = [];
  const push = await automaticPlan(del, wire(p), base);
  expect(push.patch.remove.memory).toEqual([key]);
  const saved = applyPatch(wire(p), wire(push.patch));
  expect(saved.lines).toEqual([]);
  expect(saved.study.memory).toEqual({});
  expect(saved.study.history).toHaveLength(1);
  expect(migrate(saved)).toEqual(push.merged);
  const pull = await automaticPlan(p, del, base);
  expect(pull.automatic.deviceChanged).toBe(true);
  expect(pull.merged.study.memory).toEqual({});
  expect(p.study.memory[key]).toBeDefined();
  expect(() => applyPatch(wire(p), { ...wire(push.patch), remove: { version: ["abc"] } })).toThrow();
  expect(() => applyPatch(wire(p), { ...wire(push.patch), remove: { memory: ["__proto__"] } })).toThrow();
});
it("rejects same-setting divergence and concurrent edit/delete without overwriting either snapshot", async () => {
  const { p, base } = await setup();
  const server = wire(p);
  const local = wire(p);
  server.elo = 1000;
  local.elo = 1300;
  await expect(automaticPlan(local, server, base)).rejects.toThrow("diverged");
  local.elo = p.elo;
  local.lines = [];
  server.lines[0].marks = [{ ply: 1, note: "private", arrows: [] }];
  const original = wire(server);
  await expect(automaticPlan(local, server, base)).rejects.toThrow("diverged");
  expect(server).toEqual(original);
});
it("preserves independently inserted reviews, merges annotations on different plies and converges list order", async () => {
  const { p, base } = await setup();
  const a = migrate(wire(p)),
    b = migrate(wire(p));
  a.lines[0].marks.push({ ply: 0, note: "A", arrows: ["e2e4"] });
  b.lines[0].marks.push({ ply: 1, note: "B", arrows: ["e7e5"] });
  a.study = review(a.study, book[1], true, false, now + 1);
  b.study = review(b.study, book[2], true, false, now + 2);
  a.recent.reverse();
  const plan = await automaticPlan(a, wire(b), base);
  expect(plan.merged.lines[0].marks).toHaveLength(2);
  expect(plan.merged.study.history).toHaveLength(3);
  expect(plan.merged.study.history.reduce((n, e) => n + e.xp, 0)).toBe(20);
  expect(plan.merged.recent).toEqual(["b", "a"]);
  expect(applyPatch(wire(b), wire(plan.patch))).toEqual(wire(plan.merged));
  const opposite = await automaticPlan(b, wire(a), base);
  expect(opposite.merged.recent).toEqual(plan.merged.recent);
});
it("removes a note without bringing it back when another device independently adds an arrow", async () => {
  const { p } = await setup();
  p.lines[0].marks = [{ ply: 0, note: "old", arrows: [] }];
  const { automatic } = await automaticPlan(p, null);
  const a = wire(p),
    b = wire(p);
  a.lines[0].marks = [];
  b.lines[0].marks.push({ ply: 1, note: "", arrows: ["e7e5"] });
  const plan = await automaticPlan(a, b, automatic.baseline);
  expect(plan.merged.lines[0].marks).toEqual([{ ply: 1, note: "", arrows: ["e7e5"] }]);
  b.lines[0].marks[0].note = "modified";
  await expect(automaticPlan(a, b, automatic.baseline)).rejects.toThrow("diverged");
});
