import { reviewFrame, evaluationHistory } from "../src/application/game-review";
import { reviewAdvice } from "../src/domain/review-facts";
import { Worker as Thread } from "node:worker_threads";
import { Chess } from "chess.js";
import { expect, test } from "vitest";
import { Engine, parseInfo } from "../src/infrastructure/engine";
import { analysisSchema, BATCH_SETTINGS, CLASSIFIER_VERSION, PRESETS } from "../src/domain/analysis";

// Same packaged WASM as the browser. Only bridge the difference in message delivery.
function harness() {
  const commands: string[] = [];
  let stopped = 0;
  const engine = new Engine(() => {
    const native = new Thread(
      `
   const {parentPort}=require('node:worker_threads')
   const sf=require('stockfish')('lite-single')
   sf.listener=line=>parentPort.postMessage(line)
   parentPort.on('message',msg=>sf.processCommand(msg))
  `,
      { eval: true },
    );
    native.on("message", (line) => proxy.onmessage?.({ data: line } as MessageEvent));
    const proxy = {
      onmessage: null as null | ((ev: MessageEvent) => void),
      postMessage(msg: string) {
        commands.push(msg);
        native.postMessage(msg);
      },
      terminate() {
        stopped++;
        void native.terminate();
      },
    };
    return proxy as unknown as Worker;
  });
  return { engine, commands, stopped: () => stopped };
}
const start = new Chess().fen();
const mates = ["f3", "e5", "g4", "Qh4#"];

test("reject UCI bounds and normalize signed score/mate", () => {
  expect(parseInfo("info depth 5 seldepth 6 multipv 1 score cp -31 nodes 122 pv d7d5", "b")?.line.cp).toBe(
    31,
  );
  expect(parseInfo("info depth 10 seldepth 7 multipv 1 score mate 2 nodes 32 pv h4f2", "b")?.line.mate).toBe(
    -2,
  );
  expect(
    parseInfo("info depth 6 seldepth 7 multipv 1 score cp 11 upperbound nodes 345 pv e2e4", "w"),
  ).toBeUndefined();
});
test("real NNUE game review, legal lines, mate loss, exact cache hits and changed settings", async () => {
  const { engine, commands, stopped } = harness();
  try {
    const progress: number[] = [];
    const settings = { ...PRESETS.quick, timeMs: 500, multiPV: 2 };
    const report = await engine.analyze(start, mates, settings, (n) => progress.push(n));
    expect(progress).toEqual([0, 1, 2, 3, 4, 5]);
    expect(analysisSchema.safeParse(report).success).toBe(true);
    const invalid = structuredClone(report);
    invalid.positions[0].lines[0].san = "Qh9";
    expect(analysisSchema.safeParse(invalid).success).toBe(false);
    expect(report.positions[0].lines.length).toBe(2);
    expect(report.positions[4]).toMatchObject({ terminal: "mate", cp: -10000, mate: 0 });
    expect(report.positions[3].mate).toBe(-1);
    expect(report.moves[2].grade).toBe("major");
    expect(report.classifier).toBe(CLASSIFIER_VERSION);
    expect(report.moves[2]).toMatchObject({
      classification: "blunder",
      checked: true,
      playedPV: ["g4", "Qh4#"],
    });
    const white = evaluationHistory(report, "w"),
      black = evaluationHistory(report, "b");
    expect(white[0].move).toBeUndefined();
    expect(white[3]).toMatchObject({ index: 3, critical: true, move: { san: "g4" } });
    expect(black[3].score.mate).toBe(1);
    expect(black[4].share).toBe(100);
    expect(white[4].share).toBe(0);
    const blunder = reviewFrame(report.moves[2], report.positions[2], "played");
    expect(blunder?.mark).toBe("blunder");
    expect(blunder?.move?.to).toBe("g4");
    expect(
      reviewAdvice(report.moves[2], report.positions[2])?.consequences.some((f) => f.motif === "mate"),
    ).toBe(true);
    expect(reviewFrame(report.moves[3], report.positions[3], "played")?.score?.terminal).toBe("mate");
    expect(report.moves[2].depth).toBeGreaterThan(settings.depth);
    expect(report.moves[2].cpLoss).toBeUndefined();
    expect(report.moves[2].expectedLoss).toBeGreaterThan(0.2);
    expect(report.positions[0].wdl?.reduce((sum, n) => sum + n, 0)).toBe(1000);
    expect(commands).toContain("setoption name UCI_ShowWDL value true");
    expect(report.moves[3].grade).toBe("optimal");
    expect(commands.some((msg) => msg.includes("searchmoves"))).toBe(true);
    const first = commands.length;
    expect(await engine.analyze(start, mates, settings, () => {})).toEqual(report);
    expect(commands).toHaveLength(first);
    await engine.position(start, PRESETS.quick);
    expect(commands.length).toBeGreaterThan(first);
  } finally {
    engine.dispose();
  }
  expect(stopped()).toBe(1);
});
test("cancel during startup, restart, and detect repetition with history", async () => {
  const { engine, commands, stopped } = harness();
  const signal = new AbortController();
  try {
    const task = engine.position(start, PRESETS.deep, signal.signal);
    signal.abort();
    await expect(task).rejects.toMatchObject({ name: "AbortError" });
    expect(stopped()).toBe(1);
    const cycle = ["Nf3", "Nf6", "Ng1", "Ng8"];
    const analysis = await engine.analyze(start, [...cycle, ...cycle], PRESETS.quick, () => {});
    expect(analysis.positions.at(-1)?.terminal).toBe("repetition");
    expect(commands.some((c) => c.endsWith(" moves g1f3 g8f6 f3g1 f6g8"))).toBe(true);
  } finally {
    engine.dispose();
  }
});
test("no worker for terminal position, invalid arguments or pre-cancelled session", async () => {
  const engine = new Engine(() => {
    throw Error("Must not boot");
  });
  const result = await engine.position("7k/5Q2/5K2/8/8/8/8/8 b - - 0 1", PRESETS.standard);
  expect(result.terminal).toBe("stalemate");
  await expect(engine.position(start, { ...PRESETS.deep, depth: 100 })).rejects.toMatchObject({
    name: "ZodError",
  });
  await expect(engine.position(start, PRESETS.deep, AbortSignal.abort())).rejects.toMatchObject({
    name: "AbortError",
  });
});
test("special moves round-trip through actual search", async () => {
  const { engine } = harness();
  try {
    for (const [fen, move, uci] of [
      ["r3k2r/8/8/8/8/8/8/R3K2R w KQkq - 0 1", "O-O", "e1g1"],
      ["7k/P7/8/8/8/8/8/1K6 w - - 0 1", "a8=N", "a7a8n"],
      ["7k/8/8/3pP3/8/8/8/1K6 w - d6 0 10", "exd6", "e5d6"],
    ]) {
      const result = await engine.analyze(fen, [move], PRESETS.quick, () => {});
      expect(result.moves[0].uci).toEqual(uci);
    }
  } finally {
    engine.dispose();
  }
});

