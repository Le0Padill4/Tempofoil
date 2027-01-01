import { DEFAULT_POSITION, type Color } from "chess.js";
import { reportStage, type Analysis, type Evaluation, type Score } from "./analysis";
import { comparableGames, type PersonalReports } from "./performance";
import type { Game } from "./game";
import { postMoveSeconds } from "./pgn";
import {
  MIN_RATING_DECISIONS,
  quality,
  chance,
  predict,
  referenceSpeed,
  type RatingSpeed,
  type DecisionQuality,
  type RatingModel,
} from "./rating-quality";
import table from "./strength-coefficients.json";

export const GAME_RATING_VERSION = "tempofoil-game/2";
const models: Partial<Record<RatingSpeed, RatingModel & { timed?: RatingModel }>> = table;
export type GameRating = {
  speed: ReturnType<typeof referenceSpeed>;
  status: "setup" | "ready" | "bot" | "unsupported" | "short" | "pending" | "unstable" | "evidence";
  decisions: number;
  reviewPly?: number;
  excluded?: { forced: number; unreliable: number; decided: number };
  elo?: number;
  timed?: boolean;
  low?: number;
  high?: number;
  sample?: number;
  within200?: number;
  mae?: number;
};

function aligned(position: Evaluation) {
  if (position.terminal)
    return (
      position.lines.length === 0 &&
      (position.terminal === "mate"
        ? position.mate === 0 && Math.abs(position.cp) === 10000
        : position.cp === 0 &&
          position.mate === undefined &&
          (!position.wdl || (position.wdl[0] === 0 && position.wdl[2] === 0 && position.wdl[1] > 0)))
    );
  const first = position.lines[0];
  return (
    first?.cp === position.cp &&
    first?.mate === position.mate &&
    first?.wdl?.join(",") === position.wdl?.join(",") &&
    Number.isFinite(position.cp)
  );
}

function whiteCp(position: Score) {
  if (position.mate === undefined || position.mate === 0) return position.cp;
  return 10000 * Math.sign(position.mate);
}

export function canDeclarePace(game: Game) {
  return (
    game.provider === "pgn" &&
    game.timeControl === "?" &&
    !game.timeClass &&
    game.fen === DEFAULT_POSITION &&
    game.moves.length >= 2 * (MIN_RATING_DECISIONS + 2) - 1 &&
    !game.bot &&
    !game.perspectives?.some((v) => v.bot || v.timeControl !== "?" || v.timeClass)
  );
}

function paceForRating(game: Game) {
  if (game.provider === "pgn" && game.timeControl === "?" && !game.timeClass) {
    // A later import can resolve the missing time control. A declaration
    // must never override an archive, even in an alternate perspective.
    const source = game.perspectives?.find((v) => v.timeControl !== "?" || v.timeClass);
    if (source) return referenceSpeed(source.timeControl, source.timeClass);
    if (game.ratingPace && canDeclarePace(game)) return game.ratingPace;
  }
  return referenceSpeed(game.timeControl, game.timeClass);
}

