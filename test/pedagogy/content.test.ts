import { Chess } from "chess.js";
import { beforeAll, describe, expect, it } from "vitest";
import { createLearningEngine } from "../../src/application/pedagogy/learning-engine";
import { legalMove } from "../../src/domain/pedagogy/board";
import { allConceptIds, conceptOrder } from "../../src/domain/pedagogy/concept";
import { academyModules, toExercise } from "../../src/domain/pedagogy/curriculum";
import { checkAnswer, publicExercise } from "../../src/domain/pedagogy/exercise";
import { hintsUpTo, leaksMove } from "../../src/domain/pedagogy/hints";
import { levelProfile } from "../../src/domain/pedagogy/level";
import { matchProfile } from "../../src/domain/pedagogy/opening";
import { annotateLine } from "../../src/domain/pedagogy/opening-lesson";
import {
  checkConcepts,
  checkCurriculum,
  checkOpening,
  evidenceProblems,
} from "../../src/domain/pedagogy/quality";
import { atlas } from "../../src/infrastructure/eco";
import { catalogPort } from "../../src/infrastructure/pedagogy/catalog";
import { loadContent } from "../../src/infrastructure/pedagogy/content";

type Content = Awaited<ReturnType<typeof loadContent>>;
let content: Content;
beforeAll(async () => {
  content = await loadContent();
});
const all = () =>
  content.lessons.flatMap((l) => l.exercises.map((e) => toExercise(l, e, content.evidence[e.id])));

describe("Concept library", () => {
  it("is complete, bilingual and free of cycles", () => {
    expect(checkConcepts(content.concepts)).toEqual([]);
    expect(content.concepts.map((c) => c.id).sort()).toEqual([...allConceptIds].sort());
    expect(conceptOrder(content.concepts)).toHaveLength(allConceptIds.length);
  });
});

describe("Academy", () => {
  it("has the eight modules and passes every content rule", () => {
    expect(content.modules.map((m) => m.id)).toEqual([...academyModules]);
    expect(checkCurriculum(content.lessons)).toEqual([]);
  });
  it("has current evidence for every exercise", () => {
    const problems = content.lessons.flatMap((l) =>
      l.exercises.flatMap((e) => {
        const ev = content.evidence[e.id];
        return ev ? evidenceProblems(e, ev) : [e.id + ": no evidence"];
      }),
    );
    expect(problems).toEqual([]);
  });
  it("replays every solution from start to finish", () => {
    const failed: string[] = [];
    for (const e of all()) {
      if (e.answer.type === "choice") {
        if (!checkAnswer(e, { option: e.answer.correct }).complete) failed.push(e.id);
      } else if (e.answer.type === "squares") {
        if (!checkAnswer(e, { squares: e.answer.squares }).complete) failed.push(e.id);
      } else {
        for (const s of e.answer.solutions)
          if (!checkAnswer(e, { move: s }).correct) failed.push(e.id + " " + s);
        const line = e.answer.line ?? e.answer.solutions.slice(0, 1);
        let step = 0;
        let done = false;
        for (let i = 0; i < line.length; i += 2) {
          const r = checkAnswer(e, { move: line[i] }, step);
          if (!r.correct) failed.push(e.id + " ply " + i);
          step = r.step;
          done = r.complete;
        }
        if (!done) failed.push(e.id + " never completes");
      }
    }
    expect(failed).toEqual([]);
  });
  it("replays every example and demonstration", () => {
    const failed: string[] = [];
    for (const l of content.lessons)
      for (const w of [...l.examples, l.demonstration]) {
        let fen = w.fen;
        for (const san of w.line) {
          const m = legalMove(fen, san);
          if (!m) {
            failed.push(w.id + " " + san);
            break;
          }
          fen = m.after;
        }
        if (w.notes.length > w.line.length) failed.push(w.id + " has more notes than moves");
      }
    expect(failed).toEqual([]);
  });
  it("never leaks a solution before level four or in the public view", () => {
    const failed: string[] = [];
    for (const e of all()) {
      if ("solutions" in publicExercise(e).answer || "correct" in publicExercise(e).answer) failed.push(e.id);
      const { answer } = e;
      if (answer.type === "choice") {
        const said = hintsUpTo(e, 3).map((h) => h.text.en);
        const open = answer.options.filter((o) => !said.some((t) => t.includes(`“${o.text.en}”`)));
        if (open.length < 2 || !open.some((o) => o.id === answer.correct)) failed.push(e.id + " options");
      }
      if (answer.type !== "move") continue;
      const m = legalMove(e.fen, answer.solutions[0]);
      if (!m) throw Error(e.id);
      // Later moves of a sequence have hints of their own.
      const line = answer.line ?? [m.san];
      let fen = e.fen;
      for (const [i, san] of line.entries()) {
        const next = legalMove(fen, san);
        if (!next) throw Error(e.id);
        fen = next.after;
        if (i % 2 === 0)
          for (const h of hintsUpTo(e, 3, i / 2))
            if (h.san || h.squares.includes(next.to) || leaksMove(h.text, next))
              failed.push(`${e.id} hint ${h.level} step ${i / 2}`);
      }
      if (leaksMove(e.objective, m)) failed.push(e.id + " prompt");
      if (hintsUpTo(e, 4)[3].san !== m.san) failed.push(e.id + " has no solution at level four");
    }
    expect(failed).toEqual([]);
  });
});

