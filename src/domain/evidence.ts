import { coverageDepth, fundamentalPlies, repertoireDecisions } from "./opening-coverage";
import type { Assessment } from "./analysis";
import { book, type Exercise, type Color } from "./courses";
import { positionKey } from "./eco";
import { openingHistory, personalDrills, type Report, type Study } from "./learning";
import type { PersonalLine } from "./repertoire";

export const evidencePolicy = {
  minDepth: 6,
  minLoss: 0.05,
  recurringGames: 2,
  recencyDays: 90,
  retentionDays: 14,
  confidenceDepth: 12,
  openingPlies: fundamentalPlies,
};
export type Policy = typeof evidencePolicy;

export function uniqueReports(rows: Report[], side: Color | "both" = "both") {
  return Array.from(
    new Map(rows.filter((r) => side === "both" || r.game.color === side).map((r) => [r.game.id, r])).values(),
  );
}

// Replay/import guarantees canonical SAN. A matching position and a matching
// engine suggestion are insufficient when the moves actually played differ.
export function recurringErrorKey({ fen, san }: Pick<Assessment, "fen" | "san">) {
  return positionKey(fen) + "|" + san;
}

export function supportedError(row: Pick<Report, "game">, m: Assessment, policy: Policy = evidencePolicy) {
  return (
    m.color === row.game.color &&
    row.game.moves[m.ply - 1] === m.san &&
    m.depth >= policy.minDepth &&
    (m.expectedLoss ?? m.loss / 100) >= policy.minLoss &&
    ["slip", "mistake", "major"].includes(m.grade) &&
    m.solutions.length > 0 &&
    !m.solutions.includes(m.san)
  );
}

function decisions(exercises: Exercise[]) {
  const positions = new Map<string, Set<string>>();
  for (const q of exercises) {
    const key = positionKey(q.fen);
    const replies = positions.get(key) ?? new Set<string>();
    for (const san of q.solutions) replies.add(san);
    positions.set(key, replies);
  }
  return positions;
}
const starter = decisions(book);

// Clock-independent positions retain turn, castling rights and any legal en passant capture.
// Count observed decisions only, never infer coverage of unplayed book branches.
export function observedCoverage(
  rows: Report[],
  lines: PersonalLine[],
  memory: Study["memory"],
  now: number,
) {
  const personal = decisions(lines.flatMap(personalDrills));
  let total = 0,
    prepared = 0,
    adherent = 0,
    course = 0;
  const observed = new Set<string>(),
    unprepared = new Set<string>();
  const sample = uniqueReports(rows);
  const limit = coverageDepth(lines);
  for (const { game } of sample) {
    for (const { ply: i, move: m, key } of repertoireDecisions(game, openingHistory(game, limit), personal)) {
      total++;
      const options = personal.get(key);
      if (options) {
        prepared++;
        if (options.has(m.san)) adherent++;
      }
      if (starter.has(key)) course++;
      if (i > 0) {
        observed.add(key);
        if (!options) unprepared.add(key);
      }
    }
  }
  const cards = Object.values(memory).filter(
    ({ exercise: q }) => q.kind === "personal" || q.kind === "opening",
  );
  return {
    total,
    prepared,
    adherent,
    course,
    observed: observed.size,
    unprepared: unprepared.size,
    recognized: sample.filter((r) => r.opening).length,
    games: sample.length,
    cards: cards.length,
    mastered: cards.filter((m) => m.card.scheduledDays >= evidencePolicy.retentionDays).length,
    due: cards.filter((m) => +m.card.dueAt <= now).length,
  };
}
