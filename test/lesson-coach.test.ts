import { readFileSync } from "node:fs";
import { gunzipSync } from "node:zlib";
import { Chess } from "chess.js";
import { it, expect } from "vitest";
import { packages } from "../src/infrastructure/study-packs";
import { atlas, examples } from "../src/infrastructure/eco";
import { familyOf } from "../src/application/whiteCurriculum";
import { replayTrack, type Pack } from "../src/domain/deep-study";
import { lessonCoach } from "../src/domain/lesson-coach";
import { familyFocus } from "../src/domain/opening-focus";
import { notation } from "../src/domain/notation";

function load(id: string, repair = false) {
  const pkg = packages.find((p) => p.lines.includes(id));
  const data: Pack = JSON.parse(gunzipSync(readFileSync(`public/study/${pkg?.id}.gz`)).toString());
  return replayTrack(data.lines[id], repair);
}
const italian = load("f21db3f039822f3d");

it("covers each opening family and every course row with original Spanish and English plans", () => {
  const catalog = [...atlas, ...examples];
  const families = new Set(catalog.map(familyOf));
  for (const lang of ["es", "en"] as const) {
    const plans = [...families].map((f) => familyFocus(f, lang));
    expect(new Set(plans).size).toBe(families.size);
    expect(plans.every((plan) => plan && plan.length > 50)).toBeTruthy();
    expect(catalog.filter((l) => !familyFocus(l.name, lang))).toEqual([]);
  }
  expect(familyFocus("Sicilian Defense: Najdorf Variation", "es")).toContain("a6");
  expect(familyFocus("Caro-Kann Defense: Advance Variation", "es")).toContain("cadena");
});

it("poses a question before 4.c3 and explains the recapture, the cost and the checking diagonal", () => {
  const preparation = lessonCoach(italian, 6, "Italian Game", "es");
  expect(preparation.question).toBe(
    "Quieres jugar d4, pero las negras pueden capturar allí. ¿Cómo preparas la recaptura con un peón?",
  );
  expect(preparation.hints[0]).toContain("c5");
  expect(preparation.hints[1]).toContain("peón");
  expect(preparation.hints[2]).toContain("c2");
  expect(preparation.hints[3]).toContain("c3");
  expect(preparation.brief).toContain("El peón de c3 apoya d4");
  expect(preparation.why).toContain("caballo de b1");
  expect(preparation.deep).toContain("O-O");
  const recapture = lessonCoach(italian, 10, "Italian Game", "es");
  expect(recapture.highlight).toContain("c5");
  expect(recapture.why).toContain("6...Ab4+");
  const b = new Chess(italian.moves[10].after);
  expect(b.attackers("c5", "w")).toContain("d4");
  expect(b.move("Bb4+", { strict: true }).from).toBe("c5");
  expect(b.inCheck()).toBe(true);
});

it("keeps recall blind for both sides through move 20, including an alternate engine solution", () => {
  for (const [ply, m] of italian.moves.entries()) {
    const second = italian.steps[ply][3].find(([san]) => san !== m.san);
    for (const solution of [m.san, ...(second ? [second[0]] : [])]) {
      const move = new Chess(m.before).move(solution, { strict: true });
      for (const lang of ["es", "en"] as const) {
        const lesson = lessonCoach(italian, ply, "Italian Game", lang, solution);
        const hidden = [lesson.question, ...lesson.hints.slice(0, 3)].join(" ");
        expect(hidden).not.toContain(move.to);
        expect(hidden).not.toContain(notation(solution, lang));
        expect(lesson.hints[2]).toContain(move.from);
        expect(lesson.hints[3]).toContain(notation(solution, lang));
        expect(lesson.highlight).toContain(move.to);
        expect(lesson.deep).not.toMatch(/undefined|\[object Object\]/);
      }
    }
  }
});

it("flags the historical trap and recomputes advice from its correction", () => {
  const id = "c778c569b3e5aabd";
  const original = load(id),
    repair = load(id, true);
  const trap = lessonCoach(original, 2, "Barnes Opening", "es");
  expect(trap.why).toContain("Dh4#");
  expect(trap.deep).toContain("corrección");
  expect(lessonCoach(original, 3, "Barnes Opening", "es").why).toContain("no puede escapar");
  const fixed = lessonCoach(repair, 2, "Barnes Opening", "es");
  expect(fixed.hints[3]).not.toContain("g4.");
  expect(fixed.why).not.toContain("Dh4#");
});
