import { DEFAULT_POSITION } from "chess.js";
import { describe, expect, it } from "vitest";
import { createLearningEngine } from "../../src/application/pedagogy/learning-engine";
import type { EngineEvidence } from "../../src/domain/pedagogy/contracts";
import { text } from "../../src/domain/pedagogy/contracts";
import type { EducationalExercise } from "../../src/domain/pedagogy/exercise";
import { conceptMastery, creditedXp, type LearningEvent } from "../../src/domain/pedagogy/mastery";
import type { GameRecord } from "../../src/domain/pedagogy/mistakes";

const content = { concepts: [], openings: [], lessons: [], evidence: {} };
const make = (deps = {}) => createLearningEngine({ content, ...deps });
const engine = make();
const exercise = (extra: Partial<EducationalExercise>): EducationalExercise => ({
  id: "x",
  version: 1,
  kind: "sequence",
  fen: DEFAULT_POSITION,
  orientation: "w",
  objective: text("Play.", "Juega."),
  conceptIds: ["center-control"],
  answer: { type: "move", solutions: ["e4"] },
  alternatives: [],
  explanation: text("Center.", "Centro."),
  difficulty: 1,
  evidence: "engine",
  source: { type: "catalog", ref: "t" },
  stage: "independent",
  ...extra,
});
const search = (lines: [string, number][], extra: Partial<EngineEvidence> = {}): EngineEvidence => ({
  fen: DEFAULT_POSITION,
  depth: 16,
  lines: lines.map(([san, cp]) => ({ san, cp, pv: [san] })),
  ...extra,
});
const objective = { goal: text("Play.", "Juega."), solutions: ["e4"], conceptIds: ["center-control"] };
const code = (r: { ok: boolean; error?: { code: string } }) => (r.ok ? "ok" : r.error?.code);
const bad = (value: unknown) => value as never;

describe("Hints keep the answer closed", () => {
  it("does not mark the destination of a capture", () => {
    const e = make();
    e.restoreExercise(
      exercise({ fen: "4k3/8/8/3p4/4P3/8/8/4K3 w - - 0 1", answer: { type: "move", solutions: ["exd5"] } }),
    );
    for (const level of [1, 2, 3] as const) {
      const h = e.generateHint({ exerciseId: "x", level });
      if (!h.ok) throw Error("hint");
      expect(h.value.squares).not.toContain("d5");
      expect(h.value.text.en).not.toContain("d5");
    }
  });
  it("always leaves two options open", () => {
    for (const n of [2, 3, 4]) {
      const options = ["a", "b", "c", "d"]
        .slice(0, n)
        .map((id) => ({ id, text: text(`«${id}»`, `«${id}»`) }));
      const e = make();
      e.restoreExercise(exercise({ kind: "choice", answer: { type: "choice", options, correct: "b" } }));
      const shown = ([2, 3] as const).map((level) => {
        const h = e.generateHint({ exerciseId: "x", level });
        return h.ok ? h.value.text.en : "";
      });
      const dropped = options.filter((o) => shown.some((s) => s.includes(o.text.en)));
      expect(dropped.map((o) => o.id)).not.toContain("b");
      expect(n - dropped.length).toBeGreaterThanOrEqual(2);
    }
  });
});

describe("Evidence belongs to its position", () => {
  const foreign = search(
    [
      ["g4", 50],
      ["e4", 50],
    ],
    { fen: "8/8/8/8/8/8/8/K6k w - - 0 1" },
  );
  it("ignores a search of another board or a shallow one", () => {
    for (const s of [foreign, { ...foreign, fen: DEFAULT_POSITION, depth: 1 }]) {
      const r = engine.evaluateStudentMove({
        fen: DEFAULT_POSITION,
        move: "g4",
        elo: 1200,
        engine: s,
        objective: { ...objective, acceptEquivalent: true },
      });
      expect(r.ok && r.value.correct).toBe(false);
      const c = engine.compareMoves({ fen: DEFAULT_POSITION, moves: ["g4", "e4"], engine: s });
      expect(c.ok && c.value.preferred).toBe(undefined);
    }
  });
  it("still uses a valid one", () => {
    const s = search([
      ["e4", 30],
      ["g4", -120],
    ]);
    const c = engine.compareMoves({ fen: DEFAULT_POSITION, moves: ["g4", "e4"], engine: s });
    expect(c.ok && c.value.preferred).toBe(1);
  });
});

