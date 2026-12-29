import { replay as replayGame } from "./courses";
import { DEFAULT_POSITION, type Color } from "chess.js";
import { positionKey, type AtlasLine } from "./eco";
import { coverageDepth, repertoireDecisions } from "./opening-coverage";
import { supportedError, uniqueReports } from "./evidence";
import { openingHistory, type Report, type Study } from "./learning";
import type { Game } from "./game";
import { makeLine, maxBranches, maxPlies, replay, type PersonalLine } from "./repertoire";

type Route = { game: Game; ply: number; fen: string };
export type Gap = Route & {
  key: string;
  side: Color;
  move: string;
  last: number;
  count: number;
  wins: number;
  draws: number;
  losses: number;
};
export type Deviation = Route & { played: string; replies: string[]; mistake: boolean; failed: boolean };
type Node = { key: string; children: Map<string, Node>; lines: PersonalLine[]; transposed: boolean };
const cache = new WeakMap<PersonalLine, string[]>();
function keys(line: PersonalLine) {
  let result = cache.get(line);
  if (!result) {
    result = replay(line.moves).map((m) => positionKey(m.fen));
    cache.set(line, result);
  }
  return result;
}
export function prefixTree(lines: PersonalLine[], side: Color) {
  function node(key: string): Node {
    return { key, children: new Map(), lines: [], transposed: false };
  }
  const root = node(positionKey(DEFAULT_POSITION));
  const visited = new Map<string, Node>();
  for (const line of lines) {
    if (line.color !== side) continue;
    const path = keys(line);
    let parent = root;
    for (const [i, move] of line.moves.entries()) {
      const key = path[i + 1];
      let child = parent.children.get(move);
      if (!child) {
        child = node(key);
        parent.children.set(move, child);
        const other = visited.get(key);
        if (other) {
          other.transposed = true;
          child.transposed = true;
        }
        visited.set(key, child);
      }
      parent = child;
    }
    parent.lines.push(line);
  }
  return root;
}

function indexed(lines: PersonalLine[]) {
  const index = new Map<string, Map<string, PersonalLine[]>>();
  for (const line of lines) {
    const path = keys(line);
    for (let ply = line.color === "w" ? 0 : 1; ply < line.moves.length; ply += 2) {
      const key = path[ply],
        san = line.moves[ply];
      const replies = index.get(key) ?? new Map<string, PersonalLine[]>();
      const matches = replies.get(san) ?? [];
      matches.push(line);
      replies.set(san, matches);
      index.set(key, replies);
    }
  }
  return index;
}

export function preparation(rows: Report[], lines: PersonalLine[], study?: Study) {
  const saved = indexed(lines);
  // A failed tactic on the same board is not a failed repertoire decision.
  const latest = new Map<string, boolean>();
  for (const attempt of study?.history ?? []) {
    const q = attempt.decision ?? study?.memory[attempt.key]?.exercise;
    if (q?.kind !== "personal" || !q.line) continue;
    const key = positionKey(q.fen);
    if (
      q.solutions.some((move) =>
        saved
          .get(key)
          ?.get(move)
          ?.some((line) => line.id === q.line),
      )
    )
      latest.set(key, attempt.correct);
  }
  const sample = uniqueReports(rows);
  const gaps = new Map<string, Gap>(),
    observed = new Set<string>(),
    known = new Set<string>();
  const deviations: Deviation[] = [],
    transpositions: Route[] = [];
  let total = 0,
    prepared = 0,
    adherent = 0;
  const limit = coverageDepth(lines);
  for (const row of sample) {
    const { game } = row;
    let found = false;
    const moves = openingHistory(game, limit);
    for (const { ply, move: m, key } of repertoireDecisions(game, moves, saved)) {
      const fen = m.before;
      total++;
      observed.add(key);
      const options = saved.get(key);
      if (options) {
        prepared++;
        known.add(key);
        // The previous prefix can differ even when castling and en passant rights match.
        if (
          ![...options.values()].some((matches) =>
            matches.some(
              (line) =>
                keys(line)[ply] === key && game.moves.slice(0, ply).every((san, i) => line.moves[i] === san),
            ),
          )
        ) {
          transpositions.push({ game, ply, fen });
        }
        if (options.has(m.san)) {
          adherent++;
          continue;
        }
        deviations.push({
          game,
          ply,
          fen,
          played: m.san,
          replies: [...options.keys()],
          mistake: row.errors.some(
            (a) => a.ply === ply + 1 && positionKey(a.fen) === key && supportedError(row, a),
          ),
          failed: latest.get(key) === false,
        });
      } else if (!found && ply > 0) {
        // A missing starting move for White isn't an opponent response.
        found = true;
        const gap = gaps.get(key) ?? {
          game,
          ply,
          fen,
          key,
          side: game.color,
          move: moves[ply - 1].san,
          last: game.date,
          count: 0,
          wins: 0,
          draws: 0,
          losses: 0,
        };
        if (game.date > gap.last)
          Object.assign(gap, { game, ply, fen, last: game.date, move: moves[ply - 1].san });
        gap.count++;
        if (game.result === "1/2-1/2") gap.draws++;
        else if ((game.color === "w") === (game.result === "1-0")) gap.wins++;
        else gap.losses++;
        gaps.set(key, gap);
      }
    }
  }
  const branches = new Set(lines.map((l) => `${l.color}/${l.moves.slice(0, 2).join(" ")}`));
  return {
    games: sample.length,
    total,
    prepared,
    adherent,
    unique: observed.size,
    known: known.size,
    diversity: branches.size,
    depth: lines.reduce((n, line) => Math.max(n, line.moves.length), 0),
    transpositions,
    deviations,
    gaps: [...gaps.values()].sort((a, b) => b.count - a.count || b.last - a.last),
  };
}

