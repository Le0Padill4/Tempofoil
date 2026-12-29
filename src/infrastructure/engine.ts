import { betterDecision, insufficientIndices, summarizeAnalysis } from "../domain/review-merge";
import { Chess, type Color, type Move } from "chess.js";
import {
  criticalIndices,
  criticalSettings,
  compareIterations,
  prepareReview,
  verificationBudget,
  type DecisionSearch,
  type ReviewJob,
  type EvaluatedDecision,
} from "../domain/review-search";
import {
  asksForDefense,
  expectedLoss,
  needsVerification,
  CLASSIFIER_VERSION,
  type Evidence,
} from "../domain/classification";
import {
  accuracy,
  PRESETS,
  reportStage,
  BATCH_SETTINGS,
  assess,
  ENGINE_VERSION,
  terminal,
  whiteScore,
  settingsSchema,
  type Analysis,
  type Evaluation,
  type Line,
  type Score,
  type Settings,
} from "../domain/analysis";

interface RawLine extends Score {
  moves: string[];
}
type Search = Map<number, RawLine[]>;
type Progress = (done: number, total: number, evaluated?: Evaluation, index?: number) => void;
type Factory = () => Worker;

const abortError = () => new DOMException("Analysis cancelled", "AbortError");
const WORKER_URL = "/engine/stockfish-19-lite-single.js";
// An unvisited offline installation has the lesson bundle but may not yet
// have cached Stockfish. Avoid a failed worker request on every new board.
export async function hasOfflineEngine() {
  if (!("caches" in globalThis)) return false;
  const worker = await caches.match(WORKER_URL);
  return !!worker && !!(await caches.match(WORKER_URL.replace(/\.js$/, ".wasm")));
}
const UCI_MOVE = /^[a-h][1-8][a-h][1-8][qrbn]?$/;

// UCI may repeat old bounds for the in-progress root. Only keep exact scores.
export function parseInfo(message: string, turn: Color) {
  if (!message.startsWith("info depth") || /\b(upperbound|lowerbound)\b/.test(message)) return;
  const match = /^info depth (\d+) .*?multipv (\d+) score (cp|mate) (-?\d+) .*?pv (.+)$/.exec(message);
  if (!match) return;
  const moves = match[5].trim().split(/\s+/).slice(0, 16);
  if (!moves.every((m) => UCI_MOVE.test(m))) return;
  const value = whiteScore(turn, match[3] === "cp" ? "cp" : "mate", Number(match[4]));
  const distribution = /\bwdl (\d+) (\d+) (\d+)\b/.exec(message);
  if (distribution) {
    const [w, d, l] = distribution.slice(1).map(Number);
    if (w + d + l === 1000) value.wdl = turn === "w" ? [w, d, l] : [l, d, w];
  }
  return { depth: Number(match[1]), rank: Number(match[2]), line: { ...value, moves } };
}

function evaluation(fen: string, search: Search, depth: number): Evaluation {
  const raw = search.get(depth);
  if (!raw?.length) throw Error("No complete principal variation");
  const lines: Line[] = raw.map(({ moves, ...score }) => {
    const board = new Chess(fen);
    const pv: string[] = [];
    for (const uci of moves) {
      // The record may continue after a claimable draw. A hypothetical
      // demonstration, however, must stop when it reaches a terminal node.
      if (pv.length && board.isGameOver()) break;
      pv.push(board.move(uci).san);
    }
    return { ...score, uci: moves[0], san: pv[0], pv };
  });
  const { cp, mate, wdl } = lines[0];
  return { depth, lines, cp, mate, wdl };
}

// MultiPV is printed across several UCI messages. A time cut can leave the
// last iteration incomplete, especially on mobile.
function completedDepths(search: Search, count: number) {
  return [...search.keys()].filter((d) => search.get(d)?.length === count);
}

function checkedBoard(fen: string) {
  if (fen.length > 120 || /[\r\n]/.test(fen)) throw Error("Invalid position");
  const board = new Chess(fen);
  const opponent = board.turn() === "w" ? "b" : "w";
  const king = board.findPiece({ type: "k", color: opponent })[0];
  if (!king || board.isAttacked(king, board.turn())) throw Error("Impossible check");
  return board;
}