describe("Move feedback on edge cases", () => {
  it("calls stalemate a draw, and a mistake when far ahead", () => {
    const r = engine.evaluateStudentMove({
      fen: "7k/8/8/6Q1/8/8/8/K7 w - - 0 1",
      move: "Qg6",
      elo: 1200,
      objective: { ...objective, solutions: ["Kb2"] },
    });
    if (!r.ok) throw Error("stalemate");
    expect(r.value.feedback?.soundness).toBe("bad");
    expect(r.value.message.es).toContain("ahogado");
  });
  it("does not praise a move in a lost position", () => {
    const s = search([
      ["e4", -900],
      ["d4", -950],
    ]);
    const r = engine.evaluateStudentMove({
      fen: DEFAULT_POSITION,
      move: "d4",
      elo: 1200,
      engine: s,
      objective,
    });
    expect(r.ok && r.value.message.en).toContain("does not change the result");
  });
  it("mentions the cost when the objective move is bad", () => {
    const s = search([
      ["d4", 300],
      ["e4", -300],
    ]);
    const r = engine.evaluateStudentMove({
      fen: DEFAULT_POSITION,
      move: "e4",
      elo: 1200,
      engine: s,
      objective,
    });
    expect(r.ok && r.value.correct).toBe(true);
    expect(r.ok && r.value.message.en).toContain("clearly better");
  });
  it("cuts the refutation before the student's solution", () => {
    const s = search([["e4", 300]]);
    s.lines.push({ san: "a3", cp: -300, pv: ["a3", "d5", "h3", "Nf6", "e4", "dxe4"] });
    const r = engine.evaluateStudentMove({
      fen: DEFAULT_POSITION,
      move: "a3",
      elo: 1200,
      engine: s,
      objective,
    });
    if (!r.ok) throw Error("line");
    expect(r.value.feedback?.detailedExplanation?.en).toContain("d5 h3 Nf6");
    expect(JSON.stringify(r.value)).not.toMatch(/Nf6 e4/);
  });
  it("accepts solutions in UCI and castling with zeros", () => {
    const base = { fen: DEFAULT_POSITION, elo: 1200 };
    const r = engine.evaluateStudentMove({
      ...base,
      move: "e2e4",
      objective: { ...objective, solutions: ["e2e4"] },
    });
    expect(r.ok && r.value.correct).toBe(true);
    const castle = engine.explainMove({ fen: "4k3/8/8/8/8/8/8/4K2R w K - 0 1", move: "0-0", elo: 1200 });
    expect(castle.ok && castle.value.san).toBe("O-O");
  });
});