describe("Opening profiles", () => {
  it("covers every catalog family with checked lines", () => {
    const names = [...new Set(atlas.map((l) => l.name))];
    expect(content.openings.flatMap((o) => checkOpening(o, names))).toEqual([]);
    const families = [...new Set(atlas.map((l) => l.family))];
    expect(families.filter((f) => !content.openings.some((o) => o.family === f && !o.variation))).toEqual([]);
  });
  it("explains a sample of the catalog with real facts and known concepts", () => {
    // The whole catalog is measured by scripts/pedagogy/coverage.mjs.
    const known = new Set<string>(allConceptIds);
    const level = levelProfile(1200);
    for (const line of atlas.filter((_, i) => i % 97 === 0)) {
      const notes = annotateLine(line, matchProfile(content.openings, line.name), level);
      expect(notes.map((n) => n.san)).toEqual(line.moves);
      for (const n of notes) {
        expect(n.provenance).not.toBe("missing");
        expect(n.short.es.length).toBeGreaterThan(10);
        expect(n.conceptIds.filter((c) => !known.has(c))).toEqual([]);
      }
    }
  });
});

describe("Full engine with shipped content", () => {
  it("serves lessons, recommendations and challenges without solutions", () => {
    const engine = createLearningEngine({ content, catalog: catalogPort });
    for (const l of content.lessons) {
      const r = engine.generateLesson({ lessonId: l.id });
      if (!r.ok) throw Error(l.id);
      expect(r.value.exercises).toHaveLength(l.exercises.length);
      expect(JSON.stringify(r.value.exercises)).not.toMatch(/"solutions"|"correct"|"explanation"/);
    }
    const next = engine.recommendNextLesson({ elo: 1200, now: Date.UTC(2026, 0, 1) });
    if (!next.ok) throw Error("recommendation");
    expect(next.value.lessons).toHaveLength(3);
    expect(next.value.lessons.every((x) => x.reasons.length > 0)).toBe(true);
    for (const kind of [
      "daily-tactic",
      "best-continuation",
      "strategic-decision",
      "endgame",
      "calculation",
      "visualization",
      "friend-match",
    ] as const) {
      const c = engine.generateChallenge({ kind, seed: "2026-01-01", difficulty: 2 });
      if (!c.ok) throw Error(kind);
      expect(JSON.stringify(c.value)).not.toMatch(/"solutions"|"correct"|"conceptIds"|"source"/);
      for (const item of c.value.items) expect(() => new Chess(item.fen)).not.toThrow();
    }
    const weekly = { kind: "weekly-opening" as const, seed: "2026-W01", difficulty: 2 as const };
    for (const family of ["Sicilian Defense", "Italian Game"]) {
      const c = engine.generateChallenge({ ...weekly, family });
      if (!c.ok) throw Error(family);
      // Naming the family would be free: the learner just chose it.
      expect(JSON.stringify(c.value)).not.toContain("Which opening is this?");
    }
    expect(engine.generateChallenge({ kind: "opening-recognition", seed: "x", difficulty: 2 }).ok).toBe(true);
  });
});
