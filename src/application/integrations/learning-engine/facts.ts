import type { Profile } from "../../profile";
import type { Report } from "../../../domain/learning";
import { supportedError, uniqueReports } from "../../../domain/evidence";
import { completion } from "../../../domain/transfer";
import type { LearningFacts } from "./index";

// The user/account object, names, PGNs, links and annotations stay out of the contract.
export function learningFacts(p: Profile, reports: Report[]): LearningFacts {
  return {
    games: uniqueReports(reports)
      .filter((r) => r.game.provider !== "demo")
      .map((r) => {
        const { id, fen, moves, color, result, timeControl } = r.game;
        const analysis = p.analyses[id];
        return {
          id,
          fen,
          moves: [...moves],
          color,
          result,
          timeControl,
          completedAt: r.game.confidence === "conflict" ? undefined : completion(r.game),
          openingId: r.opening?.eco,
          accuracy: analysis?.accuracy[color] ?? undefined,
          errors: analysis?.moves.filter((m) => supportedError(r, m)).map((m) => m.ply),
        };
      }),
    lessons: p.academy?.sessions.map(
      ({ id, version, concepts, completed, totalAttempts, totalHints, at }) => ({
        id,
        version,
        concepts: [...concepts],
        completed: [...completed],
        attempts: totalAttempts,
        hints: totalHints,
        at,
      }),
    ),
    training: p.study.history.map(({ key, at, correct, assisted, due }) => ({
      key,
      at,
      correct,
      assisted,
      due,
    })),
    repertoire: p.lines.map(({ id, color, moves }) => ({ id, color, moves: [...moves] })),
  };
}
