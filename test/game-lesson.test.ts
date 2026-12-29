import { it, expect } from "vitest";
import { Chess } from "chess.js";
import { initial } from "../src/application/profile";
import { reviewPriorities, studiedDeparture } from "../src/application/game-lesson";
import { parseOne } from "../src/domain/pgn";
import { review } from "../src/domain/learning";
import { lesson } from "../src/domain/education";
import { replay } from "../src/domain/courses";
import { lessonLine, exact } from "../src/infrastructure/eco";
import { assess, ENGINE_VERSION, PRESETS, type Analysis, type Evaluation } from "../src/domain/analysis";
it("compares only visited exact decisions, treats another studied variation as known and separates seats", () => {
  const p = initial("es");
  const g = parseOne("1. e4 e5 2.Nf3 Nc6 3.Bb5 a6 1/2-1/2", "w");
  const played = replay(g.moves);
  const italian = lessonLine("f21db3f039822f3d");
  if (!italian) throw Error("Italian");
  const questions = lesson(italian, "w", "recall");
  const departure = () => studiedDeparture(g, played, p, lessonLine);
  p.study = review(p.study, questions[0], true, false, 1);
  expect(departure()).toBeUndefined();
  p.study = review(p.study, questions[2], true, false, 2);
  expect(departure()).toMatchObject({ index: 4, expected: { san: "Bc4" }, move: { san: "Bb5" } });
  expect(studiedDeparture({ ...g, color: "b" }, played, p, lessonLine)).toBeUndefined();
  expect(studiedDeparture({ ...g, provider: "demo" }, played, p, lessonLine)).toBeUndefined();
  const spanish = exact(g.moves).find((l) => l.moves.length === g.moves.length);
  if (!spanish) throw Error("Spanish");
  p.study = review(p.study, lesson(spanish, "w", "recall")[2], true, false, 3);
  expect(departure()).toBeUndefined();
});
it("matches the same Caro-Kann position after different move orders", () => {
  const p = initial("es");
  const g = parseOne("1.d4 d5 2.e4 c6 3.e5 Bf5 4.Nf3 1/2-1/2", "w");
  const line = exact("e4 c6 d4 d5 e5 Bf5".split(" ")).find((l) => l.moves.length > 6 && l.moves[6] !== "Nf3");
  if (!line) throw Error("Caro-Kann");
  const q = lesson(line, "w", "recall")[3];
  p.study = review(p.study, q, true, false, 1);
  expect(studiedDeparture(g, replay(g.moves), p, lessonLine)).toMatchObject({
    index: 6,
    expected: { san: q.solutions[0] },
  });
});
it("finds the first supported loss and counts only distinct analyzed games from the same perspective", () => {
  const p = initial("es");
  const game = parseOne("1.f3 e5 2.g4 Qh4# 0-1", "w");
  const played = replay(game.moves);
  const positions: Evaluation[] = played.map((move, i) => {
    const san = i === 2 ? "e4" : move.san;
    return {
      depth: 12,
      cp: 0,
      lines: [{ cp: 0, san, uci: new Chess(move.before).move(san).lan, pv: [san] }],
    };
  });
  const analysis: Analysis = {
    engine: ENGINE_VERSION,
    settings: PRESETS.standard,
    accuracy: { w: null, b: null },
    positions,
    moves: played.map((move, i) =>
      assess(move, i + 1, positions[i], i === 2 ? { cp: -1000, mate: -1 } : { cp: 0 }, false),
    ),
  };
  const extra = { ...game, id: "extra" };
  p.games = [
    game,
    extra,
    extra,
    { ...game, id: "demo", provider: "demo" },
    { ...game, id: "opposite", color: "b" },
  ];
  p.analyses = { [game.id]: analysis, extra: analysis, demo: analysis, opposite: analysis };
  expect(reviewPriorities(game, analysis, p)).toMatchObject({
    first: { ply: 3 },
    repeated: { move: { san: "g4" }, games: 2 },
  });
  expect(reviewPriorities(game, { ...analysis, positions: [] }, p).first).toBeUndefined();
  expect(
    reviewPriorities(game, { ...analysis, moves: analysis.moves.map((m) => ({ ...m, depth: 2 })) }, p).first,
  ).toBeUndefined();
});
