import { Chess } from "chess.js";
import { describe, expect, it } from "vitest";
import { createLearningEngine } from "../../src/application/pedagogy/learning-engine";
import type { EngineEvidence } from "../../src/domain/pedagogy/contracts";
import type { EducationalExercise } from "../../src/domain/pedagogy/exercise";
import { hintFor, hintsUpTo, leaksMove } from "../../src/domain/pedagogy/hints";
import { detectInGame } from "../../src/domain/pedagogy/mistakes";
import { fitsBoard } from "../../src/domain/pedagogy/opening-lesson";
import { catalogPort } from "../../src/infrastructure/pedagogy/catalog";

const fenAfter = (moves: string) => {
  const b = new Chess();
  for (const m of moves.split(" ").filter(Boolean)) b.move(m, { strict: true });
  return b.fen();
};
const engine = createLearningEngine({
  content: { concepts: [], openings: [], lessons: [], evidence: {} },
  catalog: catalogPort,
});
const value = <T>(r: { ok: true; value: T } | { ok: false; error: unknown }): T => {
  if (!r.ok) throw Error(JSON.stringify(r.error));
  return r.value;
};
const italian = {
  goal: { en: "Develop a bishop so that it aims at f7.", es: "Desarrolla un alfil para que apunte a f7." },
  solutions: ["Bc4"],
  conceptIds: ["piece-development"],
  opening: { en: "Italian Game", es: "Partida italiana" },
};
const italianFen = fenAfter("e4 e5 Nf3 Nc6");

describe("Italian objective", () => {
  it("accepts Bb5 as a sound move that leaves the objective pending", () => {
    const r = value(
      engine.evaluateStudentMove({ fen: italianFen, move: "Bb5", objective: italian, elo: 1200 }),
    );
    const f = r.feedback;
    expect(f).toMatchObject({
      legal: true,
      soundness: "sound",
      satisfiesObjective: false,
      classification: "different-opening",
      retryAllowed: true,
      creditsMastery: false,
    });
    expect(f?.opening?.en).toContain("Ruy Lopez");
    expect(f?.shortExplanation.es).toContain("alternativa válida");
    // The pending answer stays hidden in every field of the response.
    expect(JSON.stringify(r)).not.toMatch(/Bc4|Ac4|f1c4/);
  });
  it("credits Bc4 and explains f7 and the diagonal", () => {
    const r = value(
      engine.evaluateStudentMove({ fen: italianFen, move: "Bc4", objective: italian, elo: 1200 }),
    );
    expect(r.correct).toBe(true);
    expect(r.creditsMastery).toBe(true);
    expect(r.feedback?.classification).toBe("intended");
    expect(r.feedback?.detailedExplanation?.es).toContain("f7");
    expect(r.feedback?.relevantSquares).toContain("c4");
    expect(r.feedback?.arrows.some((a) => a.from === "c4" && a.to === "f7")).toBe(true);
  });
  it("gives no mastery after a hint or an earlier miss", () => {
    const base = { fen: italianFen, move: "Bc4", objective: italian, elo: 1200 };
    expect(value(engine.evaluateStudentMove({ ...base, hintLevel: 2 })).creditsMastery).toBe(false);
    expect(value(engine.evaluateStudentMove({ ...base, priorAttempts: 1 })).creditsMastery).toBe(false);
  });
});

describe("Missed mate", () => {
  const moves = "e4 e5 Bc4 Nc6 Qh5 Nf6 Qd1".split(" ");
  const game = { id: "g1", color: "w" as const, fen: new Chess().fen(), moves };
  it("finds the mate, builds an exercise and never edits the game", () => {
    const copy = structuredClone(game);
    Object.freeze(game.moves);
    const findings = detectInGame(game);
    expect(findings.map((f) => f.pattern)).toEqual(["missed-mate"]);
    expect(findings[0]).toMatchObject({ ply: 6, confidence: 1, san: "Qd1" });
    const { exercise } = value(engine.generatePersonalExercise({ game, ply: 6 }));
    expect(JSON.stringify(exercise)).not.toMatch(/Qxf7|Dxf7/);
    const wrong = value(
      engine.evaluateStudentMove({ exerciseId: exercise.id, answer: { move: "Qd1" }, elo: 900 }),
    );
    expect(wrong.feedback?.classification).toBe("missed-opportunity");
    expect(wrong.retryAllowed).toBe(true);
    expect(JSON.stringify(wrong)).not.toMatch(/xf7/);
    const right = value(
      engine.evaluateStudentMove({ exerciseId: exercise.id, answer: { move: "Qxf7#" }, elo: 900 }),
    );
    expect(right).toMatchObject({ correct: true, complete: true });
    expect(game).toEqual(copy);
  });
});

