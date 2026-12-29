import { readFileSync } from "node:fs";
import { gunzipSync } from "node:zlib";
import { Chess } from "chess.js";
import { it, expect } from "vitest";
import { initial } from "../src/application/profile";
import { courseFromGame, studyTrace } from "../src/application/game-lesson";
import { openCourse } from "../src/application/deep-course";
import { familyReview } from "../src/application/learner";
import { parseOne } from "../src/domain/pgn";
import { reports } from "../src/domain/learning";
import { makeLine } from "../src/domain/repertoire";
import { preparation } from "../src/domain/repertoire-lab";
import { observedCoverage } from "../src/domain/evidence";
import { replay } from "../src/domain/courses";
import { replayTrack, type Pack } from "../src/domain/deep-study";
import type { Analysis, Assessment } from "../src/domain/analysis";
import { exact, lessonLine, identify } from "../src/infrastructure/eco";
import { packages, edition } from "../src/infrastructure/study-packs";

const id = "f21db3f039822f3d";
function track(key: string) {
  const file = packages.find((p) => p.lines.includes(key));
  const pack: Pack = JSON.parse(gunzipSync(readFileSync("public/study/" + file?.id + ".gz")).toString());
  return pack.lines[key];
}
const raw = track(id);
const { moves } = replayTrack(raw, false);

it.each(["w", "b"] as const)(
  "tracks the 17th decision, beyond the Italian label, and returns to the saved course (%s)",
  (color) => {
    const p = initial("es");
    const ply = color === "w" ? 32 : 33;
    expect(moves.length).toBeGreaterThanOrEqual(40);
    const saved = {
      ...openCourse(id, color, edition, raw),
      ply: moves.length,
      done: true,
      viewed: moves.map((_, i) => i),
      signature: moves.map((m) => m.lan).join(" "),
    };
    p.deepStudy = saved;
    const line = moves.map((m) => m.san);
    p.lines = [makeLine("Italiana", color, line)];
    const other = new Chess(moves[ply].before).moves().find((san) => san !== line[ply]);
    const g = parseOne([...line.slice(0, ply), other, "1/2-1/2"].join(" "), color);
    const rows = reports([g], {}, p.lines, identify);
    const trace = studyTrace(g, replay(g.moves), p, lessonLine);
    expect(trace).toMatchObject({
      lastStudied: ply - 1,
      difference: { index: ply, move: { san: other }, expected: { line: { id }, san: line[ply], ply } },
    });
    expect.soft(rows[0]).toMatchObject({ total: 17, covered: 16, departure: { ply } });
    expect
      .soft(observedCoverage(rows, p.lines, {}, 0))
      .toMatchObject({ total: 17, prepared: 17, adherent: 16 });
    expect
      .soft(preparation(rows, p.lines))
      .toMatchObject({ total: 17, prepared: 17, adherent: 16, deviations: [{ ply, mistake: false }] });
    const resume = openCourse(id, color, edition, raw, saved, "practice-" + ply);
    expect(resume).toMatchObject({ color, ply, start: ply, mode: "recall", returnTo: saved });
    expect(moves[resume.ply].before).toBe(trace?.difference?.move.before);
  },
);

it("does not prioritize a late endgame loss for opening practice", () => {
  const g = parseOne("1.e4 e5 2.Nf3 Nc6 3.Bc4 Bc5 1/2-1/2", "w");
  const rows = reports([g], {}, [], identify);
  const m = {
    color: "w",
    ply: 5,
    san: "Bc4",
    depth: 16,
    loss: 50,
    grade: "major",
    solutions: ["Bb5"],
    phase: "endgame",
  } as Assessment;
  rows[0].errors = [m];
  const reportsById = { [g.id]: { moves: [m] } as Analysis };
  const family = rows[0].opening?.family;
  if (!family) throw Error("Italian missing");
  expect(familyReview(rows, reportsById, family, "w")).toEqual([]);
  m.phase = "opening";
  expect(familyReview(rows, reportsById, family, "w")).toHaveLength(1);
});

it("recognizes a different move order before a later departure in a finished course", () => {
  const p = initial("es");
  const g = parseOne("1.d4 d5 2.e4 c6 3.e5 Bf5 4.Nf3 1/2-1/2", "w");
  const line = exact("e4 c6 d4 d5 e5 Bf5".split(" ")).find(
    (l) => l.moves.length > 6 && l.moves[6] !== "Nf3" && !l.warnings[6],
  );
  if (!line) throw Error("missing Caro-Kann");
  const source = track(line.id);
  const path = replayTrack(source, false).moves;
  p.deepStudy = {
    ...openCourse(line.id, "w", edition, source),
    ply: path.length,
    done: true,
    signature: path.map((m) => m.lan).join(" "),
  };
  const trace = studyTrace(g, replay(g.moves), p, lessonLine);
  expect(trace).toMatchObject({
    transposed: true,
    lastStudied: 5,
    difference: { index: 6, expected: { line: { id: line.id }, san: path[6].san } },
  });
  expect(courseFromGame(trace, "w")).toEqual("#study/" + line.id + "/w/review-6");
});

it("retains a prepared decision after move 26 without mistaking the end of ECO for a deviation", () => {
  const key = "adc2e659fe5dc682";
  const source = track(key);
  const path = replayTrack(source, false).moves;
  expect(path.length).toBeGreaterThan(52);
  const san = path.map((m) => m.san);
  const g = parseOne(san.slice(0, 54).join(" ") + " 1/2-1/2", "b");
  const lines = [makeLine("Viena", "b", san)];
  const rows = reports([g], {}, lines, identify);
  expect(rows[0]).toMatchObject({ prepared: 27, total: 27, covered: 27 });
  expect(rows[0].departure).toBeUndefined();
  expect(observedCoverage(rows, lines, {}, 0)).toMatchObject({ prepared: 27, adherent: 27, total: 27 });
  expect(preparation(rows, lines)).toMatchObject({ prepared: 27, adherent: 27, total: 27, deviations: [] });
});

it("respects a natural mate and retains Black's seat with a one-ply ECO label", () => {
  const key = "c778c569b3e5aabd";
  const source = track(key);
  const g = parseOne("1.f3 e5 2.g4 Qh4# 0-1", "b");
  const report = reports([g], {}, [makeLine("Mate", "b", g.moves)], identify)[0];
  expect(report).toMatchObject({ total: 2, prepared: 2, covered: 2 });
  expect(openCourse(key, "b", edition, source, undefined, "review-23")).toMatchObject({
    ply: 3,
    rescue: false,
  });
  const one = exact(["e4"]).find((l) => l.moves.length === 1);
  if (!one) throw Error("missing first move");
  expect(courseFromGame(undefined, "b", one, true)).toBe("#study/" + one.id + "/b/practice-0");
  expect(replayTrack(track(one.id), true).moves[1]?.color).toBe("b");
});
