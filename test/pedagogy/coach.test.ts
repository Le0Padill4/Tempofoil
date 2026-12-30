import { Chess } from "chess.js";
import { describe, expect, it, vi } from "vitest";
import { createLearningEngine } from "../../src/application/pedagogy/learning-engine";
import { type CoachRequest, grounded, readIntent, readMove } from "../../src/domain/pedagogy/coach";
import type { EngineEvidence } from "../../src/domain/pedagogy/contracts";

const content = { concepts: [], openings: [], lessons: [], evidence: {} };
const engine = createLearningEngine({ content });
const fenAfter = (moves: string) => {
  const b = new Chess();
  for (const m of moves.split(" ")) b.move(m, { strict: true });
  return b.fen();
};
const ask = async (input: Parameters<typeof engine.askCoach>[0], e = engine) => {
  const r = await e.askCoach(input);
  if (!r.ok) throw Error(r.error.code);
  return r.value;
};

describe("Question reading", () => {
  it.each([
    ["¿Por qué esta jugada era mejor?", "why-better"],
    ["¿Qué pasa si juego otra cosa?", "what-if"],
    ["¿Qué amenaza mi rival?", "threat"],
    ["¿Cuál era el plan?", "plan"],
    ["¿Qué pieza debo mejorar?", "improve-piece"],
    ["¿Por qué perdí material?", "lost-material"],
    ["¿Qué casillas son importantes?", "important-squares"],
    ["¿Había otra jugada válida?", "alternatives"],
    ["¿Por qué se sacrificó esa pieza?", "sacrifice"],
    ["Explícamelo más sencillo", "simpler"],
    ["¿Qué debería estudiar después?", "next"],
    ["What is the threat?", "threat"],
    ["Why was it better?", "why-better"],
  ])("%s", (q, intent) => {
    expect(readIntent(q)).toBe(intent);
  });
  it("reads moves in Spanish and English notation", () => {
    const fen = fenAfter("e4 e5 Nf3 Nc6");
    expect(readMove("¿y si juego Ab5?", fen)).toBe("Bb5");
    expect(readMove("what if Bb5?", fen)).toBe("Bb5");
    expect(readMove("¿y si Cc3?", fen)).toBe("Nc3");
    expect(readMove("¿y si Dh5?", fen)).toBeUndefined();
  });
});

describe("Local coach", () => {
  it("names a real threat with its evidence", async () => {
    const a = await ask({ fen: fenAfter("e4 e5 Qh5 Nc6 Bc4"), elo: 1200, intent: "threat" });
    expect(a.short.es).toContain("Dxf7#");
    expect(a).toMatchObject({ confidence: "exact", source: "local" });
    expect(a.evidence[0].line).toEqual(["Qxf7#"]);
  });
  it("says that analysis is missing instead of inventing one", async () => {
    const fen = fenAfter("e4 e5");
    for (const intent of ["alternatives", "sacrifice"] as const)
      expect(await ask({ fen, elo: 1200, intent })).toMatchObject({ confidence: "none", continuation: [] });
  });
  it("explains lost material from the recorded moves", async () => {
    const history = "e4 e5 Nf3 Nc6 Bc4 Nf6 Ng5 h6 a3 hxg5".split(" ");
    const a = await ask({
      fen: fenAfter(history.join(" ")),
      history,
      student: "w",
      elo: 1200,
      intent: "lost-material",
    });
    expect(a.detailed.es).toContain("a3");
    expect(a.evidence[0]).toMatchObject({ fact: "material-loss", value: 3 });
  });
  it("lists alternatives that the engine really examined", async () => {
    const fen = fenAfter("e4 e5");
    const evidence: EngineEvidence = {
      fen,
      depth: 14,
      lines: [
        { san: "Nf3", cp: 30, pv: ["Nf3", "Nc6"] },
        { san: "Nc3", cp: 25, pv: ["Nc3", "Nf6"] },
        { san: "Qh5", cp: -60, pv: ["Qh5", "Nc6"] },
      ],
    };
    const a = await ask({ fen, elo: 1800, move: "Nf3", engine: evidence, intent: "alternatives" });
    expect(a.detailed.es).toContain("Cc3");
    expect(a.detailed.es).not.toContain("Dh5");
  });
  it("handles finished games, unknown questions and bad input", async () => {
    const mate = fenAfter("f3 e5 g4 Qh4#");
    expect((await ask({ fen: mate, elo: 900, intent: "plan" })).short.es).toContain("jaque mate");
    const odd = await ask({ fen: new Chess().fen(), elo: 900, question: "¿Te gusta el café?" });
    expect(odd.intent).toBe("unknown");
    expect(odd.suggestions?.length).toBeGreaterThan(0);
    expect(await engine.askCoach({ fen: "nope", elo: 900, intent: "plan" })).toMatchObject({
      ok: false,
      error: { code: "unsupported-position" },
    });
    expect(await engine.askCoach({ fen: mate, elo: 900 })).toMatchObject({
      ok: false,
      error: { code: "invalid-input" },
    });
  });
});

describe("Optional provider", () => {
  const fen = fenAfter("e4 e5 Qh5 Nc6 Bc4");
  const input = { fen, elo: 1200, question: "¿Qué amenaza mi rival?" };
  const withProvider = (complete: (r: CoachRequest) => Promise<string>, providerTimeoutMs = 50) =>
    createLearningEngine({ content, provider: { name: "test", complete }, providerTimeoutMs });

  it("is never called without consent", async () => {
    const complete = vi.fn(async () => "x");
    expect((await ask(input, withProvider(complete))).source).toBe("local");
    expect(complete).not.toHaveBeenCalled();
  });
  it("sends the position and facts, and no game history", async () => {
    const complete = vi.fn(async (_: CoachRequest) => "Cuidado con Dxf7#.");
    const a = await ask(
      { ...input, history: "e4 e5 Qh5 Nc6 Bc4".split(" "), allowExternal: true },
      withProvider(complete),
    );
    expect(a).toMatchObject({ source: "provider", rewritten: "Cuidado con Dxf7#." });
    expect(Object.keys(complete.mock.calls[0][0]).sort()).toEqual([
      "facts",
      "fen",
      "lang",
      "level",
      "question",
    ]);
  });
  it("discards invented moves and survives failures and timeouts", async () => {
    const bad = [
      async () => "Juega Axf7+ y ganas.",
      async () => "",
      async () => Promise.reject(Error("offline")),
      () => new Promise<string>(() => {}),
    ];
    for (const complete of bad) {
      const a = await ask({ ...input, allowExternal: true }, withProvider(complete));
      expect(a.source).toBe("local");
      expect(a.rewritten).toBeUndefined();
      expect(a.short.es).toContain("Dxf7#");
    }
  });
  it("accepts prose without moves", () => {
    const facts = {
      short: { en: "Watch Qxf7#.", es: "Vigila Dxf7#." },
      detailed: { en: "", es: "" },
      conceptIds: [],
      continuation: [],
      evidence: [],
      confidence: "exact" as const,
    };
    expect(grounded("Mira la casilla f7.", facts)).toBe(true);
    expect(grounded("Vigila Qxf7#.", facts)).toBe(true);
    expect(grounded("Mejor Nf3.", facts)).toBe(false);
  });
});