// Bound actual UCI searches across independent boards in this tab. Queue a
// position, never an entire game: a training request can run between plies.
type DeviceHints = {
  hardwareConcurrency?: number;
  deviceMemory?: number;
  connection?: { saveData?: boolean };
};
const pendingSearches = new Set<() => void>();
let activeSearches = 0;
function reserveSearch(signal: AbortSignal) {
  const device: DeviceHints = globalThis.navigator ?? {};
  const limit =
    (device.hardwareConcurrency ?? 1) <= 4 ||
    (device.deviceMemory ?? Infinity) <= 4 ||
    device.connection?.saveData
      ? 1
      : 2;
  if (activeSearches < limit && !pendingSearches.size) {
    activeSearches++;
    return;
  }
  return new Promise<void>((resolve, reject) => {
    const enter = () => {
      pendingSearches.delete(enter);
      signal.removeEventListener("abort", cancel);
      resolve();
    };
    function cancel() {
      pendingSearches.delete(enter);
      reject(abortError());
    }
    signal.addEventListener("abort", cancel, { once: true });
    pendingSearches.add(enter);
  });
}
function releaseSearch() {
  const first = pendingSearches.values().next().value;
  if (first) first();
  else activeSearches--;
}

export class Engine {
  private readonly factory: Factory;
  private worker?: Worker;
  private cancel?: () => void;
  private active?: AbortController;
  private readonly cache = new Map<string, Search>();
  constructor(factory: Factory = () => new Worker(WORKER_URL)) {
    this.factory = factory;
  }

  private stop() {
    this.cancel?.();
    this.worker?.terminate();
    this.worker = undefined;
  }

  dispose() {
    this.active?.abort();
    this.stop();
    this.cache.clear();
  }

  private async session<T>(fn: (signal: AbortSignal) => Promise<T>, signal?: AbortSignal) {
    if (signal?.aborted) throw abortError();
    if (this.active) throw Error("Engine busy");
    const controller = new AbortController();
    this.active = controller;
    const abort = () => controller.abort();
    const stop = () => this.stop();
    signal?.addEventListener("abort", abort, { once: true });
    controller.signal.addEventListener("abort", stop, { once: true });
    try {
      const result = await fn(controller.signal);
      controller.signal.throwIfAborted();
      return result;
    } catch (error) {
      this.stop();
      throw error;
    } finally {
      controller.signal.removeEventListener("abort", stop);
      signal?.removeEventListener("abort", abort);
      this.active = undefined;
    }
  }

  private command(worker: Worker, commands: string[], until: (line: string) => boolean, timeout = 45000) {
    return new Promise<void>((resolve, reject) => {
      const timer = setTimeout(() => finish(Error("Engine timeout")), timeout);
      const finish = (error?: Error) => {
        clearTimeout(timer);
        this.cancel = undefined;
        worker.onmessage = null;
        worker.onerror = null;
        if (error) reject(error);
        else resolve();
      };
      this.cancel = () => finish(abortError());
      worker.onerror = () => finish(Error("Engine unavailable"));
      worker.onmessage = (event) => {
        if (typeof event.data !== "string") return;
        for (const line of event.data.split(/\r?\n/)) {
          if (until(line.trim())) {
            finish();
            break;
          }
        }
      };
      for (const command of commands) worker.postMessage(command);
    });
  }

  private async ready(signal: AbortSignal) {
    if (!this.worker) {
      this.worker = this.factory();
      await this.command(this.worker, ["uci"], (line) => line === "uciok");
      signal.throwIfAborted();
      await this.command(
        this.worker,
        ["setoption name Hash value 8", "setoption name UCI_ShowWDL value true", "isready"],
        (line) => line === "readyok",
      );
    }
    signal.throwIfAborted();
    return this.worker;
  }