// Score only book moves from the same legal position. A larger sample of losses
// increases preference for shorter, familiar continuations. It does not prove a bad opening.
export function recommend(gap: Gap, candidates: AtlasLine[], rating: number, lines: PersonalLine[]) {
  const level = rating < 1000 ? 1 : rating < 1600 ? 2 : 3;
  const familiar = new Set(lines.filter((l) => l.color === gap.side).flatMap(keys));
  const pressure = (gap.losses + 0.5 * gap.draws) / (gap.count + 4);
  const ranked = candidates
    .flatMap((line) => {
      const ply = line.keys.indexOf(gap.key);
      const san = line.moves[ply];
      if (ply < 0 || !san || line.warnings[ply]) return [];
      const cost = Math.ceil((line.moves.length - ply) / 2);
      const overlap = line.keys.slice(1, ply + 2).filter((k) => familiar.has(k)).length;
      const shared = overlap / (ply + 1);
      const sameOrder = ply === gap.ply && line.moves.slice(0, ply).every((m, i) => m === gap.game.moves[i]);
      const score =
        shared * 2 +
        Number(sameOrder) +
        Math.log1p(gap.count) / (cost + 1) -
        Math.max(0, line.difficulty - level) -
        pressure * cost;
      return [{ line, san, cost, overlap, sameOrder, score }];
    })
    .sort((a, b) => b.score - a.score || a.line.id.localeCompare(b.line.id));
  const seen = new Set<string>();
  return ranked
    .filter((item) => {
      if (seen.has(item.san)) return false;
      seen.add(item.san);
      return true;
    })
    .slice(0, 3);
}

export function addReply(lines: PersonalLine[], game: Game, ply: number, san: string, name: string) {
  if (
    !Number.isInteger(ply) ||
    ply < 0 ||
    ply >= maxPlies ||
    ply >= game.moves.length ||
    game.fen !== DEFAULT_POSITION ||
    game.color !== (ply % 2 ? "b" : "w")
  )
    throw Error("position");
  const prefix = game.moves.slice(0, ply);
  if (
    lines.some(
      (l) => l.color === game.color && l.moves[ply] === san && prefix.every((m, i) => l.moves[i] === m),
    )
  )
    return lines;
  if (lines.length >= maxBranches) throw Error("capacity");
  const branch = makeLine(name, game.color, [...prefix, san]);
  return [...lines, branch];
}

// Return the zero-based decision, so review opens before the move on the PGN.
export function firstUnprepared(game: Game, lines: PersonalLine[]) {
  if (!lines.some((l) => l.color === game.color)) return;
  const saved = indexed(lines);
  return replayGame(game.moves, game.fen)
    .map((m, ply) => ({ m, ply }))
    .find(({ m }) => m.color === game.color && !saved.get(positionKey(m.before))?.has(m.san))?.ply;
}
