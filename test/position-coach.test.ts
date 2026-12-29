import { Chess, DEFAULT_POSITION } from "chess.js";
import { test, expect } from "vitest";
import { type CoachInput, levelFor, positionCoach } from "../src/application/position-coach";
import { type Evaluation, type Score, assess } from "../src/domain/analysis";

// Scores are synthetic and isolate UI evidence handling. Legality and terminal
// outcomes are always established by the real rules engine.
function replay(path: string, fen = DEFAULT_POSITION) {
  const b = new Chess(fen);
  return path
    .split(" ")
    .filter(Boolean)
    .map((s) => b.move(s, { strict: true }));
}
function search(fen: string, path: string, score: Score = { cp: 0 }, depth = 18): Evaluation {
  const pv = path.split(" ");
  const head = new Chess(fen).move(pv[0], { strict: true });
  return { depth, ...score, lines: [{ ...score, san: head.san, uci: head.lan, pv }] };
}
function decision(fen: string, path: string, root = search(fen, path), played: Score = root): CoachInput {
  const step = new Chess(fen).move(path.split(" ")[0]);
  return {
    move: assess(step, 1, root, played, false, {
      checked: true,
      stability: "consistent",
      playedPV: path.split(" "),
    }),
    root,
    lang: "es",
  };
}
const beforeMate = "e4 e5 Bc4 Nc6 Qh5 Nf6";
const position = replay(beforeMate).at(-1)?.after ?? "";
const win = search(position, "Qxf7#", { cp: 10000, mate: 1 });
test("identifies why the bishop matters without attaching an engine reply to the real game", () => {
  const input = {
    ...decision(position, "Qd1 Nxe4", win, { cp: -25 }),
    history: beforeMate.split(" "),
    recorded: ["Qd1"],
  };
  const raw = structuredClone(input);
  const lesson = positionCoach(input);
  expect(lesson.brief).toMatch(/f6.*caballo.*dama.*h5.*Dd1.*mate.*Dxf7#/);
  expect(lesson.why).toMatch(/alfil de c4.*f7.*rey de e8.*capturar.*bloquear.*escape/);
  expect(lesson.best).toEqual(["Qxf7#"]);
  expect(lesson.played).toEqual(["Qd1", "Nxe4"]);
  expect(lesson.evidence?.lines.record.moves).toEqual(["Qd1"]);
  const q = lesson.questions.find((q) => q.id === "defense");
  expect(q?.arrows.map((a) => [a.from, a.to, a.kind])).toEqual([
    ["c4", "f7", "defense"],
    ["f7", "e8", "threat"],
  ]);
  expect(new Chess(q?.fen).isCheckmate()).toBe(true);
  expect(lesson.questions.find((q) => q.id === "reply")?.answer).toContain(
    "La partida no registra respuesta.",
  );
  const english = positionCoach({ ...input, lang: "en" });
  expect(english.why).toMatch(/bishop.*c4.*f7.*king.*cannot capture.*cannot be blocked/);
  expect(positionCoach({ ...input, notationLang: "en" }).brief).toContain("Qxf7#");
  expect(input).toEqual(raw);
});
test("drops malformed branches, incompatible depths and wrong-side histories", () => {
  const input = decision(position, "Qd1", win, { cp: 0 });
  expect(positionCoach({ ...input, root: { ...win, depth: 17 } }).best).toEqual([]);
  expect(positionCoach({ ...input, history: ["e4"] }).questions).toEqual([]);
  expect(positionCoach({ ...input, move: { ...input.move, color: "b" } }).questions).toEqual([]);
  const broken = decision(DEFAULT_POSITION, "e4 e5 Nf3 Nc6 Bc4 Bc5 a8=Q");
  expect(positionCoach(broken).best).toEqual([]);
  expect(positionCoach(broken).played).toEqual(["e4"]);
  const early = positionCoach({ ...input, move: { ...input.move, grade: "uncertain" } });
  expect(early.brief).toMatch(/Faltan datos/);
  expect(early.questions.some((q) => q.id === "best")).toBe(false);
});
test.each([
  ["r3k2r/8/8/8/8/8/8/R3K2R w KQkq - 0 1", "O-O-O", "castling"],
  ["4k3/8/8/3pP3/8/8/8/4K3 w - d6 0 1", "exd6", "en-passant"],
  ["4k3/8/8/8/8/8/p6P/4K3 b - - 0 1", "a1=N", "promotion"],
  ["8/k1P5/2K5/8/8/8/8/8 w - - 0 1", "c8=Q", "stalemate"],
])("special moves replay %s", (fen, san, concept) => {
  const data = positionCoach(decision(fen, san));
  expect(data.best).toEqual([san]);
  expect(data.evidence?.best?.concepts).toContain(concept);
  expect(data.questions.every((q) => q.answer && !q.answer.includes("undefined"))).toBe(true);
});
test("cuts off after mate, stalemate, insufficient material and threefold repetition", () => {
  expect(positionCoach(decision(position, "Qxf7# Qe7")).best).toEqual(["Qxf7#"]);
  expect(positionCoach(decision("8/k1P5/2K5/8/8/8/8/8 w - - 0 1", "c8=Q Ka8")).best).toEqual(["c8=Q"]);
  expect(positionCoach(decision("4k3/8/8/8/8/8/p7/4K3 b - - 0 1", "a1=N Ke2")).best).toEqual(["a1=N"]);
  const prefix = replay("Nf3 Nf6 Ng1 Ng8 Nf3 Nf6 Ng1");
  const repeated = positionCoach({ ...decision(prefix[6].after, "Ng8 e4 e5"), prefix });
  expect(repeated.best).toEqual(["Ng8"]);
  expect(repeated.brief).toContain("tercera vez");
});
test("all immediate mates are valid, including a different queen destination", () => {
  const fen = "7k/5K2/6Q1/8/8/8/8/8 w - - 0 1";
  const root = search(fen, "Qg7#", { cp: 10000, mate: 1 });
  for (const move of ["Qg7#", "Qg8#", "Qh6#", "Qh5#"]) {
    const data = positionCoach(decision(fen, move, root));
    expect(data.brief).not.toContain("deja pasar");
    expect(data.evidence?.played.facts.mate).toBe(true);
  }
});
test("different-depth trial lines do not assert a matched score comparison", () => {
  const fen = new Chess().move("e4").after;
  const input = decision(fen, "c5 Nf3", search(fen, "e5 Nf3", { cp: -90 }), { cp: 0 });
  const option = search(fen, "c6 d4 d5", { cp: -84 });
  const same = positionCoach({ ...input, alternative: option });
  expect(same.alternative).toEqual(["c6", "d4", "d5"]);
  expect(same.evidence?.lines.loss).toBeGreaterThan(0.05);
  expect(same.evidence?.lines.trialEquivalent).toBe(true);
  expect(same.questions.find((q) => q.id === "counterfactual")?.answer).toContain("comparable");
  const other = positionCoach({ ...input, alternative: { ...option, depth: 8 } });
  expect(other.evidence?.lines.trialLoss).toBeUndefined();
  expect(other.questions.find((q) => q.id === "counterfactual")?.answer).toContain("No se puede medir");
  expect(other.questions.find((q) => q.id === "counterfactual")?.answer).not.toContain("porcentuales");
});
test("educational level changes demonstration length independently of recorded strength", () => {
  expect([799, 800, 1199, 1200, 1599, 1600, 1999, 2000].map(levelFor)).toEqual([
    "beginner",
    "developing",
    "developing",
    "intermediate",
    "intermediate",
    "advanced",
    "advanced",
    "expert",
  ]);
  const input = decision(DEFAULT_POSITION, "e4 e5 Nf3 Nc6 Bc4 Bc5");
  const short = positionCoach({ ...input, elo: 2300, level: "beginner" });
  expect(short.why).not.toContain("Cf3");
  expect(positionCoach({ ...input, elo: 700, level: "expert" }).deep).toContain("Ac5");
  expect(short.best).toHaveLength(6);
  expect(positionCoach({ ...input, elo: 1300 }).why).toContain("Cf3");
});
test("editorial context enriches the exact Italian position, not a different move order by title alone", () => {
  const fen = replay("e4 e5 Nf3 Nc6 Bc4 Bc5")[5].after;
  const data = positionCoach({
    ...decision(fen, "c3 Nf6 d4 exd4 cxd4"),
    opening: "Italian Game",
    deviation: "5.d4",
  });
  expect(data.brief).toMatch(/c3.*d4.*cxd4.*alfil de c5/);
  expect(data.questions.some((q) => q.id === "opening")).toBe(true);
  expect(data.questions.find((q) => q.id === "deviation")?.answer).toContain("no demuestra");
  expect(positionCoach(decision(DEFAULT_POSITION, "c3")).brief).not.toContain("alfil de c5");
});
