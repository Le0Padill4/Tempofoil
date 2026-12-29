import { Chess, DEFAULT_POSITION } from "chess.js";
import { describe, expect, it } from "vitest";
import { createLearningEngine } from "../../src/application/pedagogy/learning-engine";
import type { EngineEvidence } from "../../src/domain/pedagogy/contracts";
import {
  detectInGame,
  detectMistakePatterns,
  type GameRecord,
  type MistakePattern,
  mistakePatterns,
  type MoveEvidence,
} from "../../src/domain/pedagogy/mistakes";
import { prepareAgainst } from "../../src/domain/pedagogy/opponent";
import { personalExercise } from "../../src/domain/pedagogy/personal";
import {
  analyzeRepertoire,
  repertoireExercises,
  transitionLessons,
} from "../../src/domain/pedagogy/repertoire";
import { catalogPort } from "../../src/infrastructure/pedagogy/catalog";

const fenAfter = (moves: string) => {
  const b = new Chess();
  for (const m of moves.split(" ").filter(Boolean)) b.move(m, { strict: true });
  return b.fen();
};
type Fixture = { moves: string; ply: number; color?: "w" | "b"; fen?: string; info: Partial<MoveEvidence> };
const record = (
  { moves, ply, color = "w", fen = DEFAULT_POSITION, info }: Fixture,
  id = "g",
): GameRecord => ({
  id,
  color,
  fen,
  moves: moves.split(" "),
  evidence: [{ ply, depth: 12, ...info }],
});
const quiet = "a3 e5 h3 d5 b3 Nf6 g3 Nc6 d3 Bc5 c3 O-O e3 Bf5 a4 Re8 h4 a6 Ra2 b6";
const fixtures: Partial<Record<MistakePattern, Fixture>> = {
  "hanging-piece": { moves: "e4 e5 Nf3 Nc6 Nxe5 Nxe5", ply: 4, info: { best: "Bb5", expectedLoss: 0.3 } },
  "poor-exchange": { moves: "e4 e5 Nf3 Nc6 Nxe5 Nxe5", ply: 4, info: { best: "Bb5", expectedLoss: 0.3 } },
  "ignored-threat": {
    moves: "e4 e5 Nf3 Nc6 Bc4 Nf6 Ng5 h6 a3 hxg5",
    ply: 8,
    info: { best: "Nxf7", expectedLoss: 0.3 },
  },
  "missed-tactic": {
    fen: "r3k3/8/8/1N6/8/8/8/4K3 w q - 0 1",
    moves: "Kd1",
    ply: 0,
    info: { best: "Nc7+", bestPV: ["Nc7+", "Kd7", "Nxa8"], expectedLoss: 0.5 },
  },
  "early-queen": { moves: "e4 c5 Qg4 Nf6 Qf3 Nc6", ply: 2, info: { best: "Nf3", expectedLoss: 0.08 } },
  "repeated-move": { moves: "e4 e5 Nc3 Nf6 Nb1 Nxe4", ply: 4, info: { best: "Nf3", expectedLoss: 0.08 } },
  "neglected-development": {
    moves: quiet,
    ply: 18,
    info: { best: "Nf3", expectedLoss: 0.02, playedCp: -150 },
  },
  "weak-center": { moves: quiet, ply: 16, info: { best: "Nf3", expectedLoss: 0.02, playedCp: -120 } },
  "delayed-king-safety": {
    moves: "e4 e5 Nf3 Nc6 Bc4 Nf6 d3 d5 exd5 Nxd5 a3 Be7 h3 O-O Nxe5",
    ply: 14,
    info: { best: "O-O", expectedLoss: 0.2, playedPV: ["Nxe5", "Nxe5", "a4", "Bb4+"] },
  },
  "pawn-weakness": {
    fen: "3r2k1/5ppp/2p5/8/2PP4/8/5PPP/3R2K1 w - - 0 1",
    moves: "c5",
    ply: 0,
    info: { best: "Kf1", expectedLoss: 0.07 },
  },
  "defensive-error": {
    moves: "e4 e5 Qh5 Nc6 Bc4 a6 Qxf7#",
    color: "b",
    ply: 5,
    info: { best: "g6", expectedLoss: 0.5, cp: 0, playedCp: 9999 },
  },
  "endgame-conversion": {
    fen: "8/5pk1/8/3P4/8/8/5PK1/8 w - - 0 1",
    moves: "f4",
    ply: 0,
    info: { best: "d6", expectedLoss: 0.4, cp: 300, playedCp: 0 },
  },
  "missed-mate": { moves: "e4 e5 Bc4 Nc6 Qh5 Nf6 Qd1", ply: 6, info: {} },
};
const found = (f: Fixture) =>
  detectInGame(record(f))
    .filter((x) => x.ply === f.ply)
    .map((x) => x.pattern);