  private async search(
    position: string,
    turn: Color,
    settings: Settings,
    signal: AbortSignal,
    only?: string,
  ) {
    signal.throwIfAborted();
    const { depth, multiPV, timeMs } = settings;
    const count = only ? 1 : multiPV;
    const key = JSON.stringify([ENGINE_VERSION, position, depth, count, timeMs, only]);
    const hit = this.cache.get(key);
    if (hit) {
      this.cache.delete(key);
      this.cache.set(key, hit);
      return hit;
    }
    const waiting = reserveSearch(signal);
    if (waiting) await waiting;
    try {
      signal.throwIfAborted();
      const worker = await this.ready(signal);
      signal.throwIfAborted();
      const search: Search = new Map();
      await this.command(
        worker,
        [
          "ucinewgame",
          `setoption name MultiPV value ${count}`,
          position,
          `go depth ${depth} movetime ${timeMs}${only ? ` searchmoves ${only}` : ""}`,
        ],
        (line) => {
          const info = parseInfo(line, turn);
          if (info && info.depth > 0 && info.depth <= depth && info.rank <= count) {
            const variations = search.get(info.depth) ?? [];
            if (info.rank === variations.length + 1) variations.push(info.line);
            if (variations.length) search.set(info.depth, variations);
          }
          return line.startsWith("bestmove ");
        },
        timeMs + 12000,
      );
      signal.throwIfAborted();
      if (!search.size) throw Error("No engine score");
      this.cache.set(key, search);
      if (this.cache.size > 512) this.cache.delete(this.cache.keys().next().value ?? "");
      return search;
    } finally {
      releaseSearch();
    }
  }

  // A restricted search can end sooner than the candidate search. Pick their deepest common
  // completed depth. Keep both principal variations on this decision instead of subtracting
  // neighboring graph samples with different roots, histories and search horizons.
  private async compare(
    position: string,
    move: Move,
    after: Evaluation | undefined,
    settings: Settings,
    token: AbortSignal,
  ) {
    const roots = await this.search(position, move.color, settings, token);
    const count = Math.min(settings.multiPV, new Chess(move.before).moves().length);
    const complete = completedDepths(roots, count);
    let depth = Math.max(...complete);
    if (!Number.isFinite(depth)) throw Error("No complete candidate search");
    const listed = roots.get(depth)?.some((line) => line.moves[0] === move.lan);
    let restricted: Search | undefined;
    if (!listed && !after) {
      restricted = await this.search(position, move.color, settings, token, move.lan);
      const scores = restricted;
      depth = Math.max(...complete.filter((d) => scores.has(d)));
      if (restricted.get(depth)?.[0].moves[0] !== move.lan) throw Error("No comparable score");
    }
    const root = evaluation(move.before, roots, depth);
    if (after) return { root, played: after, playedPV: [move.san] };
    const played =
      root.lines.find((l) => l.uci === move.lan) ??
      (restricted && evaluation(move.before, restricted, depth).lines[0]);
    if (!played) throw Error("Missing played move");
    return { root, played, playedPV: played.pv };
  }

  // Compare two training moves at the same root, search budget and
  // completed depth. Neither move is assumed to be the engine's best.
  async trainingContrast(fen: string, played: string, expected: string, signal?: AbortSignal) {
    const board = checkedBoard(fen);
    const settings = { depth: 13, timeMs: 500, multiPV: 1 };
    const lan = (san: string) => new Chess(fen).move(san, { strict: true }).lan;
    const turn = board.turn();
    return this.session(async (token) => {
      const search = (san: string) =>
        this.search("position fen " + board.fen(), turn, settings, token, lan(san));
      const attempt = await search(played);
      const model = await search(expected);
      const free = await this.search("position fen " + board.fen(), turn, settings, token);
      const common = [...attempt.keys()].filter((d) => model.has(d) && free.has(d)).sort((a, b) => b - a);
      const depth = common[0] ?? 0;
      if (depth < 9) return;
      const a = evaluation(fen, attempt, depth).lines[0];
      const b = evaluation(fen, model, depth).lines[0];
      if (a.san !== played || b.san !== expected) return;
      const root = evaluation(fen, free, depth);
      const move = board.move(played);
      const earlier = common.find((d) => d >= 8 && d <= depth - 2);
      const stable =
        earlier !== undefined &&
        root.lines[0].san === evaluation(fen, free, earlier).lines[0].san &&
        Math.abs(
          expectedLoss(root, a, turn) -
            expectedLoss(evaluation(fen, free, earlier), evaluation(fen, attempt, earlier), turn),
        ) < 0.04;
      const assessment = assess(
        move,
        (Number(fen.split(" ")[5]) - 1) * 2 + (turn === "w" ? 1 : 2),
        root,
        a,
        false,
        {
          checked: stable && depth >= 11,
          playedPV: a.pv,
          inconclusive: !stable && expectedLoss(root, a, turn) >= 0.05,
        },
      );
      return {
        assessment,
        model: b.pv.slice(0, 5),
        attempt: a.pv.slice(0, 5),
        best: root.lines[0].pv.slice(0, 5),
        depth,
        reply: a.pv.slice(1, 4),
        delta: (b.cp - a.cp) * (turn === "w" ? 1 : -1),
        mate: a.mate !== undefined || b.mate !== undefined,
      };
    }, signal);
  }