describe("Principles are not rules", () => {
  const start = new Chess().fen();
  it("does not report a queen that wins material or mates", () => {
    // Scholar's mate: the early queen is simply right.
    const game = {
      id: "a",
      color: "w" as const,
      fen: start,
      moves: "e4 e5 Bc4 Nc6 Qh5 Nf6 Qxf7#".split(" "),
    };
    expect(detectInGame(game)).toEqual([]);
  });
  it("does not report an early queen that the engine also chose", () => {
    const moves = "e4 d5 exd5 Qxd5 Nc3 Qa5".split(" ");
    const evidence = [3, 5].map((ply) => ({ ply, best: moves[ply], expectedLoss: 0, depth: 12 }));
    expect(detectInGame({ id: "b", color: "b", fen: start, moves, evidence })).toEqual([]);
  });
  it("does not report a repeated knight move when the knight was attacked", () => {
    const moves = "e4 Nf6 e5 Nd5 d4 d6".split(" ");
    const evidence = [{ ply: 3, best: "Ng8", expectedLoss: 0.06, depth: 12 }];
    expect(detectInGame({ id: "c", color: "b", fen: start, moves, evidence })).toEqual([]);
  });
  it("does not report a forced king move", () => {
    const fen = "4k3/8/8/8/8/8/4q3/4K3 w - - 0 1";
    const only = new Chess(fen).moves();
    expect(only).toEqual(["Kxe2"]);
    expect(detectInGame({ id: "d", color: "w", fen, moves: only })).toEqual([]);
  });
});

const fork: EducationalExercise = {
  id: "fork-1",
  version: 1,
  kind: "single",
  fen: "r3k3/8/8/1N6/8/8/8/4K3 w q - 0 1",
  orientation: "w",
  objective: { en: "Attack two pieces at once.", es: "Ataca dos piezas a la vez." },
  conceptIds: ["fork"],
  answer: { type: "move", solutions: ["Nc7+"] },
  alternatives: [],
  explanation: { en: "The knight attacks king and rook.", es: "El caballo ataca rey y torre." },
  difficulty: 1,
  evidence: "board",
  source: { type: "academy", ref: "fork" },
};
describe("Progressive hints", () => {
  it("adds information one step at a time", () => {
    const [one, two, three, four] = hintsUpTo(fork, 4);
    const move = new Chess(fork.fen).move("Nc7+");
    expect(one.squares).toEqual([]);
    expect(one.arrows).toEqual([]);
    expect(leaksMove(one.text, move)).toBe(false);
    expect(two.squares).toEqual(["b5"]);
    expect(JSON.stringify(two)).not.toContain("c7");
    expect(three.san).toBeUndefined();
    expect(leaksMove(three.text, move)).toBe(false);
    expect(four.san).toBe("Nc7+");
    expect(four.text.es).toContain("Cc7+");
  });
  it("never returns later levels through the API", () => {
    engine.restoreExercise(fork);
    const r = value(engine.generateHint({ exerciseId: fork.id, level: 1 }));
    expect(r.level).toBe(1);
    expect(JSON.stringify(r)).not.toMatch(/c7|b5/);
    expect(hintFor(fork, 2).san).toBeUndefined();
  });
});

describe("Equivalent solutions", () => {
  it("credits every mate of a mate exercise", () => {
    const fen = "6k1/5ppp/8/8/8/8/8/K2RR3 w - - 0 1";
    const objective = { goal: italian.goal, solutions: ["Rd8#"], conceptIds: ["back-rank"] };
    const r = value(engine.evaluateStudentMove({ fen, move: "Re8#", objective, elo: 1200 }));
    expect(r).toMatchObject({ correct: true, creditsMastery: true });
  });
  it("credits an engine-equal move only when the objective allows it", () => {
    const fen = fenAfter("e4 e5");
    const evidence: EngineEvidence = {
      fen,
      depth: 14,
      lines: [
        { san: "Nf3", cp: 30, pv: ["Nf3", "Nc6"] },
        { san: "Nc3", cp: 28, pv: ["Nc3", "Nf6"] },
      ],
    };
    const objective = { goal: italian.goal, solutions: ["Nf3"], conceptIds: ["piece-development"] };
    const open = {
      fen,
      move: "Nc3",
      objective: { ...objective, acceptEquivalent: true },
      elo: 1200,
      engine: evidence,
    };
    expect(value(engine.evaluateStudentMove(open)).feedback?.classification).toBe("equivalent");
    const strict = value(engine.evaluateStudentMove({ ...open, objective }));
    expect(strict.correct).toBe(false);
    expect(strict.feedback?.soundness).toBe("sound");
  });
});

