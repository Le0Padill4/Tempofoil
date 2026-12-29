import { readFileSync } from "node:fs";
import { gunzipSync } from "node:zlib";
import { expect, it } from "vitest";
import { Chess } from "chess.js";
import { replayTrack, type Pack, type Step } from "../src/domain/deep-study";
import { demonstration, blocks, decisions, lessonGrade } from "../src/domain/lesson-activities";
import { packages, edition } from "../src/infrastructure/study-packs";
import { initial } from "../src/application/profile";
import { interruptedStep, openCourse, navigationBookmark } from "../src/application/deep-course";

const id = "f21db3f039822f3d";
const source = packages.find((row) => row.lines.includes(id));
const pack: Pack = JSON.parse(gunzipSync(readFileSync("public/study/" + source?.id + ".gz")).toString());
const raw = pack.lines[id];
const route = replayTrack(raw, false);
it("shows an actual bishop attack on c5, leaving the c3 square free for ...Bb4+", () => {
  const line = demonstration(route, 6);
  expect(line.map((f) => f.move.san)).toEqual(["c3", "Nf6", "d4", "exd4", "cxd4"]);
  const last = line[4];
  expect(last.targets).toContain("c5");
  const b = new Chess(last.move.after);
  expect(b.get("c3")).toBeUndefined();
  expect(b.move("Bb4+", { strict: true }).san).toBe("Bb4+");
});
it("demonstrates the accepted engine choice rather than jumping back to a different SAN", () => {
  const i = route.steps.findIndex(([san, , , options]) => options.some(([m, , pv]) => m !== san && !!pv));
  const choice = route.steps[i][3].find(([m, , pv]) => m !== route.moves[i].san && !!pv);
  if (!choice) throw new Error("candidate missing");
  const plan = demonstration(route, i, 5, choice[0]);
  expect(plan.map((f) => f.move.san)).toEqual([choice[0], ...choice.slice(2)].slice(0, 5));
  expect(plan[0].move.before).toBe(route.moves[i].before);
  for (const [index, frame] of plan.entries()) {
    const board = new Chess(frame.move.after);
    for (const sq of frame.targets) expect(board.attackers(sq, frame.move.color)).toContain(frame.move.to);
    if (index) expect(frame.move.before).toBe(plan[index - 1].move.after);
  }
});
it("bounds blocks at ten distinct decisions, including the final partial block for both sides", () => {
  for (const side of ["b", "w"] as const) {
    const groups = blocks(decisions(route, side, "challenge"));
    expect(groups.map((g) => g.length)).toEqual([10, 10, 5]);
    expect(new Set(groups.flat().map((d) => d.ply)).size).toBe(25);
    for (const d of groups.flat()) expect(route.moves[d.ply].color).toBe(side);
  }
});
it("does not invent a verdict when evidence is absent or inconsistent", () => {
  const step: Step = [
    "e4",
    12,
    "source",
    [
      ["e4", 40],
      ["d4", 19],
      ["a4", -115],
    ],
  ];
  expect(lessonGrade(step, "Nf3")).toBeUndefined();
  expect(lessonGrade(step, "e4")).toBe("best");
  expect(lessonGrade(step, "d4")).toBe("equivalent");
  expect(lessonGrade(step, "a4")).toBe("mistake");
  step[3][1][1] = 60;
  expect(lessonGrade(step, "e4")).toBeUndefined();
  step[3][0][1] = 29998;
  expect(lessonGrade(step, "a4")).toBe("miss");
  step[3][2][1] = -29999;
  expect(lessonGrade(step, "a4")).toBe("blunder");
});
it("recovers only the most recent interrupted visit and ignores stale navigation bookmarks", () => {
  const p = initial("es");
  p.deepStudy = openCourse(id, "w", edition, raw);
  const cursor = {
    ...p.deepStudy,
    at: p.deepStudy.at + 10,
    ply: 4,
    signature: route.moves
      .slice(0, 5)
      .map((m) => m.lan)
      .join(" "),
  };
  const b = navigationBookmark(p, cursor, false);
  const restore = () => interruptedStep(p, id, "w", edition, raw, undefined, b);
  expect(restore().state.ply).toBe(4);
  p.deepStudy = { ...p.deepStudy, at: cursor.at + 1, ply: 2 };
  expect(restore().state.ply).toBe(2);
  p.deepStudy = undefined;
  expect(restore().state.ply).toBe(0);
});