  async position(
    fen: string,
    options: Settings,
    signal?: AbortSignal,
    path: readonly string[] = [],
  ): Promise<Evaluation> {
    const settings = settingsSchema.parse(options);
    const board = checkedBoard(fen);
    // Include reversible moves, both from the PGN and any hypothetical line.
    // Repeated positions can have the exact same layout but a different result.
    let origin = board.fen();
    const history: string[] = [];
    for (const san of path) {
      signal?.throwIfAborted();
      const move = board.move(san, { strict: true });
      if (board.fen().split(" ")[4] === "0") {
        origin = board.fen();
        history.length = 0;
      } else history.push(move.lan);
    }
    return this.session(async (token) => {
      const terminalScore = terminal(board);
      if (terminalScore) return terminalScore;
      const position = `position fen ${origin}${history.length ? ` moves ${history.join(" ")}` : ""}`;
      const search = await this.search(position, board.turn(), settings, token);
      const target = Math.min(settings.multiPV, board.moves().length);
      const complete = completedDepths(search, target);
      return evaluation(board.fen(), search, Math.max(...complete));
    }, signal);
  }

  private async evaluateDecision(
    job: DecisionSearch,
    settings: Settings,
    token: AbortSignal,
    book: boolean,
    previous?: EvaluatedDecision,
    verifying = false,
  ) {
    const { position, move, after, forced, following, index } = job;
    let compared = await this.compare(position, move, after, settings, token);
    // A busy mobile worker can exhaust the time slice during startup.
    if (settings.depth >= 5 && compared.root.depth < 5 && settings.timeMs < 500) {
      const retry = await this.compare(position, move, after, { ...settings, timeMs: 500 }, token);
      if (retry.root.depth > compared.root.depth) compared = retry;
    }
    const evidence: Evidence = { book, checked: false, stability: "limited" };
    if (
      !forced &&
      settings.depth >= 5 &&
      (verifying || needsVerification(move, compared.root, compared.played, compared.playedPV))
    ) {
      // The previous pass supplies a genuinely independent root comparison
      // (including its restricted line), without another search per decision.
      const reuse =
        previous?.assessment.played &&
        previous.root.depth >= 5 &&
        previous.root.depth < compared.root.depth &&
        previous.assessment.san === move.san &&
        previous.assessment.fen === move.before;
      const budget = verifying ? settings : verificationBudget(settings, compared.root.depth);
      // A forced mate on the very next turn deserves a second horizon even
      // on a busy device. Always report completed iterations, never the limit.
      const immediate = Math.abs(compared.played.mate ?? 0) === 1 || Math.abs(compared.root.mate ?? 0) === 1;
      const extra =
        !verifying && immediate && settings.depth >= 10
          ? {
              ...budget,
              depth: Math.max(budget.depth, Math.min(22, settings.depth + 1)),
              timeMs: Math.max(budget.timeMs, 3000),
            }
          : budget;
      // A manual search may already have reached the ceiling. Cross-check
      // it at a different horizon instead of treating a cache hit as evidence.
      const ceiling = compared.root.depth === 22;
      const secondLook = async () => {
        if (reuse && previous.assessment.played)
          return {
            first: { root: previous.root, played: previous.assessment.played },
            second: compared,
          };
        const fallback = ceiling || verifying;
        const recheck = await this.compare(
          position,
          move,
          after,
          fallback ? { ...extra, depth: Math.max(1, compared.root.depth - 2) } : extra,
          token,
        );
        // A time-limited second search may complete fewer iterations than the
        // first. Keep the stronger root and cross-check two distinct horizons.
        if (
          recheck.root.depth === compared.root.depth &&
          compared.root.depth >= 8 &&
          expectedLoss(compared.root, compared.played, move.color) >= 0.05
        ) {
          const shorter = await this.compare(
            position,
            move,
            after,
            { ...extra, depth: compared.root.depth - 2 },
            token,
          );
          return { first: shorter, second: compared };
        }
        return recheck.root.depth < compared.root.depth
          ? { first: recheck, second: compared }
          : { first: compared, second: recheck };
      };
      const { first, second } = await secondLook();
      if (
        first.root.depth >= (ceiling ? 8 : 1) &&
        second.root.depth >= 8 &&
        second.root.depth > first.root.depth
      ) {
        const check = compareIterations(first, second, move.color);
        evidence.stability = check.stability;
        evidence.inconclusive = check.uncertain;
        compared = second;
        evidence.checked = !check.uncertain;
      } else if (expectedLoss(compared.root, compared.played, move.color) >= 0.05) {
        evidence.inconclusive = true;
      }
      if (
        evidence.checked &&
        !after &&
        asksForDefense(move, compared.root.lines[0], expectedLoss(compared.root, compared.played, move.color))
      ) {
        const board = new Chess(move.after);
        const answers = await this.search(following, board.turn(), extra, token);
        const depths = completedDepths(answers, Math.min(extra.multiPV, board.moves().length));
        if (depths.length) evidence.defense = evaluation(move.after, answers, Math.max(...depths));
      }
    }
    const { root, played, playedPV } = compared;
    return { root, assessment: assess(move, index + 1, root, played, forced, { ...evidence, playedPV }) };
  }

