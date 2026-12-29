import { Chess } from "chess.js";
import { describe, it, expect } from "vitest";
import { explainMove, formatLesson, planFor, validateExplanation } from "../src/domain/understanding";

function last(path: string, extra = "", elo = 1200) {
  const b = new Chess();
  const words = path.split(" ");
  const san = words.pop();
  if (!san) throw Error("No move");
  for (const s of words) b.move(s, { strict: true });
  const input = { fen: b.fen(), san, continuation: extra ? extra.split(" ") : [], history: words, elo };
  const lesson = explainMove(input);
  expect(validateExplanation(input, lesson)).toEqual([]);
  return lesson;
}

describe("A–E · concrete instruction with no remote dependency", () => {
  const open = "e4 e5 Nf3 Nc6",
    piano = open + " Bc4 Bc5",
    advance = piano + " c3 Nf6 d4 exd4 cxd4";
  it("A · explains the check, both blocks and the isolated center", () => {
    expect(last(piano + " c3").es.brief).toContain("cxd4");
    expect(last(piano + " c3 Nf6 d4").facts.attacked).toContain("c5");
    expect(last(advance).es.brief).toContain("b4");
    expect(last(advance + " Bb4+").es.brief).toContain("b4–c3–d2–e1");
    const block = last(advance + " Bb4+ Bd2");
    expect(block.es.brief).toContain("interpone");
    expect(block.facts.inCheck).toBe(true);
    const pin = last(advance + " Bb4+ Nc3", "Nxe4 O-O Bxc3 d5");
    expect(pin.facts.pinnedBy).toContain("b4");
    expect(pin.concepts).toContain("absolute-pin");
    const b = new Chess(pin.facts.after);
    b.move("Nxe4");
    expect(b.moves()).not.toContain("Nxe4");
    const breakPoint = last(advance + " Bb4+ Bd2 Bxd2+ Nbxd2 d5", "exd5 Nxd5 O-O");
    expect(breakPoint.facts.attacked).toEqual(expect.arrayContaining(["c4", "e4"]));
    expect(breakPoint.es.brief).toContain("aislado");
  });
  it("B · accepts the Spanish idea without naming the Italian solution", () => {
    const x = last(open + " Bb5");
    expect(x.es.brief).toContain("española");
    expect(x.en.brief).toContain("Spanish");
    expect(JSON.stringify([x.es, x.en])).not.toMatch(/[AB]c4/);
  });
  it("C and D · unique plans for Sicilian and Caro branches in both languages", () => {
    const sicilian = [
      "Najdorf Variation",
      "Dragon Variation",
      "Accelerated Dragon",
      "Classical Variation",
      "Scheveningen Variation",
      "Lasker-Pelikan Variation, Sveshnikov Variation",
      "Alapin Variation",
      "Smith-Morra Gambit Accepted",
      "Closed, Anti-Sveshnikov Variation",
    ];
    const caro = [
      "Advance Variation",
      "Exchange Variation",
      "Classical Variation",
      "Panov Attack",
      "Fantasy Variation",
    ];
    const plans = [
      ...sicilian.map((s) => planFor("Sicilian Defense: " + s)),
      ...caro.map((s) => planFor("Caro-Kann Defense: " + s)),
    ];
    expect(new Set(plans.map((p) => p?.id)).size).toBe(14);
    for (const p of plans) {
      expect(p?.es.length).toBeGreaterThan(90);
      expect(p?.en.length).toBeGreaterThan(90);
    }
    const a = last("e4 c6 d4 d5 e5"),
      b = last("d4 d5 e4 c6 e5");
    expect(a.es.brief).toBe(b.es.brief);
    expect(a.facts.after).toBe(b.facts.after);
  });
  it("E · separates missed mate from Qd1 and identifies the defender preventing Kxf7", () => {
    const path = "e4 e5 Bc4 Nc6 Qh5 Nf6 ";
    const recorded = last(path + "Qd1");
    const missed = last(path + "Qxf7#");
    expect(recorded.facts.san).toBe("Qd1");
    expect(recorded.facts.matingAlternatives).toContain("Qxf7#");
    expect(missed.facts.mate).toBe(true);
    expect(missed.es.brief).toMatch(/alfil de c4.*no puede capturar/);
    expect(new Chess(missed.facts.after).moves()).toEqual([]);
  });
  it("directs the learner to earlier choices when there is only one legal reply and it leads to mate", () => {
    const forced = last("e4 e5 Nf3 d6 Bc4 Bg4 Nc3 g6 Nxe5 Bxd1 Bxf7+ Ke7", "Nd5#");
    expect(forced.facts.forced).toBe(true);
    expect(forced.es.deep).toContain("retroceder");
    expect(forced.en.deep).toContain("earlier turn");
    expect(forced.en.deep).not.toContain("before Ke7");
    expect(forced.es.remember).toContain("turno anterior");
    const captured = last("e4 e5 Nf3 d6 Bc4 Bg4 Nc3 g6 Nxe5", "Bxd1 Bxf7+");
    expect(
      validateExplanation(
        { fen: captured.facts.fen, san: "Nxe5", continuation: ["Bxd1", "Bxf7+"] },
        captured,
      ),
    ).toEqual([]);
  });
  it("verifies en passant, castling, promotion and stalemate", () => {
    expect(last("e4 a6 e5 d5 exd6").facts.capturedAt).toBe("d5");
    expect(last("e4 e5 Nf3 Nc6 Bc4 Nf6 O-O").concepts).toContain("castling");
    const p = { fen: "8/k1P5/2K5/8/8/8/8/8 w - - 0 1", san: "c8=Q" };
    const x = explainMove(p);
    expect(x.facts.stalemate).toBe(true);
    expect(validateExplanation(p, x)).toEqual([]);
    expect(explainMove({ ...p, san: "c8=R" }).facts.stalemate).toBe(false);
  });
  it("rejects invalid continuations, unsupported attacks and material claims", () => {
    const input = { fen: new Chess().fen(), san: "e4" };
    expect(() => explainMove({ ...input, san: "--" })).toThrow();
    expect(() => explainMove({ ...input, continuation: ["e4"] })).toThrow();
    const x = structuredClone(explainMove(input));
    x.facts.result.advantage = 99;
    x.facts.attacked.push("a1");
    x.facts.defended.push("b8");
    x.en.brief = x.es.brief;
    expect(validateExplanation(input, x)).toEqual(
      expect.arrayContaining(["translation-brief", "material", "attack", "defense"]),
    );
  });
  it("adapts the calculation horizon and converts SAN correctly across notation preferences", () => {
    const line = "Nc6 Bc4 Bc5 c3 Nf6 d4";
    expect(last("e4 e5 Nf3", line, 850).facts.line).toHaveLength(2);
    expect(last("e4 e5 Nf3", line, 1750).facts.line).toHaveLength(6);
    expect(formatLesson("Re1 Txh8+ c8=D", "es", "en")).toBe("Ke1 Rxh8+ c8=Q");
  });
});
