import { readFileSync } from "node:fs";
import { gunzipSync } from "node:zlib";
import { Chess } from "chess.js";
import { expect, it } from "vitest";
import { edition, packages } from "../src/infrastructure/study-packs";
import {
  difference,
  nextBranch,
  replayTrack,
  sameChoice,
  trainingQuestion,
  type Pack,
} from "../src/domain/deep-study";
import { initial, migrate } from "../src/application/profile";
import {
  openCourse,
  findCourse,
  rememberCourse,
  studyMistakes,
  progressFor,
  transitionAt,
} from "../src/application/deep-course";
import { review } from "../src/domain/learning";
import { atlas } from "../src/infrastructure/eco";
const id = "f21db3f039822f3d";
function getTrack(id: string) {
  const group = packages.find((p) => p.lines.includes(id));
  const pack: Pack = JSON.parse(gunzipSync(readFileSync("public/study/" + group?.id + ".gz")).toString());
  return pack.lines[id];
}
const italian = getTrack(id);
it("keeps each side's place on migration and only reuses changed editions with identical prefixes", () => {
  const p = initial("es");
  const old = {
    ...openCourse(id, "w", edition, italian),
    mode: "recall" as const,
    ply: 4,
    hint: 1,
    answer: "Bb5",
    tries: 1,
    signature: "e2e4 e7e5 g1f3 b8c6 f1c4",
  };
  const black = { ...openCourse(id, "b", edition, italian), ply: 1 };
  Object.assign(p, rememberCourse(p, old));
  Object.assign(p, rememberCourse(p, black));
  const restored = migrate(JSON.parse(JSON.stringify(p)));
  expect(findCourse(restored, id, "b")).toEqual(black);
  const card = findCourse(restored, id, "w");
  expect(openCourse(id, "w", "abc", italian, card)).toMatchObject({ ...old, version: "abc" });
  for (const unsafe of [
    { ...old, answer: "Qxe8" },
    { ...old, ply: 125 },
    { ...old, signature: "d2d4", version: "legacy" },
  ]) {
    expect(openCourse(id, "w", edition, italian, unsafe).ply).toEqual(0);
  }
  expect(openCourse(id, "b", edition, italian, old).ply).toEqual(0);
  expect(openCourse(id, "w", edition, italian, card, "at-12").ply).toEqual(12);
});
it("replays both forms of an historical trap without requiring the refuted move", () => {
  const fools = getTrack("c778c569b3e5aabd");
  const original = replayTrack(fools, false),
    repair = replayTrack(fools, true);
  expect(original.moves.map((m) => m.san)).toEqual(["f3", "e5", "g4", "Qh4#"]);
  expect(original.steps[2][4]).toBeDefined();
  expect(new Chess(original.last).isCheckmate()).toBe(true);
  expect(repair.moves.length).toBeGreaterThanOrEqual(40);
  expect(repair.moves[2].san).not.toBe("g4");
  expect(repair.steps[2][1]).toBe(14);
  expect(repair.steps[2][0]).toEqual(repair.steps[2][3][0][0]);
});
it("practice recall scores the original decision and schedules misses exactly once", () => {
  const p = initial("es");
  const track = replayTrack(italian, true);
  const q = trainingQuestion(id, 4, track.moves, track.steps[4], track.notes[4], false);
  expect(q.solutions).toEqual(["Bc4"]);
  const now = Date.now();
  p.study = review(p.study, q, false, false, now);
  p.study = review(p.study, q, true, true, now + 4000);
  expect(Object.keys(p.study.memory)).toHaveLength(1);
  const restored = migrate(JSON.parse(JSON.stringify(p)));
  expect(studyMistakes(restored, [q.fen], id, "w")).toEqual([q]);
  expect(studyMistakes(restored, [q.fen], id, "b")).toEqual([]);
  expect(progressFor(restored, id, "w").passed).toBe(0);
  expect(restored.study.history.every((a) => a.xp === 0)).toBe(true);
  expect(transitionAt(track, 11, "w")).toBe(12);
  expect(transitionAt(track, 11, "b")).toBe(11);
});
it("uses separate candidate and recall criteria, including mate", () => {
  expect(sameChoice(0, 22)).toBe(true);
  expect(sameChoice(0, 23)).toBe(false);
  expect(sameChoice(29996, 29999)).toBe(false);
  expect(sameChoice(-29996, -29996)).toBe(true);
  const track = replayTrack(italian, false);
  const q = trainingQuestion(id, 0, track.moves, track.steps[0], track.notes[0], true);
  expect(q.solutions.length).toBeGreaterThan(1);
  expect(q.solutions).toContain(track.steps[0][3][0][0]);
});
it("rotates opponent decisions before sampling a branch twice", () => {
  for (const color of ["w", "b"] as const) {
    const selected = atlas.find((l) => l.id === id);
    if (!selected) throw Error("Italian missing");
    const lines = atlas.filter((l) => l.family === selected.family);
    const visited = new Set<string>();
    let seen: string[] = [];
    for (let n = 0; n < 3; n++) {
      const result = nextBranch(lines, selected, color, seen, () => 0);
      if (!result) throw Error("missing branch");
      const i = difference(result.chosen.moves, selected.moves);
      expect(i % 2).toEqual(color === "w" ? 1 : 0);
      const k = result.chosen.moves.slice(0, i + 1).join(" ");
      expect(visited.has(k)).toBe(false);
      visited.add(k);
      seen = result.visited;
    }
  }
});