  /** Analyze the actual move from its exact game position, including repetition history. */
  async decision(
    startFen: string,
    moves: readonly string[],
    index: number,
    options: Settings,
    signal?: AbortSignal,
  ) {
    const settings = settingsSchema.parse(options);
    return this.session(async (token) => {
      const { isBookMove } = await import("./eco");
      const job = prepareReview(checkedBoard(startFen), moves).jobs[index];
      if (!job) throw Error("Missing decision");
      return this.evaluateDecision(job, settings, token, isBookMove(job.move.before, job.move.san));
    }, signal);
  }

  async analyze(
    startFen: string,
    moves: readonly string[],
    options: Settings,
    onProgress: Progress,
    signal?: AbortSignal,
    plan: ReviewJob = {},
  ): Promise<Analysis> {
    const settings = settingsSchema.parse(options);
    const board = checkedBoard(startFen);
    return this.session(async (token) => {
      const positions: Evaluation[] = [];
      const assessments: Analysis["moves"] = [];
      const { isBookMove } = await import("./eco");
      token.throwIfAborted();
      const { jobs, final, last } = prepareReview(board, moves);
      const previous = plan.preview;
      if (
        previous &&
        (previous.engine !== ENGINE_VERSION ||
          previous.moves.length !== moves.length ||
          previous.moves.some((m, i) => m.san !== moves[i] || m.fen !== jobs[i].move.before))
      )
        throw Error("Game changed");
      const order = new Set([...(plan.first ?? []).filter((i) => !!jobs[i]), ...jobs.keys()]);
      let done = 0;
      onProgress(done, moves.length + 1);
      for (const i of order) {
        token.throwIfAborted();
        const job = jobs[i];
        const restored = plan.completed?.get(i);
        const old =
          previous && previous.moves[i]?.fen === job.move.before && previous.moves[i].san === job.move.san
            ? { root: previous.positions[i], assessment: previous.moves[i] }
            : undefined;
        const decision =
          restored?.assessment.fen === job.move.before && restored.assessment.san === job.move.san
            ? restored
            : old &&
                old.root.depth >= settings.depth &&
                (old.root.lines.length >= settings.multiPV || job.forced) &&
                old.assessment.grade !== "uncertain" &&
                previous?.classifier === CLASSIFIER_VERSION
              ? old
              : await this.evaluateDecision(
                  job,
                  settings,
                  token,
                  isBookMove(job.move.before, job.move.san),
                  old,
                );
        const strongest =
          previous?.classifier === CLASSIFIER_VERSION ? betterDecision(old, decision) : decision;
        positions[i] = strongest.root;
        assessments[i] = strongest.assessment;
        plan.completed?.set(i, strongest);
        onProgress(++done, moves.length + 1, strongest.root, i);
      }
      token.throwIfAborted();
      if (final) positions.push(final);
      else {
        const roots = await this.search(last, board.turn(), settings, token);
        const depths = completedDepths(roots, Math.min(settings.multiPV, board.moves().length));
        positions.push(evaluation(board.fen(), roots, Math.max(...depths)));
      }
      const priorEnd = previous?.positions[moves.length];
      if (!final && priorEnd && priorEnd.depth > positions[moves.length].depth)
        positions[moves.length] = priorEnd;
      onProgress(++done, moves.length + 1, positions[moves.length], moves.length);
      // Material or the wrong piece returning home cannot reopen a phase.
      for (let i = 1; i < assessments.length; i++) {
        const phase = assessments[i - 1].phase;
        if (phase === "endgame" || (phase === "middlegame" && assessments[i].phase === "opening"))
          assessments[i] = { ...assessments[i], phase };
      }
      return {
        engine: ENGINE_VERSION,
        classifier: CLASSIFIER_VERSION,
        settings,
        positions,
        moves: assessments,
        accuracy: { w: accuracy(assessments, "w"), b: accuracy(assessments, "b") },
      };
    }, signal);
  }

