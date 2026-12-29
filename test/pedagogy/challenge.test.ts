import { Chess } from "chess.js";
import { describe, expect, it } from "vitest";
import {
  buildChallenge,
  type ChallengeKind,
  challengeKinds,
  challengeReview,
  compareScores,
  type GeneratedChallenge,
  type ItemSubmission,
  scoreChallenge,
} from "../../src/domain/pedagogy/challenge";
import type { EducationalExercise } from "../../src/domain/pedagogy/exercise";

const squares = ["a1", "b1", "c1", "d1", "e1", "f1", "h1", "a2", "b2", "c2", "d2", "e2"];
/** Back-rank mates that differ in the square of the white king. */
const pool: EducationalExercise[] = squares.flatMap((k, i) => {
  const b = new Chess();
  b.clear();
  b.put({ type: "k", color: "b" }, "g8");
  for (const s of ["f7", "g7", "h7"] as const) b.put({ type: "p", color: "b" }, s);
  b.put({ type: "r", color: "w" }, "a7");
  b.put({ type: "k", color: "w" }, k as "a1");
  const fen = b.fen();
  if (!new Chess(fen).moves().includes("Ra8#")) return [];
  return [
    {
      id: "mate-" + k,
      version: 1,
      kind: "single",
      fen,
      orientation: "w",
      objective: { en: "White to play and win.", es: "Juegan blancas y ganan." },
      conceptIds: ["back-rank"],
      answer: { type: "move", solutions: ["Ra8#"] },
      alternatives: [],
      idea: { en: "secret idea", es: "idea secreta" },
      explanation: { en: "secret explanation", es: "explicación secreta" },
      difficulty: ((i % 5) + 1) as 1,
      evidence: "exact",
      source: { type: "lichess", ref: "secret-ref" },
      stage: "assessment",
    },
  ];
});
const make = (seed = "s1", kind: ChallengeKind = "friend-match") => {
  const c = buildChallenge({ kind, seed, pool, difficulty: 2 });
  if (!c) throw Error("pool");
  return c;
};
const answers = (c: GeneratedChallenge, over: Partial<ItemSubmission> = {}): ItemSubmission[] =>
  c.key.exercises.map(({ itemId }) => ({
    itemId,
    attempts: [{ moves: ["Ra8#"] }],
    elapsedMs: 10000,
    hintLevel: 0,
    ...over,
  }));

describe("Challenges", () => {
  it("is reproducible and independent of the pool order", () => {
    const a = make();
    const b = buildChallenge({ kind: "friend-match", seed: "s1", pool: pool.toReversed(), difficulty: 2 });
    expect(b).toEqual(a);
    const ids = new Set(
      ["s1", "s2", "s3", "s4"].map((s) =>
        make(s)
          .definition.items.map((i) => i.fen)
          .join(),
      ),
    );
    expect(ids.size).toBeGreaterThan(1);
  });
  it("hides solutions, explanations, concepts and sources from the client", () => {
    const payload = JSON.stringify(make().definition);
    expect(payload).not.toMatch(/Ra8|secret|secreta|back-rank|solutions|correct|mate-/);
    expect(challengeReview(make().key)[0].answer).toMatchObject({ solutions: ["Ra8#"] });
  });
  it("scores from the key and ignores anything a client claims", () => {
    const c = make();
    const honest = scoreChallenge(c.definition, c.key, answers(c));
    expect(honest.solved).toBe(5);
    expect(honest.points).toBeGreaterThan(0);
    const cheated = answers(c, { attempts: [{ moves: ["Ra1"] }] }).map((s) => ({
      ...s,
      points: 999,
      solved: true,
      correct: true,
    }));
    expect(scoreChallenge(c.definition, c.key, cheated)).toMatchObject({ solved: 0, points: 0 });
    // A tampered definition does not change the policy.
    const inflated = {
      ...c.definition,
      secondsPerItem: 9999,
      scoring: { ...c.definition.scoring, base: [1e6, 1e6, 1e6, 1e6, 1e6] as const },
    };
    expect(scoreChallenge(inflated, c.key, answers(c))).toEqual(honest);
  });
  it("applies time, attempts and hints deterministically", () => {
    const c = make();
    const at = (o: Partial<ItemSubmission>) => scoreChallenge(c.definition, c.key, answers(c, o)).points;
    expect(at({ elapsedMs: 1000 })).toBeGreaterThan(at({ elapsedMs: 59000 }));
    expect(at({ elapsedMs: 60001 })).toBe(0);
    expect(at({ hintLevel: 1 })).toBe(0);
    // One attempt is allowed here, so a later correct one does not count.
    expect(at({ attempts: [{ moves: ["Ra1"] }, { moves: ["Ra8#"] }] })).toBe(0);
    expect(at({ elapsedMs: Number.NaN })).toBe(at({ elapsedMs: 60000 }));
    expect(scoreChallenge(c.definition, c.key, [])).toMatchObject({ solved: 0, points: 0 });
    const daily = make("d", "daily-tactic");
    const full = scoreChallenge(daily.definition, daily.key, answers(daily)).points;
    const helped = scoreChallenge(daily.definition, daily.key, answers(daily, { hintLevel: 1 })).points;
    const second = scoreChallenge(
      daily.definition,
      daily.key,
      answers(daily, { attempts: [{ moves: ["Ra1"] }, { moves: ["Ra8#"] }] }),
    ).points;
    expect(full).toBeGreaterThan(helped);
    expect(helped).toBeGreaterThan(0);
    expect(second).toBeLessThan(full);
  });
  it("ranks with tie-breaks and keeps a real tie", () => {
    const c = make();
    const a = scoreChallenge(c.definition, c.key, answers(c));
    expect(compareScores(a, structuredClone(a))).toBe(0);
    expect(compareScores({ ...a, elapsedMs: a.elapsedMs - 1 }, a)).toBeLessThan(0);
    expect(compareScores(a, { ...a, points: a.points + 1 })).toBeGreaterThan(0);
    expect(() => compareScores(a, { ...a, challengeId: "x" })).toThrow();
    const other = make("s2");
    expect(() => scoreChallenge(other.definition, c.key, [])).toThrow();
  });
  it("refuses a pool that is too small or has the wrong material", () => {
    expect(
      buildChallenge({ kind: "friend-match", seed: "a", pool: pool.slice(0, 2), difficulty: 1 }),
    ).toBeUndefined();
    expect(buildChallenge({ kind: "endgame", seed: "a", pool, difficulty: 1 })).toBeUndefined();
    expect(challengeKinds).toHaveLength(10);
  });
});