describe("Level adaptation", () => {
  it("says more to stronger players without changing the facts", () => {
    const fen = fenAfter("e4 e5 Nf3 Nc6 Bc4 Bc5");
    const out = [700, 1000, 1400, 1800, 2200].map((elo) =>
      value(engine.explainMove({ fen, move: "c3", elo })),
    );
    const sizes = out.map((e) => e.points.length);
    expect(sizes[0]).toBe(1);
    expect(sizes).toEqual(sizes.toSorted((l, r) => l - r));
    expect(new Set(out.map((e) => e.short.es)).size).toBe(1);
    expect(new Set(out.map((e) => e.detailed.es)).size).toBeGreaterThan(2);
  });
});

describe("Move orders", () => {
  it("names the same opening through a transposition", () => {
    const a = fenAfter("d4 Nf6 c4 e6 Nc3 d5");
    const b = fenAfter("c4 e6 Nc3 d5 d4 Nf6");
    expect(catalogPort.at(a)).toEqual(catalogPort.at(b));
    expect(catalogPort.at(a)?.name.en).toContain("Queen's Gambit");
  });
  it("shares repertoire knowledge between move orders", () => {
    const lines = [
      { id: "1", name: "A", color: "w" as const, moves: "d4 Nf6 c4 e6 Nc3 d5 Bg5".split(" ") },
      { id: "2", name: "B", color: "w" as const, moves: "c4 e6 Nc3 d5 d4 Nf6".split(" ") },
    ];
    const r = value(engine.analyzeRepertoireCoverage({ lines, color: "w" }));
    const shared = r.moveOrders.find((m) => m.orders.some((o) => o.endsWith("d4 Nf6")));
    expect(shared?.orders).toHaveLength(2);
  });
});

describe("Opening explanations", () => {
  const explain = (moves: string, move: string) =>
    value(engine.explainMove({ fen: fenAfter(moves), move, elo: 1200 }));
  it("says that a quiet pawn move prepares the central advance", () => {
    expect(explain("e4 e5 Nf3 Nc6 Bc4 Bc5", "c3").short.es).toBe("Apoya el avance d4.");
    expect(explain("e4", "e6").short.es).toBe("Apoya el avance d5.");
  });
  it("does not announce an advance that is no longer possible", () => {
    expect(explain("d4 d5 c4", "c6").detailed.es).not.toContain("Apoya el avance");
    expect(explain("e4", "c5").detailed.es).not.toContain("Apoya el avance");
  });
  it("does not report a threat that a pin has already answered", () => {
    const e = explain("d4 d5 c4 c6 Nf3 Nf6 Nc3 dxc4 a4 Bf5 Ne5 Nbd7 Nxc4 Qc7 g3 e5 dxe5 Nxe5", "Bf4");
    expect(e.detailed.es).toContain("clava");
    expect(e.detailed.es).not.toContain("No responde a la amenaza");
  });
  it("names the fork even when the king can take the knight", () => {
    const e = explain("e4 e5 Nf3 Nc6 Bc4 Nf6 Ng5 d5 exd5 Nxd5", "Nxf7");
    expect(e.short.es).toContain("la dama de d8 y la torre de h8");
  });
  it("names a threat made together with another piece", () => {
    const moves =
      "e4 e5 Nf3 Nc6 Bb5 a6 Ba4 Nf6 O-O Be7 Re1 b5 Bb3 O-O c3 d5 exd5 Nxd5 Nxe5 Nxe5 Rxe5 c6 d4 Bd6 Re1";
    expect(explain(moves, "Qh4").short.es).toBe("Amenaza Axh2+.");
  });
  it("does not send a piece to a square held by its own side", () => {
    for (const [moves, move] of [
      ["d4 Nf6 c4 g6 Nc3 Bg7 e4 d6 Nf3 O-O Be2 e5 O-O Nc6", "d5"],
      ["d4 Nf6 c4 g6 Nc3 Bg7 e4 d6 Nf3 O-O Be2 e5 O-O Nc6 d5 Ne7 Ne1", "Nd7"],
    ]) {
      const b = new Chess(fenAfter(moves));
      const color = b.turn();
      b.move(move);
      for (const [, list] of explain(moves, move).detailed.es.matchAll(/ahora llega a ([a-h1-8 y,]+)/g))
        for (const s of list.match(/[a-h][1-8]/g) ?? [])
          expect(b.get(s as "a1")?.color, `${move} ${s}`).not.toBe(color);
    }
  });
  it("drops a family note that names a piece the board does not have", () => {
    const note = { en: "It supports the knight on e4.", es: "Apoya al caballo de e4." };
    expect(fitsBoard(note, fenAfter("e4 e5 Nf3 Nf6 Nxe5 d6 Nf3 Nxe4"))).toBe(true);
    expect(fitsBoard(note, fenAfter("e4 e5 Nf3 Nf6"))).toBe(false);
  });
});