  /** A single resumable pass. The application publishes and persists each
   * result separately before scheduling any further work on that game. */
  async automatic(
    fen: string,
    moves: readonly string[],
    previous: Analysis | undefined,
    progress: Progress,
    signal: AbortSignal,
    completed: Map<number, EvaluatedDecision>,
  ): Promise<Analysis> {
    signal.throwIfAborted();
    if (!previous) {
      const a = await this.analyze(fen, moves, BATCH_SETTINGS, progress, signal, { completed });
      return {
        ...a,
        pipeline: {
          version: 1,
          stage: "preliminary",
          critical: criticalIndices(a.moves, a.positions),
          verified: [],
        },
      };
    }
    if (
      previous.moves.length !== moves.length ||
      previous.moves[0]?.fen !== fen ||
      previous.moves.some((m, i) => m.san !== moves[i])
    )
      throw Error("Game changed");
    const stage = reportStage(previous);
    if (stage === "preliminary") {
      const a = await this.analyze(fen, moves, PRESETS.standard, progress, signal, {
        completed,
        preview: previous,
      });
      const critical = criticalIndices(a.moves, a.positions);
      // Keep candidates that changed materially between the quick and standard passes.
      for (const [i, m] of a.moves.entries()) {
        const prev = previous.moves[i];
        if (
          prev.grade !== "forced" &&
          (Math.abs(prev.loss - m.loss) >= 8 || (prev.grade === "major" && prev.best !== m.best)) &&
          !critical.includes(i)
        )
          critical.push(i);
      }
      return { ...a, pipeline: { version: 1, stage: "standard", critical, verified: [] } };
    }
    if (stage !== "standard") return previous;
    return this.refine(fen, moves, previous, progress, signal, completed, false);
  }

  /** Retry only decisions lacking evidence. A quiet D14 decision with two
   * candidates is not automatically a reason to start another long search. */
  async refine(
    fen: string,
    moves: readonly string[],
    previous: Analysis,
    progress: Progress,
    signal: AbortSignal,
    completed: Map<number, EvaluatedDecision>,
    limited = true,
  ): Promise<Analysis> {
    if (
      previous.engine !== ENGINE_VERSION ||
      previous.moves.length !== moves.length ||
      previous.moves[0]?.fen !== fen ||
      previous.moves.some((m, i) => m.san !== moves[i])
    )
      throw Error("Game changed");
    return this.session(async (token) => {
      const positions = previous.positions.slice(),
        assessments = previous.moves.slice();
      const critical = limited
        ? insufficientIndices(previous)
        : (previous.pipeline?.critical ?? criticalIndices(assessments, positions));
      const { jobs } = prepareReview(checkedBoard(fen), moves);
      let done = 0;
      progress(done, critical.length);
      for (const i of critical) {
        token.throwIfAborted();
        const job = jobs[i],
          old = { root: positions[i], assessment: assessments[i] };
        const restored = completed.get(i);
        const result =
          restored?.assessment.fen === job.move.before && restored.assessment.san === job.move.san
            ? restored
            : await this.evaluateDecision(
                job,
                limited
                  ? { ...criticalSettings(old.assessment, old.root), timeMs: 7500 }
                  : criticalSettings(old.assessment, old.root),
                token,
                !!old.assessment.book,
                old,
                true,
              );
        const strongest = betterDecision(old, result);
        const m = strongest.assessment;
        positions[i] = strongest.root;
        assessments[i] = { ...m, phase: old.assessment.phase };
        completed.set(i, strongest);
        progress(++done, critical.length, strongest.root, i);
      }
      return summarizeAnalysis({ ...previous, positions, moves: assessments }, "finished");
    }, signal);
  }
}