describe("Mistake detectors", () => {
  it.each(mistakePatterns.map((p) => [p, fixtures[p] as Fixture] as const))("detects %s", (pattern, f) => {
    expect(found(f)).toContain(pattern);
  });
  it.each(
    mistakePatterns.filter((p) => p !== "missed-mate").map((p) => [p, fixtures[p] as Fixture] as const),
  )("stays silent on %s when the engine chose the same move", (pattern, f) => {
    const own = f.moves.split(" ")[f.ply];
    const info = { ...f.info, best: own, expectedLoss: 0, cp: 0, playedCp: 0 };
    expect(found({ ...f, info })).not.toContain(pattern);
  });
  it("needs a deep enough search for positional claims", () => {
    for (const p of ["early-queen", "repeated-move", "pawn-weakness", "endgame-conversion"] as const) {
      const f = fixtures[p] as Fixture;
      expect(found({ ...f, info: { ...f.info, depth: 4 } })).not.toContain(p);
    }
  });
  it("groups themes by game and exact repeats by position", () => {
    const f = fixtures["hanging-piece"] as Fixture;
    const games = ["1", "2", "3"].map((id) => record(f, id));
    const r = detectMistakePatterns([...games, games[0]]);
    expect(r.games).toBe(3);
    expect(r.themes.find((t) => t.pattern === "hanging-piece")).toMatchObject({
      games: 3,
      sample: "recurring",
    });
    expect(r.repeatedMoves[0]).toMatchObject({ san: "Nxe5", gameIds: ["1", "2", "3"] });
    expect(detectMistakePatterns(games.slice(0, 1)).themes[0].sample).toBe("small");
  });
  it("skips a game that cannot be replayed", () => {
    expect(detectInGame({ id: "x", color: "w", fen: DEFAULT_POSITION, moves: ["e4", "Kd4"] })).toEqual([]);
  });
});

describe("Personal exercises", () => {
  const game = record(fixtures["missed-tactic"] as Fixture);
  const evidence = (over: Partial<EngineEvidence> = {}): EngineEvidence => ({
    fen: game.fen,
    depth: 14,
    lines: [
      { san: "Nc7+", cp: 500, pv: ["Nc7+", "Kd7", "Nxa8", "Kd6"] },
      { san: "Kd1", cp: -400, pv: ["Kd1", "Ra1+"] },
    ],
    ...over,
  });
  it("creates one from a verified single solution", () => {
    const r = personalExercise(game, 0, evidence());
    expect(r).toMatchObject({ ok: true, exercise: { answer: { solutions: ["Nc7+"] }, evidence: "engine" } });
  });
  it.each([
    ["no-evidence", undefined],
    ["too-shallow", evidence({ depth: 5 })],
    [
      "ambiguous",
      evidence({
        lines: [0, 1, 2].map((i) => ({
          san: ["Nc7+", "Nd6+", "Nd4"][i],
          cp: 500,
          pv: [["Nc7+", "Nd6+", "Nd4"][i]],
        })),
      }),
    ],
  ])("refuses with %s", (reason, e) => {
    expect(personalExercise(game, 0, e)).toEqual({ ok: false, reason });
  });
  it("refuses opponent moves and broken games", () => {
    expect(personalExercise({ ...game, color: "b" }, 0)).toEqual({ ok: false, reason: "not-your-move" });
    expect(personalExercise(game, 9)).toEqual({ ok: false, reason: "illegal-game" });
  });
});