test("calibration fixtures catch both sides of a one-move mating threat", async () => {
  const { engine } = harness();
  try {
    for (const line of [mates, ["e4", "e5", "Qh5", "Nc6", "Bc4", "Nf6", "Qxf7#"]]) {
      const report = await engine.analyze(start, line, { ...PRESETS.quick, timeMs: 500 }, () => {});
      expect(report.moves.at(-2)?.grade).toBe("major");
      expect(report.moves.at(-2)?.explanation.es).toContain(line[line.length - 1]);
      expect(report.moves.at(-1)?.grade).toBe("optimal");
      if (process.env.BENCH)
        console.log(
          JSON.stringify({
            line,
            accuracy: report.accuracy,
            depths: report.moves.map((m) => m.depth),
            loss: report.moves.map((m) => m.loss),
          }),
        );
    }
  } finally {
    engine.dispose();
  }
});

test("actual game miss is scored at the pre-Qd1 decision, not after the retreat", async () => {
  const { engine } = harness();
  try {
    const moves = ["e4", "e5", "Bc4", "Nc6", "Qh5", "Nf6", "Qd1"];
    const reviewed = await engine.analyze(start, moves, BATCH_SETTINGS, () => {});
    const b = new Chess();
    for (const move of moves.slice(0, 6)) b.move(move);
    const miss = reviewed.moves[6];
    expect(reviewed.moves[0]).toMatchObject({ classification: "book", book: true });
    expect(miss).toMatchObject({
      fen: b.fen(),
      ply: 7,
      color: "w",
      classification: "miss",
      checked: true,
      san: "Qd1",
      best: "Qxf7#",
      solutions: ["Qxf7#"],
    });
    expect(miss.tactical?.es).toContain("Qxf7#");
    for (const [mode, square, turn, ply] of [
      ["before", "h5", "w", 6],
      ["played", "d1", "b", 7],
      ["solution", "f7", "b", 7],
    ] as const) {
      const frame = reviewFrame(miss, reviewed.positions[6], mode);
      if (!frame) throw Error("No frame");
      const board = new Chess(frame.fen);
      expect(board.get(square)).toEqual({ type: "q", color: "w" });
      expect(frame.index).toBe(ply);
      expect(frame.turn).toBe(turn);
      expect(board.isCheckmate()).toBe(mode === "solution");
      expect(frame.score?.terminal === "mate").toBe(mode === "solution");
    }
    expect(reviewAdvice(miss, reviewed.positions[6])?.better.some((f) => f.motif === "mate")).toBe(true);
    expect(miss.playedPV?.[0]).toBe("Qd1");
    expect(analysisSchema.parse(JSON.parse(JSON.stringify(reviewed))).moves[6]).toMatchObject({
      classification: "miss",
    });
    if (process.env.BENCH) console.log({ depth: miss.depth, loss: miss.loss, accuracy: reviewed.accuracy });
  } finally {
    engine.dispose();
  }
});

test("real engine distinguishes an accepted queen sacrifice from the follow-up only move", async () => {
  const { engine } = harness();
  try {
    const fen = "r3r2k/4N1pp/8/1q6/7Q/8/5PK1/5R2 w - - 0 1";
    const report = await engine.analyze(
      fen,
      ["Qxh7+", "Kxh7", "Rh1+", "Qh5", "Rxh5#"],
      { ...PRESETS.quick, timeMs: 500 },
      () => {},
    );
    expect(report.moves[0]).toMatchObject({ classification: "brilliant", checked: true });
    expect(report.moves[0].playedPV?.slice(0, 3)).toEqual(["Qxh7+", "Kxh7", "Rh1+"]);
    expect(report.moves[2]).toMatchObject({ classification: "great", checked: true });
    expect(report.moves[4].classification).toBe("best");
  } finally {
    engine.dispose();
  }
});

test("contrast a learner's move with the line at the same depth and from the mover's side", async () => {
  const { engine } = harness();
  try {
    const board = new Chess();
    board.move("f3");
    board.move("e5");
    const lost = await engine.trainingContrast(board.fen(), "g4", "e4");
    expect(lost?.delta).toBeGreaterThan(1000);
    expect(lost?.reply[0]).toBe("Qh4#");
    board.move("g4");
    const missed = await engine.trainingContrast(board.fen(), "Nf6", "Qh4#");
    expect(missed?.delta).toBeGreaterThan(1000);
    expect(missed?.mate).toBe(true);
  } finally {
    engine.dispose();
  }
});
