import { Chess, type Color, type Move } from "chess.js";
import {
  asksForDefense,
  expectedLoss,
  needsVerification,
  CLASSIFIER_VERSION,
  type Evidence,
} from "../domain/classification";
import {
  accuracy,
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
type Progress = (done: number, total: number, evaluated?: Evaluation) => void;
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
    const pv = moves.map((uci) => board.move(uci).san);
    return { ...score, uci: moves[0], san: pv[0], pv };
  });
  const { cp, mate, wdl } = lines[0];
  return { depth, lines, cp, mate, wdl };
}

// Threefold repetition and 50 moves are claims. Some archived games continue past them.
function end(board: Chess, final: boolean) {
  const result = terminal(board);
  if (!final && (result?.terminal === "repetition" || result?.terminal === "fifty")) return;
  return result;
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
    let depth = Math.max(...roots.keys());
    const listed = roots.get(depth)?.some((line) => line.moves[0] === move.lan);
    let restricted: Search | undefined;
    if (!listed && !after) {
      restricted = await this.search(position, move.color, settings, token, move.lan);
      const scores = restricted;
      depth = Math.max(...Array.from(roots.keys()).filter((d) => scores.has(d)));
      if (restricted.get(depth)?.[0].moves[0] !== move.lan) throw Error("No comparable score");
    }
    const root = evaluation(move.before, roots, depth);
    if (after) return { root, played: after, playedPV: [move.san] };
    const played = restricted
      ? evaluation(move.before, restricted, depth).lines[0]
      : root.lines.find((l) => l.uci === move.lan);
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
      const complete = [...search.keys()].filter((depth) => search.get(depth)?.length === target);
      const depth = Math.max(...complete);
      return evaluation(board.fen(), search, depth >= 5 ? depth : Math.max(...search.keys()));
    }, signal);
  }

  async analyze(
    startFen: string,
    moves: readonly string[],
    options: Settings,
    onProgress: Progress,
    signal?: AbortSignal,
  ): Promise<Analysis> {
    const settings = settingsSchema.parse(options);
    if (!moves.length || moves.length > 2048) throw Error("Game length out of bounds");
    const board = checkedBoard(startFen);
    return this.session(async (token) => {
      const positions: Evaluation[] = [];
      const assessments: Analysis["moves"] = [];
      const { isBookMove } = await import("./eco");
      let origin = board.fen();
      let history: string[] = [];
      onProgress(0, moves.length + 1);
      for (let i = 0; i <= moves.length; i++) {
        token.throwIfAborted();
        const final = i === moves.length;
        const result = end(board, final);
        if (result) {
          if (!final) throw Error("Moves after game over");
          positions.push(result);
        } else {
          const fen = board.fen();
          const position = `position fen ${origin}${history.length ? ` moves ${history.join(" ")}` : ""}`;
          if (final) {
            const roots = await this.search(position, board.turn(), settings, token);
            positions.push(evaluation(fen, roots, Math.max(...roots.keys())));
          } else {
            const forced = board.moves().length === 1;
            const move = board.move(moves[i]);
            const after = end(board, i + 1 === moves.length);
            let compared = await this.compare(position, move, after, settings, token);
            // A busy mobile worker can exhaust the time slice during startup.
            // Retry a shallow pair once at the same depth and comparable settings.
            if (settings.depth >= 5 && compared.root.depth < 5 && settings.timeMs < 500) {
              const retry = await this.compare(position, move, after, { ...settings, timeMs: 500 }, token);
              if (retry.root.depth > compared.root.depth) compared = retry;
            }
            const evidence: Evidence = { book: isBookMove(fen, move.san), checked: false };
            if (
              !forced &&
              settings.depth >= 5 &&
              needsVerification(move, compared.root, compared.played, compared.playedPV)
            ) {
              const extra = {
                depth: Math.min(22, Math.max(8, compared.root.depth + 2)),
                timeMs: Math.min(10000, Math.max(500, settings.timeMs * 2)),
                multiPV: Math.max(2, settings.multiPV),
              };
              const second = await this.compare(position, move, after, extra, token);
              // Never promote a shallow/incomplete line to a verified distinction.
              if (
                second.root.depth >= 8 &&
                (second.root.depth > compared.root.depth || second.root.depth === 22)
              ) {
                compared = second;
                evidence.checked = true;
              } else if (expectedLoss(compared.root, compared.played, move.color) >= 0.05) {
                // Keep the graph, but avoid grading or generating puzzles from an unverified loss.
                evidence.inconclusive = true;
              }
              if (
                evidence.checked &&
                !after &&
                asksForDefense(
                  move,
                  compared.root.lines[0],
                  expectedLoss(compared.root, compared.played, move.color),
                )
              ) {
                const answers = await this.search(
                  `${position}${history.length ? "" : " moves"} ${move.lan}`,
                  board.turn(),
                  extra,
                  token,
                );
                evidence.defense = evaluation(move.after, answers, Math.max(...answers.keys()));
              }
            }
            const { root, played, playedPV } = compared;
            positions.push(root);
            assessments.push(assess(move, i + 1, root, played, forced, { ...evidence, playedPV }));
            // Only the reversible suffix can repeat. Keep it in both the search and cache key.
            if (board.fen().split(" ")[4] === "0") {
              origin = board.fen();
              history = [];
            } else history.push(move.lan);
          }
        }
        onProgress(i + 1, moves.length + 1, positions[i]);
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
}