describe("Bad input gets a typed error", () => {
  const game = { id: "g", color: "w", fen: "not a fen", moves: ["e4"] } as GameRecord;
  const now = 0;
  it("in every function that can receive it", async () => {
    const e = make();
    e.restoreExercise(exercise({}));
    const kings = "8/8/8/3kK3/8/8/8/8 w - - 0 1";
    expect(code(e.explainMove({ fen: DEFAULT_POSITION, move: "--", elo: 1200 }))).toBe("illegal-move");
    expect(code(e.explainMove({ fen: DEFAULT_POSITION, move: bad(null), elo: 1200 }))).toBe("illegal-move");
    expect(code(e.explainPosition({ fen: kings, elo: 1200 }))).toBe("unsupported-position");
    expect(code(e.compareMoves({ fen: DEFAULT_POSITION, moves: bad(undefined) }))).toBe("invalid-input");
    for (const step of [99, -1, 0.5, Number.NaN]) {
      expect(code(e.generateHint({ exerciseId: "x", level: 2, step }))).toBe("invalid-input");
      expect(code(e.evaluateStudentMove({ exerciseId: "x", answer: { move: "e4" }, step, elo: 1200 }))).toBe(
        "invalid-input",
      );
    }
    expect(code(e.evaluateStudentMove(bad({ exerciseId: "x", elo: 1200 })))).toBe("invalid-input");
    expect(
      code(e.evaluateStudentMove(bad({ fen: DEFAULT_POSITION, move: "e4", elo: 1200, objective: {} }))),
    ).toBe("invalid-input");
    expect(code(e.detectMistakePatterns({ games: bad(undefined) }))).toBe("invalid-input");
    expect(code(e.detectMistakePatterns({ games: [game] }))).toBe("ok");
    expect(code(e.generatePersonalExercise({ game, ply: 0 }))).toBe("refused");
    expect(code(e.recommendNextLesson({ elo: 1200, now, due: bad({}) }))).toBe("invalid-input");
    expect(code(e.calculateConceptMastery({ events: bad(undefined), now }))).toBe("invalid-input");
    expect(code(await e.askCoach({ fen: DEFAULT_POSITION, elo: 1200, question: bad(3) }))).toBe(
      "invalid-input",
    );
    expect(
      code(
        await e.askCoach({
          fen: DEFAULT_POSITION,
          elo: 1200,
          intent: "plan",
          startFen: "x",
          history: ["e4"],
        }),
      ),
    ).toBe("unsupported-position");
  });
  it("does not call the provider after the request was cancelled", async () => {
    let calls = 0;
    const e = make({
      provider: {
        complete: async () => {
          calls++;
          return "x";
        },
      },
    });
    const stop = new AbortController();
    stop.abort();
    const r = await e.askCoach(
      { fen: DEFAULT_POSITION, elo: 1200, question: "¿Cuál es el plan?", allowExternal: true },
      stop.signal,
    );
    expect(r.ok).toBe(true);
    expect(calls).toBe(0);
  });
});

describe("Challenges and mastery resist odd data", () => {
  it("gives no advantage to impossible times or broken submissions", () => {
    const e = make();
    const files = "abcdefgh";
    const pool = [...files].map((f) =>
      exercise({
        id: `p-${f}`,
        fen: `4k3/8/8/8/8/8/${files.indexOf(f) || ""}P${7 - files.indexOf(f) || ""}/4K3 w - - 0 1`,
        answer: { type: "move", solutions: [`${f}4`] },
        conceptIds: ["fork"],
      }),
    );
    const made = e.generateChallenge({ kind: "friend-match", seed: "s", difficulty: 1, pool });
    if (!made.ok) throw Error(made.error.detail);
    const id = made.value.items[0].id;
    const key = e.exportChallengeKey(made.value.id)?.key.exercises[0].exercise.answer;
    const move = key?.type === "move" ? key.solutions[0] : "";
    const score = (elapsedMs: number) => {
      const r = e.calculateChallengeScore({
        challengeId: made.value.id,
        submissions: [{ itemId: id, attempts: [{ moves: [move] }], elapsedMs, hintLevel: 0 }],
      });
      if (!r.ok) throw Error("score");
      return r.value;
    };
    expect(score(1000).points).toBeGreaterThan(0);
    expect(score(-5000).points).toBeLessThanOrEqual(score(1000).points);
    expect(score(-5000).elapsedMs).toBeGreaterThan(score(1000).elapsedMs);
    for (const submissions of [[null], [{ itemId: id }], [{ itemId: id, attempts: [null] }]])
      expect(
        code(e.calculateChallengeScore({ challengeId: made.value.id, submissions: bad(submissions) })),
      ).toBe("ok");
    expect(code(e.calculateChallengeScore({ challengeId: made.value.id, submissions: bad(undefined) }))).toBe(
      "invalid-input",
    );
  });
  it("keeps retries out of the score and pays XP once", () => {
    const event = (extra: Partial<LearningEvent>): LearningEvent => ({
      at: 1000,
      itemId: "i",
      conceptIds: ["fork"],
      position: "p",
      correct: true,
      hintLevel: 0,
      attempt: 1,
      context: "lesson",
      ...extra,
    });
    const events = [event({ correct: false }), ...Array.from({ length: 10 }, () => event({ attempt: 2 }))];
    expect(conceptMastery("fork", events, 2000).score).toBeLessThanOrEqual(0.5);
    const twice = [event({}), event({})];
    expect(twice.reduce((n, e) => n + creditedXp(e, twice), 0)).toBe(10);
  });
});