describe("Repertoire", () => {
  const lines = [
    { id: "it", name: "Italiana", color: "w" as const, moves: "e4 e5 Nf3 Nc6 Bc4 Bc5 c3".split(" ") },
    { id: "pt", name: "Petrov", color: "w" as const, moves: "e4 e5 Nf3 Nf6 Nxe5".split(" ") },
  ];
  const observed = [
    { fen: fenAfter("e4"), san: "c5", games: 7 },
    { fen: fenAfter("e4"), san: "e5", games: 3 },
  ];
  it("keeps observed frequency apart from the catalog", () => {
    const r = analyzeRepertoire(lines, "w", catalogPort.replies, observed);
    expect(r.gaps[0]).toMatchObject({ reply: "c5", observed: 7 });
    expect(r.observedCoverage).toEqual({ prepared: 3, total: 10 });
    const theory = r.gaps.find((g) => g.reply === "e6" && g.depth === 2);
    expect(theory).toMatchObject({ observed: 0 });
    expect(theory?.reasons[0].es).toContain("no mide su popularidad");
    expect(r.branchPoints.some((b) => b.replies.includes("Nc6") && b.replies.includes("Nf6"))).toBe(true);
  });
  it("finds forgotten decisions and builds an exercise for them", () => {
    const position = fenAfter("e4 e5 Nf3 Nc6").split(" ").slice(0, 4).join(" ");
    const event = {
      itemId: "x",
      conceptIds: [],
      position,
      correct: false,
      hintLevel: 0 as const,
      attempt: 1,
      context: "review" as const,
    };
    const r = analyzeRepertoire(
      lines,
      "w",
      () => [],
      [],
      [
        { ...event, at: 1 },
        { ...event, at: 2 },
      ],
    );
    expect(r.forgotten[0]).toMatchObject({ san: ["Bc4"], misses: 2 });
    const [q] = repertoireExercises(lines, "w", r.forgotten[0].fen);
    expect(q.answer).toMatchObject({ solutions: ["Bc4"] });
    expect(q.objective.es).not.toMatch(/Bc4|Ac4/);
  });
  it("gives a task for the end of every saved line", () => {
    const t = transitionLessons(lines, "w", [], () => undefined);
    expect(t.map((x) => x.line)).toEqual(["it", "pt"]);
    expect(t.every((x) => x.provenance === "board" && x.task.es.length > 20)).toBe(true);
  });
  it("prepares against an opponent from public games and says how small the sample is", () => {
    const games = [
      { id: "1", color: "b" as const, moves: "e4 c5 Nf3".split(" ") },
      { id: "2", color: "b" as const, moves: "e4 e5 Nf3 Nc6 Bb5".split(" ") },
      { id: "3", color: "b" as const, moves: "e4 c5 Nc3".split(" ") },
      { id: "4", color: "w" as const, moves: "d4 d5".split(" ") },
    ];
    const r = prepareAgainst(lines, "w", games, catalogPort.replies);
    expect(r.games).toBe(3);
    expect(r.unprepared[0]).toMatchObject({ reply: "c5", games: 2, reached: 3, confidence: "tentative" });
    expect(r.habits.find((h) => h.reply === "Nc6")?.answers).toEqual(["Bc4"]);
    expect(r.note.es).toContain("3 partidas");
    expect(prepareAgainst(lines, "w", []).habits).toEqual([]);
  });
  it("answers through the facade with empty input", () => {
    const engine = createLearningEngine({
      content: { concepts: [], openings: [], lessons: [], evidence: {} },
    });
    expect(engine.analyzeRepertoireCoverage({ lines: [], color: "w" })).toMatchObject({
      ok: true,
      value: { gaps: [], decisions: 0 },
    });
    expect(engine.recommendOpeningPreparation({ lines: [], color: "b" })).toMatchObject({
      ok: true,
      value: { exercises: [] },
    });
    expect(engine.recommendNextLesson({ elo: 1200, now: 1 })).toEqual({
      ok: true,
      value: { lessons: [], concepts: [] },
    });
    expect(engine.generateLesson({ lessonId: "none" })).toMatchObject({
      ok: false,
      error: { code: "not-found" },
    });
  });
});