// Estimate a peer group's recorded strength solely from decisions. No result,
// account rating, rating delta, opponent identity, accuracy or profile level.
export function gameRating(
  game: Game,
  analysis: Analysis | undefined,
  color: Color = game.color,
): GameRating {
  const speed = paceForRating(game);
  const skip = (status: GameRating["status"], decisions = 0): GameRating => ({ speed, status, decisions });
  if (game.provider === "demo" || game.bot || game.perspectives?.some((p) => p.bot)) return skip("bot");
  if (game.fen !== DEFAULT_POSITION) return skip("setup");
  if (game.moves.length < 2 * (MIN_RATING_DECISIONS + 2) - (color === "w" ? 1 : 0)) return skip("short");
  if (speed === "?" || speed === "daily") return skip("unsupported");
  const reference = models[speed];
  if (!reference) return skip("unsupported");
  if (!analysis || reportStage(analysis) === "preliminary") return skip("pending");
  if (
    analysis.moves.length !== game.moves.length ||
    analysis.positions.length !== game.moves.length + 1 ||
    analysis.moves[0]?.fen !== game.fen
  )
    return skip("evidence");
  const rows: DecisionQuality[] = [];
  for (let i = 0; i < game.moves.length; i++) {
    const move = analysis.moves[i];
    if (!move || move.san !== game.moves[i] || move.ply !== i + 1 || move.color !== (i % 2 ? "b" : "w"))
      return skip("evidence");
    if (move.color !== color || i < 4) continue;
    const pre = analysis.positions[i],
      post = analysis.positions[i + 1];
    const sign = color === "w" ? 1 : -1;
    if (
      !pre ||
      !post ||
      pre.terminal ||
      !aligned(pre) ||
      !aligned(post) ||
      pre.lines[0]?.san !== move.best ||
      (post.terminal && i !== game.moves.length - 1) ||
      (post.terminal === "mate") !== move.san.endsWith("#") ||
      (post.terminal === "mate" && post.cp * sign !== 10000)
    )
      return skip("evidence");
    // A changed magnitude can still represent a confirmed loss at both
    // horizons. Count it only if the next position independently agrees.
    const before = whiteCp(pre);
    const adjacent = whiteCp(post);
    const paired = move.played && whiteCp(move.played);
    const loss = (after: number) => Math.max(0, chance(sign * before) - chance(sign * after));
    // The archive uses consecutive positions. Local passes can revisit
    // just one of them. Never attribute a large search-horizon change
    // to a player if the same-root comparison contradicts it.
    const adjacentLoss = loss(adjacent);
    const pairedLoss = paired === undefined ? undefined : loss(paired);
    const mismatch = pairedLoss !== undefined && Math.abs(adjacentLoss - pairedLoss) >= 0.1;
    const confirmed = move.checked && move.stability === "consistent";
    // A focused recheck deepens this root, not the following one. A
    // stable same-depth pair can replace that shallow, nonterminal score.
    const needsPair = mismatch || (!post.terminal && post.depth < 12);
    const usePair = needsPair && confirmed && paired !== undefined && !post.terminal;
    const corroborated =
      move.checked &&
      pairedLoss !== undefined &&
      move.loss >= 10 &&
      Math.min(adjacentLoss, pairedLoss) >= 0.05;
    const unreliable =
      pre.depth < 12 ||
      pre.depth !== move.depth ||
      (needsPair && !usePair) ||
      move.grade === "uncertain" ||
      (move.stability === "changed" && !corroborated);
    // An unresolved large loss must not vanish from the denominator and turn
    // an otherwise good game into a falsely high estimate.
    if (
      unreliable &&
      move.grade !== "forced" &&
      (move.loss >= 10 || move.classification === "miss" || Math.max(adjacentLoss, pairedLoss ?? 0) >= 0.1)
    )
      return { ...skip("unstable"), reviewPly: move.ply };
    rows.push({
      ply: i + 1,
      before,
      after: usePair ? paired : adjacent,
      forced: move.grade === "forced",
      respondingToCheck: game.moves[i - 1].endsWith("+"),
      unreliable,
    });
  }
  const readings = reference.timed && postMoveSeconds(game);
  const { features, count, timed, excluded } = quality(
    rows,
    readings ? { control: game.timeControl, readings, moves: game.moves } : undefined,
  );
  if (!features) return { ...skip("evidence", count), excluded };
  const clock = timed && reference.timed;
  const model = clock ?? reference;
  const elo = predict(model, clock && timed ? timed : features);
  const peers = model.peers.find(([cut]) => elo <= cut);
  return {
    speed,
    status: "ready",
    decisions: count,
    excluded,
    timed: !!clock,
    elo,
    low: peers?.[1],
    high: peers?.[2],
    mae: model.mae,
    sample: model.sample,
    within200: model.within200,
  };
}

// Compare like with like. Do not subtract a Lichess-scale prediction from
// a Chess.com rating, even if the same player owns both accounts.
export function typicalGameRating(
  game: Game,
  analysis: Analysis | undefined,
  history: PersonalReports | undefined,
  current: GameRating,
) {
  if (current.elo === undefined || !analysis || !history) return;
  const values = new Map<string, number>();
  for (const prior of comparableGames(game, analysis, history, paceForRating)) {
    if (values.has(prior.id)) continue;
    const estimate = gameRating(prior, history.analyses[prior.id]);
    if (estimate.speed === current.speed && estimate.timed === current.timed && estimate.elo !== undefined)
      values.set(prior.id, estimate.elo);
    if (values.size === 20) break;
  }
  if (values.size < 5) return;
  const mean = Math.round([...values.values()].reduce((a, b) => a + b, 0) / values.size / 25) * 25;
  return { mean, n: values.size, difference: current.elo - mean };
}
